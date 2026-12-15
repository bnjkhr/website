// WEB-007: Messskript public/js/messung.js mit kleinen Attrappen für window und document.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { PAGES } from "../src/i18n/index.ts";

const quelle = readFileSync(new URL("../public/js/messung.js", import.meta.url), "utf8");
const modul = { exports: {} };
vm.runInNewContext(quelle, { module: modul });
const { erzeuge, KONFIG } = modul.exports;

const ADHS_DE = "/blog/familienapp-fuer-kinder-mit-adhs/";
const ADHS_EN = "/en/blog/a-family-app-for-children-with-adhd/";

class Element {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.attrs = {};
    this.listeners = {};
    this.focused = false;
  }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  hasAttribute(k) { return k in this.attrs; }
  removeAttribute(k) { delete this.attrs[k]; }
  appendChild(c) { this.children.push(c); return c; }
  insertBefore(c, ref) { this.children.splice(Math.max(0, this.children.indexOf(ref)), 0, c); return c; }
  get firstChild() { return this.children[0] || null; }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
  focus() { this.focused = true; this.owner.activeElement = this; }
  querySelectorAll() { return []; }
  // Ein Element zählt als sichtbar, wenn es nicht hidden ist.
  get hidden() { return this.hasAttribute("hidden"); }
  alle(pred, out = []) {
    if (pred(this)) out.push(this);
    this.children.forEach((c) => c.alle && c.alle(pred, out));
    return out;
  }
}

/** Baut window + document. `pfad` ist der Pfad der Seite, `host` der Host. */
function umgebung({ host = "benkohler.de", pfad = "/", search = "", hash = "", lang = "de", breit = true, referrer = "", gesperrt = false } = {}) {
  const speicher = new Map();
  const fensterListener = {};
  const knoepfe = [new Element("button"), new Element("button")];
  knoepfe.forEach((k) => k.setAttribute("hidden", ""));
  const body = new Element("body");
  const head = new Element("head");
  const cookies = new Map();
  const doc = {
    referrer,
    readyState: "complete",
    activeElement: null,
    head,
    body,
    documentElement: { getAttribute: (k) => (k === "lang" ? lang : null) },
    createElement: (tag) => { const e = new Element(tag); e.owner = doc; return e; },
    createTextNode: (t) => ({ text: t }),
    getElementById: (id) => head.alle((e) => e.id === id)[0] || null,
    querySelector: () => null,
    querySelectorAll: (sel) => (sel === "[data-cookie-einstellungen]" ? knoepfe : []),
    addEventListener(t, f) { (doc.listeners[t] ||= []).push(f); },
    listeners: {},
    get cookie() { return [...cookies].map(([k, v]) => `${k}=${v}`).join("; "); },
    set cookie(wert) {
      const [paar] = wert.split(";");
      const [k, v] = paar.split("=");
      if (/max-age=0/.test(wert)) cookies.delete(k.trim());
      else cookies.set(k.trim(), v);
    },
  };
  body.owner = doc;
  head.owner = doc;
  knoepfe.forEach((k) => (k.owner = doc));
  const win = {
    document: doc,
    location: {
      hostname: host,
      origin: `https://${host}`,
      pathname: pfad,
      search,
      hash,
      href: `https://${host}${pfad}${search}${hash}`,
    },
    innerWidth: breit ? 1280 : 375,
    innerHeight: 800,
    URL,
    URLSearchParams,
    localStorage: gesperrt
      ? { getItem() { throw new Error("gesperrt"); }, setItem() { throw new Error("gesperrt"); } }
      : { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, v) },
    addEventListener: (t, f) => { (fensterListener[t] ||= []).push(f); },
    removeEventListener: (t, f) => { fensterListener[t] = (fensterListener[t] || []).filter((x) => x !== f); },
  };
  return {
    win, doc, speicher, knoepfe, cookies, fensterListener,
    gtagSkripte: () => head.alle((e) => e.tag === "script" && /googletagmanager/.test(e.src || "")),
    ereignisse: () => (win.dataLayer || []).map((a) => Array.from(a)).filter((a) => a[0] === "event"),
    banner: () => body.children.find((c) => c.attrs && "data-bk-messung" in c.attrs) || null,
    knopf: (name) => body.children[0].alle((e) => e.tag === "button" && name in e.attrs)[0],
    klick(sel, href) {
      // Attrappe für einen Klick: closest() liefert je nach Selektor das passende Element.
      const link = { getAttribute: () => href, closest: (s) => (s === "[data-bk-messung]" ? null : link) };
      const ziel = { closest: (s) => (s === "a[href]" ? link : null) };
      (doc.listeners.click || []).forEach((f) => f({ target: ziel }));
    },
  };
}

