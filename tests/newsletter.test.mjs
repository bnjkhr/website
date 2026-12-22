import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import {
  CONSENT_VERSION,
  createConfirmationToken,
  createFormToken,
  isValidEmail,
  normalizeEmail,
  verifyConfirmationToken,
  verifyFormToken,
} from "../lib/newsletter.js";
import confirmHandler from "../api/newsletter-confirm.js";
import subscribeHandler from "../api/newsletter-subscribe.js";
import tokenHandler from "../api/newsletter-token.js";
import contactHandler from "../api/contact.js";

const secret = "test-secret-with-at-least-thirty-two-characters";
const email = "ben@example.de";
const configuredEnvironment = {
  RESEND_API_KEY: "re_test",
  NEWSLETTER_TOKEN_SECRET: secret,
  RESEND_NEWSLETTER_SEGMENT_ID: "segment-test",
  RESEND_NEWSLETTER_TOPIC_ID: "topic-test",
  SITE_URL: "https://benkohler.de",
  NEWSLETTER_FROM: "Test <newsletter@example.com>",
  CONTACT_TO: "owner@example.com",
  CONTACT_FROM: "Test <website@example.com>",
};

// A form token as the browser would hold it: issued `ageSeconds` ago.
const formTokenAged = (ageSeconds) => createFormToken(secret, Date.now() - ageSeconds * 1000);
const emailsSent = (calls) => calls.filter((call) => call.method === "POST" && call.path === "/emails");

async function callHandler(handler, request) {
  const response = {
    headers: {},
    statusCode: 200,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    end(body = "") {
      this.body = body;
    },
  };
  await handler({ headers: { accept: "application/json" }, ...request }, response);
  return response;
}

// Sets the newsletter environment and replaces fetch, which the Resend SDK uses
// for every API call. Routes are keyed by "METHOD /path"; unknown routes answer 200 {}.
async function withConfiguredApi(routes, run, extraEnvironment = {}) {
  const environment = { ...configuredEnvironment, ...extraEnvironment };
  const previousEnvironment = Object.fromEntries(
    [...Object.keys(environment), "TURNSTILE_SECRET_KEY"].map((key) => [key, process.env[key]]),
  );
  const originalFetch = globalThis.fetch;
  const calls = [];
  delete process.env.TURNSTILE_SECRET_KEY;
  Object.assign(process.env, environment);
  globalThis.fetch = async (url, options = {}) => {
    const method = options.method || "GET";
    const path = decodeURIComponent(new URL(url).pathname);
    const call = {
      method,
      path,
      body: options.body ? JSON.parse(options.body) : undefined,
      idempotencyKey: new Headers(options.headers).get("Idempotency-Key"),
    };
    calls.push(call);
    const route = routes[`${method} ${path}`];
    const [status, payload] = (typeof route === "function" ? route(call) : route) || [200, {}];
    return new Response(JSON.stringify(payload), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  };
  try {
    await run(calls);
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(previousEnvironment)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test("normalizes and validates email addresses", () => {
  assert.equal(normalizeEmail("  Ben@Example.DE "), "ben@example.de");
  assert.equal(isValidEmail("ben@example.de"), true);
  assert.equal(isValidEmail("not-an-email"), false);
  for (const email of ["x<ben@example.de>", "ben@example.de,x@example.de", "\"x\"@example.de", "ben@[example.de]"]) assert.equal(isValidEmail(email), false);
  assert.equal(isValidEmail("ben+test@mail.example.de"), true);
});

test("confirmation token round-trips and expires", () => {
  const now = Date.parse("2026-09-14T10:00:00Z");
  const token = createConfirmationToken(email, secret, now);
  const confirmation = verifyConfirmationToken(token, secret, now + 1000);
  assert.equal(confirmation.email, email);
  assert.equal(confirmation.consentVersion, CONSENT_VERSION);
  assert.equal(verifyConfirmationToken(token, secret, now + 49 * 60 * 60 * 1000), null);
});

test("confirmation token rejects tampering", () => {
  const token = createConfirmationToken(email, secret);
  assert.equal(verifyConfirmationToken(`${token}x`, secret), null);
  assert.equal(verifyConfirmationToken(token, `${secret}-other`), null);
});

test("form token round-trips within its validity window", () => {
  const now = Date.parse("2026-10-20T10:00:00Z");
  const token = createFormToken(secret, now);
  assert.ok(verifyFormToken(token, secret, now + 10_000));
  assert.ok(verifyFormToken(token, secret, now + 3_000));
  assert.ok(verifyFormToken(token, secret, now + 2 * 60 * 60 * 1000));
});

test("form token is rejected when too young or expired", () => {
  const now = Date.parse("2026-10-20T10:00:00Z");
  const token = createFormToken(secret, now);
  assert.ok(!verifyFormToken(token, secret, now));
  assert.ok(!verifyFormToken(token, secret, now + 2_999));
  assert.ok(!verifyFormToken(token, secret, now + 2 * 60 * 60 * 1000 + 1_000));
});

test("form token rejects tampering, other secrets and confirmation tokens", () => {
  const now = Date.now();
  const token = createFormToken(secret, now - 10_000);
  assert.ok(!verifyFormToken(`${token}x`, secret, now));
  assert.ok(!verifyFormToken(token, `${secret}-other`, now));
  assert.ok(!verifyFormToken("", secret, now));
  assert.ok(!verifyFormToken(undefined, secret, now));
  assert.ok(!verifyFormToken(createConfirmationToken(email, secret, now - 10_000), secret, now));
});

test("subscribe endpoint rejects invalid addresses before calling Resend", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await callHandler(subscribeHandler, {
      method: "POST",
      body: { email: "not-an-email", formToken: formTokenAged(10) },
    });

    assert.equal(response.statusCode, 400);
    assert.match(response.body, /gültige E-Mail-Adresse/);
    assert.equal(calls.length, 0);
  });
});

