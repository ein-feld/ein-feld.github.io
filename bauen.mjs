// Baut alles in eine einzige Datei: ein-feld.html
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'inline', charset: 'utf8' });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
const [html, css] = await Promise.all([readFile('src/seite.html', 'utf8'), readFile('src/stil.css', 'utf8')]);
const aus = html.replace('/*STIL*/', () => css).replace('/*SPIEL*/', () => js);
await writeFile('ein-feld.html', aus);
console.log('ein-feld.html', Math.round(aus.length / 1024), 'KB');
