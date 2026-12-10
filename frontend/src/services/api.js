import axios from "axios";

const getSessionId = () => {
  let sessionId = localStorage.getItem("sessionId");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("sessionId", sessionId);
  }
  return sessionId;
};

const baseURL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "/api/tasks"
    : "https://task-manager-lerp.onrender.com/api/tasks");

const API = axios.create({
  baseURL,
});

API.interceptors.request.use((config) => {
  config.headers["X-Session-ID"] = getSessionId();
  return config;
});

const retryRead = async (config) => {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await API.request(config);
    } catch (err) {
      if (attempt === 1 || (err.response && err.response.status < 500)) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
};

const errorMessage = (error, fallback) =>
  error.response?.data?.error || fallback;

const isTask = (task) =>
  task &&
  typeof task._id === "string" &&
  typeof task.title === "string" &&
  typeof task.completed === "boolean";

const validateTaskResponse = (response) => {
  if (!isTask(response.data)) {
    throw new Error("The server returned an invalid task response.");
  }
  return response;
};

export const fetchTasks = async () => {
  let response;
  try {
    response = await retryRead({ method: "GET", url: "/" });
  } catch (error) {
    throw new Error(errorMessage(error, "Unable to fetch tasks. Please try again."));
  }
  if (!Array.isArray(response.data) || !response.data.every(isTask)) {
    throw new Error("The server returned an invalid task list.");
  }
  return response;
};

export const addTask = async (title) => {
  let response;
  try {
    response = await API.post("/", { title });
  } catch (error) {
    throw new Error(errorMessage(error, "Unable to add task. Please try again."));
  }
  return validateTaskResponse(response);
};

export const updateTask = async (id, updates) => {
  let response;
  try {
    response = await API.put(`/${id}`, updates);
  } catch (error) {
    throw new Error(errorMessage(error, "Unable to update task. Please try again."));
  }
  return validateTaskResponse(response);
};

export const deleteTask = async (id) => {
  let response;
  try {
    response = await API.delete(`/${id}`);
  } catch (error) {
    throw new Error(errorMessage(error, "Unable to delete task. Please try again."));
  }
  if (response.data?.message !== "Task deleted") {
    throw new Error("The server returned an invalid delete response.");
  }
  return response;
};

