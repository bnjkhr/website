// Alle Texte der Startseite (src/views/Home.astro), je Sprache. Navigation, Footer und
// gemeinsame Formulartexte kommen aus ui[lang] in ./index.ts.
import type { Lang } from "./index";
import type { FaqCopy, InquiryCopy, PlanCopy } from "./landing";

export interface HomeStrings {
  seo: { title: string; description: string };
  jsonLd: { jobTitle: string; knowsAbout: string[]; inLanguage: string; areaServed: string; services: string[] };
  nav: { plan: string; processes: string; projects: string; faq: string; inquiry: string };
  hero: { titleLines: string[]; lede: string; cta: string; secondary: string; portraitAlt: string };
  stats: { label: string; items: { value: string; label: string }[] };
  fit: {
    title: string;
    yesLead: string;
    yes: string;
    noLead: string;
    no: string;
    cta: string;
    after: string;
    afterVacation: string;
  };
  plan: PlanCopy;
  /** Link unter der Preisspanne zur Checkliste auf der Kostenseite. */
  checklist: string;
  other: { title: string; text: string; link: string };
  familymanager: {
    title: string;
    text: string;
    timeline: { when: string; what: string }[];
    link: string;
    alt: string;
  };
  /** Überschrift des Fallbeispiels TheraBoard. */
  theraboardTitle: string;
  /** Zeile unter FamilyManager mit dem Link zu GymBo. */
  more: { text: string; link: string };
  quotes: { title: string; items: { quote: string; author: string }[] };
  about: { title: string; text: string };
  faq: FaqCopy;
  inquiry: InquiryCopy;
  contactLine: { text: string; link: string };
}