test("subscribe endpoint rejects a missing form token without calling Resend", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await callHandler(subscribeHandler, { method: "POST", body: { email } });

    assert.equal(response.statusCode, 400);
    assert.match(response.body, /Seite neu/);
    assert.equal(calls.length, 0);
  });
});

test("subscribe endpoint rejects a form token that is too young or expired", async () => {
  await withConfiguredApi({}, async (calls) => {
    for (const age of [0, 2 * 60 * 60 + 60]) {
      const response = await callHandler(subscribeHandler, {
        method: "POST",
        body: { email, formToken: formTokenAged(age) },
      });
      assert.equal(response.statusCode, 400, `age ${age}s`);
      assert.match(response.body, /Seite neu/);
    }
    assert.equal(calls.length, 0);
  });
});

test("subscribe endpoint sends the confirmation mail for a valid form token", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await callHandler(subscribeHandler, {
      method: "POST",
      body: { email, formToken: formTokenAged(10) },
    });

    assert.equal(response.statusCode, 200);
    assert.equal(emailsSent(calls).length, 1);
  });
});

test("subscribe endpoint rejects cross-site requests without calling Resend", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await callHandler(subscribeHandler, {
      method: "POST",
      headers: { accept: "application/json", "sec-fetch-site": "cross-site" },
      body: { email, formToken: formTokenAged(10) },
    });

    assert.equal(response.statusCode, 400);
    assert.equal(calls.length, 0);
  });
});

test("subscribe endpoint accepts same-origin requests", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await callHandler(subscribeHandler, {
      method: "POST",
      headers: { accept: "application/json", "sec-fetch-site": "same-origin" },
      body: { email, formToken: formTokenAged(10) },
    });

    assert.equal(response.statusCode, 200);
    assert.equal(emailsSent(calls).length, 1);
  });
});

test("subscribe endpoint logs rejections with a reason and no plaintext address", async () => {
  const lines = [];
  const originalWarn = console.warn;
  console.warn = (...args) => lines.push(args.join(" "));
  try {
    await withConfiguredApi({}, async () => {
      await callHandler(subscribeHandler, { method: "POST", body: { email } });
    });
  } finally {
    console.warn = originalWarn;
  }
  assert.equal(lines.length, 1);
  assert.match(lines[0], /reason=invalid-form-token/);
  assert.match(lines[0], /emailHash=[0-9a-f]{64}/);
  assert.ok(!lines[0].includes(email));
});

test("Turnstile rejects a failed verification without sending a mail", async () => {
  await withConfiguredApi({
    "POST /turnstile/v0/siteverify": [200, { success: false }],
  }, async (calls) => {
    const response = await callHandler(subscribeHandler, {
      method: "POST",
      body: { email, formToken: formTokenAged(10), "cf-turnstile-response": "bad" },
    });

    assert.equal(response.statusCode, 400);
    assert.match(response.body, /Sicherheitsprüfung/);
    assert.equal(emailsSent(calls).length, 0);
  }, { TURNSTILE_SECRET_KEY: "turnstile-secret" });
});

