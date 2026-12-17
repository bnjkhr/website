// Aufbau der Kontaktmail, getrennt vom Handler in api/contact.js, damit er ohne Resend testbar ist.
import { escapeHtml } from "./newsletter.js";

export const MAX_SOURCE = 100;

// Ein Header- oder Zeilenwert bleibt einzeilig.
export const singleLine = (value) => String(value || "").replace(/\s+/g, " ").trim();

// „Wie hast du mich gefunden?“: optionales Freitextfeld. Zu Langes wird gekürzt, nicht abgelehnt.
export const cleanSource = (value) => singleLine(value).slice(0, MAX_SOURCE).trim();

export function contactMail({ from, to, name, email, topicLabel, message, source }) {
  return {
    from,
    to,
    replyTo: email,
    subject: `${topicLabel}: ${name}`,
    text: `${name} <${email}>\nThema: ${topicLabel}${source ? `\nGefunden über: ${source}` : ""}\n\n${message}`,
    html: [
      "<h2>Neue Nachricht über das Kontaktformular</h2>",
      `<p><strong>Name:</strong> ${escapeHtml(name)}</p>`,
      `<p><strong>E-Mail:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>`,
      `<p><strong>Thema:</strong> ${escapeHtml(topicLabel)}</p>`,
      source ? `<p><strong>Gefunden über:</strong> ${escapeHtml(source)}</p>` : "",
      `<pre style="white-space:pre-wrap;word-wrap:break-word;font-family:inherit">${escapeHtml(message)}</pre>`,
    ].join(""),
  };
}
