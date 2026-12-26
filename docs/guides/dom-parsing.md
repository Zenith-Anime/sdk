# DOM Parsing with Cheerio

Zenith includes **`@zenith-anime/sdk/dom`**, an in-bundle HTML parser powered by **Cheerio Slim** (`htmlparser2`). It runs inside QuickJS memory with zero Node.js native bindings and zero host IPC round-trips.

## Basic Usage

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

Call `.get()` after `.map()` to unwrap the Cheerio collection into a plain JavaScript array.

## Extracting Embedded JSON

```ts
const nextDataScript = $("#__NEXT_DATA__").text();
if (nextDataScript) {
  try {
    const data = JSON.parse(nextDataScript);
    const animeData = data.props?.pageProps?.anime;
  } catch (err) {
    context.logger.warn("Failed to parse __NEXT_DATA__", err);
  }
}
```

## Parsing Tables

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

## Memory Guidelines

1. Call `loadHtml(html)` once per response and reuse `$`.
2. Do not store Cheerio instances in module-level globals. QuickJS enforces a **64 MiB** heap limit.
3. `loadHtml(null)` and `loadHtml(undefined)` safely return an empty document.