test("Turnstile requires a response when enabled", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await callHandler(subscribeHandler, {
      method: "POST",
      body: { email, formToken: formTokenAged(10) },
    });

    assert.equal(response.statusCode, 400);
    assert.match(response.body, /Sicherheitsprüfung/);
    assert.equal(calls.length, 0);
  }, { TURNSTILE_SECRET_KEY: "turnstile-secret" });
});

test("Turnstile lets a verified signup through", async () => {
  await withConfiguredApi({
    "POST /turnstile/v0/siteverify": [200, { success: true }],
  }, async (calls) => {
    const response = await callHandler(subscribeHandler, {
      method: "POST",
      headers: { accept: "application/json", "x-forwarded-for": "203.0.113.7, 10.0.0.1" },
      body: { email, formToken: formTokenAged(10), "cf-turnstile-response": "good" },
    });

    assert.equal(response.statusCode, 200);
    assert.equal(emailsSent(calls).length, 1);
    const verification = calls.find((call) => call.path === "/turnstile/v0/siteverify");
    assert.deepEqual(verification.body, { secret: "turnstile-secret", response: "good", remoteip: "203.0.113.7" });
  }, { TURNSTILE_SECRET_KEY: "turnstile-secret" });
});

test("Turnstile is skipped without a secret", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await callHandler(subscribeHandler, {
      method: "POST",
      body: { email, formToken: formTokenAged(10) },
    });

    assert.equal(response.statusCode, 200);
    assert.ok(!calls.some((call) => call.path === "/turnstile/v0/siteverify"));
  });
});

test("token endpoint hands out a form token", async () => {
  await withConfiguredApi({}, async () => {
    const response = await callHandler(tokenHandler, { method: "GET" });

    assert.equal(response.statusCode, 200);
    assert.equal(response.headers["Cache-Control"], "no-store");
    const { token } = JSON.parse(response.body);
    assert.ok(verifyFormToken(token, secret, Date.now() + 5_000));
  });
});

test("token endpoint only allows GET", async () => {
  const response = await callHandler(tokenHandler, { method: "POST" });

  assert.equal(response.statusCode, 405);
  assert.equal(response.headers.Allow, "GET");
});

test("token endpoint is unavailable without a usable secret", async () => {
  await withConfiguredApi({}, async () => {
    process.env.NEWSLETTER_TOKEN_SECRET = "short";
    const response = await callHandler(tokenHandler, { method: "GET" });

    assert.equal(response.statusCode, 503);
  });
});

test("subscribe endpoint accepts the honeypot without calling Resend", async () => {
  const response = await callHandler(subscribeHandler, {
    method: "POST",
    body: { email: "bot@example.de", website: "https://spam.example" },
  });

  assert.equal(response.statusCode, 200);
  assert.match(response.body, /bestätige/i);
});

test("subscribe endpoint treats a repeated signup within the day as already sent", async () => {
  await withConfiguredApi({
    "POST /emails": [409, {
      statusCode: 409,
      name: "invalid_idempotent_request",
      message: "Same idempotency key used with a different request payload.",
    }],
  }, async () => {
    const response = await callHandler(subscribeHandler, {
      method: "POST",
      body: { email, formToken: formTokenAged(10) },
    });

    assert.equal(response.statusCode, 200);
    assert.match(response.body, /bestätige/i);
  });
});

test("subscribe endpoint still reports real delivery failures", async () => {
  await withConfiguredApi({
    "POST /emails": [422, { statusCode: 422, name: "validation_error", message: "Invalid from address." }],
  }, async () => {
    const response = await callHandler(subscribeHandler, {
      method: "POST",
      body: { email, formToken: formTokenAged(10) },
    });

    assert.equal(response.statusCode, 502);
  });
});

test("confirmation endpoint rejects invalid tokens from the request URL", async () => {
  await withConfiguredApi({}, async () => {
    const response = await callHandler(confirmHandler, {
      method: "GET",
      url: "/api/newsletter-confirm?token=invalid",
    });

    assert.equal(response.statusCode, 400);
    assert.match(response.body, /Link/);
  });
});

test("opening the confirmation link only shows a button and changes nothing", async () => {
  await withConfiguredApi({}, async (calls) => {
    const token = createConfirmationToken(email, secret);
    const response = await callHandler(confirmHandler, {
      method: "GET",
      headers: { accept: "text/html" },
      url: `/api/newsletter-confirm?token=${token}`,
    });

    assert.equal(response.statusCode, 200);
    assert.match(response.body, /<form[^>]+method="post"/);
    assert.match(response.body, new RegExp(`name="token" value="${token}"`));
    assert.equal(calls.length, 0, "a link scanner must not be able to confirm the subscription");
  });
});

