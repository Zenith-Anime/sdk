/**
 * Zero-dependency utility helpers for Zenith providers.
 *
 * Covers URL/mirror normalization, cookie merging, base64/UTF-8 conversion,
 * diagnostic wrappers, MediaRef matching, torrent/HLS parsing, and script unpacking.
 *
 * @module utils
 */

import "./polyfills.js";
import type { ProviderContext, ProviderLogger } from "./broker.js";
import type {
  MediaRef,
  ProviderStatusInfo,
  ProviderTestResult,
  ProviderTranslationType,
} from "./models.js";

/**
 * Decodes a Base64 string into a raw `Uint8Array`.
 */
export function base64ToBytes(base64: string): Uint8Array {
  const binary = globalThis.atob(String(base64 ?? "").trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encodes a raw `Uint8Array` into a Base64 string.
 */
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return globalThis.btoa(binary);
}

/**
 * Encodes a UTF-8 string (including Cyrillic or emoji) into Base64.
 */
export function utf8ToBase64(text: string): string {
  return bytesToBase64(new TextEncoder().encode(String(text ?? "")));
}

/**
 * Decodes a Base64 string containing UTF-8 bytes back into a JS string.
 */
export function base64ToUtf8(base64: string): string {
  return new TextDecoder("utf-8").decode(base64ToBytes(base64));
}

/**
 * Ensures a base URL has an `http://` or `https://` scheme and no trailing slash.
 */
export function normalizeBaseUrl(url: string): string {
  const trimmed = String(url ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * Resolves a relative, protocol-relative, or absolute URL against a base URL.
 */
export function resolveUrl(base: string, raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("data:") || trimmed.startsWith("javascript:")) {
    return null;
  }
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  const cleanBase = normalizeBaseUrl(base);
  if (!cleanBase) return null;
  return trimmed.startsWith("/") ? `${cleanBase}${trimmed}` : `${cleanBase}/${trimmed}`;
}

/**
 * Builds a deduplicated ordered mirror list starting with `primary` if provided.
 */
export function buildMirrorList(
  primary: string | null | undefined,
  fallbacks: readonly string[]
): string[] {
  const seen = new Set<string>();
  const mirrors: string[] = [];
  for (const candidate of [primary, ...fallbacks]) {
    if (!candidate) continue;
    const normalized = normalizeBaseUrl(candidate);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      mirrors.push(normalized);
    }
  }
  return mirrors;
}

/**
 * Options for {@link fetchWithMirrors}.
 */
export interface FetchWithMirrorsOptions {
  logger?: ProviderLogger;
  /** Return `false` to abort fallback immediately on non-retryable errors (e.g. 401/GraphQL). */
  shouldRetry?: (error: unknown, mirror: string) => boolean;
  /** Called once a mirror succeeds (e.g. to persist the active mirror). */
  onMirrorSuccess?: (mirror: string) => Promise<void> | void;
}

/**
 * Runs `fn` against each mirror in order until one succeeds.
 */
export async function fetchWithMirrors<T>(
  mirrors: readonly string[],
  fn: (mirror: string) => Promise<T>,
  optionsOrLogger?: ProviderLogger | FetchWithMirrorsOptions
): Promise<{ mirror: string; result: T }> {
  const options: FetchWithMirrorsOptions =
    optionsOrLogger && "warn" in optionsOrLogger
      ? { logger: optionsOrLogger }
      : (optionsOrLogger ?? {});
  const errors: string[] = [];
  for (const mirror of mirrors) {
    try {
      const result = await fn(mirror);
      if (options.onMirrorSuccess) {
        await options.onMirrorSuccess(mirror);
      }
      return { mirror, result };
    } catch (err) {
      if (options.shouldRetry && !options.shouldRetry(err, mirror)) {
        throw err;
      }
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${mirror}: ${msg}`);
      options.logger?.warn?.(`Mirror failed (${mirror}): ${msg}`);
    }
  }
  throw new Error(`All mirrors failed (${errors.join("; ")})`);
}

/**
 * Parses a JSON string safely without throwing, returning `fallback` (or `null`) on invalid input.
 */
export function safeJsonParse<T = unknown>(
  raw: string | null | undefined,
  fallback: T | null = null
): T | null {
  if (!raw || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Reads and parses JSON from a response-like object safely, returning `null` on empty/invalid JSON.
 */
export async function safeJson<T = unknown>(res: { text(): Promise<string> }): Promise<T | null> {
  try {
    return safeJsonParse<T>(await res.text());
  } catch {
    return null;
  }
}

/**
 * Resolves a built-in vs user-configured API key/token using standard provider settings.
 */
export async function resolveApiKey(
  context: ProviderContext,
  options: {
    settingKey: string;
    builtinKey?: string;
    modeKey?: string;
    customModeValue?: string;
  }
): Promise<{ key: string; mode: string; isCustom: boolean }> {
  const modeKey = options.modeKey ?? "provider_mode";
  const customModeValue = options.customModeValue ?? "API_CUSTOM";
  const mode = (await context.getSetting(modeKey))?.trim() || "API_BUILTIN";
  const customKey = (await context.getSetting(options.settingKey))?.trim() || "";
  const builtinKey = (options.builtinKey ?? "").trim();

  if (mode === customModeValue) {
    return { key: customKey, mode, isCustom: true };
  }
  if (customKey) {
    return { key: customKey, mode, isCustom: true };
  }
  return { key: builtinKey, mode, isCustom: false };
}

/**
 * Merges `Set-Cookie` response headers into an existing `Cookie` request header string.
 */
export function mergeCookies(
  existingCookieHeader: string | null | undefined,
  setCookieHeaders: readonly string[]
): string {
  const jar = new Map<string, string>();
  const addPair = (pair: string) => {
    const trimmed = pair.trim();
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) return;
    const name = trimmed.slice(0, eqIdx).trim();
    const value = trimmed.slice(eqIdx + 1).trim();
    if (name) jar.set(name, value);
  };

  if (existingCookieHeader) {
    for (const part of existingCookieHeader.split(";")) {
      addPair(part);
    }
  }
  for (const header of setCookieHeaders) {
    const firstPart = header.split(";")[0];
    if (firstPart) addPair(firstPart);
  }
  return Array.from(jar.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

/**
 * Executes a `test()` health check while measuring latency and catching errors.
 */
export async function runTest(
  fn: () => Promise<{ ok: boolean; message: string; error?: string } | string>
): Promise<ProviderTestResult> {
  const start = Date.now();
  try {
    const outcome = await fn();
    const latencyMs = Date.now() - start;
    if (typeof outcome === "string") {
      return { success: true, message: outcome, latencyMs };
    }
    if (outcome.ok) {
      return { success: true, message: outcome.message, latencyMs };
    }
    return {
      success: false,
      error: outcome.error || outcome.message,
      message: outcome.message,
      latencyMs,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      error: message,
      message,
      latencyMs: Date.now() - start,
    };
  }
}

/**
 * Executes a `probeStatus()` check while measuring latency and catching errors.
 */
export async function runProbe(
  fn: () => Promise<{
    ok: boolean;
    status?: string;
    details?: Record<string, string>;
    message?: string;
  }>
): Promise<ProviderStatusInfo> {
  const start = Date.now();
  try {
    const outcome = await fn();
    const latencyMs = Date.now() - start;
    return {
      status: outcome.status ?? (outcome.ok ? "OK" : "ERROR"),
      isOperational: outcome.ok,
      latencyMs,
      ...(outcome.details ? { details: outcome.details } : {}),
      ...(outcome.message ? { message: outcome.message } : {}),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      status: "ERROR",
      isOperational: false,
      latencyMs: Date.now() - start,
      message,
    };
  }
}

/**
 * Reads an external catalog ID (e.g. `"shikimori"`, `"mal"`, `"anilist"`) from a `MediaRef`.
 * Accepts a single source name or a priority-ordered list of source names.
 * Checks `externalIds` case-insensitively, then falls back to `<source>:<id>` prefixes on `mediaRef.id`.
 */
export function getExternalId(
  mediaRef: MediaRef | null | undefined,
  sourceOrSources: string | readonly string[]
): string | null {
  if (!mediaRef) return null;
  const sources = (typeof sourceOrSources === "string" ? [sourceOrSources] : sourceOrSources)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (sources.length === 0) return null;

  for (const target of sources) {
    if (mediaRef.externalIds) {
      for (const [key, value] of Object.entries(mediaRef.externalIds)) {
        if (key.toLowerCase() === target && value && String(value).trim()) {
          return String(value).trim();
        }
      }
    }
    const rawId = mediaRef.id?.trim() ?? "";
    const prefix = `${target}:`;
    if (rawId.toLowerCase().startsWith(prefix)) {
      const rest = rawId.slice(prefix.length).trim();
      if (rest) return rest;
    }
  }
  return null;
}

/**
 * Extracts a positive integer external ID from a `MediaRef` across one or more priority sources.
 * Handles multi-segment prefixed IDs like `"shikimori:anime:52991"` and optional bare numeric `mediaRef.id`.
 */
export function getNumericExternalId(
  mediaRef: MediaRef | null | undefined,
  sourceOrSources: string | readonly string[],
  options?: { allowBareId?: boolean }
): number | null {
  if (!mediaRef) return null;
  const raw = getExternalId(mediaRef, sourceOrSources);
  if (raw) {
    const segment = raw.includes(":") ? raw.slice(raw.lastIndexOf(":") + 1).trim() : raw;
    if (/^\d+$/.test(segment)) {
      const n = Number.parseInt(segment, 10);
      if (Number.isFinite(n) && n > 0) return n;
    }
  }
  if (options?.allowBareId) {
    const id = mediaRef.id?.trim() ?? "";
    if (/^\d+$/.test(id)) {
      const n = Number.parseInt(id, 10);
      if (Number.isFinite(n) && n > 0) return n;
    }
  }
  return null;
}

/**
 * Collapses whitespace runs and trims a text string.
 */
export function cleanText(text: string | null | undefined): string {
  if (!text) return "";
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Strips HTML tags and decodes common HTML entities into plain text.
 */
export function stripHtml(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Removes punctuation, brackets, and standalone dashes from a title to improve site search matching.
 */
export function cleanForSearch(query: string | null | undefined): string {
  if (!query) return "";
  return query
    .replace(/[«»""''`]/g, "")
    .replace(/[:!?.,;()\[\]{}&/\\#*~]/g, " ")
    .replace(/(?:^|\s)-+(?=\s|$)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normalizes a title for fuzzy comparison (lowercase, `ё` -> `е`, strips brackets and punctuation).
 */
export function normalizeTitle(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/['’]/g, "")
    .replace(/[\[\(][^\]\)]*[\]\)]/g, " ")
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Computes normalized title similarity in `[0, 1]` using exact match, substring ratio, and token Jaccard.
 */
export function titleSimilarity(a: string, b: string): number {
  const na = normalizeTitle(a);
  const nb = normalizeTitle(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) {
    const ratio = Math.min(na.length, nb.length) / Math.max(na.length, nb.length);
    return 0.75 + ratio * 0.2;
  }
  const tokensA = new Set(na.split(" ").filter((t) => t.length > 1));
  const tokensB = new Set(nb.split(" ").filter((t) => t.length > 1));
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  let intersection = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) intersection++;
  }
  const union = tokensA.size + tokensB.size - intersection;
  return union > 0 ? intersection / union : 0;
}

/**
 * Extracts deduplicated search query candidates from a `MediaRef`.
 */
export function extractQueryCandidates(
  mediaRef: MediaRef,
  options?: { preferRussian?: boolean; includeCleaned?: boolean }
): string[] {
  const ref = mediaRef as MediaRef & {
    originalTitle?: string;
    russianTitle?: string;
    englishTitle?: string;
    romajiTitle?: string;
    synonyms?: string[];
  };
  const preferRussian = options?.preferRussian ?? false;
  const includeCleaned = options?.includeCleaned ?? false;
  const ordered = preferRussian
    ? [
        ref.russianTitle,
        ref.title,
        ref.originalTitle,
        ref.englishTitle,
        ref.romajiTitle,
        ...(ref.alternateTitles ?? []),
        ...(ref.synonyms ?? []),
      ]
    : [
        ref.title,
        ref.originalTitle,
        ref.englishTitle,
        ref.romajiTitle,
        ref.russianTitle,
        ...(ref.alternateTitles ?? []),
        ...(ref.synonyms ?? []),
      ];

  const seen = new Set<string>();
  const out: string[] = [];
  const pushUnique = (value: string) => {
    const cleaned = cleanText(value);
    if (!cleaned) return;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(cleaned);
    }
  };
  for (const item of ordered) {
    if (!item) continue;
    pushUnique(item);
    if (includeCleaned) {
      pushUnique(cleanForSearch(item));
    }
  }
  return out;
}

/**
 * Safely extracts an integer from a number or string, returning `null` if invalid.
 */
export function parseIntSafe(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) return Math.trunc(raw);
  if (typeof raw === "string") {
    const m = raw.match(/-?\d+/);
    if (m) {
      const n = Number.parseInt(m[0], 10);
      if (Number.isFinite(n)) return n;
    }
  }
  return null;
}

/**
 * Safely extracts a floating-point number (supporting comma decimals), returning `null` if invalid.
 */
export function parseFloatSafe(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw === "string") {
    const m = raw.replace(",", ".").match(/-?\d+(?:\.\d+)?/);
    if (m) {
      const n = Number.parseFloat(m[0]);
      if (Number.isFinite(n)) return n;
    }
  }
  return null;
}

