"use client";

import { useEffect, useRef } from "react";
import MessageItem from "./MessageItem";
import type { ChatMessage } from "@/types";

type Props = {
  messages: ChatMessage[];
  currentUserId: number;
};

export default function MessageList({ messages, currentUserId }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-stone-500">
        No messages yet. Say hello to get things started.
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
      {messages.map((msg) => (
        <MessageItem
          key={String(msg.id)}
          message={msg}
          isOwn={msg.author?.id === currentUserId}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
