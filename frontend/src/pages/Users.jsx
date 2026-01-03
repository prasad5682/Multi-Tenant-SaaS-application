import { useEffect, useState } from "react";
import api from "../api/api";
import "../styles/dark-theme.css";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");

  const loadUsers = async () => {
    const res = await api.get("/users");
    setUsers(res.data.data);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const addUser = async () => {
    setError("");
    if (!fullName || !email) {
      return setError("Full name and email are required");
    }

    try {
      await api.post("/users", {
        full_name: fullName,
        email,
        role,
        password: "Temp@123"
      });
      setFullName("");
      setEmail("");
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add user");
    }
  };

  const deactivate = async (id) => {
    await api.patch(`/users/${id}/deactivate`);
    loadUsers();
  };

  return (
    <div className="page">
      <div className="container">
        <h2>Users Management</h2>

        {error && <div className="error">{error}</div>}

        <div className="card">
          <h3>Add User</h3>

          <div className="input-group">
            <label>Full Name</label>
            <input value={fullName} onChange={e => setFullName(e.target.value)} />
          </div>

          <div className="input-group">
            <label>Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} />
          </div>

          <div className="input-group">
            <label>Role</label>
            <select value={role} onChange={e => setRole(e.target.value)}>
              <option value="user">User</option>
              <option value="tenant_admin">Tenant Admin</option>
            </select>
          </div>

          <button className="btn" onClick={addUser}>Add User</button>
        </div>

        <div className="card">
          <h3>Users List</h3>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    <span className={`badge ${u.is_active ? "active" : "inactive"}`}>
                      {u.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    {u.is_active && (
                      <button className="btn" style={{ width: "auto" }}
                        onClick={() => deactivate(u.id)}>
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Users;
