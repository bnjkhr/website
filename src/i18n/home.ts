// Alle Texte der Startseite (src/views/Home.astro), je Sprache. Navigation, Footer und
// Formulare kommen aus ui[lang] in ./index.ts.
import type { Lang } from "./index";

export interface HomeCard {
  id?: string;
  meta: string;
  name: string;
  desc: string;
  href: string;
}

export interface HomeStrings {
  seo: { title: string; description: string; rssTitle: string };
  jsonLd: { jobTitle: string; knowsAbout: string[]; inLanguage: string };
  hero: {
    title: string;
    lede: string;
    ctaProjects: string;
    ctaIdea: string;
    portraitAlt: string;
  };
  stats: { label: string; items: { value: string; label: string }[] };
  familymanager: { eyebrow: string; claim: string; desc: string; link: string; alt: string };
  theraboard: { eyebrow: string; claim: string; desc: string; link: string };
  maison: { eyebrow: string; claim: string; desc: string; link: string };
  work: {
    title: string;
    lede: string;
    steps: { title: string; text: string }[];
    equity: { text: string; link: string };
    cta: string;
    costLink: string;
  };
  credo: {
    sentence: string;
    lead: string;
    items: { title: string; text: string }[];
    outro: string;
  };
  testimonials: { title: string; stars: string; source: string; items: { quote: string; author: string; app: string }[] };
  kept: { title: string; intro: string; cards: HomeCard[] };
  extras: { title: string; intro: string; cards: HomeCard[] };
  journal: { title: string; allPosts: string; readPost: string };
  about: {
    title: string;
    paragraphs: string[];
    pressHeading: string;
    press: { label: string; title: string; href: string }[];
  };
}

