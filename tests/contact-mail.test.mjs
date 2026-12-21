// Kontaktmail: optionales Feld „Wie hast du mich gefunden?“ (source) sowie Budget und Häufigkeit des Anfrageformulars.
import assert from "node:assert/strict";
import test from "node:test";
import { BUDGETS, cleanChoice, cleanSource, contactMail, FREQUENCIES, MAX_SOURCE } from "../lib/contact.js";

const basis = { from: "a <a@example.test>", to: "b@example.test", name: "Anna", email: "anna@example.test", topicLabel: "App-Projekt anfragen", message: "Hallo" };

test("ohne source gibt es keine Zeile, weder im Text noch im HTML", () => {
  for (const source of [undefined, "", cleanSource(undefined), cleanSource("   \n ")]) {
    const mail = contactMail({ ...basis, source });
    assert.doesNotMatch(mail.text, /Gefunden über/);
    assert.doesNotMatch(mail.html, /Gefunden über/);
  }
  assert.equal(contactMail({ ...basis, source: "" }).text, "Anna <anna@example.test>\nThema: App-Projekt anfragen\n\nHallo");
});

test("source erscheint in Text und HTML, der Betreff bleibt unverändert", () => {
  const mail = contactMail({ ...basis, source: "LinkedIn" });
  assert.equal(mail.subject, "App-Projekt anfragen: Anna");
  assert.equal(mail.text, "Anna <anna@example.test>\nThema: App-Projekt anfragen\nGefunden über: LinkedIn\n\nHallo");
  assert.match(mail.html, /<p><strong>Gefunden über:<\/strong> LinkedIn<\/p>/);
});

test("source wird einzeilig und im HTML maskiert", () => {
  const roh = 'Empfehlung\r\nBcc: x@example.test <script>alert("x")</script> & mehr';
  const source = cleanSource(roh);
  assert.doesNotMatch(source, /[\r\n]/);
  const mail = contactMail({ ...basis, source });
  assert.doesNotMatch(mail.html, /<script>/);
  assert.match(mail.html, /&lt;script&gt;/);
  assert.match(mail.html, /&amp; mehr/);
  assert.equal(mail.text.split("\n").filter((zeile) => zeile.startsWith("Gefunden über")).length, 1);
});

test("zu langes source wird gekürzt, andere Typen werden zu Text", () => {
  assert.equal(cleanSource("x".repeat(500)).length, MAX_SOURCE);
  assert.equal(cleanSource(["a", "b"]), "a,b");
  assert.equal(cleanSource({ a: 1 }), "[object Object]");
  assert.equal(cleanSource(null), "");
});

test("Budget und Häufigkeit: feste Schlüssel werden zu Beschriftungen, in Text und HTML", () => {
  const budget = cleanChoice(BUDGETS, "15000-25000");
  const frequency = cleanChoice(FREQUENCIES, "woechentlich");
  assert.equal(budget, "15.000 bis 25.000 €");
  assert.equal(frequency, "wöchentlich");
  const mail = contactMail({ ...basis, topicLabel: "Prozesse automatisieren", budget, frequency, source: "LinkedIn" });
  assert.equal(mail.subject, "Prozesse automatisieren: Anna");
  assert.equal(mail.text, "Anna <anna@example.test>\nThema: Prozesse automatisieren\nBudget: 15.000 bis 25.000 €\nHäufigkeit: wöchentlich\nGefunden über: LinkedIn\n\nHallo");
  assert.match(mail.html, /<p><strong>Budget:<\/strong> 15\.000 bis 25\.000 €<\/p>/);
  assert.match(mail.html, /<p><strong>Häufigkeit:<\/strong> wöchentlich<\/p>/);
});

test("alle vier Budgets und Häufigkeiten sind in der Positivliste", () => {
  assert.deepEqual(Object.keys(BUDGETS), ["unter-15000", "15000-25000", "ueber-25000", "offen"]);
  assert.deepEqual(Object.keys(FREQUENCIES), ["taeglich", "woechentlich", "monatlich", "seltener"]);
  assert.equal(cleanChoice(BUDGETS, "offen"), "Weiß ich noch nicht");
});

test("unbekannte, leere und gefährliche Schlüssel werden still weggelassen", () => {
  for (const key of ["unbekannt", "", "__proto__", "constructor", "toString", "hasOwnProperty", "UNTER-15000", " offen", undefined, null, 5, ["offen"], { offen: 1 }]) {
    assert.equal(cleanChoice(BUDGETS, key), "", String(key));
    assert.equal(cleanChoice(FREQUENCIES, key), "", String(key));
  }
  // Die Beschriftung selbst ist kein gültiger Schlüssel.
  assert.equal(cleanChoice(BUDGETS, "15.000 bis 25.000 €"), "");
});

test("ohne Budget und Häufigkeit bleibt die Mail exakt wie bisher", () => {
  const alt = contactMail({ ...basis, source: "LinkedIn" });
  const neu = contactMail({ ...basis, source: "LinkedIn", budget: cleanChoice(BUDGETS, "__proto__"), frequency: cleanChoice(FREQUENCIES, undefined) });
  assert.deepEqual(neu, alt);
  assert.doesNotMatch(neu.text, /Budget|Häufigkeit/);
  assert.doesNotMatch(neu.html, /Budget|Häufigkeit/);
});
