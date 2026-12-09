const crypto = require("node:crypto");

const ENCRYPTED_PREFIX = "encrypted:v1:";

const getEncryptionKey = () => {
  const encodedKey = process.env.SCHENGEN_PASSWORD_ENCRYPTION_KEY || "";
  let key;
  try {
    key = Buffer.from(encodedKey, "base64url");
  } catch {
    key = Buffer.alloc(0);
  }

  if (key.length !== 32) {
    const error = new Error("Schengen password encryption is not configured");
    error.status = 503;
    throw error;
  }
  return key;
};

const encryptSecret = (value) => {
  if (typeof value !== "string" || value.length > 1024) {
    const error = new Error("Schengen password must be a string of at most 1024 characters");
    error.status = 400;
    throw error;
  }

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [
    ENCRYPTED_PREFIX.slice(0, -1),
    iv.toString("base64url"),
    tag.toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(":");
};

const isEncryptedSecret = (value) =>
  typeof value === "string" && value.startsWith(ENCRYPTED_PREFIX);

module.exports = { encryptSecret, isEncryptedSecret };
