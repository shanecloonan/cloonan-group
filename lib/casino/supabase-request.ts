import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "../supabase";

function bearerToken(req: Request): string {
  const auth = req.headers.get("authorization") ?? "";
  return auth.replace(/^Bearer\s+/i, "").trim();
}

/** Supabase client scoped to the caller's JWT (API routes). */
export function supabaseFromRequest(req: Request): SupabaseClient {
  const jwt = bearerToken(req);
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: jwt ? { headers: { Authorization: `Bearer ${jwt}` } } : {},
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function requireUser(
  supabase: SupabaseClient,
): Promise<{ userId: string } | { error: string; status: number }> {
  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return { error: "Sign in required", status: 401 };
    return { userId: user.id };
  } catch {
    return { error: "Sign in required", status: 401 };
  }
}

/**
 * Authenticate a casino API caller. Missing or rejected credentials are a
 * 401 JSON body. This does not throw when the anon key is unset.
 */
export async function readCasinoUser(
  req: Request,
): Promise<{ userId: string } | { error: string; status: number }> {
  if (!bearerToken(req)) return { error: "Sign in required", status: 401 };
  try {
    return await requireUser(supabaseFromRequest(req));
  } catch {
    return { error: "Sign in required", status: 401 };
  }
}
