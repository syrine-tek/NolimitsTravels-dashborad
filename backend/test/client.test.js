const assert = require("node:assert/strict");
const test = require("node:test");

const Client = require("../models/Client");

test("Schengen clients accept and default their visa status", async () => {
  const client = new Client({
    firstName: "Test",
    lastName: "Client",
    serviceType: "schengen-visa",
  });

  await client.validate();
  assert.equal(client.schengenStatus, "pending");

  client.schengenStatus = "approved";
  await client.validate();
  assert.equal(client.schengenStatus, "approved");
});

test("Schengen visa status rejects unsupported values", async () => {
  const client = new Client({
    firstName: "Test",
    lastName: "Client",
    serviceType: "schengen-visa",
    schengenStatus: "processing",
  });

  await assert.rejects(client.validate(), { name: "ValidationError" });
});
