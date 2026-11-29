// Gera uma página de produto por item, todas com a mesma estrutura.
// Uso: node paginas/gerar.js [pasta_de_saida]   (padrão: mesma pasta do script)
// Para adicionar um produto, copie um objeto de PRODUCTS e rode de novo.

const fs = require('fs');
const path = require('path');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const BAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';
const STEP_ICONS = [
  '<path d="M5 12h14M13 6l6 6-6 6"/>',
  '<path d="M6 9l6 6 6-6"/>',
  '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/>',
  '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
];

/* ===== PRODUTOS =====
   price: preço publicado na loja (usado se a planilha não tiver o produto).
   was: preço "de" riscado (opcional).
   url: link da página do produto na loja ('#' enquanto não souber).
   Textos de steps/benefícios marcados como rascunho precisam ser conferidos. */
const PRODUCTS = [
  {
    slug: 'lockfresh', name: 'Lockfresh', url: 'https://ambimulty.com/products/lock-fresh',
    price: 39.99, was: null,
    marquee: 'Stop binning your money',
    headline: ['Stop binning'], pill: 'your money.',
    lead: 'Every bag you leave open is money going in the bin. Lockfresh pulls the air out and seals it shut in seconds, so your food stays fresher for longer. In the fridge, the freezer or the cupboard.',
    closeHead: 'Every day you wait, another bag hits the bin.',
    closeText: 'Lock it in today. Free delivery across Great Britain.',
    psych: {
      title: ['Watch your money', 'go in the bin.'],
      caption: 'Same food. Same fridge. Only one of these is costing you money.',
      rows: [
        { label: 'Open bag', colors: ['#E4E07A', '#D9B65A', '#C48A4A', '#8C5A3C', '#5C3A2A', '#33241A', '#1C140E'] },
        { label: 'With Lockfresh', colors: ['#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A'] }
      ]
    },
    feats: [['5 modes', 'Dry, Wet, Vacuum, Seal or Rice'], ['LED', 'Tells you when it is finished']],
    steps: [
      ['Slide the bag in.', 'Put the open end into the sealer.'],
      ['Close the lid.', 'Press down until it clicks.'],
      ['Press a mode.', 'Dry, Wet, Vacuum, Seal or Rice.'],
      ['Done.', "The LED tells you when it's finished."]
    ]
  },
  {
    slug: 'popshot', name: 'Popshot', url: 'https://ambimulty.com/products/popshot',
    price: 12.99, was: 22.99,
    marquee: 'Open it in one shot',
    headline: ['Stop fighting', 'the cap.'], pill: 'One shot. Done.',
    lead: 'Popshot launches the bottle cap in one squeeze. No bottle opener, no grip strength. Aim, pull and it is open.',
    feats: [['4–6 m', 'Launch range (per listing)'], ['1 hand', 'Opens with one hand']],
    psych: {
      title: ['Same bottle.', 'Only one way works.'],
      caption: 'Same bottle, same party. One way means a drawer search and a struggle. The other takes one shot.',
      rows: [
        { label: 'Without Popshot', colors: ['#E4E07A', '#D9B65A', '#C48A4A', '#8C5A3C', '#5C3A2A', '#33241A', '#1C140E'] },
        { label: 'With Popshot', colors: ['#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A'] }
      ]
    },
    steps: [ // rascunho baseado nos textos das fotos da loja: conferir
      ['Load the cap.', 'Place the cap in the barrel.'],
      ['Pull the slider.', 'Pull the stretch slider back.'],
      ['Aim.', 'Point at the bottle cap.'],
      ['Press.', 'Press the switch to pop it open.']
    ]
  },
  {
    slug: 'lumifold', name: 'LumiFold', url: 'https://ambimulty.com/products/lumifold',
    price: 19.99, was: null,
    marquee: 'Three brightness levels',
    headline: ['Your desk.', 'Your light.'], pill: 'Three brightness levels.',
    lead: 'LumiFold folds down to fit your bag, opens to light the whole desk and gives your phone a place to rest. One tap for the brightness you need.',
    feats: [['10 / 50 / 100%', 'Brightness levels'], ['Foldable', 'Fits in your bag']],
    psych: {
      title: ['Same desk.', 'Only one lights it.'],
      caption: 'Same desk, same late night. Only one of these leaves you working in the dark.',
      rows: [
        { label: 'Overhead light only', colors: ['#E4E07A', '#D9B65A', '#C48A4A', '#8C5A3C', '#5C3A2A', '#33241A', '#1C140E'] },
        { label: 'With LumiFold', colors: ['#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A'] }
      ]
    },
    steps: [ // rascunho: conferir o uso da base do celular
      ['Unfold the arm.', 'Open the lamp over your desk.'],
      ['Pick your brightness.', 'Choose 10%, 50% or 100%.'],
      ['Rest your phone.', 'Set it on the base beside the light.'],
      ['Fold and go.', 'Fold it down and take it anywhere.']
    ]
  },
  {
    slug: 'mistwell', name: 'Mistwell', url: '#',
    price: null, was: null,
    marquee: 'Spray or pour',
    headline: ['Oil that goes on,', 'not all over.'], pill: 'Spray or pour.',
    lead: 'Mistwell is a 2-in-1 oil bottle: a fine mist for salads and pans, or a steady pour when you need it. Less waste, more control.',
    feats: [['2 in 1', 'Spray or pour'], ['2', 'Variants available']],
    psych: {
      title: ['Same meal.', 'Only one wastes the oil.'],
      caption: 'Same pan, same dinner. Pouring blind wastes oil every time. Mistwell gives you control.',
      rows: [
        { label: 'Pouring blind', colors: ['#E4E07A', '#D9B65A', '#C48A4A', '#8C5A3C', '#5C3A2A', '#33241A', '#1C140E'] },
        { label: 'With Mistwell', colors: ['#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A'] }
      ]
    },
    steps: [ // rascunho: conferir
      ['Fill it up.', 'Pour in your oil.'],
      ['Pick a mode.', 'Spray for a mist, pour for a stream.'],
      ['Press for the amount.', 'Control how much you use.'],
      ['Wipe and store.', 'Keep it ready for the next meal.']
    ]
  },
  {
    slug: 'pageglow', name: 'PageGlow', url: '#',
    price: null, was: null,
    marquee: 'Light right where you read',
    headline: ['One more chapter.', 'Nobody else wakes up.'], pill: 'Clip it. Light it.',
    lead: 'PageGlow clips onto your book and throws a warm, focused light exactly where you read. Rechargeable, so there are no batteries to buy.',
    feats: [['Rechargeable', 'No batteries to buy'], ['Clip-on', 'Any book, any bed']],
    psych: {
      title: ['Same book.', 'Only one lets you read.'],
      caption: 'Same book, same bed. One of these leaves you squinting in the dark.',
      rows: [
        { label: 'Reading in the dark', colors: ['#E4E07A', '#D9B65A', '#C48A4A', '#8C5A3C', '#5C3A2A', '#33241A', '#1C140E'] },
        { label: 'With PageGlow', colors: ['#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A', '#CFF36A'] }
      ]
    },
    steps: [ // rascunho: conferir
      ['Clip it on.', 'Attach it to the top of the page.'],
      ['Pick your angle.', 'Point the light where you read.'],
      ['Tap to switch on.', 'Choose your brightness.'],
      ['Recharge.', 'Charge it and read for longer.']
    ]
  }
];

