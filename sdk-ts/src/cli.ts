import * as crypto from "node:crypto";
import * as fs from "node:fs";
import { createRequire } from "node:module";
import * as path from "node:path";
import * as vm from "node:vm";
import * as zlib from "node:zlib";
import type { PluginManifest } from "./models.js";
import {
  MAX_ENTRYPOINT_BYTES,
  validateEnvelope,
  validateManifest,
} from "./package.js";

export const QUICKJS_ATOB_BANNER = `
if (typeof globalThis !== "undefined") {
  const b64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  if (typeof globalThis.atob === "undefined") {
    globalThis.atob = function(input) {
      const str = String(input ?? "").replace(/[\\t\\n\\f\\r ]+/g, "").replace(/=+$/, "");
      let out = "";
      for (let i = 0; i < str.length; ) {
        const b0 = b64.indexOf(str.charAt(i++));
        const b1 = b64.indexOf(str.charAt(i++));
        const b2 = b64.indexOf(str.charAt(i++));
        const b3 = b64.indexOf(str.charAt(i++));
        if (b0 < 0 || b1 < 0) break;
        out += String.fromCharCode((b0 << 2) | (b1 >> 4));
        if (b2 >= 0) out += String.fromCharCode(((b1 & 15) << 4) | (b2 >> 2));
        if (b3 >= 0) out += String.fromCharCode(((b2 & 3) << 6) | b3);
      }
      return out;
    };
  }
  if (typeof globalThis.btoa === "undefined") {
    globalThis.btoa = function(input) {
      const str = String(input ?? "");
      let out = "";
      for (
        let block = 0, charCode = 0, idx = 0, map = b64;
        str.charAt(idx | 0) || ((map = "="), idx % 1);
        out += map.charAt(63 & (block >> (8 - (idx % 1) * 8)))
      ) {
        charCode = str.charCodeAt((idx += 3 / 4));
        if (charCode > 0xff) {
          throw new Error("btoa failed: string contains character outside Latin1 range");
        }
        block = (block << 8) | charCode;
      }
      return out;
    };
  }
}
`;

export interface ZipEntryInput {
  name: string;
  data: Buffer;
}

export interface ZipEntryInfo {
  name: string;
  size: number;
  compressedSize: number;
  compressionMethod: number;
  localHeaderOffset: number;
}

export function createZipBuffer(entries: ZipEntryInput[]): Buffer {
  const localHeaders: Buffer[] = [];
  const centralHeaders: Buffer[] = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, "utf-8");
    const compressed = zlib.deflateRawSync(data);
    const crc = zlib.crc32(data);

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    localHeaders.push(local, compressed);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);

    centralHeaders.push(central);
    offset += local.length + compressed.length;
  }

  const centralDirOffset = offset;
  let centralDirSize = 0;
  for (const c of centralHeaders) centralDirSize += c.length;

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDirSize, 12);
  eocd.writeUInt32LE(centralDirOffset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localHeaders, ...centralHeaders, eocd]);
}

export function readZipEntries(buf: Buffer): ZipEntryInfo[] {
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("Invalid ZIP archive: End of Central Directory not found");
  }

  const numEntries = buf.readUInt16LE(eocdOffset + 8);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);

  const entries: ZipEntryInfo[] = [];
  let currentOffset = cdOffset;

  for (let i = 0; i < numEntries; i++) {
    if (buf.readUInt32LE(currentOffset) !== 0x02014b50) {
      throw new Error(`Corrupted Central Directory header at index ${i}`);
    }
    const compressionMethod = buf.readUInt16LE(currentOffset + 10);
    const compressedSize = buf.readUInt32LE(currentOffset + 20);
    const uncompressedSize = buf.readUInt32LE(currentOffset + 24);
    const nameLength = buf.readUInt16LE(currentOffset + 28);
    const extraLength = buf.readUInt16LE(currentOffset + 30);
    const commentLength = buf.readUInt16LE(currentOffset + 32);
    const localHeaderOffset = buf.readUInt32LE(currentOffset + 42);

    const name = buf.toString("utf-8", currentOffset + 46, currentOffset + 46 + nameLength);
    entries.push({
      name,
      size: uncompressedSize,
      compressedSize,
      compressionMethod,
      localHeaderOffset,
    });

    currentOffset += 46 + nameLength + extraLength + commentLength;
  }

  return entries;
}

