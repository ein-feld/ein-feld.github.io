// Kapitel 1: Tofu oder Schweinefleisch
import * as Z from './zahlen.js';
import { Welt } from './welt.js';

export function feld(s) {
  let weg, gegen, co2, tiere, gesaet, saeen;
  const T = () => s.T;
  const name = g => g.art === 'tofu' ? T().mitTofu : g.e1 === 'weniger' ? T().mitBeidem : T().mitSchwein;
  const rund = n => Math.round(n / 10) * 10;
  function streue(i) {
    if (!saeen || gesaet.has(i)) return;
    s.Klang.plopp(gesaet.size); gesaet.add(i); s.welt.saee(i);
    if (gesaet.size === Z.FELDER) { saeen = false; s.spaeter(ernte, 1.3); }
  }
  function ernte() {
    s.wahl('ernte', 'ernteText', ['tofu', 'schwein'], n => { weg.art = n; bau(s.welt, weg, 0); s.werteAn(); s.spaeter(n === 'schwein' ? abholen : erstes, 2.2); }, { zwei: true });
  }
  /** Der Lastwagen kommt; danach bleibt das Bild frei, bis das Fleisch in der Metzgerei liegt */
  function abholen() {
    s.zeige(() => { s.karte(`<h2>${T().abholen}</h2><p>${T().abholenText}</p><button class="haupt" id="abholen">${T().weiter}</button>`); s.an('abholen', () => { s.leer(); s.nah(1); s.welt.abholen(() => { s.nah(0); s.spaeter(erstes, 1); }, still); }); });
  }
  function still() { s.zeige(() => { s.karte(`<h2>${T().still}</h2><p>${T().stillText}</p><button class="haupt" id="still">${T().weiter}</button>`); s.an('still', () => { s.leer(); s.welt.weiter(); }); }); }
  function erstes() {
    const t = weg.art === 'tofu', k = t ? 't1' : 's1';
    s.wahl(k, k + 'Text', t ? ['wald', 'verkaufen'] : ['roden', 'import', 'weniger'], n => { weg.e1 = n; bau(s.welt, weg, 1); s.lauf(); });
  }
  function zweites() {
    const t = weg.art === 'tofu', k = t ? 't2' : 's2';
    s.wahl(k, k + 'Text', t ? ['spritzen', 'hacken'] : ['alles', 'lager'], n => { weg.e2 = n; bau(s.welt, weg, 2); s.lauf(); });
  }
  /** ein Schritt des Weges in einer Welt sichtbar machen */
  function bau(w, g, k) {
    const p = Z.anteil(g);
    if (k === 0) { if (g.art === 'tofu') w.tofufabrik(); else { w.stall(6); w.schlachthof(); if (w !== s.welt) w.abholen(); } w.wagenV = 1; }
    if (k === 1) {
      if (g.e1 === 'wald') for (let i = 0; i < 6; i++) w.waldAuf(9 - i, i * .5);
      if (g.e1 === 'roden') for (let i = 10; i < 20; i++) w.rode(i, (i - 10) * .4);
      if (g.e1 === 'import') w.wagenV = 2.6;
      if (g.e1 === 'weniger') w.tofufabrik(true);
      if (g.art === 'schwein' && p === 1) { w.zweiterStall(); w.stall(13); }
      w.flussZiel = g.art === 'tofu' ? 80 : 80 - p * 32;
    }
    if (k === 2) { if (g.e2 === 'lager') w.lager(); w.flussZiel = Z.fluss(g); }
  }
  return {
    id: 'feld',
    neu(vorschau) { weg = { art: null, e1: null, e2: null }; gegen = null; co2 = tiere = 0; gesaet = new Set(); saeen = false; const w = new Welt(); if (vorschau) for (let i = 0; i < 10; i++) w.saee(i, 0); return w; },
    los() {
      saeen = true;
      s.zeige(() => { s.karte(`<h2>${T().saeen}</h2><p>${T().saeenText}</p><button class="neben" id="alle">${T().saeenAlle}</button>`); s.an('alle', () => { for (let i = 0; i < 10; i++) setTimeout(() => streue(i), i * 70); }); });
    },
    kachel: streue, get streicht() { return saeen; },
    ereignisse: [{ bei: 4, los: zweites }],
    schritt(dj) { tiere += Z.schweineJahr(Z.anteil(weg)) * dj; co2 += Z.co2Jahr(Z.anteil(weg)) * dj; },
    werte: () => [weg.art === 'schwein' && weg.e1 ? [T().getoetet, s.zahl(Math.floor(tiere + 1e-6))] : [T().satt, `${weg.art === 'schwein' && !weg.e1 ? Z.satt(1) : 100}/100`], [T().fluss, s.flussWort(s.welt.fluss)], [T().co2, `${s.zahl(co2)} t`]],
    gegenwelt() { gegen = Z.gegenweg(weg); const w = new Welt(); for (let i = 0; i < 10; i++) w.saee(i, 0); for (const k of [0, 1, 2]) bau(w, gegen, k); return w; },
    namen: () => [name(weg), name(gegen)],
    zeilen: () => [weg, gegen].map(Z.bilanz).map(b => [[T().zFlaeche, `${s.zahl(b.ha)} ${T().ha}`], [T().zCo2, `${s.zahl(b.co2)} ${T().t}`], [T().zSchweine, s.zahl(rund(b.schweine))], [T().zFluss, s.flussWort(b.fluss)]]),
    saetze() {
      const um = Math.round(Math.abs(Z.bilanz(weg).co2 - Z.bilanz(gegen).co2) * 1000 / Z.AUTO_KG_KM / Z.ERDUMFANG);
      return `<p>${T().schlacht}</p><p>${T().auto(um)}</p><p class="leise">${[T().fair, weg.e1 === 'verkaufen' && T().verkauft, [weg, gegen].some(g => g.e1 === 'import') && T().gekauft, gegen.e1 === 'wald' && T().frei].filter(Boolean).join(' ')}</p>`;
    },
    du(n) { const e = Z.woche(n); return T().duErgebnis(s.zahl(e.co2), s.zahl(Math.round(e.co2 / Z.AUTO_KG_KM / 10) * 10), s.zahl(e.m2)); },
    get stand() { return { weg: { ...weg }, gegen, co2, tiere }; },
  };
}
