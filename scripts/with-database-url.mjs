import { spawn } from "node:child_process";

const [, , command, ...args] = process.argv;

const fallbackUrl =
  "mysql://campus_user:campus_password@localhost:3306/campus_elevate";

function buildMysqlUrl(env) {
  const host = env.DB_HOST?.trim();
  const port = String(env.DB_PORT ?? "3306").trim();
  const user = env.DB_USER?.trim();
  let password = env.DB_PASSWORD ?? "";
  const passwordHex = env.DB_PASSWORD_HEX?.trim();
  const name = env.DB_NAME?.trim();

  if (passwordHex) {
    try {
      password = Buffer.from(passwordHex, "hex").toString("utf8");
    } catch {
      password = env.DB_PASSWORD ?? "";
    }
  }

  if (!host || !user || !name) {
    return fallbackUrl;
  }

  return `mysql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${name}`;
}

function resolveDatabaseUrl(env) {
  const hasDiscreteConfig =
    Boolean(env.DB_HOST?.trim()) &&
    Boolean(env.DB_USER?.trim()) &&
    Boolean(env.DB_NAME?.trim());

  if (hasDiscreteConfig) {
    return buildMysqlUrl(env);
  }

  if (env.DATABASE_URL?.trim()) {
    return env.DATABASE_URL.trim();
  }

  return fallbackUrl;
}

if (!command) {
  console.error("Usage: node scripts/with-database-url.mjs <command> [...args]");
  process.exit(1);
}

const child = spawn(command, args, {
  stdio: "inherit",
  env: {
    ...process.env,
    DATABASE_URL: resolveDatabaseUrl(process.env),
  },
  shell: false,
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 1);
});
