// WEB-007: Messskript public/js/messung.js mit kleinen Attrappen für window und document.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { PAGES } from "../src/i18n/index.ts";

// MESSUNG_PFAD erlaubt es, dieselben Tests gegen eine veränderte Kopie laufen zu lassen (Mutationsprüfung).
const quelle = readFileSync(process.env.MESSUNG_PFAD || new URL("../public/js/messung.js", import.meta.url), "utf8");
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
  contains(e) { return this.alle((x) => x === e).length > 0; }
  // Ein Element zählt als sichtbar, wenn es nicht hidden ist.
  get hidden() { return this.hasAttribute("hidden"); }
  alle(pred, out = []) {
    if (pred(this)) out.push(this);
    this.children.forEach((c) => c.alle && c.alle(pred, out));
    return out;
  }
}

/** Baut window + document. `pfad` ist der Pfad der Seite, `host` der Host. */
function umgebung({ host = "benkohler.de", pfad = "/", search = "", hash = "", lang = "de", breit = true, referrer = "", gesperrt = false, vollerSpeicher = false, hauptknopf = null, formular = null } = {}) {
  const speicher = new Map();
  const fensterListener = {};
  const knoepfe = [new Element("button"), new Element("button")];
  knoepfe.forEach((k) => k.setAttribute("hidden", ""));
  const body = new Element("body");
  const head = new Element("head");
  // Cookies je Name und Domain: Ein Löschen ohne die passende Domain trifft nichts.
  const cookies = new Map();
  const namen = () => new Set([...cookies.keys()].map((k) => k.split("|")[0]));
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
    querySelector: (sel) => ({ [KONFIG.hauptknopf]: hauptknopf, [KONFIG.formular]: formular })[sel] || null,
    querySelectorAll: (sel) => (sel === "[data-cookie-einstellungen]" ? knoepfe : []),
    addEventListener(t, f) { (doc.listeners[t] ||= []).push(f); },
    listeners: {},
    get cookie() { return [...cookies].map(([k, v]) => `${k.split("|")[0]}=${v}`).join("; "); },
    set cookie(wert) {
      const [paar, ...attribute] = wert.split(";").map((t) => t.trim());
      const [k, v] = paar.split("=");
      const domain = (attribute.find((a) => /^domain=/i.test(a)) || "").replace(/^domain=/i, "");
      if (/max-age=0/.test(wert)) cookies.delete(`${k}|${domain}`);
      else cookies.set(`${k}|${domain}`, v);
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
    localStorage: vollerSpeicher
      ? { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem() { throw new Error("voll"); }, removeItem: (k) => { if (vollerSpeicher === "hart") throw new Error("auch das nicht"); speicher.delete(k); } }
      : gesperrt
      ? { getItem() { throw new Error("gesperrt"); }, setItem() { throw new Error("gesperrt"); } }
      : { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, v) },
    addEventListener: (t, f) => { (fensterListener[t] ||= []).push(f); },
    removeEventListener: (t, f) => { fensterListener[t] = (fensterListener[t] || []).filter((x) => x !== f); },
  };
  return {
    win, doc, speicher, knoepfe, cookies, fensterListener,
    cookieNamen: () => [...namen()],
    setzeCookie: (name, domain = "") => cookies.set(`${name}|${domain}`, "x"),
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
  const erwartet = ["home", "hire", "ulm", "cost", "processes", "contact", "blog"].flatMap((k) => [PAGES[k].de, PAGES[k].en]);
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
    u.setzeCookie("_ga", ".benkohler.de");
    u.setzeCookie("_ga_Z6B31VMYN0", "benkohler.de");
    u.setzeCookie("lang");
    wahl(u, w, alter);
    api.aktualisieren();
    assert.deepEqual(u.cookieNamen(), ["lang"], `${w}: nur fremde Cookies bleiben`);
  }
});

