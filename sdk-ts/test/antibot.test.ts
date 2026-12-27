import { describe, expect, it } from "vitest";
import {
  AntiBotChallengeError,
  assertNoAntiBotChallenge,
  detectAntiBotChallenge,
} from "../src/antibot.js";

function makeHeaders(record: Record<string, string>, setCookies: string[] = []) {
  const lower = new Map<string, string>();
  for (const [k, v] of Object.entries(record)) {
    lower.set(k.toLowerCase(), v);
  }
  return {
    get(name: string) {
      return lower.get(name.toLowerCase()) ?? null;
    },
    getSetCookie() {
      return setCookies;
    },
  };
}

describe("SDK anti-bot detection", () => {
  it("detects Cloudflare via headers and body", () => {
    const byHeader = detectAntiBotChallenge({
      status: 403,
      url: "https://example.com/",
      headers: makeHeaders({ server: "cloudflare", "cf-ray": "abc123" }),
    });
    expect(byHeader.detected).toBe(true);
    expect(byHeader.kind).toBe("cloudflare");

    const byBody = detectAntiBotChallenge(
      { status: 403, headers: makeHeaders({}) },
      "<html><title>Just a moment...</title></html>"
    );
    expect(byBody.detected).toBe(true);
    expect(byBody.kind).toBe("cloudflare");
  });

  it("detects DDoS-Guard via headers and body", () => {
    const byHeader = detectAntiBotChallenge({
      status: 403,
      headers: makeHeaders({ server: "ddos-guard" }),
    });
    expect(byHeader.detected).toBe(true);
    expect(byHeader.kind).toBe("ddos-guard");

    const byBody = detectAntiBotChallenge(
      { status: 503, headers: makeHeaders({}) },
      "Protected by DDoS-Guard"
    );
    expect(byBody.detected).toBe(true);
    expect(byBody.kind).toBe("ddos-guard");
  });

  it("detects Anubis via set-cookie and body signatures", () => {
    const byCookie = detectAntiBotChallenge({
      status: 200,
      headers: makeHeaders({}, ["techaro.lol-anubis-cookie-verification-123=val; Path=/"]),
    });
    expect(byCookie.detected).toBe(true);
    expect(byCookie.kind).toBe("anubis");

    const byBody = detectAntiBotChallenge(
      { status: 200, headers: makeHeaders({}) },
      '<link rel="stylesheet" href="/.within.website/x/xess/xess.min.css">'
    );
    expect(byBody.detected).toBe(true);
    expect(byBody.kind).toBe("anubis");
  });

  it("detects CAPTCHA and regional access blocks", () => {
    expect(
      detectAntiBotChallenge({ status: 403 }, '<div class="g-recaptcha"></div>').kind
    ).toBe("captcha");

    expect(
      detectAntiBotChallenge({ status: 200 }, "Ошибка доступа 105").kind
    ).toBe("access-blocked");
  });

  it("returns detected=false for normal responses and throws typed error on assert", () => {
    const ok = detectAntiBotChallenge(
      { status: 200, headers: makeHeaders({ server: "nginx" }) },
      "<html><body>Hello world</body></html>"
    );
    expect(ok.detected).toBe(false);
    expect(ok.kind).toBeNull();

    expect(() =>
      assertNoAntiBotChallenge(
        { status: 200, headers: makeHeaders({}) },
        '<script id="anubis_challenge">{}</script>',
        "HDRezka"
      )
    ).toThrow(AntiBotChallengeError);
  });
});
