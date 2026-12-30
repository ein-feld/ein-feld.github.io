# Ein Feld

Kurzes Browserspiel in Kapiteln, Deutsch und Englisch: „Ein Feld“ (Speiseplan und zwanzig Felder über zehn Jahre, `#feld`) und „Ein Fluss“ (Tiere und Trinkwasser, `#fluss`), dazu „Ein Sommer“ (Parkplatz oder Park, `#sommer`) „Ein Ei“ (Küken und Hennen, `#ei`) „Ein Glas Milch“ (Kuh und Kalb, `#milch`) und „Ein Paar Schuhe“ (Leder, `#schuhe`). Spielen: `ein-feld.html` doppelt anklicken.

- `src/zahlen.js`: alle echten Zahlen mit Quellen und die Rechnung dahinter
- `src/texte.js`, `src/texte-fluss.js`, `src/texte-sommer.js`, `src/texte-ei.js`: alle Texte
- `src/welt.js`: das Dorf in 3D, `src/main.js`: der gemeinsame Ablauf, `src/feld.js` , `src/fluss.js` `src/sommer.js` und `src/ei.js`: die Kapitel; `src/huhn.js`: Brüterei und Hühnerstall; `src/milch.js`, `src/kuh.js`, `src/texte-milch.js`: „Ein Glas Milch“ (Bilder `node test/milch.mjs trennen|spaeter|hafer`, Tempo `node test/tempo-milch.mjs`)
- `src/natur.js`: Boden, Fluss, Wasserfall, Wolken, Wind (Bilder zum Anschauen: `node test/ansicht.mjs`)
- Bauen: `npm install`, dann `npm run build` (ergibt eine einzige Datei ohne Internetzugriff)
- Prüfen: `npm test` spielt alle Wege in Edge durch, Bilder liegen in `test/bilder/`; `node test/tempo.mjs` misst die Geschwindigkeit, `node test/schlachthof.mjs` fotografiert den Weg zum Schlachthof, `node test/ei.mjs` und `node test/tempo-ei.mjs` machen dasselbe für „Ein Ei“

Fluss, Nitratwerte und Temperaturen sind Spielrechnungen, der Rest ist aus Quellen berechnet.
- Härtere Szenen: „Ein Feld“ (am Tor, `_amTor` in `src/welt.js`) und „Ein Ei“ (Band, `_bandSchritt` in `src/huhn.js`); auf der Startkarte steht dort ein Hinweis
- Am Handy testen: `Handytest.cmd` doppelt anklicken und den QR-Code scannen (gleiches WLAN)
- Grafik: `src/bild.js` macht Himmelslicht und weiche Eckenschatten; bei langsamen Geräten fallen sie automatisch weg (Stufe 1), dann sinkt die Auflösung (Stufe 2). `?einfach` erzwingt Stufe 1, `node test/sparen.mjs` prüft die Automatik, `node test/vergleich.mjs` legt zwei Bilder nebeneinander
- Online: jeder Push auf `main` baut, prüft und veröffentlicht das Spiel über GitHub Pages (`.github/workflows/online.yml`). Schlägt die Prüfung fehl, bleibt die alte Fassung online. Selbst ausprobieren: `node bauen.mjs online`, dann `node test/online.mjs`; Icon und Vorschaubild liegen in `netz/` (neu machen: `node netz/bilder.mjs`)
- „Ein Paar Schuhe“: `src/schuhe.js` (Ablauf), `src/schuh.js` (Laden, Gerberei, Weide), `src/texte-schuhe.js`; Bilder `node test/schuhe.mjs leder|kunst`, Tempo `node test/tempo-schuhe.mjs`
- „Ein Kragen“ (Pelz, `#kragen`): `src/kragen.js` (Ablauf), `src/marder.js` (Laden, Käfige, Gehege), `src/texte-kragen.js`; Bilder `node test/kragen.mjs pelz|ohne|kunst`. Schnee liegt über `U.schnee` in `src/natur.js`
- „Ein Feld“ ist das größte Kapitel, die anderen liegen auf der Startkarte in der zugeklappten Liste „Weitere Geschichten“ (so gewünscht). Ereignisse (jedes Spiel mischt sie neu): `src/ereignisse.js`, Szenen in `src/feldwelt.js`, prüfen mit `node test/ereignisse.mjs` (Bilder: `node test/ereignisse.mjs bilder kWahr,feTofu`), feste Reihenfolge mit `?ereignisse=fest,kind`. `src/feld.js` (Ablauf: Frühjahr planen, Sommer anpacken), `src/feldwelt.js` (einzelne Kacheln, Schweine, Rinder), `src/texte-feld.js`, Rechnung am Ende von `src/zahlen.js`. Eine weitere Tierart braucht einen Eintrag in `GERICHTE`, `FOLGE`, `LAUTE` und einen Stall in `hof()`
- Einzelne Wege testen: `node test/spieltest.mjs kragen 0,4`. Höchstens zwei Tests gleichzeitig, sonst scheitern sie an Überlastung
- Impressum und Datenschutz (Entwurf): `src/recht.js`, prüfen mit `node test/recht.mjs`. Name und Anschrift stehen **nie** im Repository, denn es ist öffentlich. Lokal kommen sie aus `anschrift.txt` (von Git ignoriert), bei GitHub aus dem Geheimnis `IMPRESSUM`; je eine Zeile: Name, Straße, Ort, E-Mail. Ohne diese Angaben bricht der Lauf bei GitHub ab, und die alte Fassung bleibt online
- Entzieht ein Handy dem Spiel die Grafik, malt es nach ein bis zwei Sekunden sparsamer weiter (`frischeLeinwand` in `src/main.js`, `?einfach=2` erzwingt diese Stufe); prüfen mit `node test/absturz.mjs`
- Alle Geräte starten mit voller Grafik und höchstens rund 60 bis 90 Bildern je Sekunde; ist ein Gerät zu langsam, spart das Spiel von selbst. `?einfach=1` erzwingt die Sparstufe. Grafikspeicher messen: `node test/speicher.mjs`
- Texturen nie direkt aus einer Leinwand (`CanvasTexture`) laden: Das hat in Chrome auf dem Galaxy S20 FE die Grafik abstürzen lassen. Stattdessen `getImageData` und `DataTexture` (`maleBoden` in `src/natur.js`)
- Zoomen mit zwei Fingern oder Mausrad (`lupe` in `src/main.js`), prüfen mit `node test/zoom.mjs`
- Stürzt ein Handy ab: `node test/spur.mjs IP` und auf dem Handy http://IP:8081 öffnen; findet den schuldigen Grafikbefehl. Mit `alle` am Ende prüft es kurz alle Kapitel
