# Ein Feld

Kurzes Browserspiel in Kapiteln, Deutsch und Englisch: „Ein Feld“ (Tofu oder Schwein, `#feld`) und „Ein Fluss“ (Tiere und Trinkwasser, `#fluss`), dazu „Ein Sommer“ (Parkplatz oder Park, `#sommer`). Spielen: `ein-feld.html` doppelt anklicken.

- `src/zahlen.js`: alle echten Zahlen mit Quellen und die Rechnung dahinter
- `src/texte.js`, `src/texte-fluss.js`, `src/texte-sommer.js`: alle Texte
- `src/welt.js`: das Dorf in 3D, `src/main.js`: der gemeinsame Ablauf, `src/feld.js` , `src/fluss.js` und `src/sommer.js`: die Kapitel
- `src/natur.js`: Boden, Fluss, Wasserfall, Wolken, Wind (Bilder zum Anschauen: `node test/ansicht.mjs`)
- Bauen: `npm install`, dann `npm run build` (ergibt eine einzige Datei ohne Internetzugriff)
- Prüfen: `npm test` spielt 16 Wege in Edge durch, Bilder liegen in `test/bilder/`; `node test/tempo.mjs` misst die Geschwindigkeit, `node test/schlachthof.mjs` fotografiert den Weg zum Schlachthof

Fluss, Nitratwerte und Temperaturen sind Spielrechnungen, der Rest ist aus Quellen berechnet.
- Am Handy testen: `Handytest.cmd` doppelt anklicken und den QR-Code scannen (gleiches WLAN)
- Grafik: `src/bild.js` macht Himmelslicht und weiche Eckenschatten; bei langsamen Geräten fallen sie automatisch weg (Stufe 1), dann sinkt die Auflösung (Stufe 2). `?einfach` erzwingt Stufe 1, `node test/sparen.mjs` prüft die Automatik, `node test/vergleich.mjs` legt zwei Bilder nebeneinander