/**
 * Extracts a 4-digit release year (`1900`-`2100`) from a number or string.
 */
export function parseYear(raw: unknown): number | null {
  if (typeof raw === "number" && raw >= 1900 && raw <= 2100) return Math.trunc(raw);
  if (typeof raw === "string") {
    const m = raw.match(/\b(19\d{2}|20\d{2})\b/);
    if (m) return Number.parseInt(m[1]!, 10);
  }
  return null;
}

/**
 * Parses a human-readable size string (English or Russian units, e.g. `"1.45 ГБ"`, `"700 MiB"`) into bytes.
 */
export function parseByteSize(raw: string | null | undefined): number {
  if (!raw) return 0;
  const normalized = raw
    .replace(/[↓↑→←]/g, "")
    .replace(/\u00A0/g, " ")
    .replace(/,/g, ".")
    .trim();
  const m = normalized.match(/(\d+(?:\.\d+)?)\s*(tb|tib|gb|gib|mb|mib|kb|kib|b|тб|гб|мб|кб|б)?/i);
  if (!m) return 0;
  const value = Number.parseFloat(m[1]!);
  if (!Number.isFinite(value) || value < 0) return 0;
  const unit = (m[2] ?? "").toLowerCase();
  if (unit === "tb" || unit === "tib" || unit === "тб") return Math.round(value * 1024 ** 4);
  if (unit === "gb" || unit === "gib" || unit === "гб") return Math.round(value * 1024 ** 3);
  if (unit === "mb" || unit === "mib" || unit === "мб") return Math.round(value * 1024 ** 2);
  if (unit === "kb" || unit === "kib" || unit === "кб") return Math.round(value * 1024);
  return Math.round(value);
}

