"use client";

import { FormEvent, useState } from "react";

type Props = {
  defaultRoom?: string;
  onJoin: (room: string) => void;
};

export default function RoomJoin({ defaultRoom = "", onJoin }: Props) {
  const [room, setRoom] = useState(defaultRoom);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = room.trim();
    if (!trimmed) return;
    onJoin(trimmed.toLowerCase().replace(/\s+/g, "-"));
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-md gap-2">
      <input
        type="text"
        value={room}
        onChange={(e) => setRoom(e.target.value)}
        placeholder="Room name, e.g. general"
        required
        maxLength={64}
        className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
      />
      <button
        type="submit"
        className="rounded-lg bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800"
      >
        Join
      </button>
    </form>
  );
}
