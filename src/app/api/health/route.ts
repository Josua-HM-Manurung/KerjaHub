import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Liveness + database readiness probe for uptime monitors / load balancers. */
export async function GET() {
  const startedAt = Date.now();
  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", database: "up", latencyMs: Date.now() - startedAt });
  } catch {
    return NextResponse.json({ status: "error", database: "down" }, { status: 503 });
  }
}
