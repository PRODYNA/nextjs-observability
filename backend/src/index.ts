import express from "express";
import cors from "cors";
import todosRouter from "./routes/todos";
import logger from "./logger";

/**
 * Normalise BASE_PATH so that:
 *   undefined / "" / "/"  => ""   (mount at root)
 *   "/api"  / "/api/"     => "/api"
 */
function normalizeBasePath(raw: string | undefined): string {
  if (!raw) return "";
  const trimmed = raw.replace(/\/+$/, ""); // strip trailing slashes
  if (!trimmed || trimmed === "/") return "";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

const basePath = normalizeBasePath(process.env.BASE_PATH);

const app = express();
app.set("trust proxy", 1);

app.set("trust proxy", 1); // trust the first proxy (e.g. Traefik)

app.use(cors());
app.use(express.json());

// Access log middleware (method/path/status)
app.use((req, res, next) => {
  res.on("finish", () => {
    const level =
      res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info";

    logger[level](
      {
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        user_agent: req.headers["user-agent"],
      },
      `HTTP ${req.method} ${req.originalUrl}`
    );
  });

  next();
});

app.use(`${basePath}/todos`, todosRouter);

app.get(`${basePath}/health`, (_req, res) => {
  res.json({ status: "ok" });
});

const port = parseInt(process.env.PORT ?? "4000", 10);

app.listen(port, () => {
  logger.info({ port, basePath: basePath || "/" }, "Backend started");
});
