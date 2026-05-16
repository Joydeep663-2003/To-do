require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const PORT = Number(process.env.PORT) || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "";

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: CORS_ORIGIN,
    methods: ["GET", "POST"],
  },
});

/** roomName -> Map<socketId, { username, userId }> */
const roomPresence = new Map();

function normalizeRoom(room) {
  return String(room || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .slice(0, 64);
}

function getRoomUsers(room) {
  const members = roomPresence.get(room);
  if (!members) return [];
  const seen = new Set();
  const list = [];
  for (const entry of members.values()) {
    const key = entry.userId || entry.username;
    if (seen.has(key)) continue;
    seen.add(key);
    list.push({ username: entry.username, userId: entry.userId });
  }
  return list.sort((a, b) => a.username.localeCompare(b.username));
}

function broadcastPresence(room) {
  io.to(room).emit("room:users", { room, users: getRoomUsers(room) });
}

io.on("connection", (socket) => {
  let currentRoom = null;

  socket.on("room:join", ({ room, username, userId }) => {
    const normalized = normalizeRoom(room);
    if (!normalized || !username) {
      socket.emit("error", { message: "Room name and username are required." });
      return;
    }

    if (currentRoom) {
      socket.leave(currentRoom);
      const prev = roomPresence.get(currentRoom);
      if (prev) {
        prev.delete(socket.id);
        if (prev.size === 0) roomPresence.delete(currentRoom);
        else broadcastPresence(currentRoom);
      }
    }

    currentRoom = normalized;
    socket.join(normalized);

    if (!roomPresence.has(normalized)) {
      roomPresence.set(normalized, new Map());
    }
    roomPresence.get(normalized).set(socket.id, {
      username: String(username).trim(),
      userId: userId ? String(userId) : null,
    });

    socket.emit("room:joined", { room: normalized });
    broadcastPresence(normalized);
  });

  socket.on("disconnect", () => {
    if (!currentRoom) return;
    const members = roomPresence.get(currentRoom);
    if (!members) return;
    members.delete(socket.id);
    if (members.size === 0) roomPresence.delete(currentRoom);
    broadcastPresence(currentRoom);
  });
});

/** Strapi lifecycle or webhook hits this after a message is persisted */
app.post("/webhook/message", (req, res) => {
  if (WEBHOOK_SECRET) {
    const header = req.get("x-webhook-secret");
    if (header !== WEBHOOK_SECRET) {
      return res.status(401).json({ error: "Invalid webhook secret" });
    }
  }

  const payload = req.body?.entry || req.body?.data || req.body;
  const room = normalizeRoom(payload?.room);
  if (!room) {
    return res.status(400).json({ error: "Missing room on payload" });
  }

  const message = {
    id: payload.id ?? payload.documentId,
    text: payload.text,
    room,
    createdAt: payload.createdAt || new Date().toISOString(),
    author: payload.author
      ? {
          id: payload.author.id,
          username:
            payload.author.username ||
            payload.author.displayName ||
            "unknown",
        }
      : null,
  };

  io.to(room).emit("message:new", { message });
  return res.json({ ok: true });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

server.listen(PORT, () => {
  console.log(`Socket server listening on http://localhost:${PORT}`);
});
