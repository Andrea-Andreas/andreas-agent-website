/* The site's assistant: an android woman. Her face and body come from a rendered portrait
   (assets/robot-img.js); on top of it she is animated: she glides to free space, waves, winks and smiles. */
(function(){
"use strict";
const T=window.__T&&window.__T.THREE, Room=window.__T&&window.__T.RoomEnvironment;
/* If 3D cannot run on this phone, she still shows: the same portrait, still, with a soft float. */
let fb=null;
/* =====================  INTRO: she steps out of the monitor, through the glass, toward the visitor  ===================== */
let intro=null, introAway=false, introEndedAt=-99;
const GREET={
  en:{lines:["Hello! I'm Elizabeth, the assistant of Andreas Agent.","Welcome to our site. I'm so glad you're here.","After you've looked around, I'll be waiting for you in the chat for more details."],chat:"Chat with Elizabeth",skip:"Skip"},
  el:{lines:["\u0393\u03b5\u03b9\u03b1 \u03c3\u03bf\u03c5! \u0395\u03af\u03bc\u03b1\u03b9 \u03b7 Elizabeth, \u03b7 \u03b2\u03bf\u03b7\u03b8\u03cc\u03c2 \u03c4\u03bf\u03c5 Andreas Agent.","\u039a\u03b1\u03bb\u03ce\u03c2 \u03ae\u03c1\u03b8\u03b5\u03c2 \u03c3\u03c4\u03b7\u03bd \u03b9\u03c3\u03c4\u03bf\u03c3\u03b5\u03bb\u03af\u03b4\u03b1 \u03bc\u03b1\u03c2. \u03a7\u03b1\u03af\u03c1\u03bf\u03bc\u03b1\u03b9 \u03c0\u03bf\u03c5 \u03b5\u03af\u03c3\u03b1\u03b9 \u03b5\u03b4\u03ce.","\u0391\u03c6\u03bf\u03cd \u03b4\u03b5\u03b9\u03c2 \u03c4\u03bf\u03bd \u03b9\u03c3\u03c4\u03cc\u03c4\u03bf\u03c0\u03bf, \u03b8\u03b1 \u03c3\u03b5 \u03c0\u03b5\u03c1\u03b9\u03bc\u03ad\u03bd\u03c9 \u03c3\u03c4\u03bf chat \u03b3\u03b9\u03b1 \u03c0\u03b5\u03c1\u03b9\u03c3\u03c3\u03cc\u03c4\u03b5\u03c1\u03b5\u03c2 \u03bb\u03b5\u03c0\u03c4\u03bf\u03bc\u03ad\u03c1\u03b5\u03b9\u03b5\u03c2."],chat:"\u03a3\u03c5\u03b6\u03ae\u03c4\u03b7\u03c3\u03b7 \u03bc\u03b5 \u03c4\u03b7\u03bd Elizabeth",skip:"\u03a0\u03b1\u03c1\u03ac\u03bb\u03b5\u03b9\u03c8\u03b7"}
};
const T_ON=.55, T_LEAN=2.1, T_HIT=3.5, T_OUT=1.8, T_SET=T_HIT+T_OUT;
const LINE_AT=[T_SET+.3,T_SET+2.7,T_SET+5.1], END_AT=T_SET+12.3;
const clamp01=v=>Math.max(0,Math.min(1,v));
const backOut=(p,c1)=>{const c3=c1+1; return 1+c3*Math.pow(p-1,3)+c1*Math.pow(p-1,2)};
function introWanted(){
  try{ if(/[?&]intro=0\b/.test(location.search)) return false }catch(e){}
  return scrollY<80;
}
function introDom(withScreen){
  const el=document.documentElement.lang==="el", G=GREET[el?"el":"en"], ph=innerWidth<700;
  const st=document.createElement("style"); st.id="introCss";
  st.textContent=
   "html.introing #bubble{display:none!important}"+
   "#introDim{position:fixed;top:0;right:0;bottom:0;left:0;z-index:42;background:radial-gradient(70% 70% at 50% 45%,rgba(18,10,56,.55),rgba(2,1,10,.94));opacity:0;transition:opacity .7s;cursor:pointer}"+
   "#introFx{position:fixed;top:0;right:0;bottom:0;left:0;z-index:43;pointer-events:none}"+
   "#introMon{position:absolute;box-sizing:border-box;border-radius:24px;background:#04050c;border:14px solid #161a2c;box-shadow:0 0 0 2px rgba(69,227,255,.6),0 0 80px rgba(69,227,255,.55),0 34px 90px rgba(0,0,0,.75),inset 0 0 70px rgba(0,0,0,.85);overflow:hidden;opacity:0;transition:opacity .35s}"+
   "#introMon .scr{position:absolute;top:0;right:0;bottom:0;left:0;background:radial-gradient(90% 90% at 50% 38%,rgba(46,120,215,.85),rgba(10,16,56,.97) 72%);transform-origin:50% 50%}"+
   "#introMon.crt .scr{animation:inCrt .6s ease-out both}"+
   "@keyframes inCrt{0%{transform:scale(0,.006);filter:brightness(4)}45%{transform:scale(1,.006);filter:brightness(3)}100%{transform:scale(1,1);filter:brightness(1)}}"+
   "#introMon .scan{position:absolute;top:0;right:0;bottom:0;left:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.08) 0 1px,transparent 1px 3px);animation:inScan .9s linear infinite}"+
   "@keyframes inScan{to{background-position:0 6px}}"+
   "#introMon .tag{position:absolute;left:14px;bottom:10px;font:600 12px/1 Inter,system-ui,sans-serif;color:#7fe9ff;letter-spacing:.6px;text-shadow:0 0 10px #45e3ff}"+
   "#introMon .tag i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#3dff9a;box-shadow:0 0 10px #3dff9a;margin-right:8px;animation:inBl 1s steps(2) infinite}@keyframes inBl{50%{opacity:.2}}"+
   "#introMon.dead .scr{background:#05060d;animation:none}#introMon.dead .tag{display:none}"+
   "#introGlass{position:fixed;z-index:48;pointer-events:none;border-radius:12px;overflow:hidden;background:linear-gradient(115deg,rgba(255,255,255,0) 28%,rgba(255,255,255,.16) 42%,rgba(255,255,255,0) 54%),linear-gradient(rgba(160,230,255,.06),rgba(160,230,255,.1));opacity:0}"+
   "#introGlass svg{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%}"+
   "#introGlass path{fill:none;stroke:#fff;stroke-width:2px;stroke-linecap:round;filter:drop-shadow(0 0 4px #9ef)}"+
   "#introShards{position:fixed;top:0;right:0;bottom:0;left:0;z-index:49;pointer-events:none}"+
   "#introShadow{position:fixed;z-index:46;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.75),rgba(0,0,0,.35) 60%,rgba(0,0,0,0));pointer-events:none;opacity:0}"+
   "#introShards div{position:absolute;background:linear-gradient(135deg,rgba(170,235,255,.5),rgba(255,255,255,.1) 60%,rgba(120,200,255,.35))}"+
   "#introFlash{position:fixed;top:0;right:0;bottom:0;left:0;z-index:51;background:#fff;opacity:0;pointer-events:none}"+
   ".introRing{position:fixed;z-index:44;border-radius:50%;border:3px solid rgba(69,227,255,.95);box-shadow:0 0 30px rgba(255,79,184,.7),inset 0 0 30px rgba(69,227,255,.5);opacity:0;pointer-events:none;transform:translate(-50%,-50%) scale(.1)}"+
   ".introRing.go{animation:inRing 1.35s cubic-bezier(.1,.7,.3,1) forwards}.introRing.go.b{animation-delay:.14s;border-color:rgba(255,79,184,.95)}.introRing.go.c{animation-delay:.3s;border-color:rgba(255,255,255,.95)}"+
   "@keyframes inRing{0%{opacity:1;transform:translate(-50%,-50%) scale(.1)}100%{opacity:0;transform:translate(-50%,-50%) scale(1)}}"+
   "#robotSay{position:fixed;z-index:50;left:50%;transform:translateX(-50%) translateY(12px);width:min(92vw,520px);box-sizing:border-box;padding:16px 20px 14px;border-radius:20px;background:rgba(14,9,36,.93);border:1px solid rgba(255,255,255,.2);box-shadow:0 12px 44px rgba(0,0,0,.55),0 0 34px rgba(143,99,255,.35);color:#fff;font:500 16px/1.5 Inter,system-ui,sans-serif;opacity:0;transition:opacity .5s,transform .5s}"+
   "#robotSay.on{opacity:1;transform:translateX(-50%)}"+
   "#robotSay b{display:block;color:#ffc400;font-size:13px;margin-bottom:6px;letter-spacing:.2px}"+
   "#robotSay p{display:none;margin:0 0 6px}#robotSay p.on{display:block;animation:inLine .6s ease-out}@keyframes inLine{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}"+
   "#robotSay .acts{display:flex;gap:10px;margin-top:10px;flex-wrap:wrap}"+
   "#robotSay button{font:600 14px Inter,system-ui,sans-serif;border-radius:999px;padding:10px 16px;cursor:pointer;border:1px solid rgba(255,255,255,.28);background:transparent;color:#fff}"+
   "#robotSay button.go{background:linear-gradient(90deg,#7c4dff,#ff4fb8);border-color:transparent}"+
   "@media (prefers-reduced-motion:reduce){#introMon .scan{animation:none}}";
  document.head.appendChild(st);
  const mk=(id,cls,parent)=>{const d=document.createElement("div"); if(id) d.id=id; if(cls) d.className=cls; (parent||document.body).appendChild(d); return d};
  const o={el,G,ph};
  if(withScreen){
    o.dim=mk("introDim"); o.fx=mk("introFx"); o.mon=mk("introMon","",o.fx); o.mon.innerHTML="<div class=\"scr\"></div><div class=\"scan\"></div><div class=\"tag\"><i></i>ELIZABETH \u00b7 ONLINE</div>";
    o.glass=mk("introGlass"); o.shadow=mk("introShadow"); o.shards=mk("introShards"); o.flash=mk("introFlash"); o.rings=[mk("","introRing"),mk("","introRing b"),mk("","introRing c")];
    o.dim.addEventListener("click",()=>introEnd());
    requestAnimationFrame(()=>{o.dim.style.opacity=1});
  }
  const say=mk("robotSay"); say.setAttribute("role","status"); say.setAttribute("aria-live","polite");
  say.innerHTML="<b>Elizabeth</b>"+G.lines.map(l=>"<p>"+l+"</p>").join("")+"<div class=\"acts\"><button type=\"button\" class=\"go\">"+G.chat+"</button><button type=\"button\" class=\"sk\">"+G.skip+"</button></div>";
  say.querySelector(".go").onclick=()=>{introEnd(); const b=document.getElementById("chatBtn"); if(b) b.click()};
  say.querySelector(".sk").onclick=()=>introEnd();
  o.say=say; o.paras=[...say.querySelectorAll("p")]; o.shown=0; o.acts=say.querySelector(".acts"); o.acts.style.display="none";
  return o;
}
function sayPlace(o){ /* above the chat button and the cookie note, never over them */
  const W=innerWidth, ck=document.querySelector(".cookie:not(.gone)"); let b=o.ph?108:40;
  if(ck&&W<1300) b=Math.max(b,ck.offsetHeight+30);
  o.say.style.bottom=b+"px";
}
function sayTick(o,k){
  while(o.shown<LINE_AT.length&&k>=LINE_AT[o.shown]){ if(o.shown===0){sayPlace(o); o.say.classList.add("on")} o.paras[o.shown].classList.add("on"); o.shown++; if(o.shown===LINE_AT.length) o.acts.style.display="flex" }
}
/* cracks: rays from the hit point, drawn as paths */
function crackPaths(fx,fy){
  let seed=11; const rnd=()=>{seed=(seed*16807)%2147483647; return seed/2147483647}, out=[];
  for(let i=0;i<13;i++){ const a=i/13*6.2832+rnd()*.35; let x=50,y=50,d="M"+(50*fx).toFixed(1)+" "+(50*fy).toFixed(1); const n=4+Math.floor(rnd()*3);
    for(let k=1;k<=n;k++){ const L=(k<3?9:13)*(.7+rnd()*.7), aa=a+(rnd()-.5)*.55; x+=Math.cos(aa)*L*1.4; y+=Math.sin(aa)*L; d+=" L"+(x*fx).toFixed(1)+" "+(y*fy).toFixed(1); }
    out.push(d); }
  for(const rad of [9,19]){ let d=""; for(let i=0;i<=11;i++){ const a=i/11*6.2832, q=rad*(.8+rnd()*.4); d+=(i?" L":"M")+((50+Math.cos(a)*q*1.4)*fx).toFixed(1)+" "+((50+Math.sin(a)*q)*fy).toFixed(1) } out.push(d) }
  return out;
}
function introLayout(o){
  const W=innerWidth,H=innerHeight;
  let fw,fh,cy;
  if(o.ph){ fw=W*.92; fh=Math.min(H*.44,fw*1.02); cy=H*.40 }
  else { fh=Math.min(H*.62,580); fw=Math.min(W*.8,fh*1.6); cy=H*.48 }
  o.L={W,H,cx:W/2,cy,fw,fh,fl:W/2-fw/2,ft:cy-fh/2,sSmall:fh*.97,sBig:o.ph?Math.min(H*1.12,W*2.4):Math.min(H*1.5,1250),cyBig:o.ph?H*.44:H*.54};
  const L=o.L, ms=o.mon.style; ms.left=L.fl.toFixed(0)+"px"; ms.top=L.ft.toFixed(0)+"px"; ms.width=L.fw.toFixed(0)+"px"; ms.height=L.fh.toFixed(0)+"px";
  const gi=14; o.sc={l:L.fl+gi,t:L.ft+gi,r:L.fl+L.fw-gi,b:L.ft+L.fh-gi};
  const gs=o.glass.style; gs.left=o.sc.l.toFixed(0)+"px"; gs.top=o.sc.t.toFixed(0)+"px"; gs.width=(o.sc.r-o.sc.l).toFixed(0)+"px"; gs.height=(o.sc.b-o.sc.t).toFixed(0)+"px";
}
function introBegin(){
  const o=introDom(true); document.documentElement.classList.add("introing");
  o.t=0; o.hit=false; o.crack=false; o.shatter=false; o.pr0=renderer.getPixelRatio(); o.sh=[];
  introLayout(o); intro=o;
  { const gw=o.sc.r-o.sc.l, gh=o.sc.b-o.sc.t; o.glass.innerHTML="<svg viewBox=\"0 0 "+gw.toFixed(0)+" "+gh.toFixed(0)+"\">"+crackPaths(gw/100,gh/100).map(d=>"<path d=\""+d+"\"/>").join("")+"</svg>";
    o.glass.querySelectorAll("path").forEach(p=>{const n=p.getTotalLength()+2; p.style.strokeDasharray=n; p.style.strokeDashoffset=n; p.style.transition="stroke-dashoffset .22s ease-out"}); }
  try{ renderer.setPixelRatio(Math.min(2.6,Math.max(o.pr0,(devicePixelRatio||1)*1.4))) }catch(e){}
  cv.style.zIndex=47; cv.style.opacity=0;
  o.mon.style.opacity=1; o.mon.classList.add("crt");
  o.rs=()=>{ if(intro&&!intro.hit) introLayout(intro) }; addEventListener("resize",o.rs);
  o.keys=e=>{ if(e.key==="Escape") introEnd() }; addEventListener("keydown",o.keys);
  o.scr=()=>{ if(intro&&Math.abs(scrollY)>120) introEnd() }; addEventListener("scroll",o.scr,{passive:true});
}
function introEnd(){
  const o=intro; if(!o) return; intro=null; introEndedAt=t; introAway=false;
  removeEventListener("keydown",o.keys); removeEventListener("scroll",o.scr); removeEventListener("resize",o.rs);
  [o.dim,o.fx,o.flash].forEach(x=>{ if(x){x.style.transition="opacity .7s"; x.style.opacity=0} });
  o.say.classList.remove("on"); cv.style.clipPath="none"; cv.style.webkitClipPath="none"; cv.style.filter=""; if(o.shadow) o.shadow.style.transition="opacity .7s", o.shadow.style.opacity=0;
  try{ renderer.setPixelRatio(o.pr0) }catch(e){}
  setTimeout(()=>{ [o.dim,o.fx,o.glass,o.shadow,o.shards,o.flash,o.say,...(o.rings||[])].forEach(x=>x&&x.remove()); const s=document.getElementById("introCss"); if(s) s.remove(); document.documentElement.classList.remove("introing"); cv.style.zIndex=30 },900);
  /* she glides from the middle back to her place, with the normal behaviour taking over */
  vel.x.v=vel.y.v=vel.s.v=0; tgt=inHero()?heroSpot():findSpot(); at=-1; moveAt=t; cv.style.opacity=1;
}
function makeShards(o){
  const sc=o.sc, w=sc.r-sc.l, h=sc.b-sc.t, cols=o.ph?5:8, rows=o.ph?5:5, cw=w/cols, ch=h/rows; let seed=5; const rnd=()=>{seed=(seed*16807)%2147483647; return seed/2147483647};
  o.shards.innerHTML=""; o.sh=[];
  for(let i=0;i<cols;i++) for(let j=0;j<rows;j++) for(const tri of [0,1]){
    const d=document.createElement("div"); d.style.cssText="left:"+(sc.l+i*cw).toFixed(1)+"px;top:"+(sc.t+j*ch).toFixed(1)+"px;width:"+(cw+1).toFixed(1)+"px;height:"+(ch+1).toFixed(1)+"px;clip-path:polygon("+(tri?"100% 0,100% 100%,0 100%":"0 0,100% 0,0 100%")+");-webkit-clip-path:polygon("+(tri?"100% 0,100% 100%,0 100%":"0 0,100% 0,0 100%")+")";
    o.shards.appendChild(d);
    const gx=sc.l+(i+.5)*cw-(sc.l+sc.r)/2, gy=sc.t+(j+.5)*ch-(sc.t+sc.b)/2, f=1.1+rnd()*1.6;
    o.sh.push({d,vx:gx*f+(rnd()-.5)*90,vy:gy*f-60*rnd(),gain:1.1+rnd()*2.4,rot:(rnd()-.5)*260});
  }
}
function introDrive(dt){
  const o=intro; o.t+=dt; const k=o.t, L=o.L, W=L.W, H=L.H;
  /* shake: grows while she presses on the glass, bursts at the hit, then dies down */
  const amp=k<T_LEAN?0:k<T_HIT?1+10*Math.pow((k-T_LEAN)/(T_HIT-T_LEAN),2):Math.max(0,26*(1-(k-T_HIT)/1.0));
  const sx=(Math.sin(k*61)+Math.sin(k*97+1))*.5*amp, sy=(Math.sin(k*73+2)+Math.sin(k*53))*.5*amp;
  o.fx.style.transform="translate("+sx.toFixed(1)+"px,"+sy.toFixed(1)+"px)"; o.shards.style.transform=o.fx.style.transform;
  const lean=clamp01((k-T_LEAN)/(T_HIT-T_LEAN)), leanE=lean*lean*(3-2*lean);
  const pre=k<T_HIT;
  /* the monitor: bulges as she leans on the glass */
  if(pre){ o.mon.style.transform="scale("+(1+.035*leanE).toFixed(4)+")"; o.mon.style.boxShadow="0 0 0 2px rgba(69,227,255,.6),0 0 "+(80+90*leanE).toFixed(0)+"px rgba(69,227,255,"+(.55+.4*leanE).toFixed(2)+"),0 34px 90px rgba(0,0,0,.75),inset 0 0 70px rgba(0,0,0,.85)"; }
  /* the glass over her: cracks at the hit */
  o.glass.style.opacity=pre?clamp01((k-T_ON)/.6):0;
  if(pre) o.glass.style.transform="translate("+sx.toFixed(1)+"px,"+sy.toFixed(1)+"px) scale("+(1+.035*leanE).toFixed(4)+")";
  if(k>=T_HIT-.06&&!o.crack){ o.crack=true; o.glass.style.opacity=1; o.glass.querySelectorAll("path").forEach(p=>p.style.strokeDashoffset=0); }
  if(k>=T_HIT&&!o.hit){ o.hit=true;
    o.rings.forEach(rg=>{const d=Math.max(W,H)*1.9; rg.style.width=rg.style.height=d.toFixed(0)+"px"; rg.style.left=L.cx+"px"; rg.style.top=L.cy+"px"; rg.classList.add("go")});
    cv.style.clipPath="none"; cv.style.webkitClipPath="none"; makeShards(o); o.shatter=true; o.glass.style.opacity=0; o.mon.classList.add("dead"); }
  /* white flash */
  o.flash.style.opacity=k<T_HIT-.04?0:Math.max(0,.95*(1-(k-(T_HIT-.04))/.5)).toFixed(3);
  /* the glass flies at the viewer */
  if(o.shatter){ const pp=(k-T_HIT)/1.7;
    o.sh.forEach(s=>{ const q=clamp01(pp), e=q*q, x=s.vx*e*1.1, y=s.vy*e+620*q*q, sc=1+s.gain*e*1.8;
      s.d.style.transform="translate3d("+x.toFixed(1)+"px,"+y.toFixed(1)+"px,0) scale("+sc.toFixed(3)+") rotate("+(s.rot*e).toFixed(1)+"deg)"; s.d.style.opacity=(1-clamp01((q-.5)/.5)).toFixed(3) });
    /* the empty monitor sinks back and fades */
    const mq=clamp01((k-T_HIT-.7)/2.8); o.mon.style.transform="scale("+(1.035-.12*mq).toFixed(4)+")"; o.mon.style.opacity=(1-mq*mq).toFixed(3); }
  /* HER: inside the screen, pressing forward, then out */
  const sH=L.sSmall*1.42; let s,y;
  if(pre){ const idle=clamp01((k-T_ON)/1.3); s=L.sSmall*(.9+.1*idle)*(1+.42*leanE); y=L.cy+L.sSmall*.04*leanE; }
  else{ const q=clamp01((k-T_HIT)/T_OUT), e=backOut(q,1.9); s=sH+(L.sBig-sH)*e; y=(L.cy+L.sSmall*.04)+(L.cyBig-(L.cy+L.sSmall*.04))*e; }
  const hold=k>T_SET?Math.sin((k-T_SET)*1.3)*6:0;
  cur.x=L.cx; cur.s=s; cur.y=y+hold;
  cam.position.z=10.6-(pre?.5*leanE:.5+1.7*Math.min(1.25,backOut(clamp01((k-T_HIT)/T_OUT),1.6)));
  const m=.93+.07*smooth((k-T_SET)/1.8), sc=cur.s*m/BH;
  if(pre){ cv.style.filter="none"; o.shadow.style.opacity=0 }
  else{ const q=clamp01((k-T_HIT)/T_OUT), ee=Math.min(1,backOut(q,1.9)), bz=q<.45?(1-q/.45)*7:0;
    cv.style.filter="blur("+bz.toFixed(1)+"px) drop-shadow(0 "+(6+26*ee).toFixed(0)+"px "+(10+34*ee).toFixed(0)+"px rgba(0,0,0,"+(.5+.3*ee).toFixed(2)+")) drop-shadow(0 0 "+(18+30*ee).toFixed(0)+"px rgba(69,227,255,"+(.22+.2*ee).toFixed(2)+"))";
    const sh=o.shadow, w=cur.s*1.05, h=cur.s*.9; sh.style.cssText="left:"+(cur.x+sx-w/2).toFixed(0)+"px;top:"+(cur.y+sy+cur.s*.12-h/2).toFixed(0)+"px;width:"+w.toFixed(0)+"px;height:"+h.toFixed(0)+"px;opacity:"+(.85*Math.min(1,ee*1.3)).toFixed(2); }
  cv.style.transform="translate("+(cur.x-BW/2+sx).toFixed(1)+"px,"+(cur.y-BH/2+sy).toFixed(1)+"px) scale("+sc.toFixed(4)+")";
  if(pre){ /* she is kept inside the glass until the hit */
    const bl=cur.x+sx-BW*sc/2, bt=cur.y+sy-BH*sc/2, S=o.sc, ins=[(S.t-bt)/sc,(bl+BW*sc-S.r)/sc,(bt+BH*sc-S.b)/sc,(S.l-bl)/sc].map(v=>Math.max(0,v).toFixed(1)+"px");
    const cp="inset("+ins.join(" ")+" round 8px)"; cv.style.clipPath=cp; cv.style.webkitClipPath=cp; }
  cv.style.opacity=clamp01((k-T_ON-.2)/.8).toFixed(2);
  at=-1;                            /* no wave and no wink here: her natural pose is left alone */
  mx=cur.x; my=cur.y;               /* she looks straight at the visitor */
  sayTick(o,k);
  if(k>=END_AT){ introEnd(); return false }
  return true;
}
/* back at the top of the page: it plays again */
function topWatch(){
  if(intro) return;
  if(scrollY>innerHeight*.7){ introAway=true; return }
  if(introAway&&scrollY<40&&t-introEndedAt>4){
    const cw=document.getElementById("chatw"); if(cw&&!cw.hidden) return;   /* never interrupt a chat */
    introAway=false; introBegin();
  }
}
/* when 3D cannot play the intro (no WebGL, or reduced motion): only the greeting, no zoom */
function greetOnly(){
  try{ if(!introWanted()) return }catch(e){}
  const o=introDom(false); o.t=0; let last0=performance.now(), done=false;
  (function tick(now){ if(done) return; const k=(now-last0)/1000+T_SET-1.2; sayTick(o,k);
    if(k>=END_AT||!document.getElementById("robotSay")){done=true; o.say.classList.remove("on"); setTimeout(()=>{o.say.remove(); const s=document.getElementById("introCss"); if(s) s.remove()},700); return}
    requestAnimationFrame(tick)})(last0);
  o.say.querySelector(".sk").onclick=()=>{o.say.remove(); done=true};
  o.say.querySelector(".go").onclick=()=>{o.say.remove(); done=true; const b=document.getElementById("chatBtn"); if(b) b.click()};
}

function fallback2d(){
  if(fb||!window.__ROBOT_IMG) return;
  try{
    const st=document.createElement("style");
    st.textContent="@keyframes r2f{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}@media (prefers-reduced-motion:reduce){#robot2d{animation:none!important}}";
    document.head.appendChild(st);
    fb=document.createElement("img"); fb.id="robot2d"; fb.alt=""; fb.setAttribute("aria-hidden","true"); fb.decoding="async"; fb.src=window.__ROBOT_IMG;
    const place=()=>{
      const W=innerWidth,H=innerHeight; let x,y,s;
      if(W>820){x=W/2; y=H*.55; s=Math.min(H*.8,660,(W-760)*1.9+190)}
      else{const l=document.querySelector(".hero-l"), top=l?l.getBoundingClientRect().top+scrollY:H*.5, room=Math.max(230,top-60); x=W/2; y=62+room/2; s=Math.min(room*1.06,480)}
      s*=.86;
      fb.style.cssText="position:absolute;left:"+(x-s/2).toFixed(0)+"px;top:"+(y-s/2).toFixed(0)+"px;width:"+s.toFixed(0)+"px;height:"+s.toFixed(0)+"px;object-fit:cover;z-index:5;pointer-events:none;"+
        "-webkit-mask-image:radial-gradient(closest-side,#000 64%,transparent 100%);mask-image:radial-gradient(closest-side,#000 64%,transparent 100%);animation:r2f 6s ease-in-out infinite";
    };
    place(); document.body.appendChild(fb); setTimeout(()=>{try{greetOnly()}catch(e){}},1200);
    addEventListener("resize",place); addEventListener("load",()=>setTimeout(place,300)); setTimeout(place,1500);
  }catch(e){}
}
if(!window.__ROBOT_IMG) return;
if(!T){fallback2d(); return}
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone=innerWidth<700;
const BW=phone?380:540, BH=BW*1.12;

const cv=document.createElement("canvas");
cv.id="robot"; cv.setAttribute("aria-hidden","true");
cv.style.cssText="position:fixed;left:0;top:0;width:"+BW+"px;height:"+BH+"px;z-index:30;pointer-events:none;will-change:transform;opacity:0;transition:opacity .8s;"+
  "-webkit-mask-image:linear-gradient(#000 88%,transparent 100%);mask-image:linear-gradient(#000 88%,transparent 100%)";
let renderer;
try{renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){fallback2d(); return}
document.body.appendChild(cv);
cv.addEventListener("webglcontextlost",e=>{e.preventDefault(); cv.style.display="none"; fallback2d()});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2)); renderer.setSize(BW,BH,false);
renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05;

