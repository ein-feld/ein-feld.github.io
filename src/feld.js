// Kapitel 1: ein eigener Speiseplan, zwanzig einzelne Felder, zehn Jahre
import * as Z from './zahlen.js';
import { FeldWelt } from './feldwelt.js';
import { ereignisse as zufaelle } from './ereignisse.js';

const BILD = {
  tofu: '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M4 11 15 6l11 5-11 5z" fill="#fffaf0"/><path d="M4 11v9l11 5v-9z" fill="#efe3c8"/><path d="M26 11v9l-11 5v-9z" fill="#dccda9"/></svg>',
  schwein: '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="m6 5 7 4-6 6zM24 5l-7 4 6 6z" fill="#dc8486"/><circle cx="15" cy="16" r="10" fill="#f0a3a3"/><ellipse cx="15" cy="19" rx="5" ry="3.6" fill="#dc8486"/><g fill="#3d2a2a"><circle cx="13.2" cy="19" r="1"/><circle cx="16.8" cy="19" r="1"/><circle cx="11" cy="13" r="1.3"/><circle cx="19" cy="13" r="1.3"/></g></svg>',
  rind: '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M8 8C5 7 5 4 6 2c1 3 3 3 5 4zM22 8c3-1 3-4 2-6-1 3-3 3-5 4z" fill="#e6d7b5"/><path d="m1 10 8-1v5zM29 10l-8-1v5z" fill="#7d4526"/><path d="M8 7h14l1 8-3 11H10L7 15z" fill="#9a5a34"/><path d="M13 7h4l1 12h-6z" fill="#f7f3ea"/><rect x="9" y="19" width="12" height="8" rx="4" fill="#e9aba2"/><g fill="#2b1c14"><circle cx="12.5" cy="23" r="1"/><circle cx="17.5" cy="23" r="1"/><circle cx="10.5" cy="13" r="1.4"/><circle cx="19.5" cy="13" r="1.4"/></g></svg>',
};
const FOLGE = ['tofu', 'schwein', 'rind'], SAAT = ['bohnen', 'futter', 'wald', 'bluete'];
const HEUTE = ['schwein', 'tofu', 'schwein', 'rind', 'schwein', 'tofu', 'schwein'];   // so beginnt das Dorf: die zehn Felder reichen dafür nicht