/**
 * Detects a canonical video quality label (`"2160p"`, `"1080p"`, `"720p"`, `"480p"`, `"360p"`) from a release title.
 */
export function detectQuality(
  title: string | null | undefined,
  fallback: string | null = null
): string | null {
  if (!title) return fallback;
  const lower = title.toLowerCase();
  if (/\b(2160p?|4k|uhd)\b|3840x2160/.test(lower)) return "2160p";
  if (/\b(1080[pi]?|fhd|full\s*hd|bdrip\s*1080)\b|1920x1080/.test(lower)) return "1080p";
  if (/\b(720p?|hd)\b|1280x720/.test(lower)) return "720p";
  if (/\b(480p?|dvd|dvdrip)\b/.test(lower)) return "480p";
  if (/\b360p\b/.test(lower)) return "360p";
  if (/\b(bdrip|bluray|blu-ray|remux)\b/.test(lower)) return "1080p";
  return fallback;
}

/**
 * Extracts a lowercase BitTorrent `btih` info-hash from a `magnet:` URI.
 */
export function extractInfoHashFromMagnet(magnetUri: string | null | undefined): string | null {
  if (!magnetUri) return null;
  const match = magnetUri.match(/urn:btih:([a-fA-F0-9]{40}|[a-zA-Z2-7]{32})/i);
  return match ? match[1]!.toLowerCase() : null;
}

