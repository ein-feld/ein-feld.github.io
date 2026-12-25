// Kapitel 5: Eine Kuh gibt nur Milch, wenn sie ein Kalb geboren hat. Wem gehört die Milch?
import * as Z from './zahlen.js';
import { KuhWelt } from './kuh.js';

export function milch(s) {
  let weg, gegen, x, gx, versuche, hilft;
  const T = () => s.T, name = g => Z.mitMilch(g) ? T().mitKuh : T().ohneKuh, weiter = () => { s.nah(0); s.welt.zeigeWeg(weg); s.lauf(); };
  function helfen() {
    if (!hilft || !s.welt.versuch(versuche >= 3)) return; versuche++; s.Klang.plopp(versuche);
    if (versuche === 4) { hilft = false; s.spaeter(() => s.wahl('wem', 'wemText', ['trennen', 'spaeter', 'hafer'], n => {
      weg.a = n; if (n === 'hafer') los(); else s.welt.trennen(n === 'spaeter', () => karte(n === 'spaeter' ? 'ruftSpaet' : 'ruft', los));
    }, { zwei: true }), 3.4); }
  }
  function geburt() {
    hilft = true; s.nah(1);
    s.zeige(() => { s.karte(`<h2>${T().geburt}</h2><p>${T().geburtText}</p><button class="neben" id="alle">${T().helfen}</button>`); s.an('alle', () => { const w = s.welt, f = () => { if (!hilft || w !== s.welt) return; helfen(); setTimeout(f, 200); }; f(); }); });
  }
  function karte(k, dann) { s.zeige(() => { s.karte(`<h2>${T()[k]}</h2><p>${T()[k + 'Text']}</p><button class="haupt" id="still">${T().weiter}</button>`); s.an('still', () => { s.leer(); dann(); }); }); }
  function los() { x = Z.milchStart(weg); s.werteAn(); weiter(); }
  function bulle() {
    s.wahl('bulle', 'bulleText', ['mast', 'hof', 'schluss'], n => { weg.b = n === 'schluss' ? 'hafer' : n; const f = () => { x = Z.milchKalb(x, weg); weiter(); }; if (n === 'mast') { s.nah(1); s.welt.kalbHolen(f); } else f(); }, { zwei: true });
  }
  function berta() {
    s.wahl('berta', 'bertaText', ['schlachten', 'gnade', 'schluss'], n => { weg.c = n === 'schluss' ? 'hafer' : n; const f = () => { x = Z.milchBerta(x, weg); weiter(); }; if (n === 'schlachten') { s.nah(1); s.welt.bertaHolen(() => karte('glocke', f)); } else f(); }, { zwei: true });
  }
  return {
    id: 'milch', teilung: .77,
    neu(vorschau) { weg = { a: null, b: null, c: null }; gegen = null; x = Z.milchStart({}); versuche = 0; hilft = false; const w = new KuhWelt(); if (vorschau) w.zeigeWeg({ a: 'hafer' }); return w; },
    los: geburt, kachel: helfen, get streicht() { return hilft; }, ziele: () => [s.welt.ziel],
    ereignisse: [{ bei: Z.MILCH_ZEITEN[0], wenn: () => Z.mitMilch(weg), los: bulle },
      { bei: Z.MILCH_ZEITEN[1], wenn: () => Z.mitMilch(weg), los: berta },
      { bei: Z.MILCH_ZEITEN[1] + .01, wenn: () => !Z.mitMilch(weg) && !weg.c, los: () => s.wahl('kaffee', 'kaffeeText', ['schaum', 'soja'], n => { weg.c = n; s.lauf(); }) }],
    schritt(dj) { x = Z.milchJahr(x, weg, dj); },
    werte: () => [[T().getrennt, s.zahl(Math.floor(x.kaelber + 1e-6))], [T().getoetet, s.zahl(Math.floor(x.mast + x.kuehe + 1e-6)), x.mast + x.kuehe >= 1], [T().co2Kurz, `${s.zahl(x.co2)} t`]],
    gegenwelt() { gegen = Z.gegenMilch(weg); gx = Z.milchVerlauf(gegen); const w = new KuhWelt(); w.zeigeWeg(gegen); return w; },
    amEnde() { s.welt.zeigeWeg(weg, true); },
    namen: () => [name(weg), name(gegen)],
    zeilen: () => [[weg, x], [gegen, gx]].map(([g, y]) => [[T().zGlas, Z.mitMilch(g) ? T().kuhmilch : T().haferdrink], [T().zKaelber, s.zahl(Math.round(y.kaelber))], [T().zRinder, s.zahl(Math.round(y.mast + y.kuehe)), y.mast + y.kuehe >= 1], [T().zCo2, `${s.zahl(y.co2)} ${T().t}`]]),
    saetze: () => `<p>${T().jedes}</p><p>${T().alter}</p><p class="leise">${[weg.a === 'spaeter' && T().hSpaeter, weg.b === 'hof' && T().hHof, weg.c === 'gnade' && T().hGnade, weg.a === 'hafer' && T().hHafer, weg.a !== 'hafer' && !Z.mitMilch(weg) && T().hWechsel, T().hRechnung].filter(Boolean).join(' ')}</p>`,
    du(n) { const e = Z.glaeser(n); return T().duErgebnis(s.zahl(e.co2), s.zahl(e.m2)); },
    get stand() { return { weg: { ...weg }, gegen, x, gx }; },
  };
}
