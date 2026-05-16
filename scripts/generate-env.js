const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

function rand() {
  return crypto.randomBytes(16).toString("base64url");
}

const keys = [rand(), rand()].join(",");

const envContent = `HOST=0.0.0.0
PORT=1337
APP_KEYS=${keys}
API_TOKEN_SALT=${rand()}
ADMIN_JWT_SECRET=${rand()}
TRANSFER_TOKEN_SALT=${rand()}
JWT_SECRET=${rand()}

SOCKET_WEBHOOK_URL=http://localhost:3001/webhook/message
WEBHOOK_SECRET=change-me-in-production
`;

const write = process.argv.includes("--write");
const backendEnv = path.join(__dirname, "..", "backend", ".env");

if (write) {
  fs.writeFileSync(backendEnv, envContent, "utf8");
  console.log("Wrote backend/.env");
} else {
  console.log("\nPaste into backend/.env:\n");
  console.log(envContent);
}
