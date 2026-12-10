import { useEffect, useState } from "react";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import {
  fetchTasks,
  addTask,
  updateTask,
  deleteTask,
} from "../services/api";

function Home() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyTaskIds, setBusyTaskIds] = useState(() => new Set());

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchTasks();
      setTasks(res.data);
    } catch (err) {
      setError(err.message || "Failed to load tasks. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleAdd = async (title) => {
    setIsSubmitting(true);
    try {
      const res = await addTask(title);
      setTasks((prev) => [res.data, ...prev]);
      setError(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const runTaskAction = async (id, action) => {
    setBusyTaskIds((prev) => new Set(prev).add(id));
    try {
      await action();
      setError(null);
      return true;
    } catch (err) {
      setError(err.message || "The task could not be updated. Please try again.");
      return false;
    } finally {
      setBusyTaskIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleStatusChange = (id, completed) =>
    runTaskAction(id, async () => {
      const res = await updateTask(id, { completed });
      setTasks((prev) =>
        prev.map((t) => (t._id === id ? res.data : t))
      );
    });

  const handleEdit = (id, title) =>
    runTaskAction(id, async () => {
      const res = await updateTask(id, { title });
      setTasks((prev) =>
        prev.map((task) => (task._id === id ? res.data : task))
      );
    });

  const handleDelete = (id) =>
    runTaskAction(id, async () => {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    });

  const filteredTasks =
    filter === "all"
      ? tasks
      : tasks.filter((t) =>
          filter === "completed" ? t.completed : !t.completed
        );

  return (
    <div className="app">
      <div className="container">
        <div className="header">
          <h1>Task Manager</h1>
        </div>

        {error && (
          <div className="error" role="alert">
            <div className="error-content">{error}</div>
            <button className="error-retry-btn" onClick={loadTasks}>
              Reload tasks
            </button>
          </div>
        )}

        <TaskForm onAdd={handleAdd} isSubmitting={isSubmitting} />

        <div className="filters">
          <button
            className={`filter-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === "completed" ? "active" : ""}`}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
          <button
            className={`filter-btn ${filter === "pending" ? "active" : ""}`}
            onClick={() => setFilter("pending")}
          >
            Pending
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading tasks...</div>
        ) : error && tasks.length === 0 ? null : (
          <TaskList
            tasks={filteredTasks}
            onEdit={handleEdit}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
            busyTaskIds={busyTaskIds}
          />
        )}
      </div>
    </div>
  );
}

export default Home;
