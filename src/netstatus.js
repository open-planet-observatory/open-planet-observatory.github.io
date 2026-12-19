// ---------- Internet & cloud status: what the big networks and cloud companies say is wrong right now ----------
// The maintainer, 18 Nov 2026: one dashboard for internet infrastructure and the major private networks' own up/down
// reports (Akamai, Cloudflare, Apple, Microsoft, Google and others), without copying their dashboards: only the problems.
// Data: disruptions.services, collected every 10 minutes from each company's own public status page or status feed
// (collector/collectors.json, the "status pages" step). Incident titles and updates are each company's own words, cut to
// length, never rewritten. A page that could not be read is listed as not read; nothing is guessed in its place.
// Opens as a full page from People > Internet & cloud status, the Disruptions panel and the Observation Deck panel.
(function () {
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const when = d => { const x = new Date(d); return !d || isNaN(x) ? '' : x.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }) + ' UTC'; };
  const WORD = { none: 'no impact stated', minor: 'minor', major: 'major', critical: 'critical', maintenance: 'maintenance' };
  /* Problems and notices (the maintainer, 19 Nov 2026): companies also post advisories and planned maintenance as "incidents".
     Those are kept apart: an item counts as a notice when the company's own title, impact or state uses one of the words below,
     or the company marks a part as under maintenance. Everything else it reports is a problem. The words are the only rule. */
  const ADV = /\b(advisor(y|ies)|bulletin|maintenance|scheduled|informational|notice)\b/i;
  const isAdv = i => ADV.test([i[0], i[1], i[2]].join(' '));
  const probs = s => (s[3] || []).filter(i => !isAdv(i)), advs = s => (s[3] || []).filter(isAdv);
  const pcomps = s => (s[4] || []).filter(c => !/maintenance/i.test(String(c[1]))), mcomps = s => (s[4] || []).filter(c => /maintenance/i.test(String(c[1])));
  const bad = s => probs(s).length > 0 || pcomps(s).length > 0 || (!(s[3] || []).length && !(s[4] || []).length && !!s[1] && s[1] !== 'none' && s[1] !== 'maintenance');
  const note = s => advs(s).length > 0 || mcomps(s).length > 0 || (s[1] === 'maintenance' && !bad(s));
  const kind = s => bad(s) ? 'bad' : note(s) ? 'notice' : 'ok';
  const red = s => /major|critical/.test(s[1] || '');
  let host = null, timer = 0, flt = 'all', last = '';
  const grp = s => s[7] || 'Other services';
  const dot = c => `<i class="ns-dot ns-${c}" aria-hidden="true"></i>`;
  /* ---------- Outages on a flat map (the maintainer, 17 Dec 2026) ----------
     The same marks as the globe's outage layer (src/netout.js): a pulsing ring where an IODA detection was still running
     when collected, a plain ring where it ended in the last 24 hours, a diamond where Cloudflare Radar confirmed an outage in
     the last 7 days. Marks sit at the middle of each country. Tapping a mark shows its note and a button down to that country's lines in the
     lists below.
     Regions (the maintainer, 19 Dec 2026): the map moved to the top of the page, and each country with a mark is now also
     hatched, so the places to look at stand out. This reverses the 17 Dec choice not to shade, on three conditions that keep
     it honest: the hatching is the WHOLE country, and the page says so (neither source says where in a country an outage
     was, or how much of it was cut off); it is hatching, not a solid fill; and its three looks only repeat the three marks
     (still running, ended, confirmed by Cloudflare). Nothing is darker for "worse": the site ranks no outage. A country
     with both a Cloudflare entry and an IODA detection takes the Cloudflare look, since that one is confirmed. */
  function mapSec(NO, RO, IO) { if (!NO || !window.d3 || !(window.__obs || {}).countries) return '';
    if (!IO && !RO.length) return '';
    const n = NO.marks().length;
    return `<section class="ns-g ns-mapsec"><h3>Outages on the map <span class="ns-n">${n ? n + (n === 1 ? ' country' : ' countries') : 'none to draw'}</span></h3>
      ${n ? `<p class="small muted">A hatched country is one where an outage was detected or confirmed. The hatching covers the whole country because neither source says where in it the outage was, or how much of it was cut off; each mark sits at the country's middle. Hover or tap a country or its mark for the note.</p>
      <div class="ns-map"><svg role="img" aria-label="World map of the countries with a measured internet outage"></svg><div class="ns-maptip" hidden></div></div>
      <div class="ns-mapkey"><span><svg viewBox="-12 -12 24 24" aria-hidden="true"><circle r="9" class="k-pulse"/><circle r="3.9" class="k-dot"/></svg>IODA detection still running when collected</span><span><svg viewBox="-12 -12 24 24" aria-hidden="true"><circle r="4.9" class="k-ring"/></svg>IODA detection that ended (last 24 hours)</span><span><svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0,-10.5L10.5,0L0,10.5L-10.5,0Z" class="k-dia"/></svg>Outage Cloudflare confirmed (last 7 days)</span></div>
      <div class="ns-mapkey ns-regkey"><span><i class="k-reg k-on" aria-hidden="true"></i>Country with a detection still running</span><span><i class="k-reg k-off" aria-hidden="true"></i>Country with a detection that ended</span><span><i class="k-reg k-rad" aria-hidden="true"></i>Country with a confirmed outage</span><span class="k-note">Hatching marks the country, not the area affected.</span></div>`
      : `<p class="small muted">${IO && !NO.fresh() ? 'The detection list is too old to draw, and Cloudflare lists no outage that names a country.' : 'No country has a detected or confirmed outage in these lists right now.'}</p>`}</section>`; }
  function drawMap(h) { const box = h.querySelector('.ns-map'), NO = window.OwlNetOut, d3 = window.d3, O = window.__obs; if (!box || !NO || !d3 || !O || !O.countries) return;
    const W = box.clientWidth && box.clientWidth < 600 ? 560 : 960, H = W / 2, pr = d3.geoNaturalEarth1().fitExtent([[4, 4], [W - 4, H - 4]], { type: 'Sphere' }), pa = d3.geoPath(pr);
    const svg = d3.select(box).select('svg').attr('viewBox', `0 0 ${W} ${H}`);
    svg.append('path').datum({ type: 'Sphere' }).attr('class', 'nm-sea').attr('d', pa);
    svg.append('path').datum(d3.geoGraticule10()).attr('class', 'nm-grat').attr('d', pa);
    svg.append('g').selectAll('path').data(O.countries).join('path').attr('class', 'nm-land').attr('d', pa);
    /* regions: the whole country hatched, in the look of its mark (see the note above mapSec) */
    const uid = 'nr' + Math.random().toString(36).slice(2, 7), defs = svg.append('defs'), lookOf = k => k.rad.length ? 'rad' : k.on ? 'on' : 'off';
    const pat = (id, size, draw) => { const p = defs.append('pattern').attr('id', uid + id).attr('patternUnits', 'userSpaceOnUse').attr('width', size).attr('height', size).attr('patternTransform', 'rotate(45)'); draw(p); };
    pat('on', 5, p => { p.append('rect').attr('width', 5).attr('height', 5).attr('fill', 'rgba(255,179,71,.16)'); p.append('line').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 5).attr('stroke', 'rgba(255,179,71,.95)').attr('stroke-width', 2); });
    pat('off', 7, p => { p.append('rect').attr('width', 7).attr('height', 7).attr('fill', 'rgba(255,179,71,.07)'); p.append('line').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 7).attr('stroke', 'rgba(255,179,71,.6)').attr('stroke-width', 1); });
    pat('rad', 6, p => { p.append('rect').attr('width', 6).attr('height', 6).attr('fill', 'rgba(255,236,200,.14)'); p.append('line').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 6).attr('stroke', 'rgba(255,236,200,.95)').attr('stroke-width', 1.6); p.append('line').attr('x1', 0).attr('y1', 0).attr('x2', 6).attr('y2', 0).attr('stroke', 'rgba(255,236,200,.95)').attr('stroke-width', 1.6); });
    const regs = svg.append('g').attr('class', 'nm-regs').selectAll('path').data(NO.marks().filter(k => NO.shape && NO.shape(k.code)), k => k.code).join('path')
      .attr('class', k => 'nm-reg nr-' + lookOf(k)).attr('data-cc', k => k.code).attr('d', k => pa(NO.shape(k.code))).attr('fill', k => `url(#${uid}${lookOf(k)})`);
    const tip = box.querySelector('.ns-maptip'); let pinned = null;
    const below = W < 960; if (below) { tip.classList.add('below'); box.after(tip); } /* a phone's map is too small to float a note over */
    const rowOf = k => h.querySelector(`.inc[data-cc~="${k.code}"]`);
    function show(k, el) { const r = box.getBoundingClientRect(), m = el.getBoundingClientRect();
      tip.innerHTML = NO.tipHtml(k) + (rowOf(k) ? '<br><button type="button" class="btn ns-go">See it in the list ↓</button>' : '');
      tip.hidden = false; if (below) { tip.style.left = tip.style.top = ''; } else { const x = m.left - r.left + m.width / 2, y = m.top - r.top + m.height / 2, tw = tip.offsetWidth, th = tip.offsetHeight;
      /* beside the mark when it fits, otherwise above or below it, never on top of it (on a phone it rarely fits beside) */
      let L, T; if (x + 16 + tw <= r.width - 4) { L = x + 16; T = y - 12; } else if (x - 16 - tw >= 4) { L = x - 16 - tw; T = y - 12; }
      else { L = x - tw / 2; T = y + 16 + th <= r.height - 4 ? y + 16 : y - 16 - th; }
      tip.style.left = Math.max(4, Math.min(r.width - tw - 4, L)) + 'px'; tip.style.top = Math.max(4, Math.min(r.height - th - 4, T)) + 'px'; }
      const go = tip.querySelector('.ns-go'); if (go) go.onclick = () => { const row = rowOf(k); if (!row) return; row.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
        h.querySelectorAll('.inc.ns-flash').forEach(x => x.classList.remove('ns-flash')); h.querySelectorAll(`.inc[data-cc~="${k.code}"]`).forEach(x => x.classList.add('ns-flash')); tip.hidden = true; pinned = null; }; }
    const sel = svg.append('g').selectAll('g.no').data(NO.marks(), k => k.code).join('g').attr('class', 'no').attr('tabindex', 0).attr('role', 'button').attr('aria-label', k => k.name)
      .attr('transform', k => { const p = pr([k.lon, k.lat]); return p ? `translate(${p[0]},${p[1]})` : null; });
    NO.mark2d(sel);
    sel.on('pointerenter', function (e, k) { if (!pinned) show(k, this); })
      .on('pointerleave', e => { if (!pinned && !tip.contains(e.relatedTarget)) tip.hidden = true; })
      .on('click', function (e, k) { e.stopPropagation(); pinned = k; show(k, this); })
      .on('keydown', function (e, k) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pinned = k; show(k, this); } });
    /* a hatched country answers like its mark: the note is placed by the mark, so it never covers it */
    const markEl = k => sel.filter(m => m.code === k.code).node();
    regs.on('pointerenter', (e, k) => { if (!pinned && e.pointerType === 'mouse') show(k, markEl(k)); })
      .on('pointerleave', e => { if (!pinned && !tip.contains(e.relatedTarget) && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('g.no,.nm-reg'))) tip.hidden = true; })
      .on('click', (e, k) => { e.stopPropagation(); pinned = k; show(k, markEl(k)); });
    tip.addEventListener('pointerleave', e => { if (!pinned && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('g.no,.nm-reg'))) tip.hidden = true; });
    svg.on('click', () => { pinned = null; tip.hidden = true; }); }
  function draw(force) { if (!host || !host.isConnected) { clearInterval(timer); host = null; return; }
    const D = window.DIS || {}, S = D.services || [], E = D.errors || [];
    const sig = (D.asOf || '') + '|' + S.length + '|' + flt + '|' + ((D.radar || {}).asOf || '') + '|' + ((D.ioda || {}).asOf || '') + '|' + ((D.radarTrends || {}).asOf || ''); if (!force && sig === last) return; last = sig; /* redraw only when the data or the filter changed, so reading is not interrupted */
    const sc = host.querySelector('.pg-gen'), keep = sc ? sc.scrollTop : 0;
    const B = S.filter(bad), NT = S.filter(note), OK = S.filter(s => kind(s) === 'ok');
    const NO = window.OwlNetOut, IO = NO && NO.data(), IOE = IO && NO.fresh() ? IO.events.slice(0, 40) : [];
    const RO = ((D.radar || {}).outages || []).slice().sort((x, y) => String(y[3]).localeCompare(String(x[3])));
    /* errors holds every failed read of the disruptions step; keep the ones that name a status page */
    const names = new Set(S.map(s => s[0])); const notRead = E.map(e => String(e)).filter(e => !/^(NVD|NWS|MBTA|MTA|BART|WMATA|CTA|Transit|FAA|GDELT)\b/.test(e)).map(e => e.replace(/ (HTTP \d+|fetch failed|Failed to fetch|timeout|The operation was aborted.*|not a status summary|unexpected format|not a feed).*$/i, '')).filter(n => n && !names.has(n));
    const groups = [...new Set(S.map(grp))]; if (flt !== 'all' && !groups.includes(flt)) flt = 'all';
    const show = g => flt === 'all' || flt === g;
    const inc = (s, i) => `<div class="inc ${/major|critical|outage|disruption/i.test(i[1] || '') ? 'red' : 'yellow'}"><b>${esc(s[0])}: ${esc(i[0])}</b><span class="meta">${[i[1] && esc(WORD[i[1]] || i[1]), i[2] && esc(i[2]), when(i[5]) && 'since ' + when(i[5])].filter(Boolean).join(' · ')} · <a href="${esc(i[3] || s[5])}" target="_blank" rel="noopener">${esc(s[0])} status page ↗</a></span>${i[4] ? `<span class="body">${esc(i[4])}</span>` : ''}</div>`;
    const comp = s => `<div class="inc ${red(s) ? 'red' : 'yellow'}"><b>${esc(s[0])}: ${esc(s[2] || 'not fully operational')}</b><span class="meta">${pcomps(s).length ? esc(pcomps(s).slice(0, 6).map(c => c[0] + ' (' + String(c[1]).replace(/_/g, ' ') + ')').join(', ')) + (pcomps(s).length > 6 ? '…' : '') + ' · ' : ''}<a href="${esc(s[5])}" target="_blank" rel="noopener">${esc(s[0])} status page ↗</a></span></div>`;
    const badBlock = g => { const L = B.filter(s => grp(s) === g); if (!L.length || !show(g)) return ''; return `<div class="ns-sub"><h4>${esc(g)} <span class="ns-n">${L.length}</span></h4><div class="sg-list">${L.map(s => probs(s).map(i => inc(s, i)).join('') + (!probs(s).length || pcomps(s).length ? comp(s) : '')).join('')}</div></div>`; };
    const noteRows = NT.filter(s => show(grp(s))).flatMap(s => advs(s).map(i => `<div class="inc"><b>${esc(s[0])}: ${esc(i[0])}</b><span class="meta">${[i[1] && esc(WORD[i[1]] || i[1]), i[2] && esc(i[2]), when(i[5]) && 'since ' + when(i[5])].filter(Boolean).join(' · ')} · <a href="${esc(i[3] || s[5])}" target="_blank" rel="noopener">${esc(s[0])} status page ↗</a></span>${i[4] ? `<span class="body">${esc(i[4])}</span>` : ''}</div>`).concat(!advs(s).length || mcomps(s).length ? [`<div class="inc"><b>${esc(s[0])}: ${esc(mcomps(s).length ? mcomps(s).slice(0, 6).map(c => c[0]).join(', ') + ' (under maintenance)' : s[2] || 'maintenance')}</b><span class="meta"><a href="${esc(s[5])}" target="_blank" rel="noopener">${esc(s[0])} status page ↗</a></span></div>`] : []));
    const okBlock = g => { const L = OK.filter(s => grp(s) === g); if (!L.length || !show(g)) return ''; return `<div class="ns-sub"><h4>${esc(g)} <span class="ns-n">${L.length}</span></h4><div class="ns-oklist">${L.map(s => `<a class="ns-okrow" href="${esc(s[5])}" target="_blank" rel="noopener">${dot('ok')}<b>${esc(s[0])}</b><span>${esc(s[2] || 'No problem reported')}</span></a>`).join('')}</div></div>`; };
    const nB = B.filter(s => show(grp(s))).length, nOK = OK.filter(s => show(grp(s))).length;
    const chip = (k, label, b, n) => `<button type="button" class="ns-chip" data-f="${esc(k)}" aria-pressed="${flt === k}">${b ? dot(b > 0 ? 'bad' : 'ok') : dot('ok')}${esc(label)} <span class="ns-n">${b ? b + ' of ' + n : n}</span></button>`;
    host.innerHTML = `<div class="pg-gen"><div class="ns-page">
      ${mapSec(NO, RO, IO)}
      <p class="lead">What ${S.length || 'the'} large networks, cloud platforms and online services say about themselves right now. Problems come first: an open incident, or a part a company marks as not fully working. Below them is every service that reports no problem. Each line is the company's own wording and links to its status page.</p>
      ${S.length ? `<div class="ns-sum"><span class="${B.length ? 'ns-bad' : ''}"><b>${B.length}</b> reporting a problem</span>${NT.length ? `<span><b>${NT.length}</b> with advisories or maintenance</span>` : ''}<span><b>${OK.length}</b> reporting no problem</span>${notRead.length ? `<span><b>${notRead.length}</b> not read</span>` : ''}<span class="ns-t">${D.asOf ? 'Collected ' + esc(when(D.asOf)) + ' · read again about every 10 minutes' : ''}</span></div>
      <div class="ns-chips" role="group" aria-label="Kind of service">${chip('all', 'All', B.length, S.length)}${groups.map(g => chip(g, g, B.filter(s => grp(s) === g).length, S.filter(s => grp(s) === g).length)).join('')}</div>` : '<p>The status pages have not loaded. Nothing is shown in their place; try again in a moment.</p>'}
      ${S.length ? `<section class="ns-g"><h3>${dot('bad')}Reporting a problem <span class="ns-n">${nB}</span></h3>${nB ? groups.map(badBlock).join('') : `<p class="ns-clear">No problem is reported${flt === 'all' ? ' by any status page that was read' : ' in this group'}.</p>`}</section>
      ${noteRows.length ? `<section class="ns-g"><h3>${dot('off')}Advisories and maintenance <span class="ns-n">${noteRows.length}</span></h3><p class="small muted">Items a company posts on its status page that it words as an advisory, a notice or planned maintenance. They are not counted as problems.</p><div class="sg-list">${noteRows.join('')}</div></section>` : ''}
      <section class="ns-g"><h3>${dot('ok')}Reporting no problem <span class="ns-n">${nOK}</span></h3>${nOK ? groups.map(okBlock).join('') : '<p class="small muted">None in this group.</p>'}</section>` : ''}
      ${RO.length ? `<section class="ns-g"><h3>Measured outages, last 7 days <span class="ns-n">${RO.length}</span></h3><p class="small muted">Outages Cloudflare has confirmed from its own traffic measurements and listed in its Radar Outage Center, in Cloudflare's words. These are independent of the companies' own reports above.</p><div class="sg-list">${RO.map(o => `<div class="inc ${o[4] ? '' : 'red'}" data-cc="${esc((Array.isArray(o[8]) ? o[8] : []).join(' '))}"><b>${esc([o[0], o[1]].filter(Boolean).join(' · ') || 'Location not given')}${o[2] ? ' <span class="ns-n">' + esc(o[2].replace(/_/g, ' ').toLowerCase()) + '</span>' : ''}</b><span class="meta">${esc(o[3] ? o[3] + ' UTC' : '')}${o[4] ? ' to ' + esc(o[4]) + ' UTC' : o[3] ? ' · no end time given' : ''}${o[6] ? ` · <a href="${esc(o[6])}" target="_blank" rel="noopener">source ↗</a>` : ''}</span>${o[7] ? `<span class="body">${esc(o[7])}</span>` : ''}${o[5] ? `<span class="body">${esc(o[5])}</span>` : ''}</div>`).join('')}</div>${window.owlSrc ? window.owlSrc('radar', { t: (D.radar || {}).asOf }) : ''}</section>` : ''}
      ${IO ? `<section class="ns-g"><h3>Detected outages by country, last 24 hours <span class="ns-n">${IOE.length}</span></h3>${NO.fresh() ? `<p class="small muted">Automated detections by IODA at Georgia Tech, which watches routing, probing and traffic signals for every country. A line here means one signal dropped; it is not a confirmed outage, and small places trigger more often. Also on the globe: People &amp; systems &gt; Internet outages by country.</p><div class="sg-list">${IOE.map(e => `<div class="inc ${e[5] ? 'yellow' : ''}" data-cc="${esc(e[0])}"><b>${esc(e[1])} <span class="ns-n">${e[5] ? 'still running when collected' : 'ended'}</span></b><span class="meta">${esc(NO.sig(e[4]))} · from ${esc(NO.fmtT(e[2]))} · ${esc(NO.len(e[3]))}${e[5] ? ' so far' : ''} · <a href="https://ioda.inetintel.cc.gatech.edu/country/${esc(e[0])}" target="_blank" rel="noopener">IODA ↗</a></span></div>`).join('') || '<p class="small">IODA lists no country-level outage in the last 24 hours.</p>'}</div>` : `<p class="small muted">The last list is from ${esc(NO.fmtT(IO.asOf))}, more than ${NO.staleHours} hours ago, so it is not shown.</p>`}${window.owlSrc ? window.owlSrc('ioda', { t: IO.asOf, b: 'Automated detections; not every one is a real outage, and local or mobile-only outages can be missed.' }) : ''}</section>` : ''}
      ${window.OwlNetTrends ? window.OwlNetTrends.html() : ''}
      ${notRead.length ? `<section class="ns-g"><h3>${dot('off')}Not read this time <span class="ns-n">${notRead.length}</span></h3><p class="small">${esc(notRead.join(' · '))}</p><p class="small muted">Their pages did not answer or changed format. Nothing is assumed about them, and an older answer is never shown as current.</p></section>` : ''}
      <section class="ns-g ns-how small"><h3>How to read this</h3>
        <p><b>These are self-reports.</b> A company decides what to post and when, often some time after people notice a problem, and small or regional faults may never be posted. "No problem" means the company reports none, not that everything works.</p>
        <p><b>What is missing.</b> Phone and home-internet providers publish no open outage feeds, so they are not here. For measured, independent views of internet outages by country and network, see <a href="https://radar.cloudflare.com/outage-center" target="_blank" rel="noopener">Cloudflare Radar's Outage Center ↗</a> and <a href="https://ioda.inetintel.cc.gatech.edu/" target="_blank" rel="noopener">IODA at Georgia Tech ↗</a>.</p>
        <p><b>The cables under the sea.</b> Nearly all traffic between continents travels through cables laid on the sea floor, and a cut cable is behind many of the outages listed above. No open, worldwide data set of those cables exists for this site to draw, so they are not on the globe. TeleGeography keeps the reference map: <a href="https://www.submarinecablemap.com/" target="_blank" rel="noopener">Submarine Cable Map ↗</a>.</p>
        <p><b>Not copied.</b> This page does not reproduce any company's dashboard, uptime figures or history: only its current state, with a link to the source.</p>
      </section>
      ${window.owlSrc ? window.owlSrc('status', { t: D.asOf, b: 'Self-reported, often late; a clean page is not proof of no fault.' }) : ''}
    </div></div>`;
    try { drawMap(host); } catch (e) { console.warn('netstatus map', e); }
    host.querySelectorAll('.ns-chip').forEach(b => b.onclick = () => { flt = b.dataset.f; draw(true); });
    if (window.OwlNetTrends) window.OwlNetTrends.wire(host);
    const sc2 = host.querySelector('.pg-gen'); if (sc2 && keep) sc2.scrollTop = keep; }
  function render(h) { host = h; last = ''; draw(true); clearInterval(timer); timer = setInterval(() => draw(false), 30000); }
  function open() { const P = window.OwlPage; if (!P) return; P.register('netstatus', { title: 'Internet & cloud status', render }); P.open('netstatus', { solo: true }); }
  addEventListener('obs:netstatus', open);
  if (/#netstatus\b/.test(location.hash)) setTimeout(open, 2500);
  /* ---------- Featured spots (the maintainer, 18 Nov 2026: feature internet and network status alongside Voyager) ----------
     A header chip, a card in the banner row and a strip at the top of the page when a company reports a major problem.
     All three only count and quote what the status pages say; none of them scores anything. */
  /* the notice above the panels is only for problems that began in the last 24 hours (the maintainer, 19 Nov 2026) */
  const DAY = 864e5, recent = i => { const t = Date.parse(i[5] || ''); return isFinite(t) && Date.now() - t < DAY; };
  const data = () => { const D = window.DIS || {}, S = D.services || []; const B = S.filter(bad); return { D, S, B, major: B.filter(s => red(s) && probs(s).some(recent)), radarOpen: ((D.radar || {}).outages || []).filter(o => o[3] && !o[4] && Date.now() - Date.parse(String(o[3]).replace(' ', 'T') + 'Z') < DAY) }; };
  const lines = B => B.flatMap(s => (probs(s).length ? probs(s) : [[s[2] || 'not fully operational']]).slice(0, 1).map(i => s[0] + ': ' + i[0]));
  let rot = 0;
  function spots() { const { D, S, B, major, radarOpen } = data();
    /* header chip, beside Voyager */
    const act = document.querySelector('.gnav .gn-act'); let chip = document.getElementById('gnNet');
    if (act && !chip) { chip = document.createElement('button'); chip.type = 'button'; chip.id = 'gnNet'; chip.className = 'gn-vy gn-net'; chip.hidden = true; chip.onclick = open; const v = document.getElementById('gnVoyager'); if (v) v.before(chip); else act.prepend(chip); }
    if (chip) { if (!S.length) chip.hidden = true; else { const h = `<i class="ns-dot ns-${B.length ? 'bad' : 'ok'}" aria-hidden="true"></i><span class="gv-l">Networks &amp; cloud · </span><span class="gv-s">Net </span><b>${B.length ? B.length + (B.length === 1 ? ' problem' : ' problems') : 'no problems'}</b><span class="gv-l"> reported</span>`; if (chip.innerHTML !== h) chip.innerHTML = h; chip.title = `${B.length} of ${S.length} large networks, cloud platforms and services report a problem on their own status pages right now. Open the full list.`; chip.hidden = false; } }
    /* card in the banner row */
    const row = document.getElementById('featRow'); let card = document.getElementById('featNet');
    if (row && !card) { card = document.createElement('button'); card.className = 'feat-c feat-net'; card.id = 'featNet'; card.innerHTML = '<span class="fh-i" aria-hidden="true">⇅</span><span class="fc-b"><b></b><small></small></span>'; card.onclick = open; row.appendChild(card); }
    if (card) { if (!S.length) card.hidden = true; else { card.hidden = false; const L = lines(B); card.querySelector('b').textContent = B.length ? `Networks: ${B.length} reporting problems` : 'Networks: no problems reported'; card.querySelector('small').textContent = L.length ? L[rot++ % L.length] : `${S.length} status pages read`; card.title = 'Internet & cloud status: what the big networks and cloud companies say is wrong right now'; } }
    /* strip above the panels when a company calls a problem major, or Cloudflare lists an outage with no end yet */
    const vb = document.getElementById('voyagerBanner'); let ban = document.getElementById('netBanner');
    if (vb && !ban) { ban = document.createElement('div'); ban.id = 'netBanner'; ban.className = 'ns-banner'; ban.hidden = true; ban.setAttribute('role', 'region'); ban.setAttribute('aria-label', 'Network problems reported now'); vb.after(ban); }
    if (ban) { const items = major.flatMap(s => probs(s).filter(recent).slice(0, 1).map(i => ({ k: s[0] + '|' + i[0], t: s[0] + ': ' + i[0], u: i[3] || s[5] }))).concat(radarOpen.slice(0, 2).map(o => ({ k: 'radar|' + o[3] + o[0], t: 'Cloudflare Radar: ' + (([o[0], o[1]].filter(Boolean).join(' · ') || 'outage') + (o[5] ? ', ' + o[5].slice(0, 110) : '')), u: o[6] || 'https://radar.cloudflare.com/outage-center' })));
      const key = items.map(x => x.k).sort().join('||'); let hid = ''; try { hid = localStorage.getItem('owl-net-banner') || ''; } catch (e) { }
      if (!items.length || hid === key) ban.hidden = true; else if (ban.dataset.k !== key || ban.hidden) { ban.dataset.k = key; ban.hidden = false;
        ban.innerHTML = `<div class="nb-t"><b>Major network or cloud problems reported in the last 24 hours</b><span>From each company's own status page${radarOpen.length ? ' and Cloudflare Radar' : ''}, in their words.</span></div><ul>${items.slice(0, 4).map(x => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)} ↗</a></li>`).join('')}</ul>${items.length > 4 ? `<span class="nb-more">and ${items.length - 4} more</span>` : ''}<button type="button" class="btn nb-open">See every network and service</button><button type="button" class="nb-x" aria-label="Hide this notice" title="Hide until something new is reported">×</button>`;
        ban.querySelector('.nb-open').onclick = open; ban.querySelector('.nb-x').onclick = () => { ban.hidden = true; try { localStorage.setItem('owl-net-banner', key); } catch (e) { } }; } } }
  let tries = 0; const boot = setInterval(() => { spots(); if (++tries > 40 || (document.getElementById('gnNet') && document.getElementById('featNet') && ((window.DIS || {}).services || []).length)) { clearInterval(boot); setInterval(spots, 9000); } }, 1500);
  window.OwlNetStatus = { open, kind, first: s => (probs(s)[0] || null), problems: () => ((window.DIS || {}).services || []).filter(bad).length };
  const st = document.createElement('style'); st.textContent = `.ns-page{max-width:980px;margin:0 auto;padding-bottom:30px}.ns-page .lead{font-size:1.05rem;line-height:1.6;max-width:72ch}
.ns-sum{display:flex;flex-wrap:wrap;gap:8px 22px;align-items:baseline;margin:14px 0 10px;padding:10px 14px;border:1px solid var(--line);border-radius:10px}.ns-sum b{font-size:1.3rem;margin-right:4px}.ns-sum .ns-bad b{color:var(--accent,#D9A441)}.ns-sum .ns-t{margin-left:auto;font-size:.78rem;color:var(--ink-3)}
.ns-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px}.ns-chip{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:.82rem;color:var(--ink);background:transparent;border:1px solid var(--line);border-radius:999px;padding:4px 11px;cursor:pointer}.ns-chip[aria-pressed="true"]{border-color:var(--accent,#D9A441);background:color-mix(in srgb,var(--accent,#D9A441) 14%,transparent)}
.ns-n{font-size:.78em;color:var(--ink-3);font-weight:400;margin-left:2px}
.ns-dot{display:inline-block;width:9px;height:9px;border-radius:50%;flex:none;margin-right:7px;vertical-align:baseline}.ns-chip .ns-dot{margin-right:0}.ns-dot.ns-ok{background:#3fb37f}.ns-dot.ns-bad{background:#e0a030}.ns-dot.ns-off{background:var(--ink-3,#888)}
.ns-g{margin:24px 0}.ns-g h3{margin:0 0 6px}.ns-sub{margin:12px 0}.ns-sub h4{margin:0 0 6px;font-size:.86rem;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-2)}.ns-g .sg-list{display:flex;flex-direction:column;gap:6px}.ns-page .inc .body{-webkit-line-clamp:4}
.ns-oklist{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:4px 14px}.ns-okrow{display:flex;align-items:baseline;gap:0;padding:5px 8px;border:1px solid var(--line);border-radius:8px;text-decoration:none;color:var(--ink);min-width:0;font-size:.86rem}.ns-okrow b{font-weight:600;margin-right:8px;white-space:nowrap}.ns-okrow span{color:var(--ink-3);font-size:.8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.ns-okrow:hover{border-color:var(--accent,#D9A441)}
.gn-net{display:inline-flex;align-items:center}.gn-net .ns-dot{margin-right:6px}.feat-net small{transition:opacity .25s}
.ns-banner{margin:0 0 14px;border:1px solid rgb(224 160 48 / .5);border-radius:16px;background:linear-gradient(135deg,rgb(224 160 48 / .12),rgb(10 14 22 / .5));padding:12px 44px 12px 16px;position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px}.ns-banner[hidden]{display:none}
.ns-banner .nb-t{display:flex;flex-direction:column;gap:2px;min-width:220px}.ns-banner .nb-t span{font-size:.76rem;color:var(--ink-3)}.ns-banner ul{margin:0;padding:0 0 0 18px;flex:1 1 320px;font-size:.86rem;line-height:1.5}.ns-banner .nb-more{font-size:.78rem;color:var(--ink-3)}
.ns-banner .nb-x{position:absolute;top:8px;right:10px;border:0;background:transparent;color:var(--ink-2);font-size:1.2rem;cursor:pointer;line-height:1}
.ns-map{position:relative;margin:8px 0 6px;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:rgb(10 14 22 / .35)}.ns-map>svg{display:block;width:100%;height:auto}
.ns-map .nm-sea{fill:rgb(20 32 52 / .55)}.ns-map .nm-grat{fill:none;stroke:rgb(255 255 255 / .06);stroke-width:.6}.ns-map .nm-land{fill:rgb(150 165 185 / .28);stroke:rgb(10 14 22 / .7);stroke-width:.5}
.ns-map .nm-reg{stroke:rgba(255,179,71,.9);stroke-width:1;cursor:pointer}.ns-map .nm-reg.nr-off{stroke:rgba(255,179,71,.6);stroke-dasharray:3 2}.ns-map .nm-reg.nr-rad{stroke:rgba(255,236,200,.95);stroke-width:1.3}.ns-map .nm-reg:hover{stroke-width:2}
.ns-regkey{margin-top:4px}.ns-regkey .k-reg{display:inline-block;width:22px;height:14px;flex:none;border-radius:3px;border:1px solid rgba(255,179,71,.9)}
.ns-regkey .k-on{background:repeating-linear-gradient(45deg,rgba(255,179,71,.95) 0 2px,rgba(255,179,71,.16) 2px 5px)}
.ns-regkey .k-off{border-style:dashed;border-color:rgba(255,179,71,.6);background:repeating-linear-gradient(45deg,rgba(255,179,71,.6) 0 1px,rgba(255,179,71,.07) 1px 7px)}
.ns-regkey .k-rad{border-color:rgba(255,236,200,.95);background:repeating-linear-gradient(45deg,rgba(255,236,200,.95) 0 1.6px,transparent 1.6px 6px),repeating-linear-gradient(-45deg,rgba(255,236,200,.95) 0 1.6px,rgba(255,236,200,.14) 1.6px 6px)}
.ns-regkey .k-note{font-style:italic}
.ns-map g.no{cursor:pointer;outline:none}.ns-map g.no:focus-visible .no-hit{stroke:#fff3e0;stroke-width:1.5}
.ns-maptip{position:absolute;z-index:2;max-width:280px;padding:7px 10px;border-radius:8px;font-size:.76rem;line-height:1.4;background:rgb(10 14 22 / .94);color:#fff3e0;border:1px solid rgb(255 179 71 / .45)}.ns-maptip .ns-go{margin-top:6px;font-size:.76rem}.ns-maptip.below{position:static;max-width:none;margin:0 0 8px;font-size:.82rem}
.ns-mapkey{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:.78rem;color:var(--ink-2)}.ns-mapkey span{display:inline-flex;align-items:center;gap:6px}.ns-mapkey svg{width:20px;height:20px;flex:none}
.ns-mapkey .k-pulse{fill:none;stroke:rgba(255,179,71,.45);stroke-width:2}.ns-mapkey .k-dot{fill:rgba(255,179,71,.95)}.ns-mapkey .k-ring{fill:none;stroke:rgba(255,179,71,.75);stroke-width:1.6}.ns-mapkey .k-dia{fill:none;stroke:rgba(255,236,200,.95);stroke-width:1.6}
.ns-page .inc.ns-flash{outline:2px solid #ffb347;outline-offset:2px;transition:outline-color 2s}
.ns-clear{font-weight:600}.ns-how p{line-height:1.6;max-width:78ch}`; document.head.appendChild(st);
})();
