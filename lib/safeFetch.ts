import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const MAX_REDIRECTS = 5;
const FETCH_TIMEOUT_MS = 10_000;
const MAX_BODY_BYTES = 5 * 1024 * 1024; // 5MB
const USER_AGENT =
  "Mozilla/5.0 (compatible; RecipeExtractorBot/1.0; +https://example.com)";

class UnsafeUrlError extends Error {}

function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  const [a, b] = parts;
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // carrier-grade NAT
  return false;
}

function isPrivateIPv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === "::1") return true; // loopback
  if (normalized.startsWith("fe80:")) return true; // link-local
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // unique local
  const mapped = normalized.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateIPv4(mapped[1]);
  return false;
}

function isPrivateIp(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) return isPrivateIPv4(ip);
  if (version === 6) return isPrivateIPv6(ip);
  return true; // unrecognized -> treat as unsafe
}

async function assertPublicHost(hostname: string): Promise<void> {
  if (hostname === "localhost") throw new UnsafeUrlError("localhost is not allowed");

  const directIpVersion = isIP(hostname);
  if (directIpVersion) {
    if (isPrivateIp(hostname)) throw new UnsafeUrlError("private IP addresses are not allowed");
    return;
  }

  let addresses;
  try {
    addresses = await lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new UnsafeUrlError("could not resolve host");
  }
  if (addresses.length === 0) throw new UnsafeUrlError("could not resolve host");
  for (const { address } of addresses) {
    if (isPrivateIp(address)) {
      throw new UnsafeUrlError("host resolves to a private IP address");
    }
  }
}

function assertSafeUrl(url: URL): void {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UnsafeUrlError("only http and https URLs are allowed");
  }
}

export interface SafeFetchResult {
  html: string;
  finalUrl: string;
}

/**
 * Fetches a user-supplied URL with basic SSRF protection: only http/https,
 * hostnames must not resolve to private/loopback/link-local IPs, redirects
 * are followed manually so each hop is re-validated, and the response body
 * is size-capped.
 */
export async function safeFetchHtml(inputUrl: string): Promise<SafeFetchResult> {
  let current: URL;
  try {
    current = new URL(inputUrl);
  } catch {
    throw new UnsafeUrlError("that doesn't look like a valid URL");
  }

  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    assertSafeUrl(current);
    await assertPublicHost(current.hostname);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    let response: Response;
    try {
      response = await fetch(current, {
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });
    } finally {
      clearTimeout(timeout);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new Error("redirect response missing location header");
      current = new URL(location, current);
      continue;
    }

    if (!response.ok) {
      throw new Error(`the page responded with status ${response.status}`);
    }

    const html = await readBodyWithLimit(response, MAX_BODY_BYTES);
    return { html, finalUrl: current.toString() };
  }

  throw new Error("too many redirects");
}

async function readBodyWithLimit(response: Response, maxBytes: number): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return response.text();

  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      throw new Error("the page was too large to process");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf-8");
}
