const L = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, B = 'https://www.landwirtschaft.de/tier-und-pflanze/tier/rinder/';
const KALB = B + 'was-passiert-mit-den-kaelbern-von-milchkuehen', OHNE = B + 'gibt-die-kuh-auch-ohne-kalb-milch', HALT = B + 'wie-werden-milchkuehe-gehalten', RUF = 'https://www.landwirtschaft.de/infothek/fragen-sie-einen-landwirt/bereits-beantwortete-fragen/ruft-die-kuh-nach-der-trennung-von-ihrem-kalb-nach-dem-kaelbchen',
  LKV = 'https://www.lkv.bayern.de/wp-content/uploads/2024/12/Abgangsalter-und-Nutzungsdauer-2024.pdf', ALT = 'https://www.cambridge.org/core/product/EF3D233CB84CE8AE36769A1966C67C34/core-reader', MAC = 'https://doi.org/10.5713/ab.22.0257', MIV = 'https://milchindustrie.de/wp-content/uploads/2026/04/ProkopfDeutschland_Mopro_2019-2025_Homepage.pdf',
  OWID = 'https://ourworldindata.org/grapher/environmental-footprint-milks', BFR = 'https://www.bfr.bund.de/cm/343/tierschutzgerechte_bolzenschussbetaeubung.pdf';
