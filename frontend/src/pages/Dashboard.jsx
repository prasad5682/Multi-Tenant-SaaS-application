import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import "../styles/dark-theme.css";

const Dashboard = () => {
  const [stats, setStats] = useState({
    projects: 0,
    tasks: 0,
    completed: 0,
    pending: 0,
  });

  const [recentProjects, setRecentProjects] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [taskFilter, setTaskFilter] = useState("all");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      // 1️⃣ Projects
      const projectsRes = await api.get("/projects");
      const projects = projectsRes.data.data || [];

      // 2️⃣ Tasks for all projects
      let allTasks = [];
      for (const p of projects) {
        const tasksRes = await api.get(`/projects/${p.id}/tasks`);
        allTasks = [...allTasks, ...(tasksRes.data.data || [])];
      }

      const completed = allTasks.filter(t => t.status === "done").length;
      const pending = allTasks.filter(t => t.status !== "done").length;

      setStats({
        projects: projects.length,
        tasks: allTasks.length,
        completed,
        pending,
      });

      setRecentProjects(projects.slice(0, 5));
      setMyTasks(allTasks);

    } catch (err) {
      console.error("Dashboard load failed");
    }
  };

  const filteredTasks =
    taskFilter === "all"
      ? myTasks
      : myTasks.filter(t => t.status === taskFilter);

  return (
    <div className="page">
      <div className="container">

        <h2>Dashboard</h2>

        {/* ================= STATS ================= */}
        <div style={grid}>
          <StatCard title="Projects" value={stats.projects} />
          <StatCard title="Total Tasks" value={stats.tasks} />
          <StatCard title="Completed" value={stats.completed} />
          <StatCard title="Pending" value={stats.pending} />
        </div>

        {/* ================= RECENT PROJECTS ================= */}
        <div className="card">
          <h3>Recent Projects</h3>

          {recentProjects.length === 0 ? (
            <p>No projects yet</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Tasks</th>
                </tr>
              </thead>
              <tbody>
                {recentProjects.map(p => (
                  <tr key={p.id}>
                    <td>
                      <Link to={`/projects/${p.id}`} style={link}>
                        {p.name}
                      </Link>
                    </td>
                    <td>
                      <span className={`badge ${p.status === "active" ? "active" : "inactive"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td>{p.task_count || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* ================= MY TASKS ================= */}
        <div className="card">
          <h3>My Tasks</h3>

          <select
            value={taskFilter}
            onChange={(e) => setTaskFilter(e.target.value)}
            style={{ maxWidth: "200px", marginBottom: "16px" }}
          >
            <option value="all">All</option>
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>

          {filteredTasks.length === 0 ? (
            <p>No tasks</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Project</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map(t => (
                  <tr key={t.id}>
                    <td>{t.title}</td>
                    <td>{t.project_name}</td>
                    <td>
                      <span className="badge active">{t.status}</span>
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

const StatCard = ({ title, value }) => (
  <div className="card" style={{ textAlign: "center" }}>
    <h3>{title}</h3>
    <h1 style={{ color: "#facc15" }}>{value}</h1>
  </div>
);

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "20px",
  marginBottom: "30px",
};

const link = {
  color: "#facc15",
  textDecoration: "none",
  fontWeight: "600",
};

export default Dashboard;
