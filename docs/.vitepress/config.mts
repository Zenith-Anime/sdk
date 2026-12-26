import { defineConfig } from "vitepress";

const base = process.env.VITEPRESS_BASE || "/";
const SDK_REPO_URL = "https://github.com/Zenith-Anime/sdk";
const TEMPLATE_URL = `${SDK_REPO_URL}/tree/main/template`;
const APP_REPO_URL = "https://github.com/Zenith-Anime/app";
const PROVIDERS_REPO_URL = "https://github.com/ZenithAnimeORG/zenith-providers";

const apiSidebar = [
  {
    text: "API Reference",
    items: [
      { text: "Overview", link: "/api/" },
    ],
  },
  {
    text: "Classes",
    items: [
      { text: "ProviderContext", link: "/api/classes/ProviderContext" },
      { text: "FetchHeaders", link: "/api/classes/FetchHeaders" },
      { text: "TestProviderContext", link: "/api/classes/TestProviderContext" },
    ],
  },
  {
    text: "Core Functions",
    items: [
      { text: "defineProvider", link: "/api/functions/defineProvider" },
      { text: "defineBookmarkImporter", link: "/api/functions/defineBookmarkImporter" },
      { text: "loadHtml", link: "/api/functions/loadHtml" },
      { text: "validateEnvelope", link: "/api/functions/validateEnvelope" },
      { text: "validateManifest", link: "/api/functions/validateManifest" },
      { text: "isSafeEntryName", link: "/api/functions/isSafeEntryName" },
      { text: "handleZenithDispatch", link: "/api/functions/handleZenithDispatch" },
    ],
  },
  {
    text: "Testing Functions",
    collapsed: false,
    items: [
      { text: "createTestContext", link: "/api/functions/createTestContext" },
      { text: "createMockFetchResponse", link: "/api/functions/createMockFetchResponse" },
      { text: "dispatchOperation", link: "/api/functions/dispatchOperation" },
    ],
  },
  {
    text: "Utility Functions",
    collapsed: true,
    items: [
      { text: "base64ToBytes", link: "/api/functions/base64ToBytes" },
      { text: "bytesToBase64", link: "/api/functions/bytesToBase64" },
      { text: "utf8ToBase64", link: "/api/functions/utf8ToBase64" },
      { text: "base64ToUtf8", link: "/api/functions/base64ToUtf8" },
      { text: "normalizeBaseUrl", link: "/api/functions/normalizeBaseUrl" },
      { text: "resolveUrl", link: "/api/functions/resolveUrl" },
      { text: "buildMirrorList", link: "/api/functions/buildMirrorList" },
      { text: "fetchWithMirrors", link: "/api/functions/fetchWithMirrors" },
      { text: "mergeCookies", link: "/api/functions/mergeCookies" },
      { text: "runTest", link: "/api/functions/runTest" },
      { text: "runProbe", link: "/api/functions/runProbe" },
      { text: "getExternalId", link: "/api/functions/getExternalId" },
      { text: "cleanText", link: "/api/functions/cleanText" },
      { text: "stripHtml", link: "/api/functions/stripHtml" },
      { text: "cleanForSearch", link: "/api/functions/cleanForSearch" },
      { text: "normalizeTitle", link: "/api/functions/normalizeTitle" },
      { text: "titleSimilarity", link: "/api/functions/titleSimilarity" },
      { text: "extractQueryCandidates", link: "/api/functions/extractQueryCandidates" },
      { text: "parseIntSafe", link: "/api/functions/parseIntSafe" },
      { text: "parseFloatSafe", link: "/api/functions/parseFloatSafe" },
      { text: "parseYear", link: "/api/functions/parseYear" },
      { text: "parseByteSize", link: "/api/functions/parseByteSize" },
      { text: "detectQuality", link: "/api/functions/detectQuality" },
      { text: "extractInfoHashFromMagnet", link: "/api/functions/extractInfoHashFromMagnet" },
      { text: "classifyTranslationType", link: "/api/functions/classifyTranslationType" },
      { text: "unpackJs", link: "/api/functions/unpackJs" },
      { text: "parseMasterHls", link: "/api/functions/parseMasterHls" },
    ],
  },
  {
    text: "Provider & Catalog Interfaces",
    collapsed: false,
    items: [
      { text: "ProviderDefinition", link: "/api/interfaces/ProviderDefinition" },
      { text: "ProviderExport", link: "/api/interfaces/ProviderExport" },
      { text: "ProviderStatusInfo", link: "/api/interfaces/ProviderStatusInfo" },
      { text: "ProviderLogger", link: "/api/interfaces/ProviderLogger" },
      { text: "ProviderLocaleBundle", link: "/api/interfaces/ProviderLocaleBundle" },
      { text: "ProviderRateLimitSpec", link: "/api/interfaces/ProviderRateLimitSpec" },
      { text: "DispatchResponse", link: "/api/interfaces/DispatchResponse" },
      { text: "MediaRef", link: "/api/interfaces/MediaRef" },
      { text: "CatalogMediaItem", link: "/api/interfaces/CatalogMediaItem" },
      { text: "CatalogMediaDetails", link: "/api/interfaces/CatalogMediaDetails" },
      { text: "CatalogSearchResult", link: "/api/interfaces/CatalogSearchResult" },
      { text: "CatalogSection", link: "/api/interfaces/CatalogSection" },
      { text: "CatalogContentPolicy", link: "/api/interfaces/CatalogContentPolicy" },
      { text: "CatalogRatingTier", link: "/api/interfaces/CatalogRatingTier" },
      { text: "CatalogCharacterDetails", link: "/api/interfaces/CatalogCharacterDetails" },
      { text: "CatalogCharacterAnimeRole", link: "/api/interfaces/CatalogCharacterAnimeRole" },
      { text: "CatalogCharacterSeiyuu", link: "/api/interfaces/CatalogCharacterSeiyuu" },
      { text: "CatalogPersonDetails", link: "/api/interfaces/CatalogPersonDetails" },
      { text: "CatalogPersonVoiceRole", link: "/api/interfaces/CatalogPersonVoiceRole" },
      { text: "CatalogPersonWork", link: "/api/interfaces/CatalogPersonWork" },
      { text: "CatalogMangaDetails", link: "/api/interfaces/CatalogMangaDetails" },
      { text: "CatalogMangaRelatedAnime", link: "/api/interfaces/CatalogMangaRelatedAnime" },
    ],
  },
  {
    text: "Media, Streams & Tracker",
    collapsed: true,
    items: [
      { text: "ProviderVideoSource", link: "/api/interfaces/ProviderVideoSource" },
      { text: "ProviderEpisode", link: "/api/interfaces/ProviderEpisode" },
      { text: "ProviderMediaStream", link: "/api/interfaces/ProviderMediaStream" },
      { text: "StreamSessionConfig", link: "/api/interfaces/StreamSessionConfig" },
      { text: "StreamHeaderUpdateRule", link: "/api/interfaces/StreamHeaderUpdateRule" },
      { text: "HlsVariant", link: "/api/interfaces/HlsVariant" },
      { text: "ProviderTorrentSource", link: "/api/interfaces/ProviderTorrentSource" },
      { text: "ProviderSubtitle", link: "/api/interfaces/ProviderSubtitle" },
      { text: "SkipInterval", link: "/api/interfaces/SkipInterval" },
      { text: "UserMediaEntry", link: "/api/interfaces/UserMediaEntry" },
      { text: "UserLibraryItem", link: "/api/interfaces/UserLibraryItem" },
      { text: "UserLibraryPage", link: "/api/interfaces/UserLibraryPage" },
      { text: "BalancedTranslation", link: "/api/interfaces/BalancedTranslation" },
      { text: "BalancedTranslationItem", link: "/api/interfaces/BalancedTranslationItem" },
      { text: "FilterGroup", link: "/api/interfaces/FilterGroup" },
      { text: "SelectFilter", link: "/api/interfaces/SelectFilter" },
      { text: "MultiSelectFilter", link: "/api/interfaces/MultiSelectFilter" },
      { text: "TextFilter", link: "/api/interfaces/TextFilter" },
      { text: "TriStateFilter", link: "/api/interfaces/TriStateFilter" },
      { text: "SortFilter", link: "/api/interfaces/SortFilter" },
    ],
  },
  {
    text: "Broker, Package, Import & Testing",
    collapsed: true,
    items: [
      { text: "FetchInit", link: "/api/interfaces/FetchInit" },
      { text: "FetchResponse", link: "/api/interfaces/FetchResponse" },
      { text: "KeyValueStorage", link: "/api/interfaces/KeyValueStorage" },
      { text: "CacheStorage", link: "/api/interfaces/CacheStorage" },
      { text: "PluginManifest", link: "/api/interfaces/PluginManifest" },
      { text: "SettingItemSpec", link: "/api/interfaces/SettingItemSpec" },
      { text: "ValidationResult", link: "/api/interfaces/ValidationResult" },
      { text: "PluginArtifactEntry", link: "/api/interfaces/PluginArtifactEntry" },
      { text: "BookmarkImporterDefinition", link: "/api/interfaces/BookmarkImporterDefinition" },
      { text: "BookmarkImporterExport", link: "/api/interfaces/BookmarkImporterExport" },
      { text: "BookmarkSource", link: "/api/interfaces/BookmarkSource" },
      { text: "ImportContext", link: "/api/interfaces/ImportContext" },
      { text: "RawImportEntry", link: "/api/interfaces/RawImportEntry" },
      { text: "ImportPreviewResult", link: "/api/interfaces/ImportPreviewResult" },
      { text: "ImportInstructionStep", link: "/api/interfaces/ImportInstructionStep" },
      { text: "ImportBatch", link: "/api/interfaces/ImportBatch" },
      { text: "MockResponseInit", link: "/api/interfaces/MockResponseInit" },
      { text: "RecordedRequest", link: "/api/interfaces/RecordedRequest" },
      { text: "TestContextOptions", link: "/api/interfaces/TestContextOptions" },
    ],
  },
  {
    text: "Type Aliases",
    collapsed: true,
    items: [
      { text: "ProviderCapability", link: "/api/type-aliases/ProviderCapability" },
      { text: "ProviderBadge", link: "/api/type-aliases/ProviderBadge" },
      { text: "ContentType", link: "/api/type-aliases/ContentType" },
      { text: "CatalogFilter", link: "/api/type-aliases/CatalogFilter" },
      { text: "ProviderTranslationType", link: "/api/type-aliases/ProviderTranslationType" },
      { text: "UserMediaStatus", link: "/api/type-aliases/UserMediaStatus" },
      { text: "ProviderTestResult", link: "/api/type-aliases/ProviderTestResult" },
      { text: "CheerioAPI", link: "/api/type-aliases/CheerioAPI" },
      { text: "MockRouteHandler", link: "/api/type-aliases/MockRouteHandler" },
    ],
  },
  {
    text: "Variables & Limits",
    collapsed: true,
    items: [
      { text: "MAX_PACKAGE_SIZE_BYTES", link: "/api/variables/MAX_PACKAGE_SIZE_BYTES" },
      { text: "MAX_TOTAL_UNCOMPRESSED_BYTES", link: "/api/variables/MAX_TOTAL_UNCOMPRESSED_BYTES" },
      { text: "MAX_ENTRYPOINT_BYTES", link: "/api/variables/MAX_ENTRYPOINT_BYTES" },
      { text: "MAX_ENTRY_COUNT", link: "/api/variables/MAX_ENTRY_COUNT" },
      { text: "MAX_MANIFEST_BYTES", link: "/api/variables/MAX_MANIFEST_BYTES" },
      { text: "MAX_SETTINGS_BYTES", link: "/api/variables/MAX_SETTINGS_BYTES" },
      { text: "MAX_ICON_BYTES", link: "/api/variables/MAX_ICON_BYTES" },
      { text: "MAX_RESOURCE_BYTES", link: "/api/variables/MAX_RESOURCE_BYTES" },
      { text: "PACKAGE_FORMAT", link: "/api/variables/PACKAGE_FORMAT" },
      { text: "CURRENT_MODULE_API_VERSION", link: "/api/variables/CURRENT_MODULE_API_VERSION" },
    ],
  },
];

