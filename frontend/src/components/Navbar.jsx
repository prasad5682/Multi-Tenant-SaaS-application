import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) =>
    location.pathname.startsWith(path)
      ? styles.activeLink
      : styles.link;

  return (
    <header style={styles.header}>
      {/* LOGO */}
      <div style={styles.logo}>Multi Tenants Platform</div>

      {/* NAVIGATION */}
      <nav style={styles.nav}>
        <Link to="/dashboard" style={isActive("/dashboard")}>
          Dashboard
        </Link>

        <Link to="/projects" style={isActive("/projects")}>
          Projects
        </Link>

        {(user?.role === "tenant_admin" || user?.role === "super_admin") && (
          <Link to="/tasks" style={isActive("/tasks")}>
            Tasks
          </Link>
        )}

        {user?.role === "tenant_admin" && (
          <Link to="/users" style={isActive("/users")}>
            Users
          </Link>
        )}

        {user?.role === "super_admin" && (
          <Link to="/super-admin" style={isActive("/super-admin")}>
            Tenants
          </Link>
        )}
      </nav>

      {/* USER MENU */}
      <div style={styles.user}>
        <div style={styles.userInfo}>
          <span style={styles.email}>{user?.email}</span>
          <span style={styles.role}>{user?.role}</span>
        </div>

        <button onClick={logout} style={styles.logout}>
          Logout
        </button>
      </div>
    </header>
  );
};

const styles = {
  header: {
    height: "64px",
    background: "linear-gradient(to right, #000, #111)",
    padding: "0 40px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #1f2937",
  },

  logo: {
    color: "#facc15",
    fontWeight: "800",
    fontSize: "20px",
    letterSpacing: "0.5px",
  },

  nav: {
    display: "flex",
    gap: "28px",
  },

  link: {
    color: "#e5e7eb",
    textDecoration: "none",
    fontSize: "16px",
    fontWeight: "600",
    paddingBottom: "4px",
    transition: "all 0.2s ease",
  },

  activeLink: {
    color: "#facc15",
    textDecoration: "none",
    fontSize: "16px",
    fontWeight: "700",
    borderBottom: "2px solid #facc15",
    paddingBottom: "4px",
  },

  user: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },

  userInfo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    lineHeight: "1.1",
  },

  email: {
    fontSize: "14px",
    color: "#f9fafb",
  },

  role: {
    fontSize: "12px",
    color: "#9ca3af",
    textTransform: "uppercase",
  },

  logout: {
    background: "#facc15",
    color: "#000",
    border: "none",
    padding: "8px 14px",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
  },
};

export default Navbar;
