// Alle Texte der Seite „Prozesse automatisieren“ (src/views/Processes.astro), je Sprache.
// Navigation, Footer und gemeinsame Formulartexte kommen aus ui[lang] in ./index.ts.
import type { Lang } from "./index";
import type { FaqCopy, InquiryCopy, PlanCopy } from "./landing";

export interface ProcessesStrings {
  seo: { title: string; description: string };
  jsonLd: { serviceName: string; breadcrumbHome: string; inLanguage: string };
  nav: { plan: string; faq: string; apps: string; inquiry: string };
  hero: { title: string; lede: string; cta: string; secondary: string };
  flow: {
    title: string;
    note: string;
    steps: { title: string; note: string; kind?: "dropped" | "ai" }[];
  };
  signs: { title: string; items: string[] };
  /** Rechnung mit 46 Arbeitswochen im Jahr. */
  hours: { title: string; text: string; items: { week: string; year: string }[]; note: string };
  /** Überschrift des Fallbeispiels TheraBoard. */
  theraboardTitle: string;
  ways: { title: string; sub: string; items: { term: string; text: string }[] };
  plan: PlanCopy;
  me: {
    title: string;
    paragraphs: string[];
    imageAlt: string;
    link: string;
    /** id des Blogbeitrags in der Sprache der Seite. */
    linkPost: string;
  };
  faq: FaqCopy;
  inquiry: InquiryCopy;
}

