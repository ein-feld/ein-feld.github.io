export const FLUSS = {
de: {
  titel: 'Ein Fluss', unter: 'Ein Dorf, ein Brunnen, ein Stall. Wie viele Tiere verträgt das Trinkwasser?',
  pumpen: 'Hol dir ein Glas Wasser', pumpenText: 'Das Dorf trinkt aus dem eigenen Brunnen. Was auf die Felder kommt, sickert mit der Zeit zu ihm hinunter.', pumpe: 'Pumpen',
  stall: 'Wie viele Schweine?', stallText: 'Mehr Tiere bringen mehr Fleisch und mehr Gülle. Zieh am Regler.', nehmen: 'So machen wir es',
  stallWert: n => n ? `${n} Schweine` : 'Keine Schweine', stallFuer: m => m ? `Fleisch für etwa ${m} Menschen` : 'Auf den Feldern wächst Essen für Menschen',
  guelle: p => `Gülle: ${p} % der erlaubten Menge`,
  schweine: 'Schweine', nitrat: 'Nitrat', mg: 'mg/l',
  zuviel: 'Zu viel Gülle', zuvielText: n => `Zehn Felder vertragen die Gülle von rund 170 Schweinen. Du hast ${n}. Wohin mit dem Rest?`,
  trotzdem: 'Trotzdem auf die Felder', trotzdemText: 'Verboten, aber billig.', weg: 'Wegfahren', wegText: 'Lastwagen bringen den Rest in andere Dörfer.', abgeben: 'Weniger Schweine', abgebenText: 'Nur noch 170. So viel vertragen die Felder.',
  nachbar: 'Ein Angebot vom Nachbarn', nachbarText: 'Er hat mehr Gülle, als seine Felder vertragen. Er zahlt dir Geld, wenn du sie nimmst.',
  annehmen: 'Das Geld nehmen', annehmenText: 'Deine Felder bekommen dann so viel, wie gerade noch erlaubt ist.', ablehnen: 'Ablehnen', ablehnenText: 'Kein Geld, kein zusätzlicher Dünger.',
  regen: 'Starkregen', regenText: 'Der Regen spült Erde und Dünger von den Feldern in den Fluss.',
  streifen: 'Uferstreifen pflanzen', streifenText: 'Kostet etwas Acker. Büsche halten viel Dünger zurück.', rand: 'Bis ans Ufer anbauen', randText: 'Volle Ernte, aber kein Schutz.',
  brunnen: 'Der Brunnen ist über dem Grenzwert', brunnenText: x => `${x} mg Nitrat je Liter, erlaubt sind 50. Du siehst und schmeckst es nicht. Gefährlich ist es vor allem für Babys.`,
  filter: 'Wasser reinigen', filterText: 'Das Trinkwasser kann dadurch bis zu 45 % teurer werden.', runter: 'Weniger Schweine', runterText: 'Der Boden braucht Jahre, um sich zu erholen.',
  ohne: 'ohne Schweine', mit: n => `${n} Schweine`,
  zFutter: 'Fläche fürs Fleisch (ha)', zFleisch: 'Fleisch für Menschen', zNitrat: 'Nitrat im Brunnen (mg/l)',
  streifenTest: 'Beide Gläser sehen gleich aus. Erst der Teststreifen zeigt den Unterschied.', grenze: 'Grenzwert: 50 mg/l',
  statt: 'Ohne Schweine fehlt dieses Fleisch. Das gleiche Eiweiß aus Tofu belastet Gewässer im Schnitt <b>nur ein Zwölftel so stark</b> mit Nährstoffen.',
  echt: 'Kein Spiel: In Deutschland lag von 2020 bis 2022 <b>jede vierte Messstelle</b> des EU-Nitratmessnetzes über dem Grenzwert.',
  hWeg: 'Der Rest deiner Gülle liegt jetzt auf Feldern in anderen Dörfern.', hWegG: 'Im anderen Dorf wird der Rest der Gülle weggefahren.', hFilter: 'Aus dem Hahn kommt gereinigtes Wasser, für das alle mehr bezahlen.', hRunter: 'Du hast jetzt weniger Schweine, aber der Boden gibt das Nitrat noch jahrelang ab.', hAnnehmen: 'Auf deinen Feldern liegt die Gülle vom Nachbarn.',
  duErgebnis: (l, w) => `spart im Jahr etwa <b>${l} Liter Wasser</b>. Das sind ${w} volle Badewannen.`,
  rezept: 'Probier es heute Abend: Linsenbolognese', rezeptZeit: '30 Minuten, 2 Personen',
  rezeptListe: ['1 Zwiebel, 1 Möhre und 2 Knoblauchzehen klein schneiden und in 2 EL Olivenöl anbraten.', '1 EL Tomatenmark kurz mitrösten.', '120 g rote Linsen, 400 g gehackte Tomaten und 200 ml Wasser dazugeben, 15 Minuten köcheln.', 'Mit Salz, Pfeffer, Oregano und einem Schuss Sojasoße abschmecken. Dazu 200 g Nudeln.'],
  teilenText: 'Gleicher Fluss, zwei Entscheidungen, zehn Jahre später.', teilenKopf: ['Gleicher Fluss, zwei Wege,', 'zehn Jahre später'], quelleKurz: 'Nitrat: Spielrechnung, Grenzwert 50 mg/l',
  quellenText: `<p>Gülle: Ein Mastplatz liefert 12,2 kg Stickstoff im Jahr, 20 % davon gehen in Stall und Lager verloren. Erlaubt sind im Schnitt 170 kg je Hektar aus organischem Dünger (<a href="https://www.gesetze-im-internet.de/d_v_2017/anlage_1.html" target="_blank" rel="noopener">Düngeverordnung</a>). Daraus ergeben sich rund 170 Schweine auf zehn Hektar.</p>
<p>Nitratwerte und Fluss sind eine Spielrechnung. Wie schnell Nitrat im Brunnen ankommt, hängt in Wirklichkeit von Boden, Regen und Pflanzen ab. Echt sind der Grenzwert von 50 mg/l und <a href="https://www.bundesumweltministerium.de/fileadmin/Daten_BMU/Download_PDF/Binnengewaesser/nitratbericht_2024_bf.pdf" target="_blank" rel="noopener">der Anteil von 25,6 % der Messstellen darüber</a>. Das Messnetz misst vor allem dort, wo Landwirtschaft das Grundwasser beeinflusst. Trinkwasser wird überwacht und hält den Grenzwert fast immer ein, notfalls nach Reinigung oder Mischung.</p>
<p>Kosten: In betroffenen Regionen könnte Trinkwasser um 32 bis 45 % teurer werden (<a href="https://www.umweltbundesamt.de/presse/pressemitteilungen/zu-viel-duenger-trinkwasser-koennte-teurer-werden" target="_blank" rel="noopener">Umweltbundesamt 2017</a>). Uferstreifen halten bis zu 70 % der Nährstoffe zurück (<a href="https://www.umweltbundesamt.de/themen/wasser/fluesse/verbesserungsmassnahmen/gewaesserrandstreifen-zwischen-anspruch-realitaet" target="_blank" rel="noopener">Umweltbundesamt</a>), das Spiel rechnet mit 50 %.</p>
<p>„Fleisch für Menschen“ heißt: 50 g Eiweiß am Tag, ganz aus Schweinefleisch. Fläche (10,7 m²), Wasserverbrauch und Nährstoffe sind weltweite Durchschnittswerte je 100 g Eiweiß aus <a href="https://ourworldindata.org/environmental-impacts-of-food" target="_blank" rel="noopener">Our World in Data</a> (CC BY) nach Poore und Nemecek, 2018: Tofu 93 Liter, Schweinefleisch 1.110 Liter. Eine Mahlzeit hat hier 25 g Eiweiß, eine Badewanne 150 Liter.</p>
<p>Wer ganz vegan isst, braucht zusätzlich Vitamin B12.</p>`,
},
en: {
  titel: 'One River', unter: 'One village, one well, one barn. How many animals can the drinking water take?',
  pumpen: 'Get yourself a glass of water', pumpenText: 'The village drinks from its own well. Whatever goes on the fields slowly seeps down to it.', pumpe: 'Pump',
  stall: 'How many pigs?', stallText: 'More animals mean more meat and more manure. Move the slider.', nehmen: 'Let’s do it',
  stallWert: n => n ? `${n} pigs` : 'No pigs', stallFuer: m => m ? `Meat for about ${m} people` : 'The fields grow food for people',
  guelle: p => `Manure: ${p}% of the legal limit`,
  schweine: 'Pigs', nitrat: 'Nitrate', mg: 'mg/l',
  zuviel: 'Too much manure', zuvielText: n => `Ten fields can take the manure of about 170 pigs. You have ${n}. Where does the rest go?`,
  trotzdem: 'Spread it anyway', trotzdemText: 'Illegal, but cheap.', weg: 'Truck it away', wegText: 'Trucks take the rest to other villages.', abgeben: 'Keep fewer pigs', abgebenText: 'Only 170. That is what the fields can take.',
  nachbar: 'An offer from the neighbour', nachbarText: 'They have more manure than their fields can take. They will pay you to take it.',
  annehmen: 'Take the money', annehmenText: 'Your fields then get as much as the law just about allows.', ablehnen: 'Decline', ablehnenText: 'No money, no extra fertiliser.',
  regen: 'Heavy rain', regenText: 'The rain washes soil and fertiliser from the fields into the river.',
  streifen: 'Plant a buffer strip', streifenText: 'Costs some farmland. Shrubs hold back much of the fertiliser.', rand: 'Farm right up to the bank', randText: 'Full harvest, but no protection.',
  brunnen: 'The well is over the limit', brunnenText: x => `${x} mg of nitrate per litre, and the limit is 50. You cannot see or taste it. It is most dangerous for babies.`,
  filter: 'Treat the water', filterText: 'This can make drinking water up to 45% more expensive.', runter: 'Keep fewer pigs', runterText: 'The soil needs years to recover.',
  ohne: 'without pigs', mit: n => `${n} pigs`,
  zFutter: 'Land for the meat (ha)', zFleisch: 'Meat for people', zNitrat: 'Nitrate in the well (mg/l)',
  streifenTest: 'Both glasses look the same. Only the test strip shows the difference.', grenze: 'Limit: 50 mg/l',
  statt: 'Without pigs, that meat is missing. On average, the same protein from tofu causes <b>only a twelfth of the nutrient pollution</b> in water.',
  echt: 'Not a game: from 2020 to 2022, <b>one in four monitoring sites</b> in Germany’s EU nitrate network was above the limit.',
  hWeg: 'The rest of your manure now lies on fields in other villages.', hWegG: 'In the other village, the rest of the manure is trucked away.', hFilter: 'The tap water is treated, and everyone pays more for it.', hRunter: 'You keep fewer pigs now, but the soil will release nitrate for years to come.', hAnnehmen: 'Your fields carry the neighbour’s manure.',
  duErgebnis: (l, w) => `saves about <b>${l} litres of water</b> a year. That is ${w} full bathtubs.`,
  rezept: 'Try it tonight: lentil bolognese', rezeptZeit: '30 minutes, serves 2',
  rezeptListe: ['Finely chop 1 onion, 1 carrot and 2 garlic cloves and fry them in 2 tbsp olive oil.', 'Add 1 tbsp tomato paste and fry briefly.', 'Add 120 g red lentils, 400 g chopped tomatoes and 200 ml water, and simmer for 15 minutes.', 'Season with salt, pepper, oregano and a dash of soy sauce. Serve with 200 g pasta.'],
  teilenText: 'Same river, two decisions, ten years later.', teilenKopf: ['Same river, two paths,', 'ten years later'], quelleKurz: 'Nitrate: game model, legal limit 50 mg/l',
  quellenText: `<p>Manure: one fattening place produces 12.2 kg of nitrogen a year, and 20% of it is lost in the barn and in storage. German law allows an average of 170 kg per hectare from organic fertiliser (<a href="https://www.gesetze-im-internet.de/d_v_2017/anlage_1.html" target="_blank" rel="noopener">Düngeverordnung</a>, in German). That works out at about 170 pigs on ten hectares.</p>
<p>Nitrate levels and the river are a game model. How fast nitrate reaches a real well depends on soil, rain and plants. The limit of 50 mg/l is real, and so is <a href="https://www.bundesumweltministerium.de/fileadmin/Daten_BMU/Download_PDF/Binnengewaesser/nitratbericht_2024_bf.pdf" target="_blank" rel="noopener">the share of 25.6% of sites above it</a>. The network mainly measures where farming affects the groundwater. Drinking water is monitored and almost always meets the limit, if necessary after treatment or blending.</p>
<p>Costs: in affected regions, drinking water could become 32 to 45% more expensive (<a href="https://www.umweltbundesamt.de/en/press/pressinformation/too-much-fertiliser-drinking-water-could-become" target="_blank" rel="noopener">German Environment Agency 2017</a>). Buffer strips hold back up to 70% of nutrients (<a href="https://www.umweltbundesamt.de/themen/wasser/fluesse/verbesserungsmassnahmen/gewaesserrandstreifen-zwischen-anspruch-realitaet" target="_blank" rel="noopener">German Environment Agency</a>), and the game assumes 50%.</p>
<p>“Meat for people” means 50 g of protein a day, all of it from pork. Land (10.7 m²), water use and nutrients are global averages per 100 g of protein from <a href="https://ourworldindata.org/environmental-impacts-of-food" target="_blank" rel="noopener">Our World in Data</a> (CC BY), based on Poore and Nemecek, 2018: tofu 93 litres, pork 1,110 litres. A meal here has 25 g of protein, and a bathtub holds 150 litres.</p>
<p>If you eat fully vegan, you also need vitamin B12.</p>`,
} };
