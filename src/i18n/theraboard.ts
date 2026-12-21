// Texte des Fallbeispiels TheraBoard (src/components/TheraBoardCase.astro), je Sprache.
import type { Lang } from "./index";

export interface TheraboardStrings {
  intro: string;
  steps: { when: string; what: string }[];
  link: string;
  alt: string;
  caption: string;
}

export const theraboardStrings: Record<Lang, TheraboardStrings> = {
  de: {
    intro: "TheraBoard ist meine App für Therapiepraxen. Entstanden ist sie zusammen mit einer Pilotpraxis, die damit ihre echten Monate abschließt. Noch läuft die Erprobung, der Start für alle Praxen ist im Januar 2027 geplant.",
    steps: [
      { when: "Vorher", what: "Abrechnung, Kasse, Kontoauszug und Belege kamen jeden Monat von Hand in eine Excel-Tabelle. Ganz gestimmt hat sie nie." },
      { when: "Heute", what: "Die App liest Abrechnung und Kontoauszug ein, ordnet sichere Umsätze selbst zu und markiert Abweichungen. Den Rest entscheidet die Praxis." },
      { when: "Seit Oktober 2026", what: "Über 80 Versionen, jede aus dem Alltag der Praxis." },
    ],
    link: "TheraBoard ansehen",
    alt: "Monatsübersicht in TheraBoard auf dem iPad",
    caption: "Monatsübersicht auf dem iPad, mit Beispieldaten",
  },
  en: {
    intro: "TheraBoard is my app for therapy practices. I developed it together with a pilot practice that uses it to close its real months. It is still in its pilot phase, with the launch for all practices planned for January 2027. The app is in German.",
    steps: [
      { when: "Before", what: "Billing, cash, bank statement and receipts went into an Excel sheet by hand every month. It never quite added up." },
      { when: "Today", what: "The app reads the billing file and the bank statement, assigns clear transactions itself and flags differences. The practice decides the rest." },
      { when: "Since October 2026", what: "More than 80 versions, each one built from the practice's daily routine." },
    ],
    link: "See TheraBoard",
    alt: "Monthly overview in TheraBoard on the iPad",
    caption: "Monthly overview on the iPad, with sample data",
  },
};