const de: HomeStrings = {
  seo: {
    title: "Apps und Automatisierung für Unternehmen · Ben Kohler, Ulm",
    description: "Ben Kohler aus Ulm baut Apps für Unternehmen und automatisiert wiederkehrende Abläufe, mit KI, wo sie hilft. Zum Festpreis, das Erstgespräch kostet nichts.",
  },
  jsonLd: {
    jobTitle: "Entwickler für Apps und Automatisierung",
    areaServed: "Deutschland",
    services: ["App-Entwicklung für iPhone, iPad und Mac", "Prozesse automatisieren"],
    knowsAbout: ["iOS-App-Entwicklung", "Prozessautomatisierung", "Swift", "SwiftUI", "App Store", "TestFlight"],
    inLanguage: "de-DE",
  },
  nav: { plan: "Ablauf und Preise", processes: "Prozesse automatisieren", projects: "Projekte", faq: "Fragen", inquiry: "Erstgespräch" },
  hero: {
    titleLines: ["Apps und Automatisierung", "für dein Unternehmen."],
    lede: "Ich bin Ben aus Ulm. Ich baue Apps für iPhone, iPad und Mac und automatisiere Abläufe, die in deinem Betrieb jede Woche Zeit kosten. Den Festpreis kennst du, bevor ich anfange.",
    cta: "Erstgespräch anfragen",
    secondary: "Prozesse automatisieren",
    portraitAlt: "Ben Kohler, Entwickler aus Ulm",
  },
  stats: {
    label: "Ben Kohler in Zahlen",
    items: [
      { value: "4 Std. → 30 Min.", label: "Monatsabschluss einer Praxis mit meiner App TheraBoard, vom Inhaber geschätzt" },
      { value: "26 Jahre", label: "Erfahrung, seit September 2000 entwickle ich Software" },
      { value: "1.700+", label: "Konten in meiner App FamilyManager" },
    ],
  },
  fit: {
    title: "Passen wir zusammen?",
    yesLead: "Richtig bin ich für dich, wenn",
    yes: "du ein Unternehmen führst oder gründest, weißt, welches Problem gelöst werden soll, und Zeit und Budget dafür eingeplant hast.",
    noLead: "Nicht richtig bin ich, wenn",
    no: "du den günstigsten Anbieter suchst, ein Spiel willst oder alles in zwei Wochen fertig sein muss.",
    cta: "Erstgespräch anfragen",
    after: "30 Minuten, kostenlos. Danach bekommst du innerhalb von zwei Werktagen ein schriftliches Angebot.",
    afterVacation: "30 Minuten, kostenlos. Nach dem Gespräch bekommst du ein schriftliches Angebot.",
  },
  plan: {
    title: "Erst das Konzept, dann die App.",
    sub: "Du entscheidest nach jedem Schritt, ob es weitergeht.",
    items: [
      { title: "Konzept", text: "Du bekommst einen klickbaren Entwurf der wichtigsten Screens, den Umfang der ersten Version und einen Festpreis für jede Etappe. Das Ergebnis gehört dir, auch wenn du danach mit jemand anderem baust.", time: "rund 1 Woche" },
      { title: "Bau in Etappen", text: "Jede Etappe endet mit einem Ergebnis, das du auf deinem iPhone testest. Jede Woche kommt ein neuer Stand über TestFlight. Du zahlst die Hälfte zum Start und die Hälfte nach der Abnahme.", time: "je rund 2 Wochen" },
      { title: "Weiterentwicklung", text: "Du buchst feste Tage für neue Funktionen, Anpassungen an neue iOS-Versionen und das, was deine Nutzer melden. Drei Monate Mindestlaufzeit, danach monatlich kündbar.", time: "monatlich" },
    ],
    total: {
      lead: "Eine erste Version liegt meist zwischen",
      amount: "15.000 und 25.000\u00a0€",
      note: "Darin sind Konzept und Bau enthalten. Den Festpreis bekommst du schriftlich, bevor ich anfange. Mein Angebot richtet sich an Unternehmen.",
    },
  },
  checklist: "Noch nicht so weit? Nimm die Checkliste „Was kostet meine App?“ mit",
  other: {
    title: "Du brauchst keine App, sondern weniger Handarbeit?",
    text: "Ich automatisiere auch wiederkehrende Abläufe in Unternehmen, zum Beispiel Berichte.",
    link: "Prozesse automatisieren",
  },
  familymanager: {
    title: "FamilyManager: in neun Monaten zur Version 3.0.",
    text: "Aufgaben, Termine und Einkauf für Familien, auch über mehrere Haushalte hinweg. Entworfen, gebaut und veröffentlicht habe ich die App allein.",
    timeline: [
      { when: "3. Februar 2026", what: "die ersten Zeilen Code" },
      { when: "16. Juli", what: "Version 2.1 im App Store" },
      { when: "1. November", what: "Version 3.0 mit neuem Auftritt" },
      { when: "Seitdem", what: "Updates im Mittwochs-Takt" },
    ],
    link: "FamilyManager ansehen",
    alt: "Heute-Ansicht von FamilyManager",
  },
  theraboardTitle: "TheraBoard: Monatsabschluss in der App statt in Excel.",
  more: { text: "Auch von mir: ", link: "GymBo, ein Trainingstagebuch fürs iPhone" },
  quotes: {
    title: "Das sagen Nutzer meiner Apps.",
    items: [
      { quote: "„[…] der Entwickler ist jederzeit erreichbar und setzt Wünsche von Anwender in Windeseile um.“", author: "Freddy221 über FamilyManager, App Store" },
      { quote: "„Wir finden die Umsetzung Klasse und vor allem intuitiv.“", author: "Fam.A.Felix über FamilyManager, App Store" },
    ],
  },
  about: {
    title: "Du sprichst immer mit mir.",
    text: "Ich lebe in Ulm und arbeite bundesweit. Entwurf, Entwicklung und Veröffentlichung kommen von mir.",
  },
  faq: {
    title: "Fragen und Antworten.",
    items: [
      { q: "Wie lange dauert eine erste Version?", a: "Meist 4 bis 6 Wochen nach dem Konzept. Den genauen Plan bekommst du, bevor du den Bau beauftragst." },
      { q: "Was brauchst du von mir?", a: "Eine Person, die entscheiden darf und jede Woche etwa eine Stunde für Rückmeldungen hat. Dazu deine Inhalte und ein Entwicklerkonto bei Apple auf deinen Namen. Beim Einrichten helfe ich dir." },
      { q: "Wem gehört der Code?", a: "Dir. Mit der Bezahlung einer Etappe bekommst du die ausschließlichen Nutzungsrechte daran. Du erhältst den Quellcode mit einer Beschreibung, und die App läuft in deinem App-Store-Konto." },
      { q: "Was passiert nach dem Launch?", a: "Vier Wochen Betreuung sind dabei: Ich beantworte Fragen, beobachte Abstürze und passe Kleinigkeiten an. Deine gesetzlichen Rechte bei Mängeln gelten unabhängig davon. Danach entscheidest du, ob ich weiterentwickle." },
      { q: "Was kostet die Weiterentwicklung?", a: "Du buchst feste Tage im Monat. Den Preis nenne ich dir im Angebot, er hängt davon ab, wie viel du vorhast. Für größere Funktionen bekommst du eine eigene Etappe zum Festpreis." },
      { q: "Warum kostet das Konzept Geld?", a: "Im Konzept wird entschieden, was die App kann und was sie kostet. Das ist Arbeit, und das Ergebnis gehört dir." },
      { q: "Baust du auch für Android?", a: "Auf Anfrage. Mein Schwerpunkt sind iPhone, iPad und Mac. Den passenden Weg klären wir im Erstgespräch." },
    ],
  },
  inquiry: {
    title: "Erzähl mir von deinem Vorhaben.",
    lead: "Ich melde mich innerhalb von zwei Werktagen mit einem Termin für unser Gespräch. Es dauert 30 Minuten und kostet nichts.",
    leadVacation: "Schreib mir jetzt schon. Ich bin im Urlaub und melde mich ab 11. Januar mit Terminvorschlägen für unser Gespräch. Es dauert 30 Minuten und kostet nichts.",
    messageLabel: "Was soll die App können, oder welcher Ablauf kostet dich Zeit?",
    messageError: "Schreib mir ein, zwei Sätze zu deinem Vorhaben.",
    choiceLegend: "Welches Budget hast du eingeplant?",
    choices: [
      { value: "unter-15000", label: "unter 15.000\u00a0€" },
      { value: "15000-25000", label: "15.000 bis 25.000\u00a0€" },
      { value: "ueber-25000", label: "über 25.000\u00a0€" },
      { value: "offen", label: "Weiß ich noch nicht" },
    ],
    defaultChoice: "offen",
  },
  contactLine: {
    text: "Du hast eine Frage zu einer meiner Apps oder ein anderes Anliegen? ",
    link: "Schreib mir hier.",
  },
};

