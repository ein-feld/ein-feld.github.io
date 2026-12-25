# Ein Feld

Kurzes Browserspiel in Kapiteln, Deutsch und Englisch: „Ein Feld“ (Tofu oder Schwein, `#feld`) und „Ein Fluss“ (Tiere und Trinkwasser, `#fluss`). Spielen: `ein-feld.html` doppelt anklicken.

- `src/zahlen.js`: alle echten Zahlen mit Quellen und die Rechnung dahinter
- `src/texte.js`, `src/texte-fluss.js`: alle Texte
- `src/welt.js`: das Dorf in 3D, `src/main.js`: der gemeinsame Ablauf, `src/feld.js` und `src/fluss.js`: die Kapitel
- `src/natur.js`: Boden, Fluss, Wasserfall, Wolken, Wind (Bilder zum Anschauen: `node test/ansicht.mjs`)
- Bauen: `npm install`, dann `npm run build` (ergibt eine einzige Datei ohne Internetzugriff)
- Prüfen: `npm test` spielt elf Wege in Edge durch, Bilder liegen in `test/bilder/`; `node test/tempo.mjs` misst die Geschwindigkeit

Fluss und Nitratwerte sind Spielrechnungen, der Rest ist aus Quellen berechnet.
- Am Handy testen: `Handytest.cmd` doppelt anklicken und den QR-Code scannen (gleiches WLAN)
