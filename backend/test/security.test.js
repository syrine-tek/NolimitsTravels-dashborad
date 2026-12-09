const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { createServer } = require("node:http");
const test = require("node:test");

const app = require("../server");
const {
  createAccessToken,
  hashPassword,
  verifyAccessToken,
  verifyPassword,
} = require("../utils/auth");
const { encryptSecret, isEncryptedSecret } = require("../utils/fieldEncryption");
const connectDB = require("../config/db");

const originalEnvironment = {
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  ADMIN_PASSWORD_HASH: process.env.ADMIN_PASSWORD_HASH,
  JWT_SECRET: process.env.JWT_SECRET,
  SCHENGEN_PASSWORD_ENCRYPTION_KEY: process.env.SCHENGEN_PASSWORD_ENCRYPTION_KEY,
};

const setAuthenticationEnvironment = async () => {
  process.env.ADMIN_EMAIL = "admin@example.com";
  process.env.ADMIN_PASSWORD_HASH = await hashPassword("a-secure-test-password");
  process.env.JWT_SECRET = "test-only-secret-with-at-least-32-characters";
};

test.after(() => {
  for (const [key, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("password hashes verify without storing the password", async () => {
  const password = "another-secure-test-password";
  const hash = await hashPassword(password);

  assert.notEqual(hash, password);
  assert.equal(await verifyPassword(password, hash), true);
  assert.equal(await verifyPassword("incorrect-password", hash), false);
});

test("administrator passwords require at least 8 characters", async () => {
  await assert.rejects(hashPassword("1234567"), /8 to 1024 characters/);
  const hash = await hashPassword("12345678");
  assert.equal(await verifyPassword("12345678", hash), true);
});

test("access tokens are signed, scoped to the admin, and expire", async () => {
  await setAuthenticationEnvironment();
  const settings = {
    email: process.env.ADMIN_EMAIL,
    jwtSecret: process.env.JWT_SECRET,
  };
  const token = createAccessToken(settings);

  assert.deepEqual(verifyAccessToken(token), { email: settings.email });
  assert.equal(verifyAccessToken(`${token}x`), null);

  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({
    sub: settings.email,
    iss: "no-limits-docs",
    iat: 1,
    exp: 2,
  })).toString("base64url");
  const content = `${header}.${payload}`;
  const signature = crypto.createHmac("sha256", settings.jwtSecret)
    .update(content)
    .digest("base64url");
  assert.equal(verifyAccessToken(`${content}.${signature}`), null);
});

test("new Schengen passwords require a configured encryption key", () => {
  delete process.env.SCHENGEN_PASSWORD_ENCRYPTION_KEY;
  assert.throws(() => encryptSecret("new-secret"), { status: 503 });
});

test("MongoDB rejects unsupported URI schemes before connecting", async () => {
  const originalUri = process.env.MONGO_URI;
  process.env.MONGO_URI = "https://invalid.invalid/database";
  try {
    await assert.rejects(connectDB(), {
      status: 503,
      message: "MONGO_URI must use mongodb:// or mongodb+srv://",
    });
  } finally {
    if (originalUri === undefined) delete process.env.MONGO_URI;
    else process.env.MONGO_URI = originalUri;
  }
});

test("Schengen passwords are encrypted at rest", () => {
  process.env.SCHENGEN_PASSWORD_ENCRYPTION_KEY =
    Buffer.alloc(32, 7).toString("base64url");
  const encrypted = encryptSecret("new-secret");

  assert.equal(isEncryptedSecret(encrypted), true);
  assert.equal(encrypted.includes("new-secret"), false);
});

test("health route is matched before the 404 handler", async () => {
  const originalMongoUri = process.env.MONGO_URI;
  process.env.MONGO_URI = "https://invalid.invalid/no-limits";
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), {
      success: false,
      message: "Service temporarily unavailable",
    });
  } finally {
    if (originalMongoUri === undefined) delete process.env.MONGO_URI;
    else process.env.MONGO_URI = originalMongoUri;
    await new Promise((resolve, reject) =>
      server.close((error) => error ? reject(error) : resolve())
    );
  }
});

test("sensitive API routes reject unauthenticated requests", async () => {
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const protectedRequests = [
      { method: "GET", path: "/api/clients" },
      { method: "GET", path: "/api/reservations" },
      { method: "GET", path: "/api/cashbook" },
      { method: "GET", path: "/api/documents" },
      { method: "GET", path: "/api/documents/next-number?type=invoice" },
      { method: "GET", path: "/api/settings" },
      { method: "GET", path: "/api/locations?search=Paris" },
      { method: "POST", path: "/api/clients", body: {} },
      { method: "PUT", path: "/api/settings", body: {} },
      { method: "DELETE", path: "/api/clients/000000000000000000000000" },
    ];

    for (const request of protectedRequests) {
      const response = await fetch(`http://127.0.0.1:${port}${request.path}`, {
        method: request.method,
        headers: request.body ? { "Content-Type": "application/json" } : {},
        body: request.body ? JSON.stringify(request.body) : undefined,
      });
      assert.equal(response.status, 401, `${request.method} ${request.path}`);
      assert.deepEqual(await response.json(), {
        success: false,
        message: "Authentication required",
      });
    }

    const deniedOrigin = await fetch(`http://127.0.0.1:${port}/api/clients`, {
      headers: { Origin: "https://untrusted.invalid" },
    });
    assert.equal(deniedOrigin.headers.get("access-control-allow-origin"), null);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => error ? reject(error) : resolve())
    );
  }
});

test("admin login returns a signed token only for the configured credentials", async () => {
  await setAuthenticationEnvironment();
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const login = await fetch(`http://127.0.0.1:${port}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL,
        password: "a-secure-test-password",
      }),
    });
    const result = await login.json();
    assert.equal(login.status, 200);
    assert.equal(verifyAccessToken(result.data.token).email, process.env.ADMIN_EMAIL);

    const denied = await fetch(`http://127.0.0.1:${port}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL,
        password: "wrong-secure-test-password",
      }),
    });
    assert.equal(denied.status, 401);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => error ? reject(error) : resolve())
    );
  }
});