const CSS = `
:root{--ink:#0E0F0C;--cream:#F4F3EE;--dark:#0B3B26;--dark2:#0E4D2C;--lime:#CFF36A;--mut:#5B5F57}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{background:var(--dark);color:var(--cream);font-family:'Inter',system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden;padding-bottom:96px;line-height:1.5}
.marq{background:var(--lime);color:var(--ink);overflow:hidden;height:44px;display:flex;align-items:center}
.marq-track{display:inline-flex;white-space:nowrap;animation:marq 24s linear infinite;font-weight:800;font-size:.8rem;text-transform:uppercase;letter-spacing:.06em}
.marq-track span{padding:0 22px}
.marq-track .dot{padding:0 4px}
@keyframes marq{to{transform:translateX(-50%)}}
.top{max-width:1180px;margin:0 auto;padding:18px 20px;display:flex;align-items:center;gap:10px}
.logo{display:flex;align-items:center;gap:8px;color:var(--cream);text-decoration:none;font-weight:600;letter-spacing:2px;font-size:1.05rem}
.logo svg{width:30px;height:30px}
.hero{max-width:1180px;margin:0 auto;padding:48px 20px 72px}
h1{font-size:clamp(2.8rem,11vw,7.2rem);font-weight:900;text-transform:uppercase;line-height:.92;letter-spacing:-.035em}
h1 .pill{display:inline-block;background:var(--lime);color:var(--ink);border-radius:999px;padding:.04em .34em .08em;margin-top:.14em}
.lead{font-size:1.1rem;max-width:520px;margin:28px 0 36px;opacity:.9}
.btn{display:inline-flex;align-items:center;gap:12px;background:var(--lime);color:var(--ink);font-weight:700;font-size:1.05rem;padding:20px 32px;border-radius:999px;text-decoration:none;transition:transform .25s ease,box-shadow .25s ease}
.btn:hover{transform:translateY(-2px);box-shadow:0 14px 30px -12px rgba(207,243,106,.55)}
.btn svg{width:20px;height:20px}
.feat{max-width:1180px;margin:0 auto;padding:0 20px 80px;display:grid;grid-template-columns:1fr 1fr;gap:20px}
.feat div{border-top:1px solid rgba(244,243,238,.22);padding-top:20px}
.feat strong{display:block;font-size:clamp(1.5rem,4vw,2.4rem);font-weight:900;text-transform:uppercase;letter-spacing:-.02em;line-height:1}
.feat span{display:block;margin-top:10px;font-size:.92rem;opacity:.8}
.steps{background:var(--cream);color:var(--ink);padding:80px 20px}
.steps-in{max-width:1180px;margin:0 auto}
.steps h2{font-size:clamp(2.2rem,6vw,4.2rem);font-weight:900;text-transform:uppercase;letter-spacing:-.03em;line-height:1;margin-bottom:48px}
.steps h2 em{font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-weight:400;text-transform:none;letter-spacing:0}
.grid4{display:grid;grid-template-columns:1fr 1fr;gap:0 32px}
.step{border-top:2px solid var(--ink);padding:28px 0 52px}
.ic{width:72px;height:72px;border-radius:50%;background:var(--ink);display:grid;place-items:center;margin-bottom:28px}
.ic svg{width:28px;height:28px;stroke:var(--lime);fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.step h3{font-size:1.2rem;font-weight:800;margin-bottom:6px}
.step p{font-size:.98rem;color:var(--mut)}
.close{text-align:center;padding:90px 20px}
.close h2{font-size:clamp(2.2rem,7vw,4.6rem);font-weight:900;text-transform:uppercase;letter-spacing:-.03em;line-height:.95;margin-bottom:28px}
.close p{opacity:.85;max-width:520px;margin:0 auto 36px}
.bar{position:fixed;left:0;right:0;bottom:0;z-index:20;background:var(--cream);color:var(--ink);display:flex;align-items:center;gap:14px;padding:12px 16px;box-shadow:0 -10px 30px rgba(0,0,0,.25)}
.thumb{position:relative;width:52px;height:52px;border-radius:12px;background:var(--dark2);color:var(--lime);display:grid;place-items:center;font-weight:900;flex:0 0 auto;overflow:hidden}
.thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.meta{flex:1;min-width:0}
.nm{font-weight:700;font-size:1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pr{font-weight:900;font-size:1.25rem;font-variant-numeric:tabular-nums}
.pr s{font-size:.8rem;font-weight:600;color:var(--mut);margin-left:6px}
.pr.tbd{font-size:.95rem;color:var(--mut)}
.add{width:60px;height:60px;border-radius:50%;background:var(--ink);display:grid;place-items:center;text-decoration:none;flex:0 0 auto;transition:transform .2s ease}
.add:hover{transform:scale(1.06)}
.add svg{width:24px;height:24px;stroke:var(--lime);fill:none;stroke-width:2}
footer{text-align:center;font-size:.78rem;opacity:.6;padding:0 20px 32px}
.js .rv{opacity:0;transform:translateY(20px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.7,.2,1);transition-delay:var(--d,0ms)}
.js .rv.in{opacity:1;transform:none}
@media (max-width:640px){.grid4{grid-template-columns:1fr}.feat{padding-bottom:64px}.steps{padding:64px 20px}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}.js .rv{opacity:1;transform:none}}
`;

