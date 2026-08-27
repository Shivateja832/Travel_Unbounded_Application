import { MongoClient } from "mongodb";

export class DatabaseConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConfigurationError";
  }
}

export type DatabaseFailureCode =
  | "DATABASE_NOT_CONFIGURED"
  | "DATABASE_AUTHENTICATION_FAILED"
  | "DATABASE_PERMISSION_DENIED"
  | "DATABASE_UNREACHABLE"
  | "DATABASE_UNAVAILABLE";

function databaseErrorChain(error: unknown) {
  const errors: Array<{ code?: unknown; name?: unknown }> = [];
  let current = error;

  for (let depth = 0; depth < 5 && current && typeof current === "object"; depth += 1) {
    const candidate = current as { code?: unknown; name?: unknown; cause?: unknown };
    errors.push(candidate);
    current = candidate.cause;
  }

  return errors;
}

export function classifyDatabaseError(error: unknown): DatabaseFailureCode | null {
  if (error instanceof DatabaseConfigurationError) {
    return "DATABASE_NOT_CONFIGURED";
  }

  const errors = databaseErrorChain(error);
  const codes = new Set(errors.map(({ code }) => String(code ?? "").toUpperCase()));
  const names = new Set(errors.map(({ name }) => String(name ?? "")));

  if (codes.has("18") || codes.has("8000")) {
    return "DATABASE_AUTHENTICATION_FAILED";
  }

  if (codes.has("13")) {
    return "DATABASE_PERMISSION_DENIED";
  }

  const networkCodes = [
    "EAI_AGAIN",
    "ECONNREFUSED",
    "ECONNRESET",
    "ENETUNREACH",
    "ENOTFOUND",
    "ETIMEDOUT",
    "ETIMEOUT",
  ];
  const networkNames = [
    "MongoNetworkError",
    "MongoNetworkTimeoutError",
    "MongoServerSelectionError",
  ];

  if (
    networkCodes.some((code) => codes.has(code))
    || networkNames.some((name) => names.has(name))
  ) {
    return "DATABASE_UNREACHABLE";
  }

  if (errors.some(({ name }) => String(name ?? "").startsWith("Mongo"))) {
    return "DATABASE_UNAVAILABLE";
  }

  return null;
}

function decodeCredential(value: string, label: "username" | "password") {
  try {
    return decodeURIComponent(value).toLowerCase();
  } catch {
    throw new DatabaseConfigurationError(
      `MONGODB_URI has an invalid ${label}. URL-encode reserved characters such as % as %25.`,
    );
  }
}

function getValidatedMongoUri() {
  const configuredUri = process.env.MONGODB_URI?.trim();

  if (!configuredUri) {
    throw new DatabaseConfigurationError("MONGODB_URI is missing");
  }

  // Atlas displays its password token as `<db_password>`. Users commonly
  // replace only the text and accidentally keep the wrapper brackets. Accept
  // that one unambiguous shape and normalize it before URL validation.
  const uri = configuredUri.replace(
    /^(mongodb(?:\+srv)?:\/\/[^:@]+):<([^<>]+)>@/,
    "$1:$2@",
  );

  if (/[<>]/.test(uri)) {
    throw new DatabaseConfigurationError(
      "MONGODB_URI contains '<' or '>'. Replace the Atlas <db_password> token including both brackets.",
    );
  }

  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    throw new DatabaseConfigurationError("MONGODB_URI has an invalid scheme");
  }

  let parsed: URL;
  try {
    parsed = new URL(uri);
  } catch {
    throw new DatabaseConfigurationError("MONGODB_URI is not a valid connection string");
  }

  const username = decodeCredential(parsed.username, "username");
  const password = decodeCredential(parsed.password, "password");
  const hostname = parsed.hostname.toLowerCase();
  const placeholderUsernames = new Set(["username", "atlas_user", "actual_username"]);
  const placeholderPasswords = new Set([
    "password",
    "db_password",
    "your_password",
    "actual_password",
    "replace_with_url_encoded_password",
  ]);

  if (
    !username
    || !password
    || placeholderUsernames.has(username)
    || placeholderPasswords.has(password)
    || hostname === "cluster.mongodb.net"
    || hostname === "cluster-name.mongodb.net"
    || hostname.includes("xxxxx")
  ) {
    throw new DatabaseConfigurationError("MONGODB_URI still contains placeholder values");
  }

  return uri;
}

const globalForMongo = globalThis as typeof globalThis & {
  mongoClientPromise?: Promise<MongoClient>;
};

export function getMongoClient() {
  const uri = getValidatedMongoUri();

  if (!globalForMongo.mongoClientPromise) {
    const client = new MongoClient(uri, {
      connectTimeoutMS: 10_000,
      serverSelectionTimeoutMS: 10_000,
      maxPoolSize: 10,
    });

    globalForMongo.mongoClientPromise = client.connect().catch((error) => {
      // Do not cache a rejected connection. A later request can retry after
      // Atlas credentials or network access have been corrected.
      globalForMongo.mongoClientPromise = undefined;
      throw error;
    });
  }

  return globalForMongo.mongoClientPromise;
}