const en: HomeStrings = {
  seo: {
    title: "Apps and automation for businesses · Ben Kohler, Ulm",
    description: "Ben Kohler from Ulm, Germany, builds apps for businesses and automates recurring processes, with AI where it helps. At a fixed price, and the intro call costs nothing.",
  },
  jsonLd: {
    jobTitle: "Developer for apps and automation",
    areaServed: "Germany",
    services: ["App development for iPhone, iPad and Mac", "Process automation"],
    knowsAbout: ["iOS app development", "Process automation", "Swift", "SwiftUI", "App Store", "TestFlight"],
    inLanguage: "en",
  },
  nav: { plan: "Process and pricing", processes: "Automate processes", projects: "Projects", faq: "Questions", inquiry: "Intro call" },
  hero: {
    titleLines: ["Apps and automation", "for your business."],
    lede: "I'm Ben from Ulm, Germany. I build apps for iPhone, iPad and Mac and automate the processes that cost your business time every week. You know the fixed price before I start.",
    cta: "Request an intro call",
    secondary: "Automate processes",
    portraitAlt: "Ben Kohler, developer from Ulm, Germany",
  },
  stats: {
    label: "Ben Kohler in numbers",
    items: [
      { value: "4 hrs → 30 min", label: "to close the month at a practice with my app TheraBoard, as estimated by its owner" },
      { value: "26 years", label: "of experience, I've been developing software since September 2000" },
      { value: "1,700+", label: "accounts in my app FamilyManager" },
    ],
  },
  fit: {
    title: "Are we a good fit?",
    yesLead: "I'm the right person for you if",
    yes: "you run a business or are starting one, know which problem needs solving, and have set aside time and budget for it.",
    noLead: "I'm not the right person if",
    no: "you're looking for the cheapest provider, want a game, or need everything finished in two weeks.",
    cta: "Request an intro call",
    after: "30 minutes, free of charge. After that you get a written proposal within two working days.",
    afterVacation: "30 minutes, free of charge. After the call you get a written proposal.",
  },
  plan: {
    title: "First the concept, then the app.",
    sub: "You decide after every step whether to continue.",
    items: [
      { title: "Concept", text: "You get a clickable prototype of the most important screens, the scope of the first version and a fixed price for each stage. The result is yours, even if you build with someone else afterwards.", time: "about 1 week" },
      { title: "Built in stages", text: "Each stage ends with a result you test on your own iPhone. A new build arrives through TestFlight every week. You pay half at the start and half after acceptance.", time: "about 2 weeks each" },
      { title: "Ongoing development", text: "You book fixed days for new features, adjustments to new iOS versions and whatever your users report. Three-month minimum term, then cancellable monthly.", time: "monthly" },
    ],
    total: {
      lead: "A first version usually costs",
      amount: "€15,000 to €25,000",
      note: "Concept and build are included. You get the fixed price in writing before I start. My offer is aimed at businesses.",
    },
  },
  checklist: "Not there yet? Take the checklist “What will my app cost?” with you",
  other: {
    title: "Do you need less manual work rather than an app?",
    text: "I also automate recurring processes in companies, for example reports.",
    link: "Automate processes",
  },
  familymanager: {
    title: "FamilyManager: version 3.0 in nine months.",
    text: "Tasks, appointments and shopping for families, including across several households. I designed, built and released the app on my own.",
    timeline: [
      { when: "3 February 2026", what: "the first lines of code" },
      { when: "16 July", what: "version 2.1 in the App Store" },
      { when: "1 November", what: "version 3.0 with a new look" },
      { when: "Since then", what: "updates every Wednesday" },
    ],
    link: "See FamilyManager",
    alt: "The Today view of FamilyManager",
  },
  theraboardTitle: "TheraBoard: closing the month in an app instead of Excel.",
  more: { text: "Also by me: ", link: "GymBo, a workout log for iPhone" },
  quotes: {
    title: "What users of my apps say.",
    items: [
      { quote: "“[…] the developer is always reachable and implements users' wishes in no time.”", author: "Freddy221 on FamilyManager, App Store, translated from German" },
      { quote: "“We think it's well done and, above all, intuitive.”", author: "Fam.A.Felix on FamilyManager, App Store, translated from German" },
    ],
  },
  about: {
    title: "You always talk to me.",
    text: "I live in Ulm, Germany, and work with clients across the country. Design, development and release all come from me.",
  },
  faq: {
    title: "Questions and answers.",
    items: [
      { q: "How long does a first version take?", a: "Usually 4 to 6 weeks after the concept. You get the detailed plan before you commission the build." },
      { q: "What do you need from me?", a: "One person who can make decisions and has about an hour a week for feedback. Plus your content and an Apple developer account in your name. I'll help you set it up." },
      { q: "Who owns the code?", a: "You do. When you pay for a stage, you receive the exclusive usage rights to it. You get the source code with a description, and the app runs in your App Store account." },
      { q: "What happens after launch?", a: "Four weeks of support are included: I answer questions, watch for crashes and adjust small things. Your statutory rights in case of defects apply regardless. After that you decide whether I keep developing." },
      { q: "What does ongoing development cost?", a: "You book fixed days each month. I tell you the price in the proposal; it depends on how much you plan. For larger features you get a stage of its own at a fixed price." },
      { q: "Why does the concept cost money?", a: "The concept is where we decide what the app does and what it costs. That is work, and the result is yours." },
      { q: "Do you build for Android too?", a: "On request. My focus is iPhone, iPad and Mac. We'll work out the right approach in the intro call." },
    ],
  },
  inquiry: {
    title: "Tell me about your project.",
    lead: "I'll get back to you within two working days with a time for our call. It takes 30 minutes and costs nothing.",
    leadVacation: "Write to me now. I'm on vacation and will reply from 11 January with suggested times for our call. It takes 30 minutes and costs nothing.",
    messageLabel: "What should the app do, or which process costs you time?",
    messageError: "Write me a sentence or two about your project.",
    choiceLegend: "What budget have you set aside?",
    choices: [
      { value: "unter-15000", label: "under €15,000" },
      { value: "15000-25000", label: "€15,000 to €25,000" },
      { value: "ueber-25000", label: "over €25,000" },
      { value: "offen", label: "I don't know yet" },
    ],
    defaultChoice: "offen",
  },
  contactLine: {
    text: "Do you have a question about one of my apps, or something else on your mind? ",
    link: "Write to me here.",
  },
};

export const homeStrings: Record<Lang, HomeStrings> = { de, en };
