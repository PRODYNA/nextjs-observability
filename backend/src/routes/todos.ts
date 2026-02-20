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
  try {
    const redis = getRedisClient();
    const start = Date.now();
    const keys = await redis.keys("todo:*");
    redisOperationDuration.record(Date.now() - start);

    const todos = await Promise.all(
      keys.map(async (key) => {
        const s = Date.now();
        const hash = await redis.hgetall(key);
        redisOperationDuration.record(Date.now() - s);
        return { id: key.replace("todo:", ""), ...hash };
      })
    );

    span?.setAttribute("todo.count", todos.length);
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
  const { title } = req.body as { title?: string };
  if (!title) {
    res.status(400).json({ error: "title is required" });
    return;
  }
  try {
    const redis = getRedisClient();
    const id = randomUUID();
    const key = `todo:${id}`;
    const createdAt = new Date().toISOString();

    const start = Date.now();
    await redis.hset(key, { title, checked: "false", createdAt });
    redisOperationDuration.record(Date.now() - start);

    span?.setAttribute("todo.id", id);
    todoCreateCounter.add(1);
    logger.info({ id, title }, "Created todo");
    res.status(201).json({ id, title, checked: "false", createdAt });
  } catch (err) {
    logger.error({ err }, "Failed to create todo");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req: Request, res: Response) => {
  const span = trace.getActiveSpan();
  const { id } = req.params;
  try {
    const redis = getRedisClient();
    const key = `todo:${id}`;

    const start = Date.now();
    const hash = await redis.hgetall(key);
    redisOperationDuration.record(Date.now() - start);

    if (!hash || !hash.title) {
      res.status(404).json({ error: "Todo not found" });
      return;
    }

    const newChecked = hash.checked === "true" ? "false" : "true";
    const s = Date.now();
    await redis.hset(key, { checked: newChecked });
    redisOperationDuration.record(Date.now() - s);

    span?.setAttribute("todo.id", id);
    span?.setAttribute("todo.checked", newChecked === "true");
    if (newChecked === "true") {
      todoCheckCounter.add(1);
    } else {
      todoUncheckCounter.add(1);
    }
    logger.info({ id, checked: newChecked }, "Toggled todo");
    res.json({ id, ...hash, checked: newChecked });
  } catch (err) {
    logger.error({ err }, "Failed to toggle todo");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  const span = trace.getActiveSpan();
  const { id } = req.params;
  try {
    const redis = getRedisClient();
    const key = `todo:${id}`;

    const start = Date.now();
    const deleted = await redis.del(key);
    redisOperationDuration.record(Date.now() - start);

    if (deleted === 0) {
      res.status(404).json({ error: "Todo not found" });
      return;
    }

    span?.setAttribute("todo.id", id);
    todoDeleteCounter.add(1);
    logger.info({ id }, "Deleted todo");
    res.status(204).send();
  } catch (err) {
    logger.error({ err }, "Failed to delete todo");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
