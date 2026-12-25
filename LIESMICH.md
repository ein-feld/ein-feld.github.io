# Ein Feld

Kurzes Browserspiel über Tofu und Schweinefleisch, Deutsch und Englisch. Spielen: `ein-feld.html` doppelt anklicken.

- `src/zahlen.js`: alle echten Zahlen mit Quellen und die Rechnung dahinter
- `src/texte.js`: alle Texte
- `src/welt.js`: das Dorf in 3D, `src/main.js`: der Spielablauf
- Bauen: `npm install`, dann `npm run build` (ergibt eine einzige Datei ohne Internetzugriff)
- Prüfen: `npm test` spielt fünf Wege in Edge durch, Bilder liegen in `test/bilder/`; `node test/tempo.mjs` misst die Geschwindigkeit

Der Zustand des Flusses ist ein Spielwert, der Rest ist aus Quellen berechnet.
- Am Handy testen: `Handytest.cmd` doppelt anklicken und den QR-Code scannen (gleiches WLAN)