/**
 * Builds a canonical `magnet:` URI from an info-hash, optional display name, and tracker list.
 */
export function buildMagnetUri(
  infoHash: string,
  displayName?: string | null,
  trackers: readonly string[] = []
): string {
  const hash = String(infoHash ?? "").trim().toLowerCase();
  const parts = [`xt=urn:btih:${hash}`];
  const dn = displayName?.trim();
  if (dn) {
    parts.push(`dn=${encodeURIComponent(dn)}`);
  }
  for (const tracker of trackers) {
    const tr = tracker.trim();
    if (tr) {
      parts.push(`tr=${encodeURIComponent(tr)}`);
    }
  }
  return `magnet:?${parts.join("&")}`;
}

/**
 * Decodes Windows-1251 (CP1251) bytes into a UTF-8 string.
 */
export function decodeWindows1251(input: Uint8Array | ArrayBuffer): string {
  return new TextDecoder("windows-1251").decode(input);
}

/**
 * Classifies a translation/voiceover label into `"SUB"`, `"DUB"`, `"ORIGINAL"`, or `"VO"`.
 */
export function classifyTranslationType(
  name: string | null | undefined
): ProviderTranslationType {
  if (!name) return "UNKNOWN";
  const lower = name.toLowerCase();
  if (lower.includes("субтитр") || lower.includes("сабы") || /\b(subs?|subtitles?)\b/i.test(name)) {
    return "SUB";
  }
  if (lower.includes("дубляж") || lower.includes("студийн") || /\b(dub|dubbing)\b/i.test(name)) {
    return "DUB";
  }
  if (
    lower.includes("оригинал") ||
    /\b(raw|original|japanese|jap)\b/i.test(name)
  ) {
    return "ORIGINAL";
  }
  return "VO";
}

