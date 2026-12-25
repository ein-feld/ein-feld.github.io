const L = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const BZL = 'https://www.landwirtschaft.de/tier-und-pflanze/tier/gefluegel/was-ist-seit-dem-verbot-vom-kuekentoeten-passiert', VZ = 'https://www.verbraucherzentrale.de/wissen/lebensmittel/lebensmittelproduktion/toetung-von-eintagskueken-vorbei-aber-nur-in-bruetereien-in-deutschland-11924',
  OWID = 'https://ourworldindata.org/egg-production-kills-more-animals-than-beef-pork-and-lamb-combined', EU = 'https://www.legislation.gov.uk/eur/2009/1099/annex/I', KBF = 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0256105', BLE = 'https://www.tageskarte.io/zahlen/detail/eierverbrauch-in-deutschland-steigt-auf-252-stueck-pro-kopf.html', TOP = 'https://www.topagrar.com/gefluegel/darauf-bei-einer-laengeren-legedauer-achten-20000575.html', FOOD = 'https://ourworldindata.org/environmental-impacts-of-food';
export const EI = {
de: {
  titel: 'Ein Ei', unter: 'Ein Dorf möchte Eier zum Frühstück. Was passiert mit den Küken, die keine legen?',
  brut: 'Heute schlüpfen die Küken', brutText: 'Für die Eier von 100 Menschen braucht das Dorf 84 Hennen. Tippe die ersten zwölf Eier an.', alleEier: 'Alle schlüpfen lassen',
  brueder: 'Sechs Schwestern, sechs Brüder', bruederText: 'Die braunen Küken legen später Eier. Die gelben sind Hähne: Sie legen keine und setzen kaum Fleisch an. Was passiert mit ihnen?',
  toeten: 'Töten', toetenText: 'Noch heute, mit Gas oder im Schredder.',
  imei: 'Im Ei aussortieren', imeiText: 'Zurück auf Anfang: Ein Test findet sie vorher.',
  bruder: 'Aufziehen', bruderText: 'Geschlachtet werden sie nach ein paar Monaten.',
  keine: 'Keine Eier mehr', keineText: 'Alle Tiere bleiben am Leben. Es gibt Rührtofu.',
  still: 'Es ist still', stillText: 'Sechs Küken, keinen Tag alt. Eines ist bis zuletzt zurückgelaufen. Weltweit sterben so jedes Jahr rund <b>7 Milliarden</b>, weil sie keine Eier legen.',
  alt: 'Die Hennen legen weniger', altText: 'Fast jeden Tag ein Ei, das zehrt. In einer dänischen Studie hatten 86 % der Hennen ein gebrochenes Brustbein. Was passiert mit deinen 84?',
  neue: 'Junge Hennen kaufen', neueText: 'Die alten werden geschlachtet, mit etwa anderthalb Jahren.', laenger: 'Ein halbes Jahr länger behalten', laengerText: 'Geschlachtet werden sie mit knapp zwei Jahren.',
  verbot: 'Kükentöten wird verboten', verbotText: 'In Deutschland gilt das seit 2022. Das Verbot endet aber an der Grenze. Woher kommen deine nächsten Hennen?',
  ausland: 'Aus dem Ausland', auslandText: 'Dort dürfen die Brüder oft weiter getötet werden.', imeiNeu: 'Aus Bruteiern mit Test', imeiNeuText: 'Die Brüder werden im Ei aussortiert.',
  kuchen: 'Kuchen ohne Ei?', kuchenText: 'Im Dorf hat jemand Geburtstag. Was hält den Teig zusammen? Beides klappt.',
  apfelmus: 'Apfelmus', apfelmusText: '80 g ersetzen ein Ei. Macht Rührkuchen saftig.', leinsamen: 'Leinsamen', leinsamenText: '1 EL gemahlen mit 3 EL Wasser quellen lassen.',
  hennen: 'Hennen', getoetet: 'getötet', co2Kurz: 'CO₂', mitEi: 'mit Eiern', ohneEi: 'ohne Eier', eier: 'Eier', tofuKurz: 'Rührtofu',
  zFruehstueck: 'Frühstück', zBrueder: 'getötete Brüder', zHennen: 'geschlachtete Hennen',
  paar: 'Für jede Legehenne schlüpft im Schnitt <b>auch ein Bruder</b>. Er legt keine Eier, und niemand hat für ihn Platz.',
  gesetz: 'In Deutschland ist das Kükentöten <b>seit 2022 verboten</b>. In anderen EU-Ländern ist es oft noch erlaubt, und Hennen von dort legen auch deutsche Eier.',
  hBruder: 'Deine Brüder durften ein paar Monate leben. Geschlachtet wurden sie trotzdem.', hEmbryo: n => `Rund ${n} Brüder wurden im Ei aussortiert. Ihre Schwestern wurden trotzdem geschlachtet.`,
  hAusland: 'Das Band in deinem Dorf ist weg. Die Brüder sterben jetzt woanders.', hLaenger: 'Weil deine Hennen länger leben, müssen weniger Küken schlüpfen.', hSpaet: 'Du hast nach der ersten Herde aufgehört. Deine alten Hennen leben noch.', hKeine: 'Deine zwölf Küken sind groß geworden, auch die Brüder.', hGegen: 'Das andere Dorf tötet die Brüder am ersten Tag, wie es in vielen Ländern erlaubt ist.',
  duIntro: '', duFrage: n => n === 1 ? 'Ein Frühstück pro Woche mit Rührtofu statt zwei Eiern' : `${n} Frühstücke pro Woche mit Rührtofu statt zwei Eiern`,
  duErgebnis: (e, m, c) => `sind im Jahr <b>${e} Eier</b> weniger. So viele legt eine Henne in etwa <b>${m} Monaten</b>. Dazu spart es ${c} kg CO₂.`,
  rezept: 'Probier es morgen früh: Rührtofu', rezeptZeit: '10 Minuten, 2 Personen',
  rezeptListe: ['200 g Naturtofu mit der Gabel zerkrümeln.', '1 kleine Zwiebel in 2 EL Öl glasig braten, Tofu dazugeben und 5 Minuten braten.', '½ TL Kurkuma, Pfeffer und 4 EL Haferdrink unterrühren.', 'Vom Herd nehmen und mit einer Prise Kala Namak würzen. Das Schwefelsalz schmeckt nach Ei. Dazu Brot und Schnittlauch.'],
  teilenText: 'Für jede Legehenne schlüpft auch ein Bruder. Was passiert mit ihm?', teilenKopf: ['Gleiches Dorf,', 'zweimal Frühstück'], quelleKurz: 'BLE 2025, Our World in Data',
  quellenText: `<p>Eier: 252 je Mensch und 299 je Henne im Jahr 2025 (${L(BLE, 'BLE, vorläufig')}), darin stecken auch Eier in Nudeln und Gebäck. Für 100 Menschen sind das 84 Hennen. Die Küken im Bild stehen für alle 84 Schwestern und 84 Brüder.</p>
<p>Küken: rund 7 Milliarden getötete männliche Küken im Jahr 2024 weltweit, geschätzt (${L(OWID, 'Our World in Data')}). In der EU sind das Zerkleinern von Küken bis 72 Stunden und Kohlendioxid als Tötungsarten zugelassen (${L(EU, 'Verordnung 1099/2009, Anhang I')}).</p>
<p>Deutschland: Vor dem Verbot waren es etwa 45 Millionen im Jahr. Seit 2022 darf kein Küken mehr wegen seines Geschlechts getötet werden. Als Bruderhähne aufgezogen wurden 2022 noch 10,6 Millionen, 2024 nur 4,9 Millionen (${L(BZL, 'Bundesinformationszentrum Landwirtschaft')}). Im Ei darf bis zum 12. Bruttag aussortiert werden. Hennen aus ausländischen Brütereien dürfen hier Eier legen, die als deutsche Eier verkauft werden (${L(VZ, 'Verbraucherzentrale')}).</p>
<p>Hennen: Das Spiel rechnet mit Schlachtung nach 72 Lebenswochen, bei längerer Haltung nach 100 (${L(TOP, 'zur Legedauer: top agrar')}). Tatsächlich ist das je nach Hof verschieden. Brustbein: 86 % von rund 4.800 untersuchten Tieren aus 40 dänischen Herden (${L(KBF, 'Thøfner u. a. 2021')}). Die Ursache ist noch nicht abschließend geklärt.</p>
<p>CO₂: weltweite Durchschnittswerte je 100 g Eiweiß, Eier 4,2 kg und Tofu 2,0 kg (${L(FOOD, 'Our World in Data')}, CC BY, nach Poore und Nemecek, 2018). Ein Ei hat hier 7 g Eiweiß.</p>
<p>Wer ganz vegan isst, braucht zusätzlich Vitamin B12.</p>`,
},
en: {
  titel: 'One Egg', unter: 'A village wants eggs for breakfast. What happens to the chicks that will never lay any?',
  brut: 'The chicks hatch today', brutText: 'To supply 100 people with eggs, the village needs 84 hens. Tap the first twelve eggs.', alleEier: 'Hatch them all',
  brueder: 'Six sisters, six brothers', bruederText: 'The brown chicks will lay eggs. The yellow ones are males: they lay none and grow little meat. What happens to them?',
  toeten: 'Kill them', toetenText: 'Today, with gas or in a shredder.',
  imei: 'Sort them in the egg', imeiText: 'Start over: a test finds them first.',
  bruder: 'Raise them', bruderText: 'They are slaughtered after a few months.',
  keine: 'No more eggs', keineText: 'All the animals live. Breakfast is tofu.',
  still: 'It is quiet', stillText: 'Six chicks, less than a day old. One kept running back until the end. Around <b>7 billion</b> die like this worldwide every year because they lay no eggs.',
  alt: 'The hens are laying less', altText: 'An egg almost every day takes its toll. In a Danish study, 86% of hens had a broken keel bone. What happens to your 84?',
  neue: 'Buy young hens', neueText: 'The old ones are slaughtered at about a year and a half.', laenger: 'Keep them half a year longer', laengerText: 'They are slaughtered at just under two years.',
  verbot: 'Chick killing is banned', verbotText: 'In Germany this has been law since 2022. But the ban stops at the border. Where will your next hens come from?',
  ausland: 'From abroad', auslandText: 'There, the brothers can often still be killed.', imeiNeu: 'From tested eggs', imeiNeuText: 'The brothers are sorted out in the egg.',
  kuchen: 'Cake without eggs?', kuchenText: 'It is someone’s birthday in the village. What holds the batter together? Both work.',
  apfelmus: 'Apple sauce', apfelmusText: '80 g replaces one egg. Keeps sponge cake moist.', leinsamen: 'Flaxseed', leinsamenText: 'Soak 1 tbsp ground seeds in 3 tbsp water.',
  hennen: 'Hens', getoetet: 'killed', co2Kurz: 'CO₂', mitEi: 'with eggs', ohneEi: 'without eggs', eier: 'Eggs', tofuKurz: 'Tofu',
  zFruehstueck: 'Breakfast', zBrueder: 'brothers killed', zHennen: 'hens slaughtered',
  paar: 'For every laying hen, on average <b>a brother hatches too</b>. He lays no eggs, and nobody has room for him.',
  gesetz: 'Germany has <b>banned chick killing since 2022</b>. In other EU countries it is often still legal, and hens from there lay German eggs too.',
  hBruder: 'Your brothers got to live for a few months. They were still slaughtered.', hEmbryo: n => `About ${n} brothers were sorted out in the egg. Their sisters were still slaughtered.`,
  hAusland: 'The belt in your village is gone. Now the brothers die somewhere else.', hLaenger: 'Because your hens live longer, fewer chicks have to hatch.', hSpaet: 'You stopped after the first flock. Your old hens are still alive.', hKeine: 'Your twelve chicks grew up, the brothers too.', hGegen: 'The other village kills the brothers on day one, which is legal in many countries.',
  duIntro: '', duFrage: n => n === 1 ? 'One breakfast a week with scrambled tofu instead of two eggs' : `${n} breakfasts a week with scrambled tofu instead of two eggs`,
  duErgebnis: (e, m, c) => `means <b>${e} fewer eggs</b> a year. A hen takes about <b>${m} months</b> to lay that many. It also saves ${c} kg of CO₂.`,
  rezept: 'Try it tomorrow morning: scrambled tofu', rezeptZeit: '10 minutes, serves 2',
  rezeptListe: ['Crumble 200 g plain firm tofu with a fork.', 'Soften 1 small onion in 2 tbsp oil, add the tofu and fry for 5 minutes.', 'Stir in ½ tsp turmeric, pepper and 4 tbsp oat drink.', 'Take off the heat and season with a pinch of kala namak, a sulphury salt that tastes of egg. Serve with bread and chives.'],
  teilenText: 'For every laying hen, a brother hatches too. What happens to him?', teilenKopf: ['Same village,', 'two breakfasts'], quelleKurz: 'BLE 2025, Our World in Data',
  quellenText: `<p>Eggs: 252 per person and 299 per hen in Germany in 2025 (${L(BLE, 'BLE, provisional')}), including eggs in pasta and baked goods. For 100 people that is 84 hens. The chicks in the picture stand for all 84 sisters and 84 brothers.</p>
<p>Chicks: an estimated 7 billion male chicks killed worldwide in 2024 (${L(OWID, 'Our World in Data')}). EU law permits maceration of chicks up to 72 hours old and carbon dioxide as killing methods (${L(EU, 'Regulation 1099/2009, Annex I')}).</p>
<p>Germany: about 45 million a year before the ban. Since 2022, no chick may be killed because of its sex. 10.6 million brothers were raised in 2022, but only 4.9 million in 2024 (${L(BZL, 'Federal Information Centre for Agriculture')}). Sorting in the egg is allowed until day 12 of incubation. Hens from hatcheries abroad may lay eggs here that are sold as German eggs (${L(VZ, 'Verbraucherzentrale')}).</p>
<p>Hens: the game assumes slaughter at 72 weeks of age, or 100 weeks when kept longer (${L(TOP, 'on laying periods: top agrar')}). In reality this varies by farm. Keel bone: 86% of about 4,800 birds examined from 40 Danish flocks (${L(KBF, 'Thøfner et al. 2021')}). The cause is not yet fully understood.</p>
<p>CO₂: global averages per 100 g of protein, eggs 4.2 kg and tofu 2.0 kg (${L(FOOD, 'Our World in Data')}, CC BY, based on Poore and Nemecek, 2018). An egg here has 7 g of protein.</p>
<p>If you eat fully vegan, you also need vitamin B12.</p>`,
} };