export function extractZipEntry(buf: Buffer, entry: ZipEntryInfo): Buffer {
  const offset = entry.localHeaderOffset;
  if (buf.readUInt32LE(offset) !== 0x04034b50) {
    throw new Error(`Corrupted Local File Header for entry '${entry.name}'`);
  }
  const nameLen = buf.readUInt16LE(offset + 26);
  const extraLen = buf.readUInt16LE(offset + 28);
  const dataOffset = offset + 30 + nameLen + extraLen;
  const rawSlice = buf.subarray(dataOffset, dataOffset + entry.compressedSize);

  if (entry.compressionMethod === 0) {
    return Buffer.from(rawSlice);
  }
  if (entry.compressionMethod === 8) {
    return zlib.inflateRawSync(rawSlice);
  }
  throw new Error(`Unsupported ZIP compression method ${entry.compressionMethod} for '${entry.name}'`);
}

function discoverProviderDirs(options: { dir?: string; providersDir?: string }): string[] {
  if (options.providersDir) {
    const root = path.resolve(options.providersDir);
    if (!fs.existsSync(root)) {
      throw new Error(`Providers directory does not exist: ${root}`);
    }
    return fs
      .readdirSync(root, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => path.join(root, e.name))
      .filter((d) => fs.existsSync(path.join(d, "manifest.json")))
      .sort();
  }
  return [path.resolve(options.dir ?? ".")];
}

function loadEsbuild(): any {
  const reqFromCwd = createRequire(path.join(process.cwd(), "package.json"));
  try {
    return reqFromCwd("esbuild");
  } catch {
    const reqFromSelf = createRequire(import.meta.url);
    return reqFromSelf("esbuild");
  }
}

export interface BuildOptions {
  dir?: string;
  providersDir?: string;
  defineEnv?: Record<string, string>;
  dev?: boolean;
  sourcemap?: boolean;
}

export async function buildProviders(options: BuildOptions = {}): Promise<string[]> {
  const esbuild = loadEsbuild();
  const providerDirs = discoverProviderDirs(options).filter((d) =>
    fs.existsSync(path.join(d, "src", "index.ts"))
  );

  if (providerDirs.length === 0) {
    throw new Error("No TypeScript providers with src/index.ts found.");
  }

  const define: Record<string, string> = {};
  for (const [symbol, envName] of Object.entries(options.defineEnv ?? {})) {
    define[symbol] = JSON.stringify(process.env[envName] ?? "");
  }

  const useDev = options.dev === true;
  const useSourcemap = useDev || options.sourcemap === true;

  const builtFiles: string[] = [];
  for (const providerDir of providerDirs) {
    const name = path.basename(providerDir);
    const entryPoint = path.join(providerDir, "src", "index.ts");
    const outDir = path.join(providerDir, "dist");
    fs.mkdirSync(outDir, { recursive: true });
    const outFile = path.join(outDir, "index.js");

    await esbuild.build({
      entryPoints: [entryPoint],
      bundle: true,
      outfile: outFile,
      format: "iife",
      target: "es2020",
      platform: "browser",
      conditions: ["browser", "import"],
      minify: !useDev,
      ...(useSourcemap ? { sourcemap: "inline" } : {}),
      define,
      banner: { js: QUICKJS_ATOB_BANNER },
    });

    const stat = fs.statSync(outFile);
    if (stat.size > MAX_ENTRYPOINT_BYTES) {
      throw new Error(
        `Provider '${name}' bundle size (${stat.size} bytes) exceeds ${MAX_ENTRYPOINT_BYTES}-byte limit`
      );
    }
    const modeLabel = useDev ? " [dev]" : "";
    console.log(`[zenith-sdk build]${modeLabel} ${name} -> ${outFile} (${(stat.size / 1024).toFixed(1)} KiB)`);
    builtFiles.push(outFile);
  }

  return builtFiles;
}

export interface PackageOptions {
  dir?: string;
  providersDir?: string;
  outDir: string;
}

export interface PackagedArtifact {
  id: string;
  zpkPath: string;
  sha256: string;
  sizeBytes: number;
}

