import { io, Socket } from "socket.io-client";
import type { ChatMessage, RoomUser } from "@/types";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      transports: ["websocket", "polling"],
    });
  }
  return socket;
}

export function connectSocket() {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
}

export function disconnectSocket() {
  if (socket?.connected) socket.disconnect();
}

export function joinRoom(
  room: string,
  username: string,
  userId: number,
  handlers: {
    onUsers: (users: RoomUser[]) => void;
    onMessage: (message: ChatMessage) => void;
    onError?: (message: string) => void;
  }
) {
  const s = connectSocket();

  const usersHandler = (payload: { users: RoomUser[] }) => {
    handlers.onUsers(payload.users);
  };
  const messageHandler = (payload: { message: ChatMessage }) => {
    handlers.onMessage(payload.message);
  };
  const errorHandler = (payload: { message: string }) => {
    handlers.onError?.(payload.message);
  };

  s.off("room:users", usersHandler);
  s.off("message:new", messageHandler);
  s.off("error", errorHandler);

  s.on("room:users", usersHandler);
  s.on("message:new", messageHandler);
  s.on("error", errorHandler);

  s.emit("room:join", { room, username, userId: String(userId) });

  return () => {
    s.off("room:users", usersHandler);
    s.off("message:new", messageHandler);
    s.off("error", errorHandler);
  };
}