const scene=new T.Scene(), cam=new T.PerspectiveCamera(26,BW/BH,.1,50);
cam.position.set(0,.05,10.6); cam.lookAt(0,-.3,0);
if(Room){const pm=new T.PMREMGenerator(renderer); scene.environment=pm.fromScene(new Room(renderer),.04).texture; pm.dispose();}
scene.add(new T.HemisphereLight(0xfff0ea,0x2c155c,.5));
[[0xfff0e6,1.4,-2.2,2.6,5],[0xff4fb8,1.3,3.2,1,-2.5],[0x45e3ff,1.5,-3.2,.5,-2.5]].forEach(([c,i,x,y,z])=>{
  const l=new T.DirectionalLight(c,i); l.position.set(x,y,z); scene.add(l);});

const PI=Math.PI;
const smooth=k=>{k=Math.max(0,Math.min(1,k)); return k*k*(3-2*k)};
const mesh=(g,m,parent,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m); o.position.set(x,y,z); parent.add(o); return o};
const phys=o=>new T.MeshPhysicalMaterial(Object.assign({clearcoat:.8,clearcoatRoughness:.2},o));
const mk=(w,h)=>{const c=document.createElement("canvas"); c.width=w; c.height=h; return c};

/* one image pixel is P world units; image point (CX, YB) is the world origin */
const P=.0078, CX=232, YB=185;
const wx=x=>(x-CX)*P, wy=y=>(YB-y)*P;
const PVX=243, PVY=312; /* where her head turns: under the chin */
const px=x=>(x-PVX)*P, py=y=>(PVY-y)*P; /* image point to a spot relative to that pivot */