export function packageProviders(options: PackageOptions): PackagedArtifact[] {
  const outDistDir = path.resolve(options.outDir);
  fs.mkdirSync(outDistDir, { recursive: true });

  const providerDirs = discoverProviderDirs(options).filter((d) =>
    fs.existsSync(path.join(d, "dist", "index.js"))
  );

  if (providerDirs.length === 0) {
    throw new Error("No built providers with dist/index.js found. Run 'zenith-sdk build' first.");
  }

  const results: PackagedArtifact[] = [];

  for (const providerDir of providerDirs) {
    const manifestPath = path.join(providerDir, "manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8")) as PluginManifest & Record<string, any>;

    // Merge locales/*.json into manifest.i18n
    const localesDir = path.join(providerDir, "locales");
    if (fs.existsSync(localesDir) && fs.statSync(localesDir).isDirectory()) {
      manifest.i18n = manifest.i18n ?? {};
      for (const localeFile of fs.readdirSync(localesDir).filter((f) => f.endsWith(".json")).sort()) {
        const lang = path.basename(localeFile, ".json");
        manifest.i18n[lang] = JSON.parse(fs.readFileSync(path.join(localesDir, localeFile), "utf-8"));
      }
    }

    const manifestValidation = validateManifest(manifest);
    if (!manifestValidation.valid) {
      throw new Error(`Invalid manifest for '${path.basename(providerDir)}':\n${manifestValidation.errors.join("\n")}`);
    }

    const entrypoint = manifest.entrypoint ?? "index.js";
    const entrypointPath = path.join(providerDir, "dist", entrypoint);
    if (!fs.existsSync(entrypointPath)) {
      throw new Error(`Entrypoint not found: ${entrypointPath}`);
    }

    const zipEntries: ZipEntryInput[] = [
      { name: "manifest.json", data: Buffer.from(JSON.stringify(manifest, null, 2), "utf-8") },
      { name: entrypoint, data: fs.readFileSync(entrypointPath) },
    ];

    const settingsName = manifest.settings ?? "settings.json";
    const settingsPath = path.join(providerDir, settingsName);
    if (fs.existsSync(settingsPath)) {
      zipEntries.push({ name: settingsName, data: fs.readFileSync(settingsPath) });
    }

    const iconName = manifest.icon ?? "icon.png";
    const iconPath = path.join(providerDir, iconName);
    if (fs.existsSync(iconPath)) {
      zipEntries.push({ name: iconName, data: fs.readFileSync(iconPath) });
    }

    const assetsDir = path.join(providerDir, "assets");
    if (fs.existsSync(assetsDir) && fs.statSync(assetsDir).isDirectory()) {
      for (const item of fs.readdirSync(assetsDir, { withFileTypes: true })) {
        if (item.isFile() && /\.(svg|png)$/i.test(item.name)) {
          zipEntries.push({
            name: `assets/${item.name}`,
            data: fs.readFileSync(path.join(assetsDir, item.name)),
          });
        }
      }
    }

    const envelopeValidation = validateEnvelope(
      zipEntries.map((e) => ({ name: e.name, size: e.data.length })),
      manifest
    );
    if (!envelopeValidation.valid) {
      throw new Error(
        `Invalid package envelope for '${manifest.id}':\n${envelopeValidation.errors.join("\n")}`
      );
    }

    const zipBuffer = createZipBuffer(zipEntries);
    const zpkPath = path.join(outDistDir, `${manifest.id}.zpk`);
    fs.writeFileSync(zpkPath, zipBuffer);

    const sha256 = crypto.createHash("sha256").update(zipBuffer).digest("hex");
    console.log(
      `[zenith-sdk package] ${manifest.id} -> ${zpkPath} (${(zipBuffer.length / 1024).toFixed(1)} KiB | sha256:${sha256.slice(0, 12)})`
    );
    results.push({ id: manifest.id, zpkPath, sha256, sizeBytes: zipBuffer.length });
  }

  return results;
}

export interface VerifiedPackage {
  zpkPath: string;
  manifest: PluginManifest;
  entries: ZipEntryInfo[];
}

