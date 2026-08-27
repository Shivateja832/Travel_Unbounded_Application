import { MongoClient } from "mongodb";

const configuredUri = process.env.MONGODB_URI?.trim();

function fail(code, message) {
  console.error(JSON.stringify({ status: "error", database: "disconnected", code, message }, null, 2));
  process.exitCode = 1;
}

if (!configuredUri) {
  fail("DATABASE_NOT_CONFIGURED", "MONGODB_URI is missing from .env.local.");
} else {
  const uri = configuredUri.replace(
    /^(mongodb(?:\+srv)?:\/\/[^:@]+):<([^<>]+)>@/,
    "$1:$2@",
  );

  if (/[<>]/.test(uri)) {
    fail("DATABASE_NOT_CONFIGURED", "MONGODB_URI still contains < or > placeholder characters.");
  } else {
    let parsed;
    try {
      parsed = new URL(uri);
      decodeURIComponent(parsed.username);
      decodeURIComponent(parsed.password);
    } catch {
      fail(
        "DATABASE_NOT_CONFIGURED",
        "MONGODB_URI is malformed. URL-encode special username/password characters (for example, % becomes %25).",
      );
    }

    if (parsed) {
      const client = new MongoClient(uri, {
        connectTimeoutMS: 10_000,
        serverSelectionTimeoutMS: 10_000,
      });

      try {
        await client.connect();
        await client.db(process.env.MONGODB_DB || "travel_unbounded").command({ ping: 1 });
        console.log(JSON.stringify({ status: "ok", database: "connected" }, null, 2));
      } catch (error) {
        const code = error?.code;
        const name = error?.name || "Error";

        if (code === 18 || code === 8000 || code === "18" || code === "8000") {
          fail(
            "DATABASE_AUTHENTICATION_FAILED",
            "Atlas rejected the database username or password. Reset the Atlas database-user password and update .env.local.",
          );
        } else if (code === 13 || code === "13") {
          fail(
            "DATABASE_PERMISSION_DENIED",
            "The Atlas database user is authenticated but does not have permission to access this database.",
          );
        } else if (
          name === "MongoNetworkError"
          || name === "MongoNetworkTimeoutError"
          || name === "MongoServerSelectionError"
          || ["EAI_AGAIN", "ECONNREFUSED", "ECONNRESET", "ENETUNREACH", "ENOTFOUND", "ETIMEDOUT", "ETIMEOUT"]
            .includes(String(code).toUpperCase())
        ) {
          fail(
            "DATABASE_UNREACHABLE",
            "Atlas is unreachable. Copy the Drivers URI from the active cluster, then check cluster status, DNS, and Atlas Network Access.",
          );
        } else {
          fail("DATABASE_UNAVAILABLE", `MongoDB failed with ${name}${code === undefined ? "" : ` (code ${code})`}.`);
        }
      } finally {
        await client.close().catch(() => undefined);
      }
    }
  }
}
