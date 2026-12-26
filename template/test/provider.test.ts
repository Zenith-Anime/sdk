import { describe, it, expect } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import providerExport from "../src/index.js";
import { createTestContext, dispatchOperation } from "@zenith-anime/sdk/testing";

const searchHtml = fs.readFileSync(path.resolve("test/fixtures/search.html"), "utf-8");
const detailsHtml = fs.readFileSync(path.resolve("test/fixtures/details.html"), "utf-8");

const testOptions = {
  providerId: "template_provider",
  settings: { mirror: "https://api.example.com" },
  routes: {
    "https://api.example.com/search": searchHtml,
    "https://api.example.com/anime/": detailsHtml,
  },
};

describe("Template Provider", () => {
  const provider = providerExport.definition;

  it("returns success for test probe", async () => {
    const context = createTestContext(testOptions);
    const result = await provider.test!(context);
    expect(result.success).toBe(true);
    expect(result.message).toContain("Template Provider is operational");
  });

  it("probes status and reports active mirror", async () => {
    const context = createTestContext(testOptions);
    const result = await provider.probeStatus!(context);
    expect(result.status).toBe("OK");
    expect(result.details?.mirror).toBe("https://api.example.com");
  });

  it("executes ping action successfully", async () => {
    const context = createTestContext(testOptions);
    const result = await provider.executeAction!("ping", context);
    expect(result).toContain("Successfully reached mirror");
  });

  it("parses catalog search results using in-bundle Cheerio", async () => {
    const context = createTestContext(testOptions);
    const result = await provider.getSearch!("Frieren", 1, 20, context);

    expect(context.requests[0]?.url).toBe("https://api.example.com/search?q=Frieren&page=1");
    expect(result.hasNextPage).toBe(false);
    expect(result.items).toHaveLength(2);

    const first = result.items[0]!;
    expect(first.mediaRef.id).toBe("frieren-1");
    expect(first.title).toBe("Frieren: Beyond Journey's End");
    expect(first.score).toBe(9.14);
    expect(first.year).toBe(2023);
    expect(first.totalEpisodes).toBe(28);

    const second = result.items[1]!;
    expect(second.mediaRef.id).toBe("apothecary-1");
    expect(second.title).toBe("The Apothecary Diaries");
    expect(second.score).toBe(8.85);
  });

  it("fetches and extracts media details", async () => {
    const context = createTestContext(testOptions);
    const result = await provider.getDetails!(
      { id: "frieren-1", title: "Frieren" },
      context
    );

    expect(result.title).toBe("Frieren: Beyond Journey's End");
    expect(result.description).toContain("An elf and her companions");
    expect(result.score).toBe(9.14);
    expect(result.episodesCount).toBe(28);
    expect(result.status).toBe("FINISHED");
  });

  it("returns video sources and episode listings", async () => {
    const context = createTestContext(testOptions);
    const sources = await provider.getSources!(
      { id: "frieren-1", title: "Frieren" },
      context
    );

    expect(sources).toHaveLength(1);
    expect(sources[0]!.name).toBe("Original Dub");
    expect(sources[0]!.episodes).toHaveLength(1);
    expect(sources[0]!.episodes[0]!.number).toBe(1);
  });

  it("resolves episode stream to playable 1080p media stream", async () => {
    const context = createTestContext(testOptions);
    const streams = await provider.resolveEpisode!(
      { number: 1, url: "https://stream.example.com/frieren/ep1.m3u8" },
      context
    );

    expect(streams).toHaveLength(1);
    expect(streams[0]!.quality).toBe("1080p");
    expect(streams[0]!.isHls).toBe(true);
    expect(streams[0]!.url).toBe("https://stream.example.com/frieren/ep1.m3u8");
  });

  it("executes operations through dispatchOperation with auto-registered dispatcher", async () => {
    const testRes = await dispatchOperation({ kind: "Test" }, testOptions);
    expect(testRes.kind).toBe("Success");
    expect(testRes.value?.result?.kind).toBe("Success");

    const searchRes = await dispatchOperation(
      { kind: "CatalogSearch", query: "Frieren", page: 1, pageSize: 20 },
      testOptions
    );
    expect(searchRes.kind).toBe("Success");
    expect(searchRes.value?.result?.items).toHaveLength(2);

    const detailsRes = await dispatchOperation(
      { kind: "CatalogDetails", mediaRef: { id: "frieren-1", title: "Frieren" } },
      testOptions
    );
    expect(detailsRes.kind).toBe("Success");
    expect(detailsRes.value?.result?.title).toBe("Frieren: Beyond Journey's End");

    const errorRes = await dispatchOperation({ kind: "InvalidOperation" }, testOptions);
    expect(errorRes.kind).toBe("Failed");
    expect(errorRes.code).toBe("PROVIDER_FAILURE");
  });
});