export function verifySinglePackage(zpkPath: string): VerifiedPackage {
  const buf = fs.readFileSync(zpkPath);
  const entries = readZipEntries(buf);

  const names = entries.map((e) => e.name);
  if (new Set(names).size !== names.length) {
    throw new Error(`${path.basename(zpkPath)}: Duplicate ZIP entries are not allowed`);
  }

  const manifestEntry = entries.find((e) => e.name === "manifest.json");
const CANONICAL_SETTING_TYPES = new Set([
  "TEXT",
  "PASSWORD",
  "URL",
  "BOOLEAN",
  "SELECT",
  "MIRROR_LIST",
  "ACTION",
  "AUTH_FORM",
  "INFO",
]);

function validateCanonicalSettingsJson(raw: string, zpkName: string): void {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    throw new Error(`${zpkName}: settings.json is not valid JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
  if (!Array.isArray(parsed)) {
    throw new Error(`${zpkName}: settings.json must be a top-level JSON array of setting specs`);
  }
  const seenKeys = new Set<string>();
  for (let i = 0; i < parsed.length; i++) {
    const item = parsed[i];
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`${zpkName}: settings.json[${i}] must be an object`);
    }
    const rec = item as Record<string, unknown>;
    if (typeof rec.key !== "string" || !/^[a-z0-9_]+$/.test(rec.key)) {
      throw new Error(`${zpkName}: settings.json[${i}].key must be lowercase snake_case`);
    }
    if (seenKeys.has(rec.key)) {
      throw new Error(`${zpkName}: settings.json contains duplicate key '${rec.key}'`);
    }
    seenKeys.add(rec.key);
    if (typeof rec.label !== "string" || !rec.label.trim()) {
      throw new Error(`${zpkName}: settings.json[${i}] ('${rec.key}') must have a non-empty 'label'`);
    }
    if (typeof rec.type !== "string" || !CANONICAL_SETTING_TYPES.has(rec.type)) {
      throw new Error(
        `${zpkName}: settings.json[${i}] ('${rec.key}') has non-canonical type '${String(rec.type)}' (expected one of ${Array.from(CANONICAL_SETTING_TYPES).join(", ")})`
      );
    }
  }
}

  if (!manifestEntry) {
    throw new Error(`${path.basename(zpkPath)}: Missing manifest.json`);
  }

  const manifestRaw = extractZipEntry(buf, manifestEntry).toString("utf-8");
  const manifest = JSON.parse(manifestRaw) as PluginManifest;

  const validation = validateEnvelope(
    entries.map((e) => ({ name: e.name, size: e.size })),
    manifest
  );
  if (!validation.valid) {
    throw new Error(`${path.basename(zpkPath)}: Envelope validation failed:\n${validation.errors.join("\n")}`);
  }

  const settingsEntry = entries.find((e) => e.name === "settings.json");
  if (settingsEntry) {
    const settingsRaw = extractZipEntry(buf, settingsEntry).toString("utf-8");
    validateCanonicalSettingsJson(settingsRaw, path.basename(zpkPath));
  }

  return { zpkPath, manifest, entries };
}

export function verifyPackages(targetPath: string): VerifiedPackage[] {
  const resolved = path.resolve(targetPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Target path does not exist: ${resolved}`);
  }

  const stat = fs.statSync(resolved);
  const zpkFiles = stat.isDirectory()
    ? fs
        .readdirSync(resolved)
        .filter((f) => f.endsWith(".zpk"))
        .sort()
        .map((f) => path.join(resolved, f))
    : [resolved];

  if (zpkFiles.length === 0) {
    throw new Error(`No .zpk files found in ${resolved}`);
  }

  const verified: VerifiedPackage[] = [];
  for (const file of zpkFiles) {
    const res = verifySinglePackage(file);
    console.log(
      `[zenith-sdk verify] ${path.basename(file)} (${res.manifest.name} v${res.manifest.version}) -> VALID`
    );
    verified.push(res);
  }
  return verified;
}

export interface IndexOptions {
  repoDir: string;
  output: string;
  baseUrl?: string;
  artifactBaseUrl?: string;
  repoName?: string;
  repoDesc?: string;
  repoIcon?: string;
}

