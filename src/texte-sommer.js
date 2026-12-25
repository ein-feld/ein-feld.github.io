export const SOMMER = {
de: {
  titel: 'Ein Sommer', unter: 'Ein Dorf, eine Wiese, viele Autos. Wie heiß wird es, wenn alles Asphalt ist?',
  platz: 'Was kommt auf die Wiese?', platzText: 'Wähle eine Fläche und streich im Bild über die Wiese oben an der Straße.',
  asphalt: 'Parkplatz', asphaltText: 'Asphalt für je 4 Autos', park: 'Park', parkText: 'Wiese und junge Bäume',
  autosWert: n => n ? `${n} Parkplätze` : 'Noch keine Parkplätze', fuellen: 'Den Rest füllen', bauen: 'So bauen wir es',
  parken: 'Parkplätze', nachts: 'Hitzenacht', boden: 'Boden mittags',
  hitze: 'Hitzewelle', hitzeText: n => `Mittags hat der Boden im Schnitt ${n} °C. Der Asphalt gibt die Wärme nachts wieder ab, und in den Häusern schläft kaum jemand.`,
  hitzeP: 'Hitzewelle', hitzePText: 'Unter den Bäumen lässt es sich aushalten. Aber wer mit dem Auto kommt, findet oft keinen Platz.',
  baeume: 'Bäume zwischen die Autos', baeumeText: 'Jeder vierte Parkplatz fällt weg. Der Schatten wächst mit den Jahren.',
  klima: 'Klimaanlagen kaufen', klimaText: 'Drinnen wird es kühl. Die Wärme landet draußen.',
  haelfte: 'Asphalt aufbrechen', haelfteText: 'Sechs Flächen werden zum Park.',
  bus: 'Einen Bus fahren lassen', busText: 'Alle halbe Stunde, auch am Abend.', mehr: 'Mehr asphaltieren', mehrText: 'Drei Parkflächen werden zu Parkplätzen.',
  guss: 'Starkregen', gussText: l => `In einer Stunde fallen 40 Liter auf jeden Quadratmeter. ${l} Liter davon laufen vom Platz in den Kanal.`,
  kanal: 'Größeres Rohr bauen', kanalText: 'Das Wasser ist schnell weg. Den Bäumen fehlt es im Sommer.', mulde: 'Mulden anlegen', muldeText: 'Die Hälfte des Wassers versickert vor Ort.',
  ohne: 'ohne Parkplätze', mit: n => `${n} Parkplätze`,
  zParken: 'Parkplätze', zBoden: 'Boden am Mittag', zNacht: 'Luft in einer Hitzenacht', zRegen: 'Regenwasser im Kanal',
  kamera: 'Wärmebild', kuehl: 'kühl', heiss: 'heiß',
  sicht: 'Hitze sieht man nicht. Erst das Wärmebild zeigt, wo der Boden glüht. <b>Baumschatten macht Asphalt 14 bis 23 Grad kühler.</b>',
  echt: 'Kein Spiel: Im Sommer 2026 sind in Deutschland nach Schätzung des Robert Koch-Instituts <b>rund 16.000 Menschen</b> an Hitze gestorben.',
  hKlima: 'Deine Klimaanlagen kühlen die Zimmer und heizen die Straße.', hKlimaG: 'Im anderen Dorf kühlen Klimaanlagen die Zimmer und heizen die Straße.', hBaeume: 'Deine Bäume werden mit jedem Jahr größer und kühlen mehr.', hBus: 'Im anderen Dorf gibt es wenige Parkplätze. Dafür fährt ein Bus.',
  hMulde: 'In beiden Dörfern versickert ein Teil des Regens in Mulden.', hKanal: 'In beiden Dörfern läuft das Regenwasser durch ein großes Rohr in den Fluss.',
  duIntro: 'Bäume kühlen dein Dorf. Heißer werden die Sommer aber überall, und daran hat auch unser Essen einen Anteil.',
  duFrage: n => n === 1 ? 'Eine Mahlzeit pro Woche Bohnen statt Rindfleisch' : `${n} Mahlzeiten pro Woche Bohnen statt Rindfleisch`,
  duErgebnis: (co2, km, m2) => `spart im Jahr etwa <b>${co2} kg CO₂</b>, so viel wie ${km}&nbsp;km Autofahrt, und <b>${m2} m² Weide und Acker</b>.`,
  rezept: 'Probier es heute Abend: Bohnenburger', rezeptZeit: '25 Minuten, 4 Stück',
  rezeptListe: ['1 Dose schwarze Bohnen abgießen, gut abtropfen lassen und grob zerdrücken.', 'Mit 60 g Haferflocken, 1 fein gehackten Zwiebel, 1 EL Tomatenmark, 1 EL Sojasoße und 1 TL geräuchertem Paprikapulver verkneten.', '10 Minuten ruhen lassen und 4 flache Bratlinge formen.', 'In 3 EL heißem Öl je Seite 4 bis 5 Minuten braten. Ins Brötchen mit Salat, Gurke und Senf.'],
  teilenText: 'Gleiches Dorf, gleicher Sommer, zwei Entscheidungen.', teilenKopf: ['Gleicher Sommer, zwei Wege,', 'mit der Wärmekamera gesehen'], quelleKurz: 'Temperaturen: Spielrechnung',
  quellenText: `<p>Die Temperaturen im Dorf und das Wärmebild sind eine Spielrechnung. Echt sind die Unterschiede dahinter: In Florenz war Asphalt im Baumschatten 13,8 bis 22,8 Grad kühler (<a href="https://doi.org/10.2134/jeq2015.02.0097" target="_blank" rel="noopener">Napoli u. a. 2016</a>). In Manchester blieb Gras bis zu 24 Grad kühler als Beton (<a href="https://research.manchester.ac.uk/en/publications/the-effect-of-tree-shade-and-grass-on-surface-and-globe-temperatu/" target="_blank" rel="noopener">Armson u. a. 2012</a>). Das gilt für den Boden. Die Luft kühlt viel weniger ab: Parks sind am Tag im Schnitt knapp 1 Grad kühler als ihre Umgebung (<a href="https://environmentalevidence.org/wp-content/uploads/2014/07/SR41.pdf" target="_blank" rel="noopener">Bowler u. a. 2010</a>).</p>
<p>Nachts: Das Spiel rechnet mit höchstens 4 Grad Unterschied zum Umland. In der Berliner Innenstadt sind es im Sommer im Mittel 3 bis 4 Grad, an einzelnen Tagen rund 11 (<a href="https://www.umweltbundesamt.de/monitoring-zur-das/handlungsfelder/bauwesen/bau-i-1_bau-i-2/indikator" target="_blank" rel="noopener">Umweltbundesamt</a>). Ein echtes Dorf mit einem einzigen Platz heizt sich weniger auf, das Spiel zeigt den Effekt verdichtet. Rot heißt Tropennacht: Es wird nicht kühler als 20 Grad.</p>
<p>Hitzetote: rund 16.000, Spanne 14.400 bis 17.600, Stand September 2026 (<a href="https://www.rki.de/DE/Themen/Gesundheit-und-Gesellschaft/Gesundheitliche-Einflussfaktoren-A-Z/H/Hitze/Bericht_Hitzemortalitaet.html" target="_blank" rel="noopener">Robert Koch-Institut</a>). Etwa 45 % der Siedlungs- und Verkehrsflächen in Deutschland sind versiegelt (<a href="https://www.umweltbundesamt.de/daten/flaeche-boden-land-oekosysteme/boden/bodenversiegelung" target="_blank" rel="noopener">Umweltbundesamt</a>).</p>
<p>Regen: zwölf Flächen zu je 100 m². Das Spiel nimmt an, dass vom Asphalt 90 % ablaufen und von der Wiese 10 %, und dass Mulden die Hälfte davon aufnehmen.</p>
<p>Bohnen und Rind: weltweite Durchschnittswerte je 100 g Eiweiß aus <a href="https://ourworldindata.org/environmental-impacts-of-food" target="_blank" rel="noopener">Our World in Data</a> (CC BY) nach Poore und Nemecek, 2018. Rindfleisch aus Milchviehherden 16,9 kg CO₂ und 21,9 m², Hülsenfrüchte 0,8 kg und 7,3 m². Rind aus reiner Fleischhaltung liegt mit 49,9 kg noch viel höher. Eine Mahlzeit hat hier 25 g Eiweiß.</p>
<p>Wer ganz vegan isst, braucht zusätzlich Vitamin B12.</p>`,
},
en: {
  titel: 'One Summer', unter: 'One village, one meadow, many cars. How hot does it get when everything is asphalt?',
  platz: 'What goes on the meadow?', platzText: 'Pick a surface, then swipe across the meadow by the road at the top of the picture.',
  asphalt: 'Car park', asphaltText: 'Asphalt for 4 cars each', park: 'Park', parkText: 'Grass and young trees',
  autosWert: n => n ? `${n} parking spaces` : 'No parking spaces yet', fuellen: 'Fill the rest', bauen: 'Build it like this',
  parken: 'Parking', nachts: 'Hot night', boden: 'Ground, noon',
  hitze: 'Heatwave', hitzeText: n => `At noon the ground averages ${n} °C. The asphalt gives off that heat at night, and hardly anyone in the houses can sleep.`,
  hitzeP: 'Heatwave', hitzePText: 'Under the trees it is bearable. But people who come by car often find no space.',
  baeume: 'Plant trees between the cars', baeumeText: 'One in four spaces goes. The shade grows over the years.',
  klima: 'Buy air conditioners', klimaText: 'Cool inside. The heat ends up outside.',
  haelfte: 'Break up the asphalt', haelfteText: 'Six areas become a park.',
  bus: 'Run a bus', busText: 'Every half hour, evenings too.', mehr: 'Lay more asphalt', mehrText: 'Three park areas become parking.',
  guss: 'Heavy rain', gussText: l => `In one hour, 40 litres fall on every square metre. ${l} litres run off the square into the drain.`,
  kanal: 'Build a bigger pipe', kanalText: 'The water is gone fast. The trees miss it in summer.', mulde: 'Dig rain hollows', muldeText: 'Half the water soaks in on site.',
  ohne: 'no parking', mit: n => `${n} parking spaces`,
  zParken: 'Parking spaces', zBoden: 'Ground at noon', zNacht: 'Air on a hot night', zRegen: 'Rainwater in the drain',
  kamera: 'Heat camera', kuehl: 'cool', heiss: 'hot',
  sicht: 'You cannot see heat. Only the heat camera shows where the ground is glowing. <b>Tree shade makes asphalt 14 to 23 degrees cooler.</b>',
  echt: 'Not a game: in summer 2026, <b>about 16,000 people</b> in Germany died from heat, the Robert Koch Institute estimates.',
  hKlima: 'Your air conditioners cool the rooms and heat the street.', hKlimaG: 'In the other village, air conditioners cool the rooms and heat the street.', hBaeume: 'Your trees grow every year and cool more.', hBus: 'The other village has few parking spaces. It runs a bus instead.',
  hMulde: 'In both villages, some of the rain soaks into hollows.', hKanal: 'In both villages, the rainwater runs through a large pipe into the river.',
  duIntro: 'Trees cool your village. But summers are getting hotter everywhere, and our food plays a part in that.',
  duFrage: n => n === 1 ? 'One meal a week with beans instead of beef' : `${n} meals a week with beans instead of beef`,
  duErgebnis: (co2, km, m2) => `saves about <b>${co2} kg of CO₂</b> a year, as much as driving ${km}&nbsp;km, and <b>${m2} m² of pasture and farmland</b>.`,
  rezept: 'Try it tonight: bean burgers', rezeptZeit: '25 minutes, makes 4',
  rezeptListe: ['Drain 1 tin of black beans well and mash them roughly.', 'Mix with 60 g rolled oats, 1 finely chopped onion, 1 tbsp tomato paste, 1 tbsp soy sauce and 1 tsp smoked paprika.', 'Rest for 10 minutes, then shape into 4 flat patties.', 'Fry in 3 tbsp hot oil for 4 to 5 minutes per side. Serve in a bun with lettuce, cucumber and mustard.'],
  teilenText: 'Same village, same summer, two decisions.', teilenKopf: ['Same summer, two paths,', 'seen by a heat camera'], quelleKurz: 'Temperatures: game model',
  quellenText: `<p>The village temperatures and the heat picture are a game model. The differences behind them are real: in Florence, asphalt in tree shade was 13.8 to 22.8 degrees cooler (<a href="https://doi.org/10.2134/jeq2015.02.0097" target="_blank" rel="noopener">Napoli et al. 2016</a>). In Manchester, grass stayed up to 24 degrees cooler than concrete (<a href="https://research.manchester.ac.uk/en/publications/the-effect-of-tree-shade-and-grass-on-surface-and-globe-temperatu/" target="_blank" rel="noopener">Armson et al. 2012</a>). That is the ground. The air cools far less: by day, parks average just under 1 degree cooler than their surroundings (<a href="https://environmentalevidence.org/wp-content/uploads/2014/07/SR41.pdf" target="_blank" rel="noopener">Bowler et al. 2010</a>).</p>
<p>At night the game assumes at most 4 degrees of difference to the countryside. Central Berlin averages 3 to 4 degrees in summer and about 11 on single days (<a href="https://www.umweltbundesamt.de/monitoring-zur-das/handlungsfelder/bauwesen/bau-i-1_bau-i-2/indikator" target="_blank" rel="noopener">German Environment Agency</a>). A real village with one square heats up less, so the game shows a condensed effect. Red means a tropical night: it never gets cooler than 20 degrees.</p>
<p>Heat deaths: about 16,000, range 14,400 to 17,600, as of September 2026 (<a href="https://www.rki.de/DE/Themen/Gesundheit-und-Gesellschaft/Gesundheitliche-Einflussfaktoren-A-Z/H/Hitze/Bericht_Hitzemortalitaet.html" target="_blank" rel="noopener">Robert Koch Institute</a>). About 45% of Germany’s settlement and transport land is sealed (<a href="https://www.umweltbundesamt.de/daten/flaeche-boden-land-oekosysteme/boden/bodenversiegelung" target="_blank" rel="noopener">German Environment Agency</a>).</p>
<p>Rain: twelve areas of 100 m² each. The game assumes that 90% runs off asphalt and 10% off grass, and that hollows take up half of it.</p>
<p>Beans and beef: global averages per 100 g of protein from <a href="https://ourworldindata.org/environmental-impacts-of-food" target="_blank" rel="noopener">Our World in Data</a> (CC BY), based on Poore and Nemecek, 2018. Beef from dairy herds 16.9 kg CO₂ and 21.9 m², pulses 0.8 kg and 7.3 m². Beef from beef herds is far higher at 49.9 kg. A meal here has 25 g of protein.</p>
<p>If you eat fully vegan, you also need vitamin B12.</p>`,
} };
