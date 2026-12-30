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

// ---------- Ein Sommer ----------
// Echt sind die Abstände: Baumschatten macht Asphalt 14 bis 23 Grad kühler (Napoli u. a. 2016), Gras bleibt bis zu 24 Grad kühler als Beton (Armson u. a. 2012).
// Berlin: im Sommer im Mittel 3 bis 4 Grad Unterschied zum Umland, höchstens gut 11 (Umweltbundesamt). Die Werte für das Dorf sind Spielrechnungen.
export const PLAETZE_SOMMER = 12, AUTOS = { asphalt: 4, schatten: 3, park: 0 }, UMLAND = 18.5, TROPEN = 20;
export const SOMMER_ZEITEN = [2.5, 6];
const zaehl = (w, a) => w.art.filter(x => x === a).length;
export const autos = w => w.art.reduce((n, a) => n + (AUTOS[a] ?? 0), 0);
/** wie groß die Bäume nach so vielen Jahren sind, 0 bis 1 */
export const reife = jahr => .35 + .65 * Math.min(1, jahr / 10);
/** Boden an einem heißen Mittag, je Fläche und im Mittel über den Platz */
export const boden = (a, jahr) => a === 'asphalt' ? 55 : a === 'schatten' ? 55 - 18 * reife(jahr) : 37 - 6 * reife(jahr);
export const bodenMittel = (w, jahr) => w.art.reduce((n, a) => n + boden(a ?? 'park', jahr), 0) / PLAETZE_SOMMER;
/** Luft an den Häusern in einer Hitzenacht */
export const nacht = (w, jahr) => UMLAND + .4 + (3.1 * zaehl(w, 'asphalt') + (3.1 - 2.2 * reife(jahr)) * zaehl(w, 'schatten') - .4 * reife(jahr) * zaehl(w, 'park')) / PLAETZE_SOMMER + (w.e1 === 'klima' ? .4 : 0);
/** Kubikmeter Regenwasser im Kanal: 12 Flächen zu 100 m², 40 l je m² in einer Stunde; 90 % laufen von Asphalt ab, 10 % von der Wiese */
export const abfluss = w => (zaehl(w, 'asphalt') * .9 + zaehl(w, 'schatten') * .8 + zaehl(w, 'park') * .1) * 100 * 40 / 1000 * (w.e2 === 'mulde' ? .5 : 1);
export function gegenSommer(w) {
  const grau = w.art.filter(a => a !== 'park').length >= 6;
  return { art: Array.from({ length: PLAETZE_SOMMER }, (_, i) => grau ? (i < 3 ? 'schatten' : 'park') : 'asphalt'), e1: grau ? 'bus' : 'klima', e2: w.e2 };
}
// Rind aus Milchviehherden gegen Hülsenfrüchte, je 100 g Eiweiß
export const RIND = { co2: 16.869, m2: 21.905 }, BOHNEN = { co2: .836, m2: 7.272 };
export function burger(n) { const x = n * 52 * .25; return { co2: x * (RIND.co2 - BOHNEN.co2), m2: x * (RIND.m2 - BOHNEN.m2) }; }

