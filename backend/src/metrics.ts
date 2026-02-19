import { metrics } from "@opentelemetry/api";

const meter = metrics.getMeter("todo-backend", "1.0.0");

export const todoCreatedCounter = meter.createCounter("todo.created.total", {
  description: "Total number of todos created",
});

export const todoDeletedCounter = meter.createCounter("todo.deleted.total", {
  description: "Total number of todos deleted",
});

export const todoToggledCounter = meter.createCounter("todo.toggled.total", {
  description: "Total number of todo check/uncheck operations",
});

export const redisOperationDuration = meter.createHistogram(
  "redis.operation.duration",
  {
    unit: "ms",
    description: "Duration of Redis operations in milliseconds",
  }
);
