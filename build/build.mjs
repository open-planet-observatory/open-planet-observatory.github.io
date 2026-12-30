// Builds the page.
//   node build/build.mjs hosted <dataDir> <outDir>   → public site: index.html + data/ (data loaded as files, live updates on)
//   node build/build.mjs claude <dataDir> <outFile>  → single-file prototype for claude.ai (data inlined, no skeleton tags)
import fs from 'node:fs/promises';
import path from 'node:path';
const [mode = 'hosted', dataDir = 'data-seed', out = mode === 'hosted' ? 'dist' : 'dist-claude/index.html'] = process.argv.slice(2);
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const read = p => fs.readFile(path.join(ROOT, p), 'utf8');
let s = await read('src/page.tmpl.html');
const VENDORS = [
  ['https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js', 'd3/dist/d3.min.js', 'd3.min.js'],
  ['https://cdnjs.cloudflare.com/ajax/libs/topojson/3.0.2/topojson.min.js', 'topojson-client/dist/topojson-client.min.js', 'topojson-client.min.js'],
  ['https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/dist/satellite.min.js', 'satellite.js/dist/satellite.min.js', 'satellite.min.js'],
  ['https://unpkg.com/h3-js@4.1.0/dist/h3-js.umd.js', 'h3-js/dist/h3-js.umd.js', 'h3-js.umd.js'],
];
const await_hooks = await read('src/hooks.js'); const datablock = await read('src/datablock.js'); const opsCss = await read('src/ops.css');
const NAMES = { snap: 'SNAP', nature: 'NAT', watch: 'WATCH', economy: 'ECON', unexplained: 'UNEXP', situations: 'SIT', signals: 'SIG', disruptions: 'DIS' };
const extras = await read('src/extras.js'), live = await read('src/live.js'), nature = await read('src/nature.js'), country = await read('src/country.js'), ops = await read('src/ops.js'), globe3d = (await read('src/wind.js')) + '\n;' + (await read('src/globe3d.js')) + '\n;' + (await read('src/airq.js')) + '\n;' + (await read('src/airglide.js')) + '\n;' + (await read('src/netout.js')) + '\n;' + (await read('src/ixlayer.js')) + '\n;' + (await read('src/spacebar.js')) + '\n;' + (await read('src/lightning.js')) + '\n;' + (await read('src/compare.js')) + '\n;' + (await read('src/sunmodel.js')), moon = await read('src/moon.js'), ai = await read('src/ai.js'), owl = (await read('src/owlmanac.js')) + '\n;' + (await read('src/deck.js')) + '\n;' + (await read('src/startview.js')) + '\n;' + (await read('src/ask.js')) + '\n;' + (await read('src/nettrends.js')) + '\n;' + (await read('src/netstatus.js')), chk = (await read('src/checks.js')) + '\n;' + (await read('src/status.js')), clim = await read('src/climate.js'), haz = (await read('src/hazards.js')) + '\n;' + (await read('src/lora.js')), grav = await read('src/gravity.js'), uni = await read('src/universe.js'), tips = await read('src/tips.js'), worlds = await read('src/worlds.js'), voyager = await read('src/voyager.js'), almanac = await read('src/almanac.js'), navjs = await read('src/nav.js'), gamejs = await read('src/game.js'), sitetour = (await read('src/sitetour.js')) + '\n;' + (await read('src/learn.js')), histjs = await read('src/history.js'), recjs = await read('src/records.js'), untoldjs = await read('src/untold.js'), pagejs = (await read('src/page.js')) + '\n;' + (await read('src/pitch.js')) + '\n;' + (await read('src/dots.js')), skyjs = (await read('src/sky.js')) + '\n;' + (await read('src/eclipse-core.js')) + '\n;' + (await read('src/eclipse.js')), skyfind = await read('src/skyfind.js'), insidejs = await read('src/inside.js'), predjs = await read('src/predictions.js'), fdjs = await read('src/forecastdesk.js'), boardsjs = await read('src/boards.js'), huntjs = await read('src/hunt.js'), themesjs = await read('src/huntthemes.js'), weeklyjs = await read('src/weekly.js'), spacejs = await read('src/spacefind.js'), owljs = await read('src/owlhunt.js'), hubjs = await read('src/playhub.js'), moonjs = await read('src/moonglobe.js'), music = await read('src/music.js');
// version stamp for the star module, so a new release isn't hidden behind the browser's cached copy
const STARS_VER = (await import('node:crypto')).createHash('md5').update(await read('src/stars.js')).digest('hex').slice(0, 10);
const COSMOS_VER = (await import('node:crypto')).createHash('md5').update(await read('src/cosmos.js')).digest('hex').slice(0, 10);
const logoB64 = (await fs.readFile(path.join(ROOT, 'src', 'brand', 'owlmanac-96.png'))).toString('base64');
const astro = (await read('node_modules/astronomy-engine/astronomy.browser.min.js')).replace(/<\/script/g, '<\\/script');
const CESIUM_VERSION = JSON.parse(await read('node_modules/cesium/package.json')).version;
const ionToken = process.env.CESIUM_ION_TOKEN || '';
// Pull-request preview (20 Nov 2026, .github/workflows/preview.yml): OWL_PREVIEW=1 marks the build as a preview of a proposed
// change — a fixed banner saying so and when its data was copied from the live site, and no search-engine indexing.
// Never set by the publish workflow, so theowlmanac.com is built exactly as before.
const PREVIEW = process.env.OWL_PREVIEW === '1';
const PREVIEW_SHA = (process.env.OWL_PREVIEW_SHA || '').replace(/[^0-9a-f]/gi, '').slice(0, 7);
// The numbers the site advertises about itself (15 Dec 2026: the welcome screen's short pitch and the "Why The Owlmanac"
// page, src/pitch.js). They are COUNTED here at build time so they can never be typed wrong or go stale:
//   all     every row of the Sources list (window.LIBRARY in src/page.tmpl.html)
//   used    rows whose status is map, panel, chart or book (not "link"), leaving out the categories that only feed menus
//           hidden from visitors (Economy, Watch, Tech & industry)
//   live    of those, rows whose stated cadence is hourly or faster
//   lessons / stories   from the lesson file and the Untold history file
const FACTS = await (async () => { const m = s.match(/window\.LIBRARY=\[\n([\s\S]*?)\n\s*\];/); const rows = m ? m[1].split('\n').map(l => l.trim().replace(/,$/, '')).filter(l => l.startsWith('[')).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean) : [];
  const hidden = c => /^Watch/.test(c) || ['Economy', 'Economy & markets', 'Tech & industry'].includes(c), used = rows.filter(r => r[7] !== 'link' && !hidden(r[0]));
  const LIVE = /^(live|hourly|half-hourly|every (\d+ )?(s|min|minute|minutes)\b|every few minutes|about every \d+ minutes|\d+ ?min|5–10 s|as (issued|detected))/i;
  const lessons = JSON.parse(await read('src/assets/learn/lessons.json')).lessons.length, stories = (JSON.parse(await read('src/assets/history/untold.json')).stories || []).length;
  if (rows.length < 100 || used.length < 50) throw new Error('build: could not count the Sources list for the site facts (' + rows.length + ' rows)');
  return { all: rows.length, used: used.length, live: used.filter(r => LIVE.test(r[3])).length, lessons, stories }; })();
