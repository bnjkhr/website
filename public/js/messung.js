/*
 * WEB-007: Google Analytics 4 mit Einwilligung auf benkohler.de. Eigenständige Datei ohne Abhängigkeiten.
 * Muster: familymanager/web/static/landing/fm-messung.js, hier ohne App-Sitzung, Widerspruchsschalter und SvelteKit.
 *
 * Regeln:
 *  - Vor "Zustimmen" geht keine Anfrage an Google, es wird nichts von Google geladen, kein Cookie gesetzt.
 *  - Gemessen wird nur auf messHosts. Der Hinweis selbst erscheint auf jedem Host, damit man ihn testen kann.
 *  - Gemessen und gefragt wird nur auf der festen Positivliste (SEITEN, MUSTER). Nie auf den ADHS-Beiträgen
 *    (Gesundheitsbezug, Art. 9 DSGVO), nie auf der 404-Seite, nie auf allem anderen.
 *  - Datenschutz und Impressum (EINSTELLUNGEN): nur der Fußknopf, der Hinweis erscheint nie von selbst, es wird nicht gemessen.
 *  - An Google gehen nur Ursprung + Pfad (+ feste utm_-Liste) und der Ursprung des Referrers, bei jedem Ereignis.
 *    Die Adresszeile wird nicht umgeschrieben (sonst gehen Anker wie /#kontakt kaputt).
 *  - Widerruf gilt in allen Tabs (storage-Ereignis) und nach dem Zurückholen aus dem bfcache (pageshow).
 *
 * Fußknopf: <button type="button" data-cookie-einstellungen hidden>; das Skript blendet ihn dort ein, wo Hinweis oder Einstellungen erlaubt sind.
 */
