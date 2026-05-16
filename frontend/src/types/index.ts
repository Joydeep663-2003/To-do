export type AuthUser = {
  id: number;
  username: string;
  email: string;
};

export type ChatMessage = {
  id: number | string;
  text: string;
  room: string;
  createdAt: string;
  author: {
    id: number;
    username: string;
  } | null;
};

export type RoomUser = {
  username: string;
  userId?: string | null;
};