const bot=new T.Group(); scene.add(bot);
const head=new T.Group(); head.position.set(wx(PVX),wy(PVY),.03); bot.add(head);
let face, base, vix, viy, eyes=[], ready=false;

/* ---------- cut the portrait into two layers: body and head ---------- */
const SC=2;
const polyMask=(w,h,x0,y0,pts,blur)=>{
  const m=mk(w*SC,h*SC), mg=m.getContext("2d");
  mg.fillStyle="#fff"; mg.beginPath();
  pts.forEach(([x,y],i)=>{const X=(x-x0)*SC,Y=(y-y0)*SC; i?mg.lineTo(X,Y):mg.moveTo(X,Y)}); mg.closePath(); mg.fill();
  if(!blur) return m;
  const m2=mk(m.width,m.height), g2=m2.getContext("2d");
  if("filter" in g2){ g2.filter="blur("+blur+"px)"; g2.drawImage(m,0,0); }
  else{ /* Safari: no canvas filter, so a soft edge is made by drawing small and large again */
    const f=Math.max(2,Math.round(blur*.7)), sw=Math.max(1,Math.round(m.width/f)), sh=Math.max(1,Math.round(m.height/f)), t1=mk(sw,sh), tg=t1.getContext("2d");
    tg.drawImage(m,0,0,sw,sh); const sw2=Math.max(1,Math.round(sw/2)), sh2=Math.max(1,Math.round(sh/2)), t2=mk(sw2,sh2), tg2=t2.getContext("2d"); tg2.drawImage(t1,0,0,sw2,sh2);
    tg.clearRect(0,0,sw,sh); tg.drawImage(t2,0,0,sw,sh); g2.drawImage(t1,0,0,m2.width,m2.height); }
  return m2;
};
const sm01=k=>{k=Math.max(0,Math.min(1,k)); return k*k*(3-2*k)};
/* pts: the outer outline. keep: an inner outline inside which nothing is removed; outside it the blue backdrop is keyed away */
function cut(img,x0,y0,w,h,pts,keep,fadeY){
  const c=mk(w*SC,h*SC), g=c.getContext("2d");
  g.imageSmoothingQuality="high"; g.drawImage(img,x0,y0,w,h,0,0,w*SC,h*SC);
  if(keep){
    const id=g.getImageData(0,0,c.width,c.height), d=id.data;
    const kd=polyMask(w,h,x0,y0,keep,0).getContext("2d").getImageData(0,0,c.width,c.height).data;
    for(let i=0;i<d.length;i+=4){
      if(kd[i+3]>128) continue;
      const r=d[i],gg=d[i+1],b=d[i+2], lum=(r+gg+b)/3;
      let k=sm01((b-r-20)/18); if(lum>200) k=Math.max(k,sm01((b-r+8)/16));
      d[i+3]=255*(1-k);
    }
    g.putImageData(id,0,0);
  }
  g.globalCompositeOperation="destination-in"; g.drawImage(polyMask(w,h,x0,y0,pts,1.6),0,0);
  if(fadeY){ /* a soft end where the picture stops */
    const f=g.createLinearGradient(0,(fadeY[0]-y0)*SC,0,(fadeY[1]-y0)*SC); f.addColorStop(0,"#fff"); f.addColorStop(1,"rgba(255,255,255,0)");
    g.globalCompositeOperation="destination-in"; g.fillStyle=f; g.fillRect(0,0,c.width,c.height);
  }
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; return t;
}
const flat=t=>new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false});

