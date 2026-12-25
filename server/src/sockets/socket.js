import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import env from "../config/env.js";
import User from "../models/user.model.js";

let io;

function getTokenFromCookieHeader(cookieHeader) {
  if (!cookieHeader) {
    return null;
  }

  for (const part of cookieHeader.split(";")) {
    const entry = part.trim();

    if (!entry.startsWith("token=")) {
      continue;
    }

    const value = entry.slice("token=".length).trim();

    if (!value) {
      return null;
    }

    try {
      return decodeURIComponent(value) || null;
    } catch {
      return null;
    }
  }

  return null;
}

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

  io.use(async (socket, next) => {
    try {
      const token = getTokenFromCookieHeader(socket.handshake.headers.cookie);

      if (!token) {
        return next(new Error("Unauthorized"));
      }

      const decoded = jwt.verify(token, env.JWT_SECRET, {
        algorithms: ["HS256"],
      });

      if (!mongoose.isObjectIdOrHexString(decoded.id)) {
        return next(new Error("Unauthorized"));
      }

      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error("Unauthorized"));
      }

      socket.data.userId = user._id.toString();

      return next();
    } catch {
      return next(new Error("Unauthorized"));
    }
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
