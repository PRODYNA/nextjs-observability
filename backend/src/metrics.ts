import { metrics } from "@opentelemetry/api";

const meter = metrics.getMeter("todo-backend", "1.0.0");

export const todoCreateCounter = meter.createCounter("todo.create", {
  description: "Total number of todos created",
});

export const todoDeleteCounter = meter.createCounter("todo.delete", {
  description: "Total number of todos deleted",
});

export const todoCheckCounter = meter.createCounter("todo.check", {
  description: "Total number of todos checked",
});

export const todoUncheckCounter = meter.createCounter("todo.uncheck", {
  description: "Total number of todos unchecked",
});

export const todoViewCounter = meter.createCounter("todo.view", {
  description: "Total number of todo list views",
});

export const redisOperationDuration = meter.createHistogram(
  "redis.operation.duration",
  {
    unit: "ms",
    description: "Duration of Redis operations in milliseconds",
  }
);
