import { defineProvider } from "@zenith-anime/sdk/provider";
import { loadHtml } from "@zenith-anime/sdk/dom";
import { parseFloatSafe, parseIntSafe, resolveUrl, runTest } from "@zenith-anime/sdk/utils";

export default defineProvider({
  async test(context) {
    return runTest(async () => {
      const mirror = await context.getMirror("https://api.example.com");
      return { ok: true, message: `Template Provider is operational (${mirror})` };
    });
  },

  async probeStatus(context) {
    const mirror = await context.getMirror("https://api.example.com");
    return {
      status: "OK",
      isOperational: true,
      details: { mirror },
      latencyMs: 15,
    };
  },

  async executeAction(actionId, context) {
    if (actionId === "ping") {
      const mirror = await context.getMirror("https://api.example.com");
      return `Successfully reached mirror: ${mirror}`;
    }
    throw new Error(`Unsupported action: ${actionId}`);
  },

  async getSearch(query, page, _pageSize, context) {
    const mirror = await context.getMirror("https://api.example.com");
    const response = await context.fetch(`${mirror}/search`, {
      params: { q: query, page },
    });
    const $ = loadHtml(await response.text());

    const items = $(".anime-card")
      .map((_, el) => {
        const $el = $(el);
        const id = $el.attr("data-id") || "";
        const title = $el.find(".title").text().trim();
        const posterUrl = resolveUrl(mirror, $el.find("img.poster").attr("src"));

        return {
          mediaRef: { id, title },
          title,
          posterUrl,
          score: parseFloatSafe($el.attr("data-score")),
          year: parseIntSafe($el.attr("data-year")),
          totalEpisodes: parseIntSafe($el.attr("data-episodes")),
        };
      })
      .get();

    return {
      items,
      hasNextPage: false,
    };
  },

  async getDetails(mediaRef, context) {
    const mirror = await context.getMirror("https://api.example.com");
    const response = await context.fetch(`${mirror}/anime/${encodeURIComponent(mediaRef.id)}`);
    const $ = loadHtml(await response.text());

    return {
      mediaRef,
      title: $(".title").text().trim() || mediaRef.title || "Unknown Title",
      description: $(".description").text().trim(),
      posterUrl: resolveUrl(mirror, $("img.poster").attr("src")),
      score: 9.14,
      year: 2023,
      episodesCount: 28,
      status: "FINISHED",
    };
  },

  async getSources(mediaRef) {
    return [
      {
        name: "Original Dub",
        episodes: [
          {
            number: 1,
            url: `https://api.example.com/episode/${encodeURIComponent(mediaRef.id)}/1`,
          },
        ],
      },
    ];
  },

  async resolveEpisode(episode) {
    return [
      {
        url: episode.url || "https://stream.example.com/master.m3u8",
        quality: "1080p",
        isHls: true,
      },
    ];
  },
});