const wahl = (u, w, alterMs = 0) => u.speicher.set(KONFIG.wahlKey, JSON.stringify({ v: 1, w, t: Date.now() - alterMs }));

function start(opt) {
  const u = umgebung(opt);
  const api = erzeuge(u.win);
  return { u, api };
}

test("ohne Wahl: Hinweis, aber kein Google-Skript und kein Datenaufruf", () => {
  const { u, api } = start();
  api.aktualisieren();
  assert.equal(u.gtagSkripte().length, 0);
  assert.equal(u.win.dataLayer, undefined);
  assert.ok(u.banner() && !u.banner().hidden, "Hinweis sichtbar");
  assert.equal(u.knoepfe[0].hidden, false, "Fußknopf eingeblendet");
});

test("nach „Ablehnen“: kein Google-Skript, Wahl gespeichert, Hinweis zu", () => {
  const { u, api } = start();
  api.aktualisieren();
  u.knopf("data-bk-nein").listeners.click[0]();
  assert.equal(u.gtagSkripte().length, 0);
  assert.equal(JSON.parse(u.speicher.get(KONFIG.wahlKey)).w, "nein");
  assert.ok(u.banner().hidden);
});

test("nach „Zustimmen“: genau ein Skript und ein page_view mit bereinigter Adresse", () => {
  const { u, api } = start({ pfad: "/blog/", search: "?q=geheim&utm_source=news&utm_medium=mail&x=1", hash: "#kontakt", referrer: "https://www.example.com/pfad?token=1" });
  api.aktualisieren();
  u.knopf("data-bk-ja").listeners.click[0]();
  api.aktualisieren();
  assert.equal(u.gtagSkripte().length, 1);
  const views = u.ereignisse().filter((e) => e[1] === "page_view");
  assert.equal(views.length, 1);
  assert.equal(views[0][2].page_location, "https://benkohler.de/blog/?utm_source=news&utm_medium=mail");
  assert.equal(views[0][2].page_referrer, "https://www.example.com");
  assert.equal(u.win["ga-disable-G-Z6B31VMYN0"], false);
  const config = u.win.dataLayer.map((a) => Array.from(a)).find((a) => a[0] === "config");
  assert.equal(config[2].allow_google_signals, false);
  assert.equal(config[2].cookie_expires, 183 * 24 * 60 * 60);
  assert.doesNotMatch(JSON.stringify(u.win.dataLayer), /geheim|kontakt|token/);
});

test("die Adresszeile wird nie umgeschrieben (Anker bleiben)", () => {
  assert.doesNotMatch(quelle, /replaceState|pushState|popstate|hashchange/);
});

test("Fremd-Host: Hinweis erscheint, aber es geht nie etwas an Google", () => {
  for (const host of ["localhost", "benkohler-website.vercel.app", "evil.example"]) {
    const { u, api } = start({ host });
    wahl(u, "ja");
    api.aktualisieren();
    assert.equal(u.gtagSkripte().length, 0, host);
    assert.equal(u.ereignisse().length, 0, host);
  }
  const { u, api } = start({ host: "localhost" });
  api.aktualisieren();
  assert.ok(u.banner() && !u.banner().hidden, "Hinweis zum Testen auch auf localhost");
});

