import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/api";
import "../styles/dark-theme.css";

const ProjectDetails = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();

  // ---------------- PROJECT ----------------
  const [project, setProject] = useState(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");

  // ---------------- TASKS ----------------
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");

  // ---------------- LOAD PROJECT ----------------
  const loadProject = useCallback(async () => {
    const res = await api.get(`/projects/${projectId}`);
    const data = res.data.data;

    setProject(data);
    setName(data.name);
    setDescription(data.description || "");
    setStatus(data.status);
  }, [projectId]);

  // ---------------- LOAD TASKS ----------------
  const loadTasks = useCallback(async () => {
    const res = await api.get(`/projects/${projectId}/tasks`);
    setTasks(res.data.data || []);
  }, [projectId]);

  // ---------------- EFFECT ----------------
  useEffect(() => {
    loadProject();
    loadTasks();
  }, [loadProject, loadTasks]);

  // ---------------- PROJECT ACTIONS ----------------
  const updateProject = async () => {
    await api.put(`/projects/${projectId}`, {
      name,
      description,
      status,
    });
    setEditing(false);
    loadProject();
  };

  const deleteProject = async () => {
    if (!window.confirm("Delete this project permanently?")) return;
    await api.delete(`/projects/${projectId}`);
    navigate("/projects");
  };

  // ---------------- TASK ACTIONS ----------------
  const addTask = async () => {
    setError("");
    if (!title.trim()) {
      setError("Task title is required");
      return;
    }

    await api.post(`/projects/${projectId}/tasks`, {
      title,
      priority,
      due_date: dueDate || null,
    });

    setTitle("");
    setPriority("medium");
    setDueDate("");
    loadTasks();
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
    loadTasks();
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;
    await api.delete(`/tasks/${taskId}`);
    loadTasks();
  };

  // ---------------- UI ----------------
  return (
    <div className="page">
      <div className="container">

        {/* ================= PROJECT HEADER ================= */}
        {project && (
          <div className="card">
            {editing ? (
              <>
                <div className="input-group">
                  <label>Project Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} />
                </div>

                <div className="input-group">
                  <label>Description</label>
                  <textarea
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="input-group">
                  <label>Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <button className="btn" onClick={updateProject}>Save</button>
                <button onClick={() => setEditing(false)}>Cancel</button>
              </>
            ) : (
              <>
                <h2>{project.name}</h2>

                <span
                  className={`badge ${
                    project.status === "active" || project.status === "completed"
                      ? "active"
                      : "inactive"
                  }`}
                >
                  {project.status}
                </span>

                <p>{project.description || "No description"}</p>

                <button className="btn" onClick={() => setEditing(true)}>Edit</button>
                <button onClick={deleteProject}>Delete</button>
              </>
            )}
          </div>
        )}

        {/* ================= ADD TASK ================= */}
        <div className="card">
          <h3>Add Task</h3>

          {error && <div className="error">{error}</div>}

          <div className="input-group">
            <label>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="input-group">
            <label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="input-group">
            <label>Due Date</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>

          <button className="btn" onClick={addTask}>Add Task</button>
        </div>

        {/* ================= TASK LIST ================= */}
        <div className="card">
          <h3>Tasks</h3>

          {tasks.length === 0 ? (
            <p>No tasks found</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Due</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td>{t.title}</td>
                    <td>
                      <span className="badge active">{t.status}</span>
                    </td>
                    <td>{t.priority}</td>
                    <td>{t.due_date || "-"}</td>
                    <td>
                      <button onClick={() => updateTaskStatus(t.id, "in_progress")}>
                        In Progress
                      </button>
                      <button onClick={() => updateTaskStatus(t.id, "done")}>
                        Done
                      </button>
                      <button onClick={() => deleteTask(t.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>
    </div>
  );
};

export default ProjectDetails;
