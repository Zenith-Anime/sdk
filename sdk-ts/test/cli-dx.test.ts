import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { buildProviders, initProvider, isHostAllowed, runProviderOperation } from "../src/cli.js";

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("zenith-sdk DX CLI commands", () => {
  it("matches exact and wildcard host allowlists", () => {
    expect(isHostAllowed("api.example.com", ["api.example.com"])).toBe(true);
    expect(isHostAllowed("cdn.example.com", ["*.example.com"])).toBe(true);
    expect(isHostAllowed("example.com", ["*.example.com"])).toBe(false);
    expect(isHostAllowed("evil.com", ["*.example.com"])).toBe(false);
  });

  it("scaffolds a valid provider with initProvider", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "zenith-init-"));
    tempDirs.push(tmp);
    const target = path.join(tmp, "demo-provider");

    initProvider({
      targetDir: target,
      id: "demo_provider",
      name: "Demo Provider",
      capabilities: ["CATALOG"],
    });

    const manifest = JSON.parse(fs.readFileSync(path.join(target, "manifest.json"), "utf-8"));
    expect(manifest.id).toBe("demo_provider");
    expect(manifest.capabilities).toEqual(["CATALOG"]);
    expect(fs.existsSync(path.join(target, "src", "index.ts"))).toBe(true);
    expect(fs.existsSync(path.join(target, "test", "provider.test.ts"))).toBe(true);
  });

  it("builds in dev mode with inline sourcemap and runs operations via vm", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "zenith-run-"));
    tempDirs.push(tmp);
    fs.mkdirSync(path.join(tmp, "src"), { recursive: true });
    fs.writeFileSync(
      path.join(tmp, "manifest.json"),
      JSON.stringify({
        id: "mini",
        name: "Mini",
        version: "0.1.0",
        packageFormat: "zpk",
        capabilities: ["CATALOG"],
        hosts: ["api.example.com"],
      }),
      "utf-8"
    );
    fs.writeFileSync(
      path.join(tmp, "src", "index.ts"),
      `globalThis.__zenith_provider = {
        async test() { return { success: true, message: "OK" }; },
        async getSearch(q) { return { items: [{ mediaRef: { id: "1", title: q }, title: q }], hasNextPage: false }; }
      };
      globalThis.__zenith_dispatch = async (raw) => {
        const op = JSON.parse(raw);
        if (op.kind === "CatalogSearch") {
          return JSON.stringify({ kind: "Success", value: { kind: "CatalogSearch", result: await globalThis.__zenith_provider.getSearch(op.query) } });
        }
        return JSON.stringify({ kind: "Success", value: { kind: "Test", result: { kind: "Success", message: "OK", latencyMs: 1 } } });
      };`,
      "utf-8"
    );

    const built = await buildProviders({ dir: tmp, dev: true });
    expect(built).toHaveLength(1);
    const code = fs.readFileSync(built[0]!, "utf-8");
    expect(code).toContain("sourceMappingURL=data:application/json;base64,");

    const { response } = await runProviderOperation({
      dir: tmp,
      operation: "search",
      query: "Frieren",
    });
    expect(response.kind).toBe("Success");
    expect(response.value?.result?.items[0]?.title).toBe("Frieren");
  });
});
