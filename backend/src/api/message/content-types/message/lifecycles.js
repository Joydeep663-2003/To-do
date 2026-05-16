"use strict";

async function notifySocketServer(strapi, entry) {
  const url = process.env.SOCKET_WEBHOOK_URL;
  if (!url) return;

  let author = null;
  if (entry.author) {
    const userId = typeof entry.author === "object" ? entry.author.id : entry.author;
    author = await strapi.db.query("plugin::users-permissions.user").findOne({
      where: { id: userId },
    });
  }

  const payload = {
    id: entry.id,
    text: entry.text,
    room: entry.room,
    createdAt: entry.createdAt,
    author: author
      ? {
          id: author.id,
          username: author.username || author.email?.split("@")[0],
        }
      : null,
  };

  const headers = { "Content-Type": "application/json" };
  if (process.env.WEBHOOK_SECRET) {
    headers["x-webhook-secret"] = process.env.WEBHOOK_SECRET;
  }

  try {
    await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({ entry: payload }),
    });
  } catch (err) {
    strapi.log.warn(`Socket webhook failed: ${err.message}`);
  }
}

module.exports = {
  async afterCreate(event) {
    const { result } = event;
    await notifySocketServer(strapi, result);
  },
};
