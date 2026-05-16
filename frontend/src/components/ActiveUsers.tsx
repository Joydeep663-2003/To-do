import type { RoomUser } from "@/types";

type Props = {
  users: RoomUser[];
};

export default function ActiveUsers({ users }: Props) {
  return (
    <aside className="hidden w-56 shrink-0 flex-col border-l border-stone-200 bg-stone-50 p-4 md:flex">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-500">
        In this room
      </h2>
      {users.length === 0 ? (
        <p className="text-sm text-stone-400">Nobody else here yet.</p>
      ) : (
        <ul className="space-y-1.5">
          {users.map((u) => (
            <li
              key={u.userId || u.username}
              className="flex items-center gap-2 text-sm text-stone-700"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
              {u.username}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-auto pt-6 text-xs text-stone-400">
        {users.length} {users.length === 1 ? "person" : "people"} online
      </p>
    </aside>
  );
}
