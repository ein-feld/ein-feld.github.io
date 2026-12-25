// Kapitel 4: Was passiert mit den Brüdern der Legehennen?
import * as Z from './zahlen.js';
import { HuhnWelt } from './huhn.js';

export function ei(s) {
  let weg, gegen, x, gx, offen, bruetet;
  const T = () => s.T, name = g => Z.mitEiern(g) ? T().mitEi : T().ohneEi, rund = n => s.zahl(Math.round(n / 10) * 10);
  function schluepfe(i) {
    if (!bruetet || offen.has(i)) return; offen.add(i); s.welt.schluepfe(i); s.Klang.knack(); s.Klang.piep();
    if (offen.size === 12) { bruetet = false; s.spaeter(brueder, 1.6); }
  }
  function brueten() {
    bruetet = true; s.nah(1);
    s.zeige(() => { s.karte(`<h2>${T().brut}</h2><p>${T().brutText}</p><button class="neben" id="alle">${T().alleEier}</button>`); s.an('alle', () => { for (let i = 0; i < 12; i++) setTimeout(() => schluepfe(i), i * 130); }); });
  }
  function brueder() {
    s.wahl('brueder', 'bruederText', ['toeten', 'imei', 'bruder', 'keine'], n => {
      weg.a = n; if (n === 'toeten') s.welt.bandfahrt('gelb', still); else if (n === 'imei') s.welt.bandfahrt('ei', los); else los();
    }, { zwei: true });
  }
  function still() { s.zeige(() => { s.karte(`<h2>${T().still}</h2><p>${T().stillText}</p><button class="haupt" id="still">${T().weiter}</button>`); s.an('still', () => { s.leer(); los(); }); }); }
  function los() { s.welt.kuehl = 0; s.nah(0); s.welt.zeigeWeg(weg); x = Z.eiStart(weg); s.werteAn(); s.lauf(); }
  function alteHennen() {
    s.wahl('alt', 'altText', ['neue', 'laenger', 'keine'], n => {
      weg.b = n; const weiter = () => { x = Z.eiWechsel(x, weg); s.nah(0); s.welt.zeigeWeg(weg); s.lauf(); };
      if (n === 'neue') { s.nah(1); s.welt.hennenHolen(weiter); } else weiter();
    });
  }
  return {
    id: 'ei', teilung: .77,
    neu(vorschau) { weg = { a: null, b: null, c: null }; gegen = null; x = Z.eiStart({}); offen = new Set(); bruetet = false; const w = new HuhnWelt(); w.zielHennen = 0; if (vorschau) { w.zeigeWeg({ a: 'bruder' }); } return w; },
    los: brueten, kachel: schluepfe, get streicht() { return bruetet; }, ziele: () => s.welt.eier.map(e => e.ziel),
    ereignisse: [{ bei: Z.EI_ZEITEN[0], wenn: () => weg.a !== 'keine', los: alteHennen },
      { bei: Z.EI_ZEITEN[1], wenn: () => !Z.mitEiern(weg), los: () => s.wahl('kuchen', 'kuchenText', ['apfelmus', 'leinsamen'], n => { weg.c = n; s.lauf(); }) },
      { bei: Z.EI_ZEITEN[1], wenn: () => weg.a === 'toeten' && Z.mitEiern(weg), los: () => s.wahl('verbot', 'verbotText', ['ausland', 'imeiNeu'], n => { weg.c = n === 'ausland' ? n : 'imei'; s.welt.zeigeWeg(weg); s.lauf(); }) }],
    schritt(dj) { x = Z.eiJahr(x, weg, dj); },
    werte: () => [[T().hennen, s.zahl(weg.a === 'keine' ? 6 : Z.HENNEN)], [T().getoetet, s.zahl(Math.floor(x.brueder + x.hennen + 1e-6)), x.brueder + x.hennen > 0], [T().co2Kurz, `${s.zahl(x.co2)} t`]],
    gegenwelt() { gegen = Z.gegenEi(weg); gx = Z.eiVerlauf(gegen); const w = new HuhnWelt(); w.zeigeWeg(gegen); return w; },
    namen: () => [name(weg), name(gegen)],
    zeilen: () => [[weg, x], [gegen, gx]].map(([g, y]) => [[T().zFruehstueck, Z.mitEiern(g) ? T().eier : T().tofuKurz], [T().zBrueder, rund(y.brueder), y.brueder > 0], [T().zHennen, rund(y.hennen), y.hennen > 0], [T().zCo2, `${s.zahl(y.co2)} ${T().t}`]]),
    saetze: () => `<p>${T().paar}</p><p>${T().gesetz}</p><p class="leise">${[weg.a === 'bruder' && T().hBruder, x.embryonen > 0 && T().hEmbryo(rund(x.embryonen)), weg.c === 'ausland' && T().hAusland, weg.b === 'laenger' && T().hLaenger, weg.a !== 'keine' && weg.b === 'keine' && T().hSpaet, weg.a === 'keine' && T().hKeine, weg.a === 'keine' && T().hGegen].filter(Boolean).join(' ')}</p>`,
    du(n) { const e = Z.fruehstueck(n); return T().duErgebnis(s.zahl(e.eier), s.zahl(Math.round(e.monate)), s.zahl(e.co2)); },
    get stand() { return { weg: { ...weg }, gegen, x, gx }; },
  };
}
