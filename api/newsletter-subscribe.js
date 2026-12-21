import { readFileSync } from "node:fs";
import { Resend } from "resend";
import {
  createConfirmationToken,
  emailHash,
  escapeHtml,
  IDEMPOTENCY_KEY_TAKEN,
  isValidEmail,
  normalizeEmail,
  parseBody,
  sendStatus,
  verifyFormToken,
} from "../lib/newsletter.js";
import { LANGS, messages, requestLang } from "../lib/i18n.js";

// The idempotency key allows one mail of each kind per address per day. A repeated signup
// carries a fresh token, so Resend rejects the reused key and the signup counts as sent.
// The earlier mail's link only works if it has not been used yet.
const ONE_DAY_MS = 86_400_000;

// Read at startup, so a deployment without the files fails visibly on the first request.
// vercel.json bundles them (`includeFiles`); docs/checkliste/ holds the sources.
const checklistPdf = Object.fromEntries(LANGS.map((lang) => [
  lang,
  readFileSync(new URL(`../lib/checklist/${lang}.pdf`, import.meta.url)).toString("base64"),
]));

async function deliver(resend, mail, kind, email) {
  const { error } = await resend.emails.send(mail, {
    idempotencyKey: `${kind}-${emailHash(email)}-${Math.floor(Date.now() / ONE_DAY_MS)}`,
  });
  const repeated = Boolean(error) && IDEMPOTENCY_KEY_TAKEN.has(error.name);
  return { error: repeated ? null : error, repeated };
}

function confirmationMail(email, lang, from, confirmationUrl) {
  const mail = messages[lang].subscribe.mail;
  const safeUrl = escapeHtml(confirmationUrl.toString());
  return {
    from,
    to: email,
    replyTo: process.env.NEWSLETTER_REPLY_TO || undefined,
    subject: mail.subject,
    text: mail.text(confirmationUrl),
    html: `<div lang="${lang}" style="max-width:620px;margin:0 auto;padding:32px 20px;font-family:Arial,sans-serif;font-size:16px;color:#1d1d1f;line-height:1.6">
      <h1 style="font-size:28px;line-height:1.15;letter-spacing:-.02em">${mail.heading}</h1>
      <p>${mail.intro}</p>
      <p style="margin:28px 0"><a href="${safeUrl}" style="display:inline-block;padding:13px 24px;border-radius:99px;background:#0071e3;color:#fff;text-decoration:none;font-weight:700">${mail.button}</a></p>
      <p style="font-size:13px;color:#5c5c61">${mail.footnote}</p>
    </div>`,
  };
}

// No links on purpose: Resend tracks clicks, and this mail has no consent for that.
function checklistMail(email, lang, from) {
  const mail = messages[lang].checklist;
  const at = String.fromCharCode(64);
  return {
    from,
    to: email,
    replyTo: process.env.NEWSLETTER_REPLY_TO || process.env.CONTACT_TO || `mail${at}benkohler.de`,
    subject: mail.subject,
    text: [...mail.paragraphs, mail.signature.join("\n"), mail.footnote].join("\n\n"),
    html: `<div lang="${lang}" style="max-width:620px;margin:0 auto;padding:32px 20px;font-family:Arial,sans-serif;font-size:16px;color:#1d1d1f;line-height:1.6">
      ${mail.paragraphs.map((text) => `<p>${text}</p>`).join("")}
      <p>${mail.signature.join("<br>")}</p>
      <p style="margin-top:28px;font-size:13px;color:#5c5c61">${mail.footnote}</p>
    </div>`,
    attachments: [{ filename: mail.filename, content: checklistPdf[lang] }],
  };
}

async function passesTurnstile(secret, response, req) {
  if (typeof response !== "string" || !response) return false;
  try {
    const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        response,
        remoteip: String(req.headers["x-forwarded-for"] || "").split(",")[0].trim(),
      }),
      signal: AbortSignal.timeout(5000),
    });
    return (await result.json()).success === true;
  } catch (error) {
    console.error("Turnstile verification failed", { message: error.message });
    return false;
  }
}

