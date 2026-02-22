# Todo Backend

Express.js REST API that manages TODO items in Redis, fully instrumented with OpenTelemetry.

## Architecture

```mermaid
graph LR
    Client[Client / Frontend] -->|HTTP| Express[Express Server]
    Express --> Router[Todos Router]
    Router --> Redis[(Redis)]
    Express --> OTel[OpenTelemetry SDK]
    OTel -->|OTLP HTTP| Collector[OTel Collector]
```

The backend is a Node.js application built with Express and TypeScript. It exposes a REST API for CRUD operations on TODO items, using Redis as persistent storage. Every request is logged with [Pino](https://github.com/pinojs/pino) in JSON format and enriched with trace context.

### Source Layout

| File | Purpose |
|------|---------|
| `src/index.ts` | Express app setup, middleware, route mounting |
| `src/routes/todos.ts` | CRUD route handlers for `/todos` |
| `src/services/redis.ts` | Singleton Redis client (ioredis) |
| `src/instrumentation.ts` | OpenTelemetry SDK initialisation |
| `src/metrics.ts` | Custom OpenTelemetry metric definitions |
| `src/logger.ts` | Pino logger with automatic trace/span ID injection |

## Routes

All routes are mounted under an optional base path (see [Configuration](#configuration)).

| Method | Path | Description | Success Status |
|--------|------|-------------|----------------|
| `GET` | `/todos` | List all todos | `200` |
| `POST` | `/todos` | Create a new todo (body: `{ "title": "…" }`) | `201` |
| `PATCH` | `/todos/:id` | Toggle the checked state of a todo | `200` |
| `DELETE` | `/todos/:id` | Delete a todo | `204` |
| `GET` | `/health` | Health check | `200` |

Rate limiting is applied to the `/todos` routes (100 requests per minute per client).

## Configuration

Configuration is done via environment variables.

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `4000` | HTTP listen port |
| `BASE_PATH` | _(empty – routes at root)_ | Mount all routes under a sub-path (e.g. `/api`) |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection string |
| `LOG_LEVEL` | `info` | Pino log level (`trace`, `debug`, `info`, `warn`, `error`, `fatal`) |
| `OTEL_SERVICE_NAME` | `todo-backend` | Service name reported to the OTel collector |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | `http://localhost:4318` | OTLP HTTP endpoint for traces, metrics, and logs |

## OpenTelemetry Integration

```mermaid
flowchart TD
    subgraph Backend Process
        App[Express App]
        Inst[instrumentation.ts]
        Met[metrics.ts]
        Log[logger.ts]
    end
    Inst -->|Traces| Collector[OTel Collector]
    Inst -->|Metrics| Collector
    Inst -->|Logs| Collector
    Met -->|Counters & Histograms| Inst
    Log -->|trace_id / span_id| App
```

OpenTelemetry is loaded **before** the application starts by requiring `instrumentation.ts` via `--require`. This ensures all HTTP, Express, and Redis calls are automatically instrumented.

### Traces

Auto-instrumentation is enabled for:

- **HTTP** – inbound/outbound HTTP requests
- **Express** – route-level spans
- **ioredis** – Redis command spans

Route handlers also add custom span attributes (`todo.id`, `todo.count`) and events (`todo created`, `todo deleted`, etc.).

### Metrics

Custom metrics defined in `metrics.ts`:

| Metric | Type | Description |
|--------|------|-------------|
| `todo.create` | Counter | Total todos created |
| `todo.delete` | Counter | Total todos deleted |
| `todo.check` | Counter | Total todos checked |
| `todo.uncheck` | Counter | Total todos unchecked |
| `todo.view` | Counter | Total todo list views |
| `redis.operation.duration` | Histogram (ms) | Duration of Redis operations |

Metrics are exported every 10 seconds via OTLP HTTP.

### Logs

The Pino logger automatically injects `trace_id`, `span_id`, and `trace_flags` from the active OpenTelemetry span context into every JSON log line, enabling log-to-trace correlation.

## Building the Docker Image

The Dockerfile uses a multi-stage build with Node 25 Alpine.

```bash
# Build the image
docker build -t todo-backend ./backend

# Run the container
docker run -p 4000:4000 \
  -e REDIS_URL=redis://host.docker.internal:6379 \
  todo-backend
```

| Stage | What happens |
|-------|-------------|
| **builder** | Installs dependencies (`npm ci`), compiles TypeScript to `dist/` |
| **runtime** | Copies `node_modules` and `dist/`, exposes port `4000`, starts with `node --require ./dist/instrumentation.js dist/index.js` |

## Local Development

```bash
# Install dependencies
npm install

# Start in development mode (requires a running Redis)
npm run dev

# Build for production
npm run build

# Start production build
npm start
```
