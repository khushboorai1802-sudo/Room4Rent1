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

  // --- EMAIL SERVICE ---
  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.ethereal.email",
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  app.post("/api/send-booking-email", async (req, res) => {
    const { guestEmail, ownerEmail, bookingDetails } = req.body;

    if (!guestEmail || !ownerEmail || !bookingDetails) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      // Email to Guest
      const guestMailOptions = {
        from: `"StayEase" <${process.env.SMTP_USER || "noreply@stayease.com"}>`,
        to: guestEmail,
        subject: `Booking Confirmed: ${bookingDetails.listingTitle}`,
        html: `
          <h1>Booking Confirmation</h1>
          <p>Hi there,</p>
          <p>Your booking for <strong>${bookingDetails.listingTitle}</strong> has been successful.</p>
          <p><strong>Details:</strong></p>
          <ul>
            <li>Move-in Date: ${bookingDetails.moveInDate}</li>
            <li>Deposit Amount: ₹${bookingDetails.depositAmount}</li>
            <li>Status: ${bookingDetails.status}</li>
          </ul>
          <p>Next steps: The property owner will contact you shortly to coordinate the move-in process.</p>
          <p>Best regards,<br/>The StayEase Team</p>
        `,
      };

      // Email to Owner
      const ownerMailOptions = {
        from: `"StayEase" <${process.env.SMTP_USER || "noreply@stayease.com"}>`,
        to: ownerEmail,
        subject: `New Booking Request: ${bookingDetails.listingTitle}`,
        html: `
          <h1>New Booking Received</h1>
          <p>Hello,</p>
          <p>You have a new booking for your property: <strong>${bookingDetails.listingTitle}</strong>.</p>
          <p><strong>Booking Details:</strong></p>
          <ul>
            <li>Guest Email: ${guestEmail}</li>
            <li>Move-in Date: ${bookingDetails.moveInDate}</li>
            <li>Deposit Amount: ₹${bookingDetails.depositAmount}</li>
          </ul>
          <p>Please log in to your dashboard to manage this booking.</p>
          <p>Best regards,<br/>The StayEase Team</p>
        `,
      };

      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        await Promise.all([
          transporter.sendMail(guestMailOptions),
          transporter.sendMail(ownerMailOptions),
        ]);
        console.log("Emails sent successfully to guest and owner");
      } else {
        console.log("SMTP credentials missing. Mocking email send.");
        console.log("Guest Email:", guestMailOptions.html);
        console.log("Owner Email:", ownerMailOptions.html);
      }

      res.json({ success: true, message: "Emails triggered successfully" });
    } catch (error) {
      console.error("Error sending email:", error);
      res.status(500).json({ error: "Failed to send emails" });
    }
  });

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
