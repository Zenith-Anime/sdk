# Testing & Fixtures

Use **`@zenith-anime/sdk/testing`** with Vitest to run deterministic offline tests against saved HTML/JSON fixtures. `@zenith-anime/sdk/testing` is excluded from the main runtime bundle so production `.zpk` archives stay small.

## Test with `createTestContext`

`createTestContext()` returns a `TestProviderContext` that mocks HTTP routes, seeds settings/storage/locale, mocks `context.resolveStream()`, and records every outbound request in `context.requests`:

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

  it("parses search results and builds query params", async () => {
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

  it("handles JSON, custom status codes, and Set-Cookie headers", async () => {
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

## Full IPC Protocol Testing with `dispatchOperation`

`dispatchOperation()` temporarily wires the QuickJS host broker globals around `handleZenithDispatch()` and restores them automatically in `finally`:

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

## Live Terminal Smoke Checks

When you want to check a provider against real servers without launching the Zenith app, use [`zenith-sdk run`](/guides/cli-and-tooling#zenith-sdk-run):

```bash
npx zenith-sdk run search --query "Frieren"
```