test("Widerruf in einem anderen Tab sperrt und löscht _ga-Cookies", () => {
  const { u, api } = start();
  wahl(u, "ja");
  api.aktualisieren();
  assert.equal(u.ereignisse().filter((e) => e[1] === "page_view").length, 1);
  u.setzeCookie("_ga", ".benkohler.de");
  u.setzeCookie("_ga_Z6B31VMYN0", "benkohler.de");
  wahl(u, "nein");
  u.fensterListener.storage.forEach((f) => f({ key: KONFIG.wahlKey }));
  assert.equal(u.win["ga-disable-G-Z6B31VMYN0"], true);
  assert.deepEqual(u.cookieNamen(), []);
  const consent = u.win.dataLayer.map((a) => Array.from(a)).filter((a) => a[0] === "consent" && a[1] === "update");
  assert.equal(consent[consent.length - 1][2].analytics_storage, "denied");
});

test("abgelaufene Wahl: es wird neu gefragt, nichts gemessen", () => {
  const { u, api } = start();
  wahl(u, "ja", KONFIG.gueltigMs + 1000);
  u.setzeCookie("_ga", ".benkohler.de");
  api.aktualisieren();
  assert.equal(u.gtagSkripte().length, 0);
  assert.ok(u.banner() && !u.banner().hidden);
  assert.deepEqual(u.cookieNamen(), []);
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

const konsent = (u, art) => u.win.dataLayer.map((a) => Array.from(a)).filter((a) => a[0] === "consent" && a[1] === art);

test("Consent Mode: Standard ist überall „denied“, erst danach „granted“", () => {
  const { u, api } = start();
  wahl(u, "ja");
  api.aktualisieren();
  assert.deepEqual(JSON.parse(JSON.stringify(konsent(u, "default")[0][2])), { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });
  assert.equal(konsent(u, "update")[0][2].analytics_storage, "granted");
  const folge = u.win.dataLayer.map((a) => Array.from(a)[0]);
  assert.ok(folge.indexOf("consent") < folge.indexOf("config"), "Standard vor config");
});

test("bereinigte Adresse und Referrer stehen in config, set und page_view", () => {
  const { u, api } = start({ pfad: "/blog/", search: "?q=1&utm_source=a", hash: "#x", referrer: "https://r.example/pfad?t=1" });
  wahl(u, "ja");
  api.aktualisieren();
  const alle = u.win.dataLayer.map((a) => Array.from(a));
  const erwartet = { page_location: "https://benkohler.de/blog/?utm_source=a", page_referrer: "https://r.example" };
  const config = alle.find((a) => a[0] === "config")[2];
  const set = alle.find((a) => a[0] === "set")[1];
  const view = alle.find((a) => a[0] === "event")[2];
  for (const teil of [config, set, view]) assert.deepEqual({ page_location: teil.page_location, page_referrer: teil.page_referrer }, erwartet);
});

test("utm-Filter: nur feste Namen, nur harmlose Werte, höchstens 100 Zeichen", () => {
  const { u, api } = start({ search: "?utm_source=ok&utm_medium=%3Cscript%3E&utm_term=" + "a".repeat(101) + "&utm_foo=1&utm_campaign=x+y" });
  wahl(u, "ja");
  api.aktualisieren();
  const ort = u.ereignisse()[0][2].page_location;
  assert.equal(ort, "https://benkohler.de/?utm_source=ok&utm_campaign=x%20y");
});

test("bfcache: pageshow mit persisted wertet die Wahl neu aus", () => {
  const { u, api } = start();
  wahl(u, "ja");
  api.aktualisieren();
  u.setzeCookie("_ga", ".benkohler.de");
  wahl(u, "nein");
  u.fensterListener.pageshow.forEach((f) => f({ persisted: false }));
  assert.equal(u.win["ga-disable-G-Z6B31VMYN0"], false, "ohne persisted nichts");
  u.fensterListener.pageshow.forEach((f) => f({ persisted: true }));
  assert.equal(u.win["ga-disable-G-Z6B31VMYN0"], true);
  assert.deepEqual(u.cookieNamen(), []);
});

test("Cookies werden unter allen Domain-Varianten gelöscht", () => {
  const { u, api } = start({ host: "benkohler.de" });
  for (const d of ["", "benkohler.de", ".benkohler.de"]) u.setzeCookie("_ga", d);
  u.setzeCookie("_ga_Z6B31VMYN0", ".benkohler.de");
  u.setzeCookie("_gid", "benkohler.de");
  wahl(u, "nein");
  api.aktualisieren();
  assert.deepEqual(u.cookieNamen(), []);
});

test("Klick nach Widerruf wird nicht mehr gesendet", () => {
  const { u, api } = start({ pfad: "/blog/" });
  wahl(u, "ja");
  api.aktualisieren();
  u.klick("a", "https://example.com/a");
  wahl(u, "nein");
  u.fensterListener.storage.forEach((f) => f({ key: KONFIG.wahlKey }));
  u.klick("a", "https://example.com/b");
  assert.equal(u.ereignisse().filter((e) => e[1] === "link_klick").length, 1);
});

function knopf(bottom) {
  return { getBoundingClientRect: () => ({ top: bottom - 40, bottom }) };
}

test("mobil mit Hauptknopf: Hinweis erst, wenn der Knopf nach oben aus dem Bild ist", () => {
  const k = { bottom: 900 };
  const { u, api } = start({ breit: false, hauptknopf: { getBoundingClientRect: () => ({ top: k.bottom - 40, bottom: k.bottom }) } });
  api.aktualisieren();
  u.fensterListener.scroll.forEach((f) => f());
  assert.equal(u.banner(), null, "Knopf liegt noch unter der Bildkante");
  k.bottom = 300;
  u.fensterListener.scroll.forEach((f) => f());
  assert.equal(u.banner(), null, "Knopf im Bild");
  k.bottom = -5;
  u.fensterListener.scroll.forEach((f) => f());
  assert.ok(u.banner() && !u.banner().hidden);
});

test("mobil: Hinweis weicht dem Kontaktformular und kommt danach wieder", () => {
  const f = { top: 2000, bottom: 2700 };
  const formular = { getBoundingClientRect: () => f };
  const { u, api } = start({ breit: false, formular });
  const scroll = (top) => { f.top = top; f.bottom = top + 700; u.fensterListener.scroll.forEach((g) => g()); };
  api.aktualisieren();
  scroll(400);
  assert.equal(u.banner(), null, "per Anker direkt am Formular: kein Hinweis");
  scroll(1200);
  assert.ok(u.banner() && !u.banner().hidden, "Formular außer Sicht: Hinweis da");
  scroll(300);
  assert.ok(u.banner().hidden, "Formular im Bild: Hinweis weg");
  scroll(-800);
  assert.ok(!u.banner().hidden, "vorbeigescrollt: Hinweis wieder da");
  u.knopf("data-bk-nein").focus();
  scroll(300);
  assert.ok(!u.banner().hidden, "mit Tastaturfokus im Hinweis bleibt er stehen");
  u.knopf("data-bk-nein").listeners.click.forEach((g) => g());
  scroll(1200);
  assert.ok(u.banner().hidden, "nach der Wahl kommt er nicht wieder");
  assert.equal(u.fensterListener.scroll.length, 0);
});

const taste = (u, key) => u.banner().listeners.keydown.forEach((f) => f({ key }));

test("Escape: schließt nach einer Wahl und nach dem Öffnen über den Fußknopf, nicht den automatischen Hinweis", () => {
  const auto = start();
  auto.api.aktualisieren();
  taste(auto.u, "Escape");
  assert.equal(auto.u.banner().hidden, false, "automatischer Hinweis ohne Wahl bleibt");
  taste(auto.u, "Tab");
  const hand = start({ pfad: "/datenschutz.html" });
  hand.api.aktualisieren();
  hand.api.einstellungen();
  taste(hand.u, "Escape");
  assert.equal(hand.u.banner().hidden, true, "über den Fußknopf geöffnet, ohne Wahl");
  assert.equal(hand.u.speicher.size, 0, "nichts gespeichert");
  const mitWahl = start();
  wahl(mitWahl.u, "nein");
  mitWahl.api.aktualisieren();
  mitWahl.api.einstellungen();
  taste(mitWahl.u, "Escape");
  assert.equal(mitWahl.u.banner().hidden, true);
});

test("/index.html zählt wie der Ordner: Adresse, Seite, Ziel, Positivliste, Ausschluss", () => {
  const { u, api } = start({ pfad: "/index.html" });
  wahl(u, "ja");
  api.aktualisieren();
  assert.equal(u.ereignisse()[0][2].page_location, "https://benkohler.de/");
  u.klick("a", "/en/index.html");
  u.klick("a", ADHS_DE + "index.html");
  const klicks = u.ereignisse().filter((e) => e[1] === "link_klick");
  assert.equal(klicks.length, 1);
  assert.equal(klicks[0][2].ziel + " " + klicks[0][2].seite, "/en/ /");
  assert.equal(api.seitenArt("/en/index.html"), "messen");
  assert.equal(api.seitenArt(ADHS_DE + "index.html"), null);
  assert.equal(api.seitenArt(ADHS_EN + "index.html"), null);
});

test("Rechtsseiten verlinken die Startseite als / (nicht index.html)", () => {
  for (const datei of ["datenschutz.html", "impressum.html"]) {
    const html = readFileSync(new URL(`../public/${datei}`, import.meta.url), "utf8");
    assert.doesNotMatch(html, /href="index\.html"/, datei);
  }
});

test("voller Speicher: „Ablehnen“ gilt trotz altem „ja“, der alte Eintrag wird entfernt, ein neuerer Tab gewinnt", () => {
  const { u, api } = start({ vollerSpeicher: true });
  wahl(u, "ja");
  api.aktualisieren();
  assert.equal(u.ereignisse().filter((e) => e[1] === "page_view").length, 1);
  u.doc.listeners.click.forEach((f) => f({ target: { closest: (s) => (s === "[data-cookie-einstellungen]" ? {} : null) }, preventDefault() {} }));
  u.knopf("data-bk-nein").listeners.click[0]();
  assert.equal(u.win["ga-disable-G-Z6B31VMYN0"], true, "gesperrt");
  assert.equal(u.speicher.has(KONFIG.wahlKey), false, "altes „ja“ entfernt");
  u.fensterListener.pageshow.forEach((f) => f({ persisted: true }));
  assert.equal(u.win["ga-disable-G-Z6B31VMYN0"], true, "bleibt gesperrt");
  // Ein anderer Tab speichert später „ja“: Das storage-Ereignis gilt vor dem Ersatzwert.
  wahl(u, "ja");
  u.fensterListener.storage.forEach((f) => f({ key: KONFIG.wahlKey }));
  assert.equal(u.win["ga-disable-G-Z6B31VMYN0"], false);
});

test("nur benkohler.de misst; www zeigt den Hinweis, Links auf www bleiben intern", () => {
  assert.equal(JSON.stringify(KONFIG.messHosts), '["benkohler.de"]');
  const www = start({ host: "www.benkohler.de" });
  wahl(www.u, "ja");
  www.api.aktualisieren();
  assert.equal(www.u.gtagSkripte().length, 0);
  assert.equal(www.u.ereignisse().length, 0);
  const { u, api } = start();
  wahl(u, "ja");
  api.aktualisieren();
  u.klick("a", "https://www.benkohler.de" + ADHS_DE);
  u.klick("a", "https://www.benkohler.de/blog/");
  const klicks = u.ereignisse().filter((e) => e[1] === "link_klick");
  assert.equal(klicks.length, 1);
  assert.equal(klicks[0][2].ziel, "/blog/");
});

test("Speicher voll und auch removeItem geht nicht: der Ersatzwert „nein“ gilt vor dem alten „ja“", () => {
  const { u, api } = start({ vollerSpeicher: "hart" });
  wahl(u, "ja");
  api.aktualisieren();
  u.doc.listeners.click.forEach((f) => f({ target: { closest: (s) => (s === "[data-cookie-einstellungen]" ? {} : null) }, preventDefault() {} }));
  u.knopf("data-bk-nein").listeners.click[0]();
  assert.equal(JSON.parse(u.speicher.get(KONFIG.wahlKey)).w, "ja", "Speicher hält noch das alte „ja“");
  assert.equal(u.win["ga-disable-G-Z6B31VMYN0"], true);
  u.fensterListener.pageshow.forEach((f) => f({ persisted: true }));
  assert.equal(u.win["ga-disable-G-Z6B31VMYN0"], true);
});
