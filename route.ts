import { NextResponse } from "next/server";
import { classifyDatabaseError, getMongoClient } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const client = await getMongoClient();
    await client.db(process.env.MONGODB_DB || "travel_unbounded").command({ ping: 1 });

    return NextResponse.json(
      { status: "ok", database: "connected" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const code = classifyDatabaseError(error) ?? "DATABASE_UNAVAILABLE";

    return NextResponse.json(
      { status: "error", database: "disconnected", code },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
