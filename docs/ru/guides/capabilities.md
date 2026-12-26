# Возможности провайдеров (Capabilities)

В Zenith используется модульная модель возможностей. Объявляйте в `manifest.json` только нужные `capabilities` и реализуйте соответствующие опциональные методы в `defineProvider({ ... })`.

## Обзор возможностей

| Возможность | Методы | Назначение |
|---|---|---|
| (все провайдеры) | `initialize`, `dispose`, `test`, `probeStatus`, `executeAction`, `onOAuthCallback` | Жизненный цикл, диагностика, действия, OAuth2 callback |
| `"CATALOG"` | `getSearch`, `getFilters`, `getContentPolicy`, `getDetails`, `getHomeSections`, `getRelated` | Поиск, фильтры, политика рейтинга, детали, подборки |
| `"CATALOG_ENTITIES"` | `getCharacter`, `getPerson`, `getManga` | Страницы персонажей, сейю/людей и манги |
| `"MEDIA_SOURCE"` | `getSources`, `resolveEpisode` | Озвучки и прямые видеопотоки HLS/MP4 |
| `"STREAM_EXTRACTOR"` | `canExtractStream`, `extractStream` | Разбор сторонних embed-плееров |
| `"TORRENT_SOURCE"` | `searchTorrents` | Торрент-раздачи (`magnet:` или `torrentBase64`) |
| `"SUBTITLES"` | `searchSubtitles`, `getSubtitleDownloadLink` | Внешние субтитры и встроенный текст |
| `"SKIP_TIMINGS"` | `getSkipTimes` | Таймкоды пропуска опенингов и эндингов |
| `"POSTER_SOURCE"` | `getPoster` | Постеры высокого разрешения |
| `"TRACKER"` | `onEpisodeWatched`, `syncStatus`, `getUserMediaStatus`, `updateUserMediaEntry`, `pullUserLibrary` | Двусторонняя синхронизация списков и прогресса |
| `"IMPORT"` | `defineBookmarkImporter` (`preview`, `readBookmarks`) | Потоковый импорт CSV/JSON/XML списков |
| `"BALANCER"` | `resolveTranslations` | Нормализация названий озвучек и логотипы студий |

## Жизненный цикл и OAuth

```ts
async initialize(manifest, context) {
  context.logger.info(`Загружен ${manifest.id} v${manifest.version}`);
},
async dispose() {},
async executeAction(actionId, context) {
  if (actionId === "clear_cache") {
    await context.cache.clear();
    return "Кэш очищен";
  }
  throw new Error(`Неизвестное действие: ${actionId}`);
},
// Вызывается по deep link zenith://oauth/<providerId>?code=...
async onOAuthCallback(params, context) {
  if (!params.code) throw new Error("Отсутствует код авторизации");
  await context.setSetting("access_token", params.code);
  return "Авторизация выполнена";
}
```

## 1. `CATALOG`

- `getSearch(query, page, pageSize, context, filters?)` возвращает `{ items, hasNextPage }`.
- `getFilters(context)` возвращает `FilterGroup[]` (5 типов: `select`, `multi_select`, `text`, `tri_state`, `sort`).
- `getContentPolicy(context)` возвращает `{ supportsAgeRating, ratingTiers, supportsAdultToggle }`.
- `getDetails(mediaRef, context)` возвращает `CatalogMediaDetails`.
- `getHomeSections(context)` возвращает `CatalogSection[]`.
- `getRelated(mediaRef, context)` возвращает `CatalogMediaItem[]`.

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

Возвращает сущности по строковым ID:
- `getCharacter(id, context): Promise<CatalogCharacterDetails | null>`
- `getPerson(id, context): Promise<CatalogPersonDetails | null>`
- `getManga(id, context): Promise<CatalogMangaDetails | null>`

## 3. `MEDIA_SOURCE`

- `getSources(mediaRef, context, episodeNumber?)` возвращает `ProviderVideoSource[]`.
- `resolveEpisode(episode, context)` возвращает `ProviderMediaStream[]`.
- Делегирование сторонних embed-плееров выполняется через `context.resolveStream(extractorName, url)`.

Для потоков с динамическими заголовками, ротацией токенов по WebSocket или синтетическим HLS-манифестом используйте `session: StreamSessionConfig`:

```ts
async resolveEpisode(episode) {
  return [
    {
      url: episode.url,
      quality: "1080p",
      isHls: true,
      headers: { Referer: "https://embed.example.com/" },
      subtitles: [
        { language: "ru", releaseName: "Russian", directUrl: "https://cdn.example.com/ru.vtt", format: "vtt" },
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

Укажите имена экстракторов в `manifest.streamExtractors` и реализуйте:
- `canExtractStream(extractorName, url, context): Promise<boolean>`
- `extractStream(extractorName, url, referer, context): Promise<ProviderMediaStream[]>`

## 5. `TORRENT_SOURCE`

Реализуйте `searchTorrents(mediaRef, context)`. Для закрытых трекеров, где `magnet:` не находит пиров, скачайте `.torrent` с `responseType: "base64"` и передайте `torrentBase64`:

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

Реализуйте:
- `searchSubtitles(query, languages, episodeNumber, seasonNumber, context)`
- `getSubtitleDownloadLink(fileId, context)` (строковый `fileId`)

`ProviderSubtitle` поддерживает `headers`, `inlineContent` (готовый текст субтитров) и `format` (`"ass"`, `"ssa"`, `"vtt"`, `"srt"`).

## 7. `SKIP_TIMINGS`

Реализуйте `getSkipTimes(mediaRef, episodeNumber, episodeLength, translationName, context)` с возвратом `SkipInterval[]` (`startTime`, `endTime`, `skipType`: `"op"`, `"ed"`, `"mixed-op"`, `"recap"`).

## 8. `POSTER_SOURCE`

Реализуйте `getPoster(mediaRef, context): Promise<string | null>`.

## 9. `TRACKER`

Поддерживает двустороннюю синхронизацию:
- `onEpisodeWatched(mediaRef, episode, context)`
- `syncStatus(mediaRef, status, context)`
- `getUserMediaStatus(mediaRef, context): Promise<UserMediaEntry | null>`
- `updateUserMediaEntry(mediaRef, entry, context): Promise<void>`
- `pullUserLibrary(status, page, context): Promise<UserLibraryPage>`

## 10. `IMPORT`

Укажите расширения в `manifest.importExtensions` и экспортируйте `defineBookmarkImporter`:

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

`readCsvRows()` автоматически удаляет UTF-8 BOM и определяет разделитель `,` или `;`.

## 11. `BALANCER`

Реализуйте `resolveTranslations(rawNames, context)` с возвратом канонических имен студий, типов перевода (`"VO"`, `"DUB"`, `"SUB"`, `"ORIGINAL"`) и относительных путей к логотипам внутри `.zpk` (`"assets/studio.svg"`).
