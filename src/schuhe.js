// Kapitel 6: Ein Paar Lederschuhe, rückwärts verfolgt: Laden, Gerberei, Schlachthof, Weide
import * as Z from './zahlen.js';
import { SchuhWelt } from './schuh.js';

export function schuhe(s) {
  let weg, gegen, x, gx, stufe, tippt;
  const T = () => s.T, name = g => Z.mitLeder(g) ? T().mitLeder : Z.flickt(g) ? T().repariert : T().ausKunst, weiter = () => { s.nah(0); s.welt.zeigeWeg(weg); s.lauf(); };
  const STUFEN = ['laden', 'gerberei', 'schlachthaus'];
  function zeig() {
    tippt = true; s.zeige(() => { const k = STUFEN[stufe]; s.karte(`<h2>${T()[k]}</h2><p>${T()[k + 'Text']}</p><button class="haupt" id="zurueck">${T()[k + 'Weiter']}</button>`); s.an('zurueck', zurueck); });
  }
  function zurueck() {
    if (!tippt) return; tippt = false; s.leer(); stufe++;
    s.welt.station(stufe, stufe < 3 ? zeig : () => s.wahl('weide', 'weideText', ['leder', 'kunst', 'flicken'], n => {
      weg.a = n; const f = () => { x = Z.schuhStart(); s.werteAn(); weiter(); };
      if (n === 'leder') s.welt.bertaHolen(() => karte('haut', f)); else f();
    }, { zwei: true }));
  }
  function karte(k, dann) { s.zeige(() => { s.karte(`<h2>${T()[k]}</h2><p>${T()[k + 'Text']}</p><button class="haupt" id="still">${T().weiter}</button>`); s.an('still', () => { s.leer(); dann(); }); }); }
  const frage = (k, l) => s.wahl(k, k + 'Text', l, n => { weg.b = n; weiter(); }, { zwei: true });
  return {
    id: 'schuhe', teilung: .62,
    neu(vorschau) { weg = { a: null, b: null }; gegen = null; x = Z.schuhStart(); stufe = 0; tippt = false; const w = new SchuhWelt(); if (vorschau) { w.zeigeWeg({ a: 'flicken' }); for (let i = 0; i < 60; i++) w.schritt(.05); } return w; },
    los() { s.nah(1); s.welt.station(0, zeig); }, kachel: () => zurueck(), get streicht() { return tippt; }, ziele: () => [s.welt.zielN],
    ereignisse: [{ bei: Z.SCHUH_ZEIT, los: () => weg.a === 'leder' ? frage('farbe', ['lassen', 'klaer', 'schluss']) : weg.a === 'kunst' ? frage('sohle', ['neu', 'flicken']) : frage('ersatz', ['gebraucht', 'pflanze']) }],
    schritt(dj) { x = Z.schuhJahr(x, weg, dj); },
    werte: () => [[T().paareKurz, s.zahl(Math.floor(x.paare + 1e-6))], [T().haeuteKurz, s.zahl(Math.floor(x.haeute + 1e-6)), x.haeute >= 1], [T().co2Kurz, `${s.zahl(x.co2, 1)} t`]],
    gegenwelt() { gegen = Z.gegenSchuh(weg); gx = Z.schuhVerlauf(gegen); const w = new SchuhWelt(); w.zeigeWeg(gegen); return w; },
    namen: () => [name(weg), name(gegen)],
    zeilen: () => [[weg, x], [gegen, gx]].map(([, y]) => [[T().zPaare, s.zahl(Math.round(y.paare))], [T().zHaeute, s.zahl(Math.round(y.haeute)), y.haeute >= 1], [T().zWasser, `${s.zahl(Math.round(y.wasser))} m³`, y.wasser >= 1], [T().zCo2, `${s.zahl(y.co2)} ${T().t}`]]),
    saetze: () => `<p>${T().lange}</p><p>${T().wert}</p><p class="leise">${[weg.b === 'klaer' && T().hKlaer, weg.b === 'schluss' && T().hSchluss, weg.a === 'kunst' && T().hKunst, weg.a === 'flicken' && T().hFlicken, T().hRechnung].filter(Boolean).join(' ')}</p>`,
    du: n => T().duErgebnis(s.zahl(Z.PAAR.leder / n, 1), n),
    get stand() { return { weg: { ...weg }, gegen, x, gx, station: stufe }; },
  };
}