/* the outline of the body: neck, collar, the shoulder gear and the two pauldrons */
const BODY=[[14,505],[12,470],[13,440],[20,410],[32,388],[52,374],[78,366],[104,364],[130,360],[142,338],[160,326],[185,318],[205,312],[215,300],[285,300],[295,312],[307,318],[317,339],[327,366],[341,377],[360,380],[385,382],[410,384],[430,396],[444,412],[440,440],[437,505]];
/* the head with its helmet and cables: a generous outline, and a tight one inside it */
const HEADG=[[140,9],[200,8],[300,8],[335,8],[366,9],[385,40],[392,100],[388,150],[376,172],[366,200],[364,240],[366,285],[358,310],[345,322],[300,330],[250,330],[200,326],[160,315],[120,285],[104,235],[100,170],[105,110],[118,60]];
const HEADT=[[190,22],[212,12],[290,12],[315,26],[336,60],[343,110],[344,175],[338,240],[310,290],[285,312],[250,320],[215,312],[185,285],[165,240],[158,180],[160,110],[172,55]];
const HX=95,HY=0,HW=310,HH=335,SEG=90;
const EYE=[[204.6,195,-1],[280.8,195,1]]; /* her left eye (the one that winks) and the right */
const MOUTH=[243,275]; /* centre of the lips; the corners are about 29 px either side */

