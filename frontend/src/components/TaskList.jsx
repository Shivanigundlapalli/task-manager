import TaskItem from "./TaskItem.jsx";

function TaskList({
  tasks,
  onEdit,
  onStatusChange,
  onDelete,
  busyTaskIds,
}) {
  if (tasks.length === 0) {
    return <p className="empty-state">No tasks found</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          onEdit={onEdit}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
          isBusy={busyTaskIds.has(task._id)}
        />
      ))}
    </ul>
  );
}

export default TaskList;