test("confirmation endpoint rejects invalid tokens on submit", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await callHandler(confirmHandler, { method: "POST", body: "token=invalid" });

    assert.equal(response.statusCode, 400);
    assert.equal(calls.length, 0);
  });
});

test("confirming creates a new contact with consent evidence", async () => {
  await withConfiguredApi({
    [`GET /contacts/${email}`]: [404, { statusCode: 404, name: "not_found", message: "Contact not found" }],
    "POST /contacts": [201, { object: "contact", id: "contact-1" }],
  }, async (calls) => {
    const token = createConfirmationToken(email, secret, Date.now() - 60_000);
    const { issuedAt } = verifyConfirmationToken(token, secret);
    const response = await callHandler(confirmHandler, {
      method: "POST",
      body: new URLSearchParams({ token }).toString(),
    });

    assert.equal(response.statusCode, 200);
    const created = calls.find((call) => call.method === "POST" && call.path === "/contacts");
    assert.ok(created, "contact was not created");
    assert.deepEqual(created.body.segments, [{ id: "segment-test" }]);
    assert.deepEqual(created.body.topics, [{ id: "topic-test", subscription: "opt_in" }]);
    assert.equal(created.body.properties.consent_version, CONSENT_VERSION);
    assert.equal(created.body.properties.consent_requested_at, new Date(issuedAt * 1000).toISOString());
    assert.ok(Date.parse(created.body.properties.consent_confirmed_at) >= issuedAt * 1000);
  });
});

test("confirming an existing contact re-subscribes it with consent evidence", async () => {
  await withConfiguredApi({
    [`GET /contacts/${email}`]: [200, { object: "contact", id: "contact-1", email, unsubscribed: true }],
  }, async (calls) => {
    const token = createConfirmationToken(email, secret);
    const response = await callHandler(confirmHandler, { method: "POST", body: { token } });

    assert.equal(response.statusCode, 200);
    const updated = calls.find((call) => call.method === "PATCH" && call.path === `/contacts/${email}`);
    assert.ok(updated, "contact was not updated");
    assert.equal(updated.body.unsubscribed, false);
    assert.equal(updated.body.properties.consent_version, CONSENT_VERSION);
    assert.ok(calls.some((call) => call.method === "POST" && call.path === `/contacts/${email}/segments/segment-test`));
    assert.ok(calls.some((call) => call.method === "PATCH" && call.path === `/contacts/${email}/topics`));
  });
});

test("the confirmation link does not reveal the address", () => {
  const token = createConfirmationToken(email, secret);
  const readable = [token, ...token.split(".").map((part) => Buffer.from(part, "base64url").toString("latin1"))];
  assert.ok(!readable.some((text) => text.includes(email) || text.includes("example.de")));
  assert.equal(verifyConfirmationToken(token, secret).email, email);
});

// Links, die vor der Umstellung verschickt wurden, sind nur signiert und 48 Stunden gültig.
test("a link signed in the previous format still confirms", () => {
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({ email, issuedAt: now, expiresAt: now + 60, consentVersion: CONSENT_VERSION })).toString("base64url");
  const token = `${payload}.${createHmac("sha256", secret).update(payload).digest("base64url")}`;
  assert.equal(verifyConfirmationToken(token, secret).email, email);
  assert.equal(verifyConfirmationToken(`${token}x`, secret), null);
});

test("a form token is not a confirmation token", () => {
  assert.equal(verifyConfirmationToken(createFormToken(secret), secret), null);
});

const existingContact = (properties) => ({
  [`GET /contacts/${email}`]: [200, { object: "contact", id: "contact-1", email, unsubscribed: true, properties }],
});
const confirmedAtProperty = (time) => ({ consent_confirmed_at: { type: "string", value: new Date(time).toISOString() } });

test("a used link does not subscribe again after unsubscribing", async () => {
  const token = createConfirmationToken(email, secret, Date.now() - 60_000);
  await withConfiguredApi(existingContact(confirmedAtProperty(Date.now() - 30_000)), async (calls) => {
    const response = await callHandler(confirmHandler, { method: "POST", body: { token } });

    assert.equal(response.statusCode, 200);
    assert.match(JSON.parse(response.body).title, /schon verwendet/);
    assert.deepEqual(calls.map((call) => call.method), ["GET"]);
  });
});

