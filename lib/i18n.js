// Sprache und Antworttexte der API. Spiegelt src/i18n bewusst nicht: Die Vercel-
// Funktionen laden nur lib/ und api/, nicht den Astro-Quelltext.

export const LANGS = ["de", "en"];

// Nur "en" und "de" sind erlaubt; alles andere gilt als Deutsch.
export function toLang(value) {
  return value === "en" ? "en" : "de";
}

// Sprache einer Anfrage: Body (Formular), sonst Query (`?lang=` in Links und GET-Aufrufen).
export function requestLang(req, body = {}) {
  if (body?.lang) return toLang(body.lang);
  const query = req.query?.lang
    ?? (req.url ? new URL(req.url, "http://localhost").searchParams.get("lang") : undefined);
  return toLang(query);
}

export const messages = {
  de: {
    refresh: "Bitte lade die Seite neu und versuche es noch einmal.",
    turnstile: "Die Sicherheitsprüfung ist fehlgeschlagen. Bitte versuche es noch einmal.",
    invalidEmail: "Bitte gib eine gültige E-Mail-Adresse ein.",
    status: {
      okTitle: "Fast geschafft.",
      failTitle: "Das hat nicht geklappt.",
      confirmButton: "Abo bestätigen",
      toBlog: "Zum Blog",
    },
    subscribe: {
      methodNotAllowed: "Diese Adresse akzeptiert nur Anmeldungen.",
      checkInbox: "Bitte bestätige die Anmeldung über die E-Mail in deinem Postfach.",
      unavailable: "Die Anmeldung ist gerade nicht verfügbar. Bitte versuche es später noch einmal.",
      sendFailed: "Die Bestätigungsmail konnte nicht gesendet werden. Bitte versuche es später noch einmal.",
      mail: {
        subject: "Bitte bestätige dein Blog-Abo",
        text: (url) => `Bestätige dein Abo für Updates von Ben Kohler:\n\n${url}\n\nDer Link ist 48 Stunden gültig. Wenn du dich nicht angemeldet hast, kannst du diese E-Mail ignorieren.`,
        heading: "Bitte bestätige dein Abo",
        intro: "Ein Klick fehlt noch. Danach erhältst du neue Beiträge zu meinen Produkten und ihrer Entwicklung per E-Mail.",
        button: "Abo bestätigen",
        footnote: "Der Link ist 48 Stunden gültig. Wenn du dich nicht angemeldet hast, kannst du diese E-Mail ignorieren.",
      },
    },
    checklist: {
      sentTitle: "Die Checkliste ist unterwegs.",
      sent: "Die Checkliste ist unterwegs. Kommt nichts an, schau bitte auch im Spam-Ordner nach. Sie wird höchstens einmal am Tag verschickt.",
      sentAndConfirm: "Die Checkliste ist unterwegs. Für den Newsletter bekommst du eine zweite E-Mail, bitte bestätige darin die Anmeldung.",
      sentWithoutNewsletter: "Die Checkliste ist unterwegs. Die Anmeldung zum Newsletter hat nicht geklappt, bitte versuche sie später noch einmal.",
      sendFailed: "Die Checkliste konnte nicht gesendet werden. Bitte versuche es später noch einmal.",
      filename: "Checkliste-Was-kostet-meine-App.pdf",
      subject: "Deine Checkliste: Was kostet meine App?",
      paragraphs: [
        "Hallo,",
        "im Anhang findest du die Checkliste. Zwei Seiten, zum Ausdrucken oder Ausfüllen am iPad.",
        "Mein Tipp: Fang mit den Kreuzen auf Seite 1 an. Was du dort in eine spätere Version verschiebst, macht die erste günstiger.",
        "Wenn du dabei hängen bleibst, antworte einfach auf diese Mail.",
      ],
      signature: ["Viele Grüße aus Ulm", "Ben Kohler"],
      footnote: "Du bekommst diese Mail, weil jemand die Checkliste auf benkohler.de für diese Adresse angefordert hat. Warst du das nicht, kannst du sie ignorieren.",
    },
    confirm: {
      invalidLink: "Dieser Bestätigungslink ist ungültig.",
      unavailable: "Die Bestätigung ist gerade nicht verfügbar. Bitte versuche es später noch einmal.",
      expiredTitle: "Link nicht mehr gültig.",
      expiredMessage: "Der Bestätigungslink ist ungültig oder älter als 48 Stunden. Bitte melde dich erneut an.",
      askTitle: "Abo bestätigen?",
      ask: (email) => `Ein Klick noch: Bestätige, dass ${email} neue Beiträge per E-Mail erhalten soll.`,
      failed: "Die Anmeldung konnte nicht bestätigt werden. Bitte versuche es später noch einmal.",
      usedTitle: "Link schon verwendet.",
      usedMessage: "Mit diesem Link wurde das Abo bereits bestätigt. Falls du dich abgemeldet hast und wieder dabei sein möchtest, melde dich erneut an. Kommt keine E-Mail an, versuche es morgen noch einmal.",
      doneTitle: "Abo bestätigt.",
      doneMessage: "Du erhältst künftig neue Beiträge per E-Mail. Abmelden kannst du dich mit einem Klick in jeder Nachricht.",
    },
    token: {
      methodNotAllowed: "Diese Adresse akzeptiert nur GET-Anfragen.",
      unavailable: "Die Anmeldung ist gerade nicht verfügbar. Bitte versuche es später noch einmal.",
    },
    contact: {
      methodNotAllowed: "Diese Adresse akzeptiert nur Nachrichten per Formular.",
      thanks: "Danke, deine Nachricht ist angekommen.",
      unavailable: "Das Formular ist gerade nicht verfügbar. Bitte versuche es später noch einmal.",
      nameAndMessage: "Bitte gib Name und Nachricht an.",
      tooLong: "Name oder Nachricht sind zu lang.",
      sendFailed: "Die Nachricht konnte nicht gesendet werden. Bitte versuche es später noch einmal.",
      limited: "Gerade kommen zu viele Nachrichten an. Bitte versuche es in einer Stunde noch einmal oder nutze die E-Mail-Adresse im Impressum.",
      doneTitle: "Danke!",
      doneMessage: "Deine Nachricht ist angekommen. Ich melde mich bei dir.",
      inquiryDoneMessage: "Deine Anfrage ist da. Du bekommst gleich eine Bestätigung per E-Mail.",
      mail: {
        subject: "Deine Anfrage ist angekommen",
        greeting: "Hallo,",
        received: "danke für deine Anfrage, sie ist bei mir angekommen.",
        next: "Ich melde mich innerhalb von zwei Werktagen mit Terminvorschlägen für unser Gespräch. Es dauert 30 Minuten und kostet nichts.",
        nextVacation: "Ich bin im Urlaub und melde mich ab 11. Januar mit Terminvorschlägen für unser Gespräch. Es dauert 30 Minuten und kostet nichts.",
        more: "Fällt dir bis dahin noch etwas ein, antworte einfach auf diese Mail.",
        signature: ["Viele Grüße aus Ulm", "Ben Kohler"],
        footnote: "Du bekommst diese Mail, weil jemand auf benkohler.de mit dieser Adresse eine Anfrage geschickt hat. Warst du das nicht, kannst du sie ignorieren.",
      },
    },
  },
  en: {
    refresh: "Please reload the page and try again.",
    turnstile: "The security check failed. Please try again.",
    invalidEmail: "Please enter a valid email address.",
    status: {
      okTitle: "Almost done.",
      failTitle: "That didn't work.",
      confirmButton: "Confirm subscription",
      toBlog: "Go to the blog",
    },
    subscribe: {
      methodNotAllowed: "This address only accepts newsletter signups.",
      checkInbox: "Please confirm your subscription using the email in your inbox.",
      unavailable: "Signing up isn't available right now. Please try again later.",
      sendFailed: "The confirmation email couldn't be sent. Please try again later.",
      mail: {
        subject: "Please confirm your blog subscription",
        text: (url) => `Confirm your subscription to updates from Ben Kohler:\n\n${url}\n\nThe link is valid for 48 hours. If you didn't sign up, you can ignore this email.`,
        heading: "Please confirm your subscription",
        intro: "One more click. After that you'll receive new posts about my products and how they're built by email.",
        button: "Confirm subscription",
        footnote: "The link is valid for 48 hours. If you didn't sign up, you can ignore this email.",
      },
    },
    checklist: {
      sentTitle: "The checklist is on its way.",
      sent: "The checklist is on its way. If nothing arrives, please check your spam folder too. It is sent at most once a day.",
      sentAndConfirm: "The checklist is on its way. For the newsletter you'll get a second email, please confirm your subscription there.",
      sentWithoutNewsletter: "The checklist is on its way. Signing up for the newsletter didn't work, please try that again later.",
      sendFailed: "The checklist couldn't be sent. Please try again later.",
      filename: "Checklist-What-will-my-app-cost.pdf",
      subject: "Your checklist: What will my app cost?",
      paragraphs: [
        "Hello,",
        "The checklist is attached. Two pages, to print out or fill in on an iPad.",
        "My tip: start with the boxes on page 1. Whatever you move to a later version makes the first one cheaper.",
        "If you get stuck, just reply to this email.",
      ],
      signature: ["Best wishes from Ulm", "Ben Kohler"],
      footnote: "You're receiving this email because someone requested the checklist for this address on benkohler.de. If that wasn't you, you can ignore it.",
    },
    confirm: {
      invalidLink: "This confirmation link is invalid.",
      unavailable: "Confirming isn't available right now. Please try again later.",
      expiredTitle: "This link is no longer valid.",
      expiredMessage: "The confirmation link is invalid or older than 48 hours. Please sign up again.",
      askTitle: "Confirm your subscription?",
      ask: (email) => `One more click: please confirm that ${email} should receive new posts by email.`,
      failed: "Your subscription couldn't be confirmed. Please try again later.",
      usedTitle: "Link already used.",
      usedMessage: "This link has already confirmed the subscription. If you have unsubscribed and want to come back, please sign up again. If no email arrives, try again tomorrow.",
      doneTitle: "Subscription confirmed.",
      doneMessage: "You'll now receive new posts by email. You can unsubscribe with one click in any message.",
    },
    token: {
      methodNotAllowed: "This address only accepts GET requests.",
      unavailable: "Signing up isn't available right now. Please try again later.",
    },
    contact: {
      methodNotAllowed: "This address only accepts messages sent through the form.",
      thanks: "Thanks, your message has arrived.",
      unavailable: "The form isn't available right now. Please try again later.",
      nameAndMessage: "Please enter your name and a message.",
      tooLong: "Your name or message is too long.",
      sendFailed: "Your message couldn't be sent. Please try again later.",
      limited: "Too many messages are arriving right now. Please try again in an hour or use the email address in the imprint.",
      doneTitle: "Thank you!",
      doneMessage: "Your message has arrived. I'll get back to you.",
      inquiryDoneMessage: "Your request has arrived. You'll get a confirmation by email shortly.",
      mail: {
        subject: "Your request has arrived",
        greeting: "Hello,",
        received: "Thank you for your request, it has reached me.",
        next: "I'll get back to you within two working days with suggested times for our call. It takes 30 minutes and costs nothing.",
        nextVacation: "I'm on vacation and will reply from 11 January with suggested times for our call. It takes 30 minutes and costs nothing.",
        more: "If anything else comes to mind before then, just reply to this email.",
        signature: ["Best wishes from Ulm", "Ben Kohler"],
        footnote: "You're receiving this email because someone sent a request with this address on benkohler.de. If that wasn't you, you can ignore it.",
      },
    },
  },
};
