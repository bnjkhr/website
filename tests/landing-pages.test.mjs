// Startseite, „Prozesse automatisieren“ und Kontaktseite im gebauten HTML (läuft nach `astro build`, siehe `npm test`).
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { PAGES } from "../src/i18n/index.ts";
import { homeStrings } from "../src/i18n/home.ts";
import { processesStrings } from "../src/i18n/processes.ts";

const page = (key, lang) => PAGES[key][lang].replace(/^\//, "");
const html = (key, lang) => readFileSync(`dist/${page(key, lang)}index.html`, "utf8");
const LANDING = ["home", "processes"].flatMap((key) => ["de", "en"].map((lang) => [key, lang]));

const graphOf = (source) => {
  const [, json] = source.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
  return JSON.parse(json)["@graph"];
};

test("jede Landingpage trägt den vollständigen Kopf der alten Startseite", () => {
  for (const [key, lang] of LANDING) {
    const source = html(key, lang);
    const label = `${key}/${lang}`;
    for (const needle of [
      '<meta name="description"',
      '<meta name="theme-color"',
      '<meta name="google-site-verification"',
      '<meta name="robots" content="index, follow, max-image-preview:large">',
      `<link rel="canonical" href="https://benkohler.de/${page(key, lang)}">`,
      `hreflang="de" href="https://benkohler.de/${page(key, "de")}"`,
      `hreflang="en" href="https://benkohler.de/${page(key, "en")}"`,
      `hreflang="x-default" href="https://benkohler.de/${page(key, "de")}"`,
      '<link rel="alternate" type="application/rss+xml"',
      '<link rel="icon" href="/favicon.svg"',
      '<link rel="apple-touch-icon"',
      '<link rel="manifest"',
      '<meta property="og:title"',
      '<meta property="og:description"',
      '<meta property="og:url"',
      `<meta property="og:image" content="https://benkohler.de/images/og-${lang}.png">`,
      `<meta property="og:locale" content="${lang === "de" ? "de_DE" : "en_US"}">`,
      '<meta name="twitter:card" content="summary_large_image">',
      '<meta name="twitter:image"',
      'class="skip"',
      'class="nav__lang"',
      '<script src="/js/urlaub.js"></script>',
      '<script src="/js/messung.js" defer>',
    ]) {
      assert.ok(source.includes(needle), `${label}: ${needle}`);
    }
    // urlaub.js muss blockierend im <head> stehen, sonst springt der Text.
    assert.ok(source.indexOf("/js/urlaub.js") < source.indexOf("<body"), `${label}: urlaub.js nicht im head`);
  }
});

test("strukturierte Daten: Startseite mit WebSite, Person und FAQ, Prozessseite mit Service, FAQ und Breadcrumb", () => {
  for (const lang of ["de", "en"]) {
    const home = graphOf(html("home", lang));
    assert.deepEqual(home.map((node) => node["@type"]), ["WebSite", "Person", "ProfessionalService", "FAQPage"]);
    assert.equal(home[0]["@id"], "https://benkohler.de/#website");
    assert.equal(home[1]["@id"], "https://benkohler.de/#person");
    assert.equal(home[3].mainEntity.length, homeStrings[lang].faq.items.length);

    const processes = graphOf(html("processes", lang));
    assert.deepEqual(processes.map((node) => node["@type"]), ["Service", "FAQPage", "BreadcrumbList"]);
    assert.equal(processes[0].provider["@id"], "https://benkohler.de/#person");
    assert.equal(processes[1].mainEntity.length, processesStrings[lang].faq.items.length);
    assert.equal(processes[2].itemListElement.length, 2);
  }
});

test("Anker der Startseite, auch die alten von außen verlinkten", () => {
  for (const lang of ["de", "en"]) {
    const source = html("home", lang);
    for (const id of ["preise", "projekte", "fragen", "anfrage", "kontakt", "produkte", "auftrag"]) {
      assert.match(source, new RegExp(`\\sid="${id}"`), `${lang}: #${id}`);
    }
  }
  assert.doesNotMatch(html("home", "de"), /id="(about|idee)"/);
});

test("Formulare: Thema, Auswahlfeld mit festen Schlüsseln, Pflichtfelder und Längen", () => {
  const radios = (source, name) => [...source.matchAll(new RegExp(`<input[^>]*type="radio"[^>]*name="${name}"[^>]*>`, "g"))].map(([tag]) => ({
    value: tag.match(/value="([^"]*)"/)[1],
    checked: /\schecked\b/.test(tag),
  }));
  for (const lang of ["de", "en"]) {
    const home = html("home", lang);
    assert.match(home, /name="topic" value="projekt"/);
    assert.deepEqual(radios(home, "budget"), [
      { value: "unter-15000", checked: false },
      { value: "15000-25000", checked: false },
      { value: "ueber-25000", checked: false },
      { value: "offen", checked: true },
    ]);
    const processes = html("processes", lang);
    assert.match(processes, /name="topic" value="prozesse"/);
    assert.deepEqual(radios(processes, "frequency"), ["taeglich", "woechentlich", "monatlich", "seltener"].map((value) => ({ value, checked: false })));
    for (const source of [home, processes]) {
      assert.match(source, /<form action="\/api\/contact" method="post" data-contact-form/);
      assert.match(source, /data-msg-pending=/);
      assert.match(source, /name="website"/, "Honeypot");
      assert.match(source, new RegExp(`name="lang" value="${lang}"`));
      assert.match(source, /<textarea[^>]*maxlength="5000"[^>]*required/);
      assert.match(source, /<input[^>]*type="email"[^>]*maxlength="254"/);
      assert.match(source, /<input[^>]*name="name"[^>]*maxlength="100"/);
      assert.match(source, /data-contact-done/);
    }
  }
});

