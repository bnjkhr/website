// Sendelogik aller Kontaktformulare (ContactForm.astro, InquiryForm.astro).
// Form-Token, Mindestalter des Tokens, Turnstile, Status und Doppelklickschutz sind hier einmal
// geschrieben. Markup-Verträge:
//   [data-contact-form]        das <form>, mit data-lang, data-msg-pending/-unavailable/-error
//   [data-contact-status]      Statuszeile (aria-live)
//   [data-error="…"]           Pflichtfeld mit eigener Fehlermeldung; schaltet die Prüfung am Feld ein
//   [data-contact-done]        Geschwisterelement des Formulars: Danke-Ansicht, ersetzt das Formular bei Erfolg
//   [data-turnstile-container] Widget-Platz, nur mit data-turnstile-sitekey am Formular

type TurnstileApi = {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
};

type Field = HTMLInputElement | HTMLTextAreaElement;

const MIN_TOKEN_AGE_MS = 3_250; // der Server verlangt 3 s; der Puffer deckt Uhrenrundung ab
const MAX_TOKEN_AGE_MS = 100 * 60 * 1000;
// Gleiche Regel wie isValidEmail auf dem Server: type=email lässt auch „a@b“ durch.
const EMAIL = /^[^\s@<>()[\],;:"\\]+@[^\s@<>()[\],;:"\\]+\.[^\s@<>()[\],;:"\\]+$/;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const turnstile = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile;

export function initContactForm(form: HTMLFormElement) {
  if (form.dataset.ready) return;
  form.dataset.ready = "true";

  const button = form.querySelector<HTMLButtonElement>("button[type='submit']");
  const status = form.querySelector<HTMLElement>("[data-contact-status]");
  if (!button || !status) return;

  const container = form.querySelector<HTMLElement>("[data-turnstile-container]");
  const siteKey = form.dataset.turnstileSitekey;
  const done = form.parentElement?.querySelector<HTMLElement>(":scope > [data-contact-done]") ?? null;
  const fields = [...form.querySelectorAll<Field>("[data-error]")];
  let formToken: { value: string; fetchedAt: number } | null = null;
  let widgetId: string | undefined;
  let turnstileResponse = "";

  async function fetchFormToken() {
    try {
      const response = await fetch(`/api/newsletter-token?purpose=contact&lang=${form.dataset.lang ?? "de"}`, { headers: { Accept: "application/json" }, cache: "no-store" });
      if (!response.ok) throw new Error("token");
      formToken = { value: (await response.json()).token, fetchedAt: Date.now() };
    } catch {
      formToken = null;
    }
  }
  void fetchFormToken();

  // Thema aus einem Link wie /kontakt/?thema=feedback vorwählen.
  const topic = new URLSearchParams(location.search).get("thema");
  const select = form.querySelector<HTMLSelectElement>("select[name='topic']");
  if (select && topic && [...select.options].some((option) => option.value === topic)) select.value = topic;

  // Feldprüfung mit Meldung am Feld. Ohne JavaScript greift die Prüfung des Browsers (required, type=email).
  const errorId = (field: Field) => `${field.id}-error`;
  function clearError(field: Field) {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
    document.getElementById(errorId(field))?.remove();
  }
  function validate() {
    let first: Field | undefined;
    for (const field of fields) {
      clearError(field);
      const value = field.value.trim();
      if (value && field.checkValidity() && (field.type !== "email" || EMAIL.test(value))) continue;
      const message = document.createElement("p");
      message.className = "field-error";
      message.id = errorId(field);
      message.textContent = field.dataset.error ?? "";
      field.after(message);
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", message.id);
      first ??= field;
    }
    first?.focus();
    return !first;
  }
  if (fields.length) {
    form.noValidate = true;
    for (const field of fields) field.addEventListener("input", () => clearError(field));
  }

  if (siteKey && container) {
    if (!document.querySelector("script[src^='https://challenges.cloudflare.com/turnstile']")) {
      const loader = document.createElement("script");
      loader.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      loader.async = true;
      document.head.append(loader);
    }
    void (async () => {
      while (!turnstile()) await wait(100);
      widgetId = turnstile()!.render(container, {
        sitekey: siteKey,
        appearance: "interaction-only",
        callback: (response: string) => { turnstileResponse = response; },
        "expired-callback": () => { turnstileResponse = ""; },
      });
    })();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled || !validate()) return;

    button.disabled = true;
    status.dataset.state = "pending";
    status.textContent = form.dataset.msgPending ?? "";

    try {
      if (!formToken || Date.now() - formToken.fetchedAt > MAX_TOKEN_AGE_MS) await fetchFormToken();
      if (!formToken) throw new Error(form.dataset.msgUnavailable);
      await wait(formToken.fetchedAt + MIN_TOKEN_AGE_MS - Date.now());
      if (container) for (let i = 0; i < 100 && !turnstileResponse; i++) await wait(100);

      const payload: Record<string, unknown> = { ...Object.fromEntries(new FormData(form)), formToken: formToken.value };
      if (container) payload["cf-turnstile-response"] = turnstileResponse;
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      // Antwortet statt des Handlers die Plattform (z. B. 504 mit HTML), gilt die allgemeine Meldung.
      const result = await response.json().catch(() => null);
      if (!response.ok || !result) throw new Error(result?.message || form.dataset.msgError);
      status.textContent = "";
      delete status.dataset.state;
      if (done) {
        form.hidden = true;
        done.hidden = false;
        done.focus();
      } else {
        form.reset();
        status.dataset.state = "success";
        status.textContent = result.message;
      }
    } catch (error) {
      // Die Eingaben bleiben stehen.
      status.dataset.state = "error";
      // fetch meldet einen Netzfehler als TypeError mit technischem Text.
      status.textContent = error instanceof Error && !(error instanceof TypeError) ? error.message : (form.dataset.msgError ?? "");
    } finally {
      formToken = null; // ein Form-Token wird nach dem Absenden nicht wiederverwendet
      void fetchFormToken();
      if (widgetId) {
        turnstileResponse = ""; // Turnstile-Antworten gelten nur einmal
        turnstile()?.reset(widgetId);
      }
      button.disabled = false;
    }
  });
}

export function initContactForms() {
  document.querySelectorAll<HTMLFormElement>("[data-contact-form]").forEach(initContactForm);
}
