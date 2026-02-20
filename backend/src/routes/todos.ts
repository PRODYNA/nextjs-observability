import { Router, Request, Response } from "express";
import { randomUUID } from "crypto";
import { trace } from "@opentelemetry/api";
import rateLimit from "express-rate-limit";
import { getRedisClient } from "../services/redis";
import logger from "../logger";
import {
  todoCreateCounter,
  todoDeleteCounter,
  todoCheckCounter,
  todoUncheckCounter,
  todoViewCounter,
  redisOperationDuration,
} from "../metrics";

const router = Router();

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(limiter);

router.get("/", async (_req: Request, res: Response) => {
  const span = trace.getActiveSpan();
  logger.info("GET /todos handler start");
  try {
    const redis = getRedisClient();
    const start = Date.now();
    logger.debug({ operation: "keys", pattern: "todo:*" }, "Redis call");
    const keys = await redis.keys("todo:*");
    redisOperationDuration.record(Date.now() - start);

    const todos = await Promise.all(
      keys.map(async (key) => {
        const s = Date.now();
        logger.debug({ operation: "hgetall", key }, "Redis call");
        const hash = await redis.hgetall(key);
        redisOperationDuration.record(Date.now() - s);
        return { id: key.replace("todo:", ""), ...hash };
      })
    );

    span?.setAttribute("todo.count", todos.length);
    span?.addEvent("todos listed", { "todo.count": todos.length });
    todoViewCounter.add(1);
    logger.info({ count: todos.length }, "Listed todos");
    res.json(todos);
  } catch (err) {
    logger.error({ err }, "Failed to list todos");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  const span = trace.getActiveSpan();
  logger.info("POST /todos handler start");
  const { title } = req.body as { title?: string };
  if (!title) {
    logger.warn("Todo creation rejected: title is required");
    res.status(400).json({ error: "title is required" });
    return;
  }
  try {
    const redis = getRedisClient();
    const id = randomUUID();
    const key = `todo:${id}`;
    const createdAt = new Date().toISOString();

    const start = Date.now();
    logger.debug({ operation: "hset", key, title }, "Redis call");
    await redis.hset(key, { title, checked: "false", createdAt });
    redisOperationDuration.record(Date.now() - start);

    span?.setAttribute("todo.id", id);
    span?.addEvent("todo created", { "todo.id": id, "todo.title": title });
    todoCreateCounter.add(1);
    logger.info({ id, key, title }, "Created todo");
    res.status(201).json({ id, title, checked: "false", createdAt });
  } catch (err) {
    logger.error({ err }, "Failed to create todo");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req: Request, res: Response) => {
  const span = trace.getActiveSpan();
  const { id } = req.params;
  logger.info({ id }, "PATCH /todos/:id handler start");
  try {
    const redis = getRedisClient();
    const key = `todo:${id}`;

    const start = Date.now();
    logger.debug({ operation: "hgetall", key }, "Redis call");
    const hash = await redis.hgetall(key);
    redisOperationDuration.record(Date.now() - start);

    if (!hash || !hash.title) {
      logger.warn({ id, key }, "Todo not found for toggle");
      res.status(404).json({ error: "Todo not found" });
      return;
    }

    const newChecked = hash.checked === "true" ? "false" : "true";
    const s = Date.now();
    logger.debug({ operation: "hset", key, checked: newChecked }, "Redis call");
    await redis.hset(key, { checked: newChecked });
    redisOperationDuration.record(Date.now() - s);

    span?.setAttribute("todo.id", id);
    span?.setAttribute("todo.checked", newChecked === "true");
    span?.addEvent(newChecked === "true" ? "todo checked" : "todo unchecked", {
      "todo.id": id,
      "todo.title": hash.title,
    });
    if (newChecked === "true") {
      todoCheckCounter.add(1);
    } else {
      todoUncheckCounter.add(1);
    }
    logger.info({ id, title: hash.title, checked: newChecked }, "Toggled todo");
    res.json({ id, ...hash, checked: newChecked });
  } catch (err) {
    logger.error({ err }, "Failed to toggle todo");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  const span = trace.getActiveSpan();
  const { id } = req.params;
  logger.info({ id }, "DELETE /todos/:id handler start");
  try {
    const redis = getRedisClient();
    const key = `todo:${id}`;

    const fetchStart = Date.now();
    logger.debug({ operation: "hgetall", key }, "Redis call");
    const hash = await redis.hgetall(key);
    redisOperationDuration.record(Date.now() - fetchStart);

    if (!hash || !hash.title) {
      logger.warn({ id, key }, "Todo not found for deletion");
      res.status(404).json({ error: "Todo not found" });
      return;
    }

    const start = Date.now();
    logger.debug({ operation: "del", key }, "Redis call");
    await redis.del(key);
    redisOperationDuration.record(Date.now() - start);

    span?.setAttribute("todo.id", id);
    span?.addEvent("todo deleted", { "todo.id": id, "todo.title": hash.title });
    todoDeleteCounter.add(1);
    logger.info({ id, title: hash.title }, "Deleted todo");
    res.status(204).send();
  } catch (err) {
    logger.error({ err }, "Failed to delete todo");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