// Welcome choices (10 Dec 2026, calmer first visit step 3): "What brings you here?" with four choices on top; the earlier
// starting points are unchanged inside "More ways in". src/owlmanac.js wires both.
// Intro splash (hosted only): painted before any script runs, so the first thing a visitor sees is the Owlmanac art. owlmanac.js dismisses it.
// Skipped when the page is opened straight into a sky view or a #page= link (the Untold reading pages link back that way, 7 Dec 2026), when the visitor already saw it this session, or when ?nosplash is set.
// BRAND RULE: the splash title keeps its ™ (<sup class="tm">); never ®. See README "Trademarks".
const SPLASH = `<script>window.OWL_FACTS=${JSON.stringify(FACTS)};(function(){var H='<div id="owlSplash" role="dialog" aria-label="Welcome to The Owlmanac Observatory"><picture><source media="(max-width:640px)" srcset="brand/owl-phone-1080.jpg"><source media="(max-width:1400px)" srcset="brand/owl-banner-1280.jpg"><img src="brand/owl-banner-2048.jpg" alt="Engraved owls fly out of a star-shaped polyhedron into deep space" fetchpriority="high" decoding="async"></picture><div class="shade"></div><div class="mark3d" aria-hidden="true"></div><div class="k">Live public data · free · for research and education</div><div class="lock"><h1>The Owlmanac<sup class="tm">™</sup> Observatory</h1><span class="sp-beta" title="The site is new and still changing">Beta</span><p class="sp-pitch">The whole planet, live, on one globe. Every number with its source.</p><ul class="sp-stats"><li><b>${FACTS.used}</b>sources on the globe</li><li><b>${FACTS.live}</b>update hourly or faster</li><li><b>${FACTS.lessons}</b>lessons, four ages each</li><li><b>${FACTS.stories}</b>untold histories</li></ul><button type="button" class="sp-whybtn" data-sp="why">See everything it can do →</button><div class="sp-why" role="group" aria-labelledby="spWhyH"><h2 id="spWhyH">What brings you here?</h2><div class="sp-whys"><button type="button" class="spw" data-why="look"><b>Just looking</b><span>The live globe, kept calm, with a few questions to start from.</span></button><button type="button" class="spw" data-why="teach"><b>Teach or learn</b><span>Lessons on the live globe for every age.</span></button><button type="button" class="spw" data-why="research"><b>Research</b><span>Every layer on, each with its source and blind spot.</span></button><button type="button" class="spw" data-why="play"><b>Play</b><span>Daily games on the real Earth and sky.</span></button></div></div><details class="sp-more"><summary>More ways in</summary><div class="sp-feat"><button type="button" class="spf spf-owl" data-sp="owl"><span class="spf-i" aria-hidden="true">🦉</span><span class="spf-b"><small>Today’s game</small><b>Find the owl</b><span>Five owls hidden on the real Earth. Can you spot them?</span></span></button><button type="button" class="spf spf-class" data-sp="class"><span class="spf-i" aria-hidden="true">✎</span><span class="spf-b"><small>For educators and students</small><b>Classroom</b><span>Missions on the live globe for every age, with lesson plans.</span></span></button></div><button class="go" type="button">Enter the observatory →</button><nav class="sp-links" aria-label="Or start with"><button type="button" data-sp="site">Take the site tour</button><button type="button" data-sp="tour">Tour the universe</button><button type="button" data-sp="fly">Fly through the universe</button><button type="button" data-sp="net">Is the internet OK right now?</button><a class="sp-yt" href="https://www.youtube.com/@TheOwlmanac" target="_blank" rel="noopener">The Owlmanac on YouTube ↗</a><button type="button" class="sp-newb" data-sp="new">✦ What’s new: <span id="chgNew">see the latest additions</span> ›</button></nav></details></div><div class="load" aria-hidden="true"><i></i></div></div>';window.__owlSplashHTML=H;try{if(/nosplash/.test(location.search)||/(sky|view|page)=|^#(play|hunt|games|weekly|spacefind|findowl)$/.test(location.hash)||sessionStorage.getItem('owl-splash'))return;document.documentElement.classList.add('owl-splash-on');document.write(H)}catch(e){}})()</script>`;