export function generateRepoIndex(options: IndexOptions): { count: number; outputPath: string } {
  const repoDir = path.resolve(options.repoDir);
  fs.mkdirSync(repoDir, { recursive: true });

  const iconsDir = path.join(repoDir, "icons");
  fs.mkdirSync(iconsDir, { recursive: true });

  const baseUrl = (options.baseUrl ?? "").replace(/\/+$/, "");
  const artifactBaseUrl = (options.artifactBaseUrl ?? options.baseUrl ?? "").replace(/\/+$/, "");
  const zpkFiles = fs
    .readdirSync(repoDir)
    .filter((f) => f.endsWith(".zpk"))
    .sort()
    .map((f) => path.join(repoDir, f));

  // Copy repository icon if found in cwd or repo root
  const repoIconCandidates = [
    path.resolve("icon.png"),
    path.join(repoDir, "icon.png"),
    path.resolve(repoDir, "..", "..", "icon.png"),
  ];
  for (const candidate of repoIconCandidates) {
    const dest = path.join(repoDir, "icon.png");
    if (fs.existsSync(candidate) && path.resolve(candidate) !== path.resolve(dest)) {
      fs.copyFileSync(candidate, dest);
      break;
    }
  }

  const providers: Record<string, any>[] = [];

  for (const zpkPath of zpkFiles) {
    const verified = verifySinglePackage(zpkPath);
    const manifest = verified.manifest as PluginManifest & Record<string, any>;
    const zpkBuf = fs.readFileSync(zpkPath);
    const sha256 = crypto.createHash("sha256").update(zpkBuf).digest("hex");
    const zpkFileName = path.basename(zpkPath);
    const artifactUrl = artifactBaseUrl ? `${artifactBaseUrl}/${zpkFileName}` : zpkFileName;

    const iconName = manifest.icon ?? "icon.png";
    const iconEntry = verified.entries.find((e) => e.name === iconName);
    let entryIconUrl: string | undefined;
    if (iconEntry && manifest.id) {
      const iconExt = path.extname(iconName).toLowerCase() || ".png";
      const iconFileName = `${manifest.id}${iconExt}`;
      const iconTarget = path.join(iconsDir, iconFileName);
      // Remove stale icon with a different extension so old PNGs don't linger next to new SVGs
      for (const oldExt of [".png", ".svg", ".webp"]) {
        if (oldExt !== iconExt) {
          const stalePath = path.join(iconsDir, `${manifest.id}${oldExt}`);
          if (fs.existsSync(stalePath)) fs.unlinkSync(stalePath);
        }
      }
      fs.writeFileSync(iconTarget, extractZipEntry(zpkBuf, iconEntry));
      entryIconUrl = baseUrl ? `${baseUrl}/icons/${iconFileName}` : `icons/${iconFileName}`;
    }

    const artifact = { url: artifactUrl, sha256 };
    const i18n = manifest.i18n && Object.keys(manifest.i18n).length > 0 ? manifest.i18n : undefined;

    providers.push({
      id: manifest.id,
      name: manifest.name ?? "",
      version: manifest.version ?? "0.1.0",
      author: manifest.author ?? null,
      supportedModes: manifest.supportedModes ?? [],
      capabilities: manifest.capabilities ?? [],
      icon: entryIconUrl ?? manifest.icon ?? null,
      homepage: manifest.homepage ?? null,
      description: manifest.description ?? "",
      pros: manifest.pros ?? [],
      cons: manifest.cons ?? [],
      highlights: manifest.highlights ?? [],
      badges: manifest.badges ?? [],
      contentTypes: manifest.contentTypes ?? [],
      targetLanguages: manifest.targetLanguages ?? [],
      isNsfw: manifest.isNsfw ?? false,
      ...(i18n ? { i18n } : {}),
      artifact,
    });
  }

  const catalog = {
    version: 2,
    name: options.repoName || "Zenith Community Repository",
    description: options.repoDesc || "Официальный репозиторий плагинов сообщества Zenith",
    icon: options.repoIcon || (baseUrl ? `${baseUrl}/icon.png` : "icon.png"),
    providers,
  };

  const outputPath = path.resolve(options.output);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const serialized = JSON.stringify(catalog, null, 2);
  fs.writeFileSync(outputPath, serialized, "utf-8");

  console.log(`[zenith-sdk index] Generated catalog with ${providers.length} provider(s) -> ${outputPath}`);
  return { count: providers.length, outputPath };
}

export interface InitOptions {
  targetDir: string;
  id?: string;
  name?: string;
  capabilities?: string[];
  force?: boolean;
}