const SCRIPT = `
(function(){
  document.documentElement.classList.add('js');
  var CFG = { productsKey:'planilha-ambimulty-v4', rateKey:'amb-rate', defaultRate:0.74, defaultMarkup:3.0 };
  var P = window.PRODUCT;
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
  var value = fromPlanilha(P.name);
  var el = document.getElementById('barPrice');
  if(value !== null){ el.textContent = '£' + value.toFixed(2); }
  else if(P.price){ el.textContent = '£' + P.price.toFixed(2); }
  else { el.textContent = 'Price TBC'; el.classList.add('tbd'); }
  if(P.was && value === null){ var s = document.createElement('s'); s.textContent = '£' + P.was.toFixed(2); el.appendChild(s) }

  var els = document.querySelectorAll('.rv');
  if(!('IntersectionObserver' in window)){ els.forEach(function(e){ e.classList.add('in') }); return }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target) } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(function(e){ io.observe(e) });
})();
`;

const PSYCH_CSS = `
.psych{padding:80px 20px;border-top:1px solid rgba(244,243,238,.15)}
.kicker{display:inline-block;font-size:.75rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;opacity:.75;margin-bottom:18px}
.psych-in{max-width:1180px;margin:0 auto}
.psych h2{font-size:clamp(2.2rem,7vw,4.4rem);font-weight:900;text-transform:uppercase;letter-spacing:-.03em;line-height:.95;margin-bottom:40px}
.psych .row{display:grid;gap:10px;margin-bottom:28px}
.psych .rl{font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.12em;opacity:.8}
.psych .cells{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.psych .cell{position:relative;height:64px;border-radius:12px;background:var(--lime);transition:background .7s ease;transition-delay:calc(var(--i) * .16s)}
.psych .cell b{position:absolute;left:8px;bottom:6px;font-size:.66rem;font-weight:800;color:var(--ink);opacity:.75}
.psych.in .row.open .cell{background:var(--c)}
.psych.in .row.open .cell b{color:var(--cream)}
.psych .cap{margin-top:8px;font-size:1rem;opacity:.85;max-width:560px}
@media (max-width:640px){.psych .cell{height:52px}.psych .cell b{font-size:.6rem}}
`;

