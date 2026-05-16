"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ChatRoom from "@/components/ChatRoom";
import RoomJoin from "@/components/RoomJoin";
import { clearSession, getStoredUser, isLoggedIn } from "@/lib/auth";
import { disconnectSocket } from "@/lib/socket";
import type { AuthUser } from "@/types";

export default function ChatPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [room, setRoom] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login");
      return;
    }
    setUser(getStoredUser());
  }, [router]);

  function handleLogout() {
    disconnectSocket();
    clearSession();
    router.push("/login");
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-stone-500">Loading…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-8">
      <nav className="mb-6 flex items-center justify-between">
        <p className="text-lg font-semibold text-stone-800">
          Lobby<span className="text-teal-700">.</span>
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="text-sm text-stone-500 hover:text-stone-800"
        >
          Log out
        </button>
      </nav>

      {!room ? (
        <section className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <h1 className="text-xl font-medium text-stone-800">
            Hi {user.username}, which room?
          </h1>
          <p className="max-w-sm text-sm text-stone-500">
            Rooms are created on the fly. Try <strong className="text-stone-700">general</strong> or
            name one after your team.
          </p>
          <RoomJoin defaultRoom="general" onJoin={setRoom} />
        </section>
      ) : (
        <ChatRoom user={user} room={room} onLeave={() => setRoom(null)} />
      )}
    </main>
  );
}
