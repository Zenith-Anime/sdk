/**
 * Standard Web polyfills for QuickJS runtime environment where atob and btoa
 * are not built-in.
 */
if (typeof globalThis !== "undefined") {
  const b64chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";

  if (typeof globalThis.atob === "undefined") {
    globalThis.atob = function (input: string): string {
      const str = String(input ?? "").replace(/[\t\n\f\r ]+/g, "").replace(/=+$/, "");
      if (str.length % 4 === 1) {
        throw new Error("Invalid character: the string to be decoded is not correctly encoded.");
      }
      let output = "";
      let bc = 0;
      let bs = 0;
      for (let idx = 0; idx < str.length; idx++) {
        const buffer = b64chars.indexOf(str.charAt(idx));
        if (buffer === -1) {
          throw new Error("Invalid character: the string to be decoded is not correctly encoded.");
        }
        bs = bc % 4 ? bs * 64 + buffer : buffer;
        if (bc++ % 4) {
          output += String.fromCharCode(255 & (bs >> ((-2 * bc) & 6)));
        }
      }
      return output;
    };
  }

  if (typeof globalThis.btoa === "undefined") {
    globalThis.btoa = function (input: string): string {
      const str = String(input ?? "");
      let output = "";
      for (
        let block = 0, charCode = 0, idx = 0, map = b64chars;
        str.charAt(idx | 0) || ((map = "="), idx % 1);
        output += map.charAt(63 & (block >> (8 - (idx % 1) * 8)))
      ) {
        charCode = str.charCodeAt((idx += 3 / 4));
        if (charCode > 0xff) {
          throw new Error("btoa failed: string contains character outside Latin1 range");
        }
        block = (block << 8) | charCode;
      }
      return output;
    };
  }

  if (typeof (globalThis as any).URLSearchParams === "undefined") {
    class PolyfillURLSearchParams {
      private entriesList: Array<[string, string]> = [];

      constructor(init?: string | Record<string, string> | Array<[string, string]> | PolyfillURLSearchParams) {
        if (!init) return;
        if (typeof init === "string") {
          const query = init.startsWith("?") ? init.slice(1) : init;
          if (!query) return;
          for (const part of query.split("&")) {
            if (!part) continue;
            const eqIdx = part.indexOf("=");
            const rawKey = eqIdx >= 0 ? part.slice(0, eqIdx) : part;
            const rawVal = eqIdx >= 0 ? part.slice(eqIdx + 1) : "";
            const decode = (s: string) => {
              try {
                return decodeURIComponent(s.replace(/\+/g, " "));
              } catch {
                return s;
              }
            };
            this.entriesList.push([decode(rawKey), decode(rawVal)]);
          }
        } else if (Array.isArray(init)) {
          for (const [k, v] of init) {
            this.entriesList.push([String(k), String(v)]);
          }
        } else if (init instanceof PolyfillURLSearchParams) {
          for (const [k, v] of init.entriesList) {
            this.entriesList.push([k, v]);
          }
        } else if (typeof init === "object") {
          for (const [k, v] of Object.entries(init)) {
            this.entriesList.push([String(k), String(v)]);
          }
        }
      }

      append(name: string, value: string): void {
        this.entriesList.push([String(name), String(value)]);
      }

      delete(name: string): void {
        const key = String(name);
        this.entriesList = this.entriesList.filter(([k]) => k !== key);
      }

      get(name: string): string | null {
        const key = String(name);
        const found = this.entriesList.find(([k]) => k === key);
        return found ? found[1] : null;
      }

      getAll(name: string): string[] {
        const key = String(name);
        return this.entriesList.filter(([k]) => k === key).map(([, v]) => v);
      }

      has(name: string): boolean {
        const key = String(name);
        return this.entriesList.some(([k]) => k === key);
      }

      set(name: string, value: string): void {
        const key = String(name);
        const val = String(value);
        let replaced = false;
        const next: Array<[string, string]> = [];
        for (const [k, v] of this.entriesList) {
          if (k === key) {
            if (!replaced) {
              next.push([key, val]);
              replaced = true;
            }
          } else {
            next.push([k, v]);
          }
        }
        if (!replaced) next.push([key, val]);
        this.entriesList = next;
      }

      entries(): IterableIterator<[string, string]> {
        return this.entriesList[Symbol.iterator]();
      }

      keys(): IterableIterator<string> {
        return this.entriesList.map(([k]) => k)[Symbol.iterator]();
      }

      values(): IterableIterator<string> {
        return this.entriesList.map(([, v]) => v)[Symbol.iterator]();
      }

      forEach(callback: (value: string, key: string, parent: PolyfillURLSearchParams) => void): void {
        for (const [k, v] of this.entriesList) {
          callback(v, k, this);
        }
      }

      [Symbol.iterator](): IterableIterator<[string, string]> {
        return this.entries();
      }

      toString(): string {
        return this.entriesList
          .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
          .join("&");
      }
    }

    (globalThis as any).URLSearchParams = PolyfillURLSearchParams;
  }

  if (typeof (globalThis as any).URL === "undefined") {
    class PolyfillURL {
      protocol: string;
      hostname: string;
      port: string;
      pathname: string;
      search: string;
      hash: string;
      searchParams: any;

      constructor(input: string, base?: string) {
        let raw = String(input ?? "").trim();
        if (base && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw)) {
          const baseUrl = new PolyfillURL(base);
          if (raw.startsWith("//")) {
            raw = `${baseUrl.protocol}${raw}`;
          } else if (raw.startsWith("/")) {
            raw = `${baseUrl.origin}${raw}`;
          } else {
            const basePath = baseUrl.pathname.replace(/[^/]*$/, "");
            raw = `${baseUrl.origin}${basePath}${raw}`;
          }
        }

        const match = /^([a-zA-Z][a-zA-Z0-9+.-]*:)\/\/([^/?#]*)([^?#]*)(\?[^#]*)?(#.*)?$/.exec(raw);
        if (!match) {
          throw new TypeError(`Invalid URL: ${input}`);
        }

        this.protocol = match[1].toLowerCase();
        const authority = match[2];
        const atIdx = authority.lastIndexOf("@");
        const hostPart = atIdx >= 0 ? authority.slice(atIdx + 1) : authority;
        const colonIdx = hostPart.lastIndexOf(":");
        if (colonIdx >= 0 && !hostPart.endsWith("]")) {
          this.hostname = hostPart.slice(0, colonIdx).toLowerCase();
          this.port = hostPart.slice(colonIdx + 1);
        } else {
          this.hostname = hostPart.toLowerCase();
          this.port = "";
        }
        this.pathname = match[3] || "/";
        this.search = match[4] || "";
        this.hash = match[5] || "";
        this.searchParams = new (globalThis as any).URLSearchParams(this.search);
      }

      get host(): string {
        return this.port ? `${this.hostname}:${this.port}` : this.hostname;
      }

      get origin(): string {
        return `${this.protocol}//${this.host}`;
      }

      get href(): string {
        const sp = this.searchParams.toString();
        const searchStr = sp ? `?${sp}` : this.search;
        return `${this.origin}${this.pathname}${searchStr}${this.hash}`;
      }

      toString(): string {
        return this.href;
      }
    }

    (globalThis as any).URL = PolyfillURL;
  }

  if (typeof (globalThis as any).TextEncoder === "undefined") {
    class PolyfillTextEncoder {
      readonly encoding = "utf-8";

      encode(input: string = ""): Uint8Array {
        const str = String(input ?? "");
        const out: number[] = [];
        for (let i = 0; i < str.length; i++) {
          let code = str.charCodeAt(i);
          if (code < 0x80) {
            out.push(code);
          } else if (code < 0x800) {
            out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
          } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
            const next = str.charCodeAt(i + 1);
            if (next >= 0xdc00 && next <= 0xdfff) {
              code = 0x10000 + (((code - 0xd800) << 10) | (next - 0xdc00));
              i++;
              out.push(
                0xf0 | (code >> 18),
                0x80 | ((code >> 12) & 0x3f),
                0x80 | ((code >> 6) & 0x3f),
                0x80 | (code & 0x3f)
              );
            } else {
              out.push(0xef, 0xbf, 0xbd);
            }
          } else {
            out.push(
              0xe0 | (code >> 12),
              0x80 | ((code >> 6) & 0x3f),
              0x80 | (code & 0x3f)
            );
          }
        }
        return new Uint8Array(out);
      }
    }

    (globalThis as any).TextEncoder = PolyfillTextEncoder;
  }

  if (typeof (globalThis as any).TextDecoder === "undefined") {
    const CP1251_HIGH = [
      0x0402, 0x0403, 0x201a, 0x0453, 0x201e, 0x2026, 0x2020, 0x2021,
      0x20ac, 0x2030, 0x0409, 0x2039, 0x040a, 0x040c, 0x040b, 0x040f,
      0x0452, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014,
      0x0098, 0x2122, 0x0459, 0x203a, 0x045a, 0x045c, 0x045b, 0x045f,
      0x00a0, 0x040e, 0x045e, 0x0408, 0x00a4, 0x0490, 0x00a6, 0x00a7,
      0x0401, 0x00a9, 0x0404, 0x00ab, 0x00ac, 0x00ad, 0x00ae, 0x0407,
      0x00b0, 0x00b1, 0x0406, 0x0456, 0x0491, 0x00b5, 0x00b6, 0x00b7,
      0x0451, 0x2116, 0x0454, 0x00bb, 0x0458, 0x0405, 0x0455, 0x0457,
    ];

    class PolyfillTextDecoder {
      readonly encoding: string;

      constructor(label: string = "utf-8") {
        const normalized = String(label ?? "utf-8").trim().toLowerCase();
        if (normalized === "windows-1251" || normalized === "cp1251" || normalized === "win1251") {
          this.encoding = "windows-1251";
        } else if (normalized === "latin1" || normalized === "iso-8859-1" || normalized === "ascii") {
          this.encoding = "iso-8859-1";
        } else {
          this.encoding = "utf-8";
        }
      }

      decode(input?: ArrayBuffer | ArrayBufferView | null): string {
        if (!input) return "";
        const bytes =
          input instanceof Uint8Array
            ? input
            : ArrayBuffer.isView(input)
              ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength)
              : new Uint8Array(input);

        if (this.encoding === "iso-8859-1") {
          let out = "";
          for (let i = 0; i < bytes.length; i++) {
            out += String.fromCharCode(bytes[i]!);
          }
          return out;
        }

        if (this.encoding === "windows-1251") {
          let out = "";
          for (let i = 0; i < bytes.length; i++) {
            const b = bytes[i]!;
            if (b < 0x80) {
              out += String.fromCharCode(b);
            } else if (b < 0xc0) {
              out += String.fromCharCode(CP1251_HIGH[b - 0x80]!);
            } else {
              out += String.fromCharCode(0x0410 + (b - 0xc0));
            }
          }
          return out;
        }

        let out = "";
        let i = 0;
        while (i < bytes.length) {
          const b0 = bytes[i++]!;
          if (b0 < 0x80) {
            out += String.fromCharCode(b0);
          } else if (b0 >= 0xc0 && b0 < 0xe0 && i < bytes.length) {
            const b1 = bytes[i++]!;
            out += String.fromCharCode(((b0 & 0x1f) << 6) | (b1 & 0x3f));
          } else if (b0 >= 0xe0 && b0 < 0xf0 && i + 1 < bytes.length) {
            const b1 = bytes[i++]!;
            const b2 = bytes[i++]!;
            out += String.fromCharCode(((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f));
          } else if (b0 >= 0xf0 && i + 2 < bytes.length) {
            const b1 = bytes[i++]!;
            const b2 = bytes[i++]!;
            const b3 = bytes[i++]!;
            const code =
              (((b0 & 0x07) << 18) | ((b1 & 0x3f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f)) -
              0x10000;
            out += String.fromCharCode(0xd800 + (code >> 10), 0xdc00 + (code & 0x3ff));
          } else {
            out += "\ufffd";
          }
        }
        return out;
      }
    }

    (globalThis as any).TextDecoder = PolyfillTextDecoder;
  }
}
