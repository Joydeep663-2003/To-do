import { getToken, getStoredUser } from "./auth";
import type { AuthUser, ChatMessage } from "@/types";

const STRAPI_URL =
  process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";

type StrapiError = { error?: { message?: string } };

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as StrapiError;
    return (
      body.error?.message ||
      Object.values((body as { error?: Record<string, string> }).error || {})
        .flat()
        .join(", ") ||
      `Request failed (${res.status})`
    );
  } catch {
    return `Request failed (${res.status})`;
  }
}

function parseAuthor(raw: unknown): ChatMessage["author"] {
  if (raw == null) return null;

  if (typeof raw === "number") {
    return { id: raw, username: "unknown" };
  }

  if (typeof raw !== "object") return null;

  const rel = raw as Record<string, unknown>;
  const nested = rel.data as Record<string, unknown> | undefined;
  const attrs = (nested?.attributes ?? rel) as Record<string, unknown>;
  const id = Number(nested?.id ?? rel.id ?? attrs.id);

  if (!id || Number.isNaN(id)) return null;

  const username =
    (typeof attrs.username === "string" && attrs.username) ||
    (typeof rel.username === "string" && rel.username) ||
    (typeof attrs.email === "string" ? attrs.email.split("@")[0] : null) ||
    (typeof rel.email === "string" ? rel.email.split("@")[0] : null) ||
    "unknown";

  return { id, username };
}

function parseMessage(item: Record<string, unknown>, fallbackRoom: string): ChatMessage {
  const attrs = (item.attributes ?? item) as Record<string, unknown>;
  const flat = item.attributes ? attrs : item;

  return {
    id: item.id as number,
    text: String(flat.text ?? attrs.text ?? ""),
    room: String(flat.room ?? attrs.room ?? fallbackRoom),
    createdAt: String(
      flat.createdAt ?? attrs.createdAt ?? new Date().toISOString()
    ),
    author: parseAuthor(flat.author ?? attrs.author ?? item.author),
  };
}

function withCurrentUserAuthor(
  msg: ChatMessage,
  currentUser: AuthUser | null
): ChatMessage {
  if (!currentUser) return msg;
  if (msg.author?.username && msg.author.username !== "unknown") return msg;

  if (!msg.author || msg.author.id === currentUser.id) {
    return {
      ...msg,
      author: { id: currentUser.id, username: currentUser.username },
    };
  }

  return msg;
}

export async function registerUser(
  username: string,
  password: string
): Promise<{ jwt: string; user: AuthUser }> {
  const res = await fetch(`${STRAPI_URL}/api/auth/local/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) throw new Error(await parseError(res));
  const data = await res.json();
  return {
    jwt: data.jwt,
    user: {
      id: data.user.id,
      username: data.user.username || username,
      email: data.user.email,
    },
  };
}

export async function loginUser(
  username: string,
  password: string
): Promise<{ jwt: string; user: AuthUser }> {
  const res = await fetch(`${STRAPI_URL}/api/auth/local`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: username, password }),
  });

  if (!res.ok) throw new Error(await parseError(res));
  const data = await res.json();
  return {
    jwt: data.jwt,
    user: {
      id: data.user.id,
      username: data.user.username || username,
      email: data.user.email,
    },
  };
}

export async function fetchMessages(room: string): Promise<ChatMessage[]> {
  const token = getToken();
  const currentUser = getStoredUser();
  const params = new URLSearchParams({
    "filters[room][$eq]": room,
  });

  const res = await fetch(`${STRAPI_URL}/api/messages?${params}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!res.ok) throw new Error(await parseError(res));
  const json = await res.json();

  return (json.data || []).map((item: Record<string, unknown>) =>
    withCurrentUserAuthor(parseMessage(item, room), currentUser)
  );
}

export async function sendMessage(
  room: string,
  text: string
): Promise<ChatMessage> {
  const token = getToken();
  const currentUser = getStoredUser();
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(`${STRAPI_URL}/api/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: { text, room } }),
  });

  if (!res.ok) throw new Error(await parseError(res));
  const json = await res.json();
  return withCurrentUserAuthor(
    parseMessage(json.data as Record<string, unknown>, room),
    currentUser
  );
}
