# Утилиты SDK (`@zenith-anime/sdk/utils`)

Модуль `@zenith-anime/sdk/utils` содержит хелперы без внешних зависимостей, которые убирают повторяющийся код из парсеров каталогов, торрент-трекеров, плагинов субтитров и видео-экстракторов. Все функции также реэкспортируются из основного `@zenith-anime/sdk`.

## URL, зеркала и куки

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

## Диагностика (`runTest` и `runProbe`)

Обертки для `test()` и `probeStatus()` автоматически измеряют `latencyMs` и перехватывают исключения:

```ts
import { runProbe, runTest } from "@zenith-anime/sdk/utils";

export default defineProvider({
  async test(context) {
    return runTest(async () => {
      const mirror = await context.getMirror("https://api.example.com");
      const res = await context.fetch(mirror);
      return { ok: res.ok, message: res.ok ? `Доступен: ${mirror}` : `HTTP ${res.status}` };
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

## Работа с `MediaRef` и сравнение названий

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

const malId = getExternalId(mediaRef, "mal"); // ищет в externalIds (без учета регистра), затем префикс "mal:<id>"
const queries = extractQueryCandidates(mediaRef, { preferRussian: true });
const searchTerm = cleanForSearch(queries[0]);
const score = titleSimilarity("Frieren: Beyond Journey's End", "Frieren Beyond Journeys End"); // 1
```

## Числа, размеры, торренты и типы озвучек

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
const year = parseYear("Вышло в 2024"); // 2024
const size = parseByteSize("1,5 ГБ"); // 1610612736
const quality = detectQuality("[SubsPlease] Frieren - 01 (1080p).mkv"); // "1080p"
const hash = extractInfoHashFromMagnet(magnetUri); // info-hash в нижнем регистре
const type = classifyTranslationType("Полный дубляж"); // "DUB"
```

## Base64 и UTF-8

В QuickJS нет встроенных `TextEncoder`, `TextDecoder` и UTF-8 поддержки в `btoa`. SDK добавляет полифиллы `TextEncoder` и `TextDecoder` (включая `windows-1251` и `latin1`) и готовые функции конвертации:

```ts
import { base64ToBytes, bytesToBase64, utf8ToBase64, base64ToUtf8 } from "@zenith-anime/sdk/utils";

const b64 = utf8ToBase64("Привет, Zenith!");
const text = base64ToUtf8(b64);
const raw = base64ToBytes(b64);
const roundtrip = bytesToBase64(raw);
```

## Распаковщик JS и парсер master HLS

```ts
import { unpackJs, parseMasterHls } from "@zenith-anime/sdk/utils";

// Безопасная распаковка eval(function(p,a,c,k,e,d){...}(...)) без вызова eval
const unpacked = unpackJs(scriptText);

// Парсинг #EXT-X-STREAM-INF плейлистов (сортировка от высшего качества/битрейта к низшему)
const variants = parseMasterHls(manifestText, masterUrl);
// [{ url: "...", quality: "1080p", bandwidth: 4000000, resolution: "1920x1080", codecs: "..." }, ...]
```
