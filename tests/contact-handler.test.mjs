// Handler von /api/contact: Budget und Häufigkeit kommen aus der Anfrage in der Mail an.
// Resend wird über fetch angesprochen; der Ersatz fängt die Mail ab, es geht nichts raus.
import assert from "node:assert/strict";
import test from "node:test";
import handler from "../api/contact.js";
import { inquiryConfirmationMail } from "../lib/contact.js";
import { createFormToken } from "../lib/newsletter.js";

// Grenzen aus public/js/urlaub.js: 21.12.2026 und 11.01.2027, je 00:00 in Berlin.
const VON = Date.UTC(2026, 11, 20, 23);
const BIS = Date.UTC(2027, 0, 10, 23);

const secret = "test-".repeat(8);

async function send(fields, { failFrom = Infinity, error = "application_error" } = {}) {
  const mails = [];
  const keys = [];
  const realFetch = globalThis.fetch;
  const env = { ...process.env };
  process.env.RESEND_API_KEY = "re_test";
  process.env.NEWSLETTER_TOKEN_SECRET = secret;
  delete process.env.TURNSTILE_SECRET_KEY;
  globalThis.fetch = async (_url, options) => {
    mails.push(JSON.parse(options.body));
    keys.push(new Headers(options.headers).get("Idempotency-Key"));
    if (mails.length >= failFrom) return new Response(JSON.stringify({ name: error, message: "kaputt" }), { status: 500 });
    return new Response(JSON.stringify({ id: "test" }), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  const res = { headers: {}, setHeader(key, value) { this.headers[key] = value; }, status(code) { this.code = code; return this; }, json() { return this; }, send() { return this; }, end() { return this; } };
  try {
    await handler({
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: { name: "Anna", email: "anna@example.test", message: "Hallo", lang: "de", formToken: createFormToken(secret, Date.now() - 10_000, "contact"), ...fields },
    }, res);
  } finally {
    globalThis.fetch = realFetch;
    process.env = env;
  }
  return { code: res.code ?? res.statusCode, mails, keys };
}

test("Budget und Häufigkeit stehen mit deutscher Beschriftung in der Mail", async () => {
  const app = await send({ topic: "projekt", budget: "15000-25000" });
  assert.equal(app.code, 200);
  assert.equal(app.mails.length, 2);
  assert.match(app.mails[0].text, /Budget: 15\.000 bis 25\.000/);
  const prozess = await send({ topic: "prozesse", frequency: "woechentlich" });
  assert.match(prozess.mails[0].subject, /^Prozesse automatisieren: Anna/);
  assert.match(prozess.mails[0].text, /Häufigkeit: wöchentlich/);
});

test("unbekannte Werte landen nicht in der Mail", async () => {
  const { code, mails } = await send({ topic: "__proto__", budget: "<b>1 €</b>", frequency: ["taeglich", "x"] });
  assert.equal(code, 200);
  assert.match(mails[0].subject, /^Sonstiges: Anna/);
  assert.doesNotMatch(mails[0].text, /Budget|Häufigkeit/);
});

test("ungültige Adresse und fehlendes Token senden nichts", async () => {
  for (const fields of [{ email: "a@b" }, { formToken: "" }]) {
    const { code, mails } = await send(fields);
    assert.equal(code, 400);
    assert.equal(mails.length, 0);
  }
});

test("eine Anfrage bekommt genau eine Bestätigung, ohne Text aus dem Formular", async () => {
  for (const [topic, lang, subject] of [["projekt", "de", "Deine Anfrage ist angekommen"], ["prozesse", "en", "Your request has arrived"]]) {
    const { code, mails } = await send({ topic, lang, name: "Werbung kaufen", message: "http://spam.example" });
    assert.equal(code, 200);
    assert.equal(mails.length, 2);
    const [toBen, confirmation] = mails;
    assert.match(toBen.text, /spam\.example/);
    assert.equal(confirmation.to, "anna@example.test");
    assert.equal(confirmation.subject, subject);
    assert.doesNotMatch(confirmation.text + confirmation.html, /Werbung kaufen|spam\.example|href=/);
  }
});

test("je Adresse und Tag gilt derselbe Schlüssel, die Schreibweise ändert daran nichts", async () => {
  const key = async (email) => (await send({ topic: "projekt", email })).keys[1];
  const first = await key("anna@example.test");
  assert.match(first, /^contact-confirm-/);
  assert.equal(await key(" Anna@Example.test "), first);
  assert.notEqual(await key("berta@example.test"), first);
  assert.equal((await send({ topic: "projekt", email: "x<anna@example.test>" })).code, 400);
  assert.equal((await send({ topic: "projekt" }, { failFrom: 2, error: "invalid_idempotent_request" })).code, 200);
});

test("Feedback und Sonstiges bekommen keine Bestätigung", async () => {
  for (const topic of ["feedback", "sonstiges"]) assert.equal((await send({ topic })).mails.length, 1);
});

test("scheitert die Bestätigung, gilt die Anfrage trotzdem als angekommen", async () => {
  const { code, mails } = await send({ topic: "projekt" }, { failFrom: 2 });
  assert.equal(code, 200);
  assert.equal(mails.length, 2);
});

test("scheitert die Mail an Ben, geht keine Bestätigung raus", async () => {
  const { code, mails } = await send({ topic: "projekt" }, { failFrom: 1 });
  assert.equal(code, 502);
  assert.equal(mails.length, 1);
});

test("die Bestätigung nennt im Urlaub den 11. Januar, davor und danach zwei Werktage", () => {
  const text = (now) => inquiryConfirmationMail({ from: "a", replyTo: "b", email: "c", lang: "de", now }).text;
  for (const now of [VON, BIS - 1]) assert.match(text(now), /ab 11\. Januar/);
  for (const now of [VON - 1, BIS]) assert.match(text(now), /zwei Werktagen/);
});
