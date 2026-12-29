import { NextResponse } from "next/server";
import { listedBrandDomains } from "@/lib/brand-listings";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DOMAIN = /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/;

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function readDomains(value: unknown) {
  if (!Array.isArray(value) || value.length > 200) return null;
  const domains: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string") return null;
    const domain = item.trim().toLowerCase();
    if (!DOMAIN.test(domain) || domain.length > 253 || seen.has(domain)) {
      return null;
    }
    seen.add(domain);
    domains.push(domain);
  }
  return domains;
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Send the brand layout.", 400);
  }

  if (!payload || typeof payload !== "object") {
    return jsonError("Send the brand layout.", 400);
  }

  const top = "top" in payload ? readDomains(payload.top) : null;
  const more = "more" in payload ? readDomains(payload.more) : null;
  if (!top || !more) {
    return jsonError("Send the brand layout.", 400);
  }

  const submitted = [...top, ...more];
  const submittedSet = new Set(submitted);
  if (submittedSet.size !== submitted.length) {
    return jsonError("Each brand can appear only once.", 400);
  }

  const known = await listedBrandDomains();
  if (
    submitted.length !== known.size ||
    submitted.some((domain) => !known.has(domain))
  ) {
    return jsonError("The layout must include every listed brand.", 400);
  }

  const admin = supabaseAdmin();
  if (!admin) {
    return jsonError("Brand layout changes are not configured.", 503);
  }

  const updatedAt = new Date().toISOString();
  const rows = [
    ...top.map((domain, index) => ({
      domain,
      placement: "top",
      sort_order: index,
      updated_at: updatedAt,
    })),
    ...more.map((domain, index) => ({
      domain,
      placement: "more",
      sort_order: index,
      updated_at: updatedAt,
    })),
  ];

  const { error } = await admin
    .from("brand_placements")
    .upsert(rows, { onConflict: "domain" });
  if (error) {
    return jsonError("The layout could not be saved.", 500);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  return jsonError("Brand layout cannot be deleted here.", 405);
}

export async function PATCH() {
  return jsonError("Brand details cannot be edited here.", 405);
}

export async function PUT() {
  return jsonError("Brand details cannot be edited here.", 405);
}
