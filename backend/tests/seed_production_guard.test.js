const assert = require("assert");
const { spawnSync } = require("child_process");
const path = require("path");

const seedPath = path.join(__dirname, "..", "seed.js");
const result = spawnSync(process.execPath, [seedPath], {
  cwd: path.dirname(seedPath),
  env: { ...process.env, NODE_ENV: "production" },
  encoding: "utf8"
});

const output = `${result.stdout || ""}${result.stderr || ""}`;

assert.strictEqual(result.status, 1, "The seed script must exit unsuccessfully in production.");
assert(
  output.includes("Database seeding is disabled in production."),
  "The seed script must explain why it refused to run."
);
assert(
  !output.includes("Supabase environment variables are required"),
  "The production guard must run before initializing Supabase."
);

console.log("Production seed guard test passed.");
