import http from "http";
import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth";
import { createMessagesRouter } from "./routes/messages";
import { store } from "./store";
import { createWebSocketServer } from "./websocket";

const PORT = Number(process.env.PORT) || 3001;

const app = express();
const server = http.createServer(app);
const wss = createWebSocketServer(server);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/cities", (_req, res) => {
  res.json(store.cities);
});

app.use("/api", authRouter);
app.use("/api/messages", createMessagesRouter(wss));

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
);

server.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
  console.log(`WebSocket endpoint: ws://localhost:${PORT}/ws`);
  console.log(`Demo login: username=demo, password=demo123`);
});
