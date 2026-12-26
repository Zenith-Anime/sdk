# Manifest & Package Envelope

Zenith plugins are packaged as `.zpk` ZIP archives containing the compiled JavaScript bundle, `manifest.json`, optional `settings.json`, icon, and static `assets/`.

## Manifest Specification (`manifest.json`)

Every `.zpk` archive must contain `manifest.json` at its root.

```json
{
  "id": "my_anime_provider",
  "name": "My Anime Provider",
  "version": "0.1.0",
  "sdkVersion": "0.1.0",
  "packageFormat": "zpk",
  "moduleApiVersion": "1.0.0",
  "entrypoint": "index.js",
  "author": "Community Developer",
  "description": "Anime catalog search and stream resolution.",
  "capabilities": ["CATALOG", "MEDIA_SOURCE"],
  "hosts": ["api.mysite.com", "*.cdn.mysite.com"],
  "entry": { "js": "index.js" },
  "settings": "settings.json",
  "icon": "icon.svg",
  "supportedModes": ["API", "SCRAPING"],
  "contentTypes": ["ANIME"],
  "targetLanguages": ["ru", "en"],
  "i18n": {
    "en": {
      "name": "My Anime Provider",
      "description": "Anime catalog search and stream resolution."
    },
    "ru": {
      "name": "Мой Аниме Провайдер",
      "description": "Поиск по каталогу и просмотр серий."
    }
  }
}
```

### Manifest Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | Yes | Unique identifier (1 to 128 chars, matching `^[A-Za-z0-9._-]+$`). |
| `name` | `string` | Yes | Display name in the Zenith Store and settings UI. |
| `version` | `string` | Yes | Semantic version string (e.g. `"0.1.0"`). |
| `packageFormat` | `string` | Yes | Must be `"zpk"` for portable TypeScript/QuickJS providers. |
| `capabilities` | `string[]` | Yes | Non-empty list of declared capabilities. |
| `hosts` | `string[]` | Yes | Host allowlist for `context.fetch()` calls and redirects. |
| `sdkVersion` | `string` | No | SDK version used during build. |
| `moduleApiVersion` | `string` | No | Target module API version (currently `"1.0.0"`). |
| `entrypoint` | `string` | No | Bundled JS path inside the archive (defaults to `"index.js"`). |
| `settings` | `string` | No | Path to declarative `settings.json` file. |
| `icon` | `string` | No | Icon file path (`icon.svg` recommended; `.png` and `.webp` supported). |
| `author` | `string` | No | Author name or organization. |
| `homepage` | `string` | No | Source repository or website URL. |
| `description` | `string` | No | Short summary of provider functionality. |
| `i18n` | `Record<string, ProviderLocaleBundle>` | No | Localized `name`, `description`, `pros`, `cons`, `highlights`, `strings`. Automatically merged from `locales/<lang>.json` by `zenith-sdk package`. |
| `importExtensions` | `string[]` | No | File extensions handled by an `"IMPORT"` provider (e.g. `["csv", "json"]`). |
| `streamExtractors` | `string[]` | No | Extractor identifiers registered by a `"STREAM_EXTRACTOR"` provider. |
| `supportedModes` | `string[]` | No | Operational modes (e.g. `["API", "SCRAPING"]`). |
| `contentTypes` | `ContentType[]` | No | `"ANIME"`, `"ASIAN_DRAMA"`, `"MOVIES_SERIES"`, `"CARTOON"`, `"MANGA"`. |
| `targetLanguages` | `string[]` | No | Audio/subtitle ISO language codes (e.g. `["ru", "ja", "en"]`). |
| `badges` | `ProviderBadge[]` | No | Store badges (`"UHD_4K"`, `"ORIGINAL_AUDIO"`, `"MULTI_SUBS"`, `"TORRENT_STREAM"`, etc.). |
| `pros`, `cons`, `highlights` | `string[]` | No | Store detail bullets. |
| `isNsfw` | `boolean` | No | Marks adult content providers. |
| `rateLimit` | `ProviderRateLimitSpec` | No | `{ maxRequests, windowMs }` enforced by host broker. |

## Capabilities List

Declare only capabilities your provider actually implements:

- `"CATALOG"`: Search, filters, content policy, details, home sections, related items.
- `"CATALOG_ENTITIES"`: Character, person/staff, and manga entity pages.
- `"MEDIA_SOURCE"`: Translation sources and playable HLS/MP4 streams.
- `"STREAM_EXTRACTOR"`: Third-party embed URL extractors.
- `"TORRENT_SOURCE"`: BitTorrent release search (`magnet:` or `torrentBase64`).
- `"SUBTITLES"`: Subtitle search and download links.
- `"SKIP_TIMINGS"`: Opening/ending skip intervals.
- `"POSTER_SOURCE"`: High-resolution poster lookup.
- `"TRACKER"`: Two-way watchlist and progress sync.
- `"IMPORT"`: Watchlist file import (`defineBookmarkImporter`).
- `"BALANCER"`: Translation name normalization and studio logo assets.

## Host Allowlist Security

Zenith checks every outbound `context.fetch()` request and HTTP redirect target against `manifest.hosts`:

- Exact domain match: `"api.example.com"`.
- Subdomain wildcard: `"*.example.com"` matches `api.example.com` and `cdn.example.com`, not `example.com`.
- Requests to undeclared hosts fail immediately with a security error.

## Canonical `settings.json`

`settings.json` is a top-level JSON array rendered natively in Material 3. `zenith-sdk verify` validates that every `key` is lowercase `snake_case`, unique, has a non-empty `label`, and uses one of the 9 canonical `type` values:

`TEXT`, `PASSWORD`, `URL`, `BOOLEAN`, `SELECT`, `MIRROR_LIST`, `ACTION`, `AUTH_FORM`, `INFO`.

```json
[
  {
    "key": "mirror",
    "label": "API Mirror",
    "type": "MIRROR_LIST",
    "description": "Select server endpoint or mirror",
    "default": "https://api.example.com",
    "mirrors": ["https://api.example.com", "https://backup.example.com"],
    "allowCustom": true
  },
  {
    "key": "provider_mode",
    "label": "Mode",
    "type": "SELECT",
    "default": "API",
    "options": ["API", "SCRAPING"],
    "optionLabels": {
      "API": "Official API",
      "SCRAPING": "Web Scraping"
    }
  },
  {
    "key": "include_r18",
    "label": "Include 18+ Content",
    "type": "BOOLEAN",
    "default": false
  },
  {
    "key": "api_key",
    "label": "API Token",
    "type": "PASSWORD",
    "placeholder": "Paste token here"
  },
  {
    "key": "account",
    "label": "Account",
    "type": "AUTH_FORM",
    "authType": "WEB_OAUTH",
    "loginUrl": "https://example.com/oauth/authorize"
  },
  {
    "key": "clear_cache",
    "label": "Clear Cache",
    "type": "ACTION",
    "actionId": "clear_cache",
    "buttonLabel": "Clear"
  },
  {
    "key": "help",
    "label": "How to get a token",
    "type": "INFO",
    "steps": ["Open account settings", "Generate a personal token"],
    "url": "https://example.com/settings/tokens",
    "buttonLabel": "Open Settings"
  }
]
```

Read settings using typed helpers on `ProviderContext`:

```ts
const mirror = await context.getMirror("https://api.example.com");
const includeAdult = await context.getBooleanSetting("include_r18", false);
const pageSize = await context.getNumberSetting("page_size", 20);
const token = await context.getSetting("api_key");
```

## Package Envelope Limits (`.zpk`)

| Metric | Limit |
|---|---|
| Compressed package size | 16 MiB |
| Total uncompressed size | 32 MiB |
| JavaScript entrypoint | 5 MiB |
| `manifest.json` | 256 KiB |
| `settings.json` | 128 KiB |
| Icon file | 256 KiB |
| Any static resource | 2 MiB |
| Entry count | 100 entries |

Executable and compiled binaries (`.jar`, `.dex`, `.class`, `.so`, `.dll`, `.dylib`, `.exe`, `.apk`) are rejected. Archive entry names must pass `isSafeEntryName` (no `..`, no absolute paths, no duplicates, allowed chars `a-zA-Z0-9_-./`).
