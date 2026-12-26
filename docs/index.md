---
layout: home

hero:
  name: "Zenith Provider SDK"
  text: "Portable TypeScript Plugins for Zenith Media Player"
  tagline: "Build cross-platform catalog scrapers, video resolvers, torrent searchers, and subtitle plugins running inside Zenith's isolated QuickJS engine."
  actions:
    - theme: brand
      text: Build a Provider
      link: /guides/getting-started
    - theme: alt
      text: API Reference
      link: /api/
    - theme: alt
      text: Provider Template
      link: https://github.com/Zenith-Anime/sdk/tree/main/template

features:
  - title: Pure TypeScript & Zero Native Tooling
    details: No Java, Gradle, or Android SDK needed. Build plugins with TypeScript, Node.js, and esbuild into a single ES2020 IIFE bundle.
  - title: In-Process QuickJS Isolation
    details: Providers execute in a dedicated QuickJS runtime with a 64 MiB memory ceiling, thread confinement, and execution deadlines.
  - title: Host Broker Gateway
    details: Outbound HTTP requests, cookies, storage, and preferences go through Zenith's Ktor broker with manifest host allowlists and redirect checks.
  - title: In-Bundle Cheerio & Utilities
    details: Query HTML via @zenith-anime/sdk/dom (Cheerio Slim) and reuse zero-dependency helpers in @zenith-anime/sdk/utils.
  - title: Offline TestKit & Dev CLI
    details: Test against fixtures with @zenith-anime/sdk/testing and invoke live operations in the terminal with zenith-sdk run.
  - title: Universal .zpk Package Envelope
    details: Pack into zip-based .zpk archives that install and run identically on Android, Linux, macOS, and Windows.
---

## Quick Example

`defineProvider` automatically registers the QuickJS IPC dispatcher. No manual side-effect import is required:

```ts
import { defineProvider } from "@zenith-anime/sdk/provider";
import { loadHtml } from "@zenith-anime/sdk/dom";
import { parseFloatSafe, resolveUrl } from "@zenith-anime/sdk/utils";

export default defineProvider({
  async getSearch(query, page, _pageSize, context) {
    const mirror = await context.getMirror("https://api.example.com");
    const res = await context.fetch(`${mirror}/search`, {
      params: { q: query, page },
    });
    const $ = loadHtml(await res.text());

    const items = $(".anime-card")
      .map((_, el) => {
        const $el = $(el);
        const title = $el.find(".title").text().trim();
        return {
          mediaRef: { id: $el.attr("data-id") || "", title },
          title,
          posterUrl: resolveUrl(mirror, $el.find("img").attr("src")),
          score: parseFloatSafe($el.attr("data-score")),
        };
      })
      .get();

    return { items, hasNextPage: false };
  },

  async resolveEpisode(episode) {
    return [
      {
        url: episode.url,
        quality: "1080p",
        isHls: episode.url.includes(".m3u8"),
      },
    ];
  },
});
```

Start with the [Getting Started Guide](/guides/getting-started) or explore [SDK Utilities](/guides/utilities) and [CLI & Live Debugging](/guides/cli-and-tooling).
