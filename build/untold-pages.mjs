// Untold history reading view (the maintainer, 7 Dec 2026): plain, fast pages for readers who come for the history and not the
// globe. Built from the same src/assets/history/untold.json as the in-site panel, so a story is written once and appears in
// both places. Writes <out>/untold/index.html (front door: intro, "start here", the full list with filters) and one page per
// story at <out>/untold/<id>/index.html. No globe, no third-party script or font; every quotation and fact is shown exactly as
// in the panel (verbatim text, its link and licence; the site's own footnoted summary). Returns the story addresses for the sitemap.
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import path from 'node:path';

/* Stories shown first on the front door, in this order: the maintainer's choice (proposed 7 Dec 2026; change freely).
   An id that no longer exists is skipped. */
const START_HERE = ['peasants1381', 'cherokee', 'slavenarratives', 'amritsar', 'hawaii', 'melos'];
const NAME = 'Untold history · The Owlmanac';

const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const A = u => `href="${esc(u)}" target="_blank" rel="noopener"`;
const dom = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } };
const fy = y => y < 0 ? `${-y} BC` : String(y);
const yrs = s => s.from === s.to ? fy(s.from) : s.from < 0 && s.to < 0 ? `${-s.from}–${-s.to} BC` : `${fy(s.from)}–${fy(s.to)}`;
const ERAS = [['ancient', 'Ancient (before 500)', -1e5, 499], ['medieval', 'Medieval (500–1449)', 500, 1449], ['early', 'Early modern (1450–1799)', 1450, 1799], ['c19', 'The 1800s', 1800, 1899], ['c20', 'The 1900s and after', 1900, 1e5]];
const eraOf = s => (ERAS.find(e => s.from >= e[2] && s.from <= e[3]) || ERAS[ERAS.length - 1])[0];
/* the page description: the story's hook if it has one, else the start of the site's own footnoted summary, cut at a word near 160 characters */
const desc = s => { const t = (s.hook && s.hook.length ? s.hook : s.facts || []).map(f => f[0]).join(' ').replace(/\s+/g, ' ').trim(); if (t.length <= 160) return t; const c = t.slice(0, 157); return c.slice(0, c.lastIndexOf(' ')) + '…'; };

const WARN = `<div class="u-warn" role="note"><b>Viewer discretion advised.</b> These stories include killings, famine and forced removal, told partly in the words of the people it happened to and of those who did it. Every quotation is checked word for word against the copy linked beside it; every fact in the site's own summaries is footnoted.</div>`;

