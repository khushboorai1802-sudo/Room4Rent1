import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";
import { createServer as createViteServer } from "vite";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "stayease-secret-key-123";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  app.use(express.json());

  // --- CHAT & NOTIFICATION SERVICE HELPERS ---
  const sendNotification = (userId: string, notification: any) => {
    io.to(`user_${userId}`).emit("notification", {
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      read: false,
      ...notification
    });
  };

  // --- REAL-TIME GATEWAY (Socket.io) ---
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join_user_room", (userId) => {
      socket.join(`user_${userId}`);
      console.log(`User ${userId} joined their private notification room`);
    });

    socket.on("join_room", (roomId) => {
      socket.join(roomId);
    });

    socket.on("send_message", (data) => {
      const message = {
        id: Math.random().toString(36).substr(2, 9),
        ...data,
        timestamp: new Date(),
      };
      io.to(data.roomId).emit("receive_message", message);

      // Notify recipient
      if (data.recipientId) {
        sendNotification(data.recipientId, {
          type: "message",
          title: "New Message",
          body: `${data.senderName}: ${data.text.substring(0, 50)}${data.text.length > 50 ? '...' : ''}`,
          data: { roomId: data.roomId }
        });
      }
    });

    // Trigger notification manually from client (for demo/simplicity)
    socket.on("trigger_notification", (data) => {
      const { userId, title, body, type } = data;
      sendNotification(userId, { title, body, type });
    });

    socket.on("disconnect", () => {
      console.log("User disconnected");
    });
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const PORT = 3000;
  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