function build(img){
  const bx=8,by=290,bw=470,bh=215;
  mesh(new T.PlaneGeometry(bw*P,bh*P),flat(cut(img,bx,by,bw,bh,BODY,null,[455,505])),bot,wx(bx+bw/2),wy(by+bh/2),0);
  /* the head, a mesh that can bend into a smile */
  const g=new T.PlaneGeometry(HW*P,HH*P,SEG,SEG), p=g.attributes.position, n=p.count;
  base=p.array.slice(); vix=new Float32Array(n); viy=new Float32Array(n);
  for(let i=0;i<n;i++){vix[i]=HX+HW*(base[i*3]/(HW*P)+.5); viy[i]=HY+HH*(.5-base[i*3+1]/(HH*P));}
  face=mesh(g,flat(cut(img,HX,HY,HW,HH,HEADG,HEADT)),head,px(HX+HW/2),py(HY+HH/2),0); face.renderOrder=1;
  /* eyelids that can close over the photo's eyes, coloured like the skin below them */
  let sk=null; try{const s=mk(img.width,img.height), sg=s.getContext("2d"); sg.drawImage(img,0,0); sk=sg;}catch(e){}
  const avg=(x,y,w,h,d)=>{if(!sk) return d; try{const a=sk.getImageData(x,y,w,h).data; let r=0,g2=0,b=0,k=a.length/4; for(let i=0;i<a.length;i+=4){r+=a[i];g2+=a[i+1];b+=a[i+2]} return [r/k|0,g2/k|0,b/k|0]}catch(e){return d}};
  const low=avg(EYE[0][0]-6,EYE[0][1]+15,12,4,[205,160,138]);
  EYE.forEach(([ex,ey,s],k)=>{
    const c=mk(80,40), t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;
    const m=mesh(new T.PlaneGeometry(40*P,20*P),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false}),head,px(ex),py(ey),.004);
    m.renderOrder=2; eyes.push({c,t,low:k?low.map(v=>v*.78|0):low,s,cl:-1,m});
  });
  ready=true;
}

