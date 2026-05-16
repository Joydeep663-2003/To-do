"use client";

import { useCallback, useEffect, useState } from "react";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import ActiveUsers from "./ActiveUsers";
import { fetchMessages, sendMessage } from "@/lib/api";
import { joinRoom } from "@/lib/socket";
import type { AuthUser, ChatMessage, RoomUser } from "@/types";

type Props = {
  user: AuthUser;
  room: string;
  onLeave: () => void;
};

export default function ChatRoom({ user, room, onLeave }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeUsers, setActiveUsers] = useState<RoomUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const normalizeMessage = useCallback(
    (msg: ChatMessage): ChatMessage => {
      if (msg.author?.username && msg.author.username !== "unknown") {
        return msg;
      }
      if (!msg.author || msg.author.id === user.id) {
        return {
          ...msg,
          author: { id: user.id, username: user.username },
        };
      }
      return msg;
    },
    [user.id, user.username]
  );

  const appendMessage = useCallback(
    (msg: ChatMessage) => {
      const normalized = normalizeMessage(msg);
      setMessages((prev) => {
        if (prev.some((m) => String(m.id) === String(normalized.id))) {
          return prev.map((m) =>
            String(m.id) === String(normalized.id) ? normalized : m
          );
        }
        return [...prev, normalized];
      });
    },
    [normalizeMessage]
  );

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setLoading(true);
      setLoadError(null);
      try {
        const history = await fetchMessages(room);
        if (!cancelled) setMessages(history);
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Could not load messages."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [room]);

  useEffect(() => {
    const cleanup = joinRoom(room, user.username, user.id, {
      onUsers: setActiveUsers,
      onMessage: appendMessage,
      onError: (msg) => setLoadError(msg),
    });
    return cleanup;
  }, [room, user.username, user.id, appendMessage]);

  async function handleSend(text: string) {
    const saved = await sendMessage(room, text);
    appendMessage(saved);
  }

  return (
    <div className="flex h-[min(720px,calc(100vh-8rem))] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#f7f5f0] shadow-lg">
      <header className="flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3">
        <div>
          <p className="text-xs text-stone-500">Room</p>
          <h1 className="font-semibold text-stone-800">#{room}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-sm text-stone-500 sm:inline">
            {user.username}
          </span>
          <button
            type="button"
            onClick={onLeave}
            className="rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-50"
          >
            Leave
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col bg-[#faf8f4]">
          {loading && (
            <p className="p-4 text-center text-sm text-stone-500">Loading history…</p>
          )}
          {loadError && !loading && (
            <p className="mx-4 mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {loadError}
            </p>
          )}
          <MessageList messages={messages} currentUserId={user.id} />
          <MessageInput onSend={handleSend} disabled={loading} />
        </div>
        <ActiveUsers users={activeUsers} />
      </div>
    </div>
  );
}
