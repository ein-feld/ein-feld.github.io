// Zwei Bilder nebeneinander, Ausschnitt in voller Schärfe: node test/vergleich.mjs links.png rechts.png aus.png x y b h
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const [l, r, aus, x, y, b, h] = process.argv.slice(2), d = f => 'data:image/png;base64,' + readFileSync(f).toString('base64');
const br = await chromium.launch({ channel: 'msedge' }), s = await br.newPage({ viewport: { width: b * 2 + 8, height: +h } });
await s.setContent(`<body style="margin:0;display:flex;gap:8px;background:#fff">${[l, r].map(f => `<div style="width:${b}px;height:${h}px;background:url(${d(f)}) -${x}px -${y}px"></div>`).join('')}`);
await s.waitForTimeout(300); await s.screenshot({ path: aus }); await br.close();
