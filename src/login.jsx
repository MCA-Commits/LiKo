import { useState } from "react";
import "./login.css";
import likoLogo from "./assets/liko-logo.png";
import { API_URL } from "./api.js";

function Login({ onLogin, initialError = "" }) {
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    department: "",
    year: "",
    college: "",
  });

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const switchMode = () => {
    setIsRegistering((current) => !current);
    setError("");
    setNotice("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      if (isRegistering) {
        const response = await fetch(`${API_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Registration failed.");
        }
        setNotice("Account created. Log in with your email or username.");
        setIsRegistering(false);
        setFormData((current) => ({ ...current, password: "" }));
      } else {
        const response = await fetch(`${API_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: formData.email,
            password: formData.password,
          }),
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Login failed.");
        }
        onLogin(data);
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to connect to the server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <section className="brand-section">
        <div className="brand-content">
          <div className="logo-container">
            <img src={likoLogo} alt="LIKO Logo" className="liko-logo" />
          </div>
          <h1 className="brand-title">
            Find your <span>twin.</span>
          </h1>
          <p className="brand-description">
            Your campus is full of stories.
            <br />
            Find someone who matches yours.
          </p>
          <div className="brand-circles">
            <span className="circle circle-one"></span>
            <span className="circle circle-two"></span>
            <span className="circle circle-three"></span>
          </div>
        </div>
        <p className="brand-footer">Made for the Kongu campus community</p>
      </section>

      <section className="login-section">
        <div className="login-card">
          <div className="welcome-text">
            <span className="welcome-tag">WELCOME TO LIKO</span>
            <h2>{isRegistering ? "Create your account" : "Welcome back!"}</h2>
            <p>
              {isRegistering
                ? "Join your campus community."
                : "Connect with your campus community."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {isRegistering && (
              <>
                <div className="form-group">
                  <label htmlFor="name">Full name</label>
                  <input id="name" name="name" autoComplete="name" required maxLength={100}
                    placeholder="Enter your full name" value={formData.name} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="username">Username</label>
                  <input id="username" name="username" autoComplete="username" required minLength={3} maxLength={30}
                    placeholder="Choose a username" value={formData.username} onChange={handleChange} />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email">{isRegistering ? "Email address" : "Email or Username"}</label>
              <input
                id="email"
                type={isRegistering ? "email" : "text"}
                name="email"
                autoComplete={isRegistering ? "email" : "username"}
                required
                placeholder={isRegistering ? "Enter your email" : "Enter your email or username"}
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            {isRegistering && (
              <>
                <div className="form-group">
                  <label htmlFor="department">Department</label>
                  <input id="department" name="department" required maxLength={80}
                    placeholder="e.g. Computer Science" value={formData.department} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="year">Year of study</label>
                  <select id="year" name="year" required value={formData.year} onChange={handleChange}>
                    <option value="">Select your year</option>
                    {["1st Year", "2nd Year", "3rd Year", "4th Year", "Other"].map((year) => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="college">College</label>
                  <input id="college" name="college" required maxLength={120}
                    placeholder="Enter your college" value={formData.college} onChange={handleChange} />
                </div>
              </>
            )}

            <div className="form-group">
              <div className="password-label">
                <label htmlFor="password">Password</label>
                {!isRegistering && <a href="#forgot">Forgot password?</a>}
              </div>
              <div className="password-input">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete={isRegistering ? "new-password" : "current-password"}
                  required
                  minLength={isRegistering ? 8 : undefined}
                  placeholder={isRegistering ? "Create a password (8+ characters)" : "Enter your password"}
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && <p className="form-feedback form-error" role="alert">{error}</p>}
            {notice && <p className="form-feedback form-success" role="status">{notice}</p>}
            <button type="submit" className="login-button" disabled={isSubmitting}>
              {isSubmitting ? "Please wait..." : isRegistering ? "Create account" : "Log in"}
              {!isSubmitting && <span> → </span>}
            </button>
          </form>

          {!isRegistering && (
            <>
              <div className="divider">
                <span></span><p>OR</p><span></span>
              </div>
              <button type="button" className="google-button" onClick={() => setError("Google login is not configured yet.")}>
                <span className="google-icon">G</span>
                Continue with Google
              </button>
            </>
          )}

          <p className="signup-text">
            {isRegistering ? "Already have an account?" : "Don't have an account?"}
            <button type="button" onClick={switchMode}>
              {isRegistering ? " Log in" : " Sign up"}
            </button>
          </p>

          <p className="terms-text">
            By continuing, you agree to our
            <a href="#terms"> Terms </a>
            and
            <a href="#privacy"> Privacy Policy.</a>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
