// Texte der Seite „App entwickeln lassen“ / „Hire an app developer“.
// Markup und Stil liegen in src/views/Hire.astro.

import type { Lang } from "./index";

export interface HireStrings {
  seo: { title: string; description: string };
  breadcrumb: { home: string; hire: string };
  areaServed: string;
  priceRange: string;
  hero: {
    eyebrow: string;
    title: string;
    lede: string;
    cta: string;
    secondary: string;
  };
  facts: { value: string; label: string }[];
  platformsSection: { title: string; text: string };
  platforms: { name: string; claim: string; text: string }[];
  offerSection: { title: string; before: string; linkText: string; after: string };
  offerLabels: { price: string; duration: string };
  offers: { name: string; claim: string; text: string; price: string; duration: string; featured?: boolean }[];
  roadlight: { title: string; before: string; linkText: string; after: string };
  proofSection: { title: string; before: string; linkText: string; after: string };
  proofs: { name: string; text: string; meta: string; href: string }[];
  voices: { title: string; stars: string; source: string; items: { quote: string; author: string; app: string }[] };
  stepsSection: { title: string };
  steps: { title: string; text: string }[];
  faqSection: { title: string };
  faqs: { q: string; a: string }[];
  contact: {
    title: string;
    intro: string;
    ulmBefore: string;
    ulmLink: string;
    messageLabel: string;
    sourceLabel: string;
    submit: string;
    linkedin: string;
  };
}

