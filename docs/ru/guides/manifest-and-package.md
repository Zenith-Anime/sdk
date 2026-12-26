# Манифест и конверт пакета .zpk

Плагины Zenith упаковываются в архивы `.zpk` (ZIP) со скомпилированным JS-бандлом, `manifest.json`, необязательным `settings.json`, иконкой и статическими файлами из `assets/`.

## Спецификация манифеста (`manifest.json`)

В корне каждого архива `.zpk` должен лежать файл `manifest.json`.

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
  "description": "Поиск по каталогу и просмотр серий.",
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

### Поля манифеста

| Поле | Тип | Обязательно | Описание |
|---|---|---|---|
| `id` | `string` | Да | Уникальный ID (1 до 128 символов, шаблон `^[A-Za-z0-9._-]+$`). |
| `name` | `string` | Да | Отображаемое имя в магазине и настройках Zenith. |
| `version` | `string` | Да | Семантическая версия (например, `"0.1.0"`). |
| `packageFormat` | `string` | Да | Всегда `"zpk"` для переносимых TypeScript/QuickJS плагинов. |
| `capabilities` | `string[]` | Да | Непустой массив поддерживаемых возможностей. |
| `hosts` | `string[]` | Да | Белый список доменов для `context.fetch()` и редиректов. |
| `sdkVersion` | `string` | Нет | Версия SDK при сборке. |
| `moduleApiVersion` | `string` | Нет | Версия Module API (сейчас `"1.0.0"`). |
| `entrypoint` | `string` | Нет | Путь к JS-бандлу внутри архива (по умолчанию `"index.js"`). |
| `settings` | `string` | Нет | Путь к декларативному `settings.json`. |
| `icon` | `string` | Нет | Путь к иконке (рекомендуется `icon.svg`; поддерживаются `.png`, `.webp`). |
| `author` | `string` | Нет | Имя автора или организации. |
| `homepage` | `string` | Нет | Ссылка на репозиторий или сайт. |
| `description` | `string` | Нет | Краткое описание возможностей. |
| `i18n` | `Record<string, ProviderLocaleBundle>` | Нет | Локализации (`name`, `description`, `pros`, `cons`, `highlights`, `strings`). Автоматически сливаются из `locales/<lang>.json` командой `zenith-sdk package`. |
| `importExtensions` | `string[]` | Нет | Расширения файлов для `"IMPORT"` провайдера (например, `["csv", "json"]`). |
| `streamExtractors` | `string[]` | Нет | Идентификаторы экстракторов для `"STREAM_EXTRACTOR"` провайдера. |
| `supportedModes` | `string[]` | Нет | Режимы работы (например, `["API", "SCRAPING"]`). |
| `contentTypes` | `ContentType[]` | Нет | `"ANIME"`, `"ASIAN_DRAMA"`, `"MOVIES_SERIES"`, `"CARTOON"`, `"MANGA"`. |
| `targetLanguages` | `string[]` | Нет | Целевые языки аудио/субтитров (например, `["ru", "ja", "en"]`). |
| `badges` | `ProviderBadge[]` | Нет | Бейджи карточки магазина (`"UHD_4K"`, `"ORIGINAL_AUDIO"`, `"MULTI_SUBS"`, `"TORRENT_STREAM"` и др.). |
| `pros`, `cons`, `highlights` | `string[]` | Нет | Списки плюсов, минусов и особенностей для карточки магазина. |
| `isNsfw` | `boolean` | Нет | Флаг взрослого контента. |
| `rateLimit` | `ProviderRateLimitSpec` | Нет | `{ maxRequests, windowMs }` для ограничения частоты запросов хостом. |

## Список возможностей

Объявляйте только те возможности, которые реально реализованы:

