# Provider Capabilities

Zenith uses a modular capability model. Declare only the capabilities you implement in `manifest.json`, and define the corresponding optional methods inside `defineProvider({ ... })`.

## Capabilities Overview

| Capability | Methods | Purpose |
|---|---|---|
| (all providers) | `initialize`, `dispose`, `test`, `probeStatus`, `executeAction`, `onOAuthCallback` | Lifecycle, diagnostics, custom actions, OAuth2 callback |
| `"CATALOG"` | `getSearch`, `getFilters`, `getContentPolicy`, `getDetails`, `getHomeSections`, `getRelated` | Search, dynamic filters, rating policy, details, carousels |
| `"CATALOG_ENTITIES"` | `getCharacter`, `getPerson`, `getManga` | Character, staff/seiyuu, and manga entity pages |
| `"MEDIA_SOURCE"` | `getSources`, `resolveEpisode` | Translation groups and direct HLS/MP4 streams |
| `"STREAM_EXTRACTOR"` | `canExtractStream`, `extractStream` | Third-party embed URL resolution |
| `"TORRENT_SOURCE"` | `searchTorrents` | BitTorrent releases (`magnet:` or `torrentBase64`) |
| `"SUBTITLES"` | `searchSubtitles`, `getSubtitleDownloadLink` | External subtitle files and inline payloads |
| `"SKIP_TIMINGS"` | `getSkipTimes` | Opening/ending skip intervals |
| `"POSTER_SOURCE"` | `getPoster` | High-resolution poster URL lookup |
| `"TRACKER"` | `onEpisodeWatched`, `syncStatus`, `getUserMediaStatus`, `updateUserMediaEntry`, `pullUserLibrary` | Two-way watchlist and progress sync |
| `"IMPORT"` | `defineBookmarkImporter` (`preview`, `readBookmarks`) | Streaming CSV/JSON/XML watchlist import |
| `"BALANCER"` | `resolveTranslations` | Translation normalization and studio logos |

## Lifecycle & OAuth

```ts
async initialize(manifest, context) {
  context.logger.info(`Loaded ${manifest.id} v${manifest.version}`);
},
async dispose() {},
async executeAction(actionId, context) {
  if (actionId === "clear_cache") {
    await context.cache.clear();
    return "Cache cleared";
  }
  throw new Error(`Unknown action: ${actionId}`);
},
// Triggered by deep link zenith://oauth/<providerId>?code=...
async onOAuthCallback(params, context) {
  if (!params.code) throw new Error("Missing authorization code");
  await context.setSetting("access_token", params.code);
  return "Authorized";
}
```

## 1. `CATALOG`

- `getSearch(query, page, pageSize, context, filters?)` returns `{ items, hasNextPage }`.
- `getFilters(context)` returns `FilterGroup[]` supporting 5 filter kinds: `select`, `multi_select`, `text`, `tri_state`, and `sort`.
- `getContentPolicy(context)` returns `{ supportsAgeRating, ratingTiers, supportsAdultToggle }`.
- `getDetails(mediaRef, context)` returns `CatalogMediaDetails`.
- `getHomeSections(context)` returns `CatalogSection[]`.
- `getRelated(mediaRef, context)` returns `CatalogMediaItem[]`.

```ts
async getContentPolicy() {
  return {
    supportsAgeRating: true,
    supportsAdultToggle: true,
    ratingTiers: [
      { id: "pg_13", label: "PG-13", allowsAdultToggle: false },
      { id: "r_plus", label: "R+ (18+)", allowsAdultToggle: true },
    ],
  };
}
```

## 2. `CATALOG_ENTITIES`

Returns entity details keyed by string IDs:
- `getCharacter(id, context): Promise<CatalogCharacterDetails | null>`
- `getPerson(id, context): Promise<CatalogPersonDetails | null>`
- `getManga(id, context): Promise<CatalogMangaDetails | null>`

## 3. `MEDIA_SOURCE`

- `getSources(mediaRef, context, episodeNumber?)` returns `ProviderVideoSource[]`.
- `resolveEpisode(episode, context)` returns `ProviderMediaStream[]`.
- Delegate third-party embeds to registered extractors using `context.resolveStream(extractorName, url)`.

