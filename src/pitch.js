// ---------- "Why The Owlmanac": the site's own advertisement (15 Dec 2026) ----------
// The maintainer: the About section outlines the site but does not sell it. This page sells it: what is here, how much of
// it, and what a researcher, an educator and a student can each do with it. It opens from the welcome screen ("See
// everything it can do"), from the About menu, and at theowlmanac.com/#page=why.
//
// RULE FOR EDITING: bold, but every claim checkable. No "the only", "the best" or "the most". Every number on this page is
// counted, not typed: the source counts come from the Sources list at build time (build/build.mjs, OWL_FACTS: what counts
// as "wired in" and "hourly or faster" is defined there), lessons and stories from their own files, layers from the
// switches on the page. If a feature named here is removed from the site, remove its line here in the same change.
// The text is the site's own copy; it quotes no source. Nothing is collected or stored by this page.
(function () {
  const html = document.documentElement; if (!html.classList.contains('ops') || !window.OBS_HOSTED) return;
  const F = window.OWL_FACTS || {}, O = () => window.__obs || {};
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const st = document.createElement('style');
  st.textContent = `
.owlpitch{max-width:1120px;margin:0 auto;padding:6px 6px 40px;color:var(--ink)}
.owlpitch h1{font-family:var(--display);font-weight:800;font-size:clamp(1.9rem,5.2vw,3.5rem);line-height:1.04;letter-spacing:-.01em;margin:8px 0 14px;max-width:18ch;text-wrap:balance}
.owlpitch h1 em{font-style:normal;color:var(--accent)}
.owlpitch .pt-k{font-family:var(--mono,ui-monospace,monospace);font-size:.72rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--accent)}
.owlpitch .pt-lead{font-size:clamp(1.02rem,1.6vw,1.22rem);line-height:1.5;max-width:62ch;margin:0 0 8px}
.owlpitch .pt-lead b{color:var(--accent);font-weight:700}
.pt-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:24px 0 8px}
.pt-stat{border:1px solid var(--line);border-radius:16px;padding:14px 14px 12px;background:rgb(217 164 65 / .06);text-decoration:none;color:inherit;display:block}
a.pt-stat:hover,a.pt-stat:focus-visible{border-color:var(--accent);outline:none}
.pt-stat b{display:block;font-family:var(--display);font-weight:800;font-size:clamp(2rem,4.6vw,3rem);line-height:1;color:var(--accent);font-variant-numeric:tabular-nums}
.pt-stat span{display:block;margin-top:6px;font-size:.84rem;line-height:1.3;color:var(--ink-2)}
.owlpitch .pt-note{font-size:.76rem;color:var(--ink-2);margin:4px 0 0}
.owlpitch h2{font-family:var(--display);font-weight:800;font-size:clamp(1.3rem,2.6vw,1.8rem);margin:34px 0 12px;text-wrap:balance}
.pt-who{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}
.pt-card{border:1px solid var(--line);border-radius:18px;padding:16px 18px}
.pt-card h3{font-family:var(--display);font-weight:800;font-size:1.2rem;margin:0 0 2px;color:var(--accent)}
.pt-card .pt-tag{font-size:.9rem;font-weight:600;margin:0 0 10px}
.pt-card ul{margin:0;padding:0;list-style:none;display:grid;gap:9px}
.pt-card li{font-size:.9rem;line-height:1.42;padding-left:18px;position:relative}
.pt-card li::before{content:"";position:absolute;left:2px;top:.55em;width:7px;height:7px;border-radius:50%;background:var(--accent)}
.pt-card li b{font-weight:700}
.pt-try{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
.pt-try button,.pt-try a{font:inherit;text-align:left;display:flex;flex-direction:column;gap:3px;min-height:64px;justify-content:center;padding:12px 16px;border-radius:16px;border:1px solid rgb(217 164 65 / .55);background:rgb(217 164 65 / .1);color:inherit;cursor:pointer;text-decoration:none}
.pt-try button:hover,.pt-try a:hover,.pt-try :focus-visible{background:rgb(217 164 65 / .24);border-color:var(--accent);outline:none}
.pt-try b{font-size:.98rem}.pt-try span{font-size:.8rem;color:var(--ink-2);line-height:1.3}
.pt-pledge{margin:34px 0 0;border:1px solid var(--accent);border-radius:18px;padding:18px 20px;text-align:center}
.pt-pledge p{margin:0;font-family:var(--display);font-weight:800;font-size:clamp(1.1rem,2.6vw,1.6rem);line-height:1.25;text-wrap:balance}
.pt-pledge small{display:block;margin-top:8px;font-size:.84rem;color:var(--ink-2);line-height:1.4}
.pt-go{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:20px 0 0}
.pt-go button{font:inherit;font-weight:700;font-size:1rem;min-height:48px;padding:10px 22px;border-radius:999px;border:1px solid var(--accent);background:var(--accent);color:#17120a;cursor:pointer}
.pt-go button.alt{background:transparent;color:inherit}
.pt-go button:hover,.pt-go button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media (max-width:640px){.owlpitch{padding:2px 2px 32px}.pt-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.pt-card{padding:14px}}
/* the welcome screen's short form: one line, four numbers, one button (build/build.mjs SPLASH) */
#owlSplash .sp-pitch{margin:4px 0 8px;font-family:var(--display);font-weight:700;font-size:clamp(1rem,2.1vw,1.25rem);line-height:1.25;color:#EFE4CC;text-shadow:0 2px 12px rgb(0 0 0 / .7);max-width:34ch;text-wrap:balance}
#owlSplash .sp-stats{display:flex;flex-wrap:wrap;gap:6px 8px;margin:0 0 10px;padding:0;list-style:none;color:#EFE4CC;font-size:.8rem}#owlSplash .sp-stats li{display:flex;align-items:baseline;padding:3px 11px;border-radius:999px;background:rgb(11 9 6 / .62);border:1px solid rgb(217 164 65 / .28);backdrop-filter:blur(4px)}
#owlSplash .sp-stats b{font-family:var(--display);font-weight:800;font-size:1.25rem;color:#D9A441;margin-right:5px;font-variant-numeric:tabular-nums}
#owlSplash .sp-whybtn{font:inherit;font-size:.84rem;font-weight:700;color:#EFE4CC;background:rgb(11 9 6 / .45);border:1px solid rgb(217 164 65 / .7);border-radius:999px;min-height:36px;padding:6px 14px;margin:0 0 12px;cursor:pointer;backdrop-filter:blur(6px)}
#owlSplash .sp-whybtn:hover,#owlSplash .sp-whybtn:focus-visible{background:rgb(217 164 65 / .3);outline:2px solid #D9A441;outline-offset:2px}
@media (max-width:640px){#owlSplash .sp-pitch{font-size:.98rem;margin:2px 0 6px}#owlSplash .sp-stats{gap:4px 6px;font-size:.74rem;margin-bottom:6px}#owlSplash .sp-stats li{padding:2px 9px}#owlSplash .sp-stats b{font-size:1.05rem}#owlSplash .sp-whybtn{margin-bottom:8px;min-height:34px}}
@media (max-height:700px) and (max-width:640px){#owlSplash .sp-pitch{display:none}}`;
  document.head.appendChild(st);

  const n = v => (isFinite(v) && v > 0 ? Number(v).toLocaleString('en-US') : null);
  const layers = () => { try { return [...document.querySelectorAll('#ops-rail [id^="chip-"]')].filter(c => !c.hidden && c.id !== 'chip-econ').length; /* only the switches a visitor can reach: not ones marked hidden, and not the Economy layer, which src/ops.css keeps off the page */ } catch (e) { return 0; } };
  function stat(v, label, href) { const t = n(v); if (!t) return ''; const inner = `<b data-n="${+v}">${t}</b><span>${label}</span>`; return href ? `<a class="pt-stat" href="${href}" data-go="${href}">${inner}</a>` : `<div class="pt-stat">${inner}</div>`; }
  function page(host) {
    const L = layers(), used = n(F.used), live = n(F.live), all = n(F.all), les = n(F.lessons), sto = n(F.stories);
    host.innerHTML = `<div class="pg-gen"><article class="owlpitch">
<div class="pt-k">The Owlmanac Observatory · free · beta</div>
<h1>The whole planet, live, on one globe. <em>With the receipts.</em></h1>
<p class="pt-lead">The ground that shook <b>a minute ago</b>. Lightning from the <b>last twenty seconds</b>. The wind over every ocean, the space station overhead, the internet’s outages, tonight’s Moon. Then keep going: past the planets, through <b>a million measured stars</b>, to the oldest light in the universe.</p>
<p class="pt-lead">One address. No account, no ads, nothing to install. And every figure signed by the agency that measured it.</p>
<div class="pt-stats">
${stat(F.used, 'sources wired into the maps, panels and charts', '#page=library')}
${stat(F.live, 'of them update every hour or faster', '#page=library')}
${stat(F.all, 'sources catalogued, each with its licence and how often it updates', '#page=library')}
${stat(L, 'layers to switch on the globe, in any combination', '')}
${stat(F.lessons, 'lessons on the live globe, each told for four ages', '#page=classroom')}
${stat(F.stories, 'untold histories, built on primary sources', 'untold/')}
</div>
<p class="pt-note">Counted from the site’s own Sources list, lessons and stories when this page was built. Open the Sources list and count them yourself.</p>

<h2>Whoever you are, there is a way in.</h2>
<div class="pt-who">
<section class="pt-card"><h3>Researchers</h3><p class="pt-tag">Stop collecting tabs. Start comparing layers.</p><ul>
<li><b>Every figure carries four things:</b> its source, its licence, when it was collected, and its blind spot: what that measurement cannot show.</li>
<li><b>Stack what never shares a screen:</b> earthquakes on plate edges, lightning on cloud tops, storms on wind, outages on all of it.</li>
<li><b>The internet as a place:</b> country-level outages, worldwide traffic and attack trends, exchange points, and what the big cloud companies admit is broken right now.</li>
<li><b>Sun to sea floor:</b> solar flares, aurora, asteroid passes, gravitational-wave alerts, river gauges, volcano alerts, tsunami bulletins, disease outbreak reports.</li>
<li><b>Nothing invented.</b> No scores, no indices, no forecasts of our own. When a feed fails, the page says it failed.</li>
<li><b>Open source.</b> Read the collectors, check the working, tell us what we got wrong.</li>
</ul></section>
<section class="pt-card"><h3>Educators</h3><p class="pt-tag">Teach from this morning’s planet.</p><ul>
<li><b>${les || 'Many'} lessons, each written four times:</b> ages 6 to 8, 9 to 11, 12 to 14, and 15 to adult, all on the same live globe.</li>
<li><b>Worksheets that rebuild themselves:</b> print one with its answer key and the live questions come from that day’s data.</li>
<li><b>Class mode, a new warm-up question every morning,</b> and the NGSS standards listed on every lesson.</li>
<li><b>Models that admit they are models.</b> Take away Earth’s tilt. Double its spin. Move the Moon to the other side of the planet. Each one is labelled “Model, not live”.</li>
<li><b>Built from questions people send in.</b> Several lessons began as a question from an educator or a science writer. Send yours.</li>
<li><b>No accounts, and nothing collected about students.</b></li>
</ul></section>
<section class="pt-card"><h3>Students</h3><p class="pt-tag">Homework has never looked like this.</p><ul>
<li><b>One zoom, schoolyard to the edge of the observable universe:</b> Earth, the Moon, the planets, a million stars, 43,000 galaxies, the oldest light there is.</li>
<li><b>Stand on the Moon</b> and watch Earth hang in the sky at its true size and phase, right now.</li>
<li><b>See through the Earth</b> to its core, and find out how anyone knows what is down there.</li>
<li><b>Six games on the real Earth and sky,</b> new every day or every week, with a journal of your streaks.</li>
<li><b>Tonight’s sky from where you are:</b> the Moon, the planets, the space station’s passes, the next eclipse and meteor shower.</li>
<li><b>History you were not taught,</b> from primary sources: the voices of those it happened to, beside the official account and what is still disputed.</li>
</ul></section>
</div>

<h2>Do not take our word for it. Try one.</h2>
<div class="pt-try">
<button type="button" data-pt="spin"><b>Watch a day pass in 24 seconds</b><span>Day and night sweeping round the globe. A model, and it says so.</span></button>
<button type="button" data-pt="moon"><b>Move the Moon</b><span>Put tonight’s Moon on the other side of Earth and see its phase flip.</span></button>
<button type="button" data-pt="tour"><b>Tour the universe</b><span>From here to the oldest light, guided.</span></button>
<button type="button" data-pt="deck"><b>Open the Observation Deck</b><span>A full-screen wall of live panels.</span></button>
<button type="button" data-pt="net"><b>Is the internet OK right now?</b><span>What the networks and cloud companies are reporting.</span></button>
<button type="button" data-pt="class"><b>Start a lesson</b><span>Pick an age and go.</span></button>
<a href="untold/"><b>Read an untold history</b><span>${sto || 'Dozens of'} stories, each with its sources.</span></a>
<button type="button" data-pt="sources"><b>Check every source</b><span>${all || 'All'} of them, with licence and update time.</span></button>
</div>

<div class="pt-pledge"><p>Free. No accounts. No ads. No cookies.</p><small>Built for research and education. Still in beta, still growing, and every addition is listed under What’s new.</small></div>
<div class="pt-go"><button type="button" data-pt="enter">Enter the observatory →</button><button type="button" class="alt" data-pt="new">See what’s new</button></div>
</article></div>`;
    /* numbers count up once, unless the visitor asked for less motion */
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) host.querySelectorAll('.pt-stat b[data-n]').forEach(b => { const to = +b.dataset.n, t0 = performance.now(), D = 900; const step = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); b.textContent = Math.round(to * e).toLocaleString('en-US'); if (k < 1 && b.isConnected) requestAnimationFrame(step); }; b.textContent = '0'; requestAnimationFrame(step); });
    host.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => run(b.dataset.pt));
    host.querySelectorAll('a[data-go^="#page="]').forEach(a => a.onclick = e => { e.preventDefault(); const k = a.dataset.go.slice(6); run(k === 'library' ? 'sources' : 'class'); });
  }
  const when = (ok, fn, t0 = Date.now()) => { if (ok()) fn(); else if (Date.now() - t0 < 15000) setTimeout(() => when(ok, fn, t0), 200); };
  function run(k) { const P = window.OwlPage;
    if (k === 'sources') { O().openPanel && O().openPanel('library'); P.open('library', { solo: true }); return; }
    if (k === 'class') { O().openPanel && O().openPanel('classroom'); return; }
    if (k === 'new') { O().openPanel && O().openPanel('changes'); P.open('changes', { solo: true }); return; }
    if (k === 'net') { dispatchEvent(new Event('obs:netstatus')); return; }
    if (P && P.isOpen()) P.close();
    if (k === 'spin') when(() => window.OwlSunModel && window.__obs3d && window.__obs3d.viewer && window.Astronomy, () => { const M = window.OwlSunModel, C = window.Cesium, v = window.__obs3d.viewer; if (html.classList.contains('map2d')) { const b = document.querySelector('[data-mode="3d"]'); if (b) b.click(); } try { O().setSpin && O().setSpin(false); v.camera.flyTo({ destination: C.Cartesian3.fromDegrees(0, 15, 3.8e7), duration: 1.6 }); } catch (e) { } M.view('spinDay'); });
    else if (k === 'moon') when(() => O().openMoon && window.__moonGlobe, () => { O().openMoon(); setTimeout(() => { try { window.__moonGlobe.model('opposite'); } catch (e) { } }, 1800); });
    else if (k === 'tour') when(() => O().openUniverse, () => O().openUniverse('tour'));
    else if (k === 'deck') dispatchEvent(new Event('obs:deck'));
  }
  function open() { const P = window.OwlPage; if (!P) return; P.open('why', { solo: true }); }
  when(() => window.OwlPage, () => window.OwlPage.register('why', { title: 'Why The Owlmanac', render: page }));
  addEventListener('obs:why', open);
  window.OwlPitch = { open, facts: F };
})();