(function (global) {
	'use strict';

	var KONFIG = {
		id: 'G-Z6B31VMYN0',
		/** Nur die Hauptadresse: localStorage gilt je Ursprung, ein Widerruf auf www würde hier nicht gelten. */
		messHosts: ['benkohler.de'],
		/** Links auf diese Hosts zählen als intern (Pfad statt Host, ADHS-Ausschluss). */
		internHosts: ['benkohler.de', 'www.benkohler.de'],
		/** Gültigkeit der Wahl: 6 Monate, danach wird neu gefragt. */
		gueltigMs: 183 * 24 * 60 * 60 * 1000,
		/** Lebensdauer der _ga-Cookies in Sekunden (6 Monate, wie die Wahl). */
		cookieSekunden: 183 * 24 * 60 * 60,
		wahlKey: 'bk.messung.wahl',
		/** Unter diesem Wert (px) erscheint der Hinweis erst nach dem Scrollen. */
		schmal: 700,
		/** Der Hauptknopf des Hero-Bereichs: Der Hinweis erscheint erst, wenn er aus dem Bild ist. */
		hauptknopf: '.hero a.btn',
		/** Kontaktformular: Auf schmalen Bildschirmen weicht der Hinweis, solange es im Bild ist. */
		formular: '[data-contact-form]',
		utm: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'],
		/** Positivliste, jeweils mit abschließendem Schrägstrich (Gegenstück zu PAGES in src/i18n/index.ts). */
		seiten: [
			'/',
			'/en/',
			'/app-entwickeln-lassen/',
			'/en/hire-an-app-developer/',
			'/app-entwickler-ulm/',
			'/en/app-developer-ulm/',
			'/app-entwicklung-kosten/',
			'/en/app-development-cost/',
			'/prozesse-automatisieren/',
			'/en/process-automation/',
			'/kontakt/',
			'/en/contact/',
			'/blog/',
			'/en/blog/'
		],
		/** Blogbeiträge /blog/<slug>/ und /en/blog/<slug>/. */
		muster: [/^\/(en\/)?blog\/[a-z0-9]+(-[a-z0-9]+)*\/$/],
		/** Nie gemessen, nie gefragt, nie als Linkziel gesendet: Gesundheitsbezug (Art. 9 DSGVO). */
		ausgeschlossen: [
			'/blog/familienapp-fuer-kinder-mit-adhs/',
			'/en/blog/a-family-app-for-children-with-adhd/'
		],
		/** Nur der Fußknopf, nie ein Hinweis von selbst, nie Messung. */
		einstellungen: ['/datenschutz.html', '/impressum.html'],
		texte: {
			de: {
				titel: 'Besuche zählen?',
				text: 'Google Analytics zeigt mir, welche Seiten gelesen und welche Links angeklickt werden. Dafür setzt Google Cookies. ',
				link: 'Datenschutz',
				nein: 'Ablehnen',
				ja: 'Zustimmen'
			},
			en: {
				titel: 'Count your visit?',
				text: 'Google Analytics shows me which pages are read and which links are clicked. Google sets cookies for this. ',
				link: 'Privacy',
				nein: 'Decline',
				ja: 'Accept'
			}
		},
		linkHref: '/datenschutz.html'
	};

	var CSS =
		'.bk-ck{position:fixed;z-index:9999;right:24px;bottom:24px;width:400px;box-sizing:border-box;padding:24px;background:#fff;color:#1d1d1f;border:1px solid #d2d2d7;border-radius:28px;box-shadow:0 24px 60px -24px rgba(0,0,0,.35);text-align:left;font-family:Inter,system-ui,-apple-system,sans-serif}' +
		'.bk-ck[hidden]{display:none}' +
		'.bk-ck-t{display:block;margin:0 0 8px;font-size:1.25rem;line-height:1.25;font-weight:700;letter-spacing:-.02em;color:inherit}' +
		'.bk-ck-t:focus{outline:none}' +
		'.bk-ck-p{margin:0 0 16px;max-width:none;font-size:1rem;line-height:1.5;color:#6e6e73}' +
		'.bk-ck-p a{color:#0066cc;text-decoration:underline}' +
		'.bk-ck-k{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
		'.bk-ck-k button{min-height:48px;margin:0;padding:0 12px;border-radius:980px;border:1px solid #0071e3;background:transparent;color:#0066cc;font:600 1rem Inter,system-ui,-apple-system,sans-serif;cursor:pointer}' +
		'.bk-ck :focus-visible{outline:3px solid #1d1d1f;outline-offset:2px}' +
		'@media (max-width:699px){.bk-ck{left:12px;right:12px;bottom:12px;bottom:max(12px,env(safe-area-inset-bottom));width:auto;padding:14px 16px}.bk-ck-t{margin:0 0 4px;font-size:1.05rem}.bk-ck-p{margin:0 0 12px;font-size:.875rem;line-height:1.4}.bk-ck-k button{min-height:44px;font-size:.95rem}}';

	function erzeuge(win, optionen) {
		optionen = optionen || {};
		var doc = win.document;
		var id = Object.prototype.hasOwnProperty.call(optionen, 'id') ? optionen.id : KONFIG.id;
		var loc = win.location;
		var host = loc.hostname;

		var banner = null;
		var titelEl = null;
		var gtagGeladen = false;
		var erteilt = false;
		var letzteAdresse = null;
		var ersterAufruf = true;
		var speicherAus = {};
		var zuletztFokus = null;
		var gebunden = false;
		var vonHand = false;

		/** Ein Ersatzwert (Speicher voll oder gesperrt) gilt vor dem, was der Speicher noch hält. */
		function spLesen(key) {
			if (Object.prototype.hasOwnProperty.call(speicherAus, key)) return speicherAus[key];
			try {
				return win.localStorage.getItem(key);
			} catch (e) {
				return null;
			}
		}
		function spSchreiben(key, wert) {
			try {
				win.localStorage.setItem(key, wert);
				delete speicherAus[key];
			} catch (e) {
				speicherAus[key] = wert;
				// Den alten Eintrag entfernen, damit ein früheres „ja“ beim nächsten Laden nicht wieder gilt.
				try {
					win.localStorage.removeItem(key);
				} catch (e2) {
					/* auch das geht nicht: es bleibt beim Ersatzwert dieser Seite */
				}
			}
		}

		function inListe(liste, wert) {
			return liste.indexOf(wert) !== -1;
		}

		/** /index.html zählt wie der Ordner (/ bzw. /en/). */
		function ordner(pfad) {
			return typeof pfad === 'string' ? pfad.replace(/\/index\.html$/, '/') : pfad;
		}

		/** Mit und ohne Schrägstrich am Ende gleich behandeln (Dateien mit .html bleiben). */
		function normal(pfad) {
			if (typeof pfad !== 'string') return '';
			pfad = ordner(pfad);
			if (pfad.charAt(pfad.length - 1) !== '/' && !/\.html$/.test(pfad)) pfad += '/';
			return pfad;
		}

		/** 'messen', 'einstellungen' oder null (nie fragen, nie messen). Feste Positivliste. */
		function seitenArt(pfad) {
			var p = normal(pfad);
			if (!p || inListe(KONFIG.ausgeschlossen, p)) return null;
			if (inListe(KONFIG.einstellungen, p)) return 'einstellungen';
			if (inListe(KONFIG.seiten, p)) return 'messen';
			for (var i = 0; i < KONFIG.muster.length; i++) if (KONFIG.muster[i].test(p)) return 'messen';
			return null;
		}

		function messHost() {
			return inListe(KONFIG.messHosts, host);
		}

		/** 'ja' oder 'nein'; null, wenn nie gewählt oder älter als 6 Monate. */
		function wahlLesen() {
			var roh = spLesen(KONFIG.wahlKey);
			if (!roh) return null;
			try {
				var w = JSON.parse(roh);
				if ((w.w === 'ja' || w.w === 'nein') && typeof w.t === 'number' && Date.now() - w.t < KONFIG.gueltigMs && w.t <= Date.now() + 60000) {
					return w.w;
				}
			} catch (e) {
				/* unlesbar: wie nie gewählt */
			}
			return null;
		}

		function gtag() {
			win.dataLayer.push(arguments);
		}

		function sprache() {
			return /^en/i.test(doc.documentElement.getAttribute('lang') || '') ? 'en' : 'de';
		}

		/** Pfad + feste utm_-Liste. Nie andere Query, nie Fragment. */
		function sauberePfadQuery() {
			var teile = [];
			var such;
			try {
				such = new win.URLSearchParams(loc.search);
			} catch (e) {
				such = null;
			}
			if (such) {
				KONFIG.utm.forEach(function (name) {
					var wert = such.get(name);
					if (wert && wert.length <= 100 && /^[A-Za-z0-9_.\-+ ]+$/.test(wert)) {
						teile.push(name + '=' + encodeURIComponent(wert));
					}
				});
			}
			return ordner(loc.pathname) + (teile.length ? '?' + teile.join('&') : '');
		}

		/** Ursprung + Pfad + feste utm_-Liste. */
		function bereinigteAdresse() {
			return loc.origin + sauberePfadQuery();
		}

		/** Nur der Ursprung. Innerhalb der Seite der eigene Ursprung, nie ein Pfad. */
		function bereinigterReferrer() {
			if (!ersterAufruf) return loc.origin;
			try {
				return doc.referrer ? new win.URL(doc.referrer).origin : '';
			} catch (e) {
				return '';
			}
		}

		function abschalten(an) {
			win['ga-disable-' + id] = an;
		}

		function cookiesLoeschen() {
			var namen = (doc.cookie || '').split(';').map(function (c) {
				return c.split('=')[0].replace(/^\s+/, '');
			});
			var teile = host.split('.');
			var domains = [''];
			for (var i = 0; i < teile.length - 1; i++) {
				var d = teile.slice(i).join('.');
				domains.push(d, '.' + d);
			}
			namen.forEach(function (name) {
				if (!/^(_ga|_gid|_gat)/.test(name)) return;
				domains.forEach(function (d) {
					doc.cookie =
						name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/' + (d ? '; domain=' + d : '') + '; SameSite=Lax';
				});
			});
		}

		function gtagLaden() {
			if (gtagGeladen) return;
			gtagGeladen = true;
			win.dataLayer = win.dataLayer || [];
			win.gtag = gtag;
			var adresse = bereinigteAdresse();
			var referrer = bereinigterReferrer();
			gtag('consent', 'default', {
				ad_storage: 'denied',
				ad_user_data: 'denied',
				ad_personalization: 'denied',
				analytics_storage: 'denied'
			});
			gtag('js', new Date());
			gtag('consent', 'update', { analytics_storage: 'granted' });
			erteilt = true;
			gtag('config', id, {
				send_page_view: false,
				allow_google_signals: false,
				allow_ad_personalization_signals: false,
				cookie_expires: KONFIG.cookieSekunden,
				cookie_update: false,
				cookie_flags: 'SameSite=Lax;Secure',
				page_location: adresse,
				page_referrer: referrer
			});
			var s = doc.createElement('script');
			s.async = true;
			s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
			doc.head.appendChild(s);
		}

		/** Genau ein page_view je Seite, mit bereinigter Adresse; die Adresse gilt auch für alle späteren Ereignisse. */
		function messen() {
			gtagLaden();
			abschalten(false);
			var adresse = bereinigteAdresse();
			if (adresse === letzteAdresse) return;
			var referrer = bereinigterReferrer();
			if (!erteilt) gtag('consent', 'update', { analytics_storage: 'granted' });
			erteilt = true;
			gtag('set', { page_location: adresse, page_referrer: referrer });
			gtag('event', 'page_view', { page_location: adresse, page_referrer: referrer });
			letzteAdresse = adresse;
			ersterAufruf = false;
		}

		/** Zuerst sperren, dann Cookies löschen: Sonst schreibt die Bibliothek sie beim Verlassen neu. */
		function sperren() {
			abschalten(true);
			if (gtagGeladen && erteilt) gtag('consent', 'update', { analytics_storage: 'denied' });
			erteilt = false;
			letzteAdresse = null;
		}

		function stil() {
			if (doc.getElementById('bk-ck-stil')) return;
			var st = doc.createElement('style');
			st.id = 'bk-ck-stil';
			st.textContent = CSS;
			doc.head.appendChild(st);
		}

		function bannerZu(fokusZurueck) {
			if (banner) banner.setAttribute('hidden', '');
			if (fokusZurueck && zuletztFokus && zuletztFokus.focus) {
				try {
					zuletztFokus.focus();
				} catch (e) {
					/* ignorieren */
				}
			}
			zuletztFokus = null;
			vonHand = false;
		}

		function waehlen(wahl) {
			spSchreiben(KONFIG.wahlKey, JSON.stringify({ v: 1, w: wahl, t: Date.now() }));
			if (wahl === 'nein') {
				sperren();
				cookiesLoeschen();
			}
			bannerZu(true);
			aktualisieren();
		}

		function bannerBauen() {
			if (banner) return banner;
			stil();
			var t = KONFIG.texte[sprache()];
			banner = doc.createElement('section');
			banner.className = 'bk-ck';
			banner.setAttribute('role', 'region');
			banner.setAttribute('aria-labelledby', 'bk-ck-titel');
			banner.setAttribute('data-bk-messung', '');
			titelEl = doc.createElement('p');
			titelEl.className = 'bk-ck-t';
			titelEl.id = 'bk-ck-titel';
			titelEl.tabIndex = -1;
			titelEl.textContent = t.titel;
			var p = doc.createElement('p');
			p.className = 'bk-ck-p';
			p.appendChild(doc.createTextNode(t.text));
			var a = doc.createElement('a');
			a.href = KONFIG.linkHref;
			if (sprache() === 'en') a.setAttribute('hreflang', 'de');
			a.textContent = t.link;
			p.appendChild(a);
			var k = doc.createElement('div');
			k.className = 'bk-ck-k';
			var nein = doc.createElement('button');
			nein.type = 'button';
			nein.setAttribute('data-bk-nein', '');
			nein.textContent = t.nein;
			var ja = doc.createElement('button');
			ja.type = 'button';
			ja.setAttribute('data-bk-ja', '');
			ja.textContent = t.ja;
			nein.addEventListener('click', function () {
				waehlen('nein');
			});
			ja.addEventListener('click', function () {
				waehlen('ja');
			});
			k.appendChild(nein);
			k.appendChild(ja);
			banner.appendChild(titelEl);
			banner.appendChild(p);
			banner.appendChild(k);
			banner.addEventListener('keydown', function (e) {
				// Schließen ohne Wahl nur, wenn er über den Fußknopf kam (dann bleibt alles ungemessen).
				if (e.key === 'Escape' && (wahlLesen() || vonHand)) bannerZu(true);
			});
			// Als erstes Kind im Dokument (fest positioniert, verschiebt kein Layout): Tastatur und Vorlesehilfe erreichen ihn zuerst.
			// Ein Skip-Link dahinter bleibt voll funktionsfähig, nur die Tab-Reihenfolge beginnt beim Hinweis.
			doc.body.insertBefore(banner, doc.body.firstChild);
			return banner;
		}

		function bannerZeigen(fokus) {
			var b = bannerBauen();
			b.removeAttribute('hidden');
			if (fokus) {
				vonHand = true;
				zuletztFokus = doc.activeElement;
				if (titelEl) titelEl.focus();
			}
		}

		function fussknoepfe(an) {
			var knoepfe = doc.querySelectorAll('[data-cookie-einstellungen]');
			for (var i = 0; i < knoepfe.length; i++) {
				if (an) knoepfe[i].removeAttribute('hidden');
				else knoepfe[i].setAttribute('hidden', '');
			}
		}

		/** Der Hauptknopf ist noch nicht nach oben aus dem Bild gescrollt (er liegt im Bild oder darunter). */
		function hauptknopfSichtbar() {
			var k = doc.querySelector(KONFIG.hauptknopf);
			if (!k || !k.getBoundingClientRect) return false;
			return k.getBoundingClientRect().bottom > 0;
		}

		/** Irgendein Teil des Kontaktformulars liegt im Bild: Der Hinweis würde Felder oder Absendeknopf verdecken. */
		function formularImBild() {
			var f = doc.querySelector(KONFIG.formular);
			if (!f || !f.getBoundingClientRect) return false;
			var r = f.getBoundingClientRect();
			return r.top < win.innerHeight && r.bottom > 0;
		}

		var scrollBereit = false;
		function scrollAbmelden() {
			if (!scrollBereit) return;
			win.removeEventListener('scroll', scrollPruefen);
			scrollBereit = false;
		}
		function scrollPruefen() {
			if (wahlLesen() || seitenArt(loc.pathname) !== 'messen') {
				scrollAbmelden();
				return;
			}
			// Über den Fußknopf geöffnet: bleibt, bis gewählt oder geschlossen wird.
			if (vonHand) return;
			var offen = banner && !banner.hasAttribute('hidden');
			if (formularImBild()) {
				// Nie wegnehmen, während die Tastatur gerade darin steht.
				if (offen && !banner.contains(doc.activeElement)) banner.setAttribute('hidden', '');
				return;
			}
			if (!offen && !hauptknopfSichtbar()) bannerZeigen(false);
		}

		/**
		 * Auf schmalen Bildschirmen (unter KONFIG.schmal) erscheint der Hinweis erst nach dem Scrollen und erst, wenn
		 * der Hauptknopf nach oben aus dem Bild gescrollt ist: Er verdeckt den Hauptknopf nie. Solange ein
		 * Kontaktformular im Bild ist, weicht er und kommt danach wieder. Auf Desktop sofort.
		 */
		function hinweisAnzeigen() {
			if ((win.innerWidth || 1024) >= KONFIG.schmal) {
				bannerZeigen(false);
				return;
			}
			if (banner) banner.setAttribute('hidden', '');
			if (scrollBereit) return;
			scrollBereit = true;
			win.addEventListener('scroll', scrollPruefen, { passive: true });
		}

		/**
		 * Klick auf einen http(s)-Link als Ereignis `link_klick`, nur nach Zustimmung auf Seiten, die gemessen werden.
		 * Gesendet werden Ziel (extern Host + Pfad, intern nur der Pfad, nie Query oder Fragment) und der eigene Pfad.
		 * Nie: mailto/tel, reine Anker der eigenen Seite, Links auf ausgeschlossene Seiten, Links im Hinweis.
		 */
		function linkZaehlen(start) {
			if (!erteilt || !gtagGeladen || !messHost() || seitenArt(loc.pathname) !== 'messen') return;
			var el = start && start.closest ? start.closest('a[href]') : null;
			if (!el || el.closest('[data-bk-messung]')) return;
			var roh = el.getAttribute('href') || '';
			var url;
			try {
				url = new win.URL(roh, loc.href);
			} catch (e) {
				return;
			}
			if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
			var intern = url.origin === loc.origin || inListe(KONFIG.internHosts, url.hostname);
			if (url.origin === loc.origin && url.pathname === loc.pathname && url.search === loc.search && roh.indexOf('#') !== -1) return;
			if (intern && inListe(KONFIG.ausgeschlossen, normal(url.pathname))) return;
			var ziel = (intern ? ordner(url.pathname) : url.hostname + url.pathname).slice(0, 100);
			gtag('event', 'link_klick', {
				ziel: ziel,
				seite: normal(loc.pathname),
				page_location: bereinigteAdresse(),
				page_referrer: bereinigterReferrer()
			});
		}

		function bindeKlicks() {
			if (gebunden) return;
			gebunden = true;
			doc.addEventListener('click', function (e) {
				var knopf = e.target && e.target.closest ? e.target.closest('[data-cookie-einstellungen]') : null;
				if (!knopf) {
					linkZaehlen(e.target);
					return;
				}
				if (e.preventDefault) e.preventDefault();
				if (seitenArt(loc.pathname)) bannerZeigen(true);
			});
		}

		/** Zustand neu bewerten: nach dem Laden, nach jeder Wahl, bei Änderungen in anderen Tabs, nach dem bfcache. */
		function aktualisieren() {
			if (!id) return;
			var art = seitenArt(loc.pathname);
			if (!art) {
				sperren();
				cookiesLoeschen();
				scrollAbmelden();
				if (banner) banner.setAttribute('hidden', '');
				fussknoepfe(false);
				return;
			}
			bindeKlicks();
			fussknoepfe(true);
			var wahl = wahlLesen();
			if (!wahl) {
				// Nie gewählt, abgelaufen oder gelöscht: nichts messen, vorhandene Cookies weg.
				sperren();
				cookiesLoeschen();
				if (art === 'messen' && (!banner || banner.hasAttribute('hidden'))) hinweisAnzeigen();
				return;
			}
			scrollAbmelden();
			if (wahl === 'ja' && art === 'messen' && messHost()) messen();
			else {
				sperren();
				if (wahl === 'nein') cookiesLoeschen();
			}
		}

		/** Änderungen aus anderen Tabs: nur die Wahl. */
		function speicherGeaendert(e) {
			var k = e && e.key;
			if (k && k !== KONFIG.wahlKey) return;
			// Eine Änderung aus einem anderen Tab ist neuer als ein Ersatzwert dieser Seite.
			delete speicherAus[KONFIG.wahlKey];
			if (banner) banner.setAttribute('hidden', '');
			aktualisieren();
		}

		var api = {
			aktualisieren: aktualisieren,
			einstellungen: function () {
				if (seitenArt(loc.pathname)) bannerZeigen(true);
			},
			seitenArt: seitenArt,
			bereinigteAdresse: bereinigteAdresse
		};

		if (id) {
			abschalten(true);
			win.addEventListener('storage', speicherGeaendert);
			win.addEventListener('pageshow', function (e) {
				if (e && e.persisted) aktualisieren();
			});
		}
		win.bkMessung = api;
		return api;
	}

	if (typeof module !== 'undefined' && module.exports) {
		module.exports = { erzeuge: erzeuge, KONFIG: KONFIG };
	}
	if (global && global.document && global.location) {
		var api = erzeuge(global);
		var start = function () {
			api.aktualisieren();
		};
		if (global.document.readyState === 'loading') global.document.addEventListener('DOMContentLoaded', start);
		else start();
	}
})(typeof window !== 'undefined' ? window : null);
