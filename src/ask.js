// ---------- Starter questions: a first move for a new visitor (29 Nov 2026) ----------
// Step 2 of the calmer first visit (step 1: src/startview.js). A short row of plain questions sits over the top of the
// globe. Choosing one switches on the layers that answer it, turns the globe to a place worth looking at, and says in a
// line or two what the marks are, who publishes them and what they cannot tell you.
// The questions were chosen by the maintainer on 29 Nov 2026 from ten drafts. The wording here is the site's own
// explanatory copy; every figure and place name in an answer is the source's own (USGS place text, the layer's count).
// Nothing is collected for this: it reads what the page already has. It only presses existing layer switches and never
// switches one off. "Hide" is remembered in this browser only (localStorage "owl-ask-off"); the layer list's
// "Start with" box brings the questions back.
// Undo completely: remove this file from build/build.mjs.
(function(){
if(!window.OBS_HOSTED)return;
const KEY='owl-ask-off',html=document.documentElement;
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const O=()=>window.__obs||{};
const chip=id=>document.getElementById('chip-'+id);
const turnOn=id=>{const c=chip(id);if(c&&c.getAttribute('aria-pressed')!=='true')c.click();return !!c};
// the number a layer's switch shows ("366 this week" -> "366"); empty when it shows none
const count=id=>{const c=document.querySelector('#chip-'+id+' .ct');const m=c&&c.textContent.trim().match(/^[\d,.]+/);return m?m[0]:''};
const fly=(lon,lat)=>{const o=O();if(o.flyTo&&isFinite(lon)&&isFinite(lat)){try{o.flyTo(lon,lat)}catch(e){}return true}return false};
const src=(name,url)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)} ↗</a>`;
const ago=h=>h<1?'under an hour ago':h<48?Math.round(h)+' h ago':Math.round(h/24)+' days ago';
// the week's earthquakes as the page holds them: "lon,lat,magnitude,depth,hours ago|place;…"
const quakes=()=>String((window.SNAP||{}).quakes||'').split(';').map(r=>{const[a,place]=r.split('|');const[lon,lat,mag,dep,hrs]=a.split(',').map(Number);return{lon,lat,mag,dep,hrs,place:place||''}}).filter(q=>isFinite(q.lon)&&isFinite(q.lat)&&isFinite(q.mag));
// where the International Space Station is now, from the 3D globe's own orbit calculation
function iss(){try{const g=window.__obs3d,C=window.Cesium;if(!g||!C||!g.SAT)return null;const i=g.SAT.list.findIndex(s=>s.name==='ISS (ZARYA)');const p=i>=0&&g.SAT.pts[i];if(!p||!p.__ok)return null;
  const c=C.Cartographic.fromCartesian(p.position);return c?[C.Math.toDegrees(c.longitude),C.Math.toDegrees(c.latitude)]:null}catch(e){return null}}
// Each question: k (id), q (the question), go() -> the answer as HTML (it also switches layers on and turns the globe).
const QUESTIONS=[
 {k:'quake',q:'Where did the ground shake this week?',go(){turnOn('quake');const Q=quakes(),n=count('quake');
   const top=Q.slice().sort((a,b)=>b.mag-a.mag)[0];if(top)fly(top.lon,top.lat);
   return `Each circle is one earthquake from the past 7 days${n?' ('+esc(n)+')':''}; a bigger circle is a stronger quake.`+
    (top?` The strongest: <b>M${top.mag.toFixed(1)}</b>${top.place?', '+esc(top.place):''}, ${ago(top.hrs)}.`:'')+
    ` Tap a circle for its details. Small quakes far from any instrument can be missing. Source: ${src('USGS Earthquake Hazards','https://earthquake.usgs.gov/earthquakes/map/')}`}},
 {k:'event',q:'Where are storms and wildfires burning now?',go(){turnOn('event');turnOn('fire');const E=(window.SNAP||{}).eonet||[],n=count('event'),f=count('fire');
   const e=E.find(x=>isFinite(x[2])&&isFinite(x[3]));if(e)fly(e[2],e[3]);
   return `Triangles are storms, wildfires and other natural events that are open now${n?' ('+esc(n)+')':''}, as listed by ${src('NASA EONET','https://eonet.gsfc.nasa.gov/')}.`+
    ` Small squares are fires seen from space in the past day${f?' ('+esc(f)+')':''}, from ${src('NASA FIRMS','https://firms.modaps.eosdis.nasa.gov/')}.`+
    ` Tap a mark for what the source says. EONET lists named events, not every fire; a satellite cannot see fires under thick cloud.`}},
 {k:'sat',q:'Where is the space station right now?',go(){turnOn('sat');const at=iss();if(at)fly(at[0],at[1]);
   return (at?`The dot labelled <b>ISS</b> is the International Space Station, drawn where its published orbit puts it at this moment.`:`The International Space Station is the dot labelled <b>ISS</b> on the 3D globe; its position is still being worked out, or this view is not the 3D globe.`)+
    ` It circles the Earth about every hour and a half, so it soon moves on; ask again to catch up with it. Tiangong and Hubble are labelled too. The position is calculated from orbit data, not tracked live. Source: ${src('CelesTrak','https://celestrak.org/')}`}},
 {k:'netout',q:'Where is the internet down?',go(){turnOn('netout');const I=(window.DIS||{}).ioda;const fresh=I&&Array.isArray(I.events)&&(Date.now()-Date.parse(I.asOf))/36e5<=3;
   if(!fresh)return `The outage layer is switched on, but its data could not be collected in the last few hours, so nothing is drawn rather than something old. Source: ${src('IODA, Georgia Tech','https://ioda.inetintel.cc.gatech.edu/')}`;
   const all=new Set(I.events.map(e=>e[0])).size,now=new Set(I.events.filter(e=>e[5]).map(e=>e[0])).size;
   return `Each ring marks a country where an outage was detected in the past 24 hours: <b>${all}</b> ${all===1?'country':'countries'}, ${now} still running when last collected (a pulsing ring).`+
    ` Tap a ring for details. These are automatic detections of a drop in a country's internet signals, not confirmed outages, and they say nothing about a single town or provider. Source: ${src('IODA, Georgia Tech','https://ioda.inetintel.cc.gatech.edu/')}`}}
];
let box=null,off=false;try{off=localStorage.getItem(KEY)==='1'}catch(e){}
function answer(q){const a=box.querySelector('.ask-a');let h='';try{h=q.go()}catch(e){h='That answer could not be worked out just now.'}
 a.innerHTML=`<p>${h}</p><button type="button" class="ask-x" aria-label="Close this answer" title="Close">✕</button>`;a.hidden=false;
 a.querySelector('.ask-x').onclick=()=>{a.hidden=true;box.querySelectorAll('.ask-q').forEach(b=>b.setAttribute('aria-pressed','false'))};
 box.querySelectorAll('.ask-q').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===q.k)))}
