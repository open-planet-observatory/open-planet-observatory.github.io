// ---------- Distance dots: the same two journeys on a round Earth and on a Mercator map (29 Dec 2026) ----------
// A reader suggested it: put a dot every 1,000 km along two paths from the same place and compare a globe with a flat map.
// The maintainer chose a side-by-side figure (not a layer on the main globe, whose Flat view is not Mercator and distorts
// far less), a few ready pairs plus pick-your-own, and four ages (the Classroom lesson "mapdots" drives this page).
//
// What is real and what is not:
//  - City positions are Wikidata's coordinates (CC0), read 29 Dec 2026, rounded to 0.001 degree: a point in each city, not an
//    airport.
//  - Distances are worked out here on the WGS84 ellipsoid with Vincenty's formula (to the nearest km). If that formula does
//    not settle (two places almost exactly opposite each other) the page uses a sphere and says so.
//  - The path drawn is the great circle on a sphere, and the dots sit at each 1,000 km of the measured distance along it.
//    The difference from the ellipsoid's own shortest path is far thinner than the line.
//  - These are shortest paths, NOT flight routes: real flights follow winds, airways and closed airspace. No aircraft or
//    flight data is used.
//  - "How long the line is on the Mercator map" is measured on the map itself, in the map's own units, and only ever shown
//    as one line compared with the other.
// Nothing is collected or stored. Undo completely: remove this file from build/build.mjs and the "dots" action in src/learn.js.
(function () {
  const html = document.documentElement; if (!html.classList.contains('ops') || !window.OBS_HOSTED) return;
  const O = () => window.__obs || {}, RAD = Math.PI / 180;
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CITIES = [["Anchorage",61.217,-149.894],["Auckland",-36.849,174.765],["Bangkok",13.75,100.517],["Beijing",39.904,116.408],["Berlin",52.517,13.383],["Buenos Aires",-34.6,-58.382],["Cairo",30.044,31.236],["Cape Town",-33.925,18.424],["Chicago",41.882,-87.628],["Dakar",14.673,-17.432],["Delhi",28.667,77.217],["Dubai",25.27,55.309],["Helsinki",60.171,24.938],["Hong Kong",22.278,114.159],["Honolulu",21.305,-157.857],["Istanbul",41.01,28.96],["Jakarta",-6.175,106.827],["Johannesburg",-26.204,28.042],["Kinshasa",-4.322,15.312],["Kuala Lumpur",3.148,101.695],["Lagos",6.456,3.394],["Lima",-12.06,-77.037],["London",51.507,-0.128],["Los Angeles",34.052,-118.244],["Madrid",40.417,-3.703],["Mexico City",19.354,-99.136],["Moscow",55.751,37.617],["Mumbai",19.076,72.877],["Nairobi",-1.286,36.817],["New York",40.713,-74.006],["Nuuk",64.175,-51.733],["Osaka",34.694,135.502],["Oslo",59.913,10.739],["Paris",48.857,2.352],["Perth",-31.956,115.86],["Quito",-0.22,-78.513],["Reykjavík",64.147,-21.935],["Rome",41.893,12.483],["Santiago",-33.438,-70.65],["Seoul",37.56,126.99],["Singapore",1.3,103.8],["Sydney",-33.868,151.21],["São Paulo",-23.55,-46.634],["Tokyo",35.689,139.692],["Toronto",43.67,-79.387],["Vancouver",49.261,-123.114]]; /* [name, latitude, longitude] */
  const PRESETS = { rome: ['Rome', 'Osaka', 'Kuala Lumpur', 'Nearly the same distance'], tokyo: ['London', 'Tokyo', 'Johannesburg', 'Looks twice as long'], equator: ['Quito', 'Kinshasa', 'Nairobi', 'Along the Equator'], atlantic: ['New York', 'Madrid', 'Lima', 'East against south'] };
  const city = n => CITIES.find(c => c[0] === n);
  let S = { from: 'Rome', a: 'Osaka', b: 'Kuala Lumpur', show: 'both', dots: true, lesson: false }, host = null, rot = null;

  // distance on the WGS84 ellipsoid (Vincenty's inverse formula), km; null if it does not converge
  function vincenty(p, q) { const a = 6378137, f = 1 / 298.257223563, b = a * (1 - f), U1 = Math.atan((1 - f) * Math.tan(p[1] * RAD)), U2 = Math.atan((1 - f) * Math.tan(q[1] * RAD)), L = (q[2] - p[2]) * RAD;
    let lam = L, ss, cs, sg, sa, c2, cm, i = 0; const sU1 = Math.sin(U1), cU1 = Math.cos(U1), sU2 = Math.sin(U2), cU2 = Math.cos(U2);
    for (; i < 200; i++) { const sl = Math.sin(lam), cl = Math.cos(lam); ss = Math.hypot(cU2 * sl, cU1 * sU2 - sU1 * cU2 * cl); if (!ss) return 0; cs = sU1 * sU2 + cU1 * cU2 * cl; sg = Math.atan2(ss, cs); sa = cU1 * cU2 * sl / ss; c2 = 1 - sa * sa; cm = c2 ? cs - 2 * sU1 * sU2 / c2 : 0;
      const C = f / 16 * c2 * (4 + f * (4 - 3 * c2)), l2 = L + (1 - C) * f * sa * (sg + C * ss * (cm + C * cs * (-1 + 2 * cm * cm))); if (Math.abs(l2 - lam) < 1e-12) { lam = l2; break; } lam = l2; }
    if (i >= 200) return null; const u2 = c2 * (a * a - b * b) / (b * b), A = 1 + u2 / 16384 * (4096 + u2 * (-768 + u2 * (320 - 175 * u2))), B = u2 / 1024 * (256 + u2 * (-128 + u2 * (74 - 47 * u2)));
    const ds = B * ss * (cm + B / 4 * (cs * (-1 + 2 * cm * cm) - B / 6 * cm * (-3 + 4 * ss * ss) * (-3 + 4 * cm * cm))); return b * A * (sg - ds) / 1000; }
  const sphere = (p, q) => window.d3.geoDistance([p[2], p[1]], [q[2], q[1]]) * 6371.0088;
  // one journey: its length, the path, a dot at each 1,000 km, the farthest it gets from the Equator, and its length on a Mercator map
  function route(from, to) { const d3 = window.d3, P = city(from), Q = city(to); let km = vincenty(P, Q), onSphere = false; if (km === null) { km = sphere(P, Q); onSphere = true; }
    const ip = d3.geoInterpolate([P[2], P[1]], [Q[2], Q[1]]), N = 160, pts = []; for (let i = 0; i <= N; i++) pts.push(ip(i / N));
    const dots = []; for (let k = 1; k * 1000 < km - 1; k++) dots.push(ip(k * 1000 / km));
    let far = 0, m = 0; const my = la => Math.log(Math.tan(Math.PI / 4 + la * RAD / 2));
    for (let i = 0; i <= N; i++) { if (Math.abs(pts[i][1]) > Math.abs(far)) far = pts[i][1]; if (i) { let dx = (pts[i][0] - pts[i - 1][0]) * RAD; if (dx > Math.PI) dx -= 2 * Math.PI; if (dx < -Math.PI) dx += 2 * Math.PI; m += Math.hypot(dx, my(pts[i][1]) - my(pts[i - 1][1])); } }
    return { from, to, km, onSphere, pts, dots, far, merc: m, line: { type: 'LineString', coordinates: pts } }; }
  const num = v => Math.round(v).toLocaleString('en-US');
  const pct = (x, y) => { const p = (x / y - 1) * 100; return Math.abs(p) < 0.05 ? 'the same length as' : (Math.abs(p) < 10 ? Math.abs(p).toFixed(1) : String(Math.round(Math.abs(p)))) + '% ' + (p > 0 ? 'longer than' : 'shorter than'); };
  function facts() { const A = route(S.from, S.a), B = route(S.from, S.b); return { A, B }; }

  const st = document.createElement('style');
  st.textContent = `
.dd{max-width:1080px;margin:0 auto;padding:2px 4px 36px;color:var(--ink)}
.dd-maps{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-width:780px}
.dd-maps.one{grid-template-columns:minmax(0,1fr);max-width:400px}
.dd-fig{margin:0;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:rgb(10 14 22 / .35)}
.dd-fig[hidden]{display:none}.dd-fig svg{display:block;width:100%;height:auto;touch-action:none}
.dd-fig figcaption{padding:5px 10px 7px;font-size:.78rem;color:var(--ink-2);border-top:1px solid var(--line)}
.dd-fig figcaption b{color:var(--ink)}
.dd .d-sea{fill:rgb(20 32 52 / .6)}.dd .d-grat{fill:none;stroke:rgb(255 255 255 / .09);stroke-width:.6}.dd .d-eq{fill:none;stroke:rgb(255 255 255 / .28);stroke-width:.8;stroke-dasharray:3 3}
.dd .d-land{fill:rgb(150 165 185 / .3);stroke:rgb(10 14 22 / .7);stroke-width:.4}
.dd .d-line{fill:none;stroke-width:2.2;stroke-linecap:round}.dd .d-a{stroke:#ffb347}.dd .d-b{stroke:#6fd3ff}
.dd .d-dot{stroke:#0b0e14;stroke-width:1}.dd .d-dot.d-a{fill:#ffb347}.dd .d-dot.d-b{fill:#6fd3ff}
.dd .d-city{fill:#fff;stroke:#0b0e14;stroke-width:1.2}.dd .d-lab{font:600 11px Public Sans,system-ui,sans-serif;fill:#fff;paint-order:stroke;stroke:#0b0e14;stroke-width:3px}
.dd-say{font-size:1.02rem;line-height:1.5;margin:12px 0 6px;max-width:68ch}.dd-say b.a{color:#ffb347}.dd-say b.b{color:#6fd3ff}
.dd-row{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}.dd-row .chip{min-height:36px}
.dd-pick{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:8px 0 4px;font-size:.86rem}
.dd-pick label{display:inline-flex;align-items:center;gap:6px}.dd-pick select{font:inherit;min-height:36px;padding:4px 8px;border-radius:8px;border:1px solid var(--line);background:var(--panel,#121d2a);color:inherit;max-width:44vw}
.dd i.ia,.dd i.ib{width:12px;height:12px;border-radius:50%;display:inline-block;vertical-align:-1px}.dd i.ia{background:#ffb347}.dd i.ib{background:#6fd3ff}
.dd-t{border-collapse:collapse;margin:10px 0;font-size:.86rem;max-width:100%}.dd-t th,.dd-t td{text-align:left;padding:6px 12px 6px 0;border-bottom:1px solid var(--line);vertical-align:top}
.dd-t th{font-weight:600;color:var(--ink-2)}.dd-t td b{font-variant-numeric:tabular-nums}
.dd-note{font-size:.78rem;color:var(--ink-2);line-height:1.5;max-width:78ch}
.dd h3{font-size:1rem;margin:16px 0 4px}
@media (min-width:1000px){.dd.dd-lesson .dd-maps{margin-left:430px}}
@media (max-width:640px){.dd.dd-lesson .dd-maps.one{max-width:215px;margin:0 auto}.dd-maps{gap:6px}.dd-fig figcaption{font-size:.7rem;padding:3px 6px 5px}.dd .d-lab{font-size:15px}.dd-say{font-size:.95rem}}`;
  document.head.appendChild(st);

  function draw() { if (!host || !host.isConnected) return; const d3 = window.d3, land = O().countries || [], { A, B } = facts(), W = 300;
    const both = S.show === 'both', gF = host.querySelector('.dd-globe'), fF = host.querySelector('.dd-flat'); gF.hidden = S.show === 'flat'; fF.hidden = S.show === 'globe'; host.querySelector('.dd-maps').classList.toggle('one', !both);
    host.querySelector('.dd').classList.toggle('dd-lesson', !!S.lesson);
    /* the globe turns to face the middle of the two journeys, unless the reader has dragged it */
    const all = A.pts.concat(B.pts), c = d3.geoCentroid({ type: 'MultiPoint', coordinates: all }); if (!rot) rot = [-c[0], -c[1] * 0.85];
    const maps = [[gF, d3.geoOrthographic().rotate(rot).fitExtent([[6, 6], [W - 6, W - 6]], { type: 'Sphere' }).clipAngle(90), true],
      [fF, d3.geoMercator().fitExtent([[0, 0], [W, W]], { type: 'Polygon', coordinates: [[[-180, -66], [-180, 85.05], [0, 85.05], [180, 85.05], [180, -66], [0, -66], [-180, -66]]] }).clipExtent([[0, 0], [W, W]]), false]];
    for (const [fig, pr, globe] of maps) { if (fig.hidden) continue; const small = fig.clientWidth && fig.clientWidth < 230, pa = d3.geoPath(pr).pointRadius(small ? 5.2 : 3.4), /* a phone draws each map about 160 px wide: bigger dots there */ svg = d3.select(fig).select('svg').attr('viewBox', `0 0 ${W} ${W}`); svg.selectAll('*').remove();
      svg.append('path').datum({ type: 'Sphere' }).attr('class', 'd-sea').attr('d', pa);
      svg.append('path').datum(d3.geoGraticule().step([30, 30])()).attr('class', 'd-grat').attr('d', pa);
      svg.append('g').selectAll('path').data(land).join('path').attr('class', 'd-land').attr('d', pa);
      svg.append('path').datum({ type: 'LineString', coordinates: d3.range(-180, 181, 4).map(x => [x, 0]) }).attr('class', 'd-eq').attr('d', pa);
      for (const [R, k] of [[B, 'b'], [A, 'a']]) { svg.append('path').datum(R.line).attr('class', 'd-line d-' + k).attr('d', pa).style('stroke-width', small ? 3.2 : null);
        if (S.dots) svg.append('path').datum({ type: 'MultiPoint', coordinates: R.dots }).attr('class', 'd-dot d-' + k).attr('d', pa); }
      const lab = (n, dy) => { const P = city(n), xy = pr([P[2], P[1]]); if (!xy || (globe && d3.geoDistance([P[2], P[1]], [-rot[0], -rot[1]]) > Math.PI / 2)) return; if (xy[0] < 0 || xy[0] > W || xy[1] < 0 || xy[1] > W) return;
        svg.append('circle').attr('class', 'd-city').attr('cx', xy[0]).attr('cy', xy[1]).attr('r', 3.2); const right = xy[0] < W * 0.62;
        svg.append('text').attr('class', 'd-lab').attr('x', xy[0] + (right ? 6 : -6)).attr('y', xy[1] + dy).attr('text-anchor', right ? 'start' : 'end').text(n); };
      lab(S.from, -6); lab(S.a, 12); lab(S.b, 12);
      if (globe) svg.call(d3.drag().on('drag', e => { rot = [rot[0] + e.dx * 0.5, Math.max(-85, Math.min(85, rot[1] - e.dy * 0.5))]; draw(); })); }
    const say = host.querySelector('.dd-say'), an = `<b class="a">${esc(S.from)} to ${esc(S.a)}</b>`, bn = `<b class="b">${esc(S.from)} to ${esc(S.b)}</b>`;
    say.innerHTML = S.dots ? `On the Earth, ${an} is ${pct(A.km, B.km)} ${bn}. On the Mercator map its line is ${pct(A.merc, B.merc)} the other.` : `Two journeys from ${esc(S.from)}: ${an} and ${bn}. Which one is longer?`;
    const stretch = R => { const la = Math.abs(R.far); return la < 1 ? 'stays on the Equator, where this map does not stretch at all' : `${la.toFixed(0)}° ${R.far > 0 ? 'north' : 'south'}, where this map stretches distances ${(1 / Math.cos(la * RAD)).toFixed(1)} times`; };
    host.querySelector('.dd-t').innerHTML = S.dots ? `<tr><th></th><th><i class="ia"></i> ${esc(S.from)} to ${esc(S.a)}</th><th><i class="ib"></i> ${esc(S.from)} to ${esc(S.b)}</th></tr>
      <tr><th>Shortest distance over the Earth</th><td><b>${num(A.km)} km</b></td><td><b>${num(B.km)} km</b></td></tr>
      <tr><th>Dots, one every 1,000 km</th><td><b>${A.dots.length}</b></td><td><b>${B.dots.length}</b></td></tr>
      <tr><th>Farthest from the Equator</th><td>${stretch(A)}</td><td>${stretch(B)}</td></tr>` : '';
    host.querySelectorAll('.dd-row [data-p]').forEach(b => { const P = PRESETS[b.dataset.p]; b.setAttribute('aria-pressed', String(P[0] === S.from && P[1] === S.a && P[2] === S.b)); });
    for (const [id, v] of [['ddFrom', S.from], ['ddA', S.a], ['ddB', S.b]]) { const e = host.querySelector('#' + id); if (e && e.value !== v) e.value = v; }
    const sph = host.querySelector('.dd-sph'); if (sph) sph.hidden = !(A.onSphere || B.onSphere); }
  function page(h) { host = h; const opts = CITIES.map(c => `<option>${esc(c[0])}</option>`).join('');
    h.innerHTML = `<div class="pg-gen"><div class="dd">
      <div class="dd-maps"><figure class="dd-fig dd-globe"><svg role="img" aria-label="The two journeys drawn on a round Earth"></svg><figcaption><b>The round Earth.</b> Drag to turn it.</figcaption></figure>
      <figure class="dd-fig dd-flat"><svg role="img" aria-label="The same two journeys drawn on a Mercator map"></svg><figcaption><b>A Mercator map,</b> one of the most used flat maps.</figcaption></figure></div>
      <p class="dd-say" role="status" aria-live="polite"></p>
      <div class="dd-row" role="group" aria-label="Ready pairs">${Object.entries(PRESETS).map(([k, p]) => `<button type="button" class="chip" data-p="${k}" aria-pressed="false"><span>${esc(p[3])}</span></button>`).join('')}</div>
      <div class="dd-pick"><label>From <select id="ddFrom">${opts}</select></label><label><i class="ia"></i>to <select id="ddA">${opts}</select></label><label><i class="ib"></i>and to <select id="ddB">${opts}</select></label></div>
      <table class="dd-t"></table>
      <h3>How to read it</h3>
      <p class="dd-note">Every dot is 1,000 km of real distance from the one before it. On the round Earth the dots are evenly spaced (they only look closer together where the globe curves away from you; turn it to check). On the Mercator map the gaps grow the farther a journey goes from the Equator, because this kind of map stretches everything more and more toward the poles: that is where a line's extra length comes from. The dashed line is the Equator.</p>
      <p class="dd-note">These are the shortest paths over the Earth's surface, not flight routes: real flights bend for winds, airways and closed airspace, and no flight data is used here. Distances are worked out on this page from each city's position on the WGS84 model of the Earth; the positions are a point in each city from <a href="https://www.wikidata.org/" target="_blank" rel="noopener">Wikidata</a> (CC0), not an airport. Land shapes are the site's own country outlines. <span class="dd-sph" hidden>These two places are almost exactly opposite each other, so this distance is worked out on a sphere instead.</span></p>
      <p class="dd-note">More: <a href="https://www.usgs.gov/media/images/great-circlegif" target="_blank" rel="noopener">USGS: Great Circle</a> · <a href="https://pubs.usgs.gov/unnumbered/70043847/report.pdf" target="_blank" rel="noopener">USGS: Exploring Maps</a></p>
    </div></div>`;
    h.querySelectorAll('.dd-row [data-p]').forEach(b => b.onclick = () => set({ preset: b.dataset.p, show: 'both', dots: true }));
    const pick = () => { const f = h.querySelector('#ddFrom').value, a = h.querySelector('#ddA').value, b = h.querySelector('#ddB').value; if (a === f || b === f || a === b) { draw(); return; } /* a journey needs two different places: put the menus back */ set({ from: f, a, b, show: 'both', dots: true }); };
    h.querySelectorAll('.dd-pick select').forEach(s => s.onchange = pick);
    S.lesson = !!(window.OwlLearn && window.OwlLearn.running); draw(); }
  // spec: {preset} or {from, a, b}; show: 'both' | 'flat' | 'globe'; dots: true | false; lesson: true while a lesson drives the page
  function set(spec) { spec = spec || {}; const P = spec.preset && PRESETS[spec.preset]; const from = P ? P[0] : spec.from || S.from, a = P ? P[1] : spec.a || S.a, b = P ? P[2] : spec.b || S.b;
    if (!city(from) || !city(a) || !city(b) || a === from || b === from || a === b) return false; if (from !== S.from || a !== S.a || b !== S.b) rot = null;
    S = { from, a, b, show: ['both', 'flat', 'globe'].includes(spec.show) ? spec.show : S.show, dots: spec.dots === undefined ? S.dots : !!spec.dots, lesson: spec.lesson === undefined ? S.lesson : !!spec.lesson }; draw(); return true; }
  function open(spec) { const P = window.OwlPage; if (!P || !window.d3) return false; if (spec) { S.lesson = !!spec.lesson; } else { S.show = 'both'; S.dots = true; S.lesson = false; } if (!(P.isOpen() && P.current() === 'dots')) P.open('dots', { solo: true }); return spec ? set(spec) : (draw(), true); }
  function close() { const P = window.OwlPage; S.lesson = false; if (P && P.isOpen() && P.current() === 'dots') P.close(); }
  const reg = () => { if (window.OwlPage) window.OwlPage.register('dots', { title: 'Distance dots: a globe against a flat map', render: page }); else setTimeout(reg, 300); }; reg();
  addEventListener('obs:dots', () => open());
  /* the numbers for a ready pair, for the lesson's sentences (worked out the same way as the page's own) */
  function calc(k) { const P = PRESETS[k]; if (!P || !window.d3) return null; const A = route(P[0], P[1]), B = route(P[0], P[2]), fx = R => Math.abs(R.far);
    return { from: P[0], a: P[1], b: P[2], akm: num(A.km), bkm: num(B.km), adots: A.dots.length, bdots: B.dots.length, real: pct(A.km, B.km), map: pct(A.merc, B.merc), afar: fx(A).toFixed(0), astretch: (1 / Math.cos(fx(A) * RAD)).toFixed(1), bfar: fx(B).toFixed(0), bstretch: (1 / Math.cos(fx(B) * RAD)).toFixed(1) }; }
  window.OwlDots = { open, close, set, calc, state: () => { const { A, B } = facts(); return { ...S, a_km: A.km, b_km: B.km, a_dots: A.dots.length, b_dots: B.dots.length, a_merc: A.merc, b_merc: B.merc, a_far: A.far, b_far: B.far }; }, presets: Object.keys(PRESETS), cities: CITIES.map(c => c[0]) };
})();