export function initProvider(options: InitOptions): string {
  const dir = path.resolve(options.targetDir);
  const manifestPath = path.join(dir, "manifest.json");
  if (fs.existsSync(manifestPath) && !options.force) {
    throw new Error(`Directory already contains manifest.json: ${dir} (pass --force to overwrite)`);
  }

  const rawId = (options.id ?? path.basename(dir)).toLowerCase().replace(/[^a-z0-9._-]+/g, "_");
  const id = rawId.replace(/^[._-]+|[._-]+$/g, "") || "my_provider";
  const name = options.name ?? id.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const capabilities =
    options.capabilities && options.capabilities.length > 0
      ? options.capabilities.map((c) => c.trim().toUpperCase()).filter(Boolean)
      : ["CATALOG", "MEDIA_SOURCE"];

  fs.mkdirSync(path.join(dir, "src"), { recursive: true });
  fs.mkdirSync(path.join(dir, "test"), { recursive: true });

  const manifest = {
    id,
    name,
    version: "0.1.0",
    sdkVersion: "0.1.0",
    packageFormat: "zpk",
    moduleApiVersion: "1.0.0",
    entrypoint: "index.js",
    description: `${name} provider for Zenith`,
    capabilities,
    hosts: ["api.example.com"],
    entry: { js: "index.js" },
    settings: "settings.json",
  };

  const settings = [
    {
      key: "mirror",
      label: "API Mirror",
      type: "MIRROR_LIST",
      default: "https://api.example.com",
      mirrors: ["https://api.example.com"],
    },
  ];

  const pkg = {
    name: `zenith-provider-${id}`,
    version: "0.1.0",
    type: "module",
    scripts: {
      typecheck: "tsc --noEmit",
      test: "vitest run",
      build: "tsc --noEmit && zenith-sdk build",
      "build:dev": "zenith-sdk build --dev",
      package: "npm run build && zenith-sdk package --out dist",
      verify: "zenith-sdk verify dist",
      run: "zenith-sdk run",
    },
    dependencies: {
      "@zenith-anime/sdk": "^0.1.0",
    },
    devDependencies: {
      "@types/node": "^22.10.0",
      esbuild: "^0.25.0",
      typescript: "^5.7.0",
      vitest: "^3.0.0",
    },
  };

  const tsconfig = {
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      strict: true,
      skipLibCheck: true,
      noEmit: true,
    },
    include: ["src/**/*.ts", "test/**/*.ts"],
  };

  const indexTs = `import { defineProvider } from "@zenith-anime/sdk/provider";
import { runTest } from "@zenith-anime/sdk/utils";

export default defineProvider({
  async test(context) {
    return runTest(async () => {
      const mirror = await context.getMirror("https://api.example.com");
      const res = await context.fetch(mirror);
      return {
        ok: res.ok,
        message: res.ok ? \`Reachable: \${mirror}\` : \`HTTP \${res.status}\`,
      };
    });
  },

  async getSearch(query, page, pageSize, context) {
    return { items: [], hasNextPage: false };
  },
});
`;

  const testTs = `import { describe, it, expect } from "vitest";
import providerExport from "../src/index.js";
import { createTestContext } from "@zenith-anime/sdk/testing";

describe("${name}", () => {
  it("passes test() probe", async () => {
    const context = createTestContext({
      settings: { mirror: "https://api.example.com" },
      routes: {
        "https://api.example.com": "OK",
      },
    });
    const res = await providerExport.definition.test!(context);
    expect(res.success).toBe(true);
  });
});
`;

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf-8");
  fs.writeFileSync(path.join(dir, "settings.json"), JSON.stringify(settings, null, 2) + "\n", "utf-8");
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(pkg, null, 2) + "\n", "utf-8");
  fs.writeFileSync(path.join(dir, "tsconfig.json"), JSON.stringify(tsconfig, null, 2) + "\n", "utf-8");
  fs.writeFileSync(path.join(dir, ".gitignore"), "node_modules/\ndist/\n", "utf-8");
  fs.writeFileSync(path.join(dir, "src", "index.ts"), indexTs, "utf-8");
  fs.writeFileSync(path.join(dir, "test", "provider.test.ts"), testTs, "utf-8");

  console.log(`[zenith-sdk init] Created provider '${id}' in ${dir}`);
  return dir;
}

export function isHostAllowed(host: string, allowList: readonly string[]): boolean {
  const normalizedHost = host.trim().toLowerCase();
  if (!allowList || allowList.length === 0) return false;
  for (const rawPattern of allowList) {
    const pattern = rawPattern.trim().toLowerCase();
    if (!pattern) continue;
    if (pattern.startsWith("*.")) {
      const suffix = pattern.slice(1);
      if (normalizedHost.endsWith(suffix) && normalizedHost.length > suffix.length) {
        return true;
      }
    } else if (normalizedHost === pattern) {
      return true;
    }
  }
  return false;
}

export interface RunOptions {
  dir?: string;
  operation: string;
  query?: string;
  id?: string;
  url?: string;
  page?: number;
  pageSize?: number;
  settings?: Record<string, string>;
  payload?: string;
  rebuild?: boolean;
  timeoutMs?: number;
}

