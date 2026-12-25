// Weltweite Durchschnittswerte aus Poore & Nemecek (2018), über Our World in Data.
// Je 100 g Eiweiß: Fläche in m², Treibhausgase in kg CO2-Äquivalent.
// Nährstoffe: g PO4-Äquivalent je kg Lebensmittel, umgerechnet auf 100 g Eiweiß.
export const TOFU = { m2: 2.2, co2: 1.975, eutro: 6.16 * 1.975 / 3.16, kgJeEiweiss: 1.975 / 3.16 };
export const SCHWEIN = { m2: 10.729, co2: 7.608, eutro: 76.38 * 7.608 / 12.31, kgJeEiweiss: 7.608 / 12.31 };

export const MENSCHEN = 100, EIWEISS_TAG = 50, JAHRE = 10, FELDER = 10;
export const SCHLACHTGEWICHT = 95.8;   // Destatis 2025: 4,3 Mio. t aus 44,9 Mio. Schweinen
export const AUTO_KG_KM = .164 * 1.4;  // Umweltbundesamt 2024: 164 g je Person und km, 1,4 Personen
export const ERDUMFANG = 40075;

const portionen = MENSCHEN * EIWEISS_TAG * 365 / 100;  // 100-g-Portionen Eiweiß im Jahr

/** Hektar für das ganze Dorf, wenn der Anteil p des Eiweißes vom Schwein kommt */
export const hektar = p => portionen * (p * SCHWEIN.m2 + (1 - p) * TOFU.m2) / 1e4;
/** Tonnen CO2 im Jahr */
export const co2Jahr = p => portionen * (p * SCHWEIN.co2 + (1 - p) * TOFU.co2) / 1000;
export const schweineJahr = p => portionen * p * SCHWEIN.kgJeEiweiss / SCHLACHTGEWICHT;
/** Menschen, die zehn Hektar satt machen */
export const satt = p => Math.round(FELDER / hektar(p) * MENSCHEN);

export const anteil = weg => weg.art === 'tofu' ? 0 : weg.e1 === 'weniger' ? 2 / 7 : 1;

/** Wasserqualität nach zehn Jahren, 0 bis 100: ein Spielwert, keine Messung */
export function fluss(weg) {
  if (weg.art === 'tofu') return weg.e2 === 'hacken' ? 92 : 70;
  const p = anteil(weg);
  return Math.round(88 - p * (weg.e2 === 'lager' ? 42 : 68));
}
export const START_FLUSS = 80;

export function bilanz(weg) {
  const p = anteil(weg);
  return { ha: hektar(p), co2: co2Jahr(p) * JAHRE, schweine: schweineJahr(p) * JAHRE, fluss: fluss(weg) };
}

/** Der andere Weg, mit gleich viel Rücksicht auf den Fluss. Im Tofu-Dorf werden die freien Felder immer Wald;
 *  das steht so auch auf der Endkarte. */
export function gegenweg(weg) {
  if (weg.art === 'tofu') return { art: 'schwein', e1: weg.e1 === 'verkaufen' ? 'roden' : 'import', e2: weg.e2 === 'hacken' ? 'lager' : 'alles' };
  return { art: 'tofu', e1: 'wald', e2: weg.e2 === 'lager' ? 'hacken' : 'spritzen' };
}

/** Ersparnis im Jahr, wenn n Mahlzeiten je Woche (25 g Eiweiß) Tofu statt Schwein sind */
export function woche(n) {
  const x = n * 52 * .25;
  return { co2: x * (SCHWEIN.co2 - TOFU.co2), m2: x * (SCHWEIN.m2 - TOFU.m2) };
}

// ---------- Ein Fluss ----------
// Düngeverordnung, Anlage 1 und 2: Mastplatz 28–118 kg, 850 g Tageszunahme, Universalfutter: 12,2 kg N und 244 kg Zuwachs im Jahr; 20 % Stall- und Lagerverlust
export const N_JE_PLATZ = 12.2 * .8, MAST_JE_PLATZ = 244 / 90, ERLAUBT = 170, GRENZE = 50;
export const PLAETZE = Math.floor(ERLAUBT * FELDER / N_JE_PLATZ / 10) * 10;             // 170 Schweine auf zehn Hektar
export const fleischFuer = n => Math.round(n * MAST_JE_PLATZ / schweineJahr(1) * MENSCHEN / 10) * 10;
export const flaecheFuer = n => fleischFuer(n) / MENSCHEN * hektar(1);
export const auslastung = n => n * N_JE_PLATZ / (ERLAUBT * FELDER);
export const WASSER = { schwein: 1109.9, tofu: 92.9 };                                  // Liter Süßwasser je 100 g Eiweiß
export const wasserWoche = n => n * 52 * .25 * (WASSER.schwein - WASSER.tofu);

/** kg Stickstoff je Hektar, die wirklich auf den Feldern landen */
export function aufFeld(w) {
  const eigen = w.n * N_JE_PLATZ / FELDER;
  return w.e1 === 'trotzdem' ? eigen : w.e1 === 'annehmen' ? ERLAUBT : Math.min(eigen, ERLAUBT);
}
// Ab hier Spielrechnung: Richtung und Grenzwert stimmen, die genauen Werte hängen in echt von Boden, Regen und Pflanzen ab.
export const NITRAT_START = 12;
const nitratZiel = w => { const x = aufFeld(w); return NITRAT_START + .12 * Math.min(x, ERLAUBT) + .45 * Math.max(0, x - ERLAUBT); };
/** Nitrat im Brunnen (mg/l) nach dj weiteren Jahren: der Boden reagiert langsam */
export const nitrat = (jetzt, w, dj) => { const z = nitratZiel(w); return z + (jetzt - z) * Math.exp(-.45 * dj); };
export const flussGuete = w => Math.round(92 - Math.min(78, 6 + .13 * aufFeld(w)) * (w.e2 === 'streifen' ? .5 : 1));
export const FLUSS_ZEITEN = [2, 4.5, 7.5];
/** zehn Jahre am Stück, für das zweite Dorf */
export function simuliere(w) {
  let x = NITRAT_START; x = nitrat(x, { ...w, e1: null }, 2); return nitrat(x, w, 8);
}
export function gegenFluss(w) {
  return w.n > 0 ? { n: 0, e1: 'ablehnen', e2: w.e2 } : { n: 400, e1: w.e1 === 'ablehnen' ? 'weg' : 'trotzdem', e2: w.e2 };
}
