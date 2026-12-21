// Handler von /api/contact: Budget und Häufigkeit kommen aus der Anfrage in der Mail an.
// Resend wird über fetch angesprochen; der Ersatz fängt die Mail ab, es geht nichts raus.
import assert from "node:assert/strict";
import test from "node:test";
import handler from "../api/contact.js";
import { createFormToken } from "../lib/newsletter.js";

const secret = "test-".repeat(8);

async function send(fields) {
  const mails = [];
  const realFetch = globalThis.fetch;
  const env = { ...process.env };
  process.env.RESEND_API_KEY = "re_test";
  process.env.NEWSLETTER_TOKEN_SECRET = secret;
  delete process.env.TURNSTILE_SECRET_KEY;
  globalThis.fetch = async (_url, options) => {
    mails.push(JSON.parse(options.body));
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
  return { code: res.code ?? res.statusCode, mails };
}

test("Budget und Häufigkeit stehen mit deutscher Beschriftung in der Mail", async () => {
  const app = await send({ topic: "projekt", budget: "15000-25000" });
  assert.equal(app.code, 200);
  assert.equal(app.mails.length, 1);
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
