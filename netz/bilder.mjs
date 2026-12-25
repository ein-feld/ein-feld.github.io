// Macht Vorschaubild (WhatsApp und Co.) und App-Icon neu: node netz/bilder.mjs
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const icon = async () => {
  const s = await br.newPage({ viewport: { width: 180, height: 180 } });
  await s.setContent(`<style>body{margin:0}svg{width:180px;display:block}</style>${await readFile('netz/icon.svg', 'utf8')}`); await s.screenshot({ path: 'netz/icon-180.png' });
};
const vorschau = async () => {
  const s = await (await br.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1200 / 680, locale: 'de-DE' })).newPage();
  await s.goto('file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html?schnell#milch');
  await s.click('#los'); await s.click('#alle'); await s.waitForSelector('#w-trennen', { timeout: 60000 }); await s.waitForTimeout(2500);
  await s.addStyleTag({ content: `#karte,#kopf,.schild,#regler{visibility:hidden!important}
    #titelbild{position:fixed;left:290px;top:167px;width:680px;height:200px;box-sizing:border-box;padding:88px 32px 0;color:#fff;background:linear-gradient(transparent,#14261ee6 85%);font-family:Georgia,serif}
    #titelbild b{display:block;font-size:54px;line-height:1}#titelbild span{display:block;font:600 21px system-ui;margin-top:8px}` });
  await s.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div id="titelbild"><b>Ein Feld</b><span>Du entscheidest. Was wird daraus?</span></div>'));
  await s.screenshot({ path: 'netz/vorschau.jpg', type: 'jpeg', quality: 86, clip: { x: 290, y: 10, width: 680, height: 357 } });
};
await Promise.all([icon(), vorschau()]); await br.close();