const de: HireStrings = {
  seo: {
    title: "App entwickeln lassen: iPhone, iPad, Mac und Web",
    description: "App entwickeln lassen zum Festpreis: Ben Kohler aus Ulm baut Apps fürs Apple-Ökosystem, bundesweit, mit wöchentlichen Testständen.",
  },
  breadcrumb: { home: "Startseite", hire: "App entwickeln lassen" },
  areaServed: "Deutschland",
  priceRange: "15.000 bis 25.000 €",
  hero: {
    eyebrow: "App-Entwicklung · Ulm · bundesweit",
    title: "App entwickeln lassen: für iPhone, iPad, Mac und Web.",
    lede: "Ich bin Ben Kohler, Entwickler aus Ulm. Ich baue Apps im Auftrag, vom ersten Entwurf bis in den App Store, zum Festpreis. Du hast eine feste Ansprechperson: mich.",
    cta: "Erstgespräch anfragen",
    secondary: "Was ich anbiete",
  },
  facts: [
    { value: "Festpreis", label: "schriftlich, bevor ich anfange" },
    { value: "Jede Woche", label: "neuer Stand auf deinem iPhone" },
    { value: "Bundesweit", label: "remote, aus Ulm" },
    { value: "26 Jahre", label: "Erfahrung mit Software" },
  ],
  platformsSection: {
    title: "Wofür ich Apps baue.",
    text: "Der Schwerpunkt liegt auf Apple. Dort kann ich die Qualität liefern, die du von meinen eigenen Apps kennst.",
  },
  platforms: [
    {
      name: "Apple-Ökosystem",
      claim: "Mein Schwerpunkt.",
      text: "iPhone, iPad und Mac, nativ mit Swift und SwiftUI. Die App fühlt sich an wie von Apple und läuft schnell, auch offline. Veröffentlicht wird sie in deinem eigenen App-Store-Konto.",
    },
    {
      name: "Web",
      claim: "Gehört immer dazu.",
      text: "Zu jeder App gehören Website, Datenschutzerklärung und Support-Seite, ohne die der App Store sie nicht annimmt. Die Seiten baue ich. Domain und Webspace laufen auf deinen Namen: Ich richte sie dir ein und kümmere mich darum, die laufenden Kosten zahlst du. Wo es sinnvoll ist, baue ich auch eine Web-Oberfläche.",
    },
    {
      name: "Android",
      claim: "Geht auf Anfrage.",
      text: "Wenn deine Nutzer auch Android haben, besprechen wir im ersten Gespräch den passenden Weg. Der Schwerpunkt bleibt Apple, damit die Qualität stimmt.",
    },
  ],
  offerSection: {
    title: "Was ich anbiete.",
    before: "Zwei Pakete. Eine erste Version liegt meist zwischen 15.000 und 25.000 €, zuzüglich Umsatzsteuer. Den Festpreis bekommst du schriftlich, bevor ich anfange. Mein Angebot richtet sich an Unternehmen. Wie sich der Preis zusammensetzt, steht im ",
    linkText: "Kostenratgeber",
    after: ".",
  },
  offerLabels: { price: "Preis", duration: "Dauer" },
  offers: [
    {
      name: "Erste Version",
      claim: "Für eine Idee, die noch keine App ist.",
      text: "Wir legen zusammen fest, was in die erste Version muss und was warten kann. Dann baue ich sie. Jede Woche landet ein neuer Stand über TestFlight auf deinem iPhone.",
      price: "Meist 15.000 bis 25.000 €",
      duration: "Zeitplan kommt mit dem Konzept",
      featured: true,
    },
    {
      name: "Weiterentwicklung",
      claim: "Für eine App, die schon im Store ist.",
      text: "Ich reserviere dir feste Tage im Monat. Darin baue ich neue Funktionen, passe die App an neue iOS-Versionen an und kümmere mich um das, was deine Nutzer melden.",
      price: "Nach Absprache",
      duration: "3 Monate, dann monatlich kündbar",
    },
  ],
  roadlight: {
    title: "Feedback deiner Nutzer, ohne Aufpreis.",
    before: "Wer bei mir eine App entwickeln lässt, kann ",
    linkText: "Roadlight",
    after: " kostenlos mitnutzen, wenn er möchte: ein Board, auf dem deine Nutzer Wünsche einreichen und darüber abstimmen, mit öffentlicher Roadmap und Changelog. Ich habe Roadlight selbst gebaut und sammle damit das Feedback zu meinen eigenen Apps. Für dich kostet es keine zusätzliche Gebühr.",
  },
  proofSection: {
    title: "Meine eigenen Apps.",
    before: "An ihnen kannst du sehen, wie ich arbeite. Was sich an ihnen jede Woche ändert, schreibe ich ",
    linkText: "im Blog",
    after: " auf.",
  },
  proofs: [
    { name: "FamilyManager", text: "Termine, Aufgaben und Einkäufe für Familien, auch über mehrere Haushalte hinweg.", meta: "iPhone", href: "https://familymanager.pro/landing" },
    { name: "GymBo", text: "Trainingstagebuch fürs iPhone.", meta: "iPhone", href: "https://gymbo.benkohler.de/" },
    { name: "TheraBoard", text: "Eine Praxis rechnete jeden Monat von Hand in einer Excel-Tabelle ab, und ganz gestimmt hat sie nie. Im Oktober lief die erste Version von TheraBoard dort auf dem iPad. Seitdem sind über 80 Versionen entstanden, jede aus dem Alltag der Praxis.", meta: "iPad · in Erprobung", href: "https://theraboard.de/" },
    { name: "StarTune", text: "Songs schneller favorisieren.", meta: "macOS · Live", href: "https://startune.benkohler.de/" },
  ],
  voices: {
    title: "Was Nutzer sagen.",
    stars: "5 von 5 Sternen",
    source: "Bewertungen aus dem App Store",
    items: [
      { quote: "Es ist der beste Kalender seit der Erfindung von Apps. Er beinhaltet alle wichtigen Funktionen, ist nicht überladen mit unnützem Zeugs und der Entwickler ist jederzeit erreichbar und setzt Wünsche von Anwender in Windeseile um.", author: "Freddy221", app: "FamilyManager" },
      { quote: "Nach vielen Versuchen mit doppelten Kalendern und geteilten Tabellen und Notizen fand unsere Patchworkfamilie diese App. Wir finden die Umsetzung Klasse und vor allem intuitiv.", author: "Fam.A.Felix", app: "FamilyManager" },
    ],
  },
  stepsSection: { title: "So läuft es ab." },
  steps: [
    { title: "Erstes Gespräch", text: "Wir telefonieren eine halbe Stunde. Du erzählst von deiner App, ich stelle Fragen. Das Gespräch kostet nichts." },
    { title: "Konzept", text: "Du bekommst einen klickbaren Entwurf der wichtigsten Screens, den Umfang der ersten Version und einen Festpreis für jede Etappe. Das Konzept ist bezahlt, dauert rund eine Woche, und das Ergebnis gehört dir." },
    { title: "Bau in Etappen", text: "Jede Woche ein neuer Stand auf deinem iPhone, über TestFlight. Wenn dir etwas nicht gefällt, merken wir das früh. Du zahlst die Hälfte zum Start und die Hälfte nach der Abnahme." },
    { title: "Übergabe", text: "Die App läuft in deinem App-Store-Konto. Du bekommst den Code und eine Beschreibung, wie alles zusammenhängt." },
  ],
  faqSection: { title: "Fragen und Antworten." },
  faqs: [
    { q: "Was kostet es, eine App entwickeln zu lassen?", a: "Eine erste Version liegt meist zwischen 15.000 und 25.000 €, zuzüglich Umsatzsteuer. Was es am Ende kostet, hängt vom Umfang ab: wie viele Screens, ob die App ein Konto und eine Datenbank braucht und ob sie mit anderen Diensten spricht. Den Festpreis für jede Etappe bekommst du schriftlich im Konzept, bevor der Bau losgeht." },
    { q: "Was bedeutet Festpreis?", a: "Du zahlst genau den Betrag aus dem Angebot, auch wenn die Entwicklung länger dauert als geplant. Änderungen am Umfang besprechen wir vorher und halten sie schriftlich fest." },
    { q: "Was muss ich selbst bezahlen?", a: "Die laufenden Kosten laufen auf deinen Namen: das Entwicklerkonto bei Apple sowie Domain und Webspace für die Website zur App. Ich richte das alles für dich ein und kümmere mich darum, bezahlt wird es von dir. So gehört dir später alles und du bist nicht von mir abhängig." },
    { q: "Für welche Geräte baust du Apps?", a: "Mein Schwerpunkt ist das Apple-Ökosystem: iPhone, iPad und Mac, mit Swift und SwiftUI. Eine Website zur App baue ich immer mit. Domain und Webspace dafür buchst du auf deinen Namen, die laufenden Kosten zahlst du. Android geht auf Anfrage, den passenden Weg klären wir im ersten Gespräch." },
    { q: "Arbeitest du nur in Ulm?", a: "Nein, ich arbeite bundesweit. Das meiste läuft über Video und Mail. Wenn du in der Nähe von Ulm bist, können wir uns auch treffen." },
    { q: "Wann kannst du anfangen?", a: "Das sage ich dir im ersten Gespräch. Den Zeitplan bekommst du mit dem Konzept." },
    { q: "Wie bekomme ich Feedback von meinen Nutzern?", a: "Wenn du möchtest, nutzt du Roadlight mit, ein Feedback-Board mit Abstimmung, öffentlicher Roadmap und Changelog. Ich habe es selbst gebaut und nutze es für meine eigenen Apps. Für meine Kunden ist es kostenlos, ohne extra Gebühr." },
    { q: "Wem gehört die App und der Code?", a: "Dir. Die App läuft in deinem App-Store-Konto, und du bekommst den Quellcode mit einer Beschreibung, wie alles zusammenhängt." },
    { q: "Welche Apps passen zu dir?", a: "Apps für den Alltag: Familie, Organisation, Gesundheit, Training. An diesen Themen arbeite ich auch bei meinen eigenen Apps." },
    { q: "Was machst du nicht?", a: "Spiele. Und Projekte, die in zwei Wochen fertig sein müssen." },
  ],
  contact: {
    title: "Erzähl mir von deiner App.",
    intro: "Du musst noch nichts festlegen. Im Gespräch klären wir, was die App können soll. Danach bekommst du ein schriftliches Angebot für das Konzept.",
    ulmBefore: "Aus Ulm oder der Region? ",
    ulmLink: "Hier geht es zur Seite für Ulm und Neu-Ulm.",
    messageLabel: "Was soll deine App können, für wen, bis wann?",
    sourceLabel: "Wie hast du mich gefunden? (optional)",
    submit: "Erstgespräch anfragen",
    linkedin: "Oder schreib mir auf LinkedIn",
  },
};

