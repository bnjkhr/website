// Gemeinsame Typen der Landingpages (Startseite und „Prozesse automatisieren“).
// Nur Typen: Die Texte stehen in home.ts und processes.ts.

export interface PlanCopy {
  title: string;
  sub: string;
  items: { title: string; text: string; time: string }[];
  total: { lead: string; amount: string; note: string };
}

export interface FaqCopy {
  title: string;
  items: { q: string; a: string }[];
}

export interface InquiryCopy {
  title: string;
  /** Zusage unter der Überschrift: normale Fassung und Urlaubsfassung. */
  lead: string;
  leadVacation: string;
  messageLabel: string;
  messageError: string;
  choiceLegend: string;
  /** `value` ist der feste Schlüssel, der an die API geht (lib/contact.js bildet ihn auf die Beschriftung ab). */
  choices: { value: string; label: string }[];
  /** Vorausgewählter Schlüssel; ohne Angabe ist nichts gewählt. */
  defaultChoice?: string;
  /** Satz vor dem Datenschutzhinweis. */
  finePrefix?: string;
}

export interface NavItem {
  href: string;
  label: string;
  /** Seite, die gerade offen ist. */
  current?: boolean;
}
