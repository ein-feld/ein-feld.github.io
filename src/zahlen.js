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