const de: HomeStrings = {
  seo: {
    title: "Ben Kohler · iOS-Entwickler aus Ulm",
    description: "Ben Kohler aus Ulm entwickelt Apps für iPhone und iPad, darunter FamilyManager und TheraBoard, und baut die Hautpflegemarke MAISON BENCHRIS auf. Auch im Auftrag.",
    rssTitle: "Ben Kohler Blog",
  },
  jsonLd: {
    jobTitle: "iOS-Entwickler",
    knowsAbout: ["iOS-App-Entwicklung", "Swift", "SwiftUI", "App Store", "TestFlight"],
    inLanguage: "de-DE",
  },
  hero: {
    title: "Apps für den Alltag.",
    lede: "Ich bin Ben, iOS-Entwickler aus Ulm. Ich entwickle Apps für Familien und Therapiepraxen, baue eine Hautpflegemarke auf und setze auf Anfrage deine Idee um.",
    ctaProjects: "Projekte ansehen",
    ctaIdea: "Was sie verbindet",
    portraitAlt: "Ben Kohler, Produktentwickler aus Ulm",
  },
  stats: {
    label: "Ben Kohler in Zahlen",
    items: [
      { value: "26 Jahre", label: "Erfahrung, seit September 2000 entwickle ich Software" },
      { value: "4.000+", label: "Nutzerinnen und Nutzer über alle meine Apps" },
      { value: "2.000+", label: "FamilyManager-Konten in über 1.200 Haushalten" },
      { value: "40+", label: "App-Updates in den letzten 12 Monaten" },
    ],
  },
  familymanager: {
    eyebrow: "Familie",
    claim: "Abhaken statt Nachhaken.",
    desc: "Mit FamilyManager arbeite ich daran, den Überblick im Familienalltag zu erleichtern. Auch dann, wenn die Familie in mehreren Haushalten lebt.",
    link: "FamilyManager ansehen",
    alt: "FamilyManager Heute-Ansicht",
  },
  theraboard: {
    eyebrow: "Therapiepraxen · in Erprobung",
    claim: "Der Monatsabschluss. Auf dem iPad.",
    desc: "TheraBoard bringt Abrechnung, Kasse und Kontoauszug zusammen. Für Physio- und Therapiepraxen, die wissen wollen, was nach Kosten übrig bleibt.",
    link: "TheraBoard ansehen",
  },
  maison: {
    eyebrow: "Pflege · in Vorbereitung",
    claim: "Mein nächstes Projekt geht über Software hinaus.",
    desc: "Mit MAISON BENCHRIS arbeite ich an einer Hautpflegemarke. Mein Ziel ist Pflege, die sich einfach in den Alltag einbauen lässt.",
    link: "Zu MAISON BENCHRIS",
  },
  work: {
    title: "Deine App. Von mir gebaut.",
    lede: "Ich baue Apps im Auftrag, vom ersten Entwurf bis in den App Store. Bei mir hast du eine feste Ansprechperson: mich.",
    steps: [
      { title: "1 · Klären", text: "Wir sprechen über Idee und Umfang. Du bekommst ein schriftliches Festpreis-Angebot ab 999 €, bevor irgendetwas losgeht." },
      { title: "2 · Bauen", text: "Ich baue die erste Version nativ fürs iPhone. Jede Woche landet ein neuer Stand über TestFlight auf deinem Gerät." },
      { title: "3 · Veröffentlichen", text: "Ich begleite den Weg in den App Store und bleibe danach Ansprechperson." },
    ],
    equity: { text: "Überzeugt mich deine Idee, steige ich auch mit Anteilen ein.", link: "So funktioniert die Beteiligung" },
    cta: "App entwickeln lassen",
    costLink: "Was kostet eine App?",
  },
  credo: {
    sentence: "Alles, was ich baue, setzt im Alltag an.",
    lead: "Lange habe ich vor allem gesehen, wie unterschiedlich meine Projekte sind. Erst mit der Hautpflegemarke fiel mir auf, was sie gemeinsam haben: Jedes hilft bei etwas, das immer wieder ansteht.",
    items: [
      { title: "Zusammenleben", text: "Wie eine Familie ihren Tag organisiert. Auch dann, wenn sie in mehreren Haushalten lebt." },
      { title: "Wirtschaften", text: "Wie eine Therapiepraxis am Monatsende sieht, was übrig bleibt." },
      { title: "Sich kümmern", text: "Wie Pflege in den Tag passt, ohne zur zusätzlichen Aufgabe zu werden." },
      { title: "Bewegen", text: "Wie man beim Training dranbleibt, weil man sieht, was beim letzten Mal ging." },
    ],
    outro: "",
  },
  testimonials: {
    title: "Was Nutzer sagen.",
    stars: "5 von 5 Sternen",
    source: "Bewertungen aus dem App Store",
    items: [
      { quote: "Es ist der beste Kalender seit der Erfindung von Apps. Er beinhaltet alle wichtigen Funktionen, ist nicht überladen mit unnützem Zeugs und der Entwickler ist jederzeit erreichbar und setzt Wünsche von Anwender in Windeseile um.", author: "Freddy221", app: "FamilyManager" },
      { quote: "Nach vielen Versuchen mit doppelten Kalendern und geteilten Tabellen und Notizen fand unsere Patchworkfamilie diese App. Wir finden die Umsetzung Klasse und vor allem intuitiv.", author: "Fam.A.Felix", app: "FamilyManager" },
    ],
  },
  kept: {
    title: "Läuft weiter.",
    intro: "Beide Apps gibt es weiter. Fehler behebe ich, neue Funktionen kommen vorerst nicht.",
    cards: [
      { id: "gymbo", meta: "iPhone und Apple Watch", name: "GymBo", desc: "Trainingstagebuch: festhalten, was im Training passiert.", href: "https://gymbo.benkohler.de/" },
      { meta: "macOS", name: "StarTune", desc: "Songs schneller favorisieren.", href: "https://startune.benkohler.de/" },
    ],
  },
  extras: {
    title: "Kleinere Projekte",
    intro: "Experimente rund um Produktfeedback und Inhalte im Netz.",
    cards: [
      { meta: "Web · Beta", name: "RoadLight", desc: "Feedback, Voting und Roadmap an einem Ort.", href: "https://roadlight.pro/" },
      { meta: "Chrome · Beta", name: "Chrome AI Filter", desc: "KI-Inhalte im Feed sichtbar machen.", href: "https://github.com/bnjkhr/Chrome_AI_filter" },
    ],
  },
  journal: { title: "Was zwischen den Releases passiert.", allPosts: "Alle Beiträge", readPost: "Beitrag lesen" },
  about: {
    title: "Ein bisschen mehr über mich.",
    paragraphs: [
      "Ich bin Ben, 44, und lebe in Ulm. Ich entwickle seit vielen Jahren Software, am liebsten Apps, die im Alltag wirklich helfen.",
      "FamilyManager ist aus unserem Patchwork-Alltag entstanden: vier Familien, sechs Kinder und ein Kalender, der für alle passen muss. Beim Innovation-Pitch der IHK Ulm hat die App den zweiten Platz gemacht.",
    ],
    pressHeading: "Presse und Podcasts",
    press: [
      { label: "ulm-news.de · Dezember 2026", title: "FamilyManager – ein StartUp aus Ulm, das Furore macht", href: "https://www.ulm-news.de/news/familymanager-ein-startup-aus-ulm-das-furore-macht/" },
      { label: "Zu Gast im Podcast", title: "Happy Bootstrapping · Wie FamilyManager entstanden ist", href: "https://happy-bootstrapping.de/ben-kohler-familymanager-familien-app-neben-dem-vollzeitjob-184/" },
    ],
  },
};

