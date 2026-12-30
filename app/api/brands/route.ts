import { NextResponse } from "next/server";
import { isRetiredBrand } from "@/app/brands/subsidiaries";
import { SEED_DOMAINS } from "@/lib/brand-listings";
import { SafeFetchError } from "@/lib/safe-fetch";
import { fetchSharePreview } from "@/lib/share-preview";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PLACEMENTS = new Set(["top", "more"]);

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Enter a website URL.", 400);
  }

  if (!payload || typeof payload !== "object") {
    return jsonError("Enter a website URL.", 400);
  }

  const url = "url" in payload && typeof payload.url === "string" ? payload.url : "";
  const placement =
    "placement" in payload && typeof payload.placement === "string"
      ? payload.placement
      : "";

  if (!PLACEMENTS.has(placement)) {
    return jsonError("Choose whether this brand appears at the top or in more brands.", 400);
  }

  try {
    const preview = await fetchSharePreview(url);

    if (
      SEED_DOMAINS.has(preview.domain) ||
      isRetiredBrand(preview.name, preview.domain)
    ) {
      return jsonError("That website is already listed.", 409);
    }

    const admin = supabaseAdmin();
    if (!admin) {
      return jsonError("Brand submissions are not configured.", 503);
    }

    const { data: existing, error: existingError } = await admin
      .from("brand_listings")
      .select("domain")
      .eq("domain", preview.domain)
      .maybeSingle();
    if (existingError) {
      return jsonError("The brand could not be saved.", 500);
    }
    if (existing) {
      return jsonError("That website is already listed.", 409);
    }

    const imagePath = `${preview.domain}/${crypto.randomUUID()}.${preview.extension}`;
    const { error: uploadError } = await admin.storage
      .from("brand-share")
      .upload(imagePath, preview.imageBytes, {
        contentType: preview.imageType,
        upsert: false,
      });
    if (uploadError) {
      return jsonError("The brand could not be saved.", 500);
    }

    const { error: insertError } = await admin.from("brand_listings").insert({
      name: preview.name,
      domain: preview.domain,
      url: preview.pageUrl,
      image_path: imagePath,
      image_width: preview.width,
      image_height: preview.height,
      background: "#000000",
      placement,
    });

    if (insertError) {
      await admin.storage.from("brand-share").remove([imagePath]);
      if (insertError.code === "23505") {
        return jsonError("That website is already listed.", 409);
      }
      return jsonError("The brand could not be saved.", 500);
    }

    return NextResponse.json({
      ok: true,
      name: preview.name,
      domain: preview.domain,
      placement,
    });
  } catch (error) {
    if (error instanceof SafeFetchError) {
      return jsonError(error.message, 422);
    }
    return jsonError("The brand could not be saved.", 500);
  }
}
