import TodoList from "@/components/TodoList";
import DashboardHeader from "@/components/DashboardHeader";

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
      <DashboardHeader total={total} done={done} pending={pending} />

      <div className="board-panel">
        <TodoList initialTodos={todos} />
      </div>
    </main>
  );
}
