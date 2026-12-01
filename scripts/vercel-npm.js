const { spawnSync } = require("child_process");

const cleanEnv = { ...process.env };
for (const key of Object.keys(cleanEnv)) {
  if (key.toLowerCase().replace(/-/g, "_") === "npm_config_cache_dir") {
    delete cleanEnv[key];
  }
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error("Usage: node scripts/vercel-npm.js <npm-args...>");
  process.exit(1);
}

const result = spawnSync("npm", args, {
  stdio: "inherit",
  env: cleanEnv,
  shell: process.platform === "win32",
});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