const widgetsCss = (await read('node_modules/cesium/Build/Cesium/Widgets/widgets.css')).replace(/url\((['"]?)(?!https?:|data:)/g, (m, q) => `url(${q}https://cdn.jsdelivr.net/npm/cesium@${CESIUM_VERSION}/Build/Cesium/Widgets/`);
s = s.replace('/*HOOKS_JS*/', () => (await_hooks));
// the shared data block (source, licence, when collected, blind spot) used by the main panels
s = s.replace('/*DATABLOCK_JS*/', () => datablock);


if (mode === 'hosted') {
  s = s.replace(/<!--DATA:(\w+)-->/g, (m, n) => `<script src="data/${n}.js"></script>`);
  s = s.replace('<!--EXTRAS_JS-->', () => `<script>${extras}</script>\n<script>${nature}</script>\n<script>${country}</script>\n<script>${ops}</script>\n<script src="vendor/astronomy.browser.min.js"></script>\n<script>${moon}</script>\n<script>${ai}</script>\n<script>${owl}</script>\n<script>${chk}</script>\n<script>${clim}</script>\n<script>window.CESIUM_BASE_URL='vendor/cesium/';${ionToken ? `window.OBS_ION_TOKEN=${JSON.stringify(ionToken)};` : ''}</script>\n<link rel="stylesheet" href="vendor/cesium/Widgets/widgets.css">\n<script src="vendor/cesium/Cesium.js"></script>\n<script>${globe3d}</script>\n<script>${haz}</script>\n<script>${grav}</script>\n<script>${live}</script>\n<script>${tips}</script>\n<script>${worlds}</script>\n<script>${voyager}</script>\n<script>${almanac}</script>\n<script>${music}</script>\n<script>${navjs}</script>\n<script>${gamejs}</script>\n<script>${sitetour}</script>\n<script>${histjs}</script>\n<script>${recjs}</script>\n<script>${pagejs}</script>\n<script>${untoldjs}</script>\n<script>${skyjs}</script>\n<script>${skyfind}</script>\n<script>${insidejs}</script>\n<script>${predjs}</script>\n<script>${fdjs}</script>\n<script>window.OWL_API=${JSON.stringify(process.env.OWL_API || '')};</script>\n<script>${boardsjs}</script>\n<script>${huntjs}</script>\n<script>${themesjs}</script>\n<script>${weeklyjs}</script>\n<script>${spacejs}</script>\n<script>${owljs}</script>\n<script>${hubjs}</script>\n<script>${moonjs}</script>\n<script type="importmap">{"imports":{"three":"./vendor/three/three.module.min.js","three/addons/":"./vendor/three/addons/"}}</script>\n<script type="module">${uni.replace("import('./stars.js')", () => `import('./stars.js?v=${STARS_VER}')`).replace("import('./cosmos.js')", () => `import('./cosmos.js?v=${COSMOS_VER}')`)}</script>`);
  s = s.replace('<!--OPS_CSS-->', () => `<style>${opsCss}</style>`);
  // Search engines (18 Nov 2026): one canonical address (the site is also reachable at theowlmanac.pages.dev and
  // open-planet-observatory.github.io) and a schema.org WebSite description. No personal names here, ever.
  const SITE_URL = 'https://theowlmanac.com/';
  const SITE_DESC = "Free, open-source live map of earthquakes, fires, storms, satellites, disruptions and the planet's vital signs, from public sources. Built to inform, not to surveil.";
  const LD = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'The Owlmanac Observatory', url: SITE_URL, description: SITE_DESC, inLanguage: 'en', isAccessibleForFree: true,
    publisher: { '@type': 'Organization', name: 'The Owlmanac', url: SITE_URL, logo: SITE_URL + 'brand/owl-icon-512.png',
      sameAs: ['https://www.youtube.com/@TheOwlmanac', 'https://bsky.app/profile/theowlmanac.com', 'https://mastodon.social/@theowlmanac'] } };
  const head = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="${SITE_DESC}">
<meta property="og:title" content="The Owlmanac Observatory">
<link rel="icon" type="image/png" sizes="32x32" href="brand/owlmanac-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="brand/owl-touch-180.png">
<meta property="og:type" content="website">
<meta property="og:url" content="https://theowlmanac.com/">
<link rel="canonical" href="${SITE_URL}">
<meta name="google-site-verification" content="0-BfYbTWFkKinleb5I-yToTaBius6iEU2tdGQLomc0I">
${PREVIEW ? '<meta name="robots" content="noindex,nofollow">\n' : ''}<script type="application/ld+json">${JSON.stringify(LD).replace(/</g, '\\u003c')}</script>
<meta property="og:image" content="https://theowlmanac.com/brand/owl-share-1200x630.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Engraved owls fly out of a star-shaped polyhedron into deep space: the Owlmanac banner.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://theowlmanac.com/brand/owl-share-1200x630.jpg">
<meta property="og:description" content="Free public data on one map. Every number sourced, blind spots shown, no tracking.">
<meta name="theme-color" content="#0B0906">
<link rel="me" href="https://mastodon.social/@theowlmanac">
<link rel="preload" as="image" href="brand/owl-banner-1280.jpg" media="(min-width:641px) and (max-width:1400px)" fetchpriority="high">
<link rel="preload" as="image" href="brand/owl-banner-2048.jpg" media="(min-width:1401px)" fetchpriority="high">
<link rel="preload" as="image" href="brand/owl-phone-1080.jpg" media="(max-width:640px)" fetchpriority="high">
<style>body{margin:0;background:#0B0906}</style>
<script>window.OBS_HOSTED=true</script>
</head><body>
${SPLASH}
`;
  // Serve the libraries from the site itself, so visitors' browsers make no third-party CDN requests.
  const VENDOR = VENDORS; const _unused = [
    ['https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js', 'd3/dist/d3.min.js', 'd3.min.js'],
    ['https://cdnjs.cloudflare.com/ajax/libs/topojson/3.0.2/topojson.min.js', 'topojson-client/dist/topojson-client.min.js', 'topojson-client.min.js'],
    ['https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/dist/satellite.min.js', 'satellite.js/dist/satellite.min.js', 'satellite.min.js'],
    ['https://unpkg.com/h3-js@4.1.0/dist/h3-js.umd.js', 'h3-js/dist/h3-js.umd.js', 'h3-js.umd.js'],
  ];
  await fs.mkdir(path.join(out, 'vendor'), { recursive: true });
  for (const [cdn, mod, name] of VENDOR) {
    if (!s.includes(cdn)) throw new Error('library URL not found in page: ' + cdn);
    s = s.replace(cdn, 'vendor/' + name);
    await fs.copyFile(path.join(ROOT, 'node_modules', mod), path.join(out, 'vendor', name));
  }
  await fs.copyFile(path.join(ROOT, 'node_modules', 'astronomy-engine', 'astronomy.browser.min.js'), path.join(out, 'vendor', 'astronomy.browser.min.js'));
  await fs.cp(path.join(ROOT, 'src', 'brand'), path.join(out, 'brand'), { recursive: true });
  // files served at the site root (robots.txt, ...): everything in src/root, plus a sitemap dated with the build day.
  // The globe site is one page (hash routes such as #page=... are not separate addresses); the sitemap lists it and the Untold history pages.
  await fs.cp(path.join(ROOT, 'src', 'root'), out, { recursive: true });
  if (PREVIEW) { // a preview is never indexed: robots.txt closed, and Cloudflare Pages sends X-Robots-Tag on every file (_headers)
    await fs.writeFile(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
    await fs.writeFile(path.join(out, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n');
  }
  // Untold history reading view (7 Dec 2026, build/untold-pages.mjs): real addresses under /untold/, listed in the sitemap
  const untoldUrls = await (await import('./untold-pages.mjs')).buildUntoldPages({ root: ROOT, out, siteUrl: SITE_URL, preview: PREVIEW });
  const today = new Date().toISOString().slice(0, 10);
  await fs.writeFile(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[SITE_URL, ...untoldUrls].map(u => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n  </url>\n`).join('')}</urlset>\n`);
  await fs.cp(path.join(ROOT, 'src', 'assets'), path.join(out, 'assets'), { recursive: true });
  await fs.copyFile(path.join(ROOT, 'src', 'stars.js'), path.join(out, 'stars.js'));
  await fs.copyFile(path.join(ROOT, 'src', 'cosmos.js'), path.join(out, 'cosmos.js'));
  // CesiumJS (3D globe): the whole build folder, served from the site
  await fs.rm(path.join(out, 'vendor', 'cesium'), { recursive: true, force: true });
  await fs.cp(path.join(ROOT, 'node_modules', 'cesium', 'Build', 'Cesium'), path.join(out, 'vendor', 'cesium'), { recursive: true });
  await fs.mkdir(path.join(out, 'vendor', 'three', 'addons', 'controls'), { recursive: true });
  for (const f of ['three.module.min.js', 'three.core.min.js']) await fs.copyFile(path.join(ROOT, 'node_modules', 'three', 'build', f), path.join(out, 'vendor', 'three', f));
  await fs.copyFile(path.join(ROOT, 'node_modules', 'three', 'examples', 'jsm', 'controls', 'OrbitControls.js'), path.join(out, 'vendor', 'three', 'addons', 'controls', 'OrbitControls.js'));
  await fs.mkdir(path.join(out, 'data'), { recursive: true });
  // visit counts (GoatCounter, aggregate only; see src/stats.js and DATA_POLICY.md "Visitors"): hosted site only, last script on the page
  const statsJs = await read('src/stats.js'), railJs = await read('src/railfmt.js'); /* the rail layout runs after every script that adds to the rail */
  let banner = '';
  if (PREVIEW) {
    let when = 'unknown time'; try { const m = JSON.parse(await fs.readFile(path.join(dataDir, 'meta.json'), 'utf8')); if (m.updated) when = new Date(m.updated).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'; } catch { }
    banner = `\n<style>#owlPreview{position:fixed;left:50%;top:env(safe-area-inset-top);transform:translateX(-50%);z-index:2147483000;max-width:calc(100vw - 8px);box-sizing:border-box;padding:2px 9px;border-radius:0 0 6px 6px;background:#7a1f12;color:#fff;font:600 11px/1.4 system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.5)}@media(max-width:640px){#owlPreview .w{display:none}}</style><div id="owlPreview" role="note" title="Preview of a proposed change, not the live site. Data copied from theowlmanac.com at ${when}; it does not refresh here.">PREVIEW<span class="w">${PREVIEW_SHA ? ' ' + PREVIEW_SHA : ''} · not the live site</span> · data copied ${when}<span class="w">, not refreshed</span></div>`;
  }
  await fs.writeFile(path.join(out, 'index.html'), head + s + banner + `\n<script>${railJs}</script>\n<script>${statsJs}</script>\n</body></html>\n`);
  // data files, and data subfolders such as fcst/ (the forecast); a folder already in place (collector wrote straight into it) is left as is
  for (const e of await fs.readdir(dataDir, { withFileTypes: true })) { const s = path.join(dataDir, e.name), d = path.join(out, 'data', e.name);
    if (e.isDirectory()) { if (path.resolve(s) !== path.resolve(d)) await fs.cp(s, d, { recursive: true }); } else await fs.copyFile(s, d); }
  // seed folder holds only .json; make the .js wrappers if missing
  for (const [n, g] of Object.entries(NAMES)) {
    const js = path.join(out, 'data', n + '.js');
    try { await fs.access(js); } catch { let j = '{}'; try { j = await fs.readFile(path.join(out, 'data', n + '.json'), 'utf8'); } catch { await fs.writeFile(path.join(out, 'data', n + '.json'), j); } await fs.writeFile(js, `window.${g}=${j.replace(/</g, '\\u003c')};\n`); }
  }
  try { await fs.access(path.join(out, 'data', 'meta.json')); } catch { await fs.writeFile(path.join(out, 'data', 'meta.json'), JSON.stringify({ updated: new Date().toISOString(), seed: true })); }
  console.log('built', path.join(out, 'index.html'));
} else {
  const parts = {};
  for (const n of Object.keys(NAMES)) { let t = '{}'; try { t = await fs.readFile(path.join(dataDir, n + '.json'), 'utf8'); } catch {} parts[n] = t.replace(/</g, '\\u003c'); }
  s = s.replace(/<!--DATA:(\w+)-->/g, (m, n) => `<script>window.${NAMES[n]}=${parts[n]};</script>`);
  // The prototype loads Cesium from a CDN (too large to inline); imagery falls back to the offline map if the sandbox blocks NASA tiles.
  s = s.replace('<!--EXTRAS_JS-->', () => `<script>${extras}</script>\n<script>${nature}</script>\n<script>${country}</script>\n<script>${ops}</script>\n<script>${astro}</script>\n<script>${moon}</script>\n<script>${ai}</script>\n<script>${owl}</script>\n<script>${chk}</script>\n<script>${clim}</script>\n<script>window.CESIUM_BASE_URL='https://cdn.jsdelivr.net/npm/cesium@${CESIUM_VERSION}/Build/Cesium/';</script>\n<style>${widgetsCss}</style>\n<script src="https://cdn.jsdelivr.net/npm/cesium@${CESIUM_VERSION}/Build/Cesium/Cesium.js"></script>\n<script>${globe3d}</script>\n<script>${haz}</script>\n<script>${grav}</script>`);
  s = s.replace('<!--OPS_CSS-->', () => `<style>${opsCss}</style><script>window.OBS_LOGO='data:image/png;base64,${logoB64}'</script>`);
  // Inline the libraries so the prototype does not depend on CDNs either.
  for (const [cdn, mod] of VENDORS) {
    const code = (await fs.readFile(path.join(ROOT, 'node_modules', mod), 'utf8')).replace(/<\/script/g, '<\\/script');
    s = s.replace(`<script src="${cdn}"></script>`, () => `<script>${code}</script>`);
  }
  await fs.mkdir(path.dirname(out), { recursive: true });
  await fs.writeFile(out, s);
  console.log('built', out, s.length);
}
