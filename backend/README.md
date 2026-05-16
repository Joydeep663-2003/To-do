# Strapi backend

## First-time setup

1. Copy `.env.example` to `.env` and fill in secrets.
2. `npm install` (Node 18–20).
3. `npm run develop`.

## Content types

- **Message** — chat lines with `text`, `room`, and `author`.
- **User** (extended) — adds required unique `username`.

## Custom code

- `src/extensions/users-permissions/strapi-server.js` — username-based register/login.
- `src/api/message/content-types/message/lifecycles.js` — notifies socket server on new messages.
- `src/index.js` — enables API permissions on bootstrap.

## Optional Strapi webhook

Admin → Settings → Webhooks → Create:

- URL: `http://localhost:3001/webhook/message`
- Events: `entry.create` on Message
- Headers: `x-webhook-secret: <WEBHOOK_SECRET>`

The lifecycle hook already does this; webhooks are redundant unless you prefer admin-configured delivery.
