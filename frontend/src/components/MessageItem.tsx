import type { ChatMessage } from "@/types";

type Props = {
  message: ChatMessage;
  isOwn: boolean;
};

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function MessageItem({ message, isOwn }: Props) {
  const name = message.author?.username ?? "unknown";

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
          isOwn
            ? "rounded-br-md bg-teal-700 text-white"
            : "rounded-bl-md border border-stone-200 bg-white text-stone-800"
        }`}
      >
        {!isOwn && (
          <p className="mb-0.5 text-xs font-semibold text-teal-700">{name}</p>
        )}
        <p className="whitespace-pre-wrap break-words text-[15px] leading-snug">
          {message.text}
        </p>
        <p
          className={`mt-1 text-[10px] ${
            isOwn ? "text-teal-100" : "text-stone-400"
          }`}
        >
          {formatTime(message.createdAt)}
        </p>
      </div>
    </div>
  );
}
