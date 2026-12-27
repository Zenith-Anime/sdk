/**
 * Anti-bot / access-protection detection and typed errors for Zenith providers.
 *
 * Intentionally does NOT solve or bypass CAPTCHAs, Proof-of-Work challenges, or
 * anti-bot gates. Instead, it gives providers a single, consistent way to classify
 * Cloudflare, DDoS-Guard, Anubis, and regional access blocks so the host app can
 * surface actionable errors or prompt the user to complete verification directly
 * via the host's `AntiBotChallengeCoordinator`.
 */

export type AntiBotKind =
  | "cloudflare"
  | "ddos-guard"
  | "anubis"
  | "captcha"
  | "access-blocked";

export interface AntiBotResponseLike {
  status: number;
  url?: string;
  headers?: {
    get(name: string): string | null;
    getSetCookie?(): string[];
  };
}

export interface AntiBotDetection {
  detected: boolean;
  kind: AntiBotKind | null;
  status: number;
  url?: string;
  reason: string | null;
}

export class AntiBotChallengeError extends Error {
  readonly kind: AntiBotKind;
  readonly status: number;
  readonly url?: string;

  constructor(detection: AntiBotDetection, label?: string) {
    const kindLabel = detection.kind ?? "anti-bot";
    const prefix = label ? `${label}: ` : "";
    const detail =
      detection.reason ??
      `Защита ${kindLabel} (HTTP ${detection.status}). Пройдите проверку в браузере или укажите cookie сессии в настройках провайдера.`;
    super(`${prefix}${detail}`);
    this.name = "AntiBotChallengeError";
    this.kind = detection.kind ?? "access-blocked";
    this.status = detection.status;
    this.url = detection.url;
  }
}

const CLOUDFLARE_BODY_SIGNATURES = [
  "just a moment...",
  "attention required! | cloudflare",
  "challenges.cloudflare.com",
  "cf-browser-verification",
  "checking your browser before accessing",
];

const ANUBIS_BODY_SIGNATURES = [
  "anubis_challenge",
  "anubis_base_prefix",
  "techaro.lol-anubis",
  "/.within.website/x/xess",
];

const ACCESS_BLOCKED_SIGNATURES = [
  "ошибка доступа",
  "error 105",
  "доступ ограничен",
  "доступ к сайту ограничен",
];

const CAPTCHA_BODY_SIGNATURES = [
  "g-recaptcha",
  "hcaptcha",
  "captcha-delivery",
];

function getHeader(res: AntiBotResponseLike, name: string): string | null {
  return res.headers?.get(name) ?? res.headers?.get(name.toLowerCase()) ?? null;
}

function getSetCookies(res: AntiBotResponseLike): string[] {
  if (typeof res.headers?.getSetCookie === "function") {
    return res.headers.getSetCookie();
  }
  const single = getHeader(res, "set-cookie");
  return single ? [single] : [];
}

function detectByHeaders(res: AntiBotResponseLike): AntiBotDetection | null {
  const status = res.status;
  const server = (getHeader(res, "server") ?? "").toLowerCase();

  if (
    getHeader(res, "cf-mitigated") !== null ||
    getHeader(res, "cf-chl-bypass") !== null ||
    ((status === 403 || status === 503) &&
      server.includes("cloudflare") &&
      getHeader(res, "cf-ray") !== null)
  ) {
    return {
      detected: true,
      kind: "cloudflare",
      status,
      url: res.url,
      reason: `Обнаружена проверка Cloudflare (HTTP ${status}). Пройдите проверку в браузере или укажите cookie сессии в настройках провайдера.`,
    };
  }

  if (
    getHeader(res, "x-ddos-guard") !== null ||
    getHeader(res, "ddos-guard") !== null ||
    ((status === 403 || status === 503) && server.includes("ddos-guard"))
  ) {
    return {
      detected: true,
      kind: "ddos-guard",
      status,
      url: res.url,
      reason: `Обнаружена проверка DDoS-Guard (HTTP ${status}). Пройдите проверку в браузере или укажите cookie сессии в настройках провайдера.`,
    };
  }

  if (getSetCookies(res).some((c) => c.toLowerCase().includes("techaro.lol-anubis"))) {
    return {
      detected: true,
      kind: "anubis",
      status,
      url: res.url,
      reason:
        "Обнаружена проверка Anubis. Пройдите проверку в браузере или укажите cookie сессии в настройках провайдера.",
    };
  }

  return null;
}

function detectByBody(status: number, body: string, url?: string): AntiBotDetection | null {
  if (!body) return null;
  const lower = body.toLowerCase();

  if (ANUBIS_BODY_SIGNATURES.some((s) => lower.includes(s))) {
    return {
      detected: true,
      kind: "anubis",
      status,
      url,
      reason:
        "Обнаружена проверка Anubis. Пройдите проверку в браузере или укажите cookie сессии в настройках провайдера.",
    };
  }

  if (CLOUDFLARE_BODY_SIGNATURES.some((s) => lower.includes(s))) {
    return {
      detected: true,
      kind: "cloudflare",
      status,
      url,
      reason: `Обнаружена проверка Cloudflare (HTTP ${status}). Пройдите проверку в браузере или укажите cookie сессии в настройках провайдера.`,
    };
  }

  if (lower.includes("ddos-guard")) {
    return {
      detected: true,
      kind: "ddos-guard",
      status,
      url,
      reason: `Обнаружена проверка DDoS-Guard (HTTP ${status}). Пройдите проверку в браузере или укажите cookie сессии в настройках провайдера.`,
    };
  }

  if (CAPTCHA_BODY_SIGNATURES.some((s) => lower.includes(s))) {
    return {
      detected: true,
      kind: "captcha",
      status,
      url,
      reason: `Требуется прохождение CAPTCHA (HTTP ${status}).`,
    };
  }

  if (ACCESS_BLOCKED_SIGNATURES.some((s) => lower.includes(s))) {
    return {
      detected: true,
      kind: "access-blocked",
      status,
      url,
      reason: `Доступ к зеркалу ограничен (HTTP ${status}). Попробуйте другое зеркало в настройках провайдера.`,
    };
  }

  return null;
}

export function detectAntiBotChallenge(
  res: AntiBotResponseLike,
  body?: string
): AntiBotDetection {
  const fromHeaders = detectByHeaders(res);
  if (fromHeaders) return fromHeaders;

  const fromBody = body ? detectByBody(res.status, body, res.url) : null;
  if (fromBody) return fromBody;

  return {
    detected: false,
    kind: null,
    status: res.status,
    url: res.url,
    reason: null,
  };
}

export function assertNoAntiBotChallenge(
  res: AntiBotResponseLike,
  body?: string,
  label?: string
): void {
  const detection = detectAntiBotChallenge(res, body);
  if (detection.detected) {
    throw new AntiBotChallengeError(detection, label);
  }
}
