---
layout: home

hero:
  name: "Zenith Provider SDK"
  text: "TypeScript-плагины для медиаплеера Zenith"
  tagline: "Разрабатывайте кроссплатформенные парсеры каталогов, видеоисточников, торрентов и субтитров, работающие в изолированном движке QuickJS."
  actions:
    - theme: brand
      text: Создать провайдер
      link: /ru/guides/getting-started
    - theme: alt
      text: Справочник API
      link: /api/
    - theme: alt
      text: Шаблон провайдера
      link: https://github.com/Zenith-Anime/sdk/tree/main/template

features:
  - title: Чистый TypeScript без Gradle и Android SDK
    details: Без Java и NDK. Пишите обычный TypeScript и собирайте через esbuild единый бандл ES2020 IIFE.
  - title: Изоляция QuickJS в едином процессе
    details: Плагины исполняются в выделенном пуле QuickJS с лимитом памяти 64 МБ, привязкой к потоку и тайм-аутами прерывания.
  - title: Шлюз Host Broker
    details: Сетевые запросы, куки, хранилище и настройки проходят через нативный клиент Zenith (Ktor) с проверкой белого списка хостов и редиректов.
  - title: Cheerio и стандартные утилиты
    details: Парсите HTML через @zenith-anime/sdk/dom (Cheerio Slim) и используйте хелперы без зависимостей из @zenith-anime/sdk/utils.
  - title: Оффлайн TestKit и CLI для разработки
    details: Тестируйте провайдер на фикстурах через @zenith-anime/sdk/testing и запускайте живые вызовы в терминале через zenith-sdk run.
  - title: Универсальный пакет .zpk
    details: Упаковка в zip-архив .zpk, который устанавливается и работает одинаково на Android, Linux, macOS и Windows.
---

## Быстрый пример

`defineProvider` автоматически регистрирует диспетчер вызовов QuickJS. Отдельный side-effect импорт больше не нужен:

```ts
import { defineProvider } from "@zenith-anime/sdk/provider";
import { loadHtml } from "@zenith-anime/sdk/dom";
import { parseFloatSafe, resolveUrl } from "@zenith-anime/sdk/utils";

export default defineProvider({
  async getSearch(query, page, _pageSize, context) {
    const mirror = await context.getMirror("https://api.example.com");
    const res = await context.fetch(`${mirror}/search`, {
      params: { q: query, page },
    });
    const $ = loadHtml(await res.text());

    const items = $(".anime-card")
      .map((_, el) => {
        const $el = $(el);
        const title = $el.find(".title").text().trim();
        return {
          mediaRef: { id: $el.attr("data-id") || "", title },
          title,
          posterUrl: resolveUrl(mirror, $el.find("img").attr("src")),
          score: parseFloatSafe($el.attr("data-score")),
        };
      })
      .get();

    return { items, hasNextPage: false };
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

Начните с [Руководства по быстрому старту](/ru/guides/getting-started) или откройте [Утилиты SDK](/ru/guides/utilities) и [CLI и отладку](/ru/guides/cli-and-tooling).
