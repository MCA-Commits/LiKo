import React, { useState } from "react";
import "./login.css";
import likoLogo from "./assets/liko-logo.png";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      alert("Please fill in all fields");
      return;
    }

    console.log("Login Details:", formData);
    alert("Login UI working successfully!");
  };

  return (
    <div className="login-page">
      {/* LEFT BRANDING SECTION */}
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

      {/* RIGHT LOGIN SECTION */}
      <section className="login-section">
        <div className="login-card">
          <div className="welcome-text">
            <span className="welcome-tag">WELCOME TO LIKO</span>
            <h2>Welcome back!</h2>
            <p>Connect with your campus community.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email or Username</label>
              <input
                type="text"
                name="email"
                placeholder="Enter your email or username"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <div className="password-label">
                <label>Password</label>
                <a href="#forgot">Forgot password?</a>
              </div>

              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button type="submit" className="login-button">
              Log in
              <span> → </span>
            </button>
          </form>

          <div className="divider">
            <span></span>
            <p>OR</p>
            <span></span>
          </div>

          <button
            type="button"
            className="google-button"
            onClick={() => alert("Google login coming soon!")}
          >
            <span className="google-icon">G</span>
            Continue with Google
          </button>

          <p className="signup-text">
            Don't have an account?
            <a href="#signup"> Sign up</a>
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
