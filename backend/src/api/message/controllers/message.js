"use strict";

const { createCoreController } = require("@strapi/strapi").factories;

function formatAuthor(user) {
  if (!user) return null;
  const id = user.id;
  const username =
    user.username ||
    (user.email ? String(user.email).split("@")[0] : null) ||
    "unknown";
  return { id, username };
}

function formatMessage(entry) {
  const author =
    entry.author && typeof entry.author === "object"
      ? formatAuthor(entry.author)
      : null;

  return {
    id: entry.id,
    text: entry.text,
    room: entry.room,
    createdAt: entry.createdAt,
    author,
  };
}

module.exports = createCoreController("api::message.message", ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) {
      return ctx.unauthorized("You must be logged in to send messages.");
    }

    const { text, room } = ctx.request.body?.data || {};
    if (!text?.trim() || !room?.trim()) {
      return ctx.badRequest("Message text and room are required.");
    }

    const normalizedRoom = String(room)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .slice(0, 64);

    const entry = await strapi.entityService.create("api::message.message", {
      data: {
        text: text.trim(),
        room: normalizedRoom,
        author: user.id,
      },
      populate: ["author"],
    });

    return { data: formatMessage(entry) };
  },

  async find(ctx) {
    const room = ctx.query?.filters?.room?.$eq || ctx.query?.room;
    const filters = {};

    if (room) {
      filters.room = {
        $eq: String(room).trim().toLowerCase().replace(/\s+/g, "-"),
      };
    }

    const entries = await strapi.entityService.findMany("api::message.message", {
      filters,
      sort: { createdAt: "asc" },
      populate: ["author"],
    });

    return { data: entries.map(formatMessage) };
  },
}));