/* draw a closing eyelid: c is 0 (open) to 1 (shut) */
function setLid(E,c){
  c=Math.round(c*40)/40; if(c===E.cl) return; E.cl=c;
  const g=E.c.getContext("2d"); g.clearRect(0,0,80,40); E.t.needsUpdate=true; if(c<.04) return;
  const col=(a,k)=>"rgb("+a.map(v=>Math.min(255,v*k|0)).join(",")+")";
  const top=-7.2, e=top+c*12.2; /* e: how far down the lid has come */
  g.save(); g.translate(40,20); g.scale(2,2);
  const gr=g.createLinearGradient(0,top,0,6); gr.addColorStop(0,col(E.low,.8)); gr.addColorStop(1,col(E.low,.95));
  g.fillStyle=gr; g.beginPath(); g.moveTo(-17,top-3); g.lineTo(17,top-3); g.lineTo(17,e-1.6); g.quadraticCurveTo(0,e+4,-17,e-1.6); g.closePath(); g.fill();
  g.restore();
  g.globalCompositeOperation="destination-in"; /* soft edges */
  g.save(); g.translate(40,20); g.scale(1,.62);
  const m=g.createRadialGradient(0,0,0,0,0,38); m.addColorStop(0,"#fff"); m.addColorStop(.6,"#fff"); m.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=m; g.fillRect(-45,-80,90,160); g.restore(); g.globalCompositeOperation="source-over";
  g.save(); g.translate(40,20); g.scale(2,2); /* the lash line */
  g.strokeStyle="rgba(30,16,14,.95)"; g.lineWidth=1.4; g.lineCap="round";
  g.beginPath(); g.moveTo(-13.5,e-.6); g.quadraticCurveTo(0,e+3.8,13.5,e-.6); g.stroke();
  g.lineWidth=.9; g.beginPath(); g.moveTo(E.s*13.5,e-.6); g.lineTo(E.s*16.5,e-2.4); g.stroke();
  g.restore();
}