function hide(v){off=v;try{v?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY)}catch(e){}if(box)box.hidden=v;back()}
function build(){const host=document.getElementById('ops-center');if(!host||box)return !!box;
 box=document.createElement('div');box.id='owlAsk';box.setAttribute('role','region');box.setAttribute('aria-label','Starter questions');box.hidden=off;
 box.innerHTML=`<div class="ask-row"><span class="ask-l">Start with a question</span>${QUESTIONS.map(q=>`<button type="button" class="ask-q" data-k="${q.k}" aria-pressed="false">${esc(q.q)}</button>`).join('')}<button type="button" class="ask-hide" title="Hide the questions (bring them back from the layer list)">Hide</button></div><div class="ask-a" aria-live="polite" hidden></div>`;
 host.appendChild(box);
 const fit=()=>box.classList.toggle('narrow',host.clientWidth<760);fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(host);else addEventListener('resize',fit);
 box.querySelectorAll('.ask-q').forEach(b=>b.onclick=()=>answer(QUESTIONS.find(q=>q.k===b.dataset.k)));
 box.querySelector('.ask-hide').onclick=()=>hide(true);return true}
// "Show starter questions" in the layer list's Start-with box (src/startview.js), only while they are hidden
function back(){const sv=document.querySelector('#ops-rail .sv-box');if(!sv)return false;let b=sv.querySelector('.ask-back');
 if(!b){b=document.createElement('button');b.type='button';b.className='ask-back';b.textContent='Show starter questions';b.onclick=()=>hide(false);sv.appendChild(b)}b.hidden=!off;return true}
