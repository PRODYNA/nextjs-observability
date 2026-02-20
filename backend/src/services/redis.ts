import Redis from "ioredis";
import logger from "../logger";

let client: Redis | null = null;

export function getRedisClient(): Redis {
  if (!client) {
    const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";
    logger.info({ redisUrl }, "Creating Redis client");
    client = new Redis(redisUrl);

    client.on("connect", () => logger.info("Redis connecting"));
    client.on("ready", () => logger.info("Redis ready"));
    client.on("reconnecting", () => logger.warn("Redis reconnecting"));
    client.on("error", (err: Error) => logger.error({ err }, "Redis error"));
    client.on("end", () => logger.warn("Redis connection ended"));
  }
  return client;
}
