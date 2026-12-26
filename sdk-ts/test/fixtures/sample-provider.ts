import { defineProvider } from "../../src/provider.js";
import { defineBookmarkImporter } from "../../src/bookmark-importer.js";
import { loadHtml } from "../../src/dom.js";
import "../../src/dispatcher.js";

defineBookmarkImporter({
  supportedExtensions: [".csv"],
  async preview(source) {
    const rows = await source.readHeaderAndSample(3);
    return { format: "csv", rows, totalDetectedCount: rows.length };
  },
  async *readBookmarks(source, ctx) {
    for await (const row of source.readCsvRows()) {
      yield ctx.bookmark({
        title: row.title ?? "",
        watchedEpisodes: Number(row.progress ?? 0),
        targetStatus: "WATCHING",
      });
    }
  },
});

export default defineProvider({
  async test() {
    return { success: true, message: "QuickJS Pilot Provider is operational", latencyMs: 5 };
  },

  async probeStatus() {
    return { status: "OK", details: { mirror: "api.example.com" }, latencyMs: 12 };
  },

  async executeAction(actionId) {
    return `executed:${actionId}`;
  },

  async onOAuthCallback(params) {
    return `oauth:${params.code ?? ""}`;
  },

  async getSearch(query, _page, _pageSize, context) {
    const res = await context.fetch(`https://api.example.com/search?q=${encodeURIComponent(query)}`);
    const html = await res.text();
    const $ = loadHtml(html);
    const items = $(".item").map((_, el) => ({
      mediaRef: {
        id: $(el).attr("data-id") ?? "",
        title: $(el).find(".title").text().trim(),
      },
      title: $(el).find(".title").text().trim(),
      score: 9.14,
      year: 2023,
      totalEpisodes: 28,
    })).get();

    return { items, hasNextPage: false };
  },

  async getFilters() {
    return [
      {
        name: "Catalog",
        filters: [
          { type: "select", id: "status", name: "Status", options: ["all", "ongoing"], defaultIndex: 0 },
          { type: "multi_select", id: "genres", name: "Genres", options: ["Action", "Drama"] },
          { type: "tri_state", id: "dub", name: "Dub", defaultValue: 0 },
          { type: "text", id: "studio", name: "Studio", defaultValue: "" },
          { type: "sort", id: "order", name: "Sort", options: ["score", "year"], defaultIndex: 0, defaultAscending: false },
        ],
      },
    ];
  },

  async getContentPolicy() {
    return {
      supportsAgeRating: true,
      ratingTiers: [{ id: "pg_13", label: "PG-13", allowsAdultToggle: false }],
      supportsAdultToggle: false,
    };
  },

  async getDetails(mediaRef) {
    return {
      mediaRef,
      title: mediaRef.title ?? "Sample",
      genres: ["Action"],
      studios: ["Madhouse"],
    };
  },

  async getHomeSections() {
    return [{ title: "Trending", items: [{ mediaRef: { id: "1" }, title: "Frieren" }] }];
  },

  async getRelated(mediaRef) {
    return [{ mediaRef, title: "Related" }];
  },

  async getCharacter(id) {
    return { id, name: "Frieren", russian: "Фрирен", animes: [], seiyuu: [] };
  },

  async getPerson(id) {
    return { id, name: "Atsumi Tanezaki", voiceRoles: [], works: [] };
  },

  async getManga(id) {
    return { id, name: "Sousou no Frieren", relatedAnime: [] };
  },

  async getSources() {
    return [
      {
        name: "Sample",
        translationName: "Sample",
        translationType: "SUB",
        episodes: [{ number: 1, url: "https://stream.example.com/1.m3u8" }],
      },
    ];
  },

  async resolveEpisode(episode) {
    return [
      {
        url: episode.url || "https://stream.example.com/master.m3u8",
        quality: "1080p",
        isHls: true,
        session: {
          wsUrl: "wss://ws.example.com/session",
          wsHeartbeatMs: 5000,
          wsHeaderUpdates: [{ jsonPath: "token", headerName: "Authorization", headerPrefix: "Bearer " }],
          useLocalProxy: true,
        },
      },
    ];
  },

  async searchTorrents(mediaRef) {
    return [
      {
        title: `${mediaRef.title} [1080p Web-DL]`,
        magnetUri: "magnet:?xt=urn:btih:0123456789abcdef0123456789abcdef01234567",
        seeders: 120,
        leechers: 8,
      },
    ];
  },

  async searchSubtitles() {
    return [{ fileId: "sub-1", language: "ru", releaseName: "Sample.E01" }];
  },

  async getSubtitleDownloadLink(fileId) {
    return `https://subs.example.com/${fileId}.ass`;
  },

  async getSkipTimes() {
    return [{ startTime: 90, endTime: 180, skipType: "op" }];
  },

  async getPoster() {
    return "https://img.example.com/poster.jpg";
  },

  async canExtractStream() {
    return true;
  },

  async extractStream(_name, url) {
    return [{ url, quality: "720p", isHls: true }];
  },

  async resolveTranslations(rawNames) {
    const out: Record<string, { studios: Array<{ id: string; displayName: string; type: "DUB" }> }> = {};
    for (const n of rawNames) out[n] = { studios: [{ id: "studio", displayName: n, type: "DUB" }] };
    return out;
  },

  async onEpisodeWatched() {},
  async syncStatus() {},

  async getUserMediaStatus() {
    return { status: "WATCHING", progress: 5, score: 9, rewatches: 0 };
  },

  async updateUserMediaEntry() {},

  async pullUserLibrary() {
    return {
      items: [
        {
          mediaRef: { id: "1", title: "Frieren" },
          title: "Frieren",
          entry: { status: "WATCHING", progress: 5, score: 9 },
        },
      ],
      hasNextPage: false,
    };
  },
});