const de: ProcessesStrings = {
  seo: {
    title: "Prozesse automatisieren, mit KI wo sie hilft · Ben Kohler",
    description: "Ben Kohler aus Ulm automatisiert wiederkehrende Abläufe in Unternehmen, mit KI, wo sie hilft. Erst die Analyse, dann die Umsetzung. Das Erstgespräch kostet nichts.",
  },
  jsonLd: { serviceName: "Prozesse automatisieren", breadcrumbHome: "Startseite", inLanguage: "de-DE" },
  nav: { plan: "Ablauf und Preise", faq: "Fragen", apps: "App entwickeln", inquiry: "Erstgespräch" },
  hero: {
    title: "Weniger Handarbeit im Büro.",
    lede: "Ich schaue mir an, wie ihr arbeitet, und automatisiere, was sich lohnt. Mit KI, wo sie hilft, und ohne, wo es einfacher geht.",
    cta: "Erstgespräch anfragen",
    secondary: "Ablauf und Preise",
  },
  flow: {
    title: "Der Bericht am Montag",
    note: "Ein ausgedachtes Beispiel",
    steps: [
      { title: "Zahlen aus drei Programmen holen", note: "läuft automatisch, ohne KI" },
      { title: "Liste für die Ablage ausdrucken", note: "fällt weg, niemand liest sie", kind: "dropped" },
      { title: "Auffälligkeiten zusammenfassen", note: "schreibt die KI als Vorschlag", kind: "ai" },
      { title: "Prüfen und verschicken", note: "bleibt bei dir" },
    ],
  },
  signs: {
    title: "Kommt dir das bekannt vor?",
    items: [
      "Jede Woche baut jemand denselben Bericht aus mehreren Quellen zusammen.",
      "Daten aus E-Mails oder PDFs werden in ein anderes Programm abgetippt.",
      "Anfragen werden von Hand gelesen, sortiert und weitergeleitet.",
      "Nur eine Person weiß, wie es geht. Ist sie im Urlaub, bleibt es liegen.",
    ],
  },
  hours: {
    title: "Drei Stunden pro Woche sind 138 Stunden im Jahr.",
    text: "Zähl die Stunden für eine Aufgabe und nimm sie mal das, was eine Arbeitsstunde bei euch kostet. Dann weißt du, was es kostet, nichts zu ändern.",
    items: [
      { week: "1 Stunde pro Woche", year: "46 Stunden" },
      { week: "3 Stunden pro Woche", year: "138 Stunden" },
      { week: "8 Stunden pro Woche", year: "368 Stunden" },
    ],
    note: "Im Jahr, gerechnet mit 46 Arbeitswochen. Wie viel davon wegfallen kann, steht in der Analyse.",
  },
  theraboardTitle: "So sah das bei einer Praxis aus.",
  ways: {
    title: "Nicht alles braucht KI.",
    sub: "Für jeden Schritt in einem Ablauf gibt es vier Möglichkeiten. Welche passt, entscheiden wir gemeinsam.",
    items: [
      { term: "Weglassen", text: "Manche Berichte liest niemand mehr. Dann ist es am besten, sie nicht mehr zu schreiben." },
      { term: "Vereinfachen", text: "Oft reicht eine feste Regel oder eine Verbindung zwischen zwei Programmen." },
      { term: "Mit KI automatisieren", text: "Das lohnt sich, wenn Texte gelesen, zusammengefasst oder eingeordnet werden müssen." },
      { term: "Beim Menschen lassen", text: "Das gilt für alles, wofür jemand die Verantwortung hat. Die KI bereitet vor, ein Mensch entscheidet." },
    ],
  },
  plan: {
    title: "Erst zuschauen, dann bauen.",
    sub: "Du entscheidest nach jedem Schritt, ob es weitergeht.",
    items: [
      { title: "Analyse", text: "Ich spreche mit den Leuten, die die Arbeit machen, und sehe mir bis zu drei Abläufe an. Du bekommst schriftlich, was sich lohnt, was nicht und was die Umsetzung kostet. Das Ergebnis gehört dir.", time: "rund 1 Woche" },
      { title: "Umsetzung", text: "Wir fangen mit dem Ablauf an, der am meisten bringt. Ich prüfe die Automatisierung an euren echten Fällen, bevor sie in den Alltag geht.", time: "je Ablauf" },
      { title: "Betreuung", text: "Programme und Abläufe ändern sich. Wenn du willst, halte ich die Automatisierung aktuell.", time: "monatlich" },
    ],
    total: {
      lead: "Analyse und erste Automatisierung liegen meist zwischen",
      amount: "6.000 und 15.000\u00a0€",
      note: "Den Festpreis für jeden Schritt bekommst du schriftlich, bevor ich damit anfange. Mein Angebot richtet sich an Unternehmen, alle Angaben verstehen sich zuzüglich Umsatzsteuer.",
    },
  },
  me: {
    title: "26 Jahre Erfahrung, und KI jeden Tag.",
    paragraphs: [
      "Ich bin Ben aus Ulm. Seit September 2000 entwickle ich Software und kenne Abläufe in Unternehmen von innen. Meine eigenen Apps baue ich allein. Einen großen Teil der Umsetzung erledigen KI-Agenten, mit festen Regeln, Prüfungen und meiner Freigabe am Ende.",
      "In der Region Ulm komme ich gern vorbei und schaue vor Ort zu.",
    ],
    imageAlt: "Ben Kohler aus Ulm",
    link: "So arbeite ich mit KI",
    linkPost: "mein-setup-claude-code",
  },
  faq: {
    title: "Fragen und Antworten.",
    items: [
      { q: "Wo landen unsere Daten?", a: "Das klären wir, bevor ich etwas baue: welche Daten nötig sind, welcher Dienst sie verarbeitet und wo. Den Vertrag zur Auftragsverarbeitung schließen wir vorher." },
      { q: "Was, wenn die KI etwas falsch macht?", a: "Damit rechne ich. Deshalb prüfe ich an echten Fällen, und bei wichtigen Schritten gibt ein Mensch frei." },
      { q: "Müssen wir neue Software kaufen?", a: "Ich fange mit dem an, was ihr habt. Kosten für zusätzliche Dienste stehen vorher im Angebot." },
      { q: "Kostet das Arbeitsplätze?", a: "Mir geht es um Aufgaben, die liegen bleiben oder nerven. Was ihr mit der gewonnenen Zeit macht, entscheidet ihr." },
      { q: "Und wenn sich nichts lohnt?", a: "Dann steht genau das in der Analyse." },
      { q: "Was machst du nicht?", a: "Ich gebe keine ChatGPT-Schulungen und baue keine Systeme, die automatisch über Menschen entscheiden, zum Beispiel über Bewerbungen." },
    ],
  },
  inquiry: {
    title: "Welche Aufgabe nervt am meisten?",
    lead: "Ich melde mich innerhalb von zwei Werktagen mit einem Termin für unser Gespräch. Es dauert 30 Minuten und kostet nichts.",
    leadVacation: "Ich bin im Urlaub und melde mich ab 11. Januar mit einem Termin für unser Gespräch. Es dauert 30 Minuten und kostet nichts.",
    messageLabel: "Welche Aufgabe willst du loswerden?",
    messageError: "Beschreib die Aufgabe in ein, zwei Sätzen.",
    choiceLegend: "Wie oft fällt sie an? (optional)",
    choices: [
      { value: "taeglich", label: "täglich" },
      { value: "woechentlich", label: "wöchentlich" },
      { value: "monatlich", label: "monatlich" },
      { value: "seltener", label: "seltener" },
    ],
    finePrefix: "Bitte schick noch keine vertraulichen Daten mit. ",
  },
};

