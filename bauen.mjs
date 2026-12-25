// Baut alles in eine einzige Datei: ein-feld.html
// node bauen.mjs online: legt zusätzlich den Ordner online/ an, so wie er ins Internet kommt
import { build } from 'esbuild';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'inline', charset: 'utf8' });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
const [html, css] = await Promise.all([readFile('src/seite.html', 'utf8'), readFile('src/stil.css', 'utf8')]);
const seite = netz => html.replace(/<!--NETZ-->\r?\n/, () => netz).replace('/*STIL*/', () => css).replace('/*SPIEL*/', () => js);
const aus = seite('');
await writeFile('ein-feld.html', aus);
console.log('ein-feld.html', Math.round(aus.length / 1024), 'KB');
if (process.argv[2] === 'online') {
  const adresse = (process.env.ADRESSE || 'http://localhost:8080').replace(/\/+$/, '') + '/';   // GitHub setzt die echte Adresse ein
  const text = 'Kurzes Spiel über Felder, Fluss, Hitze, Eier und Milch. Du entscheidest und siehst, was daraus wird.';
  await rm('online', { recursive: true, force: true }); await mkdir('online');
  await writeFile('online/index.html', seite(`<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icon-180.png">
<meta property="og:type" content="website">
<meta property="og:title" content="Ein Feld">
<meta property="og:description" content="${text}">
<meta property="og:url" content="${adresse}">
<meta property="og:image" content="${adresse}vorschau.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Eine Kuh und ihr Kalb auf einem kleinen Hof">
<meta name="twitter:card" content="summary_large_image">
`));
  await Promise.all(['icon.svg', 'icon-180.png', 'vorschau.jpg'].map(d => copyFile('netz/' + d, 'online/' + d)));
  console.log('online/ fertig für', adresse);
}
