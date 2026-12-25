import API_BASE_URL from "../config";
import { useState } from "react";
import "../styles/Login.css";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid email or password");
      }

      // Save login details for future API requests
      localStorage.setItem("token", data.token);
      localStorage.setItem("userId", data.userId);
      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role);

     if (data.role === "READER") {
  navigate("/reader-dashboard");
} else if (data.role === "AUTHOR") {
  navigate("/author-dashboard");
} else if (data.role === "EDITOR") {
  navigate("/editor-dashboard");
} else if (data.role === "PUBLISHER") {
  navigate("/publisher-dashboard");
} else {
  alert("Invalid user role.");
}

    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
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

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          {error && <p className="error-message">{error}</p>}

          <p className="register-link">
            Don't have an account? <Link to="/register">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
