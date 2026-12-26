# Тестирование и фикстуры

Используйте **`@zenith-anime/sdk/testing`** вместе с Vitest для детерминированных оффлайн-тестов на сохраненных фикстурах HTML/JSON. Модуль `@zenith-anime/sdk/testing` не попадает в основной бандл, чтобы пакеты `.zpk` оставались компактными.

## Тестирование через `createTestContext`

`createTestContext()` возвращает `TestProviderContext`, который мокает HTTP-маршруты, задает настройки/хранилище/локаль, мокает `context.resolveStream()` и записывает все исходящие запросы в `context.requests`:

```ts
import { describe, expect, it } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import providerExport from "../src/index.js";
import { createTestContext } from "@zenith-anime/sdk/testing";

const searchHtml = fs.readFileSync(path.resolve("test/fixtures/search.html"), "utf-8");
const detailsHtml = fs.readFileSync(path.resolve("test/fixtures/details.html"), "utf-8");

describe("My Provider", () => {
  const provider = providerExport.definition;

  it("парсит поиск и формирует query-параметры", async () => {
    const context = createTestContext({
      providerId: "my_provider",
      settings: { mirror: "https://api.example.com" },
      routes: {
        "https://api.example.com/search": searchHtml,
        "https://api.example.com/anime/": detailsHtml,
      },
    });

    const result = await provider.getSearch!("Frieren", 1, 20, context);

    expect(context.requests[0]?.url).toBe("https://api.example.com/search?q=Frieren&page=1");
    expect(result.items.length).toBeGreaterThan(0);
  });

  it("поддерживает JSON, коды статуса и Set-Cookie", async () => {
    const context = createTestContext({
      routes: {
        "https://api.example.com/login": {
          status: 200,
          setCookies: ["sid=abc; Path=/"],
          body: { ok: true },
        },
        "https://api.example.com/fail": {
          status: 404,
          body: "Not found",
        },
      },
    });

    const res = await context.fetch("https://api.example.com/login", { method: "POST" });
    expect(res.headers.getCookieHeader()).toBe("sid=abc");
    expect(await res.json()).toEqual({ ok: true });
  });
});
```

## Тестирование протокола IPC через `dispatchOperation`

`dispatchOperation()` временно подставляет глобальные функции Host Broker вокруг `handleZenithDispatch()` и автоматически восстанавливает их в `finally`:

```ts
import { dispatchOperation } from "@zenith-anime/sdk/testing";

const res = await dispatchOperation(
  { kind: "CatalogSearch", query: "Frieren", page: 1, pageSize: 20 },
  {
    settings: { mirror: "https://api.example.com" },
    routes: {
      "https://api.example.com/search": searchHtml,
    },
  }
);

expect(res.kind).toBe("Success");
expect(res.value?.kind).toBe("CatalogSearch");
expect(res.value?.result?.items).toHaveLength(2);
```

## Живые проверки из терминала

Чтобы проверить провайдер на реальных сайтах без запуска приложения Zenith, используйте [`zenith-sdk run`](/ru/guides/cli-and-tooling#zenith-sdk-run):

```bash
npx zenith-sdk run search --query "Frieren"
```