const en: HomeStrings = {
  seo: {
    title: "Ben Kohler · iOS developer from Ulm, Germany",
    description: "Ben Kohler from Ulm, Germany, builds apps for iPhone and iPad, including FamilyManager and TheraBoard, and is building the skincare brand MAISON BENCHRIS. Also for clients.",
    rssTitle: "Ben Kohler Blog",
  },
  jsonLd: {
    jobTitle: "iOS developer",
    knowsAbout: ["iOS app development", "Swift", "SwiftUI", "App Store", "TestFlight"],
    inLanguage: "en",
  },
  hero: {
    title: "Apps for everyday life.",
    lede: "I'm Ben, an iOS developer from Ulm, Germany. I build apps for families and therapy practices, I'm building a skincare brand, and I build your app on request.",
    ctaProjects: "See the projects",
    ctaIdea: "What connects them",
    portraitAlt: "Ben Kohler, product developer from Ulm, Germany",
  },
  stats: {
    label: "Ben Kohler in numbers",
    items: [
      { value: "26 years", label: "of experience, building software since September 2000" },
      { value: "4,000+", label: "users across all my apps" },
      { value: "2,000+", label: "FamilyManager accounts in more than 1,200 households" },
      { value: "40+", label: "app updates in the last 12 months" },
    ],
  },
  familymanager: {
    eyebrow: "Family",
    claim: "Checked off. Not chased.",
    desc: "With FamilyManager I'm working on making it easier to keep track of family life, even when the family lives in more than one household.",
    link: "See FamilyManager",
    alt: "FamilyManager Today view",
  },
  theraboard: {
    eyebrow: "Therapy practices · pilot phase",
    claim: "The monthly close. On the iPad.",
    desc: "TheraBoard brings billing, cash register and bank statement together. For physiotherapy and therapy practices that want to know what is left after costs. The app is in German.",
    link: "See TheraBoard (in German)",
  },
  maison: {
    eyebrow: "Skincare · coming soon",
    claim: "My next project goes beyond software.",
    desc: "With MAISON BENCHRIS I'm working on a skincare brand. My goal is skincare that fits easily into everyday life.",
    link: "Go to MAISON BENCHRIS",
  },
  work: {
    title: "Your app. Built by me.",
    lede: "I build apps on commission, from the first sketch to the App Store. With me you have one fixed point of contact: me.",
    steps: [
      { title: "1 · Clarify", text: "We talk about your idea and scope. You get a written fixed-price quote from €999 before anything starts." },
      { title: "2 · Build", text: "I build the first version natively for the iPhone. Every week a new build lands on your device through TestFlight." },
      { title: "3 · Launch", text: "I take you through the App Store release and stay your point of contact afterwards." },
    ],
    equity: { text: "If your idea convinces me, I can also come on board for equity.", link: "How the equity option works" },
    cta: "Hire an app developer",
    costLink: "What does an app cost?",
  },
  credo: {
    sentence: "Everything I build starts from everyday life.",
    lead: "For a long time I mostly saw how different my projects are. Only with the skincare brand did I notice what they have in common: each one helps with something that comes up again and again.",
    items: [
      { title: "Living together", text: "How a family organises its day, even when it lives in more than one household." },
      { title: "Running a practice", text: "How a therapy practice sees at the end of the month what is left." },
      { title: "Taking care", text: "How skincare fits into the day without turning into one more chore." },
      { title: "Moving", text: "How you stick with training because you can see what worked last time." },
    ],
    outro: "",
  },
  testimonials: {
    title: "What users say.",
    stars: "5 out of 5 stars",
    source: "App Store reviews, translated from German",
    items: [
      { quote: "It's the best calendar since apps were invented. It has all the important features, isn't cluttered with useless stuff, and the developer is always reachable and implements users' wishes in no time.", author: "Freddy221", app: "FamilyManager" },
      { quote: "After many attempts with duplicate calendars and shared spreadsheets and notes, our blended family found this app. We think it's well done and, above all, intuitive.", author: "Fam.A.Felix", app: "FamilyManager" },
    ],
  },
  kept: {
    title: "Still running.",
    intro: "Both apps are still available. I fix bugs, but new features are on hold for now.",
    cards: [
      { id: "gymbo", meta: "iPhone and Apple Watch", name: "GymBo", desc: "Workout journal: keep track of what happens in your workouts.", href: "https://gymbo.benkohler.de/" },
      { meta: "macOS", name: "StarTune", desc: "Favourite songs faster.", href: "https://startune.benkohler.de/" },
    ],
  },
  extras: {
    title: "Smaller projects",
    intro: "Experiments around product feedback and content on the web.",
    cards: [
      { meta: "Web · Beta", name: "RoadLight", desc: "Feedback, voting and roadmap in one place.", href: "https://roadlight.pro/" },
      { meta: "Chrome · Beta", name: "Chrome AI Filter", desc: "Make AI-generated content visible in your feed.", href: "https://github.com/bnjkhr/Chrome_AI_filter" },
    ],
  },
  journal: { title: "What happens between releases.", allPosts: "All posts", readPost: "Read the post" },
  about: {
    title: "A little more about me.",
    paragraphs: [
      "I'm Ben, 44, and I live in Ulm, Germany. I've been building software for many years, and I like best building apps that really help in everyday life.",
      "FamilyManager grew out of our blended-family life: four families, six kids and one calendar that has to work for everyone. At the IHK Ulm innovation pitch, the app took second place.",
    ],
    pressHeading: "Press and podcasts",
    press: [
      { label: "ulm-news.de · December 2026 (in German)", title: "FamilyManager – ein StartUp aus Ulm, das Furore macht", href: "https://www.ulm-news.de/news/familymanager-ein-startup-aus-ulm-das-furore-macht/" },
      { label: "Guest on the podcast (in German)", title: "Happy Bootstrapping · How FamilyManager came about", href: "https://happy-bootstrapping.de/ben-kohler-familymanager-familien-app-neben-dem-vollzeitjob-184/" },
    ],
  },
};

export const homeStrings: Record<Lang, HomeStrings> = { de, en };
