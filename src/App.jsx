import { useEffect, useState } from "react";
import Login from "./login.jsx";
import HomePage from "./homepage.jsx";
import { apiRequest, TOKEN_KEY } from "./api.js";

function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_KEY)),
  );

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      return;
    }

    apiRequest("/auth/me")
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch((error) => {
        if (error.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
        } else {
          console.error("Unable to restore session:", error);
        }
      })
      .finally(() => setCheckingSession(false));
  }, []);

  const handleLogin = ({ token, user: loggedInUser }) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  if (checkingSession) {
    return <main>Loading your profile…</main>;
  }

  return user ? (
    <HomePage user={user} onUserUpdated={setUser} onLogout={handleLogout} />
  ) : (
    <Login onLogin={handleLogin} />
  );
}

export default App;
