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

