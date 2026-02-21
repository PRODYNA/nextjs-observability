import TodoList from "@/components/TodoList";

interface Todo {
  id: string;
  title: string;
  checked: string;
  createdAt: string;
}

async function getTodos(): Promise<Todo[]> {
  const backendUrl = process.env.BACKEND_URL ?? "http://localhost:4000";
  const rawBasePath = process.env.BACKEND_BASE_PATH ?? "";
  const trimmed = rawBasePath.replace(/\/+$/, "");
  const basePath = !trimmed || trimmed === "/" ? "" : trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const res = await fetch(`${backendUrl}${basePath}/todos`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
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
