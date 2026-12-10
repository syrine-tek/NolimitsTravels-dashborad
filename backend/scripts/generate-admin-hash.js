
const crypto = require("crypto");
const { promisify } = require("util");
const readline = require("readline");

const scrypt = promisify(crypto.scrypt);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question("Entrez le mot de passe administrateur : ", async (password) => {
  try {
    if (password.length < 8) {
      throw new Error("Minimum 8 caractères.");
    }

    const salt = crypto.randomBytes(16);

    const hash = await scrypt(password, salt, 64, {
      N: 16384,
      r: 8,
      p: 1,
      maxmem: 64 * 1024 * 1024,
    });

    console.log("\nADMIN_PASSWORD_HASH :");
    console.log(
      `scrypt-v1$${salt.toString("hex")}$${hash.toString("hex")}`
    );
  } catch (error) {
    console.error(error.message);
  } finally {
    rl.close();
  }
});
