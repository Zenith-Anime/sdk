/**
 * Host broker integration providing secure network, logging, and settings access.
 *
 * All operations cross the security boundary into Zenith's host Kotlin Ktor client.
 * Direct filesystem, arbitrary network, and shell access are denied by QuickJS runtime confinement.
 *
 * @module broker
 */

import { ProviderMediaStream } from "./models.js";
import { base64ToBytes, bytesToBase64 } from "./utils.js";

/**
 * Options for configuring host-mediated HTTP fetch requests.
 */
export interface FetchInit {
  /**
   * HTTP request method (e.g. `"GET"`, `"POST"`, `"PUT"`, `"HEAD"`). Defaults to `"GET"`.
   */
  method?: string;

  /**
   * Key-value map of HTTP request headers.
   */
  headers?: Record<string, string>;

  /**
   * Request body string for POST/PUT requests (e.g. JSON string or form data).
   */
  body?: string;

  /**
   * Base64-encoded binary request body for POST/PUT requests (e.g. protobuf or multipart bytes).
   */
  bodyBase64?: string;

  /**
   * Request timeout in milliseconds. Host defaults to 15,000 ms if unspecified.
   */
  timeoutMillis?: number;

  /**
   * Redirect handling mode. `"manual"` returns 3xx responses with `Location` / `Set-Cookie`.
   */
  redirect?: "follow" | "manual";

  /**
   * URL query parameters appended to the request URL (`null` and `undefined` values are skipped).
   * Array values repeat the same parameter key.
   */
  params?: Record<
    string,
    string | number | boolean | null | undefined | readonly (string | number | boolean)[]
  >;

  /**
   * JSON payload serialized into `body` with automatic `Content-Type: application/json`.
   */
  json?: unknown;

  /**
   * Form payload serialized as `application/x-www-form-urlencoded`.
   */
  form?: Record<string, string | number | boolean | null | undefined> | URLSearchParams;

  /**
   * Raw binary request body automatically encoded as Base64.
   */
  bytes?: Uint8Array;

  /**
   * Response decoding mode. `"base64"` preserves binary payloads without UTF-8 decoding.
   */
  responseType?: "text" | "base64";
}

/**
 * Case-insensitive HTTP header collection matching the standard Web Headers interface.
 *
 * @example
 * ```ts
 * const headers = new FetchHeaders({
 *   "Content-Type": "application/json",
 *   "User-Agent": "Zenith-Provider/1.0"
 * });
 *
 * console.log(headers.get("content-type")); // "application/json"
 * console.log(headers.has("User-Agent"));   // true
 * ```
 */
export class FetchHeaders {
  private readonly map = new Map<string, string>();
  private readonly setCookies: string[] = [];

  /**
   * Creates a new FetchHeaders instance from a dictionary of header values.
   *
   * @param init Optional dictionary of key-value header pairs.
   * @param setCookies Optional list of raw `Set-Cookie` header values preserved separately.
   */
  constructor(init?: Record<string, any> | null, setCookies?: string[] | null) {
    if (Array.isArray(setCookies)) {
      this.setCookies = setCookies.filter((v) => typeof v === "string" && v.length > 0);
    }
    if (!init) return;
    for (const [key, val] of Object.entries(init)) {
      if (val === null || val === undefined) continue;
      const lowerKey = key.toLowerCase();
      const stringVal = Array.isArray(val) ? val.join(", ") : String(val);
      this.map.set(lowerKey, stringVal);
      if (lowerKey === "set-cookie" && this.setCookies.length === 0) {
        if (Array.isArray(val)) {
          this.setCookies.push(...val.map(String));
        } else {
          this.setCookies.push(stringVal);
        }
      }
      (this as any)[key] = stringVal;
      (this as any)[lowerKey] = stringVal;
    }
  }

  /**
   * Returns all `Set-Cookie` header values without lossy comma-joining.
   */
  getSetCookie(): string[] {
    return [...this.setCookies];
  }

  /**
   * Extracts `name=value` pairs from `Set-Cookie` headers into a single `Cookie` header string.
   */
  getCookieHeader(): string {
    return this.setCookies
      .map((raw) => raw.split(";")[0]?.trim() ?? "")
      .filter((pair) => pair.includes("="))
      .join("; ");
  }