For streams requiring dynamic headers, WebSocket token rotation, or a synthetic HLS manifest, attach `session: StreamSessionConfig`:

```ts
async resolveEpisode(episode) {
  return [
    {
      url: episode.url,
      quality: "1080p",
      isHls: true,
      headers: { Referer: "https://embed.example.com/" },
      subtitles: [
        { language: "en", releaseName: "English", directUrl: "https://cdn.example.com/en.vtt", format: "vtt" },
      ],
      session: {
        useLocalProxy: true,
        wsUrl: "wss://stream.example.com/session",
        wsHeartbeatMs: 5000,
        wsHeartbeatTemplate: '{"type":"ping","bytes":{{bytesLoaded}}}',
        wsHeaderUpdates: [
          { jsonPath: "data.token", headerName: "Authorization", headerPrefix: "Bearer " },
        ],
      },
    },
  ];
}
```

## 4. `STREAM_EXTRACTOR`

Declare handled extractor names in `manifest.streamExtractors` and implement:
- `canExtractStream(extractorName, url, context): Promise<boolean>`
- `extractStream(extractorName, url, referer, context): Promise<ProviderMediaStream[]>`

## 5. `TORRENT_SOURCE`

Implement `searchTorrents(mediaRef, context)`. For private trackers where `magnet:` cannot find peers, fetch the `.torrent` file with `responseType: "base64"` and populate `torrentBase64`:

```ts
async searchTorrents(mediaRef, context) {
  const res = await context.fetch("https://tracker.example.com/download/123", {
    responseType: "base64",
  });
  return [
    {
      title: "[Group] Show - 01 (1080p)",
      magnetUri: null,
      torrentBase64: await res.bytesBase64(),
      seeders: 42,
      leechers: 3,
      quality: "1080p",
      trackerName: "PrivateTracker",
    },
  ];
}
```

## 6. `SUBTITLES`

Implement:
- `searchSubtitles(query, languages, episodeNumber, seasonNumber, context)`
- `getSubtitleDownloadLink(fileId, context)` (string `fileId`)

`ProviderSubtitle` supports `headers` (for authenticated downloads), `inlineContent` (extracted text), and `format` (`"ass"`, `"ssa"`, `"vtt"`, `"srt"`).

## 7. `SKIP_TIMINGS`

Implement `getSkipTimes(mediaRef, episodeNumber, episodeLength, translationName, context)` returning `SkipInterval[]` (`startTime`, `endTime`, `skipType`: `"op"`, `"ed"`, `"mixed-op"`, `"recap"`).

## 8. `POSTER_SOURCE`

Implement `getPoster(mediaRef, context): Promise<string | null>`.

## 9. `TRACKER`

Supports full two-way sync:
- `onEpisodeWatched(mediaRef, episode, context)`
- `syncStatus(mediaRef, status, context)`
- `getUserMediaStatus(mediaRef, context): Promise<UserMediaEntry | null>`
- `updateUserMediaEntry(mediaRef, entry, context): Promise<void>`
- `pullUserLibrary(status, page, context): Promise<UserLibraryPage>`

## 10. `IMPORT`

Declare extensions in `manifest.importExtensions` and export `defineBookmarkImporter`:

```ts
import { defineBookmarkImporter } from "@zenith-anime/sdk/bookmark-importer";

export default defineBookmarkImporter({
  supportedExtensions: [".csv"],
  async preview(source) {
    return { format: "csv", rows: await source.readHeaderAndSample(5) };
  },
  async *readBookmarks(source, context) {
    for await (const row of source.readCsvRows()) {
      yield context.bookmark({
        title: row["title"] || "",
        watchedEpisodes: Number(row["episodes"] || 0),
        targetStatus: row["status"] === "Completed" ? "COMPLETED" : "WATCHING",
      });
    }
  },
});
```

`readCsvRows()` strips leading UTF-8 BOM and auto-detects `,` vs `;` delimiters.

## 11. `BALANCER`

Implement `resolveTranslations(rawNames, context)` returning canonical studio names, translation types (`"VO"`, `"DUB"`, `"SUB"`, `"ORIGINAL"`), and optional relative `.zpk` logo paths (`"assets/studio.svg"`).
