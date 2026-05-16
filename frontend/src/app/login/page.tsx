"use client";

import { useRouter } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { loginUser } from "@/lib/api";
import { saveSession } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();

  async function handleLogin(username: string, password: string) {
    const { jwt, user } = await loginUser(username, password);
    saveSession(jwt, user);
    router.push("/chat");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="mb-8 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-teal-700">
          Lobby
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-stone-800">Welcome back</h1>
        <p className="mt-1 text-sm text-stone-500">Sign in with your username</p>
      </div>
      <AuthForm mode="login" onSubmit={handleLogin} />
    </main>
  );
}