  /**
   * Retrieves the value of a header by name (case-insensitive).
   *
   * @param name The header name to look up.
   * @returns The header value, or `null` if the header is not present.
   */
  get(name: string): string | null {
    return this.map.get(name.toLowerCase()) ?? null;
  }

  /**
   * Checks whether a header exists in the collection (case-insensitive).
   *
   * @param name The header name to check.
   * @returns `true` if the header exists, otherwise `false`.
   */
  has(name: string): boolean {
    return this.map.has(name.toLowerCase());
  }

  /**
   * Executes a callback function for each header entry.
   *
   * @param callback Function receiving value and key.
   */
  forEach(callback: (value: string, key: string) => void): void {
    this.map.forEach((value, key) => callback(value, key));
  }

  /**
   * Returns an iterator of `[key, value]` pairs.
   */
  entries(): IterableIterator<[string, string]> {
    return this.map.entries();
  }

  /**
   * Returns an iterator of header names.
   */
  keys(): IterableIterator<string> {
    return this.map.keys();
  }

  /**
   * Returns an iterator of header values.
   */
  values(): IterableIterator<string> {
    return this.map.values();
  }

  [key: string]: any;
}

/**
 * Brokered HTTP response returned by `context.fetch()`.
 *
 * Implements a subset of the standard Fetch API Response object.
 *
 * @example
 * ```ts
 * const response = await context.fetch("https://api.example.com/items");
 * if (response.ok) {
 *   const data = await response.json<{ results: any[] }>();
 *   console.log(data.results.length);
 * }
 * ```
 */
export interface FetchResponse {
  /**
   * HTTP status code (e.g. 200, 404, 500).
   */
  status: number;

  /**
   * HTTP status message (e.g. "OK", "Not Found").
   */
  statusText: string;

  /**
   * Boolean indicating whether the request succeeded with a 2xx status code.
   */
  ok: boolean;

  /**
   * `true` when the response represents a host broker failure (DNS, timeout, allowlist, etc.)
   * rather than an actual HTTP response from the remote server.
   */
  brokerError?: boolean;

  /**
   * Final URL after any redirects, when available from the host or runtime.
   */
  url?: string;

  /**
   * `true` if the response was the result of at least one HTTP redirect, when available.
   */
  redirected?: boolean;

  /**
   * Response headers collection.
   */
  headers: FetchHeaders;

  /**
   * Reads and decodes the response body as a UTF-8 text string.
   */
  text(): Promise<string>;

  /**
   * Reads and parses the response body as JSON.
   *
   * @typeParam T Target object type.
   */
  json<T = any>(): Promise<T>;

  /**
   * Returns the response body encoded as Base64.
   */
  bytesBase64(): Promise<string>;

  /**
   * Returns the response body as raw bytes.
   */
  bytes(): Promise<Uint8Array>;

  /**
   * Returns the response body as an `ArrayBuffer`.
   */
  arrayBuffer(): Promise<ArrayBuffer>;
}

/**
 * Structured logger writing into Zenith's centralized Kermit logging subsystem.
 *
 * Log messages are tagged with the provider ID and rendered in developer tools and logcats.
 *
 * @example
 * ```ts
 * context.logger.info("Searching catalog for: " + query);
 * context.logger.warn("Received empty response from mirror");
 * context.logger.error("Parsing failed", err);
 * ```
 */
export interface ProviderLogger {
  /**
   * Records a verbose debug trace message.
   *
   * @param message Debug log text.
   */
  debug(message: string): void;

  /**
   * Records an informational status message.
   *
   * @param message Informational log text.
   */
  info(message: string): void;

  /**
   * Records a warning message indicating non-critical issues or unexpected states.
   *
   * @param message Warning log text.
   */
  warn(message: string): void;

  /**
   * Records an error message and optional exception trace.
   *
   * @param message Error description.
   * @param error Optional Error instance or cause.
   */
  error(message: string, error?: unknown): void;
}

/**
 * Host broker function interfaces injected into the QuickJS global context by the Zenith Kotlin runtime.
 * @internal
 */
declare global {
  var __zenith_host_fetch:
    | ((requestJson: string) => Promise<string>)
    | undefined;
  var __zenith_host_get_setting:
    | ((key: string) => Promise<string | null | undefined>)
    | undefined;
  var __zenith_host_set_setting:
    | ((key: string, value: string) => Promise<void>)
    | undefined;
  var __zenith_host_get_mirror: (() => Promise<string>) | undefined;
  var __zenith_host_resolve_stream:
    | ((extractor: string, url: string) => Promise<string>)
    | undefined;
  var __zenith_host_log:
    | ((level: string, message: string) => void)
    | undefined;
  var __zenith_host_blob_read_chunk:
    | ((transferId: string, offset: number, limit: number, expectedSha256?: string) => Promise<string>)
    | undefined;
}

