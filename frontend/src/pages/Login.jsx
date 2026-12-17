
import { useState } from "react";
import "../styles/Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Login details:", { email, password });
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="brand">
          <span className="brand-icon">I</span>
          <span>InkFlow</span>
        </div>

        <div className="welcome-content">
          <p className="eyebrow">YOUR STORIES. YOUR WORLD.</p>
          <h1>
            Where stories
            <br />
            find their <span>voice.</span>
          </h1>
          <p className="welcome-description">
            A space for writers, editors and readers to
            create, discover and share meaningful stories.
          </p>
        </div>

        <p className="left-footer">
          © 2026 InkFlow. All rights reserved.
        </p>
      </div>

      <div className="login-right">
        <div className="login-card">
          <p className="login-label">WELCOME BACK</p>
          <h2>Sign in to InkFlow</h2>
          <p className="login-subtitle">
            Enter your details to access your account.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-me">
                <input type="checkbox" />
                Remember me
              </label>
              <a href="#forgot-password">Forgot password?</a>
            </div>

            <button type="submit" className="login-button">
              Sign in
            </button>
          </form>

          <p className="signup-text">
            Don't have an account? <a href="#register">Create account</a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
