"use client";

import { useRouter } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { registerUser } from "@/lib/api";
import { saveSession } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();

  async function handleRegister(username: string, password: string) {
    const { jwt, user } = await registerUser(username, password);
    saveSession(jwt, user);
    router.push("/chat");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="mb-8 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-teal-700">
          Lobby
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-stone-800">Create an account</h1>
        <p className="mt-1 text-sm text-stone-500">Pick a username — that&apos;s your identity here</p>
      </div>
      <AuthForm mode="register" onSubmit={handleRegister} />
    </main>
  );
}
