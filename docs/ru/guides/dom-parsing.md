# Парсинг DOM через Cheerio

В SDK встроен модуль **`@zenith-anime/sdk/dom`** на базе **Cheerio Slim** (`htmlparser2`). Он работает прямо в памяти QuickJS без нативных зависимостей Node.js и без IPC-вызовов к хосту.

## Базовое использование

```ts
import { loadHtml } from "@zenith-anime/sdk/dom";
import { cleanText, parseFloatSafe, parseIntSafe, resolveUrl } from "@zenith-anime/sdk/utils";

const mirror = await context.getMirror("https://example.com");
const response = await context.fetch(`${mirror}/catalog`);
const $ = loadHtml(await response.text());

const items = $(".anime-grid .card")
  .map((_, element) => {
    const $card = $(element);
    const title = cleanText($card.find(".card-title").text());
    return {
      mediaRef: { id: $card.attr("data-anime-id") || "", title },
      title,
      posterUrl: resolveUrl(mirror, $card.find("img").attr("data-src") || $card.find("img").attr("src")),
      score: parseFloatSafe($card.find(".badge-score").text()),
      year: parseIntSafe($card.find(".year").text()),
    };
  })
  .get();
```

После `.map()` вызывайте `.get()`, чтобы преобразовать коллекцию Cheerio в обычный массив JavaScript.

## Извлечение встроенного JSON

```ts
const nextDataScript = $("#__NEXT_DATA__").text();
if (nextDataScript) {
  try {
    const data = JSON.parse(nextDataScript);
    const animeData = data.props?.pageProps?.anime;
  } catch (err) {
    context.logger.warn("Не удалось разобрать __NEXT_DATA__", err);
  }
}
```

## Парсинг таблиц

```ts
import { detectQuality, extractInfoHashFromMagnet, parseByteSize, parseIntSafe } from "@zenith-anime/sdk/utils";

const torrents = [];
$("table.tracker-list tbody tr").each((_, tr) => {
  const $tr = $(tr);
  const title = cleanText($tr.find("td.title a").text());
  const magnetUri = $tr.find("a[href^='magnet:']").attr("href");
  if (!magnetUri) return;

  torrents.push({
    title,
    magnetUri,
    infoHash: extractInfoHashFromMagnet(magnetUri),
    size: parseByteSize($tr.find("td.size").text()),
    seeders: parseIntSafe($tr.find("td.seeders").text()) ?? 0,
    quality: detectQuality(title, "1080p") ?? "1080p",
  });
});
```

## Рекомендации по памяти

1. Вызывайте `loadHtml(html)` один раз на ответ и переиспользуйте `$`.
2. Не сохраняйте экземпляры Cheerio в глобальных переменных модуля. Лимит кучи QuickJS равен **64 МБ**.
3. `loadHtml(null)` и `loadHtml(undefined)` безопасно возвращают пустой документ.