/* one story, the same sections and order as the panel's card (src/untold.js) */
function body(s) {
  const cites = [], cite = u => { let i = cites.indexOf(u); if (i < 0) { cites.push(u); i = cites.length - 1; } return `<sup><a ${A(u)} title="${esc(dom(u))}">${i + 1}</a></sup>`; };
  const sent = ([t, us]) => `${esc(t)}${[].concat(us).map(cite).join('<sup>,</sup>')}`;
  const hook = (s.hook || []).map(sent).join(' '), story = (s.story || []).map(par => `<p>${par.map(sent).join(' ')}</p>`).join('');
  const facts = (s.facts || []).map(([t, u]) => `${esc(t)}${cite(u)}`).join(' ');
  const voice = v => `<figure class="u-q"><blockquote dir="auto">${esc(v.text)}</blockquote><figcaption>${esc(v.who)}, ${esc(v.date)}. <a ${A(v.url)}>${esc(v.doc)}</a> · ${esc(v.lic)}</figcaption></figure>`;
  const fig = o => `<figure class="u-q u-off"><blockquote dir="auto">${esc(o.text)}</blockquote><figcaption>${esc(o.who)}, ${esc(o.date)}. <a ${A(o.url)}>Source</a></figcaption></figure>`;
  const sec = (h, arr, f) => { const L = arr ? [].concat(arr) : []; return L.length ? `<h2 class="u-h">${h}</h2>${L.map(f).join('')}` : ''; };
  const disp = (s.disputed || []).map(([t, us]) => `<li>${esc(t)} ${us.map(cite).join('')}</li>`).join('');
  const out = `${hook ? `<p class="u-hook">${hook}</p>` : ''}${story ? `<h2 class="u-h">What happened <span class="u-tag">the site's own retelling, every sentence footnoted</span></h2><div class="u-story">${story}</div>` : ''}${sec('In their own words', s.voices, voice)}${sec('Outside witnesses at the time', s.witness, fig)}
${s.warn ? `<p class="u-small u-muted">${esc(s.warn)}</p>` : ''}${s.note ? `<p class="u-small u-note"><b>Note:</b> ${esc(s.note)}</p>` : ''}
${sec('The official account at the time', s.official, fig)}${sec('The colonial press at the time', s.press, fig)}${sec("The state's position today", s.today, fig)}
<h2 class="u-h">What the record shows <span class="u-tag">the site's own summary, every sentence footnoted</span></h2><p class="u-facts">${facts}</p>
${disp ? `<h2 class="u-h">Still disputed</h2><ul class="u-disp">${disp}</ul>` : ''}
<p class="u-small"><b>Blind spot:</b> ${esc(s.blind)}</p>`;
  const src = `<p class="u-small u-muted">Sources: ${cites.map((u, i) => `<a ${A(u)}>${i + 1}. ${esc(dom(u))}</a>`).join(' · ')}${(s.reading || []).length ? `<br>Further reading: ${s.reading.map(([t, u]) => `<a ${A(u)}>${esc(t)}</a>`).join(' · ')}` : ''}</p>`;
  return out + src;
}

/* visit counts: the same rules as src/stats.js (GoatCounter, one plain image request, no cookies; theowlmanac.com only;
   ?stats=off opts this browser out), counted under the page's own path */
const STATS = `<script>(function(){var off=false;try{var q=new URLSearchParams(location.search).get('stats');if(q==='off')localStorage.setItem('skipgc','t');else if(q==='on')localStorage.removeItem('skipgc');off=localStorage.getItem('skipgc')==='t'}catch(e){}if(off||!/^(www\\.)?theowlmanac\\.com$/.test(location.hostname)||location.protocol!=='https:'||navigator.webdriver)return;var u=new URLSearchParams({p:location.pathname,t:document.title,s:[screen.width,screen.height,devicePixelRatio||1].join(','),r:document.referrer||'',q:location.search||'',rnd:Math.random().toString(36).slice(2)});var i=new Image();i.referrerPolicy='no-referrer-when-downgrade';i.src='https://owlmanac.goatcounter.com/count?'+u})();</script>`;

let CSSV = ''; /* the stylesheet's content hash: Cloudflare lets browsers keep .css for 4 hours, so a changed file gets a new address */
function shell({ title, description, canonical, ld, main, preview, depth, skip }) {
  const up = '../'.repeat(depth);
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
${preview ? '<meta name="robots" content="noindex,nofollow">\n' : ''}<meta property="og:type" content="article">
<meta property="og:site_name" content="The Owlmanac">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="https://theowlmanac.com/brand/owl-share-1200x630.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}brand/owlmanac-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="${up}brand/owl-touch-180.png">
<link rel="stylesheet" href="${up}untold/untold.css?v=${CSSV}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head><body>
<a class="u-skip" href="#main">${esc(skip)}</a>
<header class="u-top"><a class="u-brand" href="${up}untold/"><img src="${up}brand/owlmanac-96.png" alt="" width="28" height="28"><span>Untold history</span></a><nav class="u-nav"><a href="${up}untold/">All stories</a><a href="${up}#page=untold">The live globe</a></nav></header>
<main class="u-main" id="main" tabindex="-1">${main}</main>
<footer class="u-foot"><p>Untold history is part of <a href="${up}">The Owlmanac</a>, a free public observatory of open data for research and education: no ads, no cookies. The site does not rank or score these events.</p>
<p>Spotted an error? <a href="https://github.com/open-planet-observatory/open-planet-observatory.github.io/issues" target="_blank" rel="noopener">Send a correction with its source</a> · <a href="mailto:hello@theowlmanac.com?subject=A%20story%20for%20Untold%20history">Suggest a story</a> · <a href="${up}#page=about">About the site</a></p></footer>
${preview ? '' : STATS}
</body></html>
`;
}

