import { SafeFetchError, safeFetch } from "./safe-fetch";

const HTML_MAX_BYTES = 1_500_000;
const IMAGE_MAX_BYTES = 2_097_152;

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export type SharePreview = {
  pageUrl: string;
  name: string;
  domain: string;
  imageBytes: Uint8Array;
  imageType: string;
  extension: string;
  width: number;
  height: number;
};

function decodeEntities(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function attr(tag: string, name: string) {
  const match = tag.match(
    new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"),
  );
  return match ? decodeEntities(match[2] ?? match[3] ?? match[4] ?? "") : "";
}

function metaContent(html: string, keys: string[]) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const wanted = new Set(keys.map((key) => key.toLowerCase()));
  for (const tag of tags) {
    const key = (attr(tag, "property") || attr(tag, "name")).toLowerCase();
    if (!wanted.has(key)) continue;
    const content = attr(tag, "content").trim();
    if (content) return content;
  }
  return "";
}

function cleanName(value: string, fallback: string) {
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  const name = cleaned || fallback;
  return name.slice(0, 80);
}

export function bareDomain(hostname: string) {
  return hostname.replace(/\.$/, "").replace(/^www\./i, "").toLowerCase();
}

function readPngSize(bytes: Uint8Array) {
  if (bytes.length < 24) return null;
  if (bytes[0] !== 0x89 || bytes[1] !== 0x50) return null;
  const width = (bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19];
  const height = (bytes[20] << 24) | (bytes[21] << 16) | (bytes[22] << 8) | bytes[23];
  return { width, height };
}

function readGifSize(bytes: Uint8Array) {
  if (bytes.length < 10) return null;
  if (bytes[0] !== 0x47 || bytes[1] !== 0x49) return null;
  return { width: bytes[6] | (bytes[7] << 8), height: bytes[8] | (bytes[9] << 8) };
}

function readJpegSize(bytes: Uint8Array) {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1];
    const size = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (marker >= 0xc0 && marker <= 0xc3) {
      return {
        height: (bytes[offset + 5] << 8) | bytes[offset + 6],
        width: (bytes[offset + 7] << 8) | bytes[offset + 8],
      };
    }
    offset += 2 + size;
  }
  return null;
}

function readWebpSize(bytes: Uint8Array) {
  if (bytes.length < 30) return null;
  const riff = String.fromCharCode(...bytes.slice(0, 4));
  const webp = String.fromCharCode(...bytes.slice(8, 12));
  if (riff !== "RIFF" || webp !== "WEBP") return null;
  const chunk = String.fromCharCode(...bytes.slice(12, 16));
  if (chunk === "VP8X" && bytes.length >= 30) {
    const width = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16));
    const height = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16));
    return { width, height };
  }
  if (chunk === "VP8 " && bytes.length >= 30) {
    return {
      width: bytes[26] | ((bytes[27] & 0x3f) << 8),
      height: bytes[28] | ((bytes[29] & 0x3f) << 8),
    };
  }
  return null;
}

function imageSize(bytes: Uint8Array) {
  return (
    readPngSize(bytes) ||
    readJpegSize(bytes) ||
    readGifSize(bytes) ||
    readWebpSize(bytes) || { width: 1200, height: 630 }
  );
}

function sniffImageType(bytes: Uint8Array, headerType: string) {
  const normalized = headerType.split(";")[0].trim().toLowerCase();
  if (IMAGE_TYPES[normalized]) return normalized === "image/jpg" ? "image/jpeg" : normalized;
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return "image/png";
  if (bytes[0] === 0x47 && bytes[1] === 0x49) return "image/gif";
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    return "image/webp";
  }
  return "";
}

export async function fetchSharePreview(rawUrl: string): Promise<SharePreview> {
  const page = await safeFetch(rawUrl, {
    maxBytes: HTML_MAX_BYTES,
    accept: "text/html,application/xhtml+xml",
  });
  const html = new TextDecoder("utf-8", { fatal: false }).decode(page.body);
  const imageRef =
    metaContent(html, ["og:image", "og:image:url", "og:image:secure_url"]) ||
    metaContent(html, ["twitter:image", "twitter:image:src"]);

  if (!imageRef) {
    throw new SafeFetchError(
      "That site has no social sharing image, so it was not added.",
    );
  }

  let imageUrl: URL;
  try {
    imageUrl = new URL(imageRef, page.url);
  } catch {
    throw new SafeFetchError(
      "That site has no social sharing image, so it was not added.",
    );
  }

  const image = await safeFetch(imageUrl, {
    maxBytes: IMAGE_MAX_BYTES,
    accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
  });
  const imageType = sniffImageType(
    image.body,
    image.response.headers.get("content-type") || "",
  );
  if (!imageType || image.body.byteLength < 24) {
    throw new SafeFetchError(
      "That site has no social sharing image, so it was not added.",
    );
  }

  const domain = bareDomain(page.url.hostname);
  const name = cleanName(
    metaContent(html, ["og:site_name", "og:title", "twitter:title"]) ||
      html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ||
      "",
    domain,
  );
  const size = imageSize(image.body);

  return {
    pageUrl: `${page.url.protocol}//${page.url.host}/`,
    name,
    domain,
    imageBytes: image.body,
    imageType,
    extension: IMAGE_TYPES[imageType],
    width: size.width,
    height: size.height,
  };
}