export default defineConfig({
  title: "Zenith Provider SDK",
  description: "TypeScript SDK for building Zenith media player plugins and catalog extensions",
  base,
  lastUpdated: true,
  cleanUrls: true,

  head: [
    ["meta", { name: "theme-color", content: "#080808" }],
    ["link", { rel: "icon", type: "image/svg+xml", href: `${base}favicon.svg` }],
    ["link", { rel: "preconnect", href: "https://fonts.googleapis.com" }],
    ["link", { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" }],
    [
      "link",
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Unbounded:wght@700;800&display=swap",
      },
    ],
  ],

  locales: {
    root: {
      label: "English",
      lang: "en",
      title: "Zenith Provider SDK",
      description: "TypeScript SDK for building Zenith media player plugins and catalog extensions",
      themeConfig: {
        nav: [
          { text: "Guides", link: "/guides/getting-started" },
          { text: "API Reference", link: "/api/" },
          {
            text: "Ecosystem",
            items: [
              { text: "Provider Template", link: TEMPLATE_URL },
              { text: "Official Providers", link: PROVIDERS_REPO_URL },
              { text: "Zenith App", link: APP_REPO_URL },
            ],
          },
        ],
        sidebar: {
          "/guides/": [
            {
              text: "Guides",
              items: [
                { text: "Getting Started", link: "/guides/getting-started" },
                { text: "Manifest & Packaging", link: "/guides/manifest-and-package" },
                { text: "Provider Capabilities", link: "/guides/capabilities" },
                { text: "DOM Parsing with Cheerio", link: "/guides/dom-parsing" },
                { text: "SDK Utilities", link: "/guides/utilities" },
                { text: "Network & Host Broker", link: "/guides/network-and-broker" },
                { text: "Testing & Fixtures", link: "/guides/testing-and-fixtures" },
                { text: "CLI & Live Debugging", link: "/guides/cli-and-tooling" },
              ],
            },
            {
              text: "API Reference",
              items: [
                { text: "API Overview", link: "/api/" },
              ],
            },
          ],
          "/api/": apiSidebar,
        },
        editLink: {
          pattern: `${SDK_REPO_URL}/edit/main/docs/:path`,
          text: "Edit this page on GitHub",
        },
        docFooter: {
          prev: "Previous page",
          next: "Next page",
        },
      },
    },
    ru: {
      label: "Русский",
      lang: "ru",
      link: "/ru/",
      title: "Zenith Provider SDK",
      description: "TypeScript SDK для разработки плагинов и каталогов медиаплеера Zenith",
      themeConfig: {
        langMenuLabel: "Язык",
        sidebarMenuLabel: "Меню",
        returnToTopLabel: "Наверх",
        darkModeSwitchLabel: "Тема",
        outline: {
          label: "На этой странице",
        },
        nav: [
          { text: "Руководства", link: "/ru/guides/getting-started" },
          { text: "API Справочник", link: "/api/" },
          {
            text: "Экосистема",
            items: [
              { text: "Шаблон провайдера", link: TEMPLATE_URL },
              { text: "Официальные провайдеры", link: PROVIDERS_REPO_URL },
              { text: "Приложение Zenith", link: APP_REPO_URL },
            ],
          },
        ],
        sidebar: {
          "/ru/guides/": [
            {
              text: "Руководства",
              items: [
                { text: "Быстрый старт", link: "/ru/guides/getting-started" },
                { text: "Манифест и пакет .zpk", link: "/ru/guides/manifest-and-package" },
                { text: "Возможности провайдера", link: "/ru/guides/capabilities" },
                { text: "Парсинг DOM через Cheerio", link: "/ru/guides/dom-parsing" },
                { text: "Утилиты SDK", link: "/ru/guides/utilities" },
                { text: "Сеть и Host Broker", link: "/ru/guides/network-and-broker" },
                { text: "Тестирование и фикстуры", link: "/ru/guides/testing-and-fixtures" },
                { text: "CLI и отладка", link: "/ru/guides/cli-and-tooling" },
              ],
            },
            {
              text: "API Справочник",
              items: [
                { text: "Обзор API", link: "/api/" },
              ],
            },
          ],
          "/api/": apiSidebar,
        },
        editLink: {
          pattern: `${SDK_REPO_URL}/edit/main/docs/:path`,
          text: "Редактировать страницу на GitHub",
        },
        docFooter: {
          prev: "Предыдущая страница",
          next: "Следующая страница",
        },
      },
    },
  },

  themeConfig: {
    logo: "/favicon.svg",
    socialLinks: [
      { icon: "github", link: SDK_REPO_URL },
    ],
    search: {
      provider: "local",
    },
    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2026 Zenith Anime Team",
    },
  },
});
