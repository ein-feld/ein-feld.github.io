// Impressum und Datenschutzhinweis (Entwurf, keine Rechtsberatung). Name und Anschrift stehen absichtlich NICHT hier,
// denn das Repository ist öffentlich: bauen.mjs setzt sie für die Online-Fassung aus anschrift.txt oder dem Geheimnis IMPRESSUM ein.
/* global ANSCHRIFT */
const sicher = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const A = typeof ANSCHRIFT === 'undefined' ? null : ANSCHRIFT;
const luecke = s => `<mark>[${s}]</mark>`;
const wer = (name, strasse, ort, mail) => A
  ? { name: sicher(A.name), ort: A.ort.map(sicher).join('<br>'), mail: `<a href="mailto:${sicher(A.mail)}">${sicher(A.mail)}</a>` }
  : { name: luecke(name), ort: `${luecke(strasse)}<br>${luecke(ort)}`, mail: luecke(mail) };
const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const PAGES = 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection', GITHUB = 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement';
const D = wer('Vorname Nachname', 'Straße und Hausnummer', 'PLZ und Ort', 'E-Mail-Adresse'), E = wer('first and last name', 'street and number', 'postcode and city', 'email address');

export const RECHT = {
de: {
  impressum: 'Impressum', datenschutz: 'Datenschutz', zu: 'Schließen',
  impressumText: `<h2>Impressum</h2>
<p>${D.name}<br>${D.ort}<br>Deutschland</p>
<p>E-Mail: ${D.mail}</p>
<p>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV: ${D.name}, Anschrift wie oben.</p>
<p>„Ein Feld“ ist ein privates Projekt. Es kostet nichts, zeigt keine Werbung und verdient kein Geld.</p>`,
  datenschutzText: `<h2>Datenschutz</h2>
<p><b>Kurz gesagt:</b> Das Spiel selbst sammelt nichts über dich. Es setzt keine Cookies, speichert nichts auf deinem Gerät, zählt keine Besuche und lädt nichts von anderen Seiten nach. Deine Entscheidungen im Spiel bleiben auf deinem Gerät.</p>
<h3>Wer verantwortlich ist</h3>
<p>${D.name}<br>${D.ort}<br>Deutschland<br>E-Mail: ${D.mail}</p>
<h3>Was beim Öffnen passiert</h3>
<p>Das Spiel liegt bei GitHub Pages, einem Dienst von GitHub (GitHub B.V., Prins Bernhardplein 200, 1097 JB Amsterdam, Niederlande, und GitHub, Inc., 88 Colin P. Kelly Jr. St., San Francisco, USA). Damit es bei dir ankommt, muss dein Browser GitHub deine IP-Adresse mitteilen. GitHub speichert sie ${link(PAGES, 'nach eigenen Angaben aus Sicherheitsgründen')}. Ich selbst bekomme diese Daten nicht zu sehen.</p>
<p>Rechtsgrundlage ist Art. 6 Abs. 1 Buchst. f DSGVO. Das berechtigte Interesse ist, das Spiel sicher und zuverlässig bereitzustellen. Ohne IP-Adresse lässt sich keine Internetseite aufrufen. Eine automatisierte Entscheidung oder ein Profil gibt es nicht.</p>
<p>Wie lange GitHub die IP-Adresse aufbewahrt, legt GitHub fest. Eine genaue Frist für GitHub Pages wird dort nicht genannt. Daten können in die USA gelangen. GitHub ist nach eigenen Angaben nach dem EU-US-Datenschutzrahmen zertifiziert, für den ein Angemessenheitsbeschluss der EU-Kommission gilt. Mehr dazu in der ${link(GITHUB, 'Datenschutzerklärung von GitHub')} (englisch).</p>
<h3>Bild teilen und Links</h3>
<p>Das Bild zum Teilen entsteht auf deinem Gerät. Es wird nur verschickt, wenn du selbst eine App dafür auswählst. Die Links zu den Quellen führen auf fremde Seiten. Dort gelten deren eigene Regeln.</p>
<h3>Wenn du mir schreibst</h3>
<p>Dann nutze ich deine Adresse und deine Nachricht nur, um zu antworten (Art. 6 Abs. 1 Buchst. f DSGVO), und lösche beides, sobald das Anliegen erledigt ist und keine gesetzliche Pflicht zum Aufbewahren besteht.</p>
<h3>Deine Rechte</h3>
<p>Du kannst Auskunft über deine Daten verlangen, sie berichtigen, löschen oder ihre Verarbeitung einschränken lassen und, soweit die Voraussetzungen vorliegen, deine Daten übertragen lassen. Schreib dafür an die Adresse oben.</p>
<p><b>Du kannst der Verarbeitung nach Art. 6 Abs. 1 Buchst. f DSGVO jederzeit widersprechen, aus Gründen, die sich aus deiner besonderen Situation ergeben.</b></p>
<p>Außerdem kannst du dich bei einer Datenschutzbehörde beschweren, zum Beispiel bei der an deinem Wohnort. Eine ${link('https://www.bfdi.bund.de/DE/Service/Anschriften/Laender/Laender-node.html', 'Liste der Behörden')} gibt es beim Bundesbeauftragten für den Datenschutz.</p>
<p class="leise">Stand: Dezember 2026</p>`,
},
en: {
  impressum: 'Legal notice', datenschutz: 'Privacy', zu: 'Close',
  impressumText: `<h2>Legal notice</h2>
<p>${E.name}<br>${E.ort}<br>Germany</p>
<p>Email: ${E.mail}</p>
<p>Responsible for the content under section 18 (2) of the German Interstate Media Treaty (MStV): ${E.name}, address as above.</p>
<p>“One Field” is a private project. It is free, shows no ads and makes no money.</p>`,
  datenschutzText: `<h2>Privacy</h2>
<p><b>In short:</b> The game itself collects nothing about you. It sets no cookies, stores nothing on your device, does not count visits and loads nothing from other sites. Your decisions in the game stay on your device.</p>
<h3>Who is responsible</h3>
<p>${E.name}<br>${E.ort}<br>Germany<br>Email: ${E.mail}</p>
<h3>What happens when you open the game</h3>
<p>The game is hosted on GitHub Pages, a service of GitHub (GitHub B.V., Prins Bernhardplein 200, 1097 JB Amsterdam, Netherlands, and GitHub, Inc., 88 Colin P. Kelly Jr. St., San Francisco, USA). To deliver it to you, GitHub needs your IP address. GitHub logs and stores it, ${link(PAGES, 'by its own account for security purposes')}. I never see this data myself.</p>
<p>The legal basis is Art. 6 (1) (f) GDPR. The legitimate interest is providing the game safely and reliably. No website can be opened without an IP address. There is no automated decision-making and no profiling.</p>
<p>GitHub decides how long it keeps the IP address. It does not state an exact period for GitHub Pages. Data may be transferred to the USA. GitHub says it is certified under the EU-U.S. Data Privacy Framework, which is covered by an adequacy decision of the European Commission. More in the ${link(GITHUB, 'GitHub Privacy Statement')}.</p>
<h3>Sharing the picture and links</h3>
<p>The picture for sharing is made on your device. It is only sent if you choose an app to send it with. The source links lead to other websites, which have their own rules.</p>
<h3>If you write to me</h3>
<p>I use your address and message only to reply (Art. 6 (1) (f) GDPR) and delete both once the matter is settled and no law requires me to keep them.</p>
<h3>Your rights</h3>
<p>You can ask for access to your data, have it corrected, deleted or its processing restricted and, where the conditions are met, have it transferred. Write to the address above.</p>
<p><b>You can object to processing based on Art. 6 (1) (f) GDPR at any time, on grounds relating to your particular situation.</b></p>
<p>You can also complain to a data protection authority, for example the one where you live. Here is a ${link('https://www.edpb.europa.eu/about-edpb/about-edpb/members_en', 'list of authorities in Europe')}.</p>
<p class="leise">Last updated: December 2026</p>`,
} };
