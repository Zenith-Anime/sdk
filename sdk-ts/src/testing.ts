/**
 * Offline unit testing helpers for Zenith providers (`@zenith-anime/sdk/testing`).
 *
 * Not re-exported from the main runtime entry so production `.zpk` bundles stay minimal.
 *
 * @module testing
 */

import "./polyfills.js";
import type { BookmarkSource, ImportContext } from "./bookmark-importer.js";
import { FetchHeaders, ProviderContext, type FetchInit, type FetchResponse } from "./broker.js";
import { handleZenithDispatch, type DispatchResponse } from "./dispatcher.js";
import type { ProviderMediaStream, RawImportEntry } from "./models.js";
import { base64ToBytes, bytesToBase64, utf8ToBase64 } from "./utils.js";

/**
 * Mock HTTP response descriptor accepted by {@link createMockFetchResponse} and {@link createTestContext}.
 */
export interface MockResponseInit {
  status?: number;
  statusText?: string;
  headers?: Record<string, string>;
  setCookies?: string[];
  /** String response body, or any JSON-serializable object/array. */
  body?: string | unknown;
  /** Raw Base64-encoded binary response body. */
  bodyBase64?: string;
}

/**
 * Static response or handler function registered in {@link TestContextOptions.routes}.
 */
export type MockRouteHandler =
  | string
  | MockResponseInit
  | ((url: string, init?: FetchInit) => MockResponseInit | string | Promise<MockResponseInit | string>);

/**
 * Outbound HTTP request recorded by {@link TestProviderContext}.
 */
export interface RecordedRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
  bodyBase64?: string;
  init?: FetchInit;
}

/**
 * Configuration for {@link createTestContext} and {@link dispatchOperation}.
 */
export interface TestContextOptions {
  providerId?: string;
  locale?: string;
  settings?: Record<string, string>;
  storage?: Record<string, string>;
  routes?: Record<string, MockRouteHandler>;
  onFetch?: (
    url: string,
    init?: FetchInit
  ) => MockResponseInit | string | Promise<MockResponseInit | string>;
  /** Mock results for `context.resolveStream(extractorName, url)`. */
  streams?: Record<string, ProviderMediaStream[]>;
}

/**
 * Builds a complete {@link FetchResponse} (including `bytes()` and `arrayBuffer()`) from a string or descriptor.
 */
export function createMockFetchResponse(input: MockResponseInit | string): FetchResponse {
  const init: MockResponseInit = typeof input === "string" ? { body: input } : input;
  const status = init.status ?? 200;
  const statusText = init.statusText ?? (status >= 200 && status < 300 ? "OK" : `Error ${status}`);
  const body =
    typeof init.body === "string"
      ? init.body
      : init.body !== undefined
        ? JSON.stringify(init.body)
        : "";
  const bodyBase64 = init.bodyBase64;
  const headers = new FetchHeaders(init.headers ?? {}, init.setCookies);

  const toBytes = (): Uint8Array =>
    typeof bodyBase64 === "string" ? base64ToBytes(bodyBase64) : new TextEncoder().encode(body);

  return {
    status,
    statusText,
    ok: status >= 200 && status < 300,
    headers,
    async text() {
      return body;
    },
    async json<T = any>() {
      return JSON.parse(body) as T;
    },
    async bytesBase64() {
      return typeof bodyBase64 === "string" ? bodyBase64 : utf8ToBase64(body);
    },
    async bytes() {
      return toBytes();
    },
    async arrayBuffer() {
      const b = toBytes();
      return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
    },
  };
}

function buildResolvedUrl(url: string, params?: FetchInit["params"]): string {
  if (!params) return url;
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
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
  if (!qs) return url;
  return `${url}${url.includes("?") ? "&" : "?"}${qs}`;
}