// ---------- Ein Ei ----------
// BLE 2025: 252 Eier je Mensch, 299 Eier je Henne im Jahr. Mit jeder Henne schlüpft im Schnitt ein Bruder.
// Früher übliches Schlachtalter 72 Wochen (52 Legewochen), verlängert bis 100 Wochen (80 Legewochen).
export const EIER_KOPF = 252, EIER_HENNE = 299, HENNEN = Math.round(MENSCHEN * EIER_KOPF / EIER_HENNE), EI_ZEITEN = [1.4, 5], EI_EIWEISS = 7;
export const EI = { co2: 4.209 };                             // je 100 g Eiweiß
export const mitEiern = w => w.a !== 'keine' && w.b !== 'keine';
const eiCo2 = w => MENSCHEN * EIER_KOPF * EI_EIWEISS / 100 * (mitEiern(w) ? EI.co2 : TOFU.co2) / 1000;
/** neue Hennen heißt auch neue Brüder: so viele kommen in den Kasten, in den Schlachthof oder werden im Ei aussortiert */
const neueBrueder = (x, w, n) => { if (!mitEiern(w)) return x; const imEi = w.a === 'imei' || w.c === 'imei'; return { ...x, brueder: x.brueder + (imEi ? 0 : n), embryonen: x.embryonen + (imEi ? n : 0) }; };
export const eiStart = w => { const x = { brueder: 0, hennen: 0, embryonen: 0, co2: 0 }; return w.a ? neueBrueder(x, w, HENNEN) : x; };
/** nach der ersten Legezeit: die alte Herde wird geschlachtet, eine neue kommt */
export const eiWechsel = (x, w) => w.b === 'neue' ? neueBrueder({ ...x, hennen: x.hennen + HENNEN }, w, HENNEN) : x;
export function eiJahr(x, w, dj) {
  const n = w.b && mitEiern(w) ? HENNEN * dj * (w.b === 'neue' ? 1 : 52 / 80) : 0;
  return { ...neueBrueder(x, w, n), hennen: x.hennen + n, co2: x.co2 + eiCo2(w) * dj };
}
export function eiVerlauf(w) {
  const [a, b] = EI_ZEITEN, frueh = { a: w.a }, mitte = { a: w.a, b: w.b };
  let x = eiJahr(eiStart(frueh), frueh, a); if (w.a !== 'keine') x = eiWechsel(x, mitte); return eiJahr(eiJahr(x, mitte, b - a), w, 10 - b);
}
export const gegenEi = w => mitEiern(w) ? { a: 'keine', b: null, c: 'apfelmus' } : { a: 'toeten', b: 'neue', c: null };
/** n Frühstücke in der Woche mit Rührtofu statt zwei Eiern */
export const fruehstueck = n => { const eier = n * 52 * 2; return { eier, monate: eier / EIER_HENNE * 12, co2: eier * EI_EIWEISS / 100 * (EI.co2 - TOFU.co2) }; };

// ---------- Ein Glas Milch ----------
// 3,6 Millionen Milchkühe für 83,5 Millionen Menschen: rund vier Kühe je 100 Menschen, für Milch, Käse, Butter und Joghurt. Etwa ein Kalb je Kuh und Jahr (BZL).
// LKV Bayern 2024: Kühe gehen mit 5,8 Jahren ab, nach 3,4 Jahren Milch. So viele Kälber braucht die Herde als Nachwuchs, die übrigen werden gemästet.
export const KUEHE = 4, NUTZUNG = 3.4, MILCH_ZEITEN = [.35, NUTZUNG], TRINKMILCH = 45.1 / 1.03;   // Liter je Mensch und Jahr, Milchindustrie-Verband 2025
export const KUHMILCH = { co2: 3.15, m2: 8.95 }, HAFER = { co2: .9031, m2: .76 };                 // je Liter
export const mitMilch = w => ![w.a, w.b, w.c].includes('hafer');
const NACHWUCHS = KUEHE / NUTZUNG;
export const milchStart = w => ({ kaelber: w.a && mitMilch(w) ? 1 : 0, mast: 0, kuehe: 0, co2: 0 });
export const milchKalb = (x, w) => mitMilch(w) ? { ...x, mast: x.mast + 1 } : x;
export const milchBerta = (x, w) => w.c === 'schlachten' ? { ...x, kuehe: x.kuehe + 1 } : x;
export function milchJahr(x, w, dj) {
  const m = mitMilch(w) ? dj : 0, trinken = MENSCHEN * TRINKMILCH * (mitMilch(w) ? KUHMILCH.co2 : HAFER.co2) / 1000;
  return { kaelber: x.kaelber + m * (KUEHE - .1), mast: x.mast + (w.b ? m * (KUEHE - NACHWUCHS) : 0), kuehe: x.kuehe + m * (w.c ? KUEHE : KUEHE - 1) / NUTZUNG, co2: x.co2 + trinken * dj };
}
export function milchVerlauf(w) {
  const [a, b] = MILCH_ZEITEN, eins = { a: w.a }, zwei = { a: w.a, b: w.b }; let x = milchJahr(milchStart(eins), eins, a); if (mitMilch(eins)) x = milchKalb(x, zwei);
  x = milchJahr(x, zwei, b - a); return milchJahr(mitMilch(zwei) ? milchBerta(x, w) : x, w, 10 - b);
}
export const gegenMilch = w => mitMilch(w) ? { a: 'hafer', b: null, c: 'schaum' } : { a: 'trennen', b: 'mast', c: 'schlachten' };
/** n Gläser zu 200 ml in der Woche */
export const glaeser = n => { const l = n * 52 * .2; return { l, co2: l * (KUHMILCH.co2 - HAFER.co2), m2: l * (KUHMILCH.m2 - HAFER.m2) }; };

