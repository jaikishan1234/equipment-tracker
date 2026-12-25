import http from "node:http";

import app from "./app.js";
import { connectDB, disconnectDB } from "./config/db.js";
import env from "./config/env.js";
import { initSocket } from "./sockets/socket.js";

// Create HTTP server (also used for Socket.IO)
const server = http.createServer(app);
const io = initSocket(server);

let isShuttingDown = false;

const shutdown = (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  // io.close() disconnects Socket.IO clients and closes the HTTP server once
  io.close(async (error) => {
    if (error) {
      console.error("Error while closing server:", error);
      process.exit(1);
    }

    try {
      await disconnectDB();
    } catch (error) {
      console.error("Error while disconnecting from database:", error);
      process.exit(1);
    }

    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

server.on("error", (error) => {
  console.error("Server error:", error);
  process.exit(1);
});

const startServer = async () => {
  try {
    await connectDB();
    console.log("Database connected successfully");

    server.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
