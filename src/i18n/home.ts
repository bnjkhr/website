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
  gymbo: { eyebrow: string; claim: string; desc: string; link: string; alt: string };
  track4kids: { eyebrow: string; claim: string; desc: string; link: string; alt: string };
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
  extras: { title: string; intro: string; cards: HomeCard[] };
  journal: { title: string; allPosts: string; readPost: string };
  about: {
    title: string;
    text: string;
    pressLabel: string;
    pressTitle: string;
  };
}

const de: HomeStrings = {
  seo: {
    title: "Ben Kohler · iOS-Entwickler aus Ulm",
    description: "Ben Kohler aus Ulm entwickelt Apps für iPhone und iPad: FamilyManager, Track4Kids, GymBo, TheraBoard und StarTune. Auch im Auftrag.",
    rssTitle: "Ben Kohler Blog",
  },
  jsonLd: {
    jobTitle: "iOS-Entwickler",
    knowsAbout: ["iOS-App-Entwicklung", "Swift", "SwiftUI", "App Store", "TestFlight"],
    inLanguage: "de-DE",
  },
  hero: {
    title: "Apps für den Alltag.",
    lede: "Ich bin Ben, iOS-Entwickler aus Ulm. Ich entwickle Apps für Familie, Training, Kinder und Therapiepraxen und setze auf Anfrage deine Idee um.",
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
  gymbo: {
    eyebrow: "Training",
    claim: "Festhalten, was im Training passiert.",
    desc: "Mit GymBo entwickle ich ein Trainingstagebuch fürs iPhone: Übungen dokumentieren und beim nächsten Mal nachsehen, wo man aufgehört hat.",
    link: "GymBo ansehen",
    alt: "GymBo Aktivität mit Wochenziel und Check-in",
  },
  track4kids: {
    eyebrow: "Kinder · Beta",
    claim: "Verstehen statt Kalorien zählen.",
    desc: "Kinder von 9 bis 12 sammeln Lebensmittel als Karten und stellen Teams für Arenen zusammen. Ohne Tracking und ohne Druck.",
    link: "Track4Kids ansehen",
    alt: "Track4Kids Entdecken-Ansicht mit Kartenkatalog",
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
    sentence: "Alle fünf Projekte setzen im Alltag an.",
    lead: "Lange habe ich vor allem gesehen, wie unterschiedlich die Projekte sind. Erst mit der Hautpflegemarke fiel mir auf, was sie gemeinsam haben: Jedes hilft bei etwas, das immer wieder ansteht.",
    items: [
      { title: "Zusammenleben", text: "Wie eine Familie ihren Tag organisiert. Auch dann, wenn sie in mehreren Haushalten lebt." },
      { title: "Bewegen", text: "Wie man beim Training dranbleibt, weil man sieht, was beim letzten Mal ging." },
      { title: "Lernen", text: "Wie Kinder verstehen, was Essen mit ihnen macht, ohne Zahlen und ohne Druck." },
      { title: "Wirtschaften", text: "Wie eine Therapiepraxis am Monatsende sieht, was übrig bleibt." },
      { title: "Sich kümmern", text: "Wie Pflege in den Tag passt, ohne zur zusätzlichen Aufgabe zu werden." },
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
      { quote: "Clean und auf den Punkt. Das was ich von einer tollen Watch App erwarte. Und stetig am verbessern! Es macht echt einfach noch mehr Spaß mit dieser App zu trainieren und das iPhone im Schrank zu lassen.", author: "Nachbarshund", app: "GymBo" },
      { quote: "Es wurde so viel an Punkten mitbedacht, rundum gelungene App.", author: "J0na123", app: "GymBo" },
    ],
  },
  extras: {
    title: "Weitere Projekte",
    intro: "Daneben gibt es kleinere Projekte rund um Musik, Nahrungsergänzung, Produktfeedback und Inhalte im Netz.",
    cards: [
      { meta: "macOS · Live", name: "StarTune", desc: "Songs schneller favorisieren.", href: "https://startune.benkohler.de/" },
      { meta: "iOS und Web · Beta", name: "NaturSupps", desc: "Informationen zu Nahrungsergänzungsmitteln.", href: "https://natursupps.benkohler.de/" },
      { meta: "Web · Beta", name: "RoadLight", desc: "Feedback, Voting und Roadmap an einem Ort.", href: "https://roadlight.pro/" },
      { meta: "Chrome · Beta", name: "Chrome AI Filter", desc: "KI-Inhalte im Feed sichtbar machen.", href: "https://github.com/bnjkhr/Chrome_AI_filter" },
    ],
  },
  journal: { title: "Was zwischen den Releases passiert.", allPosts: "Alle Beiträge", readPost: "Beitrag lesen" },
  about: {
    title: "Ein bisschen mehr über mich.",
    text: "Ich lebe in Ulm und entwickle seit vielen Jahren Software. An FamilyManager arbeite ich neben meinem Vollzeitjob. Wie das zusammenpasst und wie die App entstanden ist, erzähle ich im Podcast Happy Bootstrapping.",
    pressLabel: "Zu Gast im Podcast",
    pressTitle: "Happy Bootstrapping · FamilyManager neben dem Vollzeitjob",
  },
};

const en: HomeStrings = {
  seo: {
    title: "Ben Kohler · iOS developer from Ulm, Germany",
    description: "Ben Kohler from Ulm, Germany, builds apps for iPhone and iPad: FamilyManager, Track4Kids, GymBo, TheraBoard and StarTune. Also for clients.",
    rssTitle: "Ben Kohler Blog",
  },
  jsonLd: {
    jobTitle: "iOS developer",
    knowsAbout: ["iOS app development", "Swift", "SwiftUI", "App Store", "TestFlight"],
    inLanguage: "en",
  },
  hero: {
    title: "Apps for everyday life.",
    lede: "I'm Ben, an iOS developer from Ulm, Germany. I build apps for family, training, kids and therapy practices, and I build yours on request.",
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
  gymbo: {
    eyebrow: "Training",
    claim: "Keep track of what happens in your workouts.",
    desc: "GymBo is a workout journal for the iPhone: log your exercises and see where you left off the next time.",
    link: "See GymBo",
    alt: "GymBo activity with weekly goal and check-in",
  },
  track4kids: {
    eyebrow: "Kids · beta",
    claim: "Understanding, not counting calories.",
    desc: "Kids aged 9 to 12 collect foods as cards and put together teams for arenas. No tracking, no pressure.",
    link: "See Track4Kids",
    alt: "Track4Kids Discover view with the card catalogue",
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
    sentence: "All five projects start from everyday life.",
    lead: "For a long time I mostly saw how different the projects are. Only with the skincare brand did I notice what they have in common: each one helps with something that comes up again and again.",
    items: [
      { title: "Living together", text: "How a family organises its day, even when it lives in more than one household." },
      { title: "Moving", text: "How you stick with training because you can see what worked last time." },
      { title: "Learning", text: "How kids come to understand what food does for them, without numbers and without pressure." },
      { title: "Running a practice", text: "How a therapy practice sees at the end of the month what is left." },
      { title: "Taking care", text: "How skincare fits into the day without turning into one more chore." },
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
      { quote: "Clean and to the point. Exactly what I expect from a great Watch app. And it keeps getting better! It's simply more fun to train with this app and leave the iPhone in the locker.", author: "Nachbarshund", app: "GymBo" },
      { quote: "So many details were thought of. A thoroughly well-made app.", author: "J0na123", app: "GymBo" },
    ],
  },
  extras: {
    title: "More projects",
    intro: "There are also smaller projects around music, dietary supplements, product feedback and content on the web.",
    cards: [
      { meta: "macOS · Live", name: "StarTune", desc: "Favourite songs faster.", href: "https://startune.benkohler.de/" },
      { meta: "iOS and web · Beta", name: "NaturSupps", desc: "Information about dietary supplements.", href: "https://natursupps.benkohler.de/" },
      { meta: "Web · Beta", name: "RoadLight", desc: "Feedback, voting and roadmap in one place.", href: "https://roadlight.pro/" },
      { meta: "Chrome · Beta", name: "Chrome AI Filter", desc: "Make AI-generated content visible in your feed.", href: "https://github.com/bnjkhr/Chrome_AI_filter" },
    ],
  },
  journal: { title: "What happens between releases.", allPosts: "All posts", readPost: "Read the post" },
  about: {
    title: "A little more about me.",
    text: "I live in Ulm and have been building software for many years. I work on FamilyManager alongside my full-time job. How that fits together and how the app came about, I talk about on the podcast Happy Bootstrapping (in German).",
    pressLabel: "Guest on the podcast",
    pressTitle: "Happy Bootstrapping · FamilyManager alongside a full-time job",
  },
};

export const homeStrings: Record<Lang, HomeStrings> = { de, en };