// ---------- Ein Paar Schuhe ----------
// CO₂ je Paar: ADEME (Impact CO2): Leder 15,0 kg, Sportschuhe 20,1 kg, Stoffschuhe 18,5 kg. Haut einer Milchkuh rund 27 kg (Animals 2025), 35 m³ Abwasser je Tonne Rohhaut (FAO).
// Annahmen: ein neues Paar je Mensch und Jahr, repariert hält es doppelt so lange, eine Haut reicht für zehn Paar.
export const SCHUH_ZEIT = 3, PAAR = { leder: 15, kunst: 20.1, stoff: 18.5 }, PAAR_HAUT = 10, ABWASSER = .027 * 35;
export const mitLeder = w => w.a === 'leder' && w.b !== 'schluss';
export const flickt = w => w.a === 'flicken' || w.b === 'flicken' || w.b === 'schluss';
export const schuhStart = () => ({ paare: 0, haeute: 0, wasser: 0, co2: 0 });
export function schuhJahr(x, w, dj) {
  const n = MENSCHEN * (flickt(w) ? .5 : 1) * dj, h = mitLeder(w) ? n / PAAR_HAUT : 0;
  return { paare: x.paare + n, haeute: x.haeute + h, wasser: x.wasser + (w.b === 'klaer' ? 0 : h * ABWASSER), co2: x.co2 + n * PAAR[mitLeder(w) ? 'leder' : flickt(w) ? 'stoff' : 'kunst'] / 1000 };
}
export const schuhVerlauf = w => schuhJahr(schuhJahr(schuhStart(), { a: w.a }, SCHUH_ZEIT), w, 10 - SCHUH_ZEIT);
export const gegenSchuh = w => w.a === 'flicken' ? { a: 'leder', b: 'lassen' } : { a: 'flicken', b: 'gebraucht' };

// ---------- Ein Kragen ----------
// Je Kapuzenbesatz: Marderhund 27,32 kg CO₂ und 3.200 l Wasser, Acryl 1,42 kg und 34 l (Foodsteps für Humane Society International/UK 2023).
// Annahmen: jeder Mensch kauft alle fünf Jahre eine Winterjacke, ein Fell reicht für zwei Kragen. Gerechnet ist nur der Kragen, nicht die Jacke.
export const KRAGEN_ZEIT = 3, BESATZ = { pelz: { co2: 27.32, wasser: 3.2 }, kunst: { co2: 1.42, wasser: .034 } }, JACKEN = MENSCHEN / 5, FELL_KRAGEN = 2;
export const mitPelz = w => w.a === 'pelz' && w.b !== 'schluss';
export const mitKunst = w => w.a === 'kunst' && w.b !== 'ab';
export const kragenStart = () => ({ kragen: 0, tiere: 0, wasser: 0, co2: 0 });
export function kragenJahr(x, w, dj) {
  const b = mitPelz(w) ? BESATZ.pelz : mitKunst(w) ? BESATZ.kunst : null, n = b ? JACKEN * dj : 0;
  return { kragen: x.kragen + n, tiere: x.tiere + (mitPelz(w) ? n / FELL_KRAGEN : 0), wasser: x.wasser + (b ? n * b.wasser : 0), co2: x.co2 + (b ? n * b.co2 / 1000 : 0) };
}
export const kragenVerlauf = w => kragenJahr(kragenJahr(kragenStart(), { a: w.a }, KRAGEN_ZEIT), w, 10 - KRAGEN_ZEIT);
export const gegenKragen = w => mitPelz(w) ? { a: 'ohne', b: 'liegen' } : { a: 'pelz', b: 'lassen' };

