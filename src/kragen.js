// Kapitel 7: Ein Pelzkragen. Laden, Käfig, Entscheidung
import * as Z from './zahlen.js';
import { MarderWelt } from './marder.js';

export function kragen(s) {
  let weg, gegen, x, gx, stufe, tippt;
  const T = () => s.T, name = g => Z.mitPelz(g) ? T().mitPelz : Z.mitKunst(g) ? T().mitKunst : T().ohneKragen, weiter = () => { s.nah(0); s.welt.zeigeWeg(weg); s.lauf(); };
  const karte = (k, dann, id = 'still', knopf = T().weiter) => s.zeige(() => { s.karte(`<h2>${T()[k]}</h2><p>${T()[k + 'Text']}</p><button class="haupt" id="${id}">${knopf}</button>`); s.an(id, () => { if (id === 'still') s.leer(); dann(); }); });
  /** Vier Schritte: über den Kragen streichen, die Haut sehen, Mika zweimal zum Wald rufen */
  function zeig() { tippt = true; const k = ['streichen', 'haut', 'mika', 'nochmal'][stufe]; if (k === 'haut') tippt = false; s.zeige(() => { s.karte(`<h2>${T()[k]}</h2><p>${T()[k + 'Text']}</p><button class="${k === 'haut' ? 'haupt' : 'neben'}" id="vor">${T()[k + 'Weiter']}</button>`); s.an('vor', vor); }); }
  function vor() {
    const n = stufe; tippt = false;
    if (n === 0) { s.welt.scheitelZiel = 1; stufe = 1; s.spaeter(zeig, .9); s.leer(); return; }
    s.leer(); if (n === 1) { s.welt.zuMika(() => { stufe = 2; zeig(); }); return; }
    s.welt.zumWald(n - 2, () => { if (n === 2) { stufe = 3; zeig(); } else { stufe = 4; karte('gitter', () => s.wahl('winter', 'winterText', ['pelz', 'kunst', 'ohne'], a => { weg.a = a; x = Z.kragenStart(); const f = () => { s.werteAn(); weiter(); }; if (a === 'pelz') s.welt.holen(() => karte('stille', f)); else if (a === 'ohne') s.welt.frei(() => karte('erde', f)); else f(); }, { zwei: true })); } });
  }
  const frage = (k, l) => s.wahl(k, k + 'Text', l, n => { weg.b = n; weiter(); }, { zwei: true });
  return {
    id: 'kragen', teilung: .62,
    neu(vorschau) { weg = { a: null, b: null }; gegen = null; x = Z.kragenStart(); stufe = 0; tippt = false; const w = new MarderWelt(); if (vorschau) { w.zeigeWeg({ a: 'ohne' }); for (let i = 0; i < 60; i++) w.schritt(.05); } return w; },
    los() { s.nah(1); s.spaeter(zeig, 1.2); }, kachel: () => { if (!tippt) return; if (stufe === 0) { if (s.welt.streiche()) vor(); } else vor(); }, get streicht() { return tippt; }, ziele: () => [s.welt.ziel],
    ereignisse: [{ bei: Z.KRAGEN_ZEIT, los: () => weg.a === 'pelz' ? frage('kaefig', ['lassen', 'groesser', 'schluss']) : weg.a === 'kunst' ? frage('fasern', ['neu', 'ab']) : frage('bommel', ['pruefen', 'liegen']) }],
    schritt(dj) { x = Z.kragenJahr(x, weg, dj); },
    werte: () => [[T().kragenKurz, s.zahl(Math.floor(x.kragen + 1e-6))], [T().tiereKurz, s.zahl(Math.floor(x.tiere + 1e-6)), x.tiere >= 1], [T().co2Kurz, `${s.zahl(x.co2, 1)} t`]],
    gegenwelt() { gegen = Z.gegenKragen(weg); gx = Z.kragenVerlauf(gegen); const w = new MarderWelt(); w.zeigeWeg(gegen); return w; },
    namen: () => [name(weg), name(gegen)],
    zeilen: () => [[weg, x], [gegen, gx]].map(([, y]) => [[T().zKragen, s.zahl(Math.round(y.kragen))], [T().zTiere, s.zahl(Math.round(y.tiere)), y.tiere >= 1], [T().zWasser, `${s.zahl(Math.round(y.wasser))} m³`, y.wasser >= 50], [T().zCo2, `${s.zahl(y.co2, 1)} ${T().t}`]]),
    saetze: () => `<p>${T().efsa}</p><p>${T().eu}</p><p class="leise">${[weg.b === 'groesser' && T().hGroesser, weg.b === 'schluss' && T().hSchluss, weg.a === 'kunst' && T().hKunst, weg.a === 'ohne' && T().hOhne, T().hRechnung].filter(Boolean).join(' ')}</p>`,
    du: n => T().duErgebnis(s.zahl(n * Z.BESATZ.pelz.co2), s.zahl(n * Z.BESATZ.pelz.wasser * 1000), s.zahl(n * Z.BESATZ.kunst.co2, 1), n),
    get stand() { return { weg: { ...weg }, gegen, x, gx, station: stufe }; },
  };
}