test("a link issued after the last confirmation subscribes again", async () => {
  const token = createConfirmationToken(email, secret, Date.now() - 60_000);
  await withConfiguredApi(existingContact(confirmedAtProperty(Date.now() - 86_400_000)), async (calls) => {
    const response = await callHandler(confirmHandler, { method: "POST", body: { token } });

    assert.equal(response.statusCode, 200);
    const updates = calls.filter((call) => call.method === "PATCH" && call.path === `/contacts/${email}`);
    assert.equal(updates[0].body.unsubscribed, false);
    // Der letzte Schreibvorgang trägt den vollständigen Nachweis, auch falls Resend Eigenschaften ersetzt.
    assert.deepEqual(Object.keys(updates.at(-1).body.properties).sort(), ["consent_confirmed_at", "consent_requested_at", "consent_version"]);
    assert.equal(calls.at(-1), updates.at(-1), "the confirmation time marks the link as used, so it comes last");
  });
});

// Ein halber Durchlauf darf niemanden anmelden und den Link nicht verbrauchen: Anmeldung und
// Nachweis gehen deshalb gemeinsam in einem letzten Schreibvorgang raus.
test("a failed step changes nothing about the subscription and leaves the link usable", async () => {
  await withConfiguredApi({
    ...existingContact({}),
    [`POST /contacts/${email}/segments/segment-test`]: [500, { name: "application_error", message: "boom" }],
  }, async (calls) => {
    const token = createConfirmationToken(email, secret);
    const response = await callHandler(confirmHandler, { method: "POST", body: { token } });

    assert.equal(response.statusCode, 502);
    assert.ok(!calls.some((call) => call.method === "PATCH" && call.path === `/contacts/${email}`));
  });
});

test("confirmation endpoint only allows GET and POST", async () => {
  const response = await callHandler(confirmHandler, { method: "PUT" });

  assert.equal(response.statusCode, 405);
  assert.equal(response.headers.Allow, "GET, POST");
});

// --- Kontaktformular ---

const contactBody = (overrides = {}) => ({
  name: "Erika Muster",
  email,
  topic: "projekt",
  message: "Hallo Ben,\nich brauche eine App.",
  formToken: createFormToken(secret, Date.now() - 10_000, "contact"),
  ...overrides,
});
const contactRequest = (body, headers = {}) => ({ method: "POST", headers: { accept: "application/json", ...headers }, body });

test("contact form sends the message to the owner with the visitor as reply-to", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await callHandler(contactHandler, contactRequest(contactBody()));
    assert.equal(response.statusCode, 200);
    const [mail] = emailsSent(calls);
    assert.equal(mail.body.to, "owner@example.com");
    assert.equal(mail.body.reply_to, email);
    assert.match(mail.body.subject, /Projektanfrage: Erika Muster/);
    assert.match(mail.body.text, /ich brauche eine App/);
  });
});

test("contact form still delivers to Ben when CONTACT_TO and CONTACT_FROM are unset", async () => {
  await withConfiguredApi({}, async (calls) => {
    delete process.env.CONTACT_TO;
    delete process.env.CONTACT_FROM;
    const response = await callHandler(contactHandler, contactRequest(contactBody()));
    assert.equal(response.statusCode, 200);
    const [mail] = emailsSent(calls);
    const at = String.fromCharCode(64);
    assert.deepEqual([mail.body.to].flat(), [`mail${at}benkohler.de`]);
    assert.match(mail.body.from, new RegExp(`website${at}benkohler\\.de`));
  });
});

test("contact form escapes HTML and keeps header values on one line", async () => {
  await withConfiguredApi({}, async (calls) => {
    await callHandler(contactHandler, contactRequest(contactBody({
      name: "Eve\r\nBcc: x@evil.de",
      message: "<script>alert(1)</script>",
    })));
    const [mail] = emailsSent(calls);
    assert.ok(!/[\r\n]/.test(mail.body.subject));
    assert.ok(!mail.body.html.includes("<script>"));
    assert.ok(mail.body.html.includes("&lt;script&gt;"));
  });
});

test("contact form refuses a newsletter token, a missing token and cross-site posts", async () => {
  await withConfiguredApi({}, async (calls) => {
    const wrongPurpose = await callHandler(contactHandler, contactRequest(contactBody({ formToken: formTokenAged(10) })));
    const noToken = await callHandler(contactHandler, contactRequest(contactBody({ formToken: undefined })));
    const crossSite = await callHandler(contactHandler, contactRequest(contactBody(), { "sec-fetch-site": "cross-site" }));
    assert.deepEqual([wrongPurpose.statusCode, noToken.statusCode, crossSite.statusCode], [400, 400, 400]);
    assert.equal(emailsSent(calls).length, 0);
  });
});

