
import { useState } from "react";
import { SearchCheck, Mail, Lock, ArrowRight } from "lucide-react";
import API from "../api/axios";

function Login({ onLogin, onRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      // Store authentication token
      sessionStorage.setItem(
        "access_token",
        response.data.access_token
      );

      // Store logged-in user information
      sessionStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      // Navigate to dashboard
      onLogin(response.data.user);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">
      <div className="auth-brand">
        <div className="brand-icon">
          <SearchCheck size={25} />
        </div>
        <span>CampusFind AI</span>
      </div>

      <div className="auth-card">
        <div className="auth-heading">
          <div className="auth-icon">
            <SearchCheck size={26} />
          </div>
          <h1>Welcome back</h1>
          <p>Sign in to continue to your campus workspace.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Email address</label>

          <div className="auth-input">
            <Mail size={18} />
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>

          <div className="auth-input">
            <Lock size={18} />
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p style={{
              color: "#ef4444",
              fontSize: "14px",
              marginTop: "12px"
            }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="auth-switch">
          Don't have an account?
          <button onClick={onRegister}>
            Create account
          </button>
        </div>
      </div>

      <p className="auth-footer">
        © 2026 CampusFind AI · Smart campus recovery
      </p>
    </div>
  );
}

export default Login;
