import Task from "../models/Task.js";
import mongoose from "mongoose";

const MAX_TITLE_LENGTH = 200;

function requestError(status, message) {
  return Object.assign(new Error(message), { status });
}

function getSessionId(req) {
  const sessionId = req.get("X-Session-ID");
  if (!sessionId || sessionId.length > 128 || sessionId.trim() !== sessionId) {
    throw requestError(400, "A valid session ID is required");
  }
  return sessionId;
}

function validateTitle(title) {
  if (typeof title !== "string" || !title.trim()) {
    throw requestError(400, "Title is required");
  }
  if (title.trim().length > MAX_TITLE_LENGTH) {
    throw requestError(400, `Title must be ${MAX_TITLE_LENGTH} characters or fewer`);
  }
  return title.trim();
}

function validateId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw requestError(400, "Invalid task ID");
  }
}

function validateBody(body, allowedFields) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw requestError(400, "A JSON object is required");
  }
  if (Object.keys(body).some((field) => !allowedFields.includes(field))) {
    throw requestError(400, "Request contains unsupported fields");
  }
}

export const getTasks = async (req, res) => {
  const sessionId = getSessionId(req);
  const tasks = await Task.find({ sessionId }).sort({ createdAt: -1 });
  res.json(tasks);
};

export const createTask = async (req, res) => {
  const sessionId = getSessionId(req);
  validateBody(req.body, ["title"]);
  const title = validateTitle(req.body.title);
  const task = await Task.create({ title, sessionId });
  res.status(201).json(task);
};

export const updateTask = async (req, res) => {
  const sessionId = getSessionId(req);
  validateId(req.params.id);
  validateBody(req.body, ["title", "completed"]);

  const updates = {};
  if (Object.hasOwn(req.body, "title")) {
    updates.title = validateTitle(req.body.title);
  }
  if (Object.hasOwn(req.body, "completed")) {
    if (typeof req.body.completed !== "boolean") {
      throw requestError(400, "Completed must be a boolean");
    }
    updates.completed = req.body.completed;
  }
  if (Object.keys(updates).length === 0) {
    throw requestError(400, "At least one task field must be provided");
  }

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, sessionId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!task) {
    throw requestError(404, "Task not found");
  }
  res.json(task);
};

export const deleteTask = async (req, res) => {
  const sessionId = getSessionId(req);
  validateId(req.params.id);
  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    sessionId,
  });
  if (!task) {
    throw requestError(404, "Task not found");
  }
  res.status(200).json({ message: "Task deleted" });
};
