# Getting Started

Zenith plugins (called **providers**) integrate media catalogs, video stream sources, BitTorrent releases, subtitles, skip timecodes, and watchlist trackers into Zenith.

Providers are written in TypeScript, bundled into a single ES2020 IIFE JavaScript file, and executed inside Zenith's sandboxed **QuickJS** runtime. No Java, Gradle, NDK, or Android SDK is required.

## Prerequisites

- **Node.js** 20 or higher (22 LTS recommended)
- **npm** 10+ or **pnpm** 9+

## Create a Provider

### Option 1: Scaffold with `zenith-sdk init`

```bash
npx zenith-sdk init my-provider --id my_provider --name "My Provider" --capabilities CATALOG,MEDIA_SOURCE
cd my-provider
npm install
```

### Option 2: Copy `template/`

```bash
git clone https://github.com/Zenith-Anime/sdk.git
cp -r sdk/template my-provider
cd my-provider
npm install
```

## Project Layout

```
├── manifest.json       # Metadata, capabilities, host allowlist, i18n
├── settings.json       # Declarative UI settings rendered in Material 3
├── icon.png            # Store icon (.svg recommended; .png/.webp supported)
├── locales/            # Optional per-language bundles merged into manifest.i18n
├── package.json        # Scripts for typecheck, test, build, run, package, verify
├── tsconfig.json       # Strict TypeScript config
├── src/
│   └── index.ts        # Provider implementation
└── test/
    ├── fixtures/       # Saved HTML/JSON fixtures for offline tests
    └── provider.test.ts
```

## Minimal Provider Example

`defineProvider` automatically registers `globalThis.__zenith_dispatch`:

```ts
import { defineProvider } from "@zenith-anime/sdk/provider";
import { loadHtml } from "@zenith-anime/sdk/dom";
import { parseFloatSafe, parseIntSafe, resolveUrl, runTest } from "@zenith-anime/sdk/utils";

export default defineProvider({
  async test(context) {
    return runTest(async () => {
      const mirror = await context.getMirror("https://api.example.com");
      const res = await context.fetch(mirror);
      return { ok: res.ok, message: res.ok ? `Reachable: ${mirror}` : `HTTP ${res.status}` };
    });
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
        const title = $el.find(".title").text().trim();
        return {
          mediaRef: { id: $el.attr("data-id") || "", title },
          title,
          posterUrl: resolveUrl(mirror, $el.find("img.poster").attr("src")),
          score: parseFloatSafe($el.attr("data-score")),
          year: parseIntSafe($el.attr("data-year")),
          totalEpisodes: parseIntSafe($el.attr("data-episodes")),
        };
      })
      .get();

    return {
      items,
      hasNextPage: $(".pagination .next").length > 0,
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
      score: parseFloatSafe($(".score").text()),
      year: parseIntSafe($(".year").text()),
      episodesCount: parseIntSafe($(".episodes").text()),
      genres: $(".genre-tag").map((_, el) => $(el).text().trim()).get(),
      status: "FINISHED",
    };
  },

  async getSources(mediaRef) {
    return [
      {
        name: "Original Sub",
        translationName: "Original Sub",
        translationType: "SUB",
        episodes: [
          { number: 1, url: `https://api.example.com/episode/${encodeURIComponent(mediaRef.id)}/1` },
        ],
      },
    ];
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

## Develop, Test, and Package

```bash
# Type check
npm run typecheck

# Run offline Vitest suite
npm test

# Run a live operation from the terminal (enforces manifest.hosts)
npx zenith-sdk run search --query "Frieren"

# Build unminified bundle with inline sourcemap for debugging
npx zenith-sdk build --dev

# Build production bundle and pack .zpk archive
npm run package

# Validate archive envelope limits and canonical settings.json
npm run verify
```

## Install into Zenith

1. Open Zenith on Desktop or Android.
2. Go to **Settings -> Providers**.
3. Choose **Install from File** and select `dist/<id>.zpk`.

## Next Steps

- [Manifest & Packaging](/guides/manifest-and-package)
- [Provider Capabilities](/guides/capabilities)
- [SDK Utilities](/guides/utilities)
- [CLI & Live Debugging](/guides/cli-and-tooling)
