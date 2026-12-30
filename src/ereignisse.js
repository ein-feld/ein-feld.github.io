// Ereignisse in „Ein Feld“: Jedes Spiel mischt sie neu, jede Wahl hat eine sichtbare Folge
import * as Z from './zahlen.js';

/** f: Zugriff auf das laufende Spiel aus feld.js; f.lage hält fest, was die Entscheidungen hinterlassen */
export function ereignisse(s, f) {
  const W = () => s.welt, hat = g => f.menue().includes(g), fleisch = () => Z.fleischTage(f.menue()), acker = () => f.felder().flatMap((t, i) => t === 'bohnen' || t === 'futter' ? [i] : []);
  const frei = () => ['leer', 'bluete', 'wald'].flatMap(t => f.felder().flatMap((x, i) => x === t ? [i] : [])).slice(0, 3);
  const L = {
    // Ein trockener Sommer: Nur die Hälfte wächst. Wer viele Felder braucht, verliert viel.
    duerre: {
      geht: () => acker().length, beginn() { W().trocken(true); s.Klang.hitze(); }, warte: 2,
      wert: () => ({ n: acker().length, halb: Math.round(acker().length / 2) }), wahl: () => ['dGiessen', f.lage.geholfen ? 'dHilfe' : 'dKaufen', fleisch() && 'dWeniger'],
      tu(id, w, fertig) {
        if (id === 'dGiessen') { f.lage.durst = Math.min(30, 2 * w.n); f.aufgabe('dGiessen', 'dGiessenTipp', 'alleGiessen', acker(), i => { W().traenke(i); s.Klang.wasser(); }, () => { f.fluss(); fertig(); }); return; }
        if (id === 'dKaufen') f.plus({ kauf: w.halb }); if (id === 'dWeniger') f.ohneFleisch(2); fertig();
      }, ende() { W().trocken(false); },
    },
    nachbar: {
      geht: () => true, nah: true, beginn() { W().szene('nachbar'); }, warte: 1.6,
      wert: () => { const m = f.menue(), n = f.wenigerFleisch(2); return { uebrig: Z.satteNachbarn(m, f.felder()), land: Z.landFuer(m, n), neu: Z.sattVon(frei().length) }; },
      wahl() { const u = Z.satteNachbarn(f.menue(), f.felder()); return [u && 'nTeilen', fleisch() && 'nVerzicht', !u && frei().length === 3 && 'nAnbauen', 'nNein']; },
      tu(id, w, fertig) {
        const n = { nTeilen: w.uebrig, nVerzicht: w.land, nAnbauen: w.neu }[id] ?? 0; f.lage.geteilt += n; f.lage.geholfen ||= n > 0;
        if (id === 'nAnbauen') for (const i of frei()) f.setze(i, 'bohnen'); if (id === 'nVerzicht') { f.ohneFleisch(2); f.futterZuBohnen(); }
        if (n) { W().szene('dank'); s.Klang.glocke(); } fertig();
      },
    },
    // Afrikanische Schweinepest: Der ganze Bestand muss getötet werden, egal was man danach entscheidet
    seuche: {
      geht: () => hat('schwein'), nah: true, beginn() { const n = Z.herde(f.menue()); W().szene('seuche'); W().klang('quiek', .8); s.spaeter(() => W().klang('quiek', .5, true), .8); s.spaeter(() => { W().krank = true; W().hof(f.menue()); }, 1.4); f.plus({ schwein: n }); }, warte: 2.8,
      wert: () => ({ n: Z.herde(f.menue()) }), wahl: () => ['sNeu', 'sLeer'],
      tu(id, w, fertig) { W().krank = false; if (id === 'sLeer') f.ohneFleisch(7, 'schwein'); else W().hof(f.menue()); fertig(); },
    },
    regen: {
      geht: () => !f.lage.ufer, beginn() { W().giesst(true); s.Klang.regen(5); }, warte: 2,
      wert: () => ({ wald: f.felder().filter(t => t === 'wald').length }), wahl: () => ['rUfer', 'rWarten'],
      tu(id, w, fertig) { if (id === 'rUfer') { f.lage.ufer = true; W().uferstreifen(); } else f.lage.schlamm = w.wald >= 8 ? 8 : 18; W().giesst(false); f.fluss(); fertig(); },
    },
    fest: {
      geht: () => true, nah: true, beginn() { W().szene('fest'); s.Klang.ende(); }, warte: 1.6, wert: () => ({}), wahl: () => ['feSchwein', 'feRind', 'feTofu'],
      tu(id, w, fertig) { const g = { feSchwein: 'schwein', feRind: 'rind' }[id]; W().szene('fest', g ?? 'tofu'); if (g) { f.plus({ [g]: 1 }); W().klang(g === 'rind' ? 'muh' : 'quiek', .7); } else s.Klang.glocke(); fertig(); },
    },
    kind: {
      geht: () => fleisch() && f.gesehen().size, nah: true, beginn() { W().szene('kind', hat('schwein') ? 'schwein' : 'rind'); }, warte: 1.6, wert: () => ({ art: hat('schwein') ? 'schwein' : 'rind' }), wahl: () => ['kWahr', 'kLuege', 'kStall'],
      tu(id, w, fertig) { if (id === 'kWahr') f.ohneFleisch(1); if (id === 'kStall') W().klang(w.art === 'rind' ? 'muh' : 'grunz', .5); if (id === 'kLuege') s.Klang.tor(); fertig(); },
    },
    angebot: {
      geht: () => f.felder().filter(t => t === 'futter').length >= 3, nah: true, beginn() { W().szene('angebot'); s.Klang.tor(); }, warte: 1.6, wert: () => ({}), wahl: () => ['aNehmen', 'aSelbst', 'aNein'],
      tu(id, w, fertig) { if (id === 'aNehmen') { let k = 3; f.felder().forEach((t, i) => { if (t === 'futter' && k-- > 0) f.setze(i, 'leer'); }); f.kaufErlaubt(); W().wagenV = 2.6; } if (id === 'aSelbst') { f.ohneFleisch(2); } fertig(); },
    },
  };
  const fest = new URLSearchParams(location.search).get('ereignisse')?.split(',');   // für Tests: feste Reihenfolge
  let topf = [];
  return {
    neu() { topf = fest ? [...fest] : Object.keys(L); if (!fest) for (let i = topf.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [topf[i], topf[j]] = [topf[j], topf[i]]; } },
    /** spielt das nächste passende Ereignis; false, wenn keines passt */
    spiele() {
      const i = topf.findIndex(n => L[n]?.geht()); if (i < 0) return false;
      const n = topf.splice(i, 1)[0], e = L[n], wert = e.wert(), w = W(), wagen = w.wagenV; if (e.nah) { w.wagenV = 0; s.nah(1); } e.beginn();
      const schluss = () => { s.leer(); e.ende?.(); if (e.nah) { if (!w.wagenV) w.wagenV = wagen; s.nah(0); w.szeneWeg(); } f.weiter(); };
      s.spaeter(() => s.wahl(n, n + 'Text', e.wahl().filter(Boolean), id => {
        f.lage.chronik.push([Math.floor(s.jahr) + 1, n, id]);
        e.tu(id, wert, () => { f.fluss(); s.leer(); s.spaeter(() => s.zeige(() => { const t = s.T[id + 'Folge']; s.karte(`<h2>${s.T[id]}</h2><p>${typeof t === 'function' ? t(wert) : t}</p><button class="haupt" id="folge">${s.T.weiter}</button>`); s.an('folge', schluss); }), 1.2); });
      }, { wert }), e.warte);
      return true;
    },
  };
}