test("contact form swallows honeypot posts and rejects invalid input without sending", async () => {
  await withConfiguredApi({}, async (calls) => {
    const trap = await callHandler(contactHandler, contactRequest(contactBody({ website: "http://spam.example" })));
    const badEmail = await callHandler(contactHandler, contactRequest(contactBody({ email: "nope" })));
    const empty = await callHandler(contactHandler, contactRequest(contactBody({ message: "  " })));
    const tooLong = await callHandler(contactHandler, contactRequest(contactBody({ message: "x".repeat(5001) })));
    assert.deepEqual([trap.statusCode, badEmail.statusCode, empty.statusCode, tooLong.statusCode], [200, 400, 400, 400]);
    assert.equal(emailsSent(calls).length, 0);
  });
});

test("contact form reports a failed Resend delivery", async () => {
  await withConfiguredApi({ "POST /emails": [500, { name: "application_error", message: "boom" }] }, async () => {
    const response = await callHandler(contactHandler, contactRequest(contactBody()));
    assert.equal(response.statusCode, 502);
  });
});

// Resend nimmt einen Idempotenz-Schlüssel nur für eine Nachricht an.
function resendKeyStore() {
  const bodies = new Map();
  return (call) => {
    const body = JSON.stringify(call.body);
    if (call.idempotencyKey && bodies.has(call.idempotencyKey) && bodies.get(call.idempotencyKey) !== body) {
      return [409, { statusCode: 409, name: "invalid_idempotent_request", message: "Key already used." }];
    }
    bodies.set(call.idempotencyKey, body);
    return [200, { id: "mail" }];
  };
}

test("contact form sends at most three messages per hour, whoever writes", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-11-25T10:20:00Z") });
  await withConfiguredApi({ "POST /emails": resendKeyStore() }, async (calls) => {
    const write = (n, lang) => callHandler(contactHandler, contactRequest(contactBody({ email: `a${n}@example.de`, message: `Nachricht ${n}`, lang })));
    for (const n of [1, 2, 3]) assert.equal((await write(n)).statusCode, 200, `message ${n}`);

    const fourth = await write(4);
    assert.equal(fourth.statusCode, 429);
    assert.match(JSON.parse(fourth.body).message, /zu viele Nachrichten/);
    assert.equal(fourth.headers["Retry-After"], String(40 * 60));
    assert.match(JSON.parse((await write(5, "en")).body).message, /Too many messages/);
    assert.ok(calls.every((call) => call.idempotencyKey), "every message is sent under a limited key");

    t.mock.timers.setTime(Date.parse("2026-11-25T11:00:01Z"));
    assert.equal((await write(6)).statusCode, 200);
  });
});

test("token endpoint issues contact tokens that only the contact form accepts", async () => {
  await withConfiguredApi({}, async () => {
    const response = await callHandler(tokenHandler, { method: "GET", url: "/api/newsletter-token?purpose=contact" });
    const { token } = JSON.parse(response.body);
    const later = Date.now() + 5_000;
    assert.ok(verifyFormToken(token, secret, later, "contact"));
    assert.ok(!verifyFormToken(token, secret, later));
  });
});

// --- Sprachen: Antworttexte, Bestätigungsmail und Bestätigungsseite folgen `lang`.

const subscribeRequest = (body, headers = {}) => ({
  method: "POST",
  headers: { accept: "application/json", ...headers },
  body: { email, formToken: formTokenAged(10), ...body },
});

test("subscribe endpoint answers in German by default and for unknown languages", async () => {
  for (const lang of [undefined, "fr", "EN", ["en"]]) {
    await withConfiguredApi({}, async (calls) => {
      const response = await callHandler(subscribeHandler, subscribeRequest({ lang }));

      assert.equal(response.statusCode, 200);
      assert.match(JSON.parse(response.body).message, /Postfach/);
      const [mail] = emailsSent(calls);
      assert.equal(mail.body.subject, "Bitte bestätige dein Blog-Abo");
      assert.match(mail.body.text, /lang=de/);
    });
  }
});

