# Demo application

Next JS application that has

* A Web UI
* A backend
* Uses a Redis database

## Business Logic

The application offers a simple TODO application where users can:

* See the list of current Todos. Each todo is either checked or unchecked
* Check or uncheck a todo
* Create a new Todo
* Delete a todo


## Architecture

Frontend is a Web Application. Backend offers a REST API. 
The backend uses a Redis database as persistent storage.


## Observability

All components (Frontend and Backend) send metrics and traces
to a configutable OTLP endpoint.
Logs are in JSON format and contain the trace_id and span_id

## Docker Compose

The frontend, the backend and redis are started using Docker Compose

## Configurable base path

By default the backend serves its routes at the root (`/todos`, `/health`).
You can mount all backend routes under a sub-path by setting environment variables:

| Service  | Variable            | Example              | Effect                              |
|----------|---------------------|----------------------|-------------------------------------|
| backend  | `BASE_PATH`         | `/api`               | Routes become `/api/todos`, `/api/health` |
| frontend | `BACKEND_URL`       | `http://traefik/api` | Required. Frontend calls `${BACKEND_URL}/todos`. Include the base path directly in the URL. |

`BACKEND_URL` is a **required** environment variable for the frontend — if it is not set the frontend will crash on startup.

When using a sub-path (e.g. via Traefik), include the path directly in `BACKEND_URL`:

```
BACKEND_URL=http://traefik/api
```
