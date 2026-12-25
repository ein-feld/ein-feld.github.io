// Gibt nur ein-feld.html im eigenen WLAN frei und zeigt einen QR-Code dafür.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import qr from 'qrcode-terminal';
const PORT = 8080, datei = new URL('./ein-feld.html', import.meta.url);
const netze = Object.entries(networkInterfaces()).flatMap(([n, l]) => l.filter(a => a.family === 'IPv4' && !a.internal).map(a => [n, a.address]));
const ip = (netze.find(([n]) => /wlan|wi-?fi/i.test(n)) ?? netze[0])?.[1];
if (!ip) { console.log('Kein Netzwerk gefunden.'); process.exit(1); }
createServer(async (q, a) => {
  if (q.url.split('?')[0] !== '/') { a.writeHead(404).end(); return; }
  a.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(await readFile(datei));
  console.log(new Date().toLocaleTimeString('de-DE'), 'Spiel geladen von', q.socket.remoteAddress);
}).on('error', e => { console.log(e.code === 'EADDRINUSE' ? 'Läuft schon in einem anderen Fenster.' : e.message); process.exit(1); })
  .listen(PORT, ip, () => { console.log(`\nMit dem Handy im selben WLAN scannen oder eintippen:  http://${ip}:${PORT}\n`); qr.generate(`http://${ip}:${PORT}`, { small: true }); console.log('Zum Beenden dieses Fenster schließen.\n'); });