class DefaultProviderLogger implements ProviderLogger {
  constructor(private readonly providerId: string = "provider") {}

  debug(message: string): void {
    this.log("DEBUG", message);
  }

  info(message: string): void {
    this.log("INFO", message);
  }

  warn(message: string): void {
    this.log("WARN", message);
  }

  error(message: string, error?: unknown): void {
    const errorDetails = error instanceof Error ? `: ${error.message}` : error ? `: ${String(error)}` : "";
    this.log("ERROR", `${message}${errorDetails}`);
  }

  private log(level: string, message: string): void {
    if (typeof globalThis.__zenith_host_log === "function") {
      globalThis.__zenith_host_log(level, `[${this.providerId}] ${message}`);
    } else if (typeof console !== "undefined") {
      const fn = level === "ERROR" ? console.error : level === "WARN" ? console.warn : console.log;
      fn(`[${level}] [${this.providerId}] ${message}`);
    }
  }
}

/**
 * Isolated persistent key-value store for session cookies, CSRF tokens, and sync markers.
 */
export interface KeyValueStorage {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
}

/**
 * Isolated TTL-bounded cache preventing redundant scraper requests.
 */
export interface CacheStorage {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlMs?: number): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
}

class InMemoryKeyValueStorage implements KeyValueStorage {
  private readonly map = new Map<string, string>();
  async get(key: string): Promise<string | null> {
    if (typeof (globalThis as any).__zenith_host_storage_get === "function") {
      const v = await (globalThis as any).__zenith_host_storage_get(key);
      return v ?? null;
    }
    return this.map.get(key) ?? null;
  }
  async set(key: string, value: string): Promise<void> {
    if (typeof (globalThis as any).__zenith_host_storage_set === "function") {
      await (globalThis as any).__zenith_host_storage_set(key, value);
      return;
    }
    this.map.set(key, value);
  }
  async delete(key: string): Promise<void> {
    if (typeof (globalThis as any).__zenith_host_storage_del === "function") {
      await (globalThis as any).__zenith_host_storage_del(key);
      return;
    }
    this.map.delete(key);
  }
  async clear(): Promise<void> {
    if (typeof (globalThis as any).__zenith_host_storage_clear === "function") {
      await (globalThis as any).__zenith_host_storage_clear();
      return;
    }
    this.map.clear();
  }
}

class InMemoryCacheStorage implements CacheStorage {
  private readonly map = new Map<string, { value: string; expiresAt: number }>();
  async get(key: string): Promise<string | null> {
    if (typeof (globalThis as any).__zenith_host_cache_get === "function") {
      const v = await (globalThis as any).__zenith_host_cache_get(key);
      return v ?? null;
    }
    const item = this.map.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.map.delete(key);
      return null;
    }
    return item.value;
  }
  async set(key: string, value: string, ttlMs: number = 300_000): Promise<void> {
    if (typeof (globalThis as any).__zenith_host_cache_set === "function") {
      await (globalThis as any).__zenith_host_cache_set(key, value, ttlMs);
      return;
    }
    this.map.set(key, { value, expiresAt: Date.now() + ttlMs });
  }
  async delete(key: string): Promise<void> {
    if (typeof (globalThis as any).__zenith_host_cache_del === "function") {
      await (globalThis as any).__zenith_host_cache_del(key);
      return;
    }
    this.map.delete(key);
  }
  async clear(): Promise<void> {
    if (typeof (globalThis as any).__zenith_host_cache_clear === "function") {
      await (globalThis as any).__zenith_host_cache_clear();
      return;
    }
    this.map.clear();
  }
}

/**
 * Host-mediated provider execution context passed to all {@link ProviderDefinition} methods.
 *
 * Encapsulates outbound HTTP communication, settings persistence, mirror resolution,
 * and structured logging. All external calls are mediated by Zenith host Ktor client
 * ensuring strict domain allowlist adherence and safe memory quotas.
 *
 * @example
 * ```ts
 * const mirror = await context.getSetting("mirror");
 * const response = await context.fetch(`${mirror}/search?q=${encodeURIComponent(query)}`);
 * const html = await response.text();
 * ```
 */