// ---------- Ein Feld, zehn Jahre ----------
// Der Speiseplan hat sieben Tage. Rind: Milchviehherden (21,9 m² je 100 g Eiweiß), denn reine Fleischrinder bräuchten mit 163,6 m² noch viel mehr Land.
// Rind: 33,3 kg CO₂ je kg Fleisch (Our World in Data); 0,9 Mio. t aus 2,8 Mio. Rindern (Destatis 2025) sind rund 320 kg je Tier.
export const KACHELN = 20, RIND_GEWICHT = 320, RIND_KG = RIND.co2 / 33.3;
const GERICHTE = { tofu: TOFU, schwein: SCHWEIN, rind: RIND }, tage = (m, g) => m.filter(x => x === g).length;
export const fleischTage = m => tage(m, 'schwein') + tage(m, 'rind');
/** Hektar, die dieser Speiseplan im Jahr braucht */
export const bedarf = m => { const ha = g => tage(m, g) / 7 * portionen * GERICHTE[g].m2 / 1e4; return { bohnen: ha('tofu'), futter: ha('schwein') + ha('rind') }; };
/** ganze Felder; ein Zehntel Feld zu wenig zählt nicht als Lücke */
export const felderFuer = ha => Math.max(0, Math.ceil(ha - .1));
export const zaehle = (felder, t) => felder.filter(x => x === t).length;
/** so viele Hektar müssen woanders liegen */
export const fehlend = (m, felder) => { const b = bedarf(m), l = t => { const x = b[t] - zaehle(felder, t); return x > .1 ? x : 0; }; return l('bohnen') + l('futter'); };
export const satteNachbarn = (m, felder) => { const x = zaehle(felder, 'bohnen') - felderFuer(bedarf(m).bohnen); return x > 0 ? Math.round(x / hektar(0) * MENSCHEN) : 0; };
export const feldStart = () => ({ ha: 0, co2: 0, schwein: 0, rind: 0, kauf: 0 });   // ha und kauf: Summe über die Jahre
export function feldJahr(x, m, felder, dj) {
  const b = bedarf(m), an = g => tage(m, g) / 7 * portionen;
  return { ha: x.ha + (b.bohnen + b.futter) * dj, kauf: x.kauf + fehlend(m, felder) * dj, co2: x.co2 + Object.keys(GERICHTE).reduce((s, g) => s + an(g) * GERICHTE[g].co2, 0) / 1000 * dj,
    schwein: x.schwein + an('schwein') * SCHWEIN.kgJeEiweiss / SCHLACHTGEWICHT * dj, rind: x.rind + an('rind') * RIND_KG / RIND_GEWICHT * dj };
}
/** Spielwert, keine Messung: Tiere belasten am meisten, dann Spritzmittel; ein Güllelager und Blühwiesen helfen */
export const feldFluss = (m, felder, { lager = false, gift = 0, ufer = false, durst = 0, schlamm = 0 } = {}) => Math.round(Math.min(95, Math.max(8, 90 - (66 * tage(m, 'schwein') + 78 * tage(m, 'rind')) / 7 * (lager ? .62 : 1) * (ufer ? .75 : 1) - (20 * gift + schlamm) * (ufer ? .5 : 1) - durst + 2 * Math.min(4, zaehle(felder, 'bluete')))));
/** Menschen, die n Hektar Bohnen ein Jahr lang mit Eiweiß versorgen */
export const sattVon = ha => Math.round(ha / hektar(0) * MENSCHEN);
/** so viele Menschen versorgt das Land, das beim Wechsel von Speiseplan a zu b frei wird */
export const landFuer = (a, b) => { const x = bedarf(a), y = bedarf(b); return sattVon(x.bohnen + x.futter - y.bohnen - y.futter); };
/** Schweine, die gleichzeitig im Stall stehen: Sie leben etwa ein halbes Jahr */
export const herde = m => Math.max(1, Math.round(tage(m, 'schwein') / 7 * portionen * SCHWEIN.kgJeEiweiss / SCHLACHTGEWICHT / 2));
/** Felder passend zum Speiseplan; was übrig bleibt, wird Wald */
export function gegenFeld(m, lager, ufer = false) {
  const wenig = fleischTage(m) <= 2, menue = wenig ? ['schwein', 'schwein', 'rind', 'schwein', 'schwein', 'rind', 'schwein'] : Array(7).fill('tofu'), b = bedarf(menue), n = felderFuer(b.bohnen), f = felderFuer(b.futter);
  return { menue, felder: Array.from({ length: KACHELN }, (_, i) => i < n ? 'bohnen' : i < n + f ? 'futter' : 'wald'), lager, ufer };
}
