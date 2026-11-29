// Gera a página de vendas dos produtos novos (v73): todos os produtos de gerar.js, exceto o Lockfresh.
// Uso: node paginas/gerar-vendas.js [pasta_de_saida]   (padrão: paginas/v73)

const fs = require('fs');
const path = require('path');
const { PRODUCTS, esc, ARROW, STEP_ICONS, CSS } = require('./gerar.js');

const EXCLUIDOS = ['lockfresh'];

const SALES_CSS = `
.prod{padding:88px 20px;border-top:1px solid rgba(244,243,238,.15)}
.prod.alt{background:var(--cream);color:var(--ink)}
.prod-in{max-width:1180px;margin:0 auto}
.kick{display:inline-block;font-size:.75rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;opacity:.75;margin-bottom:18px}
.prod h2{font-size:clamp(2.6rem,9vw,6rem);font-weight:900;text-transform:uppercase;letter-spacing:-.035em;line-height:.92}
.prod h2 .pill{display:inline-block;background:var(--lime);color:var(--ink);border-radius:999px;padding:.04em .34em .08em;margin-top:.14em}
.prod .lead{font-size:1.05rem;max-width:560px;margin:24px 0 32px;opacity:.9}
.prod .feat{padding:0 0 40px;margin:0}
.prod-buy{display:flex;align-items:center;gap:24px;flex-wrap:wrap;margin-bottom:64px}
.prod-price{font-size:2rem;font-weight:900;font-variant-numeric:tabular-nums}
.prod-price.tbd{font-size:1.1rem;opacity:.7}
.prod-price s{font-size:.9rem;font-weight:600;opacity:.6;margin-left:8px}
.alt .feat div{border-color:rgba(14,15,12,.2)}
.alt .btn{background:var(--ink);color:var(--cream)}
.alt .btn:hover{background:var(--dark2);color:var(--cream);box-shadow:0 14px 30px -12px rgba(14,77,44,.5)}
.prod .step{border-color:rgba(244,243,238,.35)}
.prod .step p{color:rgba(244,243,238,.75)}
.alt .step{border-color:var(--ink)}
.alt .step p{color:var(--mut)}
.prod .grid4{gap:0 32px}
.prod .step{padding:24px 0 36px}
.prod .ic{width:60px;height:60px;margin-bottom:22px}
.prod .ic svg{width:24px;height:24px}
.prod-steps-title{font-size:.8rem;font-weight:800;text-transform:uppercase;letter-spacing:.14em;margin-bottom:8px;opacity:.7}
`;

const MARQ_GROUP = '<span>Free delivery across Great Britain</span><span class="dot">●</span><span>New drops</span><span class="dot">●</span>';

function section(p, i) {
  const alt = i % 2 === 1 ? ' alt' : '';
  const features = p.feats.map(([big, label]) => `<div><strong>${esc(big)}</strong><span>${esc(label)}</span></div>`).join('');
  const steps = p.steps.map(([t, d], j) =>
    `<div class="step"><div class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${STEP_ICONS[j]}</svg></div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`
  ).join('');
  const target = p.url === '#' ? '' : ' target="_blank" rel="noopener"';
  const headline = p.headline.map(esc).join('<br>');
  return `
  <section class="prod${alt}" id="${esc(p.slug)}">
    <div class="prod-in">
      <span class="kick">0${i + 1} · ${esc(p.name)}</span>
      <h2 class="rv">${headline}<br><span class="pill">${esc(p.pill)}</span></h2>
      <p class="lead rv">${esc(p.lead)}</p>
      <div class="feat rv">${features}</div>
      <div class="prod-buy rv">
        <span class="prod-price" data-slug="${esc(p.slug)}">…</span>
        <a class="btn" href="${esc(p.url)}"${target}>Get ${esc(p.name)} ${ARROW}</a>
      </div>
      <div class="prod-steps-title">Four steps. Done.</div>
      <div class="grid4">${steps}</div>
    </div>
  </section>`;
}