export class ProviderContext {
  /**
   * Structured logger writing into Zenith's Kermit logging engine.
   */
  readonly logger: ProviderLogger;

  /**
   * Isolated persistent key-value storage.
   */
  readonly storage: KeyValueStorage = new InMemoryKeyValueStorage();

  /**
   * Isolated TTL-bounded cache.
   */
  readonly cache: CacheStorage = new InMemoryCacheStorage();

  /**
   * Active UI locale string (e.g. "ru", "en").
   */
  get locale(): string {
    if (typeof (globalThis as any).__zenith_host_locale === "string") {
      return (globalThis as any).__zenith_host_locale;
    }
    return "en";
  }

  /**
   * Translates a string key using host dictionary or fallback with parameter interpolation.
   */
  t(key: string, fallback?: string, params?: Record<string, string | number>): string {
    let text = fallback ?? key;
    if (typeof (globalThis as any).__zenith_host_t === "function") {
      const res = (globalThis as any).__zenith_host_t(key, fallback);
      if (res && typeof res === "string") {
        text = res;
      }
    }
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      }
    }
    return text;
  }

  /**
   * Constructs a new ProviderContext.
   *
   * @param providerId Unique ID of the provider plugin.
   * @param settingsSnapshot In-memory dictionary of current settings (primarily for unit tests).
   */
  constructor(
    readonly providerId: string = "provider",
    private readonly settingsSnapshot: Record<string, string> = {}
  ) {
    this.logger = new DefaultProviderLogger(providerId);
  }

  /**
   * Performs an HTTP request mediated by the Zenith host Ktor broker.
   *
   * Security & Quota Guarantees:
   * - Destination URL and all redirect targets MUST match the `hosts` allowlist declared in `manifest.json`.
   * - Maximum response size is capped at 8 MiB per request.
   * - Cookie jars and User-Agent headers are managed securely by the host.
   *
   * @param url Fully qualified HTTP/HTTPS URL.
   * @param init Optional request parameters (headers, body, method, timeout).
   * @returns Brokered HTTP response with `.text()` and `.json()` decoders.
   *
   * @example
   * ```ts
   * const res = await context.fetch("https://api.example.com/items", {
   *   method: "POST",
   *   headers: { "Content-Type": "application/json" },
   *   body: JSON.stringify({ page: 1 })
   * });
   * const json = await res.json();
   * ```
   */
  async fetch(url: string, init?: FetchInit): Promise<FetchResponse> {
    let resolvedUrl = url;
    if (init?.params) {
      const sp = new URLSearchParams();
      for (const [k, v] of Object.entries(init.params)) {
        if (v === null || v === undefined) continue;
        if (Array.isArray(v)) {
          for (const item of v) {
            sp.append(k, String(item));
          }
        } else {
          sp.append(k, String(v));
        }
      }
      const qs = sp.toString();
      if (qs) {
        resolvedUrl = `${url}${url.includes("?") ? "&" : "?"}${qs}`;
      }
    }

    const method = (init?.method ?? "GET").toUpperCase();
    const reqHeaders: Record<string, string> = { ...(init?.headers ?? {}) };
    const hasContentType = Object.keys(reqHeaders).some((k) => k.toLowerCase() === "content-type");
    let reqBody = init?.body;
    let reqBodyBase64 = init?.bodyBase64;

    if (method !== "GET" && method !== "HEAD") {
      if (init?.bytes) {
        reqBodyBase64 = bytesToBase64(init.bytes);
      } else if (init?.json !== undefined) {
        reqBody = JSON.stringify(init.json);
        if (!hasContentType) reqHeaders["Content-Type"] = "application/json";
      } else if (init?.form !== undefined) {
        if (init.form instanceof URLSearchParams) {
          reqBody = init.form.toString();
        } else {
          const sp = new URLSearchParams();
          for (const [k, v] of Object.entries(init.form)) {
            if (v !== null && v !== undefined) sp.append(k, String(v));
          }
          reqBody = sp.toString();
        }
        if (!hasContentType) {
          reqHeaders["Content-Type"] = "application/x-www-form-urlencoded; charset=UTF-8";
        }
      }
    }

    if (typeof globalThis.__zenith_host_fetch === "function") {
      const requestPayload: Record<string, any> = {
        url: resolvedUrl,
        method,
        headers: reqHeaders,
        timeoutMillis: init?.timeoutMillis,
        followRedirects: init?.redirect !== "manual",
        responseType: init?.responseType ?? "text",
      };
      if (reqBodyBase64 != null && method !== "GET" && method !== "HEAD") {
        requestPayload.bodyBase64 = reqBodyBase64;
      } else if (reqBody != null && method !== "GET" && method !== "HEAD") {
        requestPayload.body = reqBody;
      }
      const responseRaw = await globalThis.__zenith_host_fetch(JSON.stringify(requestPayload));
      const parsed = JSON.parse(responseRaw);
      const status = parsed.statusCode ?? 200;
      const body = parsed.body ?? "";
      const bodyBase64: string | undefined = parsed.bodyBase64;
      const headers = new FetchHeaders(parsed.headers, parsed.setCookies);
      const brokerError =
        Boolean(parsed.brokerError) ||
        headers.get("x-zenith-broker-error") === "true" ||
        status === 0;
      const decodeBytes = () =>
        typeof bodyBase64 === "string" ? base64ToBytes(bodyBase64) : new TextEncoder().encode(body);

      return {
        status,
        statusText: brokerError
          ? body || `Broker Error ${status}`
          : status >= 200 && status < 300
            ? "OK"
            : `Error ${status}`,
        ok: !brokerError && status >= 200 && status < 300,
        brokerError,
        ...(typeof parsed.url === "string" ? { url: parsed.url } : {}),
        ...(typeof parsed.redirected === "boolean" ? { redirected: parsed.redirected } : {}),
        headers,
        async text() {
          return body;
        },
        async json<T = any>() {
          return JSON.parse(body) as T;
        },
        async bytesBase64() {
          if (typeof bodyBase64 === "string") return bodyBase64;
          return bytesToBase64(new TextEncoder().encode(body));
        },
        async bytes() {
          return decodeBytes();
        },
        async arrayBuffer() {
          const b = decodeBytes();
          return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
        },
      };
    }

    // Fallback to standard fetch when running in unit test or mock environments
    if (typeof fetch === "function") {
      const res = await fetch(resolvedUrl, {
        method,
        headers: reqHeaders,
        body: method !== "GET" && method !== "HEAD" ? reqBody : undefined,
        redirect: init?.redirect,
      });
      const isBase64 = init?.responseType === "base64";
      const bytes = isBase64 ? new Uint8Array(await res.arrayBuffer()) : null;
      const text = bytes ? "" : await res.text();
      const headersRecord: Record<string, string> = {};
      res.headers.forEach((v, k) => {
        headersRecord[k] = v;
      });
      const setCookies =
        typeof (res.headers as any).getSetCookie === "function"
          ? ((res.headers as any).getSetCookie() as string[])
          : null;
      const headers = new FetchHeaders(headersRecord, setCookies);
      const decodeBytes = () => bytes ?? new TextEncoder().encode(text);

      return {
        status: res.status,
        statusText: res.statusText,
        ok: res.ok,
        brokerError: false,
        url: res.url || resolvedUrl,
        redirected: res.redirected,
        headers,
        async text() {
          return text;
        },
        async json<T = any>() {
          return JSON.parse(text) as T;
        },
        async bytesBase64() {
          return bytesToBase64(decodeBytes());
        },
        async bytes() {
          return decodeBytes();
        },
        async arrayBuffer() {
          const b = decodeBytes();
          return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
        },
      };
    }

    throw new Error("No host fetch broker available in current runtime environment");
  }

  /**
   * Fetches a URL and returns the response body as text, throwing on non-2xx HTTP statuses.
   */
  async fetchText(url: string, init?: FetchInit): Promise<string> {
    const res = await this.fetch(url, init);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} (${res.statusText || "Request failed"})`);
    }
    return res.text();
  }

  /**
   * Fetches a URL and parses the JSON response, throwing on non-2xx HTTP statuses.
   */
  async fetchJson<T = unknown>(url: string, init?: FetchInit): Promise<T> {
    const res = await this.fetch(url, init);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} (${res.statusText || "Request failed"})`);
    }
    return res.json<T>();
  }

  /**
   * Executes a GraphQL POST query, throwing on non-2xx HTTP statuses or GraphQL errors.
   */
  async fetchGraphQL<T = unknown>(
    url: string,
    query: string,
    variables?: Record<string, unknown>,
    init?: Omit<FetchInit, "method" | "json" | "body">
  ): Promise<T> {
    const res = await this.fetch(url, {
      ...init,
      method: "POST",
      json: variables !== undefined ? { query, variables } : { query },
    });
    if (!res.ok) {
      throw new Error(`GraphQL HTTP ${res.status} (${res.statusText || "Request failed"})`);
    }
    const payload = (await res.json()) as {
      data?: T;
      errors?: Array<{ message?: string }>;
    };
    if (Array.isArray(payload.errors) && payload.errors.length > 0) {
      const msg = payload.errors
        .map((e) => e?.message || "Unknown GraphQL error")
        .join("; ");
      throw new Error(`GraphQL error: ${msg}`);
    }
    return payload.data as T;
  }

  /**
   * Retrieves a setting value scoped to this provider.
   *
   * Reads from Zenith's encrypted secure preference store.
   *
   * @param key The setting key defined in `settings.json` or `manifest.json`.
   * @returns The configured string value, or `undefined` if unset.
   *
   * @example
   * ```ts
   * const apiKey = await context.getSetting("api_key");
   * ```
   */
  async getSetting(key: string): Promise<string | undefined>;
  async getSetting(key: string, fallback: string): Promise<string>;
  async getSetting(key: string, fallback?: string): Promise<string | undefined> {
    let val: string | undefined;
    if (typeof globalThis.__zenith_host_get_setting === "function") {
      val = (await globalThis.__zenith_host_get_setting(key)) ?? undefined;
    } else {
      val = this.settingsSnapshot[key];
    }
    if (fallback !== undefined) {
      const trimmed = val?.trim();
      return trimmed ? trimmed : fallback;
    }
    return val;
  }

  /**
   * Retrieves a boolean setting value (`"true"`/`"1"` -> `true`, `"false"`/`"0"` -> `false`).
   */
  async getBooleanSetting(key: string, fallback: boolean = false): Promise<boolean> {
    const raw = (await this.getSetting(key))?.trim().toLowerCase();
    if (raw === "true" || raw === "1") return true;
    if (raw === "false" || raw === "0") return false;
    return fallback;
  }

  /**
   * Retrieves a finite numeric setting value, returning `fallback` when unset or invalid.
   */
  async getNumberSetting(key: string, fallback: number): Promise<number> {
    const raw = (await this.getSetting(key))?.trim();
    if (!raw) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  /**
   * Persists a setting value scoped to this provider.
   *
   * Writes into Zenith's persistent preference store.
   *
   * @param key The setting key to persist.
   * @param value The value to save.
   *
   * @example
   * ```ts
   * await context.setSetting("token", sessionToken);
   * ```
   */
  async setSetting(key: string, value: string): Promise<void> {
    this.settingsSnapshot[key] = value;
    if (typeof globalThis.__zenith_host_set_setting === "function") {
      await globalThis.__zenith_host_set_setting(key, value);
    }
  }

  /**
   * Resolves the active provider mirror URL chosen by user preference.
   *
   * @param fallback Default URL returned when no mirror setting is configured.
   */
  async getMirror(fallback: string = ""): Promise<string> {
    let raw = "";
    if (typeof globalThis.__zenith_host_get_mirror === "function") {
      raw = (await globalThis.__zenith_host_get_mirror()) ?? "";
    } else {
      raw = this.settingsSnapshot["mirror"] ?? this.settingsSnapshot["base_url"] ?? "";
    }
    const trimmed = (raw.trim() || fallback.trim()).replace(/\/+$/, "");
    return trimmed;
  }

  /**
   * Mediates stream extraction through host-registered StreamExtractors.
   *
   * Allows a provider to delegate video stream extraction to built-in or plugin extractors.
   *
   * @param extractorName The extractor identifier (e.g. `"sibnet"`, `"kodik"`).
   * @param url The embed URL to resolve.
   * @returns Array of resolved playable media streams.
   *
   * @example
   * ```ts
   * const streams = await context.resolveStream("sibnet", embedUrl);
   * ```
   */
  async resolveStream(extractorName: string, url: string): Promise<ProviderMediaStream[]> {
    if (typeof globalThis.__zenith_host_resolve_stream === "function") {
      const resultJson = await globalThis.__zenith_host_resolve_stream(extractorName, url);
      return JSON.parse(resultJson) as ProviderMediaStream[];
    }
    return [];
  }
}