const en: ProcessesStrings = {
  seo: {
    title: "Automate processes, with AI where it helps · Ben Kohler",
    description: "Ben Kohler from Ulm, Germany, automates recurring processes in companies, with AI where it helps. First the analysis, then the implementation. The intro call costs nothing.",
  },
  jsonLd: { serviceName: "Process automation", breadcrumbHome: "Home", inLanguage: "en" },
  nav: { plan: "Process and pricing", faq: "Questions", apps: "Build an app", inquiry: "Intro call" },
  hero: {
    title: "Less manual work in the office.",
    lede: "I look at how you work and automate what's worth it. With AI where it helps, and without where something simpler does the job.",
    cta: "Request an intro call",
    secondary: "Process and pricing",
  },
  flow: {
    title: "The Monday report",
    note: "A made-up example",
    steps: [
      { title: "Pull figures from three programs", note: "runs automatically, without AI" },
      { title: "Print a list for the filing cabinet", note: "dropped, nobody reads it", kind: "dropped" },
      { title: "Summarize anything unusual", note: "the AI writes it as a suggestion", kind: "ai" },
      { title: "Check and send", note: "stays with you" },
    ],
  },
  signs: {
    title: "Sound familiar?",
    items: [
      "Every week someone assembles the same report from several sources.",
      "Data from emails or PDFs is retyped into another program.",
      "Requests are read, sorted and forwarded by hand.",
      "Only one person knows how it works. When they're on vacation, it stays undone.",
    ],
  },
  hours: {
    title: "Three hours a week are 138 hours a year.",
    text: "Count the hours for one task and multiply them by what an hour of work costs you. Then you know what it costs to change nothing.",
    items: [
      { week: "1 hour a week", year: "46 hours" },
      { week: "3 hours a week", year: "138 hours" },
      { week: "8 hours a week", year: "368 hours" },
    ],
    note: "Per year, based on 46 working weeks. The analysis tells you how much of that can go.",
  },
  theraboardTitle: "What this looked like for one practice.",
  ways: {
    title: "Not everything needs AI.",
    sub: "For every step in a process there are four options. We decide together which one fits.",
    items: [
      { term: "Leave it out", text: "Some reports nobody reads anymore. Then the best thing is to stop writing them." },
      { term: "Simplify", text: "Often a fixed rule or a connection between two programs is enough." },
      { term: "Automate with AI", text: "That pays off when texts have to be read, summarized or classified." },
      { term: "Leave it with a person", text: "That goes for everything someone is responsible for. The AI prepares, a person decides." },
    ],
  },
  plan: {
    title: "First watch, then build.",
    sub: "You decide after every step whether to continue.",
    items: [
      { title: "Analysis", text: "I talk to the people who do the work and look at up to three processes. You get in writing what is worth doing, what isn't and what the implementation costs. The result is yours.", time: "about 1 week" },
      { title: "Implementation", text: "We start with the process that brings the most. I test the automation on your real cases before it goes into daily use.", time: "per process" },
      { title: "Maintenance", text: "Programs and processes change. If you want, I keep the automation up to date.", time: "monthly" },
    ],
    total: {
      lead: "Analysis and a first automation usually cost",
      amount: "€6,000 to €15,000",
      note: "You get the fixed price for each step in writing before I start it. My offer is aimed at businesses, and all figures are plus VAT.",
    },
  },
  me: {
    title: "26 years of experience, and AI every day.",
    paragraphs: [
      "I'm Ben from Ulm, Germany. I've been developing software since September 2000 and know how processes in companies work from the inside. I build my own apps on my own. A large part of the implementation is done by AI agents, with fixed rules, checks and my approval at the end.",
      "In the Ulm region I'm happy to drop by and watch on site.",
    ],
    imageAlt: "Ben Kohler from Ulm, Germany",
    link: "How I work with AI",
    linkPost: "how-i-build-apps-with-claude-code",
  },
  faq: {
    title: "Questions and answers.",
    items: [
      { q: "Where does our data end up?", a: "We settle that before I build anything: which data is needed, which service processes it and where. We sign the data processing agreement beforehand." },
      { q: "What if the AI gets something wrong?", a: "I expect that. That's why I test on real cases, and for important steps a person signs off." },
      { q: "Do we have to buy new software?", a: "I start with what you have. Costs for additional services are in the proposal beforehand." },
      { q: "Will this cost jobs?", a: "I'm after tasks that pile up or annoy people. What you do with the time you gain is up to you." },
      { q: "And if nothing is worth automating?", a: "Then that is exactly what the analysis says." },
      { q: "What don't you do?", a: "I don't run ChatGPT training courses, and I don't build systems that automatically make decisions about people, for example about job applications." },
    ],
  },
  inquiry: {
    title: "Which task annoys you the most?",
    lead: "I'll get back to you within two working days with a time for our call. It takes 30 minutes and costs nothing.",
    leadVacation: "I'm on vacation and will reply from 11 January with a time for our call. It takes 30 minutes and costs nothing.",
    messageLabel: "Which task do you want to get rid of?",
    messageError: "Describe the task in a sentence or two.",
    choiceLegend: "How often does it come up? (optional)",
    choices: [
      { value: "taeglich", label: "daily" },
      { value: "woechentlich", label: "weekly" },
      { value: "monatlich", label: "monthly" },
      { value: "seltener", label: "less often" },
    ],
    finePrefix: "Please don't send any confidential data yet. ",
  },
};

export const processesStrings: Record<Lang, ProcessesStrings> = { de, en };
