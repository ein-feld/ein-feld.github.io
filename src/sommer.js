// Kapitel 3: Parkplatz oder Park?
import * as Z from './zahlen.js';
import { Welt } from './welt.js';

export function sommer(s) {
  let weg, gegen, pinsel, malt, jahr;
  const T = () => s.T, grad = (n, k = 1) => `${s.zahl(n, k)} °C`;
  const name = g => { const n = Z.autos(g); return n ? T().mit(n) : T().ohne; };
  function male(i) {
    if (!malt || weg.art[i] === pinsel) return;
    weg.art[i] = pinsel; s.welt.platzArt(i, pinsel); s.Klang.plopp(pinsel === 'park' ? 5 + i % 5 : i % 5); stand();
  }
  function stand() {
    if (!s.$('bauen')) return; const voll = weg.art.every(Boolean);
    s.$('autos').textContent = T().autosWert(Z.autos(weg)); s.$('bauen').textContent = voll ? T().bauen : T().fuellen;
    for (const a of ['asphalt', 'park']) s.$('p-' + a).setAttribute('aria-pressed', pinsel === a);
  }
  function malen() {
    malt = true;
    s.zeige(() => {
      s.karte(`<h2>${T().platz}</h2><p>${T().platzText}</p><div class="wahl zwei pinsel">${['asphalt', 'park'].map(a => `<button id="p-${a}"><i class="${a}"></i><b>${T()[a]}</b><span>${T()[a + 'Text']}</span></button>`).join('')}</div><p id="autos" class="leise"></p><button class="haupt" id="bauen"></button>`);
      for (const a of ['asphalt', 'park']) s.an('p-' + a, () => { pinsel = a; stand(); });
      s.an('bauen', () => {
        if (!weg.art.every(Boolean)) { weg.art.forEach((a, i) => { if (!a) male(i); }); return; }
        malt = false; s.leer(); s.welt.wagenV = 1; s.werteAn(); s.lauf();
      }); stand();
    });
  }
  /** Zustand eines Weges in einer Welt zeigen; darf mehrmals gerufen werden */
  function bau(w, g) {
    g.art.forEach((a, i) => w.platzArt(i, a));
    if (g.e1 === 'klima') w.klimageraete(); if (g.e1 === 'bus') w.busV = 1.5;
    if (g.e2 === 'mulde') w.mulden(); if (g.e2 === 'kanal') w.kanal();
  }
  function hitze() {
    s.waerme(1); s.Klang.hitze(); const voll = weg.art.filter(a => a === 'asphalt').length >= 6;
    s.spaeter(() => s.wahl(voll ? 'hitze' : 'hitzeP', voll ? 'hitzeText' : 'hitzePText', voll ? ['baeume', 'klima', 'haelfte'] : ['bus', 'mehr'], n => {
      weg.e1 = n; s.waerme(0);
      if (n === 'baeume') weg.art = weg.art.map(a => a === 'asphalt' ? 'schatten' : a);
      if (n === 'haelfte') { let k = 6; for (let i = 11; i >= 0; i--) if (weg.art[i] === 'asphalt' && k-- > 0) weg.art[i] = 'park'; }
      if (n === 'mehr') { let k = 3; weg.art = weg.art.map(a => a === 'park' && k-- > 0 ? 'asphalt' : a); }
      bau(s.welt, weg); s.lauf();
    }, { wert: Math.round(Z.bodenMittel(weg, jahr)) }), 2.2);
  }
  function regen() {
    s.welt.regnet = 1; s.Klang.regen();
    s.spaeter(() => s.wahl('guss', 'gussText', ['kanal', 'mulde'], n => { weg.e2 = n; s.welt.regnet = 0; bau(s.welt, weg); s.lauf(); }, { wert: s.zahl(Z.abfluss(weg) * 1000) }), 2);
  }
  return {
    id: 'sommer', teilung: .77,   // der Regler startet mitten auf dem Platz
    neu(vorschau) {
      weg = { art: Array(Z.PLAETZE_SOMMER).fill(null), e1: null, e2: null }; gegen = null; pinsel = 'asphalt'; malt = false; jahr = 0; const w = new Welt({ frucht: 'korn', platz: true });
      if (vorschau) for (let i = 0; i < 12; i++) w.platzArt(i, i % 2 ? 'park' : 'asphalt'); return w;
    },
    los: malen,
    kachel: male, get streicht() { return malt; }, ziele: () => s.welt.plaetze.map(p => p.ziel),
    ereignisse: [{ bei: Z.SOMMER_ZEITEN[0], los: hitze }, { bei: Z.SOMMER_ZEITEN[1], los: regen }],
    schritt(dj) { jahr = Math.min(10, jahr + dj); s.welt.alter = jahr; },
    werte: () => [[T().parken, s.zahl(Z.autos(weg))], [T().nachts, grad(Z.nacht(weg, jahr)), Z.nacht(weg, jahr) >= Z.TROPEN], [T().boden, grad(Z.bodenMittel(weg, jahr), 0)]],
    gegenwelt() { gegen = Z.gegenSommer(weg); const w = new Welt({ frucht: 'korn', platz: true }); w.alter = 10; bau(w, gegen); return w; },
    namen: () => [name(weg), name(gegen)],
    zeilen: () => [weg, gegen].map(g => [[T().zParken, s.zahl(Z.autos(g))], [T().zBoden, grad(Z.bodenMittel(g, 10), 0)], [T().zNacht, grad(Z.nacht(g, 10)), Z.nacht(g, 10) >= Z.TROPEN], [T().zRegen, `${s.zahl(Z.abfluss(g), 0)} m³`]]),
    vorTabelle: () => `<button class="kamera" id="kamera" aria-pressed="${s.waermeAn()}"><span>${T().kamera}</span><i aria-hidden="true"></i></button><div class="skala"><span>${T().kuehl}</span><i></i><span>${T().heiss}</span></div>`,
    nachKarte() { s.an('kamera', () => { const n = !s.waermeAn(); s.waerme(n ? 1 : 0); s.$('kamera').setAttribute('aria-pressed', n); }); },
    amEnde() { s.waerme(1); },
    saetze: () => `<p>${T().sicht}</p><p>${T().echt}</p><p class="leise">${[weg.e1 === 'klima' && T().hKlima, gegen.e1 === 'klima' && T().hKlimaG, weg.e1 === 'baeume' && T().hBaeume, gegen.e1 === 'bus' && T().hBus, weg.e2 === 'mulde' ? T().hMulde : T().hKanal].filter(Boolean).join(' ')}</p>`,
    du(n) { const e = Z.burger(n); return T().duErgebnis(s.zahl(e.co2), s.zahl(Math.round(e.co2 / Z.AUTO_KG_KM / 10) * 10), s.zahl(e.m2)); },
    get stand() { return { weg: { ...weg, art: [...weg.art] }, gegen, nacht: Z.nacht(weg, jahr), autos: Z.autos(weg) }; },
  };
}