/**
 * Unpacks Dean Edwards `eval(function(p,a,c,k,e,d){...}(...))` scripts without calling `eval`.
 */
export function unpackJs(packed: string): string | null {
  const match = packed.match(
    /\}\s*\(\s*'((?:\\.|[^'\\])*)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'((?:\\.|[^'\\])*)'\.split\s*\(\s*'\|'\s*\)/
  );
  if (!match) return null;

  let payload = match[1]!.replace(/\\'/g, "'").replace(/\\\\/g, "\\");
  const radix = Number.parseInt(match[2]!, 10);
  let count = Number.parseInt(match[3]!, 10);
  const dict = match[4]!.split("|");

  if (!Number.isFinite(radix) || radix < 2 || radix > 36 || !Number.isFinite(count)) {
    return null;
  }

  while (count--) {
    const token = dict[count];
    if (token) {
      payload = payload.replace(new RegExp(`\\b${count.toString(radix)}\\b`, "g"), token);
    }
  }
  return payload;
}

/**
 * Variant stream parsed from an HLS master playlist (`#EXT-X-STREAM-INF`).
 */
export interface HlsVariant {
  url: string;
  quality: string;
  bandwidth?: number;
  resolution?: string;
  codecs?: string;
}

/**
 * Parses an HLS master playlist into sorted stream variants (highest resolution/bandwidth first).
 */
export function parseMasterHls(manifestText: string, masterUrl?: string): HlsVariant[] {
  if (!manifestText) return [];
  const lines = manifestText.split(/\r?\n/);
  const variants: HlsVariant[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!.trim();
    if (!line.startsWith("#EXT-X-STREAM-INF:")) continue;
    const attrs = line.slice("#EXT-X-STREAM-INF:".length);
    const nextLine = lines
      .slice(i + 1)
      .map((l) => l.trim())
      .find((l) => l.length > 0 && !l.startsWith("#"));
    if (!nextLine) continue;

    let url = nextLine;
    if (masterUrl) {
      try {
        url = new URL(nextLine, masterUrl).toString();
      } catch {
        url = resolveUrl(masterUrl, nextLine) ?? nextLine;
      }
    }
    const bwMatch = attrs.match(/BANDWIDTH=(\d+)/i);
    const resMatch = attrs.match(/RESOLUTION=(\d+x\d+)/i);
    const codecsMatch = attrs.match(/CODECS="([^"]+)"/i);

    const bandwidth = bwMatch ? Number.parseInt(bwMatch[1]!, 10) : undefined;
    const resolution = resMatch?.[1];
    const height = resolution ? Number.parseInt(resolution.split("x")[1] ?? "", 10) : NaN;
    const quality = Number.isFinite(height) ? `${height}p` : "Auto";

    variants.push({
      url,
      quality,
      ...(bandwidth !== undefined ? { bandwidth } : {}),
      ...(resolution ? { resolution } : {}),
      ...(codecsMatch?.[1] ? { codecs: codecsMatch[1] } : {}),
    });
  }

  return variants.sort((a, b) => {
    const ha = Number.parseInt(a.quality, 10) || 0;
    const hb = Number.parseInt(b.quality, 10) || 0;
    if (hb !== ha) return hb - ha;
    return (b.bandwidth ?? 0) - (a.bandwidth ?? 0);
  });
}