test("ADHS-Beiträge, 404 und alles andere: nie fragen, nie messen (auch ohne Schrägstrich)", () => {
  const pfade = [ADHS_DE, ADHS_DE.slice(0, -1), ADHS_EN, ADHS_EN.slice(0, -1), "/404", "/404.html", "/irgendwas/", "/blog/Gross/", "/rss.xml", "/en/rss.xml", "/blog/a/b/"];
  for (const pfad of pfade) {
    const { u, api } = start({ pfad });
    wahl(u, "ja");
    api.aktualisieren();
    assert.equal(u.gtagSkripte().length, 0, pfad);
    assert.equal(u.ereignisse().length, 0, pfad);
    assert.equal(u.knoepfe[0].hidden, true, `${pfad}: kein Fußknopf`);
    const ohne = start({ pfad });
    ohne.api.aktualisieren();
    assert.equal(ohne.u.banner(), null, `${pfad}: nicht gefragt`);
  }
});

test("jeder Pfad der Positivliste passt zu PAGES (Abgleich gegen src/i18n/index.ts)", () => {
  const erwartet = ["home", "hire", "ulm", "cost", "blog"].flatMap((k) => [PAGES[k].de, PAGES[k].en]);
  assert.deepEqual([...KONFIG.seiten].sort(), [...erwartet].sort());
  const { api } = start();
  for (const pfad of erwartet) {
    assert.equal(api.seitenArt(pfad), "messen", pfad);
    assert.equal(api.seitenArt(pfad.length > 1 ? pfad.slice(0, -1) : pfad), "messen", `${pfad} ohne Schrägstrich`);
  }
  assert.equal(api.seitenArt("/blog/was-familymanager-mich-gelehrt-hat/"), "messen");
  assert.equal(api.seitenArt("/en/blog/two-households-one-calendar/"), "messen");
  assert.equal(api.seitenArt(PAGES.rss.de), null);
});

test("Datenschutz und Impressum: nur Einstellungen, nie von selbst, nie Messung", () => {
  for (const pfad of ["/datenschutz.html", "/impressum.html"]) {
    const { u, api } = start({ pfad });
    api.aktualisieren();
    assert.equal(u.banner(), null, "kein Hinweis von selbst");
    assert.equal(u.knoepfe[0].hidden, false, "Fußknopf da");
    u.doc.listeners.click.forEach((f) => f({ target: { closest: (s) => (s === "[data-cookie-einstellungen]" ? {} : null) }, preventDefault() {} }));
    assert.ok(u.banner() && !u.banner().hidden, "Fußknopf öffnet den Hinweis");
    u.knopf("data-bk-ja").listeners.click[0]();
    assert.equal(u.gtagSkripte().length, 0);
    assert.equal(u.ereignisse().length, 0);
  }
});

test("Datenschutzseite: abgelaufene Wahl und „nein“ löschen vorhandene Cookies", () => {
  for (const [w, alter] of [["ja", KONFIG.gueltigMs + 1000], ["nein", 0]]) {
    const { u, api } = start({ pfad: "/datenschutz.html" });
    u.cookies.set("_ga", "x");
    u.cookies.set("_ga_Z6B31VMYN0", "y");
    u.cookies.set("lang", "en");
    wahl(u, w, alter);
    api.aktualisieren();
    assert.equal(u.cookies.has("_ga"), false, `${w}: _ga weg`);
    assert.equal(u.cookies.has("_ga_Z6B31VMYN0"), false);
    assert.equal(u.cookies.get("lang"), "en", "fremde Cookies bleiben");
  }
});

test("Widerruf in einem anderen Tab sperrt und löscht _ga-Cookies", () => {
  const { u, api } = start();
  wahl(u, "ja");
  api.aktualisieren();
  assert.equal(u.ereignisse().filter((e) => e[1] === "page_view").length, 1);
  u.cookies.set("_ga", "x");
  u.cookies.set("_ga_Z6B31VMYN0", "y");
  wahl(u, "nein");
  u.fensterListener.storage.forEach((f) => f({ key: KONFIG.wahlKey }));
  assert.equal(u.win["ga-disable-G-Z6B31VMYN0"], true);
  assert.equal(u.cookies.size, 0);
  const consent = u.win.dataLayer.map((a) => Array.from(a)).filter((a) => a[0] === "consent" && a[1] === "update");
  assert.equal(consent[consent.length - 1][2].analytics_storage, "denied");
});

