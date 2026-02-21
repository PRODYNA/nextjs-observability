"use client";

interface Todo {
  id: string;
  title: string;
  checked: string;
  createdAt: string;
}

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  const isDone = todo.checked === "true";
  return (
    <li className="todo-item">
      <button
        className={`status-badge ${isDone ? "status-badge--done" : "status-badge--pending"}`}
        onClick={() => onToggle(todo.id)}
        aria-label={isDone ? "Mark as pending" : "Mark as done"}
      >
        {isDone ? "✓ DONE" : "● PENDING"}
      </button>
      <span className={`todo-title ${isDone ? "todo-title--done" : ""}`}>
        {todo.title}
      </span>
      <span className="todo-date">{formatDate(todo.createdAt)}</span>
      <button
        className="delete-button"
        onClick={() => onDelete(todo.id)}
        aria-label="Delete todo"
      >
        ✕ DEL
      </button>
    </li>
  );
}
