// Kapitel 2: Wie viele Tiere verträgt das Trinkwasser?
import * as Z from './zahlen.js';
import { Welt } from './welt.js';

/** Farbe eines Nitrat-Teststreifens, von Weiß bis kräftig Rosa */
const streifenfarbe = x => { const t = Math.min(1, x / 130); return `rgb(${Math.round(250 - 35 * t)},${Math.round(246 - 206 * t)},${Math.round(240 - 118 * t)})`; };
const glas = (voll, x = null) => `<svg viewBox="0 0 70 84" class="glas" aria-hidden="true"><path d="M9 6h42l-5 72H14z" fill="#eef7f8"/><clipPath id="g${x ?? 'p'}"><path d="M9 6h42l-5 72H14z"/></clipPath><rect class="fuell" clip-path="url(#g${x ?? 'p'})" x="0" y="${78 - 62 * voll}" width="60" height="${62 * voll}" fill="#8fd0e6"/><path d="M9 6h42l-5 72H14z" fill="none" stroke="#1f3329" stroke-width="3" stroke-linejoin="round"/>${x == null ? '' : `<rect x="56" y="14" width="12" height="60" rx="3" fill="#fff" stroke="#1f3329" stroke-width="2"/><rect x="58" y="50" width="8" height="18" rx="1.5" fill="${streifenfarbe(x)}"/>`}</svg>`;

