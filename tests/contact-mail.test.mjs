// Kontaktmail: optionales Feld „Wie hast du mich gefunden?“ (source).
import assert from "node:assert/strict";
import test from "node:test";
import { cleanSource, contactMail, MAX_SOURCE } from "../lib/contact.js";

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