test("subscribe endpoint sends an English confirmation mail whose link carries the language", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await callHandler(subscribeHandler, subscribeRequest({ lang: "en" }));

    assert.equal(response.statusCode, 200);
    assert.match(JSON.parse(response.body).message, /inbox/);
    const [mail] = emailsSent(calls);
    assert.equal(mail.body.subject, "Please confirm your blog subscription");
    assert.match(mail.body.text, /Confirm your subscription/);
    assert.match(mail.body.html, /lang="en"/);
    assert.match(mail.body.html, /Confirm subscription/);
    const link = mail.body.text.match(/https:\/\/\S+/)[0];
    assert.equal(new URL(link).searchParams.get("lang"), "en");
    assert.ok(verifyConfirmationToken(new URL(link).searchParams.get("token"), secret));
  });
});

test("subscribe endpoint reports errors in the requested language", async () => {
  await withConfiguredApi({}, async () => {
    const invalid = await callHandler(subscribeHandler, subscribeRequest({ lang: "en", email: "nope" }));
    assert.equal(invalid.statusCode, 400);
    assert.equal(JSON.parse(invalid.body).message, "Please enter a valid email address.");

    const noToken = await callHandler(subscribeHandler, subscribeRequest({ lang: "en", formToken: undefined }));
    assert.match(JSON.parse(noToken.body).message, /reload the page/);

    const wrongMethod = await callHandler(subscribeHandler, { method: "GET", url: "/api/newsletter-subscribe?lang=en" });
    assert.equal(wrongMethod.statusCode, 405);
    assert.match(JSON.parse(wrongMethod.body).message, /only accepts/);
  });
});

test("subscribe endpoint renders the HTML fallback page in English", async () => {
  await withConfiguredApi({}, async () => {
    const response = await callHandler(subscribeHandler, subscribeRequest({ lang: "en" }, { accept: "text/html" }));

    assert.match(response.body, /<html lang="en">/);
    assert.match(response.body, /Almost done\./);
    assert.match(response.body, /href="\/en\/blog\/"/);
  });
});

test("confirmation page in English asks for a click and posts the language back", async () => {
  await withConfiguredApi({}, async (calls) => {
    const token = createConfirmationToken(email, secret);
    const response = await callHandler(confirmHandler, {
      method: "GET",
      headers: { accept: "text/html" },
      url: `/api/newsletter-confirm?token=${token}&lang=en`,
    });

    assert.equal(response.statusCode, 200);
    assert.match(response.body, /<html lang="en">/);
    assert.match(response.body, /Confirm your subscription\?/);
    assert.match(response.body, /name="lang" value="en"/);
    assert.match(response.body, />Confirm subscription</);
    assert.match(response.body, /href="\/en\/blog\/"/);
    assert.equal(calls.length, 0);
  });
});

test("confirmation endpoint answers in the language of the request", async () => {
  await withConfiguredApi({
    [`GET /contacts/${email}`]: [404, { statusCode: 404, name: "not_found", message: "Contact not found" }],
    "POST /contacts": [201, { object: "contact", id: "contact-1" }],
  }, async () => {
    const token = createConfirmationToken(email, secret);
    const done = await callHandler(confirmHandler, {
      method: "POST",
      body: new URLSearchParams({ token, lang: "en" }).toString(),
    });
    assert.equal(done.statusCode, 200);
    assert.equal(JSON.parse(done.body).title, "Subscription confirmed.");

    const expired = await callHandler(confirmHandler, { method: "GET", url: "/api/newsletter-confirm?token=bad&lang=en" });
    assert.equal(expired.statusCode, 400);
    assert.equal(JSON.parse(expired.body).title, "This link is no longer valid.");

    const german = await callHandler(confirmHandler, { method: "GET", url: "/api/newsletter-confirm?token=bad" });
    assert.equal(JSON.parse(german.body).title, "Link nicht mehr gültig.");
  });
});

test("contact form answers in the requested language but mails the owner in German", async () => {
  await withConfiguredApi({}, async (calls) => {
    const sent = await callHandler(contactHandler, contactRequest(contactBody({ lang: "en" })));
    assert.equal(sent.statusCode, 200);
    assert.equal(JSON.parse(sent.body).title, "Thank you!");
    const [mail] = emailsSent(calls);
    assert.match(mail.body.subject, /Projektanfrage: Erika Muster/);
    assert.match(mail.body.html, /Neue Nachricht über das Kontaktformular/);

    const missing = await callHandler(contactHandler, contactRequest(contactBody({ lang: "en", message: "" })));
    assert.equal(missing.statusCode, 400);
    assert.equal(JSON.parse(missing.body).message, "Please enter your name and a message.");

    const german = await callHandler(contactHandler, contactRequest(contactBody({ message: "" })));
    assert.equal(JSON.parse(german.body).message, "Bitte gib Name und Nachricht an.");
  });
});