function normalizeRequestBodyAndHeaders(init?: FetchInit): {
  headers: Record<string, string>;
  body?: string;
  bodyBase64?: string;
} {
  const headers: Record<string, string> = { ...(init?.headers ?? {}) };
  const hasContentType = Object.keys(headers).some((k) => k.toLowerCase() === "content-type");
  let body = init?.body;
  let bodyBase64 = init?.bodyBase64;

  if (init?.bytes) {
    bodyBase64 = bytesToBase64(init.bytes);
  } else if (init?.json !== undefined) {
    body = JSON.stringify(init.json);
    if (!hasContentType) headers["Content-Type"] = "application/json";
  } else if (init?.form !== undefined) {
    if (init.form instanceof URLSearchParams) {
      body = init.form.toString();
    } else {
      const sp = new URLSearchParams();
      for (const [k, v] of Object.entries(init.form)) {
        if (v !== null && v !== undefined) sp.append(k, String(v));
      }
      body = sp.toString();
    }
    if (!hasContentType) headers["Content-Type"] = "application/x-www-form-urlencoded; charset=UTF-8";
  }

  return { headers, body, bodyBase64 };
}

function matchRoute(
  routes: Record<string, MockRouteHandler> | undefined,
  url: string
): MockRouteHandler | undefined {
  if (!routes) return undefined;
  if (url in routes) return routes[url];
  for (const [pattern, handler] of Object.entries(routes)) {
    if (url.startsWith(pattern) || url.includes(pattern)) return handler;
  }
  return undefined;
}

/**
 * In-memory {@link ProviderContext} for deterministic offline unit tests.
 */
export class TestProviderContext extends ProviderContext {
  /** All outbound requests executed through `context.fetch()` during the test. */
  readonly requests: RecordedRequest[] = [];
  private readonly testLocale: string;
  private readonly routes?: Record<string, MockRouteHandler>;
  private readonly onFetch?: TestContextOptions["onFetch"];
  private readonly streams: Record<string, ProviderMediaStream[]>;

  constructor(options: TestContextOptions = {}) {
    super(options.providerId ?? "test-provider", { ...(options.settings ?? {}) });
    this.testLocale = options.locale ?? "en";
    this.routes = options.routes;
    this.onFetch = options.onFetch;
    this.streams = options.streams ?? {};
    if (options.storage) {
      for (const [k, v] of Object.entries(options.storage)) {
        void this.storage.set(k, v);
      }
    }
  }

  override get locale(): string {
    return this.testLocale;
  }

  override async fetch(url: string, init?: FetchInit): Promise<FetchResponse> {
    const resolvedUrl = buildResolvedUrl(url, init?.params);
    const method = (init?.method ?? "GET").toUpperCase();
    const normalized = normalizeRequestBodyAndHeaders(init);
    this.requests.push({
      url: resolvedUrl,
      method,
      headers: normalized.headers,
      body: normalized.body,
      bodyBase64: normalized.bodyBase64,
      init,
    });

    const normalizedInit: FetchInit = {
      ...init,
      method,
      headers: normalized.headers,
      ...(normalized.body !== undefined ? { body: normalized.body } : {}),
      ...(normalized.bodyBase64 !== undefined ? { bodyBase64: normalized.bodyBase64 } : {}),
    };

    const route = matchRoute(this.routes, resolvedUrl);
    if (route !== undefined) {
      const result = typeof route === "function" ? await route(resolvedUrl, normalizedInit) : route;
      return createMockFetchResponse(result);
    }
    if (this.onFetch) {
      return createMockFetchResponse(await this.onFetch(resolvedUrl, normalizedInit));
    }
    throw new Error(`Unmocked test fetch URL: ${resolvedUrl}`);
  }

  override async resolveStream(extractorName: string, url: string): Promise<ProviderMediaStream[]> {
    return this.streams[`${extractorName}:${url}`] ?? this.streams[extractorName] ?? [];
  }
}

/**
 * Creates a configured {@link TestProviderContext} with route mocks and seeded settings/storage.
 */
export function createTestContext(options: TestContextOptions = {}): TestProviderContext {
  return new TestProviderContext(options);
}

/**
 * Creates an in-memory {@link BookmarkSource} from raw text or lines for unit tests.
 */