function psychHtml(ps) {
  const rows = ps.rows.map((r, ri) => {
    const cls = ri === 0 ? 'open' : 'seal';
    const cells = r.colors.map((c, k) =>
      `<i class="cell" style="--c:${c};--i:${k}"><b>D${k + 1}</b></i>`
    ).join('');
    return `<div class="row ${cls}"><span class="rl">${esc(r.label)}</span><div class="cells">${cells}</div></div>`;
  }).join('');
  return `
  <section class="psych rv">
    <div class="psych-in">
      <span class="kicker">The truth</span>
      <h2>${ps.title.map(esc).join('<br>')}</h2>
      ${rows}
      <p class="cap">${esc(ps.caption)}</p>
    </div>
  </section>`;
}

function page(p) {
  const group = `<span>${esc(p.marquee)}</span><span class="dot">●</span><span>Free delivery across Great Britain</span><span class="dot">●</span>`;
  const features = p.feats.map(([big, label]) => `<div><strong>${esc(big)}</strong><span>${esc(label)}</span></div>`).join('');
  const steps = p.steps.map(([t, d], i) =>
    `<div class="step rv" style="--d:${i * 90}ms"><div class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${STEP_ICONS[i]}</svg></div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`
  ).join('');
  const href = esc(p.url);
  const target = p.url === '#' ? '' : ' target="_blank" rel="noopener"';
  const headline = p.headline.map(esc).join('<br>');

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(p.name)} · Ambimulty</title>
<meta name="description" content="${esc(p.name)}. ${esc(p.lead)}">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet">
<style>${CSS}${PSYCH_CSS}</style>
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
    <h1 class="rv">${headline}<br><span class="pill">${esc(p.pill)}</span></h1>
    <p class="lead rv" style="--d:120ms">${esc(p.lead)}</p>
    <a class="btn rv" style="--d:200ms" href="${href}"${target}>Get ${esc(p.name)} ${ARROW}</a>
  </section>

  <section class="feat">${features}</section>

  ${p.psych ? psychHtml(p.psych) : ''}

  <section class="steps">
    <div class="steps-in">
      <h2 class="rv">Four steps. <em>Done.</em></h2>
      <div class="grid4">${steps}</div>
    </div>
  </section>

  <section class="close rv">
    <h2>${esc(p.closeHead || "Don't miss it.")}</h2>
    <p>${esc(p.closeText || 'Free delivery across Great Britain. Tap the bag and get ' + p.name + ' today.')}</p>
    <a class="btn" href="${href}"${target}>Get ${esc(p.name)} ${ARROW}</a>
  </section>
</main>

<footer>© Ambimulty · Prices subject to change without notice.</footer>

<div class="bar" role="region" aria-label="Buy ${esc(p.name)}">
  <div class="thumb">${esc(p.name.charAt(0))}<img src="img/${esc(p.slug)}.jpg" alt="" onerror="this.remove()"></div>
  <div class="meta">
    <div class="nm">${esc(p.name)}</div>
    <div class="pr" id="barPrice">…</div>
  </div>
  <a class="add" href="${href}" aria-label="Add ${esc(p.name)} to bag"${target}>${BAG}</a>
</div>

<script>window.PRODUCT = ${JSON.stringify({ name: p.name, price: p.price, was: p.was })};</script>
<script>${SCRIPT}</script>
</body>
</html>
`;
}

module.exports = { PRODUCTS, page, esc, ARROW, BAG, STEP_ICONS, CSS };

if (require.main === module) {
  const OUT_DIR = process.argv[2] ? path.resolve(process.argv[2]) : __dirname;
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const p of PRODUCTS) {
    const file = path.join(OUT_DIR, `${p.slug}.html`);
    fs.writeFileSync(file, page(p));
    console.log('gerado:', file);
  }
}
