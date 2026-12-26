# Сеть и Host Broker

Все исходящие HTTP-запросы, куки, хранилище и логирование проходят через нативный Kotlin Ktor **Host Broker** приложения Zenith. У QuickJS нет прямого доступа к сокетам или файловой системе.

## Лимиты Host Broker

| Параметр | Значение |
|---|---|
| Тело HTTP-запроса/ответа (`PROVIDER_WORKER_MAX_HTTP_BODY_BYTES`) | **8 МБ** |
| Потоковый файл импорта (`PROVIDER_WORKER_MAX_BLOB_BYTES`) | **32 МБ** |
| Тайм-аут запроса (`timeoutMillis`) | **от 500 мс до 60 000 мс** (по умолчанию 15 000 мс) |
| Максимум редиректов | **8** (каждый переход проверяется по `manifest.hosts`) |
| Квоты `context.storage` | **512 ключей**, **512 КБ** на значение, **4 МБ** всего |

## Удобные опции `context.fetch()`

`context.fetch(url, init)` поддерживает query-параметры, JSON, формы, бинарные данные, ручную обработку редиректов и ответы в Base64:

```ts
// Query-параметры (null и undefined пропускаются)
const searchRes = await context.fetch("https://api.example.com/search", {
  params: { q: "Frieren", page: 1, empty: undefined },
});

// JSON POST (автоматически ставит Content-Type: application/json)
const gqlRes = await context.fetch("https://api.example.com/graphql", {
  method: "POST",
  json: { query: "{ Viewer { id } }" },
});

// Form POST (ставит application/x-www-form-urlencoded; charset=UTF-8)
const loginRes = await context.fetch("https://example.com/ajax/login/", {
  method: "POST",
  form: { login_name: user, login_password: pass },
  redirect: "manual",
});

// Бинарный запрос и ответ
const binRes = await context.fetch("https://tracker.example.com/file.torrent", {
  responseType: "base64",
});
const bytes = await binRes.bytes(); // Uint8Array
const b64 = await binRes.bytesBase64();
```

## Декодирование `windows-1251`

SDK добавляет полифиллы `TextEncoder` и `TextDecoder` (с поддержкой `utf-8`, `windows-1251`/`cp1251` и `iso-8859-1`/`latin1`) для QuickJS:

```ts
const res = await context.fetch("https://old-tracker.example.com/search", {
  responseType: "base64",
});
const html = new TextDecoder("windows-1251").decode(await res.bytes());
```

## Куки и заголовки

`FetchHeaders` поддерживает регистронезависимый поиск и работу с отдельными заголовками `Set-Cookie`:

```ts
import { mergeCookies } from "@zenith-anime/sdk/utils";

const rawCookies = res.headers.getSetCookie(); // string[]
const cookieHeader = res.headers.getCookieHeader(); // "sid=abc; lang=ru"
const merged = mergeCookies(await context.storage.get("cookies"), rawCookies);
await context.storage.set("cookies", merged);
```

## Обход антибот-проверок (Cloudflare)

При встрече с защитой Cloudflare хост-приложение может пройти проверку через встроенный решатель и автоматически подставлять подтвержденные `User-Agent` и `Cookie` для этого хоста в последующие вызовы `context.fetch()`. Провайдеру не нужно управлять WebView в JS.

## Настройки, хранилище, кэш, локаль и логгер

```ts
const mirror = await context.getMirror("https://api.example.com");
const apiKey = await context.getSetting("api_key");
const adult = await context.getBooleanSetting("include_r18", false);
const limit = await context.getNumberSetting("page_size", 20);

await context.storage.set("last_sync", String(Date.now()));
await context.cache.set("home_sections", JSON.stringify(sections), 5 * 60 * 1000);

const lang = context.locale;
const emptyLabel = context.t("empty_results", "Нет результатов для {query}", { query });

context.logger.info(`Получено элементов: ${items.length} с ${mirror}`);
```
