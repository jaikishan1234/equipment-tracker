import { Server } from "socket.io";

import env from "../config/env.js";

let io;

export function initSocket(server) {
  if (io) {
    return io;
  }

  io = new Server(server, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
    },
    allowRequest: (req, callback) => {
      const origin = req.headers.origin;

      if (!origin || origin === env.CLIENT_URL) {
        return callback(null, true);
      }

      return callback("Origin not allowed", false);
    },
  });

  return io;
}

export function getIO() {
  if (!io) {
    throw new Error(
      "Socket.IO has not been initialized. Call initSocket(server) before using getIO().",
    );
  }

  return io;
}
