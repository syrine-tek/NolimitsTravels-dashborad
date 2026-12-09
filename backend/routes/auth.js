const express = require("express");
const crypto = require("node:crypto");
const {
  createAccessToken,
  getAuthenticationSettings,
  TOKEN_LIFETIME_SECONDS,
  verifyPassword,
} = require("../utils/auth");

const router = express.Router();

const safeEqual = (left, right) => {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length &&
    crypto.timingSafeEqual(leftBuffer, rightBuffer);
};

router.post("/login", async (req, res, next) => {
  try {
    const settings = getAuthenticationSettings();
    const email = typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
    const password = typeof req.body?.password === "string"
      ? req.body.password
      : "";

    if (!email || email.length > 254 || !password || password.length > 1024) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const passwordMatches = await verifyPassword(password, settings.passwordHash);
    const emailMatches = safeEqual(email, settings.email);
    if (!emailMatches || !passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    res.json({
      success: true,
      data: {
        token: createAccessToken(settings),
        expiresIn: TOKEN_LIFETIME_SECONDS,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
