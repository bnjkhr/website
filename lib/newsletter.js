import { createCipheriv, createDecipheriv, createHmac, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { messages, toLang } from "./i18n.js";

const TOKEN_TTL_SECONDS = 48 * 60 * 60;
// A person needs a few seconds to fill in the form; faster submissions are scripts.
const FORM_TOKEN_MIN_AGE_SECONDS = 3;
const FORM_TOKEN_MAX_AGE_SECONDS = 2 * 60 * 60;
// Bump when the consent text in the signup form or privacy policy changes.
export const CONSENT_VERSION = "2026-12-21";

// Resend refuses an idempotency key that already belongs to another message.
export const IDEMPOTENCY_KEY_TAKEN = new Set(["invalid_idempotent_request", "concurrent_idempotent_requests"]);

export function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

// Ohne Klammern, Anführungszeichen und Trenner: „x<a@b.de>“ wäre sonst eine zweite Schreibweise derselben Adresse.
export function isValidEmail(email) {
  return email.length <= 254 && /^[^\s@<>()[\],;:"\\]+@[^\s@<>()[\],;:"\\]+\.[^\s@<>()[\],;:"\\]+$/.test(email);
}

function signature(payload, secret) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function signPayload(data, secret) {
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");
  return `${payload}.${signature(payload, secret)}`;
}

// Returns the parsed payload of a correctly signed token, otherwise null.
function readSignedPayload(token, secret) {
  const [payload, providedSignature, ...rest] = String(token || "").split(".");
  if (!payload || !providedSignature || rest.length > 0) return null;

  const actual = Buffer.from(providedSignature);
  const expected = Buffer.from(signature(payload, secret));
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

// The confirmation link ends up in server logs and browser history, so its content is
// encrypted (AES-256-GCM), not just signed.
const SEALED_VERSION = "v2";
const IV_BYTES = 12;
const TAG_BYTES = 16;
const encryptionKey = (secret) => createHmac("sha256", secret).update("confirmation-token").digest();

function sealPayload(data, secret) {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(secret), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(data)), cipher.final()]);
  return `${SEALED_VERSION}.${Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url")}`;
}

// Returns the content of a sealed token that has not been altered, otherwise null.
function openSealedPayload(token, secret) {
  const [version, sealed, ...rest] = String(token || "").split(".");
  if (version !== SEALED_VERSION || !sealed || rest.length > 0) return null;
  const bytes = Buffer.from(sealed, "base64url");
  if (bytes.toString("base64url") !== sealed) return null;

  try {
    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(secret), bytes.subarray(0, IV_BYTES), { authTagLength: TAG_BYTES });
    decipher.setAuthTag(bytes.subarray(IV_BYTES, IV_BYTES + TAG_BYTES));
    const body = Buffer.concat([decipher.update(bytes.subarray(IV_BYTES + TAG_BYTES)), decipher.final()]);
    return JSON.parse(body.toString("utf8"));
  } catch {
    return null;
  }
}

export function createConfirmationToken(email, secret, now = Date.now()) {
  return sealPayload({
    email,
    issuedAt: Math.floor(now / 1000),
    expiresAt: Math.floor(now / 1000) + TOKEN_TTL_SECONDS,
    consentVersion: CONSENT_VERSION,
  }, secret);
}

export function verifyConfirmationToken(token, secret, now = Date.now()) {
  // The signed fallback covers links sent before encryption. It can be removed once this
  // has been live for 48 hours, the lifetime of a link.
  const data = openSealedPayload(token, secret) ?? readSignedPayload(token, secret);
  if (typeof data?.email !== "string" || !isValidEmail(data.email) || !Number.isFinite(data.expiresAt)) return null;
  if (data.expiresAt < Math.floor(now / 1000)) return null;
  return data;
}

// Proof that the signup form was loaded a moment ago. It is not bound to an address.
export function createFormToken(secret, now = Date.now(), purpose = "subscribe") {
  return signPayload({ issuedAt: Math.floor(now / 1000), purpose }, secret);
}

