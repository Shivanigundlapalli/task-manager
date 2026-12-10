import { useState } from "react";

function TaskForm({ onAdd, isSubmitting }) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Task title cannot be empty");
      return;
    }
    if (trimmedTitle.length > 200) {
      setError("Task title must be 200 characters or fewer");
      return;
    }

    try {
      await onAdd(trimmedTitle);
      setTitle("");
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to add task");
    }
  };

  return (
    <>
      {error && <div className="error" role="alert">{error}</div>}
      <form className="task-form" onSubmit={submit}>
        <input
          className="task-input"
          type="text"
          placeholder="What needs to be done? Add a new task..."
          value={title}
          maxLength={200}
          aria-label="Task title"
          onChange={(e) => {
            setTitle(e.target.value);
            setError(null);
          }}
          autoFocus
        />
        <button className="add-btn" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Adding..." : "+ Add"}
        </button>
      </form>
    </>
  );
}

export default TaskForm;