const en: HireStrings = {
  seo: {
    title: "Hire an app developer: iPhone, iPad, Mac and web",
    description: "Hire an app developer at a fixed price: Ben Kohler, based in Ulm, Germany, builds apps for the Apple ecosystem, working remotely, with weekly test builds.",
  },
  breadcrumb: { home: "Home", hire: "Hire an app developer" },
  areaServed: "Germany",
  priceRange: "€15,000 to €25,000",
  hero: {
    eyebrow: "App development · Ulm, Germany · remote",
    title: "Hire an app developer: for iPhone, iPad, Mac and web.",
    lede: "I'm Ben Kohler, a developer based in Ulm, Germany. I build apps for clients, from the first sketch to the App Store, at a fixed price. You always have the same person to talk to: me.",
    cta: "Request an intro call",
    secondary: "What I offer",
  },
  facts: [
    { value: "Fixed price", label: "in writing before I start" },
    { value: "Every week", label: "a new build on your iPhone" },
    { value: "Remote", label: "across Germany, from Ulm" },
    { value: "26 years", label: "of software experience" },
  ],
  platformsSection: {
    title: "What I build apps for.",
    text: "My focus is Apple. That is where I can deliver the quality you know from my own apps.",
  },
  platforms: [
    {
      name: "Apple ecosystem",
      claim: "My focus.",
      text: "iPhone, iPad and Mac, native with Swift and SwiftUI. The app feels like it came from Apple and runs fast, even offline. It is published in your own App Store account.",
    },
    {
      name: "Web",
      claim: "Always part of it.",
      text: "Every app needs a website, a privacy policy and a support page, or the App Store won't accept it. I build those pages. Domain and hosting are registered in your name: I set them up and take care of them, you pay the running costs. Where it makes sense, I also build a web interface.",
    },
    {
      name: "Android",
      claim: "On request.",
      text: "If your users are on Android too, we'll talk through the right approach in the first call. My focus stays on Apple so the quality holds up.",
    },
  ],
  offerSection: {
    title: "What I offer.",
    before: "Two packages. A first version usually costs between €15,000 and €25,000, plus VAT. You get the fixed price in writing before I start. I work for businesses. How the price is made up is explained in the ",
    linkText: "cost guide",
    after: ".",
  },
  offerLabels: { price: "Price", duration: "Duration" },
  offers: [
    {
      name: "First version",
      claim: "For an idea that isn't an app yet.",
      text: "Together we decide what has to be in the first version and what can wait. Then I build it. Every week a new build lands on your iPhone through TestFlight.",
      price: "Usually €15,000 to €25,000",
      duration: "Schedule comes with the concept",
      featured: true,
    },
    {
      name: "Ongoing development",
      claim: "For an app that is already in the store.",
      text: "I reserve set days each month for you. In that time I build new features, adapt the app to new iOS versions and deal with what your users report.",
      price: "By arrangement",
      duration: "3 months, then cancel monthly",
    },
  ],
  roadlight: {
    title: "Feedback from your users, at no extra cost.",
    before: "If you have me build your app, you can use ",
    linkText: "Roadlight",
    after: " for free if you like: a board where your users submit requests and vote on them, with a public roadmap and changelog. I built Roadlight myself and use it to collect feedback on my own apps. For you it costs no additional fee.",
  },
  proofSection: {
    title: "My own apps.",
    before: "They show how I work. What changes in them each week, I write up ",
    linkText: "on the blog",
    after: ".",
  },
  proofs: [
    { name: "FamilyManager", text: "Appointments, tasks and shopping for families, across several households.", meta: "iPhone", href: "https://familymanager.pro/landing" },
    { name: "GymBo", text: "A workout log for iPhone.", meta: "iPhone", href: "https://gymbo.benkohler.de/" },
    { name: "TheraBoard", text: "A practice did its monthly billing by hand in an Excel sheet, and it never quite added up. In October the first version of TheraBoard went live there on the iPad. Since then more than 80 versions have followed, each one built from the practice's daily routine.", meta: "iPad · pilot phase", href: "https://theraboard.de/" },
    { name: "StarTune", text: "Favorite songs faster.", meta: "macOS · Live", href: "https://startune.benkohler.de/" },
  ],
  voices: {
    title: "What users say.",
    stars: "5 out of 5 stars",
    source: "App Store reviews, translated from German",
    items: [
      { quote: "It's the best calendar since apps were invented. It has all the important features, isn't cluttered with useless stuff, and the developer is always reachable and implements users' wishes in no time.", author: "Freddy221", app: "FamilyManager" },
      { quote: "After many attempts with duplicate calendars and shared spreadsheets and notes, our blended family found this app. We think it's well done and, above all, intuitive.", author: "Fam.A.Felix", app: "FamilyManager" },
    ],
  },
  stepsSection: { title: "How it works." },
  steps: [
    { title: "First call", text: "We talk for half an hour. You tell me about your app, I ask questions. The call is free." },
    { title: "Concept", text: "You get a clickable prototype of the most important screens, the scope of the first version and a fixed price for each stage. The concept is paid, takes about a week, and the result is yours." },
    { title: "Built in stages", text: "A new build on your iPhone every week, through TestFlight. If something isn't right, we notice early. You pay half at the start and half after acceptance." },
    { title: "Handover", text: "The app runs in your App Store account. You get the code and a description of how everything fits together." },
  ],
  faqSection: { title: "Questions and answers." },
  faqs: [
    { q: "What does it cost to have an app developed?", a: "A first version usually costs between €15,000 and €25,000, plus VAT. What it costs in the end depends on the scope: how many screens, whether the app needs an account and a database, and whether it talks to other services. You get the fixed price for each stage in writing in the concept, before the build starts." },
    { q: "What does fixed price mean?", a: "You pay exactly the amount in the quote, even if development takes longer than planned. We discuss any change in scope beforehand and put it in writing." },
    { q: "What do I have to pay for myself?", a: "The running costs are registered in your name: the Apple developer account, plus domain and hosting for the app's website. I set it all up and take care of it, but you pay for it. That way you own everything later and don't depend on me." },
    { q: "Which devices do you build apps for?", a: "My focus is the Apple ecosystem: iPhone, iPad and Mac, with Swift and SwiftUI. I always build a website for the app as well. You register the domain and hosting in your name and pay the running costs. Android is possible on request; we'll work out the right approach in the first call." },
    { q: "Do you only work in Ulm?", a: "No, I work with clients across Germany. Most of it happens over video and email. If you are near Ulm, we can also meet in person." },
    { q: "When can you start?", a: "I'll tell you in the first call. The schedule comes with the concept." },
    { q: "How do I get feedback from my users?", a: "If you like, you can use Roadlight, a feedback board with voting, a public roadmap and a changelog. I built it myself and use it for my own apps. For my clients it is free, with no extra fee." },
    { q: "Who owns the app and the code?", a: "You do. The app runs in your App Store account, and you get the source code with a description of how everything fits together." },
    { q: "Which apps suit you?", a: "Everyday apps: family, organization, health, training. These are the same topics I work on in my own apps." },
    { q: "What don't you do?", a: "Games. And projects that have to be finished in two weeks." },
  ],
  contact: {
    title: "Tell me about your app.",
    intro: "You don't have to decide anything yet. In the call we work out what the app should do. After that you get a written proposal for the concept.",
    ulmBefore: "From Ulm or the surrounding area? ",
    ulmLink: "Here is the page for Ulm and Neu-Ulm.",
    messageLabel: "What should your app do, for whom, and by when?",
    sourceLabel: "How did you find me? (optional)",
    submit: "Request an intro call",
    linkedin: "Or message me on LinkedIn",
  },
};

export const hire: Record<Lang, HireStrings> = { de, en };
