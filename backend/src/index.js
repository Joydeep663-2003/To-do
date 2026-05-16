"use strict";

const CHAT_DOMAIN = "chat.local";

function toEmail(username) {
  const safe = String(username)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "");
  return `${safe}@${CHAT_DOMAIN}`;
}

async function setRolePermissions(strapi, roleType, uid, actions) {
  const role = await strapi.db.query("plugin::users-permissions.role").findOne({
    where: { type: roleType },
  });
  if (!role) return;

  const permissions = await strapi.db
    .query("plugin::users-permissions.permission")
    .findMany({ where: { role: role.id } });

  const prefix = `${uid}.`;
  const toEnable = permissions.filter((p) => {
    if (!p.action.startsWith(prefix)) return false;
    const actionName = p.action.slice(prefix.length);
    return actions.includes(actionName);
  });

  await Promise.all(
    toEnable.map((p) =>
      strapi.db.query("plugin::users-permissions.permission").update({
        where: { id: p.id },
        data: { enabled: true },
      })
    )
  );
}

module.exports = {
  register({ strapi }) {
    strapi.config.set("chat.toEmail", toEmail);
  },

  async bootstrap({ strapi }) {
    await setRolePermissions(strapi, "public", "api::message.message", ["find"]);
    await setRolePermissions(strapi, "authenticated", "api::message.message", [
      "find",
      "create",
    ]);
  },
};
