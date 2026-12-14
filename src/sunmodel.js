// ---------- Model sunlight: light the globe as it would be on another day, or with another tilt (14 Dec 2026) ----------
// For the Classroom's Seasons lesson (src/assets/learn/lessons.json, the "sun" step action in src/learn.js). An educator
// suggested the question "what would change if Earth had no axial tilt?"; answering it on the globe needs the day/night
// line drawn for a day that is not today, and for an Earth that does not exist.
//
// What it does: replaces the globe's light (normally the real Sun at this moment) with a light that comes from straight
// above a chosen latitude. The longitude stays where the real Sun is now, so the time of day everywhere is unchanged and
// only the season changes. +23.4 is the June solstice, -23.4 the December solstice, 0 an equinox (which is also what
// every day would look like on an Earth with no tilt), 90 a pole pointed at the Sun (a planet tipped on its side).
//
// This is a MODEL, not data, and the page says so for as long as it is on: a label over the globe names the view, says
// "not live", and has a button back to today's sunlight. Nothing is collected or stored. It changes no layer and no data;
// leaving a lesson, or pressing the button, puts the real Sun back. The real Sun's disc is hidden while the model is on,
// because it would be drawn in the wrong place.
//
// Spin views (for the "What if Earth spun faster, or not at all?" lesson): the same light, but its longitude is driven by a
// clock instead of the real time of day. A number of seconds per turn makes a time-lapse (the day/night line sweeps west
// round the globe, as it really does, only faster); 'still' freezes it where it is, for an Earth that keeps one side to
// the Sun. The latitude stays at today's real value, so only the spin changes. With "reduce motion" set, the line moves
// in one-second steps instead of gliding.
// Undo completely: remove this file from build/build.mjs and the "sun" action from src/learn.js.
(function(){
if(!window.OBS_HOSTED)return;
const TILT=23.4; // NASA Earth facts: "Earth's axis of rotation is tilted 23.4 degrees"
const RAD=Math.PI/180;
const G=()=>window.__obs3d||{};
// Where the Sun is straight overhead right now: [longitude, latitude] in degrees. Uses the Astronomy Engine the page already
// loads (the Moon and sky pages use it); null if it is not there.
function subsolar(d){const A=window.Astronomy;if(!A)return null;try{d=d||new Date();const lam=A.SunPosition(d).elon*RAD,eps=23.4393*RAD;
 const dec=Math.asin(Math.sin(eps)*Math.sin(lam))/RAD;let ra=Math.atan2(Math.cos(eps)*Math.sin(lam),Math.cos(lam))/RAD;if(ra<0)ra+=360;
 let lon=ra-A.SiderealTime(d)*15;lon=((lon+540)%360)-180;return [lon,dec]}catch(e){return null}}
// Hours of daylight at a latitude when the Sun is overhead at latitude dec (geometry only: no air, no hills, the Sun as a point)
function dayHours(lat,dec){const x=-Math.tan(lat*RAD)*Math.tan(dec*RAD);return x<=-1?24:x>=1?0:2*Math.acos(x)/RAD/15}
const fmtLat=v=>Math.abs(v)<.05?'0°':String(Math.round(Math.abs(v)*10)/10)+'°'+(v>0?'N':'S');

let on=null,box=null,timer=null,prevLight=null,prevSun=null,litWas=null;
const st=document.createElement('style');
st.textContent='#owlSunModel{position:absolute;left:0;right:0;top:8px;margin:0 auto;width:fit-content;z-index:4;max-width:min(calc(100% - 16px),560px);box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 10px;padding:8px 12px;border-radius:14px;border:1px solid var(--accent,#D9A441);background:rgb(18 14 9 / .92);color:var(--ink,#EFE4CC);font-size:.82rem;line-height:1.3;pointer-events:auto;backdrop-filter:blur(6px);text-align:center}'
 +'#owlSunModel[hidden]{display:none}#owlSunModel b{color:var(--accent,#D9A441);font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:.7rem}'
 +'#owlSunModel button{font:inherit;font-size:.78rem;min-height:32px;padding:5px 10px;border-radius:999px;border:1px solid var(--line,rgb(239 228 204 / .3));background:transparent;color:inherit;cursor:pointer}'
 +'#owlSunModel button:hover,#owlSunModel button:focus-visible{border-color:var(--accent,#D9A441);outline:none}'
 +'#owlSunModel .sm-s,#owlSunModel .sm-bs{display:none}@media (max-width:640px){#owlSunModel{top:4px;padding:5px 8px;gap:4px 8px;font-size:.76rem;max-width:calc(100% - 56px)}#owlSunModel .sm-t,#owlSunModel .sm-bl{display:none}#owlSunModel .sm-s,#owlSunModel .sm-bs{display:inline}#owlSunModel button{min-height:30px;padding:3px 10px}}'
 +'html.light #owlSunModel{background:rgb(255 255 255 / .95);color:#1b1b1b}html.light #owlSunModel b{color:#7a5208}'
 /* while the model is on, the starter questions step aside: the label needs the same place */
 +'html.sunmodel-on #owlAsk{display:none}'
 +'html.game-on #owlSunModel,html.moon-on #owlSunModel,html.uni-on #owlSunModel,html.deck-on #owlSunModel,html.owl-splash-on #owlSunModel,html.map2d #owlSunModel{display:none}';
document.head.appendChild(st);
function label(){const host=document.getElementById('ops-center');if(!host)return null;if(!box){box=document.createElement('div');box.id='owlSunModel';box.setAttribute('role','status');box.setAttribute('aria-live','polite');
  box.innerHTML='<span><b>Model, not live</b> <span class="sm-t"></span><span class="sm-s"></span></span><button type="button" aria-label="Back to today’s sunlight"><span class="sm-bl">Back to today’s sunlight</span><span class="sm-bs">Today</span></button>';box.querySelector('button').onclick=()=>clear();host.appendChild(box)}return box}
function aim(){const g=G(),C=window.Cesium;if(!on||!g.viewer||!C)return;const s=subsolar();let lon=s?s[0]:0;
 if(on.spin==='still')lon=on.lon0;else if(on.spin>0){lon=on.lon0-360*((performance.now()-on.t0)/1000/on.spin);lon=((lon%360)+540)%360-180} /* the Sun moves west over the ground */
 on.lon=lon;
 const p=C.Cartesian3.fromDegrees(lon,on.lat,0);const dir=C.Cartesian3.negate(C.Cartesian3.normalize(p,new C.Cartesian3()),new C.Cartesian3());
 g.viewer.scene.light=new C.DirectionalLight({direction:dir,intensity:2}); /* 2 is the strength of Cesium's own Sun light, so day looks the same */
 try{g.viewer.scene.requestRender()}catch(e){}}
// spec: {lat: degrees north the Sun is overhead (or 'today' for the real value), text: what the label says,
//        spin: seconds for one turn of a time-lapse, or 'still' to hold the Sun where it is (leave out for the real time of day)}
function set(spec){const g=G(),C=window.Cesium;if(!g.viewer||!C||!spec)return false;const s0=subsolar();if(spec.lat==='today')spec=Object.assign({},spec,{lat:s0?s0[1]:0,noLat:true});if(!isFinite(spec.lat))return false;const sc=g.viewer.scene;
 if(!on){prevLight=sc.light;prevSun=sc.sun?sc.sun.show:null;
  /* the day and night sides must be showing: if the visitor chose "Whole globe lit", switch the real-sun lighting on for now */
  const sunBtn=document.querySelector('#lightSeg button[data-l="sun"]');litWas=sunBtn?sunBtn.getAttribute('aria-pressed')==='true':null;if(sunBtn&&litWas===false)sunBtn.click()}
 on={lat:Math.max(-90,Math.min(90,+spec.lat)),text:String(spec.text||''),short:String(spec.short||spec.text||''),noLat:!!spec.noLat,spin:spec.spin==='still'?'still':(spec.spin>0?+spec.spin:0),lon0:s0?s0[0]:0,t0:performance.now(),lon:0};if(sc.sun)sc.sun.show=false;aim();
 clearInterval(timer);timer=setInterval(aim,on.spin>0?(matchMedia('(prefers-reduced-motion: reduce)').matches?1000:40):60000); /* the Earth keeps turning: keep the time of day right (or run the time-lapse) */
 const b=label();if(b){b.querySelector('.sm-t').textContent=on.text+(on.noLat?'':' The Sun is overhead at '+fmtLat(on.lat)+'.');b.querySelector('.sm-s').textContent=on.short+(on.noLat?'':' · Sun over '+fmtLat(on.lat)); /* the short form is for phones */b.hidden=false}
 document.documentElement.classList.add('sunmodel-on');document.dispatchEvent(new CustomEvent('owl:sunmodel',{detail:{on:true,lat:on.lat}}));return true}
function clear(){if(!on)return;const g=G();clearInterval(timer);timer=null;on=null;
 try{const sc=g.viewer.scene;if(prevLight)sc.light=prevLight;if(sc.sun&&prevSun!==null)sc.sun.show=prevSun;sc.requestRender()}catch(e){}
 if(litWas===false){const b=document.querySelector('#lightSeg button[data-l="all"],#lightSeg button:not([data-l="sun"])');if(b)b.click()}
 prevLight=prevSun=litWas=null;if(box)box.hidden=true;document.documentElement.classList.remove('sunmodel-on');
 document.dispatchEvent(new CustomEvent('owl:sunmodel',{detail:{on:false}}))}
// The named views the lesson uses. "today" is the real thing and switches the model off.
const VIEWS={june:[TILT,'June solstice.','June'],december:[-TILT,'December solstice.','December'],equinox:[0,'An equinox day (March or September).','Equinox'],
 notilt:[0,'An Earth with no tilt, on any day of the year.','No tilt'],sidewaysN:[90,'A planet tipped on its side, north pole toward the Sun.','On its side'],sidewaysS:[-90,'The same planet half an orbit later, south pole toward the Sun.','On its side'],
 /* spin views: one second of the time-lapse stands for one hour, so the real 24-hour day takes 24 seconds and a 12-hour day takes 12 */
 spinDay:['today','Time-lapse of the real Earth: one day every 24 seconds.','Real spin, sped up',24],spinFast:['today','Time-lapse of an Earth spinning twice as fast: one day every 12 seconds.','Twice the spin',12],
 spinStop:['today','An Earth that keeps one side facing the Sun.','One side lit','still']};
function view(k){if(k==='today'||!VIEWS[k]){clear();return k==='today'}return set({lat:VIEWS[k][0],text:VIEWS[k][1],short:VIEWS[k][2],spin:VIEWS[k][3]})}
window.OwlSunModel={set,clear,view,views:Object.keys(VIEWS),state:()=>on?{lat:on.lat,text:on.text,spin:on.spin,lon:on.lon}:null,subsolar,dayHours,tilt:TILT};
})();
