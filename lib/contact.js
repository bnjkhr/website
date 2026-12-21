// Aufbau der Kontaktmail, getrennt vom Handler in api/contact.js, damit er ohne Resend testbar ist.
import { escapeHtml } from "./newsletter.js";

export const MAX_SOURCE = 100;

// Ein Header- oder Zeilenwert bleibt einzeilig.
export const singleLine = (value) => String(value || "").replace(/\s+/g, " ").trim();

// „Wie hast du mich gefunden?“: optionales Freitextfeld. Zu Langes wird gekürzt, nicht abgelehnt.
export const cleanSource = (value) => singleLine(value).slice(0, MAX_SOURCE).trim();

// Auswahlfelder des Anfrageformulars: Übertragen wird ein fester Schlüssel, nie die Beschriftung.
// Nur Schlüssel der Positivliste gelten, alles andere wird still weggelassen.
export const BUDGETS = {
  "unter-15000": "unter 15.000 €",
  "15000-25000": "15.000 bis 25.000 €",
  "ueber-25000": "über 25.000 €",
  offen: "Weiß ich noch nicht",
};
export const FREQUENCIES = {
  taeglich: "täglich",
  woechentlich: "wöchentlich",
  monatlich: "monatlich",
  seltener: "seltener",
};

// Beschriftung zu einem Schlüssel, sonst "". Object.hasOwn hält „__proto__“ und „toString“ draußen.
export const cleanChoice = (choices, key) => (typeof key === "string" && Object.hasOwn(choices, key) ? choices[key] : "");

export function contactMail({ from, to, name, email, topicLabel, message, source, budget, frequency }) {
  const extras = [
    budget && ["Budget", budget],
    frequency && ["Häufigkeit", frequency],
    source && ["Gefunden über", source],
  ].filter(Boolean);
  return {
    from,
    to,
    replyTo: email,
    subject: `${topicLabel}: ${name}`,
    text: `${name} <${email}>\nThema: ${topicLabel}${extras.map(([label, value]) => `\n${label}: ${value}`).join("")}\n\n${message}`,
    html: [
      "<h2>Neue Nachricht über das Kontaktformular</h2>",
      `<p><strong>Name:</strong> ${escapeHtml(name)}</p>`,
      `<p><strong>E-Mail:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>`,
      `<p><strong>Thema:</strong> ${escapeHtml(topicLabel)}</p>`,
      ...extras.map(([label, value]) => `<p><strong>${label}:</strong> ${escapeHtml(value)}</p>`),
      `<pre style="white-space:pre-wrap;word-wrap:break-word;font-family:inherit">${escapeHtml(message)}</pre>`,
    ].join(""),
  };
}
