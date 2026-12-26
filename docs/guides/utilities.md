# SDK Utilities (`@zenith-anime/sdk/utils`)

`@zenith-anime/sdk/utils` provides zero-dependency helpers that replace repetitive boilerplate in catalog scrapers, torrent trackers, subtitle plugins, and video extractors. Every helper is also re-exported from the main `@zenith-anime/sdk` entry.

## URL, Mirrors, and Cookies

```ts
import {
  normalizeBaseUrl,
  resolveUrl,
  buildMirrorList,
  fetchWithMirrors,
  mergeCookies,
} from "@zenith-anime/sdk/utils";

const primary = await context.getMirror("https://site.example.com");
const mirrors = buildMirrorList(primary, ["https://mirror1.example.com", "https://mirror2.example.com"]);

const { mirror, result } = await fetchWithMirrors(
  mirrors,
  async (base) => {
    const res = await context.fetch(`${base}/api/search`, { params: { q: "Frieren" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  },
  context.logger
);

const poster = resolveUrl(mirror, "/images/cover.jpg");
const cookieHeader = mergeCookies(existingCookies, res.headers.getSetCookie());
```

## Diagnostics (`runTest` and `runProbe`)

Wrap `test()` and `probeStatus()` to measure latency and convert thrown errors into structured results:

```ts
import { runProbe, runTest } from "@zenith-anime/sdk/utils";

export default defineProvider({
  async test(context) {
    return runTest(async () => {
      const mirror = await context.getMirror("https://api.example.com");
      const res = await context.fetch(mirror);
      return { ok: res.ok, message: res.ok ? `Reachable: ${mirror}` : `HTTP ${res.status}` };
    });
  },

  async probeStatus(context) {
    return runProbe(async () => {
      const mirror = await context.getMirror("https://api.example.com");
      return { ok: true, details: { mirror } };
    });
  },
});
```

## MediaRef and Title Matching

```ts
import {
  getExternalId,
  cleanText,
  stripHtml,
  cleanForSearch,
  normalizeTitle,
  titleSimilarity,
  extractQueryCandidates,
} from "@zenith-anime/sdk/utils";

const malId = getExternalId(mediaRef, "mal"); // checks externalIds case-insensitively, then "mal:<id>" prefix
const queries = extractQueryCandidates(mediaRef, { preferRussian: true });
const searchTerm = cleanForSearch(queries[0]);
const score = titleSimilarity("Frieren: Beyond Journey's End", "Frieren Beyond Journeys End"); // 1
```

## Numbers, Sizes, Torrents, and Translations

```ts
import {
  parseIntSafe,
  parseFloatSafe,
  parseYear,
  parseByteSize,
  detectQuality,
  extractInfoHashFromMagnet,
  classifyTranslationType,
} from "@zenith-anime/sdk/utils";

const rating = parseFloatSafe("8,75 / 10"); // 8.75
const year = parseYear("Aired in 2024"); // 2024
const size = parseByteSize("1,5 ГБ"); // 1610612736
const quality = detectQuality("[SubsPlease] Frieren - 01 (1080p).mkv"); // "1080p"
const hash = extractInfoHashFromMagnet(magnetUri); // lowercase btih
const type = classifyTranslationType("Полный дубляж"); // "DUB"
```

## Base64 and UTF-8 Conversion

QuickJS does not provide `TextEncoder`, `TextDecoder`, or native UTF-8 `btoa`. The SDK polyfills `TextEncoder` and `TextDecoder` (including `windows-1251` and `latin1`) and exports helpers for binary payloads:

```ts
import { base64ToBytes, bytesToBase64, utf8ToBase64, base64ToUtf8 } from "@zenith-anime/sdk/utils";

const b64 = utf8ToBase64("Привет, Zenith!");
const text = base64ToUtf8(b64);
const raw = base64ToBytes(b64);
const roundtrip = bytesToBase64(raw);
```

## JS Unpacker and Master HLS Parser

```ts
import { unpackJs, parseMasterHls } from "@zenith-anime/sdk/utils";

// Safely unpack eval(function(p,a,c,k,e,d){...}(...)) without calling eval
const unpacked = unpackJs(scriptText);

// Parse #EXT-X-STREAM-INF master playlists sorted highest resolution/bandwidth first
const variants = parseMasterHls(manifestText, masterUrl);
// [{ url: "...", quality: "1080p", bandwidth: 4000000, resolution: "1920x1080", codecs: "..." }, ...]
```