const SALES_SCRIPT = `
(function(){
  document.documentElement.classList.add('js');
  var CFG = { productsKey:'planilha-ambimulty-v4', rateKey:'amb-rate', defaultRate:0.74, defaultMarkup:3.0 };
  function read(k){ try{ return JSON.parse(localStorage.getItem(k)||'null') }catch(e){ return null } }
  function fromPlanilha(name){
    var d = read(CFG.productsKey); if(!d || !Array.isArray(d.products)) return null;
    var rate = (read(CFG.rateKey)||{}).rate || CFG.defaultRate;
    var markup = (d.config && d.config.markup) || CFG.defaultMarkup;
    var key = name.trim().toLowerCase();
    var p = d.products.find(function(x){ return x && typeof x.nome==='string' && x.nome.trim().toLowerCase()===key });
    if(!p) return null;
    var custom = p.custom && Number(p.pf)>0 ? Number(p.pf) : 0;
    var sug = ((Number(p.ca)||0)+(Number(p.fa)||0))*rate*markup;
    var v = custom || sug; return v>0 ? v : null;
  }
  window.DROPS.forEach(function(p){
    var el = document.querySelector('.prod-price[data-slug="'+p.slug+'"]');
    var value = fromPlanilha(p.name);
    if(value !== null){ el.textContent = '£' + value.toFixed(2); return }
    if(p.price){
      el.textContent = '£' + p.price.toFixed(2);
      if(p.was){ var s = document.createElement('s'); s.textContent = '£' + p.was.toFixed(2); el.appendChild(s) }
      return;
    }
    el.textContent = 'Price TBC'; el.classList.add('tbd');
  });
  var els = document.querySelectorAll('.rv');
  if(!('IntersectionObserver' in window)){ els.forEach(function(e){ e.classList.add('in') }); return }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target) } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(function(e){ io.observe(e) });
})();
`;

function salesPage(list) {
  const group = MARQ_GROUP;
  const sections = list.map(section).join('');
  const data = list.map(p => ({ slug: p.slug, name: p.name, price: p.price, was: p.was }));
  const first = list[0] ? list[0].slug : '';
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>New drops · Ambimulty</title>
<meta name="description" content="New drops from Ambimulty. Free delivery across Great Britain.">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet">
<style>${CSS}${SALES_CSS}</style>
</head>
<body>

<div class="marq" aria-hidden="true"><div class="marq-track">${group.repeat(6)}${group.repeat(6)}</div></div>

<header class="top">
  <a class="logo" href="#" aria-label="ambimulty">
    <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 4 17v19h32V17L20 4Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 30c-5-2-7-6-6-11 4 1 7 4 6 11Zm0 0c3-4 6-6 9-6-1 4-4 6-9 6Z" fill="#CFF36A"/></svg>
    ambimulty
  </a>
</header>

<main>
  <section class="hero">
    <h1 class="rv">Four new drops.<br><span class="pill">Pick yours now.</span></h1>
    <p class="lead rv" style="--d:120ms">Popshot, Mistwell, PageGlow and LumiFold. Everyday problems, solved by one product each. Free delivery across Great Britain.</p>
    <a class="btn rv" style="--d:200ms" href="#${esc(first)}">See the drops ${ARROW}</a>
  </section>

  ${sections}

  <section class="close rv">
    <h2>Don't miss it.</h2>
    <p>Free delivery across Great Britain. Choose your drop and get it today.</p>
    <a class="btn" href="#${esc(first)}">Back to the top ${ARROW}</a>
  </section>
</main>

<footer>© Ambimulty · Prices subject to change without notice.</footer>

<script>window.DROPS = ${JSON.stringify(data)};</script>
<script>${SALES_SCRIPT}</script>
</body>
</html>
`;
}

const OUT_DIR = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, 'v73');
fs.mkdirSync(OUT_DIR, { recursive: true });
const file = path.join(OUT_DIR, 'index.html');
fs.writeFileSync(file, salesPage(PRODUCTS.filter(p => !EXCLUIDOS.includes(p.slug))));
console.log('gerado:', file);
