import { NextResponse } from "next/server";
import { runCasinoSessionOp, SessionApiError } from "@/lib/casino/server-session";
import { createServiceSupabase } from "@/lib/casino/service-supabase";
import { requireUser, supabaseFromRequest } from "@/lib/casino/supabase-request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const userClient = supabaseFromRequest(req);
  const auth = await requireUser(userClient);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const service = createServiceSupabase();
  if (!service) {
    return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY not configured" }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  try {
    const result = await runCasinoSessionOp(service, auth.userId, body);
    return NextResponse.json(result);
  } catch (err) {
    const status = err instanceof SessionApiError ? err.status : 400;
    const message = err instanceof Error ? err.message : "session failed";
    return NextResponse.json({ error: message }, { status });
  }
}
