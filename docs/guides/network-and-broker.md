# Network & Host Broker

All outbound HTTP requests, cookies, storage, and logging pass through Zenith's Kotlin Ktor **Host Broker**. QuickJS has no direct socket or filesystem access.

## Broker Limits

| Limit | Value |
|---|---|
| HTTP request/response body (`PROVIDER_WORKER_MAX_HTTP_BODY_BYTES`) | **8 MiB** |
| Streamed import blob (`PROVIDER_WORKER_MAX_BLOB_BYTES`) | **32 MiB** |
| Request timeout (`timeoutMillis`) | **500 ms to 60,000 ms** (default 15,000 ms) |
| Redirect limit | **8 redirects** (each target checked against `manifest.hosts`) |
| `context.storage` quotas | **512 keys**, **512 KiB** per value, **4 MiB** total |

## `context.fetch()` Shortcuts

`context.fetch(url, init)` supports query params, JSON, form encoding, binary payloads, manual redirects, and Base64 binary responses:

```ts
// Query parameters (skips null and undefined)
const searchRes = await context.fetch("https://api.example.com/search", {
  params: { q: "Frieren", page: 1, empty: undefined },
});

// JSON POST body (sets Content-Type: application/json automatically)
const gqlRes = await context.fetch("https://api.example.com/graphql", {
  method: "POST",
  json: { query: "{ Viewer { id } }" },
});

// Form POST body (sets application/x-www-form-urlencoded; charset=UTF-8)
const loginRes = await context.fetch("https://example.com/ajax/login/", {
  method: "POST",
  form: { login_name: user, login_password: pass },
  redirect: "manual",
});

// Binary request and response
const binRes = await context.fetch("https://tracker.example.com/file.torrent", {
  responseType: "base64",
});
const bytes = await binRes.bytes(); // Uint8Array
const b64 = await binRes.bytesBase64();
```

## Decoding Legacy Charsets (`windows-1251`)

The SDK polyfills `TextEncoder` and `TextDecoder` (including `utf-8`, `windows-1251`/`cp1251`, and `iso-8859-1`/`latin1`) for QuickJS:

```ts
const res = await context.fetch("https://old-tracker.example.com/search", {
  responseType: "base64",
});
const html = new TextDecoder("windows-1251").decode(await res.bytes());
```

## Cookies and Headers

`FetchHeaders` provides case-insensitive lookups plus unmerged `Set-Cookie` access:

```ts
import { mergeCookies } from "@zenith-anime/sdk/utils";

const rawCookies = res.headers.getSetCookie(); // string[]
const cookieHeader = res.headers.getCookieHeader(); // "sid=abc; lang=ru"
const merged = mergeCookies(await context.storage.get("cookies"), rawCookies);
await context.storage.set("cookies", merged);
```

## Anti-Bot / Cloudflare Clearance

When a host returns a Cloudflare challenge, Zenith's host broker can coordinate clearance through the app's challenge solver and automatically inject the verified `User-Agent` and `Cookie` headers for that host on subsequent `context.fetch()` calls. Providers do not need to manage WebViews or solve challenges in JavaScript.

## Settings, Storage, Cache, Locale, and Logger

```ts
const mirror = await context.getMirror("https://api.example.com");
const apiKey = await context.getSetting("api_key");
const adult = await context.getBooleanSetting("include_r18", false);
const limit = await context.getNumberSetting("page_size", 20);

await context.storage.set("last_sync", String(Date.now()));
await context.cache.set("home_sections", JSON.stringify(sections), 5 * 60 * 1000);

const lang = context.locale;
const emptyLabel = context.t("empty_results", "No results for {query}", { query });

context.logger.info(`Fetched ${items.length} items from ${mirror}`);
```
