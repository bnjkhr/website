// Texte des Fallbeispiels TheraBoard (src/components/TheraBoardCase.astro), je Sprache.
import type { Lang } from "./index";

export interface TheraboardStrings {
  intro: string;
  steps: { when: string; what: string }[];
  link: string;
  alt: string;
  caption: string;
  /** Zeit für den Monatsabschluss, Angabe von Johannes Lang (21.12.2026). */
  result: { before: string; after: string; note: string };
  quote: { text: string; name: string; role: string };
}

export const theraboardStrings: Record<Lang, TheraboardStrings> = {
  de: {
    intro: "TheraBoard ist eine App für Therapiepraxen. Ich betreibe sie zusammen mit dem Praxisinhaber Johannes Lang: Er bringt das Fachliche ein, ich baue die App. Seine Praxis schließt damit schon ihre echten Monate ab. Noch läuft die Erprobung, der Start für alle Praxen ist im Januar 2027 geplant.",
    steps: [
      { when: "Vorher", what: "Abrechnung, Kasse, Kontoauszug und Belege kamen jeden Monat von Hand in eine Excel-Tabelle. Ganz gestimmt hat sie nie." },
      { when: "Heute", what: "Die App liest Abrechnung und Kontoauszug ein, ordnet sichere Umsätze selbst zu und markiert Abweichungen. Den Rest entscheidet die Praxis." },
      { when: "Seit Oktober 2026", what: "Über 80 Versionen, jede aus dem Alltag der Praxis." },
    ],
    link: "TheraBoard ansehen",
    alt: "Monatsübersicht in TheraBoard auf dem iPad",
    caption: "Monatsübersicht auf dem iPad, mit Beispieldaten",
    result: { before: "4 Stunden", after: "30 Minuten", note: "Monatsabschluss in der Praxis von Johannes Lang, früher und heute. Von ihm geschätzt." },
    quote: {
      text: "Früher habe ich jeden Monat alles von Hand in eine Excel-Tabelle eingetragen, und ganz gestimmt hat sie nie. Das hat mich rund vier Stunden gekostet, heute ist es eine halbe. Ben hat die App gebaut und setzt um, was mir im Praxisalltag auffällt.",
      name: "Johannes Lang",
      role: "Praxisinhaber, betreibt TheraBoard mit Ben",
    },
  },
  en: {
    intro: "TheraBoard is an app for therapy practices. I run it together with practice owner Johannes Lang: he brings the expertise, I build the app. His practice already uses it to close its real months. It is still in its pilot phase, with the launch for all practices planned for January 2027. The app is in German.",
    steps: [
      { when: "Before", what: "Billing, cash, bank statement and receipts went into an Excel sheet by hand every month. It never quite added up." },
      { when: "Today", what: "The app reads the billing file and the bank statement, assigns clear transactions itself and flags differences. The practice decides the rest." },
      { when: "Since October 2026", what: "More than 80 versions, each one built from the practice's daily routine." },
    ],
    link: "See TheraBoard",
    alt: "Monthly overview in TheraBoard on the iPad",
    caption: "Monthly overview on the iPad, with sample data",
    result: { before: "4 hours", after: "30 minutes", note: "Closing the month at Johannes Lang's practice, before and today. His own estimate." },
    quote: {
      text: "I used to enter everything into an Excel sheet by hand every month, and it never quite added up. That took me around four hours, today it takes half an hour. Ben built the app and acts on what I notice in the practice's daily routine.",
      name: "Johannes Lang",
      role: "Practice owner, runs TheraBoard with Ben (translated from German)",
    },
  },
};
