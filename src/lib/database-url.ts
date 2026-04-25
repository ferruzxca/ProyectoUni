type DatabaseParts = {
  host?: string;
  port?: string | number;
  user?: string;
  password?: string;
  passwordHex?: string;
  name?: string;
};

const fallbackUrl = "mysql://campus_user:campus_password@localhost:3306/campus_elevate";

function decodeHexPassword(value?: string) {
  const raw = value?.trim();
  if (!raw) {
    return undefined;
  }

  try {
    return Buffer.from(raw, "hex").toString("utf8");
  } catch {
    return undefined;
  }
}

export function buildMysqlUrl(parts: DatabaseParts) {
  const host = parts.host?.trim();
  const port = String(parts.port ?? "3306").trim();
  const user = parts.user?.trim();
  const password = decodeHexPassword(parts.passwordHex) ?? parts.password ?? "";
  const name = parts.name?.trim();

  if (!host || !user || !name) {
    return fallbackUrl;
  }

  return `mysql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${name}`;
}

export function resolveDatabaseUrl(source: NodeJS.ProcessEnv) {
  const hasDiscreteConfig =
    Boolean(source.DB_HOST?.trim()) &&
    Boolean(source.DB_USER?.trim()) &&
    Boolean(source.DB_NAME?.trim());

  if (hasDiscreteConfig) {
    return buildMysqlUrl({
      host: source.DB_HOST,
      port: source.DB_PORT,
      user: source.DB_USER,
      password: source.DB_PASSWORD,
      passwordHex: source.DB_PASSWORD_HEX,
      name: source.DB_NAME,
    });
  }

  if (source.DATABASE_URL?.trim()) {
    return source.DATABASE_URL.trim();
  }

  return fallbackUrl;
}
