"use client";

import { useState } from "react";
import TodoItem from "./TodoItem";
import AddTodo from "./AddTodo";

interface Todo {
  id: string;
  title: string;
  checked: string;
  createdAt: string;
}

interface TodoListProps {
  initialTodos: Todo[];
}

export default function TodoList({ initialTodos }: TodoListProps) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);

  async function handleAdd(title: string) {
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    if (res.ok) {
      const newTodo: Todo = await res.json();
      setTodos((prev) => [...prev, newTodo]);
    }
  }

  async function handleToggle(id: string) {
    const res = await fetch(`/api/todos/${id}`, {
      method: "PATCH",
    });
    if (res.ok) {
      const updated: Todo = await res.json();
      setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } else {
      console.error("Toggle failed:", res.status, await res.text());
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/todos/${id}`, {
      method: "DELETE",
    });
    if (res.ok || res.status === 204) {
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } else {
      console.error("Delete failed:", res.status, await res.text());
    }
  }

  return (
    <div>
      <AddTodo onAdd={handleAdd} />
      <div className="board-header">
        <span>Status</span>
        <span>Task</span>
        <span className="col-date">Created</span>
        <span>Actions</span>
      </div>
      <ul className="todo-list">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
      </ul>
    </div>
  );
}
