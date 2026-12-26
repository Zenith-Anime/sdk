# Быстрый старт

Плагины для Zenith (**провайдеры**) добавляют в приложение каталоги, видеоисточники, поиск торрентов, субтитры, таймкоды пропуска и синхронизацию списков.

Провайдеры пишутся на TypeScript, собираются в единый ES2020 IIFE бандл и выполняются внутри изолированного движка **QuickJS**. Java, Gradle, NDK и Android SDK не нужны.

## Требования

- **Node.js** 20 или выше (рекомендуется 22 LTS)
- **npm** 10+ или **pnpm** 9+

## Создание провайдера

### Вариант 1: генератор `zenith-sdk init`

```bash
npx zenith-sdk init my-provider --id my_provider --name "My Provider" --capabilities CATALOG,MEDIA_SOURCE
cd my-provider
npm install
```

### Вариант 2: копирование `template/`

```bash
git clone https://github.com/Zenith-Anime/sdk.git
cp -r sdk/template my-provider
cd my-provider
npm install
```

## Структура проекта

```
├── manifest.json       # Метаданные, возможности, белый список хостов, i18n
├── settings.json       # Декларативная схема настроек для Material 3 UI
├── icon.png            # Иконка для магазина (рекомендуется .svg; также .png/.webp)
├── locales/            # Необязательные переводы, сливаются в manifest.i18n
├── package.json        # Скрипты typecheck, test, build, run, package, verify
├── tsconfig.json       # Строгая конфигурация TypeScript
├── src/
│   └── index.ts        # Реализация провайдера
└── test/
    ├── fixtures/       # Сохраненные HTML/JSON фикстуры для тестов
    └── provider.test.ts
```

## Минимальный пример

`defineProvider` автоматически регистрирует `globalThis.__zenith_dispatch`:

```ts
import { defineProvider } from "@zenith-anime/sdk/provider";
import { loadHtml } from "@zenith-anime/sdk/dom";
import { parseFloatSafe, parseIntSafe, resolveUrl, runTest } from "@zenith-anime/sdk/utils";

export default defineProvider({
  async test(context) {
    return runTest(async () => {
      const mirror = await context.getMirror("https://api.example.com");
      const res = await context.fetch(mirror);
      return { ok: res.ok, message: res.ok ? `Доступен: ${mirror}` : `HTTP ${res.status}` };
    });
  },

  async getSearch(query, page, _pageSize, context) {
    const mirror = await context.getMirror("https://api.example.com");
    const response = await context.fetch(`${mirror}/search`, {
      params: { q: query, page },
    });
    const $ = loadHtml(await response.text());

    const items = $(".anime-card")
      .map((_, el) => {
        const $el = $(el);
        const title = $el.find(".title").text().trim();
        return {
          mediaRef: { id: $el.attr("data-id") || "", title },
          title,
          posterUrl: resolveUrl(mirror, $el.find("img.poster").attr("src")),
          score: parseFloatSafe($el.attr("data-score")),
          year: parseIntSafe($el.attr("data-year")),
          totalEpisodes: parseIntSafe($el.attr("data-episodes")),
        };
      })
      .get();

    return {
      items,
      hasNextPage: $(".pagination .next").length > 0,
    };
  },

  async getDetails(mediaRef, context) {
    const mirror = await context.getMirror("https://api.example.com");
    const response = await context.fetch(`${mirror}/anime/${encodeURIComponent(mediaRef.id)}`);
    const $ = loadHtml(await response.text());

    return {
      mediaRef,
      title: $(".title").text().trim() || mediaRef.title || "Без названия",
      description: $(".description").text().trim(),
      posterUrl: resolveUrl(mirror, $("img.poster").attr("src")),
      score: parseFloatSafe($(".score").text()),
      year: parseIntSafe($(".year").text()),
      episodesCount: parseIntSafe($(".episodes").text()),
      genres: $(".genre-tag").map((_, el) => $(el).text().trim()).get(),
      status: "FINISHED",
    };
  },

  async getSources(mediaRef) {
    return [
      {
        name: "Субтитры",
        translationName: "Субтитры",
        translationType: "SUB",
        episodes: [
          { number: 1, url: `https://api.example.com/episode/${encodeURIComponent(mediaRef.id)}/1` },
        ],
      },
    ];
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

## Разработка, тестирование и сборка

```bash
# Проверка типов
npm run typecheck

# Оффлайн тесты Vitest
npm test

# Живой вызов метода из терминала (с проверкой manifest.hosts)
npx zenith-sdk run search --query "Frieren"

# Dev-сборка без минификации и с inline sourcemap
npx zenith-sdk build --dev

# Продакшен-сборка и упаковка .zpk
npm run package

# Проверка лимитов архива и канонической схемы settings.json
npm run verify
```

## Установка в Zenith

1. Откройте Zenith на ПК или Android.
2. Перейдите в **Настройки -> Провайдеры**.
3. Нажмите **Установить из файла** и выберите `dist/<id>.zpk`.

## Дальше

- [Манифест и пакет .zpk](/ru/guides/manifest-and-package)
- [Возможности провайдеров](/ru/guides/capabilities)
- [Утилиты SDK](/ru/guides/utilities)
- [CLI и отладка](/ru/guides/cli-and-tooling)