export const MILCH = {
de: {
  titel: 'Ein Glas Milch', unter: 'Berta hat gerade ein Kalb bekommen. Für wen ist ihre Milch?',
  geburt: 'Hilf dem Kalb auf die Beine', geburtText: 'Berta hat gerade ihr erstes Kalb geboren. Es will aufstehen und trinken. Tippe es an.', helfen: 'Dem Kalb helfen',
  wem: 'Wem gehört die Milch?', wemText: 'Eine Kuh gibt nur Milch, wenn sie ein Kalb geboren hat. Das Dorf möchte Bertas Milch trinken.',
  trennen: 'Jetzt trennen', trennenText: 'So machen es die meisten Höfe, schon nach wenigen Stunden.', spaeter: 'In drei Monaten trennen', spaeterText: 'Das Kalb darf erst trinken. Die beiden gewöhnen sich aneinander.',
  hafer: 'Zusammen lassen', haferText: 'Die Milch bleibt beim Kalb. Das Dorf trinkt Haferdrink.',
  schluss: 'Keine Kuhmilch mehr', schlussText: 'Alle Tiere bleiben und behalten ihre Kälber. Das Dorf trinkt Haferdrink.',
  ruft: 'Sie bekommt keine Antwort', ruftText: 'Manche Kühe beruhigen sich nach der Trennung schnell, andere rufen lange. Ihr Kalb bekommt jetzt den Eimer, das Dorf bekommt die Milch.',
  ruftSpaet: 'Sie bekommt keine Antwort', ruftSpaetText: 'Je länger sie zusammen waren, desto schwerer ist der Abschied. In einer Studie riefen Kühe nach rund 100 gemeinsamen Tagen <b>dreimal so viel</b> wie nach einem Tag.',
  bulle: 'Das Kalb ist ein Junge', bulleText: 'Er wird nie Milch geben, und seine Rasse setzt wenig Fleisch an. Der Hof kann ihn nicht brauchen. Was wird aus ihm?',
  mast: 'An einen Mastbetrieb verkaufen', mastText: 'Ab 28 Tagen erlaubt, oft geht es in die Niederlande. Geschlachtet wird er mit etwa acht Monaten.', hof: 'Selbst mästen', hofText: 'Er bleibt hier. Geschlachtet wird er mit ein bis zwei Jahren.',
  berta: 'Berta ist fast sechs', bertaText: 'Vier Kälber hat sie geboren, keines durfte bei ihr bleiben. Jetzt wird sie nicht mehr trächtig, und die Milch geht zurück. Kühe können rund 20 Jahre alt werden.',
  schlachten: 'Zum Schlachthof', schlachtenText: 'So endet es für fast jede Milchkuh. Eine junge nimmt ihren Platz ein.', gnade: 'Nur Berta behalten', gnadeText: 'Sie darf alt werden. Die anderen nicht.',
  glocke: 'Ihre Glocke bekommt die Nächste', glockeText: 'Ein Bolzen schlägt durch ihren Schädel und betäubt sie. Dann blutet sie aus. Berta wurde nicht einmal sechs Jahre alt.',
  kaffee: 'Und im Kaffee?', kaffeeText: 'Im Dorfcafé flockt der erste Versuch. Womit klappt es besser?', schaum: 'Haferdrink „Barista“', schaumText: 'Schäumt gut und flockt selten.', soja: 'Sojadrink', sojaText: 'Fast so viel Eiweiß wie Kuhmilch. Den Kaffee kurz abkühlen lassen.',
  getrennt: 'Kälber getrennt', getoetet: 'geschlachtet', co2Kurz: 'CO₂ Trinkmilch', mitKuh: 'mit Kuhmilch', ohneKuh: 'mit Haferdrink', kuhmilch: 'Kuhmilch', haferdrink: 'Haferdrink',
  zGlas: 'Im Glas', zKaelber: 'getrennte Kälber', zRinder: 'geschlachtete Rinder', zCo2: 'CO₂ der Trinkmilch',
  jedes: 'Damit eine Kuh Milch gibt, bekommt sie im Schnitt <b>etwa jedes Jahr ein Kalb</b>. Die meisten werden wenige Stunden nach der Geburt getrennt, auch auf vielen Bio-Höfen.',
  alter: 'Milchkühe könnten rund 20 Jahre alt werden. In Bayern sind sie im Schnitt <b>5,8 Jahre</b> alt, wenn sie den Hof verlassen, meist zum Schlachten.',
  hSpaeter: 'Dein Kalb durfte drei Monate bei Berta bleiben. Getrennt wurden sie trotzdem.', hHof: 'Den Jungen hast du behalten. Geschlachtet wurde er später.', hGnade: 'Berta lebt noch. Für ihren Platz im Stall kam eine junge Kuh.', hHafer: 'Bertas Kalb ist bei ihr groß geworden.', hWechsel: 'Seit deiner Entscheidung bleiben die Kälber bei ihren Müttern.', hRechnung: 'Vier Kühe je 100 Menschen: Darin stecken auch Käse, Butter und Joghurt.',
  duIntro: '', duFrage: n => n === 1 ? 'Ein Glas Haferdrink statt Kuhmilch pro Woche' : `${n} Gläser Haferdrink statt Kuhmilch pro Woche`,
  duErgebnis: (c, m) => `sparen im Jahr etwa <b>${c} kg CO₂</b> und <b>${m} m² Weide und Acker</b>.`,
  rezept: 'Probier es heute Abend: heiße Schokolade', rezeptZeit: '5 Minuten, 2 Personen',
  rezeptListe: ['400 ml Haferdrink langsam erhitzen, nicht kochen.', '2 EL Kakao, 1 EL Zucker und eine Prise Salz einrühren.', '40 g dunkle Schokolade ohne Milch darin schmelzen.', 'Mit dem Schneebesen schaumig schlagen und mit Zimt bestreuen.'],
  teilenText: 'Eine Kuh gibt nur Milch, wenn sie ein Kalb geboren hat. Was passiert mit ihm?', teilenKopf: ['Gleiches Dorf,', 'zwei Gläser'], quelleKurz: 'BZL, LKV Bayern, Our World in Data',
  quellenText: `<p>Kühe und Kälber: In Deutschland leben rund 3,6 Millionen Milchkühe (${L(HALT, 'Bundesinformationszentrum Landwirtschaft, BZL')}), also etwa vier je 100 Menschen. Ein Teil ihrer Milch wird exportiert. Eine Kuh bekommt etwa jedes Jahr ein Kalb und gibt ohne Kalb keine Milch (${L(OHNE, 'BZL')}).</p>
<p>Trennung meist nach wenigen Stunden, Transport im Inland ab 28 Tagen, wichtigster Abnehmer sind die Niederlande. Kalbfleisch stammt von Tieren mit sieben bis acht Monaten, die meisten Kälber werden bis zu einem Alter von ein bis zwei Jahren gemästet (${L(KALB, 'BZL')}).</p>
<p>Rufen: Eine Milchbäuerin beschreibt, dass sich Kühe bei früher Trennung meist schnell beruhigen, bei später eher suchen und rufen (${L(RUF, 'BZL, Fragen Sie einen Landwirt')}). Dreimal so viele Rufe nach rund 100 Tagen: kleine Studie mit zwölf Paaren (${L(MAC, 'Mac u. a. 2023')}, über PubMed).</p>
<p>Alter: 5,8 Jahre beim Abgang, davon 3,4 bis 3,5 Jahre mit Milch, bei Fleckvieh und Schwarzbunten (${L(LKV, 'LKV Bayern 2024')}). Natürliche Lebenserwartung rund 20 Jahre (${L(ALT, 'De Vries und Marcondes 2020')}). Betäubung mit dem Bolzenschuss, danach Ausbluten: ${L(BFR, 'Bundesinstitut für Risikobewertung')}.</p>
<p>Spielrechnung: vier Kühe, je ein Kalb im Jahr. Gut eines der vier Kälber ersetzt eine geschlachtete Kuh, die anderen werden gemästet und geschlachtet.</p>
<p>CO₂ und Fläche: weltweite Durchschnittswerte je Liter, Kuhmilch 3,15 kg und 8,95 m², Haferdrink 0,90 kg und 0,76 m² (${L(OWID, 'Our World in Data')}, CC BY, nach Poore und Nemecek, 2018). Milch aus Deutschland liegt oft darunter. Gerechnet ist nur die Trinkmilch, 45,1 kg je Mensch im Jahr 2025 (${L(MIV, 'Milchindustrie-Verband')}).</p>
<p>Haferdrink hat weniger Eiweiß als Kuhmilch. Nimm am besten einen mit Calcium. Wer ganz vegan isst, braucht zusätzlich Vitamin B12. Babys brauchen Muttermilch oder Säuglingsnahrung.</p>`,
},
en: {
  titel: 'One Glass of Milk', unter: 'Bella has just had a calf. Who is her milk for?',
  geburt: 'Help the calf to its feet', geburtText: 'Bella has just given birth to her first calf. It wants to stand up and drink. Tap it.', helfen: 'Help the calf',
  wem: 'Whose milk is it?', wemText: 'A cow only gives milk after she has had a calf. The village would like to drink Bella’s milk.',
  trennen: 'Separate them now', trennenText: 'Most farms do this within a few hours.', spaeter: 'Separate in three months', spaeterText: 'The calf gets to drink first. The two grow attached.',
  hafer: 'Keep them together', haferText: 'The milk stays with the calf. The village drinks oat drink.',
  schluss: 'No more cow’s milk', schlussText: 'All the animals stay and keep their calves. The village drinks oat drink.',
  ruft: 'Nobody answers her', ruftText: 'Some cows settle quickly after separation, others keep calling. Her calf now gets a bucket, and the village gets the milk.',
  ruftSpaet: 'Nobody answers her', ruftSpaetText: 'The longer they were together, the harder the parting. In one study, cows called <b>three times as much</b> after about 100 days together as after one day.',
  bulle: 'The calf is a boy', bulleText: 'He will never give milk, and his breed grows little meat. The farm has no use for him. What happens to him?',
  mast: 'Sell him for fattening', mastText: 'Legal from 28 days old, often to the Netherlands. He is slaughtered at about eight months.', hof: 'Fatten him here', hofText: 'He stays. He is slaughtered at one to two years old.',
  berta: 'Bella is almost six', bertaText: 'She has had four calves, and none could stay with her. Now she no longer gets pregnant, and her milk is drying up. Cows can live to about 20.',
  schlachten: 'To the slaughterhouse', schlachtenText: 'This is how it ends for almost every dairy cow. A young one takes her place.', gnade: 'Keep only Bella', gnadeText: 'She gets to grow old. The others do not.',
  glocke: 'The next cow gets her bell', glockeText: 'A bolt is shot through her skull to stun her. Then she is bled out. Bella did not even live to be six.',
  kaffee: 'What about coffee?', kaffeeText: 'At the village café, the first attempt curdles. What works better?', schaum: 'Barista oat drink', schaumText: 'Froths well and rarely curdles.', soja: 'Soy drink', sojaText: 'Almost as much protein as cow’s milk. Let the coffee cool a little.',
  getrennt: 'Calves taken', getoetet: 'slaughtered', co2Kurz: 'Milk CO₂', mitKuh: 'with cow’s milk', ohneKuh: 'with oat drink', kuhmilch: 'Cow’s milk', haferdrink: 'Oat drink',
  zGlas: 'In the glass', zKaelber: 'calves separated', zRinder: 'cattle slaughtered', zCo2: 'CO₂ from drinking milk',
  jedes: 'To give milk, a cow has <b>about one calf every year</b> on average. Most are separated within hours of birth, on many organic farms too.',
  alter: 'Dairy cows could live to about 20. In Bavaria they are <b>5.8 years</b> old on average when they leave the farm, usually for slaughter.',
  hSpaeter: 'Your calf got three months with Bella. They were still separated.', hHof: 'You kept the boy. He was slaughtered later.', hGnade: 'Bella is still alive. A young cow took her place in the barn.', hHafer: 'Bella’s calf grew up beside her.', hWechsel: 'Since your decision, calves stay with their mothers.', hRechnung: 'Four cows per 100 people also covers cheese, butter and yoghurt.',
  duIntro: '', duFrage: n => n === 1 ? 'One glass of oat drink instead of cow’s milk a week' : `${n} glasses of oat drink instead of cow’s milk a week`,
  duErgebnis: (c, m) => `saves about <b>${c} kg of CO₂</b> and <b>${m} m² of pasture and cropland</b> a year.`,
  rezept: 'Try it tonight: hot chocolate', rezeptZeit: '5 minutes, serves 2',
  rezeptListe: ['Slowly heat 400 ml oat drink without boiling it.', 'Stir in 2 tbsp cocoa, 1 tbsp sugar and a pinch of salt.', 'Melt 40 g dairy-free dark chocolate in it.', 'Whisk until frothy and dust with cinnamon.'],
  teilenText: 'A cow only gives milk after she has had a calf. What happens to the calf?', teilenKopf: ['Same village,', 'two glasses'], quelleKurz: 'BZL, LKV Bayern, Our World in Data',
  quellenText: `<p>Cows and calves: Germany has around 3.6 million dairy cows (${L(HALT, 'Federal Information Centre for Agriculture, BZL')}), about four per 100 people. Some of their milk is exported. A cow has about one calf a year and gives no milk without one (${L(OHNE, 'BZL')}).</p>
<p>Calves are usually separated within hours, may be transported within Germany from 28 days of age, and the Netherlands is the main buyer. Veal comes from animals aged seven to eight months; most calves are fattened until they are one to two years old (${L(KALB, 'BZL')}).</p>
<p>Calling: a dairy farmer explains that cows usually settle quickly after early separation, but search and call more after a later one (${L(RUF, 'BZL, Ask a Farmer')}). Three times as many calls after about 100 days: a small study of twelve pairs (${L(MAC, 'Mac et al. 2023')}, via PubMed).</p>
<p>Age: 5.8 years on leaving the farm, 3.4 to 3.5 of them giving milk, for Fleckvieh and Holsteins (${L(LKV, 'LKV Bayern 2024')}). Natural life expectancy about 20 years (${L(ALT, 'De Vries and Marcondes 2020')}). Captive bolt stunning followed by bleeding: ${L(BFR, 'German Federal Institute for Risk Assessment')}.</p>
<p>Game calculation: four cows, one calf each per year. Just over one of the four calves replaces a slaughtered cow, the others are fattened and slaughtered.</p>
<p>CO₂ and land: global averages per litre, cow’s milk 3.15 kg and 8.95 m², oat drink 0.90 kg and 0.76 m² (${L(OWID, 'Our World in Data')}, CC BY, based on Poore and Nemecek, 2018). Milk from Germany is often lower. Only drinking milk is counted, 45.1 kg per person in 2025 (${L(MIV, 'German Dairy Association')}).</p>
<p>Oat drink has less protein than cow’s milk. Choose one with added calcium. If you eat fully vegan, you also need vitamin B12. Babies need breast milk or infant formula.</p>`,
} };
