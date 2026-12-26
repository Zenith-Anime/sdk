import { describe, expect, it } from "vitest";
import { FetchHeaders, ProviderContext } from "../src/broker.js";
import { defineBookmarkImporter } from "../src/bookmark-importer.js";
import {
  createMockBookmarkSource,
  createMockImportContext,
  createTestContext,
  dispatchOperation,
} from "../src/testing.js";
import { utf8ToBase64 } from "../src/utils.js";

describe("ProviderContext DX and TestKit", () => {
  it("supports params, json, form, bytes, and binary response helpers", async () => {
    const ctx = createTestContext({
      settings: { mirror: "https://api.example.com/", flag: "true", count: "25" },
      routes: {
        "https://api.example.com/search": {
          headers: { "content-type": "application/json" },
          setCookies: ["sid=abc; Path=/", "lang=ru; HttpOnly"],
          body: { ok: true },
        },
        "https://api.example.com/bin": {
          bodyBase64: utf8ToBase64("Привет"),
        },
      },
    });

    expect(await ctx.getMirror()).toBe("https://api.example.com");
    expect(await ctx.getBooleanSetting("flag")).toBe(true);
    expect(await ctx.getBooleanSetting("missing", true)).toBe(true);
    expect(await ctx.getNumberSetting("count", 10)).toBe(25);
    expect(await ctx.getNumberSetting("missing_num", 10)).toBe(10);

    const searchRes = await ctx.fetch("https://api.example.com/search", {
      method: "POST",
      params: { q: "frieren", page: 2, skip: undefined },
      json: { filter: "tv" },
    });
    expect(await searchRes.json()).toEqual({ ok: true });
    expect(searchRes.headers.getCookieHeader()).toBe("sid=abc; lang=ru");
    expect(ctx.requests[0]?.url).toBe("https://api.example.com/search?q=frieren&page=2");
    expect(ctx.requests[0]?.headers["Content-Type"]).toBe("application/json");
    expect(ctx.requests[0]?.body).toBe('{"filter":"tv"}');

    const binRes = await ctx.fetch("https://api.example.com/bin", { responseType: "base64" });
    const bytes = await binRes.bytes();
    expect(new TextDecoder("utf-8").decode(bytes)).toBe("Привет");
    expect((await binRes.arrayBuffer()).byteLength).toBe(bytes.byteLength);

    await ctx.fetch("https://api.example.com/search", {
      method: "POST",
      form: { login: "u", pass: "p" },
    });
    expect(ctx.requests[2]?.body).toBe("login=u&pass=p");
    expect(ctx.requests[2]?.headers["Content-Type"]).toContain("application/x-www-form-urlencoded");
  });

  it("extracts Cookie header from FetchHeaders", () => {
    const h = new FetchHeaders({}, ["a=1; Path=/", "b=2; SameSite=Lax"]);
    expect(h.getCookieHeader()).toBe("a=1; b=2");
  });

  it("parses UTF-8 BOM and semicolon-delimited CSV in BookmarkImporter", async () => {
    defineBookmarkImporter({
      supportedExtensions: [".csv"],
      async preview(source) {
        return { format: "csv", rows: await source.readHeaderAndSample(2) };
      },
      async *readBookmarks(source, ctx) {
        for await (const row of source.readCsvRows()) {
          yield ctx.bookmark({
            title: row["title"] ?? "",
            watchedEpisodes: Number(row["ep"] ?? 0),
            targetStatus: "WATCHING",
          });
        }
      },
    });

    const res = await dispatchOperation({
      kind: "ImportBackup",
      lines: ["\uFEFFtitle;ep", "Frieren;12", "Steins;Gate;24"],
    });
    expect(res.kind).toBe("Success");
    expect(res.value?.result?.entries).toHaveLength(2);
    expect(res.value?.result?.entries[0]?.title).toBe("Frieren");
    expect(res.value?.result?.entries[0]?.watchedEpisodes).toBe(12);
  });

  it("resolves fallback mirror from mirror or base_url setting", async () => {
    const ctx = new ProviderContext("p", { base_url: "https://legacy.example.com/" });
    expect(await ctx.getMirror()).toBe("https://legacy.example.com");
    const emptyCtx = new ProviderContext("p");
    expect(await emptyCtx.getMirror("https://fallback.example.com/")).toBe("https://fallback.example.com");
  });

  it("supports array params, fetchText, fetchJson, fetchGraphQL, getSetting fallback, and bookmark mocks", async () => {
    const ctx = createTestContext({
      settings: { empty: "   ", token: "abc" },
      routes: {
        "https://api.example.com/skips": { body: { found: true } },
        "https://api.example.com/graphql": (url, init) => {
          const parsed = JSON.parse(init?.body ?? "{}");
          if (parsed.query.includes("fail")) {
            return { body: { errors: [{ message: "Bad query" }] } };
          }
          return { body: { data: { viewer: { id: 7 } } } };
        },
        "https://api.example.com/plain": "hello",
      },
    });

    expect(await ctx.getSetting("empty", "default")).toBe("default");
    expect(await ctx.getSetting("token", "default")).toBe("abc");

    const json = await ctx.fetchJson<{ found: boolean }>("https://api.example.com/skips", {
      params: { "types[]": ["op", "ed"] },
    });
    expect(json.found).toBe(true);
    expect(ctx.requests[0]?.url).toBe("https://api.example.com/skips?types%5B%5D=op&types%5B%5D=ed");

    expect(await ctx.fetchText("https://api.example.com/plain")).toBe("hello");

    const gql = await ctx.fetchGraphQL<{ viewer: { id: number } }>(
      "https://api.example.com/graphql",
      "query { viewer { id } }"
    );
    expect(gql.viewer.id).toBe(7);

    await expect(
      ctx.fetchGraphQL("https://api.example.com/graphql", "query fail { x }")
    ).rejects.toThrow("Bad query");

    const source = createMockBookmarkSource("\uFEFFTitle;Status\nFrieren;Watching\n");
    const importCtx = createMockImportContext();
    const rows: Record<string, string>[] = [];
    for await (const row of source.readCsvRows()) {
      rows.push(row);
    }
    expect(rows).toEqual([{ Title: "Frieren", Status: "Watching" }]);
    expect(importCtx.bookmark({ title: "Frieren", targetStatus: "WATCHING" }).title).toBe("Frieren");
  });
});
