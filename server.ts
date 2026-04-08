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

  // --- MOCK DATABASE ---
  const users: any[] = [];
  const listings: any[] = [
    {
      id: "1",
      title: "Premium PG for Boys",
      type: "PG",
      price: 8500,
      location: "Indore, MP",
      images: ["https://picsum.photos/seed/room1/800/600"],
      amenities: ["WiFi", "AC", "Food", "Laundry"],
      ownerId: "owner1",
      status: "approved",
      urgency: "Only 2 rooms left",
      rating: 4.8,
      reviewCount: 120,
      ownerRating: 4.9,
      ownerReviewCount: 450
    },
    {
      id: "2",
      title: "Cozy 1BHK Flat",
      type: "Flat",
      price: 12000,
      location: "Lucknow, UP",
      images: ["https://picsum.photos/seed/room2/800/600"],
      amenities: ["Kitchen", "Parking", "Security"],
      ownerId: "owner1",
      status: "approved",
      rating: 4.5,
      reviewCount: 45,
      ownerRating: 4.9,
      ownerReviewCount: 450
    },
    {
      id: "3",
      title: "Girls Hostel near University",
      type: "Hostel",
      price: 6000,
      location: "Jaipur, RJ",
      images: ["https://picsum.photos/seed/room3/800/600"],
      amenities: ["WiFi", "CCTV", "Library"],
      ownerId: "owner2",
      status: "approved",
      rating: 4.2,
      reviewCount: 30,
      ownerRating: 4.5,
      ownerReviewCount: 120
    }
  ];
  const bookings: any[] = [];
  const chats: any[] = [];
  const reviews: any[] = [
    { id: "r1", listingId: "1", userId: "u1", userName: "Amit Sharma", rating: 5, comment: "Excellent facilities and very clean!", createdAt: new Date() },
    { id: "r2", listingId: "1", userId: "u2", userName: "Rahul Verma", rating: 4, comment: "Good place, but food can be improved.", createdAt: new Date() },
  ];

  // --- AUTH SERVICE ---
  app.post("/api/auth/otp-send", (req, res) => {
    const { mobile } = req.body;
    // Simulate OTP sending
    console.log(`OTP sent to ${mobile}: 123456`);
    res.json({ success: true, message: "OTP sent successfully" });
  });

  app.post("/api/auth/otp-verify", (req, res) => {
    const { mobile, otp } = req.body;
    if (otp === "123456") {
      let user = users.find(u => u.mobile === mobile);
      if (!user) {
        user = { id: Math.random().toString(36).substr(2, 9), mobile, role: "user", name: "", city: "" };
        users.push(user);
      }
      const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
      res.json({ success: true, token, user });
    } else {
      res.status(400).json({ success: false, message: "Invalid OTP" });
    }
  });

  // --- LISTING SERVICE ---
  app.get("/api/listings", (req, res) => {
    res.json(listings.filter(l => l.status === "approved"));
  });

  app.get("/api/listings/:id", (req, res) => {
    const listing = listings.find(l => l.id === req.params.id);
    if (listing) res.json(listing);
    else res.status(404).json({ message: "Listing not found" });
  });

  app.post("/api/listings", (req, res) => {
    // In a real app, we'd verify the token and owner role
    const newListing = {
      id: Math.random().toString(36).substr(2, 9),
      ...req.body,
      status: "pending",
    };
    listings.push(newListing);
    res.json(newListing);
  });

  // --- BOOKING SERVICE ---
  app.post("/api/bookings", (req, res) => {
    const booking = {
      id: Math.random().toString(36).substr(2, 9),
      ...req.body,
      status: "confirmed",
      createdAt: new Date(),
    };
    bookings.push(booking);
    res.json(booking);
  });

  app.get("/api/bookings/user/:userId", (req, res) => {
    res.json(bookings.filter(b => b.userId === req.params.userId));
  });

  // --- REVIEW SERVICE ---
  app.get("/api/listings/:id/reviews", (req, res) => {
    res.json(reviews.filter(r => r.listingId === req.params.id));
  });

  app.post("/api/reviews", (req, res) => {
    const { listingId, userId, userName, rating, comment } = req.body;
    const newReview = {
      id: Math.random().toString(36).substr(2, 9),
      listingId,
      userId,
      userName,
      rating,
      comment,
      createdAt: new Date(),
    };
    reviews.push(newReview);
    
    // Update listing rating (simplified)
    const listing = listings.find(l => l.id === listingId);
    if (listing) {
      const listingReviews = reviews.filter(r => r.listingId === listingId);
      const avgRating = listingReviews.reduce((acc, r) => acc + r.rating, 0) / listingReviews.length;
      listing.rating = parseFloat(avgRating.toFixed(1));
      listing.reviewCount = listingReviews.length;
    }
    
    res.json(newReview);
  });

  // --- CHAT SERVICE (Socket.io) ---
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join_room", (roomId) => {
      socket.join(roomId);
    });

    socket.on("send_message", (data) => {
      const message = {
        id: Math.random().toString(36).substr(2, 9),
        ...data,
        timestamp: new Date(),
      };
      chats.push(message);
      io.to(data.roomId).emit("receive_message", message);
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