export async function runProviderOperation(
  options: RunOptions
): Promise<{ response: any; latencyMs: number }> {
  const dir = path.resolve(options.dir ?? ".");
  const manifestPath = path.join(dir, "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`manifest.json not found in ${dir}`);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8")) as PluginManifest;
  const entrypoint = manifest.entrypoint ?? "index.js";
  const bundlePath = path.join(dir, "dist", entrypoint);

  if (options.rebuild || !fs.existsSync(bundlePath)) {
    await buildProviders({ dir, dev: true });
  }

  const settings: Record<string, string> = {};
  const settingsPath = path.join(dir, manifest.settings ?? "settings.json");
  if (fs.existsSync(settingsPath)) {
    const rawSettings = JSON.parse(fs.readFileSync(settingsPath, "utf-8"));
    if (Array.isArray(rawSettings)) {
      for (const item of rawSettings) {
        const key = item?.key;
        const val = item?.default ?? item?.defaultValue;
        if (typeof key === "string" && val !== undefined && val !== null) {
          settings[key] = String(val);
        }
      }
    }
  }
  Object.assign(settings, options.settings ?? {});

  const allowedHosts = manifest.hosts ?? [];
  const storage = new Map<string, string>();
  const timeoutMs = options.timeoutMs ?? 15_000;

  const sandbox: Record<string, any> = {
    console,
    URL,
    URLSearchParams,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    ArrayBuffer,
    DataView,
    setTimeout,
    clearTimeout,
    Date,
    Math,
    JSON,
    Promise,
    Error,
    RegExp,
    Map,
    Set,
    WeakMap,
    WeakSet,
    Symbol,
    Proxy,
    Reflect,
    atob: globalThis.atob,
    btoa: globalThis.btoa,
    __zenith_provider_id: manifest.id,
    __zenith_host_locale: "en",
    __zenith_host_get_setting: async (key: string) => settings[key] ?? null,
    __zenith_host_set_setting: async (key: string, value: string) => {
      settings[key] = value;
    },
    __zenith_host_get_mirror: async () => settings["mirror"] ?? settings["base_url"] ?? "",
    __zenith_host_storage_get: async (key: string) => storage.get(key) ?? null,
    __zenith_host_storage_set: async (key: string, value: string) => {
      storage.set(key, value);
    },
    __zenith_host_storage_del: async (key: string) => {
      storage.delete(key);
    },
    __zenith_host_storage_clear: async () => {
      storage.clear();
    },
    __zenith_host_log: (level: string, message: string) => {
      if (level === "ERROR" || level === "WARN") {
        console.error(`[${level}] ${message}`);
      }
    },
    __zenith_host_fetch: async (reqJson: string) => {
      const req = JSON.parse(reqJson) as {
        url: string;
        method?: string;
        headers?: Record<string, string>;
        body?: string;
        bodyBase64?: string;
        timeoutMillis?: number;
        followRedirects?: boolean;
        responseType?: "text" | "base64";
      };
      const parsedUrl = new URL(req.url);
      if (!isHostAllowed(parsedUrl.hostname, allowedHosts)) {
        throw new Error(
          `Blocked request to undeclared host '${parsedUrl.hostname}' (allowed: ${allowedHosts.join(", ")})`
        );
      }
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), req.timeoutMillis ?? timeoutMs);
      try {
        const res = await fetch(req.url, {
          method: req.method ?? "GET",
          headers: req.headers,
          body: req.bodyBase64 ? Buffer.from(req.bodyBase64, "base64") : req.body,
          redirect: req.followRedirects === false ? "manual" : "follow",
          signal: controller.signal,
        });
        const headers: Record<string, string> = {};
        res.headers.forEach((v, k) => {
          headers[k] = v;
        });
        const setCookies =
          typeof (res.headers as any).getSetCookie === "function"
            ? (res.headers as any).getSetCookie()
            : [];
        if (req.responseType === "base64") {
          const buf = Buffer.from(await res.arrayBuffer());
          return JSON.stringify({
            statusCode: res.status,
            headers,
            setCookies,
            body: "",
            bodyBase64: buf.toString("base64"),
          });
        }
        return JSON.stringify({
          statusCode: res.status,
          headers,
          setCookies,
          body: await res.text(),
        });
      } finally {
        clearTimeout(timer);
      }
    },
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(bundlePath, "utf-8"), sandbox, { filename: bundlePath });

  if (typeof sandbox.__zenith_dispatch !== "function") {
    throw new Error(`Provider bundle '${bundlePath}' did not register __zenith_dispatch`);
  }

  let operationPayload: Record<string, unknown>;
  if (options.payload) {
    operationPayload = JSON.parse(options.payload);
  } else {
    const op = options.operation.toLowerCase();
    switch (op) {
      case "test":
        operationPayload = { kind: "Test" };
        break;
      case "probe":
      case "probestatus":
        operationPayload = { kind: "ProbeStatus" };
        break;
      case "search":
        operationPayload = {
          kind: "CatalogSearch",
          query: options.query ?? "",
          page: options.page ?? 1,
          pageSize: options.pageSize ?? 20,
        };
        break;
      case "filters":
        operationPayload = { kind: "CatalogFilters" };
        break;
      case "details":
        operationPayload = {
          kind: "CatalogDetails",
          mediaRef: { id: options.id ?? "1", title: options.query ?? "" },
        };
        break;
      case "home":
        operationPayload = { kind: "CatalogHomeSections" };
        break;
      case "sources":
        operationPayload = {
          kind: "MediaSources",
          mediaRef: { id: options.id ?? "1", title: options.query ?? "" },
        };
        break;
      case "resolve":
        operationPayload = {
          kind: "ResolveEpisode",
          episode: { number: 1, url: options.url ?? "" },
        };
        break;
      case "torrents":
        operationPayload = {
          kind: "TorrentSearch",
          mediaRef: { id: options.id ?? "1", title: options.query ?? "" },
        };
        break;
      case "subtitles":
        operationPayload = {
          kind: "SubtitleSearch",
          query: options.query ?? "",
          languages: "ru,en",
        };
        break;
      default:
        operationPayload = { kind: options.operation };
        break;
    }
  }

  const start = Date.now();
  const rawResult = await sandbox.__zenith_dispatch(JSON.stringify(operationPayload));
  const latencyMs = Date.now() - start;
  return { response: JSON.parse(rawResult), latencyMs };
}

