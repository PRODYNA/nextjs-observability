import express from "express";
import cors from "cors";
import todosRouter from "./routes/todos";
import logger from "./logger";

const app = express();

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

app.use("/todos", todosRouter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

const port = parseInt(process.env.PORT ?? "4000", 10);

app.listen(port, () => {
  logger.info({ port }, "Backend started");
});