test("jede Zusage „innerhalb von zwei Werktagen“ hat eine Urlaubsfassung", () => {
  for (const [key, lang] of LANDING) {
    const source = html(key, lang).replaceAll("&#39;", "'");
    const promise = lang === "de" ? /zwei Werktagen/ : /two working days/;
    const vacation = lang === "de" ? /Ich bin im Urlaub und (antworte|melde mich) ab 11\. Januar/ : /I'm on vacation and will reply from 11 January/;
    assert.match(source, promise, `${key}/${lang}: keine Zusage?`);
    // Ohne die „urlaub-aus“-Spans darf die Zusage nirgends mehr stehen.
    const rest = source.replace(/<span class="urlaub-aus"[^>]*>.*?<\/span>/gs, "");
    assert.doesNotMatch(rest, promise, `${key}/${lang}: Zusage ohne Urlaubsfassung`);
    assert.match(source, vacation, `${key}/${lang}: Urlaubsfassung fehlt`);
  }
});

test("verbotene Inhalte fehlen auf Landingpages und Kontaktseite", () => {
  for (const [key, lang] of [...LANDING, ["contact", "de"], ["contact", "en"]]) {
    const source = html(key, lang);
    const label = `${key}/${lang}`;
    assert.doesNotMatch(source, /Hier steht später|Entwurf:|Nur im Entwurf/, label);
    assert.doesNotMatch(source, /999/, label);
    assert.doesNotMatch(source, /Track4Kids/i, label);
    assert.doesNotMatch(source, /mailto:/, label);
    assert.doesNotMatch(source, /Vollzeit|nebenher|Arbeitgeber/i, label);
    assert.doesNotMatch(source, /\sstyle="/, `${label}: style-Attribut`);
    assert.doesNotMatch(source, /(?<![A-Za-z])(trägt|tragfähig|holds up|carries)(?![a-z])/i, label);
  }
  assert.doesNotMatch(html("home", "de"), /gleichzeitig|parallel/i);
  assert.doesNotMatch(html("home", "en"), /at the same time|simultaneous|in parallel/i);
});

test("Bilder der Startseite haben Maße, nur das Porträt im Kopf lädt sofort", () => {
  for (const lang of ["de", "en"]) {
    const source = html("home", lang);
    const images = [...source.matchAll(/<img\b[^>]*>/g)].map(([tag]) => tag).filter((tag) => !tag.includes("/logo/zeichen.svg"));
    assert.ok(images.length >= 3, lang);
    for (const tag of images) {
      assert.match(tag, /\swidth="\d+"/, tag);
      assert.match(tag, /\sheight="\d+"/, tag);
      assert.match(tag, /\salt="/, tag);
    }
    const [hero, ...later] = images;
    assert.doesNotMatch(hero, /loading="lazy"/);
    for (const tag of later) assert.match(tag, /loading="lazy"/, tag);
  }
});

test("Fußzeile mit allen Links auf Landingpages und im Blog", () => {
  for (const file of ["index.html", "en/index.html", "prozesse-automatisieren/index.html", "blog/index.html", "kontakt/index.html"]) {
    const source = readFileSync(`dist/${file}`, "utf8");
    const footer = source.slice(source.indexOf('<footer class="footer">'));
    const lang = file.startsWith("en/") ? "en" : "de";
    for (const key of ["hire", "processes", "cost", "ulm", "blog", "contact", "rss"]) {
      assert.ok(footer.includes(`href="${PAGES[key][lang]}"`), `${file}: ${key}`);
    }
    assert.ok(footer.includes('href="/impressum.html"') && footer.includes('href="/datenschutz.html"'), file);
    assert.ok(footer.includes("data-cookie-einstellungen hidden"), file);
  }
});

// Nirgends ein Link auf einen Anker, den es auf der Zielseite nicht gibt (zum Beispiel /#about).
test("keine toten Anker", () => {
  const files = readdirSync("dist", { recursive: true }).filter((file) => file.endsWith(".html"));
  const idsOf = new Map();
  const ids = (path) => {
    if (!idsOf.has(path)) {
      const file = path === "/" ? "dist/index.html" : `dist${path}${path.endsWith(".html") ? "" : "index.html"}`;
      idsOf.set(path, existsSync(file) ? new Set([...readFileSync(file, "utf8").matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)) : null);
    }
    return idsOf.get(path);
  };
  const dead = [];
  for (const file of files) {
    const source = readFileSync(`dist/${file}`, "utf8");
    const own = `/${file.replace(/index\.html$/, "")}`;
    for (const [, target] of source.matchAll(/\shref="([^"]*#[^"]+)"/g)) {
      const [pathAndQuery, anchor] = target.split("#");
      const path = pathAndQuery.split("?")[0] || own;
      if (/^[a-z]+:/i.test(path) || path.endsWith(".xml")) continue;
      const known = ids(path);
      if (!known || !known.has(anchor)) dead.push(`${file} -> ${target}`);
    }
  }
  assert.deepEqual(dead, []);
});
