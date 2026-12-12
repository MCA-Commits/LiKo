import Login from "./login.jsx";

function App() {
  return <Login />;
}
import { useEffect, useState } from "react";
import "./App.css";
import About from "./about";
import Login from "./login";
import Profile from "./Profile.jsx";
import { TOKEN_KEY } from "./api.js";

function App() {
	const [user, setUser] = useState(null);

	const handleLogin = ({ token, user: loggedInUser }) => {
		localStorage.setItem(TOKEN_KEY, token);
		setUser(loggedInUser);
	};

	const handleLogout = () => {
		localStorage.removeItem(TOKEN_KEY);
		setUser(null);
	};

	return user ? (
		<Profile
			user={user}
			onUserUpdated={setUser}
			onLogout={handleLogout}
		/>
	) : (
		<Login onLogin={handleLogin} />
	);
};

export default App;
