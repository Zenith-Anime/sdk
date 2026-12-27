import { ProviderContext } from "./broker.js";
import { BookmarkSource, ImportContext } from "./bookmark-importer.js";
import { RawImportEntry } from "./models.js";

declare global {
  var __zenith_dispatch: ((requestJson: string) => Promise<string>) | undefined;
  var __zenith_provider_id: string | undefined;
}

export interface DispatchResponse {
  kind: "Success" | "Failed";
  value?: any;
  code?: string;
  message?: string;
}

const BLOB_CHUNK_BYTES = 16 * 1024;

function wrapValue(kind: string, payload: Record<string, unknown> = {}): Record<string, unknown> {
  return { kind, ...payload };
}

function stripBom(line: string): string {
  return line.startsWith("\uFEFF") ? line.slice(1) : line;
}

function detectCsvDelimiter(headerLine: string): string {
  const semiCount = (headerLine.match(/;/g) || []).length;
  const commaCount = (headerLine.match(/,/g) || []).length;
  return semiCount > commaCount ? ";" : ",";
}

function parseCsvLine(line: string, delimiter: string = ","): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

class MemoryBookmarkSource implements BookmarkSource {
  constructor(private readonly lines: string[]) {}

  async readHeaderAndSample(maxLines: number): Promise<string[]> {
    return this.lines.slice(0, maxLines);
  }

  async *readCsvRows(): AsyncIterable<Record<string, string>> {
    if (this.lines.length === 0) return;
    const rawHeader = this.lines[0];
    if (!rawHeader) return;
    const headerLine = stripBom(rawHeader);
    const delimiter = detectCsvDelimiter(headerLine);
    const headers = parseCsvLine(headerLine, delimiter).map((h) => h.replace(/^"|"$/g, ""));
    for (let i = 1; i < this.lines.length; i++) {
      const line = this.lines[i];
      if (!line || !line.trim()) continue;
      const values = parseCsvLine(line, delimiter).map((v) => v.replace(/^"|"$/g, ""));
      const row: Record<string, string> = {};
      for (let j = 0; j < headers.length; j++) {
        const h = headers[j];
        if (h) row[h] = values[j] ?? "";
      }
      yield row;
    }
  }

  async *readLines(): AsyncIterable<string> {
    for (const line of this.lines) yield line;
  }

  async readText(): Promise<string> {
    return this.lines.join("\n");
  }
}

class HostBlobBookmarkSource implements BookmarkSource {
  constructor(
    private readonly transferId: string,
    private readonly sizeBytes: number,
    private readonly sha256?: string
  ) {}

  async readHeaderAndSample(maxLines: number): Promise<string[]> {
    const out: string[] = [];
    for await (const line of this.readLines()) {
      out.push(line);
      if (out.length >= maxLines) break;
    }
    return out;
  }

  async *readCsvRows(): AsyncIterable<Record<string, string>> {
    let headers: string[] | null = null;
    let delimiter = ",";
    for await (const line of this.readLines()) {
      if (headers === null) {
        const headerLine = stripBom(line);
        delimiter = detectCsvDelimiter(headerLine);
        headers = parseCsvLine(headerLine, delimiter).map((h) => h.replace(/^"|"$/g, ""));
        continue;
      }
      if (!line.trim()) continue;
      const values = parseCsvLine(line, delimiter).map((v) => v.replace(/^"|"$/g, ""));
      const row: Record<string, string> = {};
      for (let j = 0; j < headers.length; j++) {
        const h = headers[j];
        if (h) row[h] = values[j] ?? "";
      }
      yield row;
    }
  }

  async *readLines(): AsyncIterable<string> {
    const reader = globalThis.__zenith_host_blob_read_chunk;
    if (typeof reader !== "function") {
      throw new Error("Host blob reader is not available");
    }
    let offset = 0;
    let remainder = "";
    while (true) {
      const raw = await reader(this.transferId, offset, BLOB_CHUNK_BYTES, offset === 0 ? this.sha256 : undefined);
      const chunk = JSON.parse(raw) as { text: string; nextOffset: number; eof: boolean };
      const combined = remainder + chunk.text;
      const parts = combined.split(/\r?\n/);
      remainder = chunk.eof ? "" : parts.pop() ?? "";
      for (const line of parts) yield line;
      offset = chunk.nextOffset;
      if (chunk.eof) {
        if (this.sizeBytes >= 0 && offset !== this.sizeBytes) {
          throw new Error(`Blob size mismatch: expected ${this.sizeBytes}, got ${offset}`);
        }
        if (remainder.length > 0) yield remainder;
        break;
      }
    }
  }