test("token endpoint reports its errors in the requested language", async () => {
  const response = await callHandler(tokenHandler, { method: "POST", url: "/api/newsletter-token?lang=en" });

  assert.equal(response.statusCode, 405);
  assert.equal(JSON.parse(response.body).message, "This address only accepts GET requests.");
});

const requestChecklist = (fields = {}) => callHandler(subscribeHandler, {
  method: "POST",
  body: { email, checklist: "1", formToken: formTokenAged(10), ...fields },
});

test("checklist request sends one mail with the PDF and no confirmation mail", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await requestChecklist();

    assert.equal(response.statusCode, 200);
    const mails = emailsSent(calls);
    assert.equal(mails.length, 1);
    const mail = mails[0].body;
    assert.equal(mail.to, email);
    assert.equal(mail.subject, "Deine Checkliste: Was kostet meine App?");
    assert.equal(mail.reply_to, "owner@example.com");
    assert.equal(mail.attachments.length, 1);
    assert.equal(mail.attachments[0].filename, "Checkliste-Was-kostet-meine-App.pdf");
    assert.equal(Buffer.from(mail.attachments[0].content, "base64").subarray(0, 5).toString(), "%PDF-");
    // Resend tracks clicks on links, which this mail has no consent for.
    assert.doesNotMatch(mail.html + mail.text, /<a |https?:/);
  });
});

test("checklist request sends the English mail and file", async () => {
  const attachments = [];
  for (const lang of ["de", "en"]) {
    await withConfiguredApi({}, async (calls) => {
      await requestChecklist({ lang });
      attachments.push(emailsSent(calls)[0].body.attachments[0]);
    });
  }
  assert.equal(attachments[1].filename, "Checklist-What-will-my-app-cost.pdf");
  assert.notEqual(attachments[0].content, attachments[1].content);
});

test("checklist request with the newsletter box adds the confirmation mail", async () => {
  await withConfiguredApi({}, async (calls) => {
    const response = await requestChecklist({ newsletter: "1" });

    assert.equal(response.statusCode, 200);
    assert.match(response.body, /zweite E-Mail/);
    const mails = emailsSent(calls).map(({ body }) => body);
    assert.equal(mails.length, 2);
    assert.ok(mails[0].attachments);
    assert.equal(mails[1].subject, "Bitte bestätige dein Blog-Abo");
    assert.equal(mails[1].attachments, undefined);
  });
});

test("checklist request passes the same checks as the signup", async () => {
  await withConfiguredApi({}, async (calls) => {
    assert.equal((await requestChecklist({ formToken: "" })).statusCode, 400);
    assert.equal((await requestChecklist({ email: "not-an-email" })).statusCode, 400);
    assert.equal((await requestChecklist({ website: "spam" })).statusCode, 200);
    assert.equal(calls.length, 0);
  });
});

test("checklist request reports a failed delivery, but not when only the newsletter mail fails", async () => {
  const failed = [422, { statusCode: 422, name: "validation_error", message: "Invalid from address." }];
  await withConfiguredApi({ "POST /emails": failed }, async (calls) => {
    const response = await requestChecklist({ newsletter: "1" });
    assert.equal(response.statusCode, 502);
    assert.match(response.body, /Checkliste konnte nicht/);
    assert.equal(emailsSent(calls).length, 1);
  });
  await withConfiguredApi({ "POST /emails": (call) => (call.body.attachments ? [200, {}] : failed) }, async () => {
    const response = await requestChecklist({ newsletter: "1" });
    assert.equal(response.statusCode, 200);
    assert.match(response.body, /Anmeldung zum Newsletter hat nicht geklappt/);
  });
});

test("checklist mails use one key per address, language and day", async () => {
  const keys = [];
  for (const lang of ["de", "de", "en"]) {
    await withConfiguredApi({}, async (calls) => {
      await requestChecklist({ lang });
      keys.push(emailsSent(calls)[0].idempotencyKey);
    });
  }
  assert.equal(keys[0], keys[1]);
  assert.notEqual(keys[0], keys[2]);
});

test("the deployment bundles the checklist in every language", () => {
  const { functions } = JSON.parse(readFileSync("vercel.json", "utf8"));
  assert.equal(functions["api/newsletter-subscribe.js"].includeFiles, "lib/checklist/*.pdf");
  for (const lang of ["de", "en"]) assert.ok(existsSync(`lib/checklist/${lang}.pdf`), lang);
});
