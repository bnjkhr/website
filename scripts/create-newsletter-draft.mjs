import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import matter from "gray-matter";
import { marked } from "marked";
import { Resend } from "resend";
import sharp from "sharp";

const slug = process.argv[2];
if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error("Aufruf: npm run newsletter:draft -- <beitrags-slug>");
  process.exit(1);
}

const required = ["RESEND_API_KEY", "RESEND_NEWSLETTER_SEGMENT_ID", "NEWSLETTER_FROM"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Fehlende Umgebungsvariablen: ${missing.join(", ")}`);
  process.exit(1);
}

const file = path.resolve("src/content/blog", `${slug}.md`);
const source = await fs.readFile(file, "utf8");
const { data, content } = matter(source);
if (!data.title || !data.description) {
  console.error("Der Beitrag braucht title und description im Frontmatter.");
  process.exit(1);
}
if (data.draft === true) {
  console.error("Für einen als draft markierten Beitrag wird kein Newsletter erzeugt.");
  process.exit(1);
}

const siteUrl = (process.env.SITE_URL || "https://benkohler.de").replace(/\/$/, "");
const canonicalUrl = `${siteUrl}/blog/${slug}/`;
const esc = (value) =>
  String(value ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Titelbild als kleines JPG: WebP zeigen nicht alle Mailprogramme an. Die Datei gehört mit dem
// Beitrag ins Repo und muss online sein, bevor der Newsletter verschickt wird.
let heroHtml = "";
if (data.heroImage) {
  const heroPath = `/images/newsletter/${slug}.jpg`;
  const heroFile = path.resolve("public", heroPath.slice(1));
  const original = path.resolve("public", data.heroImage.replace(/^\//, ""));
  await fs.mkdir(path.dirname(heroFile), { recursive: true });
  const { width, height } = await sharp(original)
    .resize({ width: 1240, withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(heroFile);
  const shownWidth = Math.min(620, width);
  const shownHeight = Math.round((height / width) * shownWidth);
  heroHtml = `
  <img src="${siteUrl}${heroPath}" width="${shownWidth}" height="${shownHeight}" alt="${esc(data.heroImageAlt)}" style="display:block;width:100%;max-width:${shownWidth}px;height:auto;margin:0 0 ${data.heroImageCredit ? 8 : 28}px;border:0;border-radius:14px">`;
  if (data.heroImageCredit) {
    heroHtml += `
  <p style="margin:0 0 24px;color:#5c685f;font-size:12px">${esc(data.heroImageCredit)}</p>`;
  }
  console.log(`Titelbild für die Mail: public${heroPath} (mit dem Beitrag committen und vor dem Versand veröffentlichen)`);
}

let articleHtml = await marked.parse(content);
articleHtml = articleHtml
  .replaceAll('href="/', `href="${siteUrl}/`)
  .replaceAll('src="/', `src="${siteUrl}/`);

const html = `<div style="max-width:680px;margin:0 auto;padding:30px 20px;font-family:Arial,sans-serif;color:#162019;font-size:17px;line-height:1.65">
  <p style="margin:0 0 24px;color:#5c685f;font-size:13px">Ben Kohler · Neue Beiträge</p>${heroHtml}
  <h1 style="margin:0 0 18px;font-size:38px;line-height:1.12">${data.title}</h1>
  <p style="margin:0 0 30px;color:#5c685f;font-size:19px">${data.description}</p>
  <div>${articleHtml}</div>
  <hr style="margin:38px 0;border:0;border-top:1px solid #cbd2c9">
  <p><a href="${canonicalUrl}" style="color:#9f321a;font-weight:700">Beitrag auf benkohler.de lesen</a></p>
  <p style="margin-top:34px;color:#5c685f;font-size:12px">Du erhältst diese E-Mail, weil du neue Beiträge abonniert hast. <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#5c685f">Abmelden</a></p>
</div>`;
const text = `${data.title}\n\n${content.trim()}\n\nBeitrag im Web: ${canonicalUrl}\n\nAbmelden: {{{RESEND_UNSUBSCRIBE_URL}}}`;

const resend = new Resend(process.env.RESEND_API_KEY);
const { data: result, error } = await resend.broadcasts.create({
  segmentId: process.env.RESEND_NEWSLETTER_SEGMENT_ID,
  topicId: process.env.RESEND_NEWSLETTER_TOPIC_ID || undefined,
  from: process.env.NEWSLETTER_FROM,
  replyTo: process.env.NEWSLETTER_REPLY_TO || undefined,
  name: `Blog: ${data.title}`.slice(0, 70), // Resend erlaubt höchstens 70 Zeichen
  subject: data.newsletterSubject || data.title,
  previewText: data.newsletterPreview || data.description,
  html,
  text,
  send: false,
});

if (error) {
  console.error("Resend konnte den Entwurf nicht erstellen:", error.message);
  process.exit(1);
}

console.log(`Resend-Entwurf erstellt: ${result.id}`);
console.log("Der Entwurf wurde nicht versendet. Bitte in Resend prüfen und manuell freigeben.");
