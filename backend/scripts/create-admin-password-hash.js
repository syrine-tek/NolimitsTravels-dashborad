const { hashPassword } = require("../utils/auth");

const readHiddenPassword = () =>
  new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== "function") {
      reject(new Error("Run this command in an interactive terminal"));
      return;
    }

    let password = "";
    process.stdout.write("Administrator password (minimum 16 characters): ");
    input.setRawMode(true);
    input.setEncoding("utf8");
    input.resume();

    const finish = (error) => {
      input.removeListener("data", onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write("\n");
      if (error) reject(error);
      else resolve(password);
    };

    const onData = (chunk) => {
      for (const character of chunk) {
        if (character === "\u0003") {
          finish(new Error("Password generation cancelled"));
          return;
        }
        if (character === "\r" || character === "\n") {
          finish();
          return;
        }
        if (character === "\u007f" || character === "\b") {
          password = password.slice(0, -1);
        } else {
          password += character;
        }
      }
    };

    input.on("data", onData);
  });

const main = async () => {
  const password = await readHiddenPassword();
  console.log(await hashPassword(password));
};

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