export function feld(s) {
  let menue, felder, x, gegen, gegenX, pinsel, modus, geste, offen, lager, gift, kaufOk, gesehen, eilig, vorKauf, lage, geschafft = 0;
  const T = () => s.T, W = () => s.welt, zahl = n => Z.zaehle(felder, n);
  const fluss = () => { W().flussZiel = Z.feldFluss(menue, felder, { ...lage, lager, gift }); };
  const name = m => { const n = Z.fleischTage(m); return n > 2 ? T().mitFleisch : n ? T().mitBeidem : T().mitTofu; };
  const setze = (i, t) => { if (felder[i] === t) return false; felder[i] = t; W().setze(i, t); return true; };

  /** k Fleischtage weniger, auf Wunsch nur eine Tierart; das Wertvollste zuerst: Rind */
  const wenigerFleisch = (k, art) => { const m = [...menue]; for (const g of ['rind', 'schwein']) for (let i = 0; i < 7 && k; i++) if (m[i] === g && (!art || art === g)) { m[i] = 'tofu'; k--; } return m; };
  const E = zufaelle(s, {
    menue: () => menue, felder: () => felder, gesehen: () => gesehen, get lage() { return lage; }, fluss, setze, wenigerFleisch, plus(o) { x = { ...x }; for (const k in o) x[k] += o[k]; },
    ohneFleisch(k, art) { menue = wenigerFleisch(k, art); W().hof(menue); verteile(false); }, kaufErlaubt() { kaufOk = Z.fehlend(menue, felder); },
    futterZuBohnen() { const soll = Z.felderFuer(Z.bedarf(menue).futter); while (zahl('futter') > soll) setze(felder.lastIndexOf('futter'), 'bohnen'); },
    aufgabe(t, text, knopf, liste, tu, dann) { aufgabe(t, text, knopf, liste, tu); fertig = () => { modus = null; dann(); }; }, weiter() { modus = null; s.spaeter(() => s.lauf(), 1); },
  });

  // ---------- Frühjahr: planen ----------
  function kachel(i, erste) {
    if (i < 0) return;
    if (modus === 'plan') {
      if (erste) geste = felder[i]; else if (felder[i] === 'wald' && geste !== 'wald') return;   // Wald fällt nur, wenn man dort ansetzt, nicht aus Versehen beim Streichen
      if (setze(i, pinsel)) { s.Klang.plopp(i); fluss(); stand(); } return;
    }
    if (modus !== 'tippen' || !offen.has(i)) return;
    offen.delete(i); s.Klang.plopp(geschafft++); tu(i); if (s.$('noch')) s.$('noch').textContent = T().noch(offen.size); if (!offen.size) fertig();
  }
  /** Bohnen und Futter so auf freie Felder legen, dass es zum Speiseplan passt; der Wald bleibt, außer man rodet ihn */
  function verteile(mitWald) {
    const b = Z.bedarf(menue), soll = { bohnen: Z.felderFuer(b.bohnen), futter: Z.felderFuer(b.futter) }, da = t => zahl(t);
    const frei = () => { let i = felder.indexOf('leer'); if (i < 0) for (const t of ['futter', 'bohnen']) if (da(t) > soll[t]) { i = felder.lastIndexOf(t); break; } if (i < 0 && mitWald) { i = felder.lastIndexOf('bluete'); if (i < 0) i = felder.indexOf('wald', 10); if (i < 0) i = felder.indexOf('wald'); } return i; };
    for (const t of ['bohnen', 'futter']) while (da(t) < soll[t]) { const i = frei(); if (i < 0) break; setze(i, t); }
    fluss();
  }
  function meldung() {
    const f = W().flussZiel, n = zahl('leer'), k = vorKauf, wald = zahl('wald'), nach = Z.satteNachbarn(menue, felder);
    if (f < 40) return T().lAlgen; if (wald <= 3) return T().lKahl; if (n) return T().lFrei(n); if (k >= 1) return T().lKauf(s.zahl(k)); if (f < 65) return T().lTrueb; if (wald > 10) return T().lWald; if (nach) return T().lNachbar(nach); return T().lRuhig;
  }
  const jetzt = () => Math.min(10, Math.floor(s.jahr + 1e-6) + 1);
  function stand() {
    if (!s.$('mStand')) return; const b = Z.bedarf(menue), z = (t, g) => { const soll = Z.felderFuer(b[g]), da = zahl(g); return soll || da ? `<span>${t}</span><b${da < soll ? ' class="rot"' : ''}>${da > soll ? T().zuviel(da, soll) : T().von(da, soll)}</b>` : ''; };
    if (jetzt() > 1) s.$('lage').textContent = meldung();
    s.$('mStand').innerHTML = z(T().fuerMenschen, 'bohnen') + z(T().fuerTiere, 'futter');
    menue.forEach((g, i) => { const k = s.$('tag' + i); k.className = g; k.innerHTML = BILD[g] + T().tage[i]; k.setAttribute('aria-label', `${T().tage[i]}: ${T()[g]}`); });
    for (const p of SAAT) s.$('p-' + p).setAttribute('aria-pressed', p === pinsel);
  }
  function planen() {
    modus = 'plan'; const j = jetzt();
    s.zeige(() => {
      s.karte(`<h2>${j === 1 ? T().plan1 : T().plan(j)}</h2><p class="plantext" id="lage">${j === 1 ? T().plan1Text : meldung()}</p>
      <div class="menue" role="group" aria-label="${T().menue}">${menue.map((_, i) => `<button id="tag${i}"></button>`).join('')}</div>
      <div class="stand" id="mStand"></div>
      <div class="saat" role="group" aria-label="${T().felder}">${SAAT.map(p => `<button id="p-${p}"><i class="${p}"></i>${T()[p]}</button>`).join('')}</div>
      <div class="zweier"><button class="neben" id="alle">${T().passend}</button><button class="haupt" id="start">${T().starten(j)}</button></div>${j > 2 ? `<button class="klein" id="spring">${T().spring}</button>` : ''}`);
      menue.forEach((_, i) => s.an('tag' + i, () => { menue[i] = FOLGE[(FOLGE.indexOf(menue[i]) + 1) % 3]; W().hof(menue); fluss(); stand(); }));
      for (const p of SAAT) s.an('p-' + p, () => { pinsel = p; stand(); });
      s.an('alle', () => { verteile(false); stand(); }); s.an('start', starte); if (j > 2) s.an('spring', () => { eilig = true; starte(); });
      stand();
    });
  }
  function starte() {
    const f = Z.fehlend(menue, felder);
    if (!eilig && f > .1 && f > kaufOk + .1) { mangel(f); return; }
    los();
  }
  function mangel(f) {
    modus = 'frage'; const b = Z.bedarf(menue), l = t => Math.max(0, Z.felderFuer(b[t]) - zahl(t)), n = l('bohnen') + l('futter');
    const uebrig = zahl('leer') + ['bohnen', 'futter'].reduce((a, t) => a + Math.max(0, zahl(t) - Z.felderFuer(b[t])), 0), gruen = zahl('wald') + zahl('bluete'), faellt = Math.min(zahl('wald'), Math.max(0, n - uebrig - zahl('bluete')));
    s.zeige(() => {
      const liste = [['roden', T().rodenText(faellt, n > uebrig + gruen)], ['kaufen', T().kaufenText], ['aendern', T().aendernText]].filter(([w]) => w !== 'roden' || uebrig + gruen);
      s.karte(`<h2>${T().fehlt}</h2><p>${l('futter') ? T().fehltFutter(n) : T().fehltBohnen(n)}</p><div class="wahl">${liste.map(([w, t]) => `<button id="w-${w}"><b>${T()[w]}</b><span>${t}</span></button>`).join('')}</div>`);
      for (const [w] of liste) s.an('w-' + w, () => { if (w === 'aendern') { planen(); return; } if (w === 'roden') verteile(true); kaufOk = Z.fehlend(menue, felder); los(); });
    });
  }
  function los() {
    modus = null; vorKauf = Z.fehlend(menue, felder); kaufOk = Math.min(kaufOk, vorKauf); W().wagenV = vorKauf > .1 ? 2.6 : 1; W().fruehling(); fluss(); s.leer(); s.werteAn(); s.lauf();
  }

  // ---------- Sommer: anpacken ----------
  let tu = () => {}, fertig = () => {};
  const weiter = () => { modus = null; s.leer(); s.spaeter(() => s.lauf(), .5); };
  function sommer(j) {
    const neu = ['schwein', 'rind'].find(g => menue.includes(g) && !gesehen.has(g));
    if (neu) { holen(neu, () => sommer(j)); return; }
    const acker = felder.map((t, i) => [t, i]).filter(([t]) => t === 'bohnen' || t === 'futter').map(([, i]) => i), jung = felder.map((_, i) => i).filter(i => felder[i] === 'wald' && W().kacheln[i].alt < 6);
    const was = ['', 'unkraut', 'zufall', 'frage', 'zufall', 'ernte', 'zufall', 'zufall', 'zufall'][j];
    if (was === 'unkraut' && acker.length) return unkraut(acker.filter((_, i) => i % Math.ceil(acker.length / 6) === 0));
    if (was === 'zufall' && E.spiele()) { modus = null; return; }
    if ((was === 'ernte' || was === 'zufall') && acker.length) return aufgabe('ernte', zahl('futter') ? 'ernteTextTier' : 'ernteText', 'alleErnten', acker, i => W().ernte(i));
    if (was === 'frage' && Z.fleischTage(menue) > 1 && !lager) return guelle();
    if (was && jung.length) return aufgabe('giessen', 'giessenText', 'alleGiessen', jung, i => { W().giesse(i); s.Klang.wasser(); });
    s.lauf();
  }
  function aufgabe(titel, text, knopf, liste, f, amKnopf) {
    modus = 'tippen'; geschafft = 0; offen = new Set(liste); tu = f; fertig = weiter;
    s.zeige(() => { s.karte(`<h2>${T()[titel]} <span class="leise" id="noch">${T().noch(offen.size)}</span></h2><p>${T()[text]}</p><button class="neben" id="alle">${T()[knopf]}</button>`);
      s.an('alle', () => { if (amKnopf) amKnopf(); for (const i of [...offen]) kachel(i); }); });
  }
  function unkraut(liste) {
    liste.forEach(i => W().unkraut(i, true)); let sprueht = false;
    aufgabe('unkraut', 'unkrautText', 'spritzen', liste, i => W().unkraut(i, false), () => { sprueht = true; });
    fertig = () => { gift = sprueht ? 1 : gift * .4; fluss(); weiter(); };
  }
  function guelle() {
    modus = null;
    s.wahl('guelle', 'guelleText', ['alles', 'lager', 'weg'], n => {
      lage.chronik.push([Math.floor(s.jahr) + 1, 'guelle', n]);
      if (n === 'lager') { lager = true; W().guellelager(); }
      if (n === 'weg') { menue = wenigerFleisch(2); W().hof(menue); verteile(false); }
      fluss(); s.lauf();
    });
  }
  function holen(art, dann) {
    gesehen.add(art); modus = null; const A = art === 'rind' ? 'Rind' : 'Schwein';
    s.zeige(() => { s.karte(`<h2>${T()['hol' + A]}</h2><p>${T()['hol' + A + 'Text']}</p><button class="haupt" id="abholen">${T().weiter}</button>`);
      s.an('abholen', () => { s.leer(); s.nah(1); W().holen(art, () => { s.nah(0); s.spaeter(dann, 1); }, () => s.zeige(() => { s.karte(`<h2>${T().still}</h2><p>${T()['still' + A + 'Text']}</p><button class="haupt" id="still">${T().weiter}</button>`); s.an('still', () => { s.leer(); W().weiter(); }); })); }); });
  }

  const ereignisse = Array.from({ length: 9 }, (_, j) => [{ bei: j + .5, wenn: () => !eilig, los: () => sommer(j) }, { bei: j + 1, wenn: () => { gift *= .7; lage.durst = 0; lage.schlamm *= .4; return !eilig; }, los: () => { W().fruehling(); planen(); } }]).flat();
  return {
    id: 'feld', ereignisse, get tempo() { return eilig ? 3 : 1; },
    neu(vorschau) {
      menue = [...HEUTE]; felder = Array.from({ length: Z.KACHELN }, (_, i) => i < 10 ? 'leer' : 'wald'); x = Z.feldStart(); gegen = gegenX = null; pinsel = 'bohnen'; modus = null; geste = null; offen = new Set(); lager = eilig = false; gift = kaufOk = vorKauf = 0; gesehen = new Set(new URLSearchParams(location.search).has('gesehen') ? ['schwein', 'rind'] : []); lage = { ufer: false, durst: 0, schlamm: 0, geteilt: 0, geholfen: false, chronik: [] }; E.neu();
      const w = new FeldWelt(); if (vorschau) for (let i = 0; i < 10; i++) w.setze(i, ['bohnen', 'futter', 'bohnen', 'futter', 'bluete'][i % 5]); return w;
    },
    los() { W().hof(menue); W().flussZiel = W().fluss = 80; planen(); },
    kachel, get streicht() { return modus === 'plan' || modus === 'tippen'; }, ziele: () => W().kacheln.map(k => k.ziel),
    schritt(dj) { x = Z.feldJahr(x, menue, felder, dj); W().altern(dj); },
    werte: () => [[T().getoetet, s.zahl(Math.floor(x.schwein + x.rind + 1e-6))], [T().fluss, s.flussWort(W().fluss)], [T().co2, `${s.zahl(x.co2)} t`]],
    gegenwelt() {
      gegen = Z.gegenFeld(menue, lager, lage.ufer); gegenX = Z.feldJahr(Z.feldStart(), gegen.menue, gegen.felder, 10); const w = new FeldWelt();
      gegen.felder.forEach((t, i) => w.setze(i, t)); w.altern(10); w.hof(gegen.menue); if (gegen.lager && Z.fleischTage(gegen.menue)) w.guellelager(); if (gegen.ufer) w.uferstreifen(); if (Z.fleischTage(gegen.menue)) w.holen('schwein'); w.wagenV = 1; w.flussZiel = Z.feldFluss(gegen.menue, gegen.felder, gegen); return w;
    },
    namen: () => [name(menue), name(gegen.menue)],
    zeilen: () => [[x, felder, W().flussZiel], [gegenX, gegen.felder, Z.feldFluss(gegen.menue, gegen.felder, gegen)]].map(([a, f, fl]) => [[T().zFlaeche, `${s.zahl(a.ha / 10)} ${T().ha}`], [T().zCo2, `${s.zahl(a.co2)} ${T().t}`], [T().zTiere, s.zahl(Math.floor(a.schwein + a.rind + 1e-6))], [T().zNatur, `${Z.zaehle(f, 'wald') + Z.zaehle(f, 'bluete')} ${T().ha}`], [T().zFluss, s.flussWort(fl)]]),
    saetze() {
      const um = Math.round(Math.abs(x.co2 - gegenX.co2) * 1000 / Z.AUTO_KG_KM / Z.ERDUMFANG), r = Math.floor(x.rind + 1e-6), g = Math.floor(x.schwein + x.rind + 1e-6) - r, mitRind = x.rind > 0 || gegen.menue.includes('rind');
      return `<p>${g + r ? T().tiereSatz(g ? s.zahl(g) : '', r ? s.zahl(r) : '') : T().keinTier}</p>${mitRind ? `<p>${T().rindSatz}</p>` : ''}<p>${T().schlacht}</p>${lage.geteilt ? `<p>${T().geteilt(s.zahl(lage.geteilt))}</p>` : ''}${um > 1 ? `<p>${T().auto(um)}</p>` : ''}<p class="leise">${[T().fair, x.kauf >= 5 && T().gekauft(s.zahl(x.kauf / 10)), Z.fleischTage(gegen.menue) ? T().gerodet : T().frei].filter(Boolean).join(' ')}</p>${lage.chronik.length ? `<h3>${T().chronik}</h3><ul class="chronik">${lage.chronik.map(([j, n, w]) => `<li><b>${T().jahrKurz(j)}: ${T()[n]}</b><span>${T()[w]}</span></li>`).join('')}</ul>` : ''}`;
    },
    du(n) { const e = Z.woche(n); return T().duErgebnis(s.zahl(e.co2), s.zahl(Math.round(e.co2 / Z.AUTO_KG_KM / 10) * 10), s.zahl(e.m2)); },
    get stand() { return { menue: [...menue], plan: [...felder], x, gegen, gx: gegenX, modus, offen: [...offen], gift, lager, lage, flussZiel: W().flussZiel }; },
  };
}
