import { describe, expect, it } from "vitest";
import {
  base64ToBytes,
  base64ToUtf8,
  buildMagnetUri,
  buildMirrorList,
  bytesToBase64,
  classifyTranslationType,
  cleanForSearch,
  cleanText,
  createTtlCache,
  decodeWindows1251,
  detectQuality,
  extractBalancedJson,
  extractInfoHashFromMagnet,
  extractQueryCandidates,
  fetchWithMirrors,
  formatHttpError,
  getExternalId,
  getNumericExternalId,
  mergeCookies,
  normalizeBaseUrl,
  normalizeTitle,
  parseByteSize,
  parseFloatSafe,
  parseIntSafe,
  parseMasterHls,
  parseYear,
  resolveApiKey,
  resolveUrl,
  runProbe,
  runTest,
  safeJson,
  safeJsonParse,
  sha256Hex,
  stripHtml,
  titleSimilarity,
  unpackJs,
  utf8ToBase64,
} from "../src/utils.js";
import { createTestContext } from "../src/testing.js";

describe("SDK utils", () => {
  it("converts base64, bytes, and UTF-8 strings including Cyrillic", () => {
    const sample = "Привет, Zenith!";
    const b64 = utf8ToBase64(sample);
    expect(base64ToUtf8(b64)).toBe(sample);
    const bytes = base64ToBytes(b64);
    expect(bytesToBase64(bytes)).toBe(b64);
  });

  it("normalizes base URLs, resolves relative paths, and builds mirror lists", () => {
    expect(normalizeBaseUrl("example.com///")).toBe("https://example.com");
    expect(resolveUrl("https://example.com/", "/img/1.jpg")).toBe("https://example.com/img/1.jpg");
    expect(resolveUrl("https://example.com", "//cdn.example.com/a.m3u8")).toBe("https://cdn.example.com/a.m3u8");
    expect(resolveUrl("https://example.com", "javascript:void(0)")).toBeNull();
    expect(buildMirrorList("https://m2.example.com/", ["https://m1.example.com", "m2.example.com"])).toEqual([
      "https://m2.example.com",
      "https://m1.example.com",
    ]);
  });

  it("falls back across mirrors via fetchWithMirrors", async () => {
    const outcome = await fetchWithMirrors(["https://bad.example.com", "https://good.example.com"], async (m) => {
      if (m.includes("bad")) throw new Error("timeout");
      return "OK";
    });
    expect(outcome).toEqual({ mirror: "https://good.example.com", result: "OK" });
  });

  it("merges Set-Cookie headers cleanly", () => {
    const merged = mergeCookies("a=1; b=2", ["b=3; Path=/; HttpOnly", "c=4; Secure"]);
    expect(merged).toBe("a=1; b=3; c=4");
  });

  it("wraps test() and probeStatus() diagnostics", async () => {
    const okTest = await runTest(async () => ({ ok: true, message: "Alive" }));
    expect(okTest.success).toBe(true);
    expect(okTest.latencyMs).toBeGreaterThanOrEqual(0);

    const errTest = await runTest(async () => {
      throw new Error("boom");
    });
    expect(errTest.success).toBe(false);
    expect("error" in errTest && errTest.error).toBe("boom");

    const probe = await runProbe(async () => ({ ok: true, details: { mirror: "https://a.example.com" } }));
    expect(probe.status).toBe("OK");
    expect(probe.isOperational).toBe(true);
  });

  it("extracts external IDs and normalizes titles", () => {
    const ref = { id: "shikimori:42897", title: "Horimiya", externalIds: { MAL: "42897" } };
    expect(getExternalId(ref, "shikimori")).toBe("42897");
    expect(getExternalId(ref, "mal")).toBe("42897");
    expect(getExternalId(ref, "anilist")).toBeNull();

    expect(cleanText("  a   b\nc ")).toBe("a b c");
    expect(stripHtml("<p>Hello<br/>&amp; World</p>")).toBe("Hello\n& World");
    expect(cleanForSearch("«Steins;Gate: Zero» (TV)")).toBe("Steins Gate Zero TV");
    expect(normalizeTitle("Ёжик в тумане [BD]")).toBe("ежик в тумане");
    expect(titleSimilarity("Frieren: Beyond Journey's End", "Frieren Beyond Journeys End")).toBe(1);
    expect(extractQueryCandidates({ id: "1", title: "Main", alternateTitles: ["Alt", "main"] })).toEqual([
      "Main",
      "Alt",
    ]);
  });

  it("parses numbers, byte sizes, qualities, magnet hashes, and translation types", () => {
    expect(parseIntSafe("42 ep")).toBe(42);
    expect(parseFloatSafe("8,75 / 10")).toBe(8.75);
    expect(parseYear("Released in 2024")).toBe(2024);
    expect(parseByteSize("1,5 ГБ")).toBe(Math.round(1.5 * 1024 ** 3));
    expect(parseByteSize("700 MiB ↓")).toBe(700 * 1024 ** 2);
    expect(detectQuality("[SubsPlease] Show - 01 (1080p).mkv")).toBe("1080p");
    expect(detectQuality("Show 4K WEB-DL")).toBe("2160p");
    expect(extractInfoHashFromMagnet("magnet:?xt=urn:btih:4B98C36671C6BC1B8A5B28D7A31B4021BE07EF02&tr=x")).toBe(
      "4b98c36671c6bc1b8a5b28d7a31b4021be07ef02"
    );
    expect(classifyTranslationType("Русские субтитры")).toBe("SUB");
    expect(classifyTranslationType("Полный дубляж")).toBe("DUB");
    expect(classifyTranslationType("Original Raw")).toBe("ORIGINAL");
    expect(classifyTranslationType("AniLibria")).toBe("VO");
  });

  it("unpacks obfuscated JS and parses master HLS playlists", () => {
    const packed = "eval(function(p,a,c,k,e,d){return p}('0 1=\"2\";',3,3,'var|url|ok'.split('|'),0,{}))";
    expect(unpackJs(packed)).toBe('var url="ok";');

    const m3u8 = [
      "#EXTM3U",
      '#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360,CODECS="avc1.4d401e"',
      "360p/index.m3u8",
      "#EXT-X-STREAM-INF:BANDWIDTH=4000000,RESOLUTION=1920x1080",
      "https://cdn.example.com/1080p.m3u8",
    ].join("\n");

    const variants = parseMasterHls(m3u8, "https://cdn.example.com/master.m3u8");
    expect(variants).toHaveLength(2);
    expect(variants[0]?.quality).toBe("1080p");
    expect(variants[1]?.url).toBe("https://cdn.example.com/360p/index.m3u8");
    expect(variants[1]?.codecs).toBe("avc1.4d401e");
  });

  it("supports shouldRetry, onMirrorSuccess, safeJson, resolveApiKey, and numeric external IDs", async () => {
    const succeeded: string[] = [];
    await expect(
      fetchWithMirrors(
        ["https://m1.example.com", "https://m2.example.com"],
        async () => {
          throw new Error("HTTP 401");
        },
        { shouldRetry: (err) => !String(err).includes("401") }
      )
    ).rejects.toThrow("HTTP 401");

    const ok = await fetchWithMirrors(
      ["https://m1.example.com"],
      async () => 42,
      { onMirrorSuccess: (m) => { succeeded.push(m); } }
    );
    expect(ok.result).toBe(42);
    expect(succeeded).toEqual(["https://m1.example.com"]);

    expect(safeJsonParse<{ a: number }>('{"a":1}')).toEqual({ a: 1 });
    expect(safeJsonParse("not json")).toBeNull();
    expect(await safeJson({ text: async () => '{"ok":true}' })).toEqual({ ok: true });
    expect(await safeJson({ text: async () => "" })).toBeNull();

    const ctxBuiltin = createTestContext();
    expect(await resolveApiKey(ctxBuiltin, { settingKey: "api_key", builtinKey: "built-in" })).toEqual({
      key: "built-in",
      mode: "API_BUILTIN",
      isCustom: false,
    });
    const ctxCustom = createTestContext({ settings: { provider_mode: "API_CUSTOM", api_key: "my-key" } });
    expect(await resolveApiKey(ctxCustom, { settingKey: "api_key", builtinKey: "built-in" })).toEqual({
      key: "my-key",
      mode: "API_CUSTOM",
      isCustom: true,
    });

    expect(getExternalId({ id: "mal:100", title: "X" }, ["anilist", "mal"])).toBe("100");
    expect(getNumericExternalId({ id: "shikimori:anime:52991", title: "X" }, "shikimori")).toBe(52991);
    expect(getNumericExternalId({ id: "12345", title: "X" }, ["mal"], { allowBareId: true })).toBe(12345);
    expect(extractQueryCandidates({ id: "1", title: 'Хоримия: Кусочек (2023) - "Special"' }, { includeCleaned: true })).toEqual([
      'Хоримия: Кусочек (2023) - "Special"',
      "Хоримия Кусочек 2023 Special",
    ]);
  });

  it("builds magnet URIs, decodes Windows-1251, computes SHA-256, and extracts balanced JSON", () => {
    const magnet = buildMagnetUri("4B98C36671C6BC1B8A5B28D7A31B4021BE07EF02", "Frieren 01", [
      "udp://tracker.example.com:6969",
    ]);
    expect(magnet).toContain("magnet:?xt=urn:btih:4b98c36671c6bc1b8a5b28d7a31b4021be07ef02");
    expect(magnet).toContain("dn=Frieren%2001");
    expect(magnet).toContain("tr=udp%3A%2F%2Ftracker.example.com%3A6969");

    // "Привет" in Windows-1251
    const cp1251 = new Uint8Array([0xcf, 0xf0, 0xe8, 0xe2, 0xe5, 0xf2]);
    expect(decodeWindows1251(cp1251)).toBe("Привет");

    expect(sha256Hex("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");

    const payload = 'prefix:[{"title":"Show [ТВ-1]","url":"https://a.example/x"}]trailing';
    const extracted = extractBalancedJson<Array<{ title: string }>>(payload, payload.indexOf("["));
    expect(extracted?.value).toEqual([{ title: "Show [ТВ-1]", url: "https://a.example/x" }]);
  });

  it("formats broker errors with underlying detail instead of misleading HTTP status", async () => {
    const brokerRes = {
      status: 500,
      statusText: "Provider URL host is not declared",
      brokerError: true,
      headers: new Map([["x-zenith-broker-error", "true"]]),
      text: async () => "Provider URL host is not declared: connectmagix.com",
    };
    expect(await formatHttpError(brokerRes, "AniType")).toBe(
      "AniType: Provider URL host is not declared: connectmagix.com"
    );

    const httpRes = {
      status: 403,
      statusText: "Forbidden",
      brokerError: false,
      headers: new Map<string, string>(),
      text: async () => "<html>blocked</html>",
    };
    expect(await formatHttpError(httpRes, "HDRezka")).toBe("HDRezka: HTTP 403 (Forbidden)");
  });

  it("caches values and deduplicates concurrent in-flight loads in createTtlCache", async () => {
    const cache = createTtlCache<string>({ ttlMs: 1000, maxSize: 2 });
    let calls = 0;
    const loader = async () => {
      calls++;
      await new Promise((r) => setTimeout(r, 10));
      return `value-${calls}`;
    };

    const [a, b] = await Promise.all([cache.getOrLoad("k1", loader), cache.getOrLoad("k1", loader)]);
    expect(a).toBe("value-1");
    expect(b).toBe("value-1");
    expect(calls).toBe(1);

    expect(await cache.getOrLoad("k1", loader)).toBe("value-1");
    expect(calls).toBe(1);

    await cache.getOrLoad("k2", async () => "v2");
    await cache.getOrLoad("k3", async () => "v3");
    expect(await cache.getOrLoad("k1", async () => "reloaded")).toBe("reloaded");

    cache.clear();
    expect(await cache.getOrLoad("k2", async () => "fresh")).toBe("fresh");
  });
});
