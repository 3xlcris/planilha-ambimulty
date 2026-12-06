const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + __dirname + '/guia.html');
  await p.pdf({ path: __dirname + '/Treinamento-Ambimulty-de-IA.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>',
    footerTemplate: '<div style="width:100%;font-size:7pt;font-family:Arial;color:#5b5f5b;padding:0 15mm;display:flex;justify-content:space-between"><span>Treinamento Ambimulty de IA</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>' });
  await b.close();
})();
