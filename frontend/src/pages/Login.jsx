import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import "../styles/dark-theme.css";

const Login = () => {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tenantSubdomain, setTenantSubdomain] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const user = await login(
        email,
        password,
        tenantSubdomain || null
      );

      if (remember) {
        localStorage.setItem("remember_me", "true");
      }

      // 🔥 ROLE-BASED REDIRECT
      if (user.role === "super_admin") {
        window.location.href = "/super-admin";
      } else {
        window.location.href = "/dashboard";
      }

    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="auth-box">
        <div className="auth-logo">
          <h1>Multi Tenants Platform</h1>
          <span>Secure Login</span>
        </div>

        {error && <div className="error">{error}</div>}

        <form onSubmit={submit}>
          <div className="input-group">
            <label>Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Tenant Subdomain</label>
            <input
              placeholder="demo (leave empty for super admin)"
              value={tenantSubdomain}
              onChange={(e) => setTenantSubdomain(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />{" "}
              Remember me
            </label>
          </div>

          <button className="btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="auth-footer">
          New organization? <a href="/register">Register</a>
        </div>
      </div>
    </div>
  );
};

export default Login;