// One line per decision, so the Vercel logs show which route the bots take.
// The address only appears as a hash.
function logSignup(level, reason, req, email) {
  console[level]([
    "newsletter-subscribe",
    `reason=${reason}`,
    `emailHash=${email ? emailHash(email) : "-"}`,
    `contentType=${req.headers["content-type"] || "-"}`,
    `userAgent=${JSON.stringify(String(req.headers["user-agent"] || "-").slice(0, 80))}`,
    `secFetchSite=${req.headers["sec-fetch-site"] || "-"}`,
  ].join(" "));
}

export default async function handler(req, res) {
  const body = parseBody(req.body);
  const lang = requestLang(req, body);
  const t = messages[lang];
  const reply = (status, payload, page) => sendStatus(res, status, payload, req, { lang, ...page });

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    reply(405, { message: t.subscribe.methodNotAllowed });
    return;
  }

  if (body.website) {
    logSignup("warn", "honeypot", req, normalizeEmail(body.email));
    reply(200, { message: t.subscribe.checkInbox });
    return;
  }

  const email = normalizeEmail(body.email);
  const secFetchSite = req.headers["sec-fetch-site"];
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "same-site") {
    logSignup("warn", "cross-site-request", req, email);
    reply(400, { message: t.refresh });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  const tokenSecret = process.env.NEWSLETTER_TOKEN_SECRET;
  const vercelHost = process.env.VERCEL_TARGET_ENV === "preview"
    ? process.env.VERCEL_URL
    : process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const siteUrl = process.env.SITE_URL
    || (vercelHost ? `https://${vercelHost}` : "https://benkohler.de");
  const from = process.env.NEWSLETTER_FROM;
  if (!apiKey || !from || !tokenSecret || tokenSecret.length < 32) {
    console.error("Newsletter signup is missing RESEND_API_KEY, NEWSLETTER_FROM or NEWSLETTER_TOKEN_SECRET");
    reply(503, { message: t.subscribe.unavailable });
    return;
  }

  if (!verifyFormToken(body.formToken, tokenSecret)) {
    logSignup("warn", "invalid-form-token", req, email);
    reply(400, { message: t.refresh });
    return;
  }

  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (turnstileSecret && !await passesTurnstile(turnstileSecret, body["cf-turnstile-response"], req)) {
    logSignup("warn", "turnstile-failed", req, email);
    reply(400, { message: t.turnstile });
    return;
  }

  if (!isValidEmail(email)) {
    logSignup("warn", "invalid-email", req, email);
    reply(400, { message: t.invalidEmail });
    return;
  }

  const resend = new Resend(apiKey);
  const wantsChecklist = body.checklist === "1";

  if (wantsChecklist) {
    const { error, repeated } = await deliver(resend, checklistMail(email, lang, from), `checklist-${lang}`, email);
    if (error) {
      logSignup("error", "checklist-failed", req, email);
      console.error("Checklist email failed", { name: error.name, message: error.message });
      reply(502, { message: t.checklist.sendFailed });
      return;
    }
    logSignup("log", repeated ? "checklist-already-sent" : "checklist-sent", req, email);
    if (body.newsletter !== "1") {
      reply(200, { title: t.checklist.sentTitle, message: t.checklist.sent });
      return;
    }
  }

  const token = createConfirmationToken(email, tokenSecret);
  const confirmationUrl = new URL("/api/newsletter-confirm", siteUrl);
  confirmationUrl.searchParams.set("token", token);
  confirmationUrl.searchParams.set("lang", lang);
  const { error, repeated } = await deliver(resend, confirmationMail(email, lang, from, confirmationUrl), "newsletter-confirm", email);
  if (error) {
    logSignup("error", "resend-failed", req, email);
    console.error("Newsletter confirmation email failed", { name: error.name, message: error.message });
    // The checklist is already out, so the request as a whole did not fail.
    if (wantsChecklist) reply(200, { title: t.checklist.sentTitle, message: t.checklist.sentWithoutNewsletter });
    else reply(502, { message: t.subscribe.sendFailed });
    return;
  }

  logSignup("log", repeated ? "already-sent" : "sent", req, email);
  if (wantsChecklist) reply(200, { title: t.checklist.sentTitle, message: t.checklist.sentAndConfirm });
  else reply(200, { title: t.status.okTitle, message: t.subscribe.checkInbox });
}