/* bend the face: sm is a smile, wk the cheek lifting with a wink, br the brows going up (all 0..1) */
const G=(dx,dy,s)=>Math.exp(-(dx*dx+dy*dy)/(2*s*s));
function bend(sm,wk,br){
  const p=face.geometry.attributes.position.array, n=vix.length;
  for(let i=0;i<n;i++){
    const x=vix[i], y=viy[i]; let dx=0, dy=0;
    for(let k=0;k<2;k++){const s=k?1:-1;
      const w=G(x-(MOUTH[0]+s*29),y-(MOUTH[1]-(k?0:-1)),9), c=G(x-(MOUTH[0]+s*50),y-246,15);
      dy-=6.2*sm*w+2.4*sm*c; dx+=s*2.8*sm*w;
      if(s<0) dy-=2.8*wk*G(x-192,y-218,13);
      dy-=2*br*G(x-(MOUTH[0]+s*40),y-178,14);
    }
    p[i*3]=base[i*3]+dx*P; p[i*3+1]=base[i*3+1]-dy*P;
  }
  face.geometry.attributes.position.needsUpdate=true;
}

/* =====================  WHERE IS THE PAGE EMPTY?  ===================== */
const TEXT=".hero-t h1,.hero-t h2,.hero-t p,h2,.sec-p,.where .tag,.where .note,.place h3,.place p,.split p,.big,.fine,.scrollhint";
const BOX="#promo,.offer,.qbox,.hd .logo,.hd .nav,.hd-r,.cta .btn,.split .btn,.rows,.group,.side,.ib,.card,.steps,#form,.pipe,.cols,.soc,.chat .fab,.chatw:not([hidden]),.bubble:not(.off),.cookie:not(.gone),.bar.on";
function obstacles(){
  const out=[], W=innerWidth, H=innerHeight;
  const push=r=>{if(r.width&&r.height&&r.bottom>0&&r.top<H&&r.right>0&&r.left<W) out.push(r)};
  document.querySelectorAll(BOX).forEach(e=>push(e.getBoundingClientRect()));
  const range=document.createRange();
  document.querySelectorAll(TEXT).forEach(e=>{const r=e.getBoundingClientRect(); if(r.bottom<0||r.top>H) return;
    range.selectNodeContents(e); [...range.getClientRects()].forEach(push)});
  return out;
}
function covered(x,y,s,obs){
  const w=s*.66,h=s*.8,l=x-w/2,t=y-h/2; let a=0;
  for(const r of obs){const ix=Math.min(l+w,r.right)-Math.max(l,r.left), iy=Math.min(t+h,r.bottom)-Math.max(t,r.top); if(ix>0&&iy>0) a+=ix*iy}
  return a/(w*h);
}
const inHero=()=>scrollY<innerHeight*.4;
function heroSpot(){
  const W=innerWidth,H=innerHeight;
  if(W>820) return {x:W/2,y:H*.55,s:Math.min(H*.8,660,(W-760)*1.9+190)};
  const l=document.querySelector(".hero-l").getBoundingClientRect();
  const room=Math.max(230,l.top-60);
  return {x:W/2,y:62+room/2,s:Math.min(room*1.06,480)};
}
function findSpot(wander){
  if(inHero()) return heroSpot();
  const W=innerWidth,H=innerHeight,obs=obstacles(), top=66+(document.getElementById("promo")?document.getElementById("promo").offsetHeight:0);
  const big=Math.min(H*.66,540);
  for(const k of [1,.82,.66,.53,.42,.33]){
    const s=Math.max(160,big*k), w=s*.66, h=s*.8, free=[];
    for(let x=w/2+6;x<=W-w/2-6;x+=28) for(let y=top+h/2;y<=H-h/2-6;y+=28) if(covered(x,y,s,obs)===0) free.push({x,y,s});
    if(free.length){ /* the closest free place, so she only drifts a little at a time */
      free.forEach(p=>{ /* usually the nearest free place; when she is asked to wander, one on the other side of the page is preferred */
        p.score=-Math.hypot(p.x-cur.x,p.y-cur.y)*(wander?.45:1)+Math.random()*60+(wander&&(p.x-W/2)*(cur.x-W/2)<0?200:0);});
      return free.sort((a,b)=>b.score-a.score)[0];
    }
  }
  const s=phone?145:175; let best=null; /* nothing free: look in from the quietest edge */
  for(const x of [s*.12,W-s*.12]) for(let y=top+s/2;y<=H-s/2-70;y+=40){
    const c=covered(x,y,s,obs)+Math.random()*.03; if(!best||c<best.c) best={x,y,s,c,peek:x<W/2?1:-1};
  }
  return best;
}