export function fluss(s) {
  let weg, gegen, x, gx, gepumpt, wahlN;
  const T = () => s.T, name = g => g.n ? T().mit(g.n) : T().ohne;
  function pumpen() {
    s.zeige(() => {
      s.karte(`<div class="mitglas"><div><h2>${T().pumpen}</h2><p>${T().pumpenText}</p></div>${glas(gepumpt / 4)}</div><button class="haupt" id="pumpe">${T().pumpe}</button>`);
      s.an('pumpe', () => {
        if (gepumpt >= 4) return; gepumpt++; s.Klang.wasser(); s.welt.pumpt = 1;
        const f = document.querySelector('.fuell'), v = gepumpt / 4; f.setAttribute('y', 78 - 62 * v); f.setAttribute('height', 62 * v);
        if (gepumpt === 4) s.spaeter(stall, .9);
      }, false);
    });
  }
  function stall() {
    s.zeige(() => {
      s.karte(`<h2>${T().stall}</h2><p>${T().stallText}</p><output class="gross" id="n1"></output><input id="tiere" type="range" min="0" max="600" step="10" value="${wahlN}" aria-label="${T().stall}"><p id="n2" style="margin-top:0"></p><div class="last"><i id="n4"></i></div><p class="leise" id="n3" style="margin-top:4px"></p><button class="haupt" id="nehmen">${T().nehmen}</button>`);
      const m = () => {
        wahlN = +s.$('tiere').value; const a = Z.auslastung(wahlN);
        s.$('n1').textContent = T().stallWert(wahlN); s.$('n2').textContent = T().stallFuer(s.zahl(Z.fleischFuer(wahlN)).replace(/^0$/, '')); s.$('n3').textContent = T().guelle(Math.round(a * 100));
        s.$('n4').style.width = Math.min(100, a * 100 / 3.5) + '%'; s.$('n4').className = a > 1 ? 'zuviel' : ''; s.welt.schweineZahl(wahlN);
      };
      s.$('tiere').addEventListener('input', m); m();
      s.an('nehmen', () => { weg.n = wahlN; s.welt.wagenV = 1; s.welt.abholen(); s.welt.flussZiel = Z.flussGuete(weg); s.werteAn(); s.leer(); s.lauf(); });
    });
  }
  const nehme = (k, n) => {
    if (n === 'abgeben' || n === 'runter') { weg.n = Z.PLAETZE; weg.e1 = 'abgeben'; } else if (k !== 'e3') weg[k] = n;
    if (k === 'e3') weg.e3 = n;
    bau(s.welt, weg); s.lauf();
  };
  /** Welt passend zum Weg; darf mehrmals gerufen werden */
  function bau(w, g) {
    w.schweineZahl(g.n); w.abholen(); w.guelleflecken(Math.max(0, (Z.aufFeld(g) - 120) / 300)); w.wagenV = g.e1 === 'weg' || g.e1 === 'annehmen' ? 2.6 : 1;
    if (g.e2 === 'streifen') w.uferstreifen();
    if (g.e3 === 'filter') w.wasserwerk();
    w.flussZiel = Z.flussGuete(g);
  }
  return {
    id: 'fluss',
    neu() { weg = { n: 0, e1: null, e2: null, e3: null }; gegen = null; x = Z.NITRAT_START; gepumpt = 0; wahlN = 100; return new Welt({ frucht: 'korn', brunnen: true }); },
    los: pumpen,
    ereignisse: [
      { bei: Z.FLUSS_ZEITEN[0], los: () => weg.n > Z.PLAETZE ? s.wahl('zuviel', 'zuvielText', ['trotzdem', 'weg', 'abgeben'], n => nehme('e1', n), { wert: weg.n }) : s.wahl('nachbar', 'nachbarText', ['annehmen', 'ablehnen'], n => nehme('e1', n)) },
      { bei: Z.FLUSS_ZEITEN[1], los: () => { s.welt.regnet = 1; s.Klang.regen(); s.welt.flussZiel -= 12; s.spaeter(() => s.wahl('regen', 'regenText', ['streifen', 'rand'], n => { s.welt.regnet = 0; nehme('e2', n); }), 1.6); } },
      { bei: Z.FLUSS_ZEITEN[2], wenn: () => x > Z.GRENZE, los: () => s.wahl('brunnen', 'brunnenText', ['filter', 'runter'], n => nehme('e3', n), { wert: Math.round(x) }) },
    ],
    schritt(dj) { x = Z.nitrat(x, weg, dj); s.welt.nitrat = x; },
    werte: () => [[T().schweine, s.zahl(weg.n)], [T().nitrat, `${s.zahl(x)} ${T().mg}`, x > Z.GRENZE], [T().fluss, s.flussWort(s.welt.fluss)]],
    gegenwelt() { gegen = Z.gegenFluss(weg); gx = Z.simuliere(gegen); if (gx > Z.GRENZE) gegen.e3 = 'filter'; const w = new Welt({ frucht: 'korn', brunnen: true }); w.nitrat = gx; bau(w, gegen); return w; },
    namen: () => [name(weg), name(gegen)],
    zeilen: () => [[weg, x], [gegen, gx]].map(([g, n]) => [[T().zFleisch, s.zahl(Z.fleischFuer(g.n))], [T().zFutter, s.zahl(Z.flaecheFuer(g.n))], [T().zNitrat, s.zahl(n), n > Z.GRENZE], [T().zFluss, s.flussWort(Z.flussGuete(g))]]),
    vorTabelle: () => `<div class="glaeser"><figure>${glas(.8, Math.round(x))}<figcaption>${T().dein}</figcaption></figure><figure>${glas(.8, Math.round(gx))}<figcaption>${T().anderes}</figcaption></figure><p class="leise">${T().streifenTest} ${T().grenze}.</p></div>`,
    saetze: () => `<p>${T().statt}</p><p>${T().echt}</p><p class="leise">${[weg.e1 === 'weg' && T().hWeg, gegen.e1 === 'weg' && T().hWegG, weg.e1 === 'annehmen' && T().hAnnehmen, weg.e3 === 'filter' && T().hFilter, weg.e3 === 'runter' && T().hRunter].filter(Boolean).join(' ')}</p>`,
    du(n) { const l = Z.wasserWoche(n); return T().duErgebnis(s.zahl(Math.round(l / 100) * 100), s.zahl(l / 150)); },
    get stand() { return { weg: { ...weg }, gegen, nitrat: x, gx }; },
  };
}
