const crypto = require("node:crypto");
const { promisify } = require("node:util");

const scrypt = promisify(crypto.scrypt);
const PASSWORD_HASH_PREFIX = "scrypt-v1";
const TOKEN_ISSUER = "no-limits-docs";
const TOKEN_LIFETIME_SECONDS = 60 * 60;

const configurationError = () => {
  const error = new Error("Authentication environment variables are not configured");
  error.status = 503;
  return error;
};

const getAuthenticationSettings = () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  const jwtSecret = process.env.JWT_SECRET;
  const hashParts = passwordHash?.split("$") || [];

  if (
    !email ||
    email.length > 254 ||
    hashParts.length !== 3 ||
    !hashParts[1] ||
    !/^[a-f0-9]{32}$/.test(hashParts[1]) ||
    !/^[a-f0-9]{128}$/.test(hashParts[2] || "") ||
    hashParts[0] !== PASSWORD_HASH_PREFIX ||
    !jwtSecret ||
    Buffer.byteLength(jwtSecret) < 32
  ) {
    throw configurationError();
  }

  return {
    email,
    passwordHash,
    jwtSecret,
  };
};

const hashPassword = async (password) => {
  if (typeof password !== "string" || password.length < 16 || password.length > 1024) {
    throw new Error("The administrator password must contain 16 to 1024 characters");
  }

  const salt = crypto.randomBytes(16);
  const derivedKey = await scrypt(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });

  return `${PASSWORD_HASH_PREFIX}$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

const verifyPassword = async (password, passwordHash) => {
  const [version, saltHex, expectedHex] = passwordHash.split("$");
  if (
    version !== PASSWORD_HASH_PREFIX ||
    !/^[a-f0-9]{32}$/.test(saltHex || "") ||
    !/^[a-f0-9]{128}$/.test(expectedHex || "")
  ) {
    throw configurationError();
  }

  const actual = await scrypt(password, Buffer.from(saltHex, "hex"), 64, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  const expected = Buffer.from(expectedHex, "hex");
  return crypto.timingSafeEqual(actual, expected);
};

const toBase64Url = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

const createAccessToken = (settings = getAuthenticationSettings()) => {
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url({ alg: "HS256", typ: "JWT" });
  const payload = toBase64Url({
    sub: settings.email,
    iss: TOKEN_ISSUER,
    iat: now,
    exp: now + TOKEN_LIFETIME_SECONDS,
  });
  const content = `${header}.${payload}`;
  const signature = crypto
    .createHmac("sha256", settings.jwtSecret)
    .update(content)
    .digest("base64url");

  return `${content}.${signature}`;
};

const verifyAccessToken = (token) => {
  const settings = getAuthenticationSettings();
  if (typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const content = `${parts[0]}.${parts[1]}`;
  const expectedSignature = crypto
    .createHmac("sha256", settings.jwtSecret)
    .update(content)
    .digest();
  let actualSignature;
  let header;
  let payload;

  try {
    actualSignature = Buffer.from(parts[2], "base64url");
    header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (
    actualSignature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(actualSignature, expectedSignature) ||
    header.alg !== "HS256" ||
    header.typ !== "JWT" ||
    payload.iss !== TOKEN_ISSUER ||
    payload.sub !== settings.email ||
    !Number.isInteger(payload.exp) ||
    payload.exp <= Math.floor(Date.now() / 1000)
  ) {
    return null;
  }

  return { email: payload.sub };
};

const requireAuthentication = (req, res, next) => {
  const authorization = req.get("authorization") || "";
  const match = authorization.match(/^Bearer ([^\s]+)$/i);
  if (!match) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const user = verifyAccessToken(match[1]);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      });
    }
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAccessToken,
  getAuthenticationSettings,
  hashPassword,
  requireAuthentication,
  TOKEN_LIFETIME_SECONDS,
  verifyAccessToken,
  verifyPassword,
};
