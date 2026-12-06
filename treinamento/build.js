const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const f of ['claude-gpt','muse']) {
    const p = await b.newPage();
    await p.goto('file://' + __dirname + '/' + f + '.html');
    await p.pdf({ path: __dirname + '/Treinamento-Ambimulty-de-IA-' + f + '.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
    await p.close();
  }
  await b.close();
})();