export function verifyFormToken(token, secret, now = Date.now(), purpose = "subscribe") {
  const data = readSignedPayload(token, secret);
  if (data?.purpose !== purpose || !Number.isFinite(data.issuedAt)) return null;
  const age = now / 1000 - data.issuedAt;
  if (age < FORM_TOKEN_MIN_AGE_SECONDS || age > FORM_TOKEN_MAX_AGE_SECONDS) return null;
  return data;
}

export function emailHash(email) {
  return createHash("sha256").update(email).digest("hex");
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function parseBody(body) {
  if (!body) return {};
  if (typeof body === "object") return body;
  try {
    return JSON.parse(body);
  } catch {
    return Object.fromEntries(new URLSearchParams(body));
  }
}

function confirmationForm(token, lang, label) {
  if (!token) return "";
  return `<form method="post" action="/api/newsletter-confirm"><input type="hidden" name="token" value="${escapeHtml(token)}"><input type="hidden" name="lang" value="${lang}"><button type="submit">${escapeHtml(label)}</button></form>`;
}

export function statusPage({ title, message, confirmToken, lang = "de" }) {
  lang = toLang(lang);
  const t = messages[lang].status;
  const homeHref = lang === "en" ? "/en/" : "/";
  const blogHref = lang === "en" ? "/en/blog/" : "/blog/";
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${escapeHtml(title)} · Ben Kohler</title>
  <style>
    @font-face{font-family:Inter;src:url('/fonts/Inter-latin.woff2') format('woff2');font-display:swap;font-weight:100 900}
    *{box-sizing:border-box}
    body{min-height:100vh;min-height:100dvh;margin:0;display:flex;flex-direction:column;background:#fbfbfd;color:#1d1d1f;font:17px/1.5 Inter,-apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif;letter-spacing:-.01em;-webkit-font-smoothing:antialiased}
    header{border-bottom:1px solid rgba(0,0,0,.06)}
    .brand{display:flex;align-items:center;gap:9px;width:min(1120px,calc(100% - 48px));min-height:48px;margin-inline:auto;color:inherit;font-size:.95rem;font-weight:650;text-decoration:none}
    main{width:min(600px,calc(100% - 48px));margin:auto;padding:64px 0 96px;text-align:center}
    h1{margin:0;font-size:clamp(2.2rem,7vw,3.4rem);font-weight:700;line-height:1.06;letter-spacing:-.045em;text-wrap:balance}
    p{margin:18px 0 0;color:#424245;font-size:1.15rem;overflow-wrap:break-word;text-wrap:pretty}
    form{margin-top:32px}
    button{min-height:50px;padding:0 26px;border:0;border-radius:980px;background:#0071e3;color:#fff;font:inherit;font-weight:600;cursor:pointer}
    button:hover{background:#0068d1}
    .more{display:inline-flex;align-items:center;min-height:44px;margin-top:20px;color:#0066cc;font-weight:500;text-decoration:none}
    .more:hover{text-decoration:underline;text-underline-offset:3px}
    :focus-visible{outline:2px solid #0071e3;outline-offset:3px}
  </style>
</head>
<body><header><a class="brand" href="${homeHref}"><img src="/logo/zeichen.svg" width="22" height="22" alt="">Ben Kohler</a></header><main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p>${confirmationForm(confirmToken, lang, t.confirmButton)}<a class="more" href="${blogHref}">${escapeHtml(t.toBlog)}</a></main></body>
</html>`;
}

// `payload` is the JSON body; `page` holds options that only the HTML page uses
// (`lang` selects the language of its fallback texts and links).
export function sendStatus(res, statusCode, payload, request, page = {}) {
  const wantsJson = String(request.headers.accept || "").includes("application/json");
  res.statusCode = statusCode;
  res.setHeader("Cache-Control", "no-store");
  if (wantsJson) {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(payload));
    return;
  }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(statusPage({
    title: payload.title || messages[toLang(page.lang)].status[statusCode < 400 ? "okTitle" : "failTitle"],
    message: payload.message,
    ...page,
  }));
}