/**
 * Extracts and parses a balanced JSON object or array starting at `startIndex`,
 * properly ignoring braces/brackets inside string literals.
 */
export function extractBalancedJson<T = unknown>(
  text: string,
  startIndex: number
): { value: T; endIndex: number } | null {
  if (!text || startIndex < 0 || startIndex >= text.length) return null;
  const openChar = text[startIndex];
  const closeChar = openChar === "[" ? "]" : openChar === "{" ? "}" : null;
  if (!closeChar) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = startIndex; i < text.length; i++) {
    const ch = text[i]!;
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === openChar) {
      depth++;
    } else if (ch === closeChar) {
      depth--;
      if (depth === 0) {
        const raw = text.slice(startIndex, i + 1);
        const parsed = safeJsonParse<T>(raw);
        return parsed !== null ? { value: parsed, endIndex: i + 1 } : null;
      }
    }
  }
  return null;
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

/**
 * Computes a lowercase hex SHA-256 digest in pure JS (zero dependencies, QuickJS-safe).
 */
export function sha256Hex(input: string | Uint8Array): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = ((w[i - 15]! >>> 7) | (w[i - 15]! << 25)) ^ ((w[i - 15]! >>> 18) | (w[i - 15]! << 14)) ^ (w[i - 15]! >>> 3);
      const s1 = ((w[i - 2]! >>> 17) | (w[i - 2]! << 15)) ^ ((w[i - 2]! >>> 19) | (w[i - 2]! << 13)) ^ (w[i - 2]! >>> 10);
      w[i] = (w[i - 16]! + s0 + w[i - 7]! + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i]! + w[i]!) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((n) => n.toString(16).padStart(8, "0"))
    .join("");
}

/**
 * Formats a non-ok `FetchResponse` into a human-readable error message.
 * When the host broker failed before reaching the remote server (DNS, timeout,
 * manifest host allowlist), returns the underlying broker error instead of a
 * misleading HTTP status code.
 */
export async function formatHttpError(
  res: {
    status: number;
    statusText: string;
    brokerError?: boolean;
    headers?: { get(name: string): string | null };
    text(): Promise<string>;
  },
  label?: string
): Promise<string> {
  const isBroker =
    Boolean(res.brokerError) ||
    res.headers?.get("x-zenith-broker-error") === "true" ||
    res.status === 0;
  const prefix = label ? `${label}: ` : "";
  if (isBroker) {
    let body = "";
    try {
      body = (await res.text()).trim();
    } catch {
      body = "";
    }
    const detail = body || res.statusText || "Network or broker error";
    return `${prefix}${detail}`;
  }
  return `${prefix}HTTP ${res.status}${res.statusText ? ` (${res.statusText})` : ""}`;
}

export interface TtlCacheOptions {
  ttlMs?: number;
  maxSize?: number;
}

export interface TtlCache<T> {
  getOrLoad(key: string, loader: () => Promise<T>): Promise<T>;
  delete(key: string): void;
  clear(): void;
}

/**
 * In-memory TTL cache with in-flight request deduplication.
 * Prevents multi-capability providers from firing identical concurrent requests.
 */
export function createTtlCache<T>(options: TtlCacheOptions = {}): TtlCache<T> {
  const ttlMs = options.ttlMs ?? 30_000;
  const maxSize = options.maxSize ?? 128;
  const values = new Map<string, { value: T; expiresAt: number }>();
  const inflight = new Map<string, Promise<T>>();

  return {
    getOrLoad(key: string, loader: () => Promise<T>): Promise<T> {
      const now = Date.now();
      const cached = values.get(key);
      if (cached && cached.expiresAt > now) {
        return Promise.resolve(cached.value);
      }
      if (cached) {
        values.delete(key);
      }

      const pending = inflight.get(key);
      if (pending) {
        return pending;
      }

      const promise = loader()
        .then((value) => {
          if (values.size >= maxSize) {
            const oldestKey = values.keys().next().value;
            if (oldestKey !== undefined) {
              values.delete(oldestKey);
            }
          }
          values.set(key, { value, expiresAt: Date.now() + ttlMs });
          return value;
        })
        .finally(() => {
          inflight.delete(key);
        });

      inflight.set(key, promise);
      return promise;
    },
    delete(key: string): void {
      values.delete(key);
      inflight.delete(key);
    },
    clear(): void {
      values.clear();
      inflight.clear();
    },
  };
}
