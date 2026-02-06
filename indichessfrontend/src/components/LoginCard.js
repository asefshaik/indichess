import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Input from "./ui/Input";
import Button from "./ui/Button";
import { User, Lock, Github, Chrome } from "lucide-react"; // Chrome icon as placeholder for Google if needed, or just text

function LoginCard({ onLoginSuccess }) {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:8080/auth/login",
        { username, password },
        { withCredentials: true }
      );

      console.log("Login success:", response.data);

      if (response.status === 200) {
        if (onLoginSuccess) onLoginSuccess();
        navigate("/home");
      }
    } catch (err) {
      console.error("Login error:", err);
      if (err.response) {
        setError(
          typeof err.response.data === "string"
            ? err.response.data
            : err.response.data?.message || "Invalid username or password"
        );
      } else {
        setError("Network error. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleLogin} className="flex-col gap-4">
        {error && (
          <div style={{
            padding: '10px',
            background: 'rgba(255, 77, 77, 0.1)',
            border: '1px solid #ff4d4d',
            borderRadius: '8px',
            color: '#ff4d4d',
            fontSize: '0.875rem'
          }}>
            {error}
          </div>
        )}

        <Input
          label="Username"
          icon={User}
          type="text"
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter your username"
          required
        />

        <Input
          label="Password"
          icon={Lock}
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />

        <div style={{ marginTop: '1rem' }}>
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Log In"}
          </Button>
        </div>
      </form>

      <div className="divider" style={{ margin: '2rem 0', display: 'flex', alignItems: 'center', color: 'var(--text-tertiary)' }}>
        <span style={{ height: '1px', flex: 1, background: 'var(--border-subtle)' }}></span>
        <span style={{ padding: '0 10px', fontSize: '0.875rem' }}>OR CONTINU WITH</span>
        <span style={{ height: '1px', flex: 1, background: 'var(--border-subtle)' }}></span>
      </div>

      <div className="oauth-buttons" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <a href="http://localhost:8080/oauth2/authorization/google" style={{ textDecoration: 'none' }}>
          <Button variant="secondary" style={{ width: '100%' }}>
            Google
          </Button>
        </a>
        <a href="http://localhost:8080/oauth2/authorization/github" style={{ textDecoration: 'none' }}>
          <Button variant="secondary" style={{ width: '100%' }}>
            <Github size={18} /> GitHub
          </Button>
        </a>
      </div>

      {/* "Don't have an account" link is now handled by the parent HomeCard to avoid duplication */}
    </div>
  );
}

export default LoginCard;
