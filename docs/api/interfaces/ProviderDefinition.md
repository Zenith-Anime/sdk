[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / ProviderDefinition

# Interface: ProviderDefinition

Defined in: [provider.ts:57](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L57)

Interface implemented by Zenith modular providers.

All capability methods are optional. A provider implements only the methods
declared in its `manifest.json` capabilities array.

Capabilities map to methods:
- `"CATALOG"`: [getSearch](#getsearch), [getFilters](#getfilters), [getContentPolicy](#getcontentpolicy), [getDetails](#getdetails), [getHomeSections](#gethomesections), [getRelated](#getrelated)
- `"CATALOG_ENTITIES"`: [getCharacter](#getcharacter), [getPerson](#getperson), [getManga](#getmanga)
- `"MEDIA_SOURCE"`: [getSources](#getsources), [resolveEpisode](#resolveepisode)
- `"TORRENT_SOURCE"`: [searchTorrents](#searchtorrents)
- `"SUBTITLES"`: [searchSubtitles](#searchsubtitles), [getSubtitleDownloadLink](#getsubtitledownloadlink)
- `"SKIP_TIMINGS"`: [getSkipTimes](#getskiptimes)
- `"POSTER_SOURCE"`: [getPoster](#getposter)
- `"STREAM_EXTRACTOR"`: [canExtractStream](#canextractstream), [extractStream](#extractstream)
- `"TRACKER"`: [onEpisodeWatched](#onepisodewatched), [syncStatus](#syncstatus), [getUserMediaStatus](#getusermediastatus), [updateUserMediaEntry](#updateusermediaentry), [pullUserLibrary](#pulluserlibrary)
- `"BALANCER"`: [resolveTranslations](#resolvetranslations)

Lifecycle methods [initialize](#initialize), [dispose](#dispose), [test](#test), [probeStatus](#probestatus), [executeAction](#executeaction)
are available to all providers regardless of declared capabilities.

## Methods

### canExtractStream()?

> `optional` **canExtractStream**(`extractorName`, `url`, `context`): `Promise`\<`boolean`\>

Defined in: [provider.ts:437](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L437)

Checks whether this provider can extract streams from a video hosting embed URL.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `extractorName` | `string` | Extractor identifier. |
| `url` | `string` | Embed URL. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<`boolean`\>

`true` if extractor supports the given URL.

***

### dispose()?

> `optional` **dispose**(): `Promise`\<`void`\>

Defined in: [provider.ts:87](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L87)

Cleans up provider resources when unloaded or replaced.

#### Returns

`Promise`\<`void`\>

#### Example

```ts
async dispose() {
  this.cache.clear();
}
```

***

### executeAction()?

> `optional` **executeAction**(`actionId`, `context`): `Promise`\<`string`\>

Defined in: [provider.ts:149](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L149)

Executes a custom interactive action triggered from Zenith provider settings UI.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `actionId` | `string` | Action identifier matching one declared in `settings.json`. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<`string`\>

Text message displayed in user-facing confirmation dialog.

#### Example

```ts
async executeAction(actionId, context) {
  if (actionId === "clear_session") {
    await context.setSetting("session_token", "");
    return "Session cleared successfully.";
  }
  throw new Error(`Unknown action: ${actionId}`);
}
```

***

### extractStream()?

> `optional` **extractStream**(`extractorName`, `url`, `referer`, `context`): `Promise`\<[`ProviderMediaStream`](ProviderMediaStream.md)[]\>

Defined in: [provider.ts:452](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L452)

Extracts playable video streams from a video hosting embed URL.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `extractorName` | `string` | Extractor identifier. |
| `url` | `string` | Embed URL. |
| `referer` | `string` \| `null` | HTTP Referer header to include. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`ProviderMediaStream`](ProviderMediaStream.md)[]\>

Array of extracted media streams.

***

### getCharacter()?

> `optional` **getCharacter**(`id`, `context`): `Promise`\<[`CatalogCharacterDetails`](CatalogCharacterDetails.md) \| `null`\>

Defined in: [provider.ts:519](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L519)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) |

#### Returns

`Promise`\<[`CatalogCharacterDetails`](CatalogCharacterDetails.md) \| `null`\>

***

### getContentPolicy()?

> `optional` **getContentPolicy**(`context`): `Promise`\<[`CatalogContentPolicy`](CatalogContentPolicy.md)\>

Defined in: [provider.ts:206](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L206)

Declares which age-rating and adult-content controls this catalog supports.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`CatalogContentPolicy`](CatalogContentPolicy.md)\>

Content filtering policy for the active mode/provider.

***

### getDetails()?

> `optional` **getDetails**(`mediaRef`, `context`): `Promise`\<[`CatalogMediaDetails`](CatalogMediaDetails.md)\>

Defined in: [provider.ts:231](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L231)

Loads full metadata for a specific title.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `mediaRef` | [`MediaRef`](MediaRef.md) | Media identifier reference. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`CatalogMediaDetails`](CatalogMediaDetails.md)\>

Full title details (synopsis, genres, score, episodes count).

#### Example

```ts
async getDetails(mediaRef, context) {
  const res = await context.fetch(`https://api.example.com/anime/${mediaRef.id}`);
  const data = await res.json();
  return {
    mediaRef,
    title: data.name,
    description: data.synopsis,
    posterUrl: data.poster,
    score: data.score,
    genres: data.genres
  };
}
```

***

### getFilters()?

> `optional` **getFilters**(`context`): `Promise`\<[`FilterGroup`](FilterGroup.md)[]\>

Defined in: [provider.ts:198](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L198)

Retrieves available filter groups for catalog search.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`FilterGroup`](FilterGroup.md)[]\>

List of dynamic filter specifications.

***

### getHomeSections()?

> `optional` **getHomeSections**(`context`): `Promise`\<[`CatalogSection`](CatalogSection.md)[]\>

Defined in: [provider.ts:249](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L249)

Loads curated horizontal sections/carousels for the Zenith Home screen.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`CatalogSection`](CatalogSection.md)[]\>

Array of named sections containing preview media cards.

#### Example

```ts
async getHomeSections(context) {
  return [
    { title: "Trending", items: trendingList },
    { title: "Top Rated", items: topList }
  ];
}
```

***

### getManga()?

> `optional` **getManga**(`id`, `context`): `Promise`\<[`CatalogMangaDetails`](CatalogMangaDetails.md) \| `null`\>

Defined in: [provider.ts:529](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L529)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) |

#### Returns

`Promise`\<[`CatalogMangaDetails`](CatalogMangaDetails.md) \| `null`\>

***

### getPerson()?

> `optional` **getPerson**(`id`, `context`): `Promise`\<[`CatalogPersonDetails`](CatalogPersonDetails.md) \| `null`\>

Defined in: [provider.ts:524](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L524)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) |

#### Returns

`Promise`\<[`CatalogPersonDetails`](CatalogPersonDetails.md) \| `null`\>

***

### getPoster()?

> `optional` **getPoster**(`mediaRef`, `context`): `Promise`\<`string` \| `null`\>

Defined in: [provider.ts:425](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L425)

Resolves a high-resolution poster artwork URL for a media item.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `mediaRef` | [`MediaRef`](MediaRef.md) | Media reference. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<`string` \| `null`\>

Poster image URL or `null`.

***

### getRelated()?

> `optional` **getRelated**(`mediaRef`, `context`): `Promise`\<[`CatalogMediaItem`](CatalogMediaItem.md)[]\>

Defined in: [provider.ts:258](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L258)

Loads related or recommended titles for a given media item.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `mediaRef` | [`MediaRef`](MediaRef.md) | Media reference. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`CatalogMediaItem`](CatalogMediaItem.md)[]\>

Array of recommended media items.

***

### getSearch()?

> `optional` **getSearch**(`query`, `page`, `pageSize`, `context`, `filters?`): `Promise`\<[`CatalogSearchResult`](CatalogSearchResult.md)\>

Defined in: [provider.ts:184](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L184)

Searches the provider's media catalog by query string.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `query` | `string` | Search keywords entered by user. |
| `page` | `number` | 1-indexed page number. |
| `pageSize` | `number` | Requested items per page. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |
| `filters?` | `Record`\<`string`, `string`\> | - |

#### Returns

`Promise`\<[`CatalogSearchResult`](CatalogSearchResult.md)\>

List of matching media items and pagination flag.

#### Example

```ts
async getSearch(query, page, pageSize, context) {
  const res = await context.fetch(`https://api.example.com/search?q=${encodeURIComponent(query)}&page=${page}`);
  const json = await res.json();
  return {
    items: json.results.map(r => ({
      mediaRef: { id: r.id, title: r.title },
      title: r.title,
      posterUrl: r.cover,
      score: r.rating
    })),
    hasNextPage: json.page < json.totalPages
  };
}
```

***

### getSkipTimes()?

> `optional` **getSkipTimes**(`mediaRef`, `episodeNumber`, `episodeLength`, `translationName`, `context`): `Promise`\<[`SkipInterval`](SkipInterval.md)[]\>

Defined in: [provider.ts:408](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L408)

Retrieves intro/outro skip intervals for an episode.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `mediaRef` | [`MediaRef`](MediaRef.md) | Media reference. |
| `episodeNumber` | `number` | Episode number. |
| `episodeLength` | `number` \| `null` | Total episode duration in seconds, if known. |
| `translationName` | `string` \| `null` | Translation name or release group. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`SkipInterval`](SkipInterval.md)[]\>

Array of skip intervals (OP/ED).

#### Example

```ts
async getSkipTimes(mediaRef, episodeNumber, episodeLength, translationName, context) {
  return [{
    startTime: 90,
    endTime: 180,
    skipType: "op"
  }];
}
```

***

### getSources()?

> `optional` **getSources**(`mediaRef`, `context`, `episodeNumber?`): `Promise`\<[`ProviderVideoSource`](ProviderVideoSource.md)[]\>

Defined in: [provider.ts:284](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L284)

Retrieves available video translation sources (dubbing groups, audio tracks, sub groups) and their episodes.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `mediaRef` | [`MediaRef`](MediaRef.md) | Media reference. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |
| `episodeNumber?` | `number` | Optional episode number filter. |

#### Returns

`Promise`\<[`ProviderVideoSource`](ProviderVideoSource.md)[]\>

Array of video translation sources.

#### Example

```ts
async getSources(mediaRef, context) {
  return [{
    name: "AniLibria",
    translationName: "AniLibria",
    translationType: "DUB",
    episodes: [
      { number: 1, url: "https://example.com/ep1" }
    ]
  }];
}
```

***

### getSubtitleDownloadLink()?

> `optional` **getSubtitleDownloadLink**(`fileId`, `context`): `Promise`\<`string` \| `null`\>

Defined in: [provider.ts:380](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L380)

Resolves the direct download URL for a subtitle file ID.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `fileId` | `string` | Numeric subtitle file ID. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<`string` \| `null`\>

Download URL or `null` if expired/unavailable.

***

### getUserMediaStatus()?

> `optional` **getUserMediaStatus**(`mediaRef`, `context`): `Promise`\<[`UserMediaEntry`](UserMediaEntry.md) \| `null`\>

Defined in: [provider.ts:487](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L487)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `mediaRef` | [`MediaRef`](MediaRef.md) |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) |

#### Returns

`Promise`\<[`UserMediaEntry`](UserMediaEntry.md) \| `null`\>

***

### initialize()?

> `optional` **initialize**(`manifest`, `context`): `Promise`\<`void`\>

Defined in: [provider.ts:75](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L75)

Initializes the provider when the QuickJS instance is spun up.

Use this to prepare in-memory caches, parse settings, or establish session states.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `manifest` | [`PluginManifest`](PluginManifest.md) | The parsed plugin manifest. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<`void`\>

#### Example

```ts
async initialize(manifest, context) {
  context.logger.info(`Initializing provider: ${manifest.name} v${manifest.version}`);
}
```

***

### onEpisodeWatched()?

> `optional` **onEpisodeWatched**(`mediaRef`, `episode`, `context`): `Promise`\<`void`\>

Defined in: [provider.ts:468](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L468)

Invoked when an episode has been watched in Zenith.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `mediaRef` | [`MediaRef`](MediaRef.md) | Media reference. |
| `episode` | `number` | Watched episode number. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<`void`\>

***

### onOAuthCallback()?

> `optional` **onOAuthCallback**(`params`, `context`): `Promise`\<`string`\>

Defined in: [provider.ts:154](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L154)

Handles an OAuth2 authorization callback (e.g. from `zenith://oauth/<providerId>?code=...`).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `params` | `Record`\<`string`, `string`\> |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) |

#### Returns

`Promise`\<`string`\>

***

### probeStatus()?

> `optional` **probeStatus**(`context`): `Promise`\<[`ProviderStatusInfo`](ProviderStatusInfo.md)\>

Defined in: [provider.ts:129](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L129)

Probes provider operational health and response latency.

Lightweight health check called by Zenith's background monitoring to display status dots.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`ProviderStatusInfo`](ProviderStatusInfo.md)\>

Health status information.

#### Example

```ts
async probeStatus(context) {
  return {
    status: "OK",
    isOperational: true,
    latencyMs: 35
  };
}
```

***

### pullUserLibrary()?

> `optional` **pullUserLibrary**(`status`, `page`, `context`): `Promise`\<[`UserLibraryPage`](UserLibraryPage.md)\>

Defined in: [provider.ts:498](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L498)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `status` | [`UserMediaStatus`](../type-aliases/UserMediaStatus.md) \| `null` |
| `page` | `number` |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) |

#### Returns

`Promise`\<[`UserLibraryPage`](UserLibraryPage.md)\>

***

### resolveEpisode()?

> `optional` **resolveEpisode**(`episode`, `context`): `Promise`\<[`ProviderMediaStream`](ProviderMediaStream.md)[]\>

Defined in: [provider.ts:309](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L309)

Resolves direct playable video streams (HLS m3u8 or MP4) for an episode.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `episode` | [`ProviderEpisode`](ProviderEpisode.md) | The episode selected for playback. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`ProviderMediaStream`](ProviderMediaStream.md)[]\>

Array of playable streams with quality tags and headers.

#### Example

```ts
async resolveEpisode(episode, context) {
  return [{
    url: "https://cdn.example.com/master.m3u8",
    quality: "1080p",
    isHls: true,
    headers: { Referer: "https://example.com" }
  }];
}
```

***

### resolveTranslations()?

> `optional` **resolveTranslations**(`rawNames`, `context`): `Promise`\<`Record`\<`string`, [`BalancedTranslation`](BalancedTranslation.md)\>\>

Defined in: [provider.ts:514](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L514)

Normalizes raw translation/voiceover names, classifies their types (VO/DUB/SUB/ORIGINAL),
and optionally provides relative `.zpk` asset paths for studio logos (e.g. `"assets/studio.svg"`).

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `rawNames` | `string`[] | List of raw translation/voiceover names to balance. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<`Record`\<`string`, [`BalancedTranslation`](BalancedTranslation.md)\>\>

Mapping from each raw name to its normalized [BalancedTranslation](BalancedTranslation.md).

***

### searchSubtitles()?

> `optional` **searchSubtitles**(`query`, `languages`, `episodeNumber`, `seasonNumber`, `context`): `Promise`\<[`ProviderSubtitle`](ProviderSubtitle.md)[]\>

Defined in: [provider.ts:365](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L365)

Searches for subtitle tracks matching a title or episode.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `query` | `string` | Search text or release name. |
| `languages` | `string` | Comma-separated ISO language codes (e.g. `"en,ru"`). |
| `episodeNumber` | `number` \| `null` | Episode number, if applicable. |
| `seasonNumber` | `number` \| `null` | Season number, if applicable. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`ProviderSubtitle`](ProviderSubtitle.md)[]\>

Array of found subtitle tracks.

#### Example

```ts
async searchSubtitles(query, languages, episodeNumber, seasonNumber, context) {
  return [{
    language: "en",
    releaseName: "SubsPlease Frieren 01 1080p",
    directUrl: "https://example.com/subs/01.ass"
  }];
}
```

***

### searchTorrents()?

> `optional` **searchTorrents**(`mediaRef`, `context`): `Promise`\<[`ProviderTorrentSource`](ProviderTorrentSource.md)[]\>

Defined in: [provider.ts:337](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L337)

Searches for BitTorrent releases matching a title.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `mediaRef` | [`MediaRef`](MediaRef.md) | Media reference. |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`ProviderTorrentSource`](ProviderTorrentSource.md)[]\>

Array of torrent releases for streaming via `jlibtorrent`.

#### Example

```ts
async searchTorrents(mediaRef, context) {
  return [{
    title: "[SubsPlease] Sousou no Frieren - 01 (1080p) [98D8D5D5].mkv",
    magnetUri: "magnet:?xt=urn:btih:...",
    size: 1400000000,
    seeders: 45,
    leechers: 3,
    quality: "1080p"
  }];
}
```

***

### syncStatus()?

> `optional` **syncStatus**(`mediaRef`, `status`, `context`): `Promise`\<`void`\>

Defined in: [provider.ts:481](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L481)

Synchronizes user watch status to the tracking service.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `mediaRef` | [`MediaRef`](MediaRef.md) | Media reference. |
| `status` | [`UserMediaStatus`](../type-aliases/UserMediaStatus.md) | Watchlist status (`"WATCHING"`, `"COMPLETED"`, etc.). |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<`void`\>

***

### test()?

> `optional` **test**(`context`): `Promise`\<[`ProviderTestResult`](../type-aliases/ProviderTestResult.md)\>

Defined in: [provider.ts:108](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L108)

Performs a self-test diagnostic check to verify API connectivity and server health.

Triggered by user tap on "Test Connection" in Zenith provider settings.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) | Host execution context. |

#### Returns

`Promise`\<[`ProviderTestResult`](../type-aliases/ProviderTestResult.md)\>

Test result with success/failure status and diagnostic latency.

#### Example

```ts
async test(context) {
  const start = Date.now();
  const res = await context.fetch("https://api.example.com/ping");
  return res.ok
    ? { success: true, message: "Mirror reachable", latencyMs: Date.now() - start }
    : { success: false, error: `HTTP ${res.status}` };
}
```

***

### updateUserMediaEntry()?

> `optional` **updateUserMediaEntry**(`mediaRef`, `entry`, `context`): `Promise`\<`void`\>

Defined in: [provider.ts:492](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/provider.ts#L492)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `mediaRef` | [`MediaRef`](MediaRef.md) |
| `entry` | [`UserMediaEntry`](UserMediaEntry.md) |
| `context` | [`ProviderContext`](../classes/ProviderContext.md) |

#### Returns

`Promise`\<`void`\>
