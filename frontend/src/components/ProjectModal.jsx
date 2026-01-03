import { useEffect, useState } from "react";
import api from "../api/api";
import "../styles/dark-theme.css";

const ProjectModal = ({ open, onClose, project, onSuccess }) => {
  const isEdit = !!project;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ FIXED: reset form properly
  useEffect(() => {
    if (project) {
      setName(project.name || "");
      setDescription(project.description || "");
      setStatus(project.status || "active");
    } else {
      setName("");
      setDescription("");
      setStatus("active");
    }
  }, [project, open]);

  if (!open) return null;

  const submit = async () => {
    setError("");

    if (!name.trim()) {
      return setError("Project name is required");
    }

    try {
      setLoading(true);

      const payload = { name, description, status };

      if (isEdit) {
        await api.put(`/projects/${project.id}`, payload);
      } else {
        await api.post("/projects", payload);
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={overlay}>
      <div className="card" style={modal}>
        <h3>{isEdit ? "Edit Project" : "Create New Project"}</h3>

        {error && <div className="error">{error}</div>}

        <div className="input-group">
          <label>Project Name *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="input-group">
          <label>Description</label>
          <textarea
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label>Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div style={actions}>
          <button onClick={onClose} disabled={loading}>
            Cancel
          </button>

          <button className="btn" onClick={submit} disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.75)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 999,
};

const modal = {
  width: "100%",
  maxWidth: "480px",
};

const actions = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "10px",
  marginTop: "20px",
};

export default ProjectModal;
