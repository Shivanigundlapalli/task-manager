import { useState } from "react";

function TaskItem({ task, onEdit, onStatusChange, onDelete, isBusy }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [error, setError] = useState(null);

  const save = async () => {
    const title = draftTitle.trim();
    if (!title) {
      setError("Task title cannot be empty");
      return;
    }
    if (title.length > 200) {
      setError("Task title must be 200 characters or fewer");
      return;
    }

    const saved = await onEdit(task._id, title);
    if (saved) {
      setDraftTitle(title);
      setIsEditing(false);
      setError(null);
    }
  };

  return (
    <li className={`task-item ${task.completed ? "completed" : "pending"}`}>
      <div className="task-content">
        {isEditing ? (
          <input
            className="edit-input"
            aria-label="Edit task title"
            maxLength={200}
            value={draftTitle}
            disabled={isBusy}
            onChange={(event) => {
              setDraftTitle(event.target.value);
              setError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                save();
              }
              if (event.key === "Escape") {
                setDraftTitle(task.title);
                setIsEditing(false);
                setError(null);
              }
            }}
          />
        ) : (
          <span className="task-title">{task.title}</span>
        )}
        {error && <span className="task-error" role="alert">{error}</span>}
      </div>

      <div className="task-actions">
        <select
          className={`status-select ${
            task.completed ? "status-completed" : "status-pending"
          }`}
          value={task.completed ? "completed" : "pending"}
          aria-label={`Status for ${task.title}`}
          disabled={isBusy}
          onChange={(e) =>
            onStatusChange(task._id, e.target.value === "completed")
          }
        >
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>

        {isEditing ? (
          <>
            <button
              className="task-action-btn"
              type="button"
              disabled={isBusy}
              onClick={save}
            >
              Save
            </button>
            <button
              className="task-action-btn"
              type="button"
              disabled={isBusy}
              onClick={() => {
                setDraftTitle(task.title);
                setIsEditing(false);
                setError(null);
              }}
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            className="task-action-btn"
            type="button"
            disabled={isBusy}
            onClick={() => setIsEditing(true)}
          >
            Edit
          </button>
        )}

        <button
          className="delete-btn"
          type="button"
          disabled={isBusy}
          onClick={() => onDelete(task._id)}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

export default TaskItem;
