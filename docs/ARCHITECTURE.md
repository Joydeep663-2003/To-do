# Architecture

## Overview

```
┌─────────────┐     REST (JWT)      ┌─────────────┐
│   Next.js   │ ◄──────────────────►│   Strapi    │
│  (browser)  │                     │  (SQLite)   │
└──────┬──────┘                     └──────┬──────┘
       │ Socket.io                         │ POST webhook
       │                                   │ (afterCreate)
       ▼                                   ▼
┌─────────────┐ ◄──────────────────── ┌─────────────┐
│   Socket    │   broadcast per room  │  /webhook/  │
│   server    │                       │   message   │
└─────────────┘                       └─────────────┘
```

## Authentication

- Users register with `username` + `password`.
- Strapi stores a synthetic email `{username}@chat.local` (required by the plugin) and a unique `username` field (schema extension).
- Login accepts `identifier` as username; the auth controller resolves it to email before calling the default local provider.
- JWT is kept in `localStorage` and sent as `Authorization: Bearer` for message creation.

## Data model

**Message** (`api::message.message`):

| Field | Type | Notes |
|-------|------|-------|
| text | text | Max 2000 chars |
| room | string | Normalized slug |
| author | relation | → `plugin::users-permissions.user` |

## Socket events

| Event | Direction | Payload |
|-------|-----------|---------|
| `room:join` | client → server | `{ room, username, userId }` |
| `room:users` | server → clients | `{ room, users: [{ username, userId }] }` |
| `message:new` | server → clients | `{ message }` |

## Permissions (bootstrap)

- **Public**: `message.find` (read history without auth — adjust in production)
- **Authenticated**: `message.find`, `message.create`

## Security notes for production

- Tighten public `find` or require JWT for history.
- Set strong `WEBHOOK_SECRET` on both Strapi and socket-server.
- Use PostgreSQL instead of SQLite.
- Put socket-server behind the same origin or secure WebSocket proxy.
