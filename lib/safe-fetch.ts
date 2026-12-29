import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const MAX_REDIRECTS = 5;
const FETCH_TIMEOUT_MS = 8000;

export class SafeFetchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SafeFetchError";
  }
}

function ipv4ToInt(ip: string) {
  return ip.split(".").reduce((acc, octet) => (acc << 8) + Number(octet), 0) >>> 0;
}

function inCidr(ip: string, base: string, bits: number) {
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ipv4ToInt(ip) & mask) === (ipv4ToInt(base) & mask);
}

function isPrivateIpv4(ip: string) {
  return (
    inCidr(ip, "0.0.0.0", 8) ||
    inCidr(ip, "10.0.0.0", 8) ||
    inCidr(ip, "100.64.0.0", 10) ||
    inCidr(ip, "127.0.0.0", 8) ||
    inCidr(ip, "169.254.0.0", 16) ||
    inCidr(ip, "172.16.0.0", 12) ||
    inCidr(ip, "192.0.0.0", 24) ||
    inCidr(ip, "192.0.2.0", 24) ||
    inCidr(ip, "192.168.0.0", 16) ||
    inCidr(ip, "198.51.100.0", 24) ||
    inCidr(ip, "203.0.113.0", 24) ||
    inCidr(ip, "224.0.0.0", 4) ||
    inCidr(ip, "240.0.0.0", 4)
  );
}

function expandIpv6(ip: string) {
  const [head, tail] = ip.split("::");
  const headParts = head ? head.split(":") : [];
  const tailParts = tail ? tail.split(":") : [];
  const missing = 8 - headParts.length - tailParts.length;
  const parts = [
    ...headParts,
    ...Array(Math.max(missing, 0)).fill("0"),
    ...tailParts,
  ];
  return parts.map((part) => part.padStart(4, "0")).join(":");
}

function isPrivateIpv6(ip: string) {
  const normalized = expandIpv6(ip.toLowerCase());
  if (normalized === "0000:0000:0000:0000:0000:0000:0000:0001") return true;
  if (normalized === "0000:0000:0000:0000:0000:0000:0000:0000") return true;
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true;
  if (normalized.startsWith("fe8") || normalized.startsWith("fe9")) return true;
  if (normalized.startsWith("fea") || normalized.startsWith("feb")) return true;
  if (normalized.startsWith("ff")) return true;
  if (normalized.startsWith("2001:0db8")) return true;
  const mapped = normalized.match(/^0000:0000:0000:0000:0000:ffff:([0-9a-f]{4}):([0-9a-f]{4})$/);
  if (mapped) {
    const hi = parseInt(mapped[1], 16);
    const lo = parseInt(mapped[2], 16);
    const ipv4 = `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
    return isPrivateIpv4(ipv4);
  }
  return false;
}

export function isPrivateAddress(ip: string) {
  const version = isIP(ip);
  if (version === 4) return isPrivateIpv4(ip);
  if (version === 6) return isPrivateIpv6(ip);
  return true;
}

function hostnameBlocked(hostname: string) {
  const host = hostname.replace(/\.$/, "").toLowerCase();
  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".lan") ||
    host === "metadata.google.internal"
  );
}

export function parsePublicHttpUrl(raw: string) {
  let value = raw.trim();
  if (!value) throw new SafeFetchError("Enter a website URL.");
  if (value.length > 2048) throw new SafeFetchError("That URL is too long.");
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) {
    value = `https://${value}`;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new SafeFetchError("Enter a valid website URL.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new SafeFetchError("Only http and https URLs are allowed.");
  }
  if (url.username || url.password) {
    throw new SafeFetchError("URLs with credentials are not allowed.");
  }
  if (url.port && url.port !== "80" && url.port !== "443") {
    throw new SafeFetchError("Only standard http and https ports are allowed.");
  }
  if (!url.hostname) throw new SafeFetchError("Enter a valid website URL.");
  const host = url.hostname.replace(/^\[/, "").replace(/\]$/, "");
  if (hostnameBlocked(host)) {
    throw new SafeFetchError("That address is not allowed.");
  }
  if (isIP(host) && isPrivateAddress(host)) {
    throw new SafeFetchError("That address is not allowed.");
  }
  return url;
}

function bareHostname(hostname: string) {
  return hostname.replace(/^\[/, "").replace(/\]$/, "");
}

async function assertPublicHost(hostname: string) {
  const host = bareHostname(hostname);
  if (hostnameBlocked(host)) {
    throw new SafeFetchError("That address is not allowed.");
  }
  if (isIP(host)) {
    if (isPrivateAddress(host)) {
      throw new SafeFetchError("That address is not allowed.");
    }
    return;
  }

  let addresses: { address: string }[];
  try {
    addresses = await lookup(host, { all: true, verbatim: true });
  } catch {
    throw new SafeFetchError("That website could not be reached.");
  }
  if (addresses.length === 0) {
    throw new SafeFetchError("That website could not be reached.");
  }
  if (addresses.some((entry) => isPrivateAddress(entry.address))) {
    throw new SafeFetchError("That address is not allowed.");
  }
}

async function readCapped(response: Response, maxBytes: number) {
  const length = Number(response.headers.get("content-length") || "0");
  if (length > maxBytes) {
    throw new SafeFetchError("That response is too large.");
  }
  if (!response.body) return new Uint8Array();

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new SafeFetchError("That response is too large.");
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

export async function safeFetch(
  rawUrl: string | URL,
  options: { maxBytes: number; accept: string },
) {
  let current = typeof rawUrl === "string" ? parsePublicHttpUrl(rawUrl) : rawUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicHost(current.hostname);

    let response: Response;
    try {
      response = await fetch(current, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: {
          Accept: options.accept,
          "User-Agent": "MoneyFundBrandBot/1.0",
        },
      });
    } catch {
      throw new SafeFetchError("That website could not be reached.");
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new SafeFetchError("That website could not be reached.");
      current = parsePublicHttpUrl(new URL(location, current).toString());
      continue;
    }

    if (!response.ok) {
      throw new SafeFetchError("That website could not be reached.");
    }

    const body = await readCapped(response, options.maxBytes);
    return { url: current, response, body };
  }

  throw new SafeFetchError("That website redirected too many times.");
}
