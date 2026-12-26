import { describe, it, expect, beforeEach } from "vitest";
import { defineProvider } from "../src/provider.js";
import { handleZenithDispatch } from "../src/dispatcher.js";
import { CatalogSearchResult, MediaRef, ProviderVideoSource } from "../src/models.js";
import { FetchHeaders } from "../src/broker.js";

describe("defineProvider & dispatcher", () => {
  beforeEach(() => {
    globalThis.__zenith_provider = undefined;
    globalThis.__zenith_host_fetch = undefined;
  });

  it("registers provider on globalThis and returns export object", () => {
    const exported = defineProvider({
      async test() {
        return { success: true, message: "Custom test" };
      },
    });

    expect(exported.type).toBe("provider");
    expect(globalThis.__zenith_provider).toBe(exported.definition);
  });

  it("dispatches CatalogSearch operation to provider implementation", async () => {
    defineProvider({
      async getSearch(query, page, pageSize, context) {
        expect(query).toBe("Attack on Titan");
        expect(page).toBe(1);
        expect(pageSize).toBe(20);
        expect(context.providerId).toBe("test-catalog");

        return {
          items: [
            {
              mediaRef: { id: "aot-1", title: "Attack on Titan" },
              title: "Attack on Titan",
              originalTitle: "Shingeki no Kyojin",
              year: 2013,
              score: 8.9,
            },
          ],
          hasNextPage: true,
        };
      },
    });

    const request = JSON.stringify({
      kind: "CatalogSearch",
      providerId: "test-catalog",
      query: "Attack on Titan",
      page: 1,
      pageSize: 20,
    });

    const rawResponse = await handleZenithDispatch(request);
    const response = JSON.parse(rawResponse);

    expect(response.kind).toBe("Success");
    expect(response.kind).toBe("Success");
    expect(response.value.kind).toBe("CatalogSearch");
    expect(response.value.kind).toBe("CatalogSearch");
    expect(response.value.result.hasNextPage).toBe(true);
    expect(response.value.result.items).toHaveLength(1);
    expect(response.value.result.items[0].mediaRef.id).toBe("aot-1");
  });

  it("dispatches MediaSources and handles streams", async () => {
    const mediaRef: MediaRef = { id: "media-42", title: "Sample Anime" };

    defineProvider({
      async getSources(ref) {
        expect(ref.id).toBe("media-42");
        return [
          {
            name: "HLS 1080p",
            translationName: "Subtitles",
            translationType: "SUB",
            episodes: [
              {
                number: 1,
                url: "https://stream.example.com/ep1.m3u8",
                quality: { "1080p": "https://stream.example.com/ep1.m3u8" },
              },
            ],
          },
        ];
      },
    });

    const request = JSON.stringify({
      kind: "MediaSources",
      mediaRef,
    });

    const rawResponse = await handleZenithDispatch(request);
    const response = JSON.parse(rawResponse);

    expect(response.kind).toBe("Success");
    expect(response.value.kind).toBe("VideoSources");
    expect(response.value.result).toHaveLength(1);
    expect(response.value.result[0].name).toBe("HLS 1080p");
    expect(response.value.result[0].episodes[0].number).toBe(1);
  });

  it("dispatches TorrentSearch with searchTorrents capability", async () => {
    defineProvider({
      async searchTorrents(mediaRef) {
        return [
          {
            title: `${mediaRef.title} [1080p]`,
            magnetUri: "magnet:?xt=urn:btih:abcdef123456",
            seeders: 50,
            leechers: 5,
          },
        ];
      },
    });

    const request = JSON.stringify({
      kind: "TorrentSearch",
      mediaRef: { id: "101", title: "Frieren" },
    });

    const raw = await handleZenithDispatch(request);
    const res = JSON.parse(raw);

    expect(res.kind).toBe("Success");
    expect(res.value.kind).toBe("TorrentSources");
    expect(res.value.result[0].seeders).toBe(50);
  });

  it("dispatches SubtitleSearch and SubtitleDownloadLink", async () => {
    defineProvider({
      async searchSubtitles(query, languages) {
        expect(query).toBe("Steins;Gate");
        expect(languages).toBe("ru,en");
        return [
          {
            fileId: "sub-999",
            language: "ru",
            releaseName: "Subs-Team",
            directUrl: "https://sub.example.com/999.srt",
          },
        ];
      },
      async getSubtitleDownloadLink(fileId) {
        expect(fileId).toBe("sub-999");
        return "https://sub.example.com/download/999";
      },
    });

    const searchReq = JSON.stringify({
      kind: "SubtitleSearch",
      query: "Steins;Gate",
      languages: "ru,en",
    });
    const searchRes = JSON.parse(await handleZenithDispatch(searchReq));
    expect(searchRes.value.kind).toBe("Subtitles");
    expect(searchRes.value.result[0].fileId).toBe("sub-999");

    const dlReq = JSON.stringify({
      kind: "SubtitleDownloadLink",
      fileId: "sub-999",
    });
    const dlRes = JSON.parse(await handleZenithDispatch(dlReq));
    expect(dlRes.value.kind).toBe("DownloadLink");
    expect(dlRes.value.url).toBe("https://sub.example.com/download/999");
  });

  it("dispatches SkipTimes with full metadata", async () => {
    defineProvider({
      async getSkipTimes(mediaRef, episodeNumber, episodeLength, translationName) {
        expect(episodeNumber).toBe(1);
        expect(episodeLength).toBe(1420);
        expect(translationName).toBe("AniLibria");
        return [
          {
            startTime: 90,
            endTime: 180,
            skipType: "op",
          },
        ];
      },
    });

    const req = JSON.stringify({
      kind: "SkipTimes",
      mediaRef: { id: "1", title: "Show" },
      episodeNumber: 1,
      episodeLength: 1420,
      translationName: "AniLibria",
    });

    const res = JSON.parse(await handleZenithDispatch(req));
    expect(res.value.kind).toBe("SkipTimes");
    expect(res.value.result[0].skipType).toBe("op");
    expect(res.value.result[0].startTime).toBe(90);
  });

  it("dispatches StreamCanExtract and StreamExtract", async () => {
    defineProvider({
      async canExtractStream(name, url) {
        return name === "kodik" && url.includes("kodik");
      },
      async extractStream(name, url) {
        return [{ url: "https://stream.example.com/direct.mp4", quality: "1080p", isHls: false }];
      },
    });

    const canReq = JSON.stringify({
      kind: "StreamCanExtract",
      extractorName: "kodik",
      url: "https://kodik.info/video/1",
    });
    const canRes = JSON.parse(await handleZenithDispatch(canReq));
    expect(canRes.value.kind).toBe("BooleanResult");
    expect(canRes.value.value).toBe(true);

    const extReq = JSON.stringify({
      kind: "StreamExtract",
      extractorName: "kodik",
      url: "https://kodik.info/video/1",
    });
    const extRes = JSON.parse(await handleZenithDispatch(extReq));
    expect(extRes.value.kind).toBe("MediaStreams");
    expect(extRes.value.result[0].url).toContain("direct.mp4");
  });

  it("dispatches Tracker onEpisodeWatched and syncStatus", async () => {
    let watchedCalled = false;
    let syncCalled = false;

    defineProvider({
      async onEpisodeWatched(ref, ep) {
        expect(ep).toBe(5);
        watchedCalled = true;
      },
      async syncStatus(ref, status) {
        expect(status).toBe("COMPLETED");
        syncCalled = true;
      },
    });

    const watchReq = JSON.stringify({
      kind: "EpisodeWatched",
      mediaRef: { id: "10" },
      episode: 5,
    });
    const watchRes = JSON.parse(await handleZenithDispatch(watchReq));
    expect(watchRes.value.kind).toBe("UnitResult");
    expect(watchedCalled).toBe(true);

    const syncReq = JSON.stringify({
      kind: "SyncStatus",
      mediaRef: { id: "10" },
      status: "COMPLETED",
    });
    const syncRes = JSON.parse(await handleZenithDispatch(syncReq));
    expect(syncRes.value.kind).toBe("UnitResult");
    expect(syncCalled).toBe(true);
  });

  it("parses CSV with quoted commas in BookmarkImporter", async () => {
    const lines = [
      'title,episodes,status',
      '"Steins;Gate, The Movie",1,COMPLETED',
      '"Cowboy Bebop",26,WATCHING',
    ];

    const req = JSON.stringify({
      kind: "ImportPreview",
      sampleLines: lines,
    });

    // Provide default importer
    globalThis.__zenith_bookmark_importer = {
      async preview(source) {
        const rows = await source.readHeaderAndSample(10);
        return { format: "csv", rows, totalDetectedCount: rows.length };
      },
      async *readBookmarks(source, context) {
        for await (const row of source.readCsvRows()) {
          yield context.bookmark({
            title: row.title,
            targetStatus: row.status as any,
            watchedEpisodes: Number(row.episodes),
          });
        }
      },
    };

    const previewRes = JSON.parse(await handleZenithDispatch(req));
    expect(previewRes.value.result.totalDetectedCount).toBe(3);

    const batchReq = JSON.stringify({
      kind: "ImportBackup",
      lines,
    });
    const batchRes = JSON.parse(await handleZenithDispatch(batchReq));
    expect(batchRes.value.result.entries).toHaveLength(2);
    expect(batchRes.value.result.entries[0].title).toBe("Steins;Gate, The Movie");
    expect(batchRes.value.result.entries[0].watchedEpisodes).toBe(1);
    expect(batchRes.value.result.entries[1].title).toBe("Cowboy Bebop");
  });

  it("handles FetchHeaders with case-insensitivity and array values", () => {
    const headers = new FetchHeaders({
      "Content-Type": ["text/html", "charset=utf-8"],
      "X-Custom-Token": "secret123",
    });

    expect(headers.get("content-type")).toBe("text/html, charset=utf-8");
    expect(headers.get("Content-Type")).toBe("text/html, charset=utf-8");
    expect(headers.get("x-custom-token")).toBe("secret123");
    expect(headers.has("x-custom-token")).toBe(true);
    expect(headers.has("non-existent")).toBe(false);
  });

  it("catches runtime errors and serializes as typed ProviderWorkerResult.Failed", async () => {
    defineProvider({
      async getSearch() {
        throw new Error("Simulated upstream network timeout");
      },
    });

    const request = JSON.stringify({
      kind: "CatalogSearch",
      query: "Fails",
      page: 1,
      pageSize: 10,
    });

    const rawResponse = await handleZenithDispatch(request);
    const response = JSON.parse(rawResponse);

    expect(response.kind).toBe("Failed");
    expect(response.kind).toBe("Failed");
    expect(response.code).toBe("PROVIDER_FAILURE");
    expect(response.message).toContain("Simulated upstream network timeout");
  });

  it("supports context.locale and context.t() with parameter interpolation", async () => {
    defineProvider({
      async test(context) {
        expect(context.locale).toBe("en");
        const greeting = context.t("welcome", "Hello {name}!", { name: "Zenith" });
        expect(greeting).toBe("Hello Zenith!");
        return { success: true, message: greeting };
      },
    });

    const request = JSON.stringify({
      kind: "Test",
    });

    const rawResponse = await handleZenithDispatch(request);
    const response = JSON.parse(rawResponse);
    expect(response.kind).toBe("Success");
    expect(response.value.result.message).toBe("Hello Zenith!");
  });

  it("supports context.storage and context.cache operations", async () => {
    defineProvider({
      async test(context) {
        await context.storage.set("token", "secret_token_123");
        const token = await context.storage.get("token");
        expect(token).toBe("secret_token_123");

        await context.cache.set("item_1", "cached_value", 10_000);
        const cached = await context.cache.get("item_1");
        expect(cached).toBe("cached_value");

        return { success: true };
      },
    });

    const request = JSON.stringify({ kind: "Test" });
    const rawResponse = await handleZenithDispatch(request);
    const response = JSON.parse(rawResponse);
    expect(response.kind).toBe("Success");
  });

  it("dispatches CatalogFilters and passes filters to CatalogSearch", async () => {
    defineProvider({
      async getFilters() {
        return [
          {
            name: "Genre",
            filters: [
              { type: "select", id: "genre", name: "Genre", options: ["Action", "Comedy"] },
            ],
          },
        ];
      },
      async getSearch(query, page, pageSize, context, filters) {
        expect(filters).toEqual({ genre: "Action" });
        return { items: [], hasNextPage: false };
      },
    });

    const filtersReq = JSON.stringify({ kind: "CatalogFilters" });
    const filtersRes = JSON.parse(await handleZenithDispatch(filtersReq));
    expect(filtersRes.kind).toBe("Success");
    expect(filtersRes.value.kind).toBe("CatalogFilterList");
    expect(filtersRes.value.groups[0].name).toBe("Genre");

    const searchReq = JSON.stringify({
      kind: "CatalogSearch",
      query: "Anime",
      page: 1,
      pageSize: 20,
      filters: { genre: "Action" },
    });
    const searchRes = JSON.parse(await handleZenithDispatch(searchReq));
    expect(searchRes.kind).toBe("Success");
  });

  it("dispatches CatalogContentPolicy and preserves filter availability fields", async () => {
    defineProvider({
      async getFilters() {
        return [
          {
            name: "Жанр",
            isAvailable: false,
            unavailableReason: "Недоступно в режиме скрапинга",
            filters: [
              {
                type: "select",
                id: "genre",
                name: "Жанр",
                options: ["action"],
                optionLabels: { action: "Экшен" },
                isAvailable: false,
                unavailableReason: "Недоступно в режиме скрапинга",
              },
            ],
          },
        ];
      },
      async getContentPolicy() {
        return {
          supportsAgeRating: true,
          ratingTiers: [
            { id: "g", label: "G (0+)" },
            { id: "r_plus", label: "R+ (18+)", allowsAdultToggle: true },
          ],
          supportsAdultToggle: true,
        };
      },
    });

    const filtersRes = JSON.parse(await handleZenithDispatch(JSON.stringify({ kind: "CatalogFilters" })));
    expect(filtersRes.kind).toBe("Success");
    expect(filtersRes.value.groups[0].isAvailable).toBe(false);
    expect(filtersRes.value.groups[0].filters[0].optionLabels).toEqual({ action: "Экшен" });

    const policyRes = JSON.parse(await handleZenithDispatch(JSON.stringify({ kind: "CatalogContentPolicy" })));
    expect(policyRes.kind).toBe("Success");
    expect(policyRes.value.kind).toBe("CatalogContentPolicy");
    expect(policyRes.value.supportsAgeRating).toBe(true);
    expect(policyRes.value.supportsAdultToggle).toBe(true);
    expect(policyRes.value.ratingTiers[1].allowsAdultToggle).toBe(true);
  });

  it("dispatches Initialize and Dispose lifecycle hooks", async () => {
    const events: string[] = [];
    defineProvider({
      async initialize(manifest) {
        events.push(`init:${manifest.id}`);
      },
      async dispose() {
        events.push("dispose");
      },
    });

    const initRes = JSON.parse(
      await handleZenithDispatch(JSON.stringify({ kind: "Initialize", manifest: { id: "demo-plugin" } })),
    );
    expect(initRes.kind).toBe("Success");
    expect(initRes.value.kind).toBe("UnitResult");

    const disposeRes = JSON.parse(await handleZenithDispatch(JSON.stringify({ kind: "Dispose" })));
    expect(disposeRes.kind).toBe("Success");
    expect(disposeRes.value.kind).toBe("UnitResult");
    expect(events).toEqual(["init:demo-plugin", "dispose"]);
  });

  it("forwards bodyBase64 and exposes unmerged setCookies via getSetCookie()", async () => {
    let capturedRequest: Record<string, any> | null = null;
    globalThis.__zenith_host_fetch = async (requestJson: string) => {
      capturedRequest = JSON.parse(requestJson);
      return JSON.stringify({
        statusCode: 200,
        headers: { "content-type": "application/json" },
        setCookies: ["sid=alpha; Path=/", "cf=beta; HttpOnly"],
        body: "{}",
      });
    };

    const headers = new FetchHeaders({ "content-type": "application/json" }, ["sid=alpha; Path=/", "cf=beta; HttpOnly"]);
    expect(headers.getSetCookie()).toEqual(["sid=alpha; Path=/", "cf=beta; HttpOnly"]);

    defineProvider({
      async executeAction(_actionId, context) {
        const res = await context.fetch("https://api.example.com/upload", {
          method: "POST",
          bodyBase64: "AQIDBA==",
        });
        return res.headers.getSetCookie().join("|");
      },
    });

    const res = JSON.parse(await handleZenithDispatch(JSON.stringify({ kind: "ExecuteAction", actionId: "up" })));
    expect(res.kind).toBe("Success");
    expect(capturedRequest?.bodyBase64).toBe("AQIDBA==");
    expect(res.value.result).toBe("sid=alpha; Path=/|cf=beta; HttpOnly");
  });

  it("passes and returns string slug IDs for catalog entities", async () => {
    defineProvider({
      async getCharacter(id) {
        return { id, name: "Frieren", animes: [{ id: "anime-slug", name: "Sousou no Frieren" }], seiyuu: [] };
      },
      async getPerson(id) {
        return { id, name: "Atsumi Tanezaki", voiceRoles: [], works: [] };
      },
      async getManga(id) {
        return { id, name: "Sousou no Frieren", relatedAnime: [] };
      },
    });

    const charRes = JSON.parse(await handleZenithDispatch(JSON.stringify({ kind: "CatalogCharacter", id: "frieren-slug" })));
    expect(charRes.kind).toBe("Success");
    expect(charRes.value.result.id).toBe("frieren-slug");
    expect(charRes.value.result.animes[0].id).toBe("anime-slug");

    const personRes = JSON.parse(await handleZenithDispatch(JSON.stringify({ kind: "CatalogPerson", id: "tanezaki-slug" })));
    expect(personRes.kind).toBe("Success");
    expect(personRes.value.result.id).toBe("tanezaki-slug");

    const mangaRes = JSON.parse(await handleZenithDispatch(JSON.stringify({ kind: "CatalogManga", id: "frieren-manga-slug" })));
    expect(mangaRes.kind).toBe("Success");
    expect(mangaRes.value.result.id).toBe("frieren-manga-slug");
  });

  it("dispatches OAuthCallback to provider.onOAuthCallback", async () => {
    defineProvider({
      async onOAuthCallback(params) {
        return `token_for_${params.code ?? ""}_${params.state ?? ""}`;
      },
    });

    const res = JSON.parse(
      await handleZenithDispatch(
        JSON.stringify({ kind: "OAuthCallback", params: { code: "abc", state: "xyz" } }),
      ),
    );
    expect(res.kind).toBe("Success");
    expect(res.value.kind).toBe("ActionResult");
    expect(res.value.result).toBe("token_for_abc_xyz");
  });

  it("forwards fallback argument to __zenith_host_t in context.t()", async () => {
    let capturedArgs: unknown[] = [];
    (globalThis as any).__zenith_host_t = (key: string, fallback?: string) => {
      capturedArgs = [key, fallback];
      return fallback ?? key;
    };

    defineProvider({
      async executeAction(_actionId, context) {
        return context.t("missing.key", "Hello {name}", { name: "Zenith" });
      },
    });

    const res = JSON.parse(
      await handleZenithDispatch(JSON.stringify({ kind: "ExecuteAction", actionId: "greet" })),
    );
    expect(res.kind).toBe("Success");
    expect(capturedArgs).toEqual(["missing.key", "Hello {name}"]);
    expect(res.value.result).toBe("Hello Zenith");
    delete (globalThis as any).__zenith_host_t;
  });
});
