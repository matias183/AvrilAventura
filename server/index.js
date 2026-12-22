import dotenv from "dotenv";
import express from "express";
import { fileURLToPath } from "node:url";
import { checkAtlasConnection, closeMongoClient } from "./db.js";

dotenv.config({
  path: fileURLToPath(new URL("../../atlas-credentials.env", import.meta.url)),
});

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/db-health", async (_request, response) => {
  try {
    await checkAtlasConnection();
    response.json({ status: "ok", database: "connected" });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown MongoDB connection error.";
    console.error(`Atlas health check failed: ${message}`);
    response.status(503).json({ status: "error", message });
  }
});

const server = app.listen(port, "127.0.0.1", () => {
  console.log(`API server listening on http://127.0.0.1:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    server.close(async (error) => {
      if (error) {
        console.error("Failed to close the API server:", error);
        process.exitCode = 1;
        return;
      }

      try {
        await closeMongoClient();
      } catch (closeError) {
        console.error("Failed to close the MongoDB client:", closeError);
        process.exitCode = 1;
      }
    });
  });
}
