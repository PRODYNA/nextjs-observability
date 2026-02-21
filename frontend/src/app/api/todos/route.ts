import { NextRequest, NextResponse } from "next/server";
import { trace } from "@opentelemetry/api";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

/**
 * Normalise BACKEND_BASE_PATH so that:
 *   undefined / "" / "/"  => ""
 *   "/api"  / "/api/"     => "/api"
 */
function normalizeBasePath(raw: string | undefined): string {
  if (!raw) return "";
  const trimmed = raw.replace(/\/+$/, "");
  if (!trimmed || trimmed === "/") return "";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

const BASE_PATH = normalizeBasePath(process.env.BACKEND_BASE_PATH);
const TODOS_URL = `${BACKEND_URL}${BASE_PATH}/todos`;

const tracer = trace.getTracer("nextjs-frontend");

export async function GET() {
  return tracer.startActiveSpan("frontend.todos.list", async (span) => {
    try {
      const res = await fetch(TODOS_URL);
      const data = await res.json();
      span.setAttribute("todo.count", Array.isArray(data) ? data.length : 0);
      return NextResponse.json(data, { status: res.status });
    } catch (err) {
      span.recordException(err as Error);
      return NextResponse.json({ error: "Failed to fetch todos" }, { status: 500 });
    } finally {
      span.end();
    }
  });
}

export async function POST(req: NextRequest) {
  return tracer.startActiveSpan("frontend.todos.create", async (span) => {
    try {
      const body = await req.json() as { title?: string };
      span.setAttribute("todo.title", body.title ?? "");
      const res = await fetch(TODOS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      return NextResponse.json(data, { status: res.status });
    } catch (err) {
      span.recordException(err as Error);
      return NextResponse.json({ error: "Failed to create todo" }, { status: 500 });
    } finally {
      span.end();
    }
  });
}

export async function PATCH(req: NextRequest) {
  return tracer.startActiveSpan("frontend.todos.toggle", async (span) => {
    try {
      const { id } = await req.json() as { id: string };
      const res = await fetch(`${TODOS_URL}/${id}`, {
        method: "PATCH",
      });
      const data = await res.json();
      return NextResponse.json(data, { status: res.status });
    } catch (err) {
      span.recordException(err as Error);
      return NextResponse.json({ error: "Failed to toggle todo" }, { status: 500 });
    } finally {
      span.end();
    }
  });
}

export async function DELETE(req: NextRequest) {
  return tracer.startActiveSpan("frontend.todos.delete", async (span) => {
    try {
      const { id } = await req.json() as { id: string };
      span.setAttribute("todo.id", id);
      const res = await fetch(`${TODOS_URL}/${id}`, {
        method: "DELETE",
      });
      if (res.status === 204) {
        return new NextResponse(null, { status: 204 });
      }
      const data = await res.json();
      return NextResponse.json(data, { status: res.status });
    } catch (err) {
      span.recordException(err as Error);
      return NextResponse.json({ error: "Failed to delete todo" }, { status: 500 });
    } finally {
      span.end();
    }
  });
}