test("abgelaufene Wahl: es wird neu gefragt, nichts gemessen", () => {
  const { u, api } = start();
  wahl(u, "ja", KONFIG.gueltigMs + 1000);
  u.cookies.set("_ga", "x");
  api.aktualisieren();
  assert.equal(u.gtagSkripte().length, 0);
  assert.ok(u.banner() && !u.banner().hidden);
  assert.equal(u.cookies.size, 0);
});

test("gesperrter localStorage stürzt nicht ab und misst nicht ohne Wahl", () => {
  const { u, api } = start({ gesperrt: true });
  assert.doesNotThrow(() => api.aktualisieren());
  assert.equal(u.gtagSkripte().length, 0);
  assert.ok(u.banner());
});

test("schmale Bildschirme: Hinweis erst nach dem Scrollen", () => {
  const { u, api } = start({ breit: false });
  api.aktualisieren();
  assert.equal(u.banner(), null);
  u.fensterListener.scroll.forEach((f) => f());
  assert.ok(u.banner() && !u.banner().hidden);
});

test("Klicks: nach Zustimmung link_klick mit Ziel ohne Query und Fragment", () => {
  const { u, api } = start({ pfad: "/blog/" });
  wahl(u, "ja");
  api.aktualisieren();
  u.klick("a", "https://www.threads.com/@ben.kohler_?igsh=abc#x");
  u.klick("a", "/app-entwickeln-lassen/?x=1#preise");
  const klicks = u.ereignisse().filter((e) => e[1] === "link_klick");
  assert.equal(klicks.length, 2);
  assert.equal(klicks[0][2].ziel, "www.threads.com/@ben.kohler_");
  assert.equal(klicks[0][2].seite, "/blog/");
  assert.equal(klicks[1][2].ziel, "/app-entwickeln-lassen/");
  assert.doesNotMatch(JSON.stringify(klicks), /igsh|preise|x=1/);
});

test("Klicks: ADHS-Artikel, mailto, tel, reine Anker und fremde Protokolle werden nicht gesendet", () => {
  const { u, api } = start({ pfad: "/" });
  wahl(u, "ja");
  api.aktualisieren();
  for (const href of [ADHS_DE, ADHS_EN, ADHS_DE.slice(0, -1), "https://benkohler.de" + ADHS_DE + "#x", "mailto:a@example.com", "tel:+4900", "#kontakt", "/#kontakt", "javascript:alert(1)"]) {
    u.klick("a", href);
  }
  assert.equal(u.ereignisse().filter((e) => e[1] === "link_klick").length, 0);
});

test("Klicks ohne Zustimmung und auf Fremd-Host: kein Ereignis", () => {
  const { u, api } = start();
  api.aktualisieren();
  u.klick("a", "https://example.com/");
  assert.equal(u.win.dataLayer, undefined);
  const fremd = start({ host: "localhost" });
  wahl(fremd.u, "ja");
  fremd.api.aktualisieren();
  fremd.u.klick("a", "https://example.com/");
  assert.equal(fremd.u.ereignisse().length, 0);
});

test("englische Seite: englische Texte, Datenschutz-Link auf /datenschutz.html", () => {
  const { u, api } = start({ pfad: "/en/", lang: "en" });
  api.aktualisieren();
  const b = u.banner();
  const texte = b.alle((e) => "textContent" in e).map((e) => e.textContent);
  assert.ok(texte.includes("Count your visit?") && texte.includes("Decline") && texte.includes("Accept"));
  assert.equal(b.alle((e) => e.tag === "a")[0].href, "/datenschutz.html");
});