export function createMockBookmarkSource(content: string | readonly string[]): BookmarkSource {
  const rawLines = typeof content === "string" ? content.split(/\r?\n/) : [...content];
  const lines = rawLines.filter((line, idx) => !(idx === rawLines.length - 1 && line === ""));
  const parseCsvRow = (line: string, delimiter: string): string[] => {
    const out: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]!;
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          current += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          current += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        out.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    out.push(current.trim());
    return out;
  };

  return {
    async readHeaderAndSample(maxLines: number): Promise<string[]> {
      return lines.slice(0, maxLines);
    },
    async *readLines(): AsyncIterable<string> {
      for (const line of lines) yield line;
    },
    async readText(): Promise<string> {
      return lines.join("\n");
    },
    async *readCsvRows(): AsyncIterable<Record<string, string>> {
      let headers: string[] | null = null;
      let delimiter = ",";
      for (const rawLine of lines) {
        const line = rawLine.replace(/^\uFEFF/, "");
        if (!line.trim()) continue;
        if (!headers) {
          delimiter = line.split(";").length > line.split(",").length ? ";" : ",";
          headers = parseCsvRow(line, delimiter);
          continue;
        }
        const values = parseCsvRow(line, delimiter);
        const row: Record<string, string> = {};
        for (let i = 0; i < headers.length; i++) {
          row[headers[i]!] = values[i] ?? "";
        }
        yield row;
      }
    },
  };
}

/**
 * Creates a lightweight {@link ImportContext} for bookmark importer unit tests.
 */
export function createMockImportContext(providerId: string = "test-importer"): ImportContext {
  const ctx = new ProviderContext(providerId);
  return {
    bookmark: (entry: RawImportEntry) => entry,
    logger: ctx.logger,
  };
}

/**
 * Dispatches a QuickJS worker operation through `handleZenithDispatch` with temporary host mocks.
 */
export async function dispatchOperation(
  operation: Record<string, unknown>,
  options: TestContextOptions = {}
): Promise<DispatchResponse> {
  const g = globalThis as Record<string, any>;
  const saved = {
    fetch: g.__zenith_host_fetch,
    getSetting: g.__zenith_host_get_setting,
    setSetting: g.__zenith_host_set_setting,
    getMirror: g.__zenith_host_get_mirror,
    resolveStream: g.__zenith_host_resolve_stream,
    locale: g.__zenith_host_locale,
  };
  const settings = { ...(options.settings ?? {}) };
  const ctx = new TestProviderContext(options);

  g.__zenith_host_locale = options.locale ?? "en";
  g.__zenith_host_get_setting = async (key: string) => settings[key] ?? null;
  g.__zenith_host_set_setting = async (key: string, value: string) => {
    settings[key] = value;
  };
  g.__zenith_host_get_mirror = async () => settings["mirror"] ?? settings["base_url"] ?? "";
  g.__zenith_host_resolve_stream = async (extractor: string, url: string) =>
    JSON.stringify(await ctx.resolveStream(extractor, url));
  g.__zenith_host_fetch = async (reqJson: string) => {
    const req = JSON.parse(reqJson) as {
      url: string;
      method?: string;
      headers?: Record<string, string>;
      body?: string;
      bodyBase64?: string;
      timeoutMillis?: number;
      followRedirects?: boolean;
      responseType?: "text" | "base64";
    };
    const res = await ctx.fetch(req.url, {
      method: req.method,
      headers: req.headers,
      body: req.body,
      bodyBase64: req.bodyBase64,
      timeoutMillis: req.timeoutMillis,
      redirect: req.followRedirects === false ? "manual" : "follow",
      responseType: req.responseType,
    });
    const headerRecord: Record<string, string> = {};
    res.headers.forEach((v, k) => {
      headerRecord[k] = v;
    });
    const payload: Record<string, unknown> = {
      statusCode: res.status,
      headers: headerRecord,
      setCookies: res.headers.getSetCookie(),
      body: await res.text(),
    };
    if (req.responseType === "base64") {
      payload.bodyBase64 = await res.bytesBase64();
    }
    return JSON.stringify(payload);
  };

  try {
    const raw = await handleZenithDispatch(JSON.stringify(operation));
    return JSON.parse(raw) as DispatchResponse;
  } finally {
    g.__zenith_host_fetch = saved.fetch;
    g.__zenith_host_get_setting = saved.getSetting;
    g.__zenith_host_set_setting = saved.setSetting;
    g.__zenith_host_get_mirror = saved.getMirror;
    g.__zenith_host_resolve_stream = saved.resolveStream;
    g.__zenith_host_locale = saved.locale;
  }
}
