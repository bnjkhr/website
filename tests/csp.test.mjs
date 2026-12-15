// Die CSP verbietet Inline-Skripte. Das gebaute HTML darf deshalb keine enthalten, sonst
// blockiert der Browser sie still. Läuft nach dem Build (siehe `npm test`).
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const pages = readdirSync("dist", { recursive: true }).filter((file) => file.endsWith(".html"));

test("no built page carries an inline script or event handler", () => {
  assert.ok(pages.length > 10, "build the site first");
  for (const page of pages) {
    const html = readFileSync(`dist/${page}`, "utf8");
    for (const [, attributes] of html.matchAll(/<script\b([^>]*)>/gi)) {
      // Daten wie JSON-LD werden nicht ausgeführt, die CSP betrifft sie nicht.
      assert.match(attributes, /\ssrc=|type="application\/ld\+json"/, `inline script in ${page}`);
    }
    assert.doesNotMatch(html, /<[a-z][^<>]*\son[a-z]+=["']/i, `inline event handler in ${page}`);
  }
});

// WEB-007: Google Analytics braucht genau diese Hosts; Inline-Skripte bleiben verboten.
test("the CSP allows the Google Analytics hosts and still forbids inline scripts", () => {
  const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));
  const csp = vercel.headers.flatMap((rule) => rule.headers).find((header) => header.key === "Content-Security-Policy").value;
  const directive = (name) => csp.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name} `)) ?? "";
  assert.match(directive("script-src"), /https:\/\/www\.googletagmanager\.com/);
  assert.doesNotMatch(directive("script-src"), /unsafe-inline|unsafe-eval/);
  for (const host of ["https://*.google-analytics.com", "https://*.analytics.google.com", "https://www.googletagmanager.com"]) {
    assert.ok(directive("connect-src").split(" ").includes(host), `connect-src ${host}`);
  }
});

// WEB-007: Das Messskript fehlt auf der 404-Seite und den ADHS-Beiträgen ganz, die Startseiten liefern es aus.
test("messung.js is shipped on the home pages but not on the 404 page or the ADHD posts", () => {
  const hat = (datei) => /\/js\/messung\.js/.test(readFileSync(`dist/${datei}`, "utf8"));
  for (const datei of ["404.html", "blog/familienapp-fuer-kinder-mit-adhs/index.html", "en/blog/a-family-app-for-children-with-adhd/index.html"]) {
    assert.equal(hat(datei), false, datei);
  }
  for (const datei of ["index.html", "en/index.html"]) assert.equal(hat(datei), true, datei);
});