/* =====================  BEHAVIOUR  ===================== */
function damp(c,t,v,st,ms,dt){ /* a smooth glide that eases in and out, with a speed limit */
  const w=2/st, x=w*dt, e=1/(1+x+.48*x*x+.235*x*x*x), mx=ms*st;
  let ch=Math.max(-mx,Math.min(mx,c-t)); const tt=c-ch, tmp=(v.v+w*ch)*dt;
  v.v=(v.v-w*tmp)*e; let o=tt+(ch+tmp)*e;
  if((t-c>0)===(o>t)){o=t; v.v=(o-t)/dt}
  return o;
}
const cur={x:innerWidth/2,y:innerHeight*.55,s:200}, vel={x:{v:0},y:{v:0},s:{v:0}};
let moveAt=-9, fadeAt=0, tgt=heroSpot(), at=0, blinkAt=2.5, blink=-1, mx=innerWidth/2, my=innerHeight/2, scrollAt=-9, checkAt=0, last=performance.now(), t=0, lookX=0, lookY=0;
addEventListener("pointermove",e=>{mx=e.clientX; my=e.clientY},{passive:true});
addEventListener("scroll",()=>{scrollAt=t},{passive:true});
addEventListener("resize",()=>{tgt=findSpot(); at=0});
const arrived=()=>Math.hypot(tgt.x-cur.x,tgt.y-cur.y)<22&&Math.abs(tgt.s-cur.s)<16;

function pose(u,sm,wk,br,closeW,closeB,wave){
  bend(sm,wk,br); setLid(eyes[0],closeW); setLid(eyes[1],closeB);
}

function frame(now){
  const dt=Math.min(.05,(now-last)/1000); last=now; t+=dt;
  const IN=intro?introDrive(dt):false;
  if(!intro&&Math.abs(cam.position.z-10.6)>.002) cam.position.z+=(10.6-cam.position.z)*Math.min(1,dt*3.2); else if(!intro) cam.position.z=10.6;
  if(!IN){
  const scrolling=t-scrollAt<.25;
  if(scrolling){
    if(t-checkAt>.8){checkAt=t; /* while scrolling, only move if she would cover something */
      if(inHero()) tgt=heroSpot(); else if(covered(tgt.x,tgt.y,tgt.s,obstacles())>.1||t-moveAt>2.6){tgt=findSpot(t-moveAt>2.6); at=0; moveAt=t}}
  }else if(scrollAt>0&&t-scrollAt>.5&&t-scrollAt<.7){ /* scrolling just stopped: settle in a quiet place */
    if(inHero()) tgt=heroSpot(); else if(covered(tgt.x,tgt.y,tgt.s,obstacles())>.02) tgt=findSpot();
    at=0;
  }
  if(arrived()) at+=dt; else at=Math.min(at,0);
  if(at>11&&!scrolling){tgt=findSpot(); at=0.001}

  cur.x=damp(cur.x,tgt.x,vel.x,1.25,330,dt); cur.y=damp(cur.y,tgt.y,vel.y,1.25,330,dt); cur.s=damp(cur.s,tgt.s,vel.s,1.5,260,dt);
  const m=.93+.07*smooth(at/1.8);
  cv.style.transform="translate("+(cur.x-BW/2).toFixed(1)+"px,"+(cur.y-BH/2).toFixed(1)+"px) scale("+(cur.s*m/BH).toFixed(4)+")";
  if(t-fadeAt>.3){ /* while she glides over text she turns a little transparent, so nothing is hidden */
    fadeAt=t; const c=inHero()?0:covered(cur.x,cur.y,cur.s*m,obstacles());
    cv.style.opacity=(1-.62*Math.min(1,c*3)).toFixed(2);
  }
  }

  /* the greeting, played each time she arrives: wave, wink, smirk */
  const g=Math.max(0,at);
  const u=smooth((g-.4)/.7)*smooth((4.2-g)/.7);
  const smirk=smooth((g-1.3)/.6)*smooth((4.4-g)/.8);
  const wink=g>1.7&&g<2.5?Math.sin((g-1.7)/.8*PI):0;
  const winkClose=Math.min(1,wink*2.4);
  if(t>blinkAt){blink=0; blinkAt=t+2.8+Math.random()*3.2}
  let bl=0; if(blink>=0){blink+=dt; bl=blink<.09?blink/.09:blink<.2?1-(blink-.09)/.11:0; if(blink>.22) blink=-1}
  const closeR=Math.max(winkClose,bl), closeL=bl;
  const sm=.35+.65*smirk; /* a warm smile all the time, a cheeky one when she winks */
  const looking=g>.6&&g<4.2?0:1;
  const tx=Math.max(-1,Math.min(1,(mx-cur.x)/600)), ty=Math.max(-1,Math.min(1,(my-cur.y)/600));
  lookX+=(tx*looking-lookX)*Math.min(1,dt*3); lookY+=(ty*looking-lookY)*Math.min(1,dt*3);
  pose(u,sm,wink,.15+.5*smirk,closeR,closeL,g);

  /* body language: soft, slow */
  bot.position.y=Math.sin(t*1.3)*.04;
  bot.rotation.z=Math.max(-.1,Math.min(.1,-vel.x.v*.0004))+(tgt.peek?tgt.peek*.1:0);
  bot.rotation.y=Math.max(-.22,Math.min(.22,vel.x.v*.0006))+lookX*.12;
  head.rotation.z=Math.sin(t*.55+1)*.02+.05*smirk;
  head.rotation.x=lookY*.08+Math.max(-.06,Math.min(.06,vel.y.v*.00008))+.03*smirk;
  head.rotation.y=lookX*.12;

  renderer.render(scene,cam);
  requestAnimationFrame(frame);
}

function start(){
  if(reduce){ /* no movement: she smiles from the first screen only */
    const still=()=>{const p=heroSpot(); cv.style.transform="translate("+(p.x-BW/2)+"px,"+(p.y-BH/2)+"px) scale("+(p.s/BH)+")"; cv.style.opacity=inHero()?1:0};
    pose(0,.8,0,.3,0,0,0); renderer.render(scene,cam); still();
    addEventListener("scroll",still,{passive:true}); addEventListener("resize",still);
    greetOnly();
  }else{
    Object.assign(cur,tgt); cv.style.opacity=1; last=performance.now();
    if(introWanted()) introBegin();
    addEventListener("scroll",topWatch,{passive:true});
    requestAnimationFrame(frame);
  }
}
const img=new Image();
img.onload=()=>{try{build(img)}catch(e){console.warn("robot:",e); cv.style.display="none"; fallback2d(); return} start()};
img.onerror=()=>{};
img.src=window.__ROBOT_IMG;
})();
