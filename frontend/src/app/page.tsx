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
  return (
    <main style={{ maxWidth: 600, margin: "40px auto", padding: "0 16px" }}>
      <h1>Todo App</h1>
      <TodoList initialTodos={todos} />
    </main>
  );
}