const st=document.createElement('style');st.textContent=`
#owlAsk{position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:3;width:min(100%,1010px);padding:0 56px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none}
#owlAsk[hidden],#owlAsk .ask-a[hidden],.ask-back[hidden]{display:none}
#owlAsk .ask-row{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;pointer-events:auto}
#owlAsk .ask-l{font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-2,#cfc5ad);text-shadow:0 1px 3px #000}
#owlAsk .ask-q,#owlAsk .ask-hide{font:inherit;font-size:.82rem;line-height:1.2;padding:7px 12px;border-radius:999px;border:1px solid var(--line,rgb(239 228 204 / .22));background:rgb(18 14 9 / .82);color:var(--ink,#EFE4CC);cursor:pointer;backdrop-filter:blur(6px)}
#owlAsk .ask-q:hover,#owlAsk .ask-q:focus-visible{border-color:var(--accent,#D9A441)}
#owlAsk .ask-q[aria-pressed="true"]{background:var(--accent,#D9A441);color:#17120a;border-color:transparent;font-weight:600}
#owlAsk .ask-hide{font-size:.72rem;padding:5px 9px;color:var(--ink-3,#a99d82)}
#owlAsk .ask-a{pointer-events:auto;position:relative;max-width:720px;padding:10px 38px 10px 14px;border-radius:12px;border:1px solid var(--line,rgb(239 228 204 / .22));background:rgb(18 14 9 / .9);color:var(--ink,#EFE4CC);font-size:.86rem;line-height:1.45;backdrop-filter:blur(6px)}
#owlAsk .ask-a p{margin:0}#owlAsk .ask-a a{color:var(--accent,#D9A441)}
#owlAsk .ask-x{position:absolute;top:6px;right:6px;width:26px;height:26px;border-radius:50%;border:0;background:transparent;color:inherit;cursor:pointer;font-size:.9rem}
html.light #owlAsk .ask-q,html.light #owlAsk .ask-hide,html.light #owlAsk .ask-a{background:rgb(255 255 255 / .92);color:#1b1b1b}html.light #owlAsk .ask-l{color:#fff}
#ops-rail .ask-back{font:inherit;font-size:.74rem;margin-top:4px;padding:5px 8px;border-radius:8px;border:1px solid var(--line,rgb(239 228 204 / .22));background:transparent;color:var(--ink-2,#cfc5ad);cursor:pointer;text-align:left}
/* the questions step aside for the welcome screen, games, the deck, full pages, tours, the Moon and the space views */
html.owl-splash-on #owlAsk,html.game-on #owlAsk,html.deck-on #owlAsk,html.page-on #owlAsk,html.touring #owlAsk,html.moon-on #owlAsk,html.uni-on #owlAsk{display:none}
/* where the space over the globe is narrow (a phone, or both side panels open) the questions sit on one line that scrolls sideways */
#owlAsk.narrow{align-items:stretch}
#owlAsk.narrow .ask-row{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}
#owlAsk.narrow .ask-row::-webkit-scrollbar{display:none}
#owlAsk.narrow .ask-l{display:none}#owlAsk.narrow .ask-q,#owlAsk.narrow .ask-hide{flex:none;white-space:nowrap}#owlAsk.narrow .ask-hide{margin-right:28px}#owlAsk.narrow .ask-a{font-size:.82rem}
/* the side padding keeps clear of the layers button in the corner; the answer may use that space */
#owlAsk.narrow{padding:0 8px 0 52px}#owlAsk.narrow .ask-a{margin-left:-44px}
`;document.head.appendChild(st);
function start(){let n=0;const t=setInterval(()=>{const a=build(),b=back();if((a&&b)||++n>120)clearInterval(t)},250)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.OwlAsk={questions:QUESTIONS.map(q=>({k:q.k,q:q.q})),ask:k=>{const q=QUESTIONS.find(x=>x.k===k);if(q&&build())answer(q)},hide,hidden:()=>off};
})();
