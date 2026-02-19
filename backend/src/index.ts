import express from "express";
import cors from "cors";
import todosRouter from "./routes/todos";
import logger from "./logger";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/todos", todosRouter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

const port = parseInt(process.env.PORT ?? "4000", 10);

app.listen(port, () => {
  logger.info({ port }, "Backend started");
});
