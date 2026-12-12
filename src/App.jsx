import { useEffect, useState } from "react";
import "./App.css";
import Login from "./login";
import Profile from "./Profile.jsx";
import { apiRequest, TOKEN_KEY } from "./api.js";

function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      return;
    }

    apiRequest("/auth/me")
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch((error) => {
        localStorage.removeItem(TOKEN_KEY);
        if (error.status !== 401) {
          setSessionError("Could not reach the LIKO server. Start the backend and try again.");
        }
      })
      .finally(() => setCheckingSession(false));
  }, []);

  const handleLogin = ({ token: newToken, user: loggedInUser }) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  if (checkingSession) {
    return <main className="session-loading">Loading your LIKO account...</main>;
  }

  return user ? (
    <Profile user={user} onUserUpdated={setUser} onLogout={handleLogout} />
  ) : (
    <Login onLogin={handleLogin} initialError={sessionError} />
  );
}

export default App;