export async function buildUntoldPages({ root, out, siteUrl, preview }) {
  const D = JSON.parse(await fs.readFile(path.join(root, 'src', 'assets', 'history', 'untold.json'), 'utf8'));
  const S = [...D.stories].sort((a, b) => a.from - b.from || a.to - b.to);
  const base = siteUrl.replace(/\/$/, '') + '/untold/';
  const dir = path.join(out, 'untold');
  await fs.mkdir(dir, { recursive: true });
  const css = await fs.readFile(path.join(root, 'src', 'untold-pages.css'));
  CSSV = crypto.createHash('sha256').update(css).digest('hex').slice(0, 10);
  await fs.writeFile(path.join(dir, 'untold.css'), css);
  const N = S.length;

  /* ---- one page per story ---- */
  for (let i = 0; i < N; i++) {
    const s = S[i], prev = S[i - 1], next = S[i + 1], url = base + s.id + '/';
    const cite = `${s.title}. Untold history, The Owlmanac. ${url} (edition of ${D.built}).`;
    const main = `<article class="u-story">
<p class="u-eyebrow">${esc(s.region)} · ${esc(yrs(s))}</p>
<h1>${esc(s.title)}</h1>
<p class="u-where">${esc(s.where)}</p>
<p class="u-themes">${(s.themes || []).map(t => `<span class="u-chip">${esc(t)}</span>`).join('')}</p>
${WARN}
${body(s)}
<div class="u-actions"><a class="u-btn" href="../../#page=untold">See it on the live globe</a></div>
<details class="u-cite"><summary>Cite this page</summary><p class="u-small">${esc(cite)}</p></details>
<nav class="u-pn" aria-label="Previous and next story">${prev ? `<a href="../${esc(prev.id)}/" rel="prev"><small>Earlier</small>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="../${esc(next.id)}/" rel="next"><small>Later</small>${esc(next.title)}</a>` : '<span></span>'}</nav>
</article>`;
    const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: s.title, description: desc(s), url, inLanguage: 'en', isPartOf: { '@type': 'CollectionPage', name: NAME, url: base }, publisher: { '@type': 'Organization', name: 'The Owlmanac', url: siteUrl }, about: { '@type': 'Event', name: s.title, location: { '@type': 'Place', name: s.where, geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lon } } } };
    await fs.mkdir(path.join(dir, s.id), { recursive: true });
    await fs.writeFile(path.join(dir, s.id, 'index.html'), shell({ title: `${s.title} · ${NAME}`, description: desc(s), canonical: url, ld, main, preview, depth: 2, skip: 'Skip to the story' }));
  }

  /* ---- the front door ---- */
  const regions = [...new Set(S.map(s => s.region))].sort(), themes = [...new Set(S.flatMap(s => s.themes || []))].sort();
  const row = s => `<li class="u-row" data-r="${esc(s.region)}" data-e="${eraOf(s)}" data-t="${esc((s.themes || []).join('|'))}" data-q="${esc((s.title + ' ' + s.where + ' ' + s.region).toLowerCase())}"><a href="${esc(s.id)}/"><span class="u-yr">${esc(yrs(s))}</span><b>${esc(s.title)}</b><small>${esc(s.region)} · ${esc((s.themes || []).join(', '))}</small></a></li>`;
  const start = START_HERE.map(id => S.find(s => s.id === id)).filter(Boolean);
  const main = `<section class="u-intro">
<h1>Untold history</h1>
<p class="u-lede">History from below: events told in the words of the people they happened to, beside the official account and what is still disputed.</p>
${WARN}
<p class="u-grow u-small"><b>A growing collection.</b> This is the first edition: ${N} stories so far, from some regions and centuries and not yet others. Each one takes careful research against primary sources, so more are added over time; a gap here is a gap in our work so far, not in history.</p>
</section>
${start.length ? `<section class="u-start"><h2>Start here</h2><ul class="u-cards">${start.map(s => `<li><a href="${esc(s.id)}/"><span class="u-eyebrow">${esc(s.region)} · ${esc(yrs(s))}</span><b>${esc(s.title)}</b><span class="u-small u-muted">${esc(desc(s))}</span></a></li>`).join('')}</ul></section>` : ''}
<section class="u-all"><h2>All ${N} stories</h2>
<form class="u-tools" role="search" onsubmit="return false"><label>Search <input type="search" id="uQ" placeholder="A place, people or year" autocomplete="off"></label>
<label>Region <select id="uR"><option value="">All regions</option>${regions.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>
<label>Era <select id="uE"><option value="">All eras</option>${ERAS.filter(e => S.some(s => eraOf(s) === e[0])).map(e => `<option value="${e[0]}">${esc(e[1])}</option>`).join('')}</select></label>
<label>Theme <select id="uT"><option value="">All themes</option>${themes.map(t => `<option>${esc(t)}</option>`).join('')}</select></label>
<label>Order <select id="uO"><option value="old">Oldest first</option><option value="new">Newest first</option></select></label></form>
<p class="u-small u-muted" id="uN" aria-live="polite">${N} of ${N} stories</p>
<p class="u-empty u-small" id="uZ" hidden>Nothing matches. <button type="button" id="uC">Clear the search and filters</button></p>
<ul class="u-list" id="uL">${S.map(row).join('')}</ul>
<p class="u-small u-muted">${esc(D.themesNote || '')}</p></section>
<script>(function(){var q=document.getElementById('uQ'),r=document.getElementById('uR'),e=document.getElementById('uE'),t=document.getElementById('uT'),o=document.getElementById('uO'),L=document.getElementById('uL'),n=document.getElementById('uN'),z=document.getElementById('uZ'),rows=[].slice.call(L.children);document.getElementById('uC').onclick=function(){q.value='';r.value='';e.value='';t.value='';go();q.focus()};
function go(){var Q=q.value.trim().toLowerCase(),k=0;rows.forEach(function(li){var ok=(!Q||li.dataset.q.indexOf(Q)>=0||li.textContent.toLowerCase().indexOf(Q)>=0)&&(!r.value||li.dataset.r===r.value)&&(!e.value||li.dataset.e===e.value)&&(!t.value||li.dataset.t.split('|').indexOf(t.value)>=0);li.hidden=!ok;if(ok)k++});n.textContent=k+' of '+rows.length+' stories';z.hidden=k>0;}
o.onchange=function(){(o.value==='new'?rows.slice().reverse():rows).forEach(function(li){L.appendChild(li)})};[q,r,e,t].forEach(function(x){x.addEventListener('input',go);x.addEventListener('change',go)});})();</script>`;
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: NAME, url: base, description: 'History from below: events told in the words of the people they happened to, beside the official account and what is still disputed.', isPartOf: { '@type': 'WebSite', name: 'The Owlmanac', url: siteUrl }, hasPart: S.map(s => ({ '@type': 'Article', headline: s.title, url: base + s.id + '/' })) };
  await fs.writeFile(path.join(dir, 'index.html'), shell({ title: NAME, description: `History from below: ${N} events told in the words of the people they happened to, beside the official account and what is still disputed.`, canonical: base, ld, main, preview, depth: 1, skip: 'Skip to the stories' }));
  return [base, ...S.map(s => base + s.id + '/')];
}