function parseFlags(argv: string[]): { positional: string[]; flags: Record<string, string>; listFlags: Record<string, string[]> } {
  const positional: string[] = [];
  const flags: Record<string, string> = {};
  const listFlags: Record<string, string[]> = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        flags[key] = next;
        listFlags[key] = [...(listFlags[key] ?? []), next];
        i++;
      } else {
        flags[key] = "true";
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags, listFlags };
}

function parseKeyValues(values: string[] | undefined): Record<string, string> {
  if (!values) return {};
  const result: Record<string, string> = {};
  for (const raw of values) {
    for (const pair of raw.split(",").map((s) => s.trim()).filter(Boolean)) {
      const eqIdx = pair.indexOf("=");
      if (eqIdx > 0) {
        result[pair.slice(0, eqIdx).trim()] = pair.slice(eqIdx + 1).trim();
      }
    }
  }
  return result;
}

function parseDefineEnv(raw?: string): Record<string, string> {
  if (!raw) return {};
  return parseKeyValues([raw]);
}

export async function runCli(argv: string[]): Promise<number> {
  const [command, ...rest] = argv;
  const { positional, flags, listFlags } = parseFlags(rest);

  try {
    switch (command) {
      case "init": {
        const targetDir = positional[0] ?? flags.dir ?? ".";
        initProvider({
          targetDir,
          id: flags.id,
          name: flags.name,
          capabilities: flags.capabilities ? flags.capabilities.split(",") : undefined,
          force: flags.force === "true",
        });
        return 0;
      }
      case "build": {
        await buildProviders({
          dir: flags.dir,
          providersDir: flags["providers-dir"],
          defineEnv: parseDefineEnv(flags["define-env"]),
          dev: flags.dev === "true",
          sourcemap: flags.sourcemap === "true",
        });
        return 0;
      }
      case "run": {
        const operation = positional[0] ?? flags.op ?? "test";
        const { response, latencyMs } = await runProviderOperation({
          dir: flags.dir,
          operation,
          query: flags.query,
          id: flags.id,
          url: flags.url,
          page: flags.page ? Number.parseInt(flags.page, 10) : undefined,
          pageSize: flags["page-size"] ? Number.parseInt(flags["page-size"], 10) : undefined,
          settings: parseKeyValues(listFlags.setting),
          payload: flags.payload,
          rebuild: flags.rebuild === "true",
        });
        console.log(JSON.stringify(response, null, 2));
        console.error(`[zenith-sdk run] ${operation} finished in ${latencyMs}ms`);
        return response?.kind === "Success" ? 0 : 1;
      }
      case "package": {
        packageProviders({
          dir: flags.dir,
          providersDir: flags["providers-dir"],
          outDir: flags.out ?? (flags["providers-dir"] ? "build/distributions" : "dist"),
        });
        return 0;
      }
      case "verify": {
        const target = positional[0] ?? flags.dir ?? "build/distributions";
        verifyPackages(target);
        return 0;
      }
      case "index": {
        const repoDir = flags["repo-dir"] ?? "build/distributions";
        const output = flags.output ?? path.join(repoDir, "index.json");
        generateRepoIndex({
          repoDir,
          output,
          baseUrl: flags["base-url"],
          artifactBaseUrl: flags["artifact-base-url"],
          repoName: flags["repo-name"],
          repoDesc: flags["repo-desc"],
          repoIcon: flags["repo-icon"],
        });
        return 0;
      }
      default: {
        console.error(
          "Usage: zenith-sdk <init|build|run|package|verify|index> [options]\n" +
            "  init    <dir> [--id <id>] [--name <name>] [--capabilities A,B] [--force]\n" +
            "  build   [--dir <path>] [--providers-dir <path>] [--dev] [--sourcemap] [--define-env SYM=ENV,...]\n" +
            "  run     <test|probe|search|filters|details|home|sources|resolve|torrents|subtitles> [--dir <path>] [--query <q>] [--id <id>] [--url <url>] [--setting k=v]\n" +
            "  package [--dir <path>] [--providers-dir <path>] [--out <dir>]\n" +
            "  verify  <file.zpk | dir>\n" +
            "  index   --repo-dir <dir> --output <index.json> [--base-url <url>] [--artifact-base-url <url>]"
        );
        return 1;
      }
    }
  } catch (err) {
    console.error(`[zenith-sdk ${command ?? ""}] Error:`, err instanceof Error ? err.message : String(err));
    return 1;
  }
}