- `"CATALOG"`: поиск, фильтры, политика контента, детали, подборки на главной, похожие тайтлы.
- `"CATALOG_ENTITIES"`: страницы персонажей, людей/сейю и манги.
- `"MEDIA_SOURCE"`: источники озвучек/субтитров и прямые потоки HLS/MP4.
- `"STREAM_EXTRACTOR"`: извлечение видео со сторонних embed-хостингов.
- `"TORRENT_SOURCE"`: поиск торрент-раздач (`magnet:` или `torrentBase64`).
- `"SUBTITLES"`: поиск субтитров и получение ссылок на скачивание.
- `"SKIP_TIMINGS"`: таймкоды пропуска опенингов и эндингов.
- `"POSTER_SOURCE"`: получение постеров высокого разрешения.
- `"TRACKER"`: двусторонняя синхронизация прогресса и списков.
- `"IMPORT"`: импорт закладок из файлов (`defineBookmarkImporter`).
- `"BALANCER"`: нормализация названий озвучек и логотипы студий.

## Безопасность белого списка хостов (`hosts`)

Host Broker проверяет каждый запрос `context.fetch()` и каждый HTTP-редирект по `manifest.hosts`:

- Точное совпадение домена: `"api.example.com"`.
- Маска поддоменов: `"*.example.com"` пропускает `api.example.com` и `cdn.example.com`, но не `example.com`.
- Запросы к неуказанным доменам блокируются ошибкой безопасности.

## Канонический `settings.json`

`settings.json` должен быть JSON-массивом объектов, которые Zenith отображает в Material 3. `zenith-sdk verify` проверяет, что каждый `key` записан в `snake_case`, уникален, имеет непустой `label` и один из 9 канонических типов `type`:

`TEXT`, `PASSWORD`, `URL`, `BOOLEAN`, `SELECT`, `MIRROR_LIST`, `ACTION`, `AUTH_FORM`, `INFO`.

```json
[
  {
    "key": "mirror",
    "label": "Зеркало API",
    "type": "MIRROR_LIST",
    "description": "Выберите активное зеркало сервера",
    "default": "https://api.example.com",
    "mirrors": ["https://api.example.com", "https://backup.example.com"],
    "allowCustom": true
  },
  {
    "key": "provider_mode",
    "label": "Режим",
    "type": "SELECT",
    "default": "API",
    "options": ["API", "SCRAPING"],
    "optionLabels": {
      "API": "Официальный API",
      "SCRAPING": "Веб-парсинг"
    }
  },
  {
    "key": "include_r18",
    "label": "Контент 18+",
    "type": "BOOLEAN",
    "default": false
  },
  {
    "key": "api_key",
    "label": "API-токен",
    "type": "PASSWORD",
    "placeholder": "Вставьте токен"
  },
  {
    "key": "account",
    "label": "Аккаунт",
    "type": "AUTH_FORM",
    "authType": "WEB_OAUTH",
    "loginUrl": "https://example.com/oauth/authorize"
  },
  {
    "key": "clear_cache",
    "label": "Очистить кэш",
    "type": "ACTION",
    "actionId": "clear_cache",
    "buttonLabel": "Очистить"
  },
  {
    "key": "help",
    "label": "Как получить токен",
    "type": "INFO",
    "steps": ["Откройте настройки аккаунта", "Создайте персональный токен"],
    "url": "https://example.com/settings/tokens",
    "buttonLabel": "Открыть настройки"
  }
]
```

Чтение настроек через типизированные методы `ProviderContext`:

```ts
const mirror = await context.getMirror("https://api.example.com");
const includeAdult = await context.getBooleanSetting("include_r18", false);
const pageSize = await context.getNumberSetting("page_size", 20);
const token = await context.getSetting("api_key");
```

## Лимиты конверта пакета (`.zpk`)

| Параметр | Лимит |
|---|---|
| Сжатый размер архива | 16 МБ |
| Суммарный несжатый объем | 32 МБ |
| JS-бандл (`index.js`) | 5 МБ |
| `manifest.json` | 256 КБ |
| `settings.json` | 128 КБ |
| Иконка | 256 КБ |
| Отдельный ресурсный файл | 2 МБ |
| Количество файлов | 100 записей |

Исполняемые бинарные файлы (`.jar`, `.dex`, `.class`, `.so`, `.dll`, `.dylib`, `.exe`, `.apk`) отклоняются. Имена записей проверяются через `isSafeEntryName` (без `..`, абсолютных путей и дубликатов; допустимы символы `a-zA-Z0-9_-./`).
