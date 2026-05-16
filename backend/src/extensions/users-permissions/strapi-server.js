"use strict";

const CHAT_DOMAIN = "chat.local";

function toEmail(username) {
  const safe = String(username)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "");
  return `${safe}@${CHAT_DOMAIN}`;
}

module.exports = (plugin) => {
  const originalRegister = plugin.controllers.auth.register;

  plugin.controllers.auth.register = async (ctx) => {
    const { username, password } = ctx.request.body || {};
    if (!username || !password) {
      return ctx.badRequest("Username and password are required.");
    }

    const trimmed = String(username).trim();
    if (trimmed.length < 2) {
      return ctx.badRequest("Username must be at least 2 characters.");
    }

    const existing = await strapi.db.query("plugin::users-permissions.user").findOne({
      where: { username: trimmed },
    });
    if (existing) {
      return ctx.badRequest("That username is already taken.");
    }

    ctx.request.body.email = toEmail(trimmed);
    ctx.request.body.username = trimmed;
    ctx.request.body.confirmed = true;

    return originalRegister(ctx);
  };

  const originalCallback = plugin.controllers.auth.callback;

  plugin.controllers.auth.callback = async (ctx) => {
    const { identifier, password } = ctx.request.body || {};
    if (identifier && !identifier.includes("@")) {
      const user = await strapi.db.query("plugin::users-permissions.user").findOne({
        where: { username: String(identifier).trim() },
      });
      if (user) {
        ctx.request.body.identifier = user.email;
      }
    }
    return originalCallback(ctx);
  };

  return plugin;
};
