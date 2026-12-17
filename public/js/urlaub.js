/*
 * Urlaubshinweis: Vom 21.12.2026 bis einschließlich 10.01.2027 (Europe/Berlin) wechseln die Antwortzusagen.
 * Die Seite ist statisch; dieses Skript sitzt blockierend im <head> und setzt vor dem ersten Zeichnen
 * data-urlaub="an" oder "aus" auf <html>. Die Texte stehen beide im Markup, das CSS zeigt einen davon
 * (.urlaub-aus / .urlaub-an, siehe src/components/UrlaubText.astro). Ohne JavaScript bleibt der normale Text.
 * Mit dem Ende des Zeitraums verschwindet der Hinweis von selbst, ohne neuen Build.
 *
 * Grenzen als feste Zeitpunkte: Berlin liegt in dieser Zeit durchgehend auf MEZ (UTC+1), die Zeitzone der
 * Besucherin ist egal.
 */
(function (global) {
	'use strict';

	/** 21.12.2026 00:00 Berlin. */
	var VON = Date.UTC(2026, 11, 20, 23, 0, 0);
	/** 11.01.2027 00:00 Berlin: Der 10.01. gilt noch. */
	var BIS = Date.UTC(2027, 0, 10, 23, 0, 0);

	function urlaubAktiv(jetzt) {
		var t = jetzt instanceof Date ? jetzt.getTime() : Number(jetzt);
		return t >= VON && t < BIS;
	}

	if (typeof module !== 'undefined' && module.exports) module.exports = { urlaubAktiv: urlaubAktiv, VON: VON, BIS: BIS };

	if (global && global.document && global.document.documentElement) {
		global.document.documentElement.setAttribute('data-urlaub', urlaubAktiv(Date.now()) ? 'an' : 'aus');
	}
})(typeof window !== 'undefined' ? window : null);
