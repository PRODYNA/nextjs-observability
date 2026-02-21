import TodoList from "@/components/TodoList";

export const dynamic = "force-dynamic";

interface Todo {
  id: string;
  title: string;
  checked: string;
  createdAt: string;
}

async function getTodos(): Promise<Todo[]> {
  if (!process.env.BACKEND_URL) {
    throw new Error("BACKEND_URL environment variable is required but not set");
  }
  const backendUrl = process.env.BACKEND_URL.replace(/\/+$/, "");
  const res = await fetch(`${backendUrl}/todos`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to fetch todos: ${res.status}`);
  return res.json();
}

export default async function Home() {
  const todos = await getTodos();
  const total = todos.length;
  const done = todos.filter((t) => t.checked === "true").length;
  const pending = total - done;

  return (
    <main className="page-container">
      <header className="dashboard-header">
        <h1 className="dashboard-title">
          <span className="plane-icon">✈️</span>
          Todo Dashboard
        </h1>
        <div className="dashboard-divider" />
        <p className="dashboard-subtitle">Flight Operations Control</p>
      </header>

      <div className="status-bar">
        <span className="status-bar-item">
          Total <span className="status-bar-value">{total}</span>
        </span>
        <span className="status-bar-dot">·</span>
        <span className="status-bar-item">
          Done <span className="status-bar-value">{done}</span>
        </span>
        <span className="status-bar-dot">·</span>
        <span className="status-bar-item">
          Pending <span className="status-bar-value">{pending}</span>
        </span>
      </div>

      <div className="board-panel">
        <TodoList initialTodos={todos} />
      </div>
    </main>
  );
}
