const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

app.use(express.json());
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));

// Health check
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", database: "connected" });
});

// Auth routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);


const errorHandler = require("./middleware/errorMiddleware");

app.use(errorHandler);

const superAdminRoutes = require("./routes/superAdminRoutes");

app.use("/api/super-admin", superAdminRoutes);



module.exports = app;