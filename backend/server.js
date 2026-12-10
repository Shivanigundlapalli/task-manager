import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import { pathToFileURL } from "node:url";
import taskRoutes from "./routes/taskRoutes.js";

dotenv.config();

const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  (process.env.NODE_ENV === "production"
    ? ""
    : "http://localhost:5173,http://127.0.0.1:5173")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const app = express();

app.disable("x-powered-by");
app.use(
  cors({
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.includes(origin));
    },
  })
);
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    database: connected ? "connected" : "disconnected",
  });
});

app.use("/api/tasks", taskRoutes);
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  const status =
    err.status ||
    (err.name === "ValidationError" || err.name === "CastError" ? 400 : 500);
  const message = status < 500 ? err.message : "Internal server error";

  if (status >= 500) {
    console.error("Request failed:", err);
  }

  res.status(status).json({ error: message });
});

export async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be configured before starting the server");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");

  const port = Number(process.env.PORT) || 5000;
  const server = app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });

  const shutdown = () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startServer().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exitCode = 1;
  });
}
