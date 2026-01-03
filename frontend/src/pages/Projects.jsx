import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import ProjectModal from "../components/ProjectModal";
import "../styles/dark-theme.css";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // ✅ DEFINE FIRST
  const loadProjects = useCallback(async () => {
    const res = await api.get("/projects", {
      params: status ? { status } : {},
    });
    setProjects(res.data.data || []);
  }, [status]);

  // ✅ THEN USE
  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const removeProject = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    await api.delete(`/projects/${id}`);
    loadProjects();
  };

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <div className="container">

        <div style={topBar}>
          <h2>Projects</h2>
          <button
            className="btn"
            onClick={() => {
              setSelectedProject(null);
              setShowModal(true);
            }}
          >
            Create New Project
          </button>
        </div>

        <div style={filters}>
          <input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="card">No projects found</div>
        ) : (
          <div style={grid}>
            {filtered.map((p) => (
              <div className="card" key={p.id}>
                <h3>{p.name}</h3>
                <p>{p.description?.slice(0, 80) || "No description"}</p>

               <span
  className={`badge ${
    p.status === "active"
      ? "active"
      : p.status === "completed"
      ? "active"
      : "inactive"
  }`}
>
  {p.status}
</span>
   <div style={actions}>
                  <Link to={`/projects/${p.id}`} style={link}>
                    View
                  </Link>

                  <button
                    onClick={() => {
                      setSelectedProject(p);
                      setShowModal(true);
                    }}
                  >
                    Edit
                  </button>

                  <button onClick={() => removeProject(p.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODAL */}
        <ProjectModal
          open={showModal}
          project={selectedProject}
          onClose={() => setShowModal(false)}
          onSuccess={loadProjects}
        />
      </div>
    </div>
  );
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "20px",
};

const topBar = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const filters = {
  display: "flex",
  gap: "12px",
  margin: "20px 0",
};

const actions = {
  display: "flex",
  justifyContent: "space-between",
  marginTop: "14px",
};

const link = {
  color: "#facc15",
  textDecoration: "none",
  fontWeight: "600",
};

export default Projects;