  async readText(): Promise<string> {
    const lines: string[] = [];
    for await (const line of this.readLines()) lines.push(line);
    return lines.join("\n");
  }
}

function normalizeFilters(rawGroups: unknown): Array<Record<string, unknown>> {
  if (!Array.isArray(rawGroups)) return [];
  return rawGroups.map((group: any) => ({
    ...group,
    filters: Array.isArray(group?.filters)
      ? group.filters.map((filter: any) => {
          const discriminator = filter?.kind ?? filter?.type ?? "select";
          const rest = { ...filter };
          delete rest.type;
          return { ...rest, kind: discriminator };
        })
      : [],
  }));
}

export async function handleZenithDispatch(requestJson: string): Promise<string> {
  try {
    const op = JSON.parse(requestJson);
    const opType = String(op.kind ?? "").replace(/^.*[.$]/, "");
    const provider = globalThis.__zenith_provider;
    const importer = globalThis.__zenith_bookmark_importer;
    const providerId = globalThis.__zenith_provider_id ?? op.providerId ?? "quickjs-provider";
    const context = new ProviderContext(providerId, op.settings ?? {});

    let resultValue: any = null;

    switch (opType) {
      case "Initialize": {
        if (typeof provider?.initialize === "function") {
          await provider.initialize(op.manifest ?? ({ id: providerId } as any), context);
        }
        resultValue = wrapValue("UnitResult");
        break;
      }

      case "Dispose": {
        if (typeof provider?.dispose === "function") {
          await provider.dispose();
        }
        resultValue = wrapValue("UnitResult");
        break;
      }

      case "Test": {
        if (!provider?.test) {
          resultValue = wrapValue("Test", {
            result: { kind: "Success", message: "Provider ready", latencyMs: 0 },
          });
        } else {
          const res = await provider.test(context);
          const message = res.message || ("error" in res ? res.error : "OK");
          resultValue = wrapValue("Test", {
            result: res.success
              ? { kind: "Success", message, latencyMs: res.latencyMs ?? 0 }
              : { kind: "Failure", error: message, message: res.message ?? null },
          });
        }
        break;
      }

      case "ProbeStatus": {
        const res = provider?.probeStatus
          ? await provider.probeStatus(context)
          : { status: "OK", details: {}, latencyMs: null };
        resultValue = wrapValue("Status", {
          result: {
            status: res.status ?? (res.isOperational === false ? "DEGRADED" : "OK"),
            details: res.details ?? {},
            latencyMs: res.latencyMs ?? null,
          },
        });
        break;
      }

      case "ExecuteAction": {
        const res = provider?.executeAction
          ? await provider.executeAction(op.actionId ?? "", context)
          : `Action ${op.actionId ?? ""} is not supported`;
        resultValue = wrapValue("ActionResult", { result: res });
        break;
      }

      case "OAuthCallback": {
        if (!provider?.onOAuthCallback) {
          throw new Error("OAuth callback not implemented by provider");
        }
        const res = await provider.onOAuthCallback(op.params ?? {}, context);
        resultValue = wrapValue("ActionResult", { result: res });
        break;
      }

      case "GetAccountProfile": {
        const profile = provider?.getAccountProfile
          ? await provider.getAccountProfile(context)
          : { isAuthenticated: false };
        resultValue = wrapValue("AccountProfileResult", { result: profile });
        break;
      }

      case "Authenticate": {
        if (!provider?.authenticate) {
          throw new Error("authenticate() is not implemented by provider");
        }
        const profile = await provider.authenticate(op.method, op.payload ?? {}, context);
        resultValue = wrapValue("AccountProfileResult", { result: profile });
        break;
      }

      case "Logout": {
        if (provider?.logout) {
          await provider.logout(context);
        }
        resultValue = wrapValue("UnitResult");
        break;
      }

      case "ResolveTranslations": {
        if (!provider?.resolveTranslations) {
          throw new Error("Balancer capability not implemented by provider");
        }
        const translations = await provider.resolveTranslations(op.rawNames ?? [], context);
        resultValue = wrapValue("BalancedTranslations", { translations: translations ?? {} });
        break;
      }

      case "CatalogCharacter": {
        if (!provider?.getCharacter) {
          throw new Error("Catalog character details not implemented by provider");
        }
        const id = String(op.id);
        const result = await provider.getCharacter(id, context);
        if (!result) throw new Error(`Character ${id} not found`);
        resultValue = wrapValue("CatalogCharacterResult", {
          result: {
            ...result,
            id: String(result.id),
            animes: Array.isArray(result.animes)
              ? result.animes.map((a: any) => ({ ...a, id: String(a.id) }))
              : [],
            seiyuu: Array.isArray(result.seiyuu)
              ? result.seiyuu.map((s: any) => ({ ...s, id: String(s.id) }))
              : [],
          },
        });
        break;
      }

      case "CatalogPerson": {
        if (!provider?.getPerson) {
          throw new Error("Catalog person details not implemented by provider");
        }
        const id = String(op.id);
        const result = await provider.getPerson(id, context);
        if (!result) throw new Error(`Person ${id} not found`);
        resultValue = wrapValue("CatalogPersonResult", {
          result: {
            ...result,
            id: String(result.id),
            voiceRoles: Array.isArray(result.voiceRoles)
              ? result.voiceRoles.map((r: any) => ({
                  ...r,
                  characterId: String(r.characterId),
                  animeId: String(r.animeId),
                }))
              : [],
            works: Array.isArray(result.works)
              ? result.works.map((w: any) => ({ ...w, animeId: String(w.animeId) }))
              : [],
          },
        });
        break;
      }

      case "CatalogManga": {
        if (!provider?.getManga) {
          throw new Error("Catalog manga details not implemented by provider");
        }
        const id = String(op.id);
        const result = await provider.getManga(id, context);
        if (!result) throw new Error(`Manga ${id} not found`);
        resultValue = wrapValue("CatalogMangaResult", {
          result: { ...result, id: String(result.id) },
        });
        break;
      }

      case "CatalogSearch": {
        if (!provider?.getSearch) {
          throw new Error("Catalog search capability not implemented by provider");
        }
        const result = await provider.getSearch(
          op.query ?? "",
          op.page ?? 1,
          op.pageSize ?? 20,
          context,
          op.filters ?? {}
        );
        resultValue = wrapValue("CatalogSearch", { result });
        break;
      }

      case "CatalogFilters": {
        const rawGroups = provider?.getFilters ? await provider.getFilters(context) : [];
        resultValue = wrapValue("CatalogFilterList", { groups: normalizeFilters(rawGroups) });
        break;
      }

      case "CatalogContentPolicy": {
        const policy = provider?.getContentPolicy
          ? await provider.getContentPolicy(context)
          : { supportsAgeRating: false, ratingTiers: [], supportsAdultToggle: false };
        resultValue = wrapValue("CatalogContentPolicy", policy as unknown as Record<string, unknown>);
        break;
      }

      case "CatalogDetails": {
        if (!provider?.getDetails) {
          throw new Error("Catalog details capability not implemented by provider");
        }
        const result = await provider.getDetails(op.mediaRef, context);
        resultValue = wrapValue("CatalogDetails", { result });
        break;
      }

      case "CatalogHomeSections": {
        const result = provider?.getHomeSections ? await provider.getHomeSections(context) : [];
        resultValue = wrapValue("CatalogSections", { result });
        break;
      }

      case "CatalogRelated": {
        const result = provider?.getRelated ? await provider.getRelated(op.mediaRef, context) : [];
        resultValue = wrapValue("CatalogItems", { result });
        break;
      }

      case "MediaSources": {
        const result = provider?.getSources ? await provider.getSources(op.mediaRef, context, op.episodeNumber) : [];
        resultValue = wrapValue("VideoSources", { result });
        break;
      }

      case "ResolveEpisode": {
        if (provider?.resolveEpisode) {
          const result = await provider.resolveEpisode(op.episode, context);
          resultValue = wrapValue("MediaStreams", { result });
        } else {
          const url = op.episode?.url ?? "";
          const result = url ? [{ url, quality: "Auto", isHls: url.includes(".m3u8") }] : [];
          resultValue = wrapValue("MediaStreams", { result });
        }
        break;
      }

      case "TorrentSearch": {
        const result = provider?.searchTorrents ? await provider.searchTorrents(op.mediaRef, context) : [];
        resultValue = wrapValue("TorrentSources", { result });
        break;
      }

      case "SubtitleSearch": {
        const raw = provider?.searchSubtitles
          ? await provider.searchSubtitles(
              op.query ?? op.mediaRef?.title ?? "",
              op.languages ?? "ru,en",
              op.episodeNumber ?? null,
              op.seasonNumber ?? null,
              context
            )
          : [];
        const result = Array.isArray(raw)
          ? raw.map((s: any) => ({ ...s, fileId: String(s.fileId ?? "") }))
          : [];
        resultValue = wrapValue("Subtitles", { result });
        break;
      }

      case "SubtitleDownloadLink": {
        const url = provider?.getSubtitleDownloadLink
          ? await provider.getSubtitleDownloadLink(String(op.fileId ?? ""), context)
          : null;
        resultValue = wrapValue("DownloadLink", { url });
        break;
      }

      case "SkipTimes": {
        const result = provider?.getSkipTimes
          ? await provider.getSkipTimes(
              op.mediaRef,
              op.episodeNumber ?? 1,
              op.episodeLength ?? null,
              op.translationName ?? null,
              context
            )
          : [];
        resultValue = wrapValue("SkipTimes", { result });
        break;
      }

      case "Poster": {
        const url = provider?.getPoster ? await provider.getPoster(op.mediaRef, context) : null;
        resultValue = wrapValue("Poster", { url });
        break;
      }

      case "StreamCanExtract": {
        const value = provider?.canExtractStream
          ? await provider.canExtractStream(op.extractorName, op.url, context)
          : false;
        resultValue = wrapValue("BooleanResult", { value });
        break;
      }

      case "StreamExtract": {
        const result = provider?.extractStream
          ? await provider.extractStream(op.extractorName, op.url, op.referer ?? null, context)
          : [];
        resultValue = wrapValue("MediaStreams", { result });
        break;
      }

      case "EpisodeWatched": {
        if (provider?.onEpisodeWatched) {
          await provider.onEpisodeWatched(op.mediaRef, op.episode ?? 1, context);
        }
        resultValue = wrapValue("UnitResult");
        break;
      }

      case "SyncStatus": {
        if (provider?.syncStatus) {
          await provider.syncStatus(op.mediaRef, op.status, context);
        }
        resultValue = wrapValue("UnitResult");
        break;
      }

      case "GetUserMediaStatus": {
        const entry = provider?.getUserMediaStatus
          ? await provider.getUserMediaStatus(op.mediaRef, context)
          : null;
        resultValue = wrapValue("UserMediaStatusResult", { entry });
        break;
      }

      case "UpdateUserMediaEntry": {
        if (provider?.updateUserMediaEntry) {
          await provider.updateUserMediaEntry(op.mediaRef, op.entry, context);
        }
        resultValue = wrapValue("UnitResult");
        break;
      }

      case "PullUserLibrary": {
        const result = provider?.pullUserLibrary
          ? await provider.pullUserLibrary(op.status ?? null, op.page ?? 1, context)
          : { items: [], hasNextPage: false };
        resultValue = wrapValue("UserLibraryResult", { result });
        break;
      }

      case "ImportPreview": {
        if (!importer?.preview) {
          throw new Error("Bookmark importer preview not implemented");
        }
        const source = new MemoryBookmarkSource(op.sampleLines ?? []);
        const importCtx: ImportContext = { bookmark: (c) => c, logger: context.logger };
        const result = await importer.preview(source, importCtx);
        resultValue = wrapValue("ImportPreview", { result });
        break;
      }

      case "ImportBackup":
      case "ImportReadBatch": {
        if (!importer?.readBookmarks) {
          throw new Error("Bookmark importer readBookmarks not implemented");
        }
        const source: BookmarkSource =
          op.input?.transferId && typeof globalThis.__zenith_host_blob_read_chunk === "function"
            ? new HostBlobBookmarkSource(op.input.transferId, Number(op.input.sizeBytes ?? -1), op.input.sha256)
            : new MemoryBookmarkSource(
                Array.isArray(op.lines)
                  ? op.lines
                  : Array.isArray(op.sampleLines)
                    ? op.sampleLines
                    : typeof op.content === "string"
                      ? op.content.split(/\r?\n/)
                      : []
              );
        const importCtx: ImportContext = { bookmark: (c) => c, logger: context.logger };
        const raw = importer.readBookmarks(source, importCtx);
        const entries: RawImportEntry[] = [];
        if (Symbol.asyncIterator in Object(raw)) {
          for await (const b of raw as AsyncIterable<RawImportEntry>) entries.push(b);
        } else {
          entries.push(...(await (raw as Promise<RawImportEntry[]>)));
        }
        resultValue = wrapValue("ImportData", { result: { sourceName: providerId, entries } });
        break;
      }

      default:
        throw new Error(`Unsupported operation type: ${opType}`);
    }

    const response: DispatchResponse = { kind: "Success", value: resultValue };
    return JSON.stringify(response);
  } catch (err) {
    const response: DispatchResponse = {
      kind: "Failed",
      code: "PROVIDER_FAILURE",
      message: err instanceof Error ? err.message : String(err),
    };
    return JSON.stringify(response);
  }
}

if (typeof globalThis !== "undefined") {
  globalThis.__zenith_dispatch = handleZenithDispatch;
}
