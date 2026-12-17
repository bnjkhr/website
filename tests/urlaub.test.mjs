// Urlaubshinweis: Datumslogik in public/js/urlaub.js, Grenzen in Europe/Berlin (MEZ).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const quelle = readFileSync(new URL("../public/js/urlaub.js", import.meta.url), "utf8");
const laden = (kontext) => vm.runInNewContext(quelle, kontext);
const modul = { exports: {} };
laden({ module: modul });
const { urlaubAktiv } = modul.exports;

test("Grenze am Anfang: 20.12. 23:59:59 Berlin noch nicht, 21.12. 00:00:00 Berlin schon", () => {
  assert.equal(urlaubAktiv(new Date("2026-12-20T23:59:59+01:00")), false);
  assert.equal(urlaubAktiv(new Date("2026-12-21T00:00:00+01:00")), true);
});

test("Grenze am Ende: 10.01. 23:59:59 Berlin noch, 11.01. 00:00:00 Berlin nicht mehr", () => {
  assert.equal(urlaubAktiv(new Date("2027-01-10T23:59:59+01:00")), true);
  assert.equal(urlaubAktiv(new Date("2027-01-11T00:00:00+01:00")), false);
});

test("mittendrin, davor und danach", () => {
  assert.equal(urlaubAktiv(new Date("2026-12-24T12:00:00+01:00")), true);
  assert.equal(urlaubAktiv(new Date("2026-12-17T12:00:00+01:00")), false);
  assert.equal(urlaubAktiv(new Date("2027-02-01T12:00:00+01:00")), false);
  assert.equal(urlaubAktiv(new Date("2026-01-05T12:00:00+01:00")), false);
});

test("die Zeitzone der Besucherin ändert nichts: dieselbe Sekunde in UTC und Auckland", () => {
  assert.equal(urlaubAktiv(new Date("2026-12-20T22:59:59Z")), false);
  assert.equal(urlaubAktiv(new Date("2026-12-20T23:00:00Z")), true);
  assert.equal(urlaubAktiv(new Date("2027-01-10T22:59:59Z")), true);
  assert.equal(urlaubAktiv(new Date("2027-01-10T23:00:00Z")), false);
  assert.equal(urlaubAktiv(new Date("2026-12-21T12:00:00+13:00")), true);
});

test("Zahlen (Millisekunden) werden wie Datumswerte behandelt", () => {
  assert.equal(urlaubAktiv(Date.parse("2026-12-25T00:00:00Z")), true);
});

test("im Browser setzt das Skript data-urlaub am <html> und läuft ohne Fehler ohne Fenster", () => {
  const attrs = {};
  const fenster = { document: { documentElement: { setAttribute: (k, v) => { attrs[k] = v; } } } };
  laden({ window: fenster, Date: class extends Date { static now() { return Date.parse("2026-12-30T10:00:00Z"); } } });
  assert.equal(attrs["data-urlaub"], "an");
  laden({ window: fenster, Date: class extends Date { static now() { return Date.parse("2027-03-01T10:00:00Z"); } } });
  assert.equal(attrs["data-urlaub"], "aus");
  assert.doesNotThrow(() => laden({ module: { exports: {} } }));
});
