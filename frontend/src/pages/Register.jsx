import { useState } from "react";
import api from "../api/api";
import "../styles/dark-theme.css";

const Register = () => {
  const [form, setForm] = useState({
    tenantName: "",
    subdomain: "",
    adminEmail: "",
    adminFullName: "",
    password: "",
    confirmPassword: "",
    accept: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    // Client-side validation
    if (!form.tenantName || !form.subdomain) {
      return setError("Organization name and subdomain are required");
    }

    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters");
    }

    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match");
    }

    if (!form.accept) {
      return setError("You must accept Terms & Conditions");
    }

    try {
      setLoading(true);

      await api.post("/auth/register-tenant", {
        tenantName: form.tenantName,
        subdomain: form.subdomain,
        adminEmail: form.adminEmail,
        adminPassword: form.password,
        adminFullName: form.adminFullName,
      });

      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => (window.location.href = "/login"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="auth-box">
        <div className="auth-logo">
          <h1>Multi Tenants Platform</h1>
          <span>Create your organization</span>
        </div>

        {error && <div className="error">{error}</div>}
        {success && <div className="auth-footer">{success}</div>}

        <form onSubmit={submit}>
          <div className="input-group">
            <label>Organization Name</label>
            <input name="tenantName" onChange={handleChange} required />
          </div>

          <div className="input-group">
            <label>Subdomain</label>
            <input name="subdomain" onChange={handleChange} required />
            {form.subdomain && (
              <small style={{ color: "#9ca3af" }}>
                {form.subdomain}.yourapp.com
              </small>
            )}
          </div>

          <div className="input-group">
            <label>Admin Email</label>
            <input type="email" name="adminEmail" onChange={handleChange} required />
          </div>

          <div className="input-group">
            <label>Admin Full Name</label>
            <input name="adminFullName" onChange={handleChange} required />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              onChange={handleChange}
              required
            />
            <small
              style={{ cursor: "pointer", color: "#facc15" }}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"} Password
            </small>
          </div>

          <div className="input-group">
            <label>Confirm Password</label>
            <input
              type={showConfirm ? "text" : "password"}
              name="confirmPassword"
              onChange={handleChange}
              required
            />
            <small
              style={{ cursor: "pointer", color: "#facc15" }}
              onClick={() => setShowConfirm(!showConfirm)}
            >
              {showConfirm ? "Hide" : "Show"} Password
            </small>
          </div>

          <div className="input-group">
            <label>
              <input type="checkbox" name="accept" onChange={handleChange} /> I
              accept Terms & Conditions
            </label>
          </div>

          <button className="btn" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <a href="/login">Login</a>
        </div>
      </div>
    </div>
  );
};

export default Register;
