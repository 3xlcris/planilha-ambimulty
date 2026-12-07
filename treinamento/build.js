const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + __dirname + '/guia.html');
  const mm = 96/25.4;
  const report = await p.evaluate((mm) => Array.from(document.querySelectorAll('.pg')).map((pg, i) => {
    const top = pg.getBoundingClientRect().top;
    let maxB = 0, maxR = 0, minL = 1e9;
    pg.querySelectorAll(':scope > *:not(.foot)').forEach(e => { const r = e.getBoundingClientRect(); maxB = Math.max(maxB, r.bottom - top); maxR = Math.max(maxR, r.right - pg.getBoundingClientRect().left); minL = Math.min(minL, r.left - pg.getBoundingClientRect().left); });
    return { page: i + 1, bottom_mm: +(maxB / mm).toFixed(1), left_mm: +(minL / mm).toFixed(1), right_mm: +(maxR / mm).toFixed(1), overflow: pg.scrollHeight > pg.clientHeight + 1 };
  }), mm);
  console.log(JSON.stringify(report));
  await p.pdf({ path: __dirname + '/Treinamento-Ambimulty-de-IA.pdf', width: '210mm', height: '297mm', printBackground: true });
  await b.close();
})();
