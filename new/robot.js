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
  en:{lines:["Hello! I'm Elizabeth, the assistant of Andreas Agent.","Welcome to our site. I'm so glad you're here.","After you've looked around, I'll be waiting for you in the chat for more details."],snd:"Sound",sndOn:"Turn sound on",sndOff:"Turn sound off",chat:"Chat with Elizabeth",skip:"Skip"},
  el:{lines:["\u0393\u03b5\u03b9\u03b1 \u03c3\u03bf\u03c5! \u0395\u03af\u03bc\u03b1\u03b9 \u03b7 Elizabeth, \u03b7 \u03b2\u03bf\u03b7\u03b8\u03cc\u03c2 \u03c4\u03bf\u03c5 Andreas Agent.","\u039a\u03b1\u03bb\u03ce\u03c2 \u03ae\u03c1\u03b8\u03b5\u03c2 \u03c3\u03c4\u03b7\u03bd \u03b9\u03c3\u03c4\u03bf\u03c3\u03b5\u03bb\u03af\u03b4\u03b1 \u03bc\u03b1\u03c2. \u03a7\u03b1\u03af\u03c1\u03bf\u03bc\u03b1\u03b9 \u03c0\u03bf\u03c5 \u03b5\u03af\u03c3\u03b1\u03b9 \u03b5\u03b4\u03ce.","\u0391\u03c6\u03bf\u03cd \u03b4\u03b5\u03b9\u03c2 \u03c4\u03bf\u03bd \u03b9\u03c3\u03c4\u03cc\u03c4\u03bf\u03c0\u03bf, \u03b8\u03b1 \u03c3\u03b5 \u03c0\u03b5\u03c1\u03b9\u03bc\u03ad\u03bd\u03c9 \u03c3\u03c4\u03bf chat \u03b3\u03b9\u03b1 \u03c0\u03b5\u03c1\u03b9\u03c3\u03c3\u03cc\u03c4\u03b5\u03c1\u03b5\u03c2 \u03bb\u03b5\u03c0\u03c4\u03bf\u03bc\u03ad\u03c1\u03b5\u03b9\u03b5\u03c2."],snd:"\u0389\u03c7\u03bf\u03c2",sndOn:"\u0395\u03bd\u03b5\u03c1\u03b3\u03bf\u03c0\u03bf\u03af\u03b7\u03c3\u03b7 \u03ae\u03c7\u03bf\u03c5",sndOff:"\u0391\u03c0\u03b5\u03bd\u03b5\u03c1\u03b3\u03bf\u03c0\u03bf\u03af\u03b7\u03c3\u03b7 \u03ae\u03c7\u03bf\u03c5",chat:"\u03a3\u03c5\u03b6\u03ae\u03c4\u03b7\u03c3\u03b7 \u03bc\u03b5 \u03c4\u03b7\u03bd Elizabeth",skip:"\u03a0\u03b1\u03c1\u03ac\u03bb\u03b5\u03b9\u03c8\u03b7"}
};
const T_ON=.55, T_LEAN=2.1, T_HIT=3.5, T_OUT=1.8, T_SET=T_HIT+T_OUT;
const LINE_AT=[T_SET+.3,T_SET+2.7,T_SET+5.1], END_AT=T_SET+7.8;
const clamp01=v=>Math.max(0,Math.min(1,v));
const backOut=(p,c1)=>{const c3=c1+1; return 1+c3*Math.pow(p-1,3)+c1*Math.pow(p-1,2)};
function introWanted(){
  try{ if(/[?&]intro=0\b/.test(location.search)) return false }catch(e){}
  return scrollY<80;
}

/* ---- sound: effects are made in code (no files); her voice is a recording ---- */
const VOICE={ en:{src:"assets/voice-en.mp3?v=1",lines:[.05,3.9,7.2],vis:[[0.12,0.1,0,0,0,0],[0.17,0.42,0.09,0,0.2,0],[0.23,0.5,0.2,0,0.2,0],[0.285,0.55,-0.2,0,0.5,1],[0.385,0.8,-0.7,0,0.2,0],[0.48,0.2,-1,0,0.1,0],[0.78,0,0,0,0,0],[0.87,0.1,0,0,0,0],[0.935,1,0.2,0,0.3,0],[1.03,0.25,1,0,0.8,0],[1.065,0,0,1,0,0],[1.14,0.35,0.5,0,0.5,0],[1.225,0.34,0.34,0,0.5,1],[1.34,0.35,0.5,0,0.5,0],[1.41,0.23,0.53,0,1,0],[1.46,0.5,0.2,0,0.2,0],[1.515,0,0,1,0,0],[1.56,0.5,0.2,0,0.2,0],[1.625,0.37,0.14,0,0.6,1],[1.75,0,0,0,0,0],[1.88,0.1,0,0,0,0],[1.97,0.38,0.15,0,0.6,1],[2.04,0.5,0.2,0,0.2,0],[2.26,0.5,0.2,0,0.2,0],[2.385,0.23,0.53,0,1,0],[2.46,0.35,0.5,0,0.5,0],[2.542,0.23,0.53,0,1,0],[2.597,0.39,0.2,0,0.7,0.8],[2.62,0.5,0.2,0,0.2,0],[2.661,0.39,0.2,0,0.7,0.8],[2.699,0.39,0.2,0,0.7,0.8],[2.73,0.5,0.2,0,0.2,0],[2.805,0.34,0.2,0,1,0],[2.86,0.85,0.7,0,0.5,0],[2.876,0.55,0.43,0,0.7,0.8],[2.925,0.28,0.56,0,0.7,0.8],[2.976,0.27,0.12,0,0.2,0],[3.08,0.25,1,0,0.8,0],[3.25,0.5,0.2,0,0.2,0],[3.285,0.3,0.39,0,1,0],[3.375,0.6,0.5,0,0.4,0],[3.47,0.25,1,0,0.8,0],[3.486,0.34,-0.16,0,0.7,0],[3.56,0.5,0.2,0,0.2,0],[3.625,0.38,0.2,0,0.7,0.8],[3.675,0.38,0.2,0,0.7,0.8],[3.79,0,0,0,0,0],[3.97,0.1,0,0,0,0],[4.04,0.38,-0.33,0,0,0],[4.11,0.6,0.5,0,0.4,0],[4.208,0.46,0.34,0,0.5,1],[4.263,0.42,0.09,0,0.2,0],[4.36,0.5,0.2,0,0.2,0],[4.423,0,0,1,0,0],[4.478,0.26,-0.34,0,0.7,0.8],[4.59,0.2,-1,0,0.1,0],[4.705,1,0.2,0,0.3,0],[4.766,0.24,-0.78,0,0.2,0],[4.8,0.2,-1,0,0.1,0],[4.816,0.53,0.39,0,1,0],[4.845,1,0.2,0,0.3,0],[4.94,0.25,1,0,0.8,0],[4.956,0.28,0.52,0,0.7,0.8],[5.24,0,0,0,0,0],[5.35,0.1,0,0,0,0],[5.535,1,0.2,0,0.3,0],[5.63,0.25,1,0,0.8,0],[5.683,0,0,1,0,0],[5.737,0.44,-0.01,0,1,0],[5.795,0.8,-0.7,0,0.2,0],[5.89,0.2,-1,0,0.1,0],[5.953,0.58,0.32,0,0.2,0],[6.008,0.57,0.43,0,0.5,1],[6.15,0.85,0.7,0,0.5,0],[6.258,0.55,0.43,0,0.7,0.8],[6.313,0.3,0.15,0,0.5,0],[6.35,0.4,-0.4,0,0.2,0],[6.515,0.36,0.23,0,0.2,0],[6.63,0.35,0.5,0,0.5,0],[6.695,0.31,-0.16,0,0.2,0],[6.96,0,0,0,0,0],[7.29,0.1,0,0,0,0],[7.41,0.85,0.7,0,0.5,0],[7.533,0.49,0.43,0,1,0],[7.588,0.35,-0.07,0,0.7,0.8],[7.64,0.4,-0.4,0,0.2,0],[7.72,0.21,-0.12,0,0.5,0],[7.76,0.2,-1,0,0.1,0],[7.828,0.2,-0.34,0,1,0],[7.883,0.34,-0.16,0,0.5,1],[7.96,0.35,-0.6,0,0.1,0],[8.027,0.36,-0.27,0,0.2,0],[8.082,0.32,-0.16,0,0.7,0.8],[8.16,0.5,0.2,0,0.2,0],[8.22,0.6,-0.24,0,0.2,0],[8.236,1,0.2,0,0.3,0],[8.33,0.2,-1,0,0.1,0],[8.346,0.26,-0.28,0,0.7,0.8],[8.385,0.26,-0.28,0,0.7,0.8],[8.73,0,0,0,0,0],[8.85,0.1,0,0,0,0],[8.915,1,0.2,0,0.3,0],[9.01,0.25,1,0,0.8,0],[9.037,0.3,0.56,0,0.5,1],[9.092,0,0,1,0,0],[9.12,0.25,1,0,0.8,0],[9.225,0.38,-0.33,0,0,0],[9.255,0.6,0.5,0,0.4,0],[9.35,0.25,1,0,0.8,0],[9.39,0.32,0.34,0,0.7,0.8],[9.48,0.35,0.5,0,0.5,0],[9.558,0.32,0.23,0,0.2,0],[9.613,0.29,-0.07,0,1,0],[9.67,0.4,-0.4,0,0.2,0],[9.77,0.21,-0.12,0,0.5,0],[9.89,0.2,-1,0,0.1,0],[10.068,0.32,0.34,0,0.7,0.8],[10.084,0.35,0.5,0,0.5,0],[10.123,0.38,0.15,0,0.6,1],[10.27,0.5,0.2,0,0.2,0],[10.435,0.49,0.04,0,0.7,0],[10.55,0.85,0.7,0,0.5,0],[10.579,0.55,0.43,0,0.7,0.8],[10.611,0.29,-0.07,0,1,0],[10.64,0.4,-0.4,0,0.2,0],[10.68,0,0,1,0,0],[10.72,0.8,-0.7,0,0.2,0],[10.828,0.51,-0.65,0,0.2,0],[10.883,0.28,0.56,0,0.7,0.8],[10.94,0.25,1,0,0.8,0],[11.04,0.44,0.34,0,0.7,0.8],[11.185,0.6,0.5,0,0.4,0],[11.28,0.25,1,0,0.8,0],[11.296,0.3,0.52,0,0.5,1],[11.335,0.18,0.73,0,1,0],[11.59,0,0,0,0,0]]}, el:null };
const SND=(function(){
  let ctx=null, fxg=null, vg=null, master=null, noise=null, muted=false, an=null, td=null, fd=null, vAlive=false, mo=0, mw=0, mp=0, mt=0, mg=0, vT0=0, curVis=null; const mres={o:0,w:0,p:0,t:0,g:0}, vtmp=[0,0,0,0,0]; const bufs={}, loading={};
  try{ muted=localStorage.getItem("aa_snd")==="off" }catch(e){}
  function ac(){
    if(ctx) return ctx;
    try{
      const C=window.AudioContext||window.webkitAudioContext; if(!C) return null;
      ctx=new C(); master=ctx.createGain(); master.gain.value=.9;
      if(ctx.createDynamicsCompressor){ const cp=ctx.createDynamicsCompressor(); master.connect(cp); cp.connect(ctx.destination) } else master.connect(ctx.destination);
      vg=ctx.createGain(); vg.gain.value=1; vg.connect(master); newFx();
      try{ an=ctx.createAnalyser(); an.fftSize=1024; an.smoothingTimeConstant=0; an.minDecibels=-110; an.maxDecibels=-20; vg.connect(an); td=new Uint8Array(an.fftSize); fd=new Uint8Array(an.frequencyBinCount) }catch(e){ an=null }
      const n=ctx.sampleRate*2, b=ctx.createBuffer(1,n,ctx.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1; noise=b;
    }catch(e){ ctx=null }
    return ctx;
  }
  function newFx(){ fxg=ctx.createGain(); fxg.gain.value=.5; fxg.connect(master) }
  function running(){ return !!ctx&&ctx.state==="running" }
  function resume(){
    const c=ac(); if(!c) return Promise.resolve(false);
    if(c.state==="running") return Promise.resolve(true);
    return new Promise(res=>{ let done=false; const fin=()=>{ if(!done){done=true; res(c.state==="running")} };
      try{ const p=c.resume(); if(p&&p.then) p.then(fin,fin); else setTimeout(fin,60) }catch(e){ fin() }
      setTimeout(fin,500) });
  }
  function load(lang){
    const v=VOICE[lang]; if(!v||bufs[lang]||loading[lang]) return; const c=ac(); if(!c) return; loading[lang]=1;
    fetch(v.src).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(ab=>new Promise((res,rej)=>{ const p=c.decodeAudioData(ab,res,rej); if(p&&p.then) p.then(res,rej) }))
      .then(b=>{ bufs[lang]=b }).catch(()=>{ loading[lang]=0 });
  }
  function can(lang){ return !muted&&running()&&!!bufs[lang] }
  /* her voice; returns a handle, or null */
  function speak(lang,onEnd){
    if(!can(lang)) return null;
    try{
      const src=ctx.createBufferSource(); src.buffer=bufs[lang]; const g=ctx.createGain(); g.gain.value=1; src.connect(g); g.connect(vg);
      const h={src,g,t0:ctx.currentTime+.02,stopped:false}; let fired=false;
      src.onended=()=>{ if(!fired){fired=true; vAlive=false; onEnd&&onEnd(h.stopped)} };
      src.start(h.t0); vAlive=true; vT0=h.t0; curVis=(VOICE[lang]||{}).vis||null; return h;
    }catch(e){ return null }
  }
  function pos(h){ return ctx.currentTime-h.t0 }
  function stop(h){ if(!h||h.stopped) return; h.stopped=true; try{ h.g.gain.cancelScheduledValues(ctx.currentTime); h.g.gain.setValueAtTime(h.g.gain.value,ctx.currentTime); h.g.gain.linearRampToValueAtTime(0,ctx.currentTime+.18); h.src.stop(ctx.currentTime+.2) }catch(e){} }
  /* effects */
  let AT=0; const T0=()=>ctx.currentTime+.01+AT;
  function env(g,t,a,peak,d){ g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+a); g.gain.exponentialRampToValueAtTime(.0001,t+a+d) }
  function nz(t,dur,type,f0,f1,peak,a,q){
    const s=ctx.createBufferSource(); s.buffer=noise; s.loop=true; const f=ctx.createBiquadFilter(); f.type=type; f.Q.value=q||1;
    f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    const g=ctx.createGain(); env(g,t,a,peak,Math.max(.02,dur-a)); s.connect(f); f.connect(g); g.connect(fxg); s.start(t); s.stop(t+dur+.05);
  }
  function tone(t,dur,type,f0,f1,peak,a){
    const o=ctx.createOscillator(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+dur);
    const g=ctx.createGain(); env(g,t,a,peak,Math.max(.02,dur-a)); o.connect(g); g.connect(fxg); o.start(t); o.stop(t+dur+.05);
  }
  /* the glass: the only sound that is an effect. The rest is music. */
  const fx={
    crack(){ if(!running()) return; const t=T0(); nz(t,.1,"highpass",3600,3600,.8,.002); nz(t+.05,.09,"bandpass",5200,2400,.5,.002,3); nz(t+.12,.07,"highpass",4200,4200,.4,.002) },
    glass(){ if(!running()) return; const t=T0();
      nz(t,1.15,"highpass",2200,7000,.6,.004); nz(t+.05,.5,"bandpass",3800,9000,.35,.01,.7);
      for(let i=0;i<78;i++){ const u=Math.random(), tt=t+.02+1.35*u*u, f=1900+Math.random()*7400; tone(tt,.12+Math.random()*.3,"sine",f,f*.985,(.05+Math.random()*.09)*(1-u*.55),.002) }
      for(let i=0;i<9;i++){ const tt=t+.25+i*.09+Math.random()*.05; nz(tt,.06,"highpass",3000+Math.random()*3000,5000,.2*(1-i*.08),.002) } }
  };

  /* ---------- the music: futuristic and galactic, 137 bpm, A minor ----------
     The build-up is exactly two bars (3.5 s), so the drop lands on the moment the glass breaks. */
  const B=3.5/6, BAR=B*4, HIT=3.5;
  const PROG=[[57,60,64,67,71],[53,57,60,64,67],[48,55,60,64,67],[55,59,62,66,69]], ROOT=[33,29,36,31], LEADN=[76,81,79,74];
  let mT0=0, pump=null, mIn=null, rvIn=null, dlIn=null, musF=null, musG=null, irBuf=null;
  const mf=m=>440*Math.pow(2,(m-69)/12);
  const live=t=>t>=ctx.currentTime-.03;
  function ir(){ if(irBuf) return irBuf; const n=Math.floor(ctx.sampleRate*2.4); irBuf=ctx.createBuffer(2,n,ctx.sampleRate);
    for(let c=0;c<2;c++){ const d=irBuf.getChannelData(c); let lp=0; for(let i=0;i<n;i++){ const x=(Math.random()*2-1)*Math.pow(1-i/n,2.6); lp+=(x-lp)*(.55-.4*i/n); d[i]=lp*1.8 } }
    return irBuf }
  function newMus(){
    musF=ctx.createBiquadFilter(); musF.type="lowpass"; musF.frequency.value=17000; musG=ctx.createGain(); musG.gain.value=.78; musF.connect(musG); musG.connect(master);
    pump=ctx.createGain(); pump.connect(musF); mIn=ctx.createGain(); mIn.connect(pump);
    rvIn=ctx.createGain(); const cv=ctx.createConvolver(); cv.buffer=ir(); rvIn.connect(cv); const rw=ctx.createGain(); rw.gain.value=.9; cv.connect(rw); rw.connect(musF);
    dlIn=ctx.createGain(); const dl=ctx.createDelay(1); dl.delayTime.value=B*.75; const fb=ctx.createGain(); fb.gain.value=.4; const dlp=ctx.createBiquadFilter(); dlp.type="lowpass"; dlp.frequency.value=3200;
    dlIn.connect(dl); dl.connect(dlp); dlp.connect(fb); fb.connect(dl); dlp.connect(musF); dlp.connect(rvIn);
  }
  function out(g,rv,dl){ g.connect(mIn); if(rv){ const x=ctx.createGain(); x.gain.value=rv; g.connect(x); x.connect(rvIn) } if(dl){ const x=ctx.createGain(); x.gain.value=dl; g.connect(x); x.connect(dlIn) } }
  function osc(type,f,t,dur,det){ const o=ctx.createOscillator(); o.type=type; o.frequency.value=f; if(det&&o.detune) o.detune.value=det; o.start(t); o.stop(t+dur); return o }
  function nm(t,dur,type,f0,f1,peak,a,rv,dl,q){
    if(!live(t)) return; const src=ctx.createBufferSource(); src.buffer=noise; src.loop=true; const f=ctx.createBiquadFilter(); f.type=type; f.Q.value=q||1;
    f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+dur); const g=ctx.createGain(); env(g,t,a,peak,Math.max(.02,dur-a)); src.connect(f); f.connect(g); out(g,rv,dl); src.start(t); src.stop(t+dur+.05) }
  function pluck(t,m,dur,vel,rv,dl){
    if(!live(t)) return; const f=mf(m), g=ctx.createGain(), fl=ctx.createBiquadFilter(); fl.type="lowpass"; fl.Q.value=4; fl.frequency.setValueAtTime(4200,t); fl.frequency.exponentialRampToValueAtTime(900,t+dur);
    env(g,t,.004,vel,dur); const o1=osc("sawtooth",f,t,dur+.06,-5), o2=osc("triangle",f*2,t,dur+.06,4); o1.connect(fl); o2.connect(fl); fl.connect(g); out(g,rv,dl) }
  function pad(t,notes,dur,vel,f0,f1){
    if(t+dur<ctx.currentTime) return; const st=Math.max(t,ctx.currentTime), fl=ctx.createBiquadFilter(); fl.type="lowpass"; fl.Q.value=.8; fl.frequency.setValueAtTime(f0,st); fl.frequency.exponentialRampToValueAtTime(f1,t+dur);
    const g=ctx.createGain(); g.gain.setValueAtTime(.0001,st); g.gain.exponentialRampToValueAtTime(vel,st+.45); g.gain.setValueAtTime(vel,Math.max(st+.46,t+dur-.1)); g.gain.exponentialRampToValueAtTime(.0001,t+dur+.55); fl.connect(g); out(g,.7,0);
    notes.forEach(m=>{ [-9,0,9].forEach(c=>{ const o=osc("sawtooth",mf(m),st,t+dur+.6-st,c), og=ctx.createGain(); og.gain.value=.3; o.connect(og); og.connect(fl) }) }) }
  function bass(t,m,dur,vel){
    if(!live(t)) return; const f=mf(m), g=ctx.createGain(), fl=ctx.createBiquadFilter(); fl.type="lowpass"; fl.frequency.setValueAtTime(700,t); fl.frequency.exponentialRampToValueAtTime(150,t+dur); env(g,t,.006,vel,dur);
    const o1=osc("sawtooth",f,t,dur+.06), o2=osc("sine",f,t,dur+.06); o1.connect(fl); o2.connect(fl); fl.connect(g); out(g,0,0) }
  function kick(t,vel,big){
    if(!live(t)) return; const o=ctx.createOscillator(); o.type="sine"; o.frequency.setValueAtTime(170,t); o.frequency.exponentialRampToValueAtTime(44,t+.12); const g=ctx.createGain(); env(g,t,.003,vel,big?.55:.28);
    o.connect(g); out(g,big?.3:0,0); o.start(t); o.stop(t+(big?.7:.4)); nm(t,.025,"highpass",3000,3000,vel*.35,.001,0,0) }
  function clap(t,vel){ nm(t,.13,"bandpass",1700,1500,vel,.004,.5,.12,1.2); nm(t+.014,.1,"bandpass",2400,2000,vel*.6,.003,.4,0,1.2) }
  function hat(t,vel){ nm(t,.05,"highpass",8000,9000,vel,.002,.15,0) }
  function snare(t,vel){ nm(t,.12,"bandpass",2200,1800,vel,.003,.4,0,.9); if(!live(t)) return; const o=ctx.createOscillator(); o.type="triangle"; o.frequency.setValueAtTime(230,t); o.frequency.exponentialRampToValueAtTime(150,t+.08); const g=ctx.createGain(); env(g,t,.003,vel*.7,.09); o.connect(g); out(g,.2,0); o.start(t); o.stop(t+.15) }
  function lead(t,m,dur,vel){
    if(!live(t)) return; const g=ctx.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vel,t+.5); g.gain.exponentialRampToValueAtTime(vel*.7,t+dur*.7); g.gain.exponentialRampToValueAtTime(.0001,t+dur+.6);
    const lf=ctx.createOscillator(); lf.frequency.value=5.2; const lg=ctx.createGain(); lg.gain.value=6; lf.connect(lg);
    [["sine",0],["triangle",7]].forEach(([ty,c])=>{ const o=osc(ty,mf(m),t,dur+.7,c); if(o.detune) lg.connect(o.detune); o.connect(g) }); lf.start(t); lf.stop(t+dur+.7); out(g,.9,.5) }
  /* k is where the intro clock is now; the music is laid out from the start of the intro, so the drop always meets the glass */
  /* the music breathes with the kick: everything but the reverb dips for a moment on each beat */
  function pumpAt(t,depth){ if(!pump||!live(t)) return; const g=pump.gain; g.setValueAtTime(1,t-.004); g.linearRampToValueAtTime(depth||.42,t+.03); g.linearRampToValueAtTime(1,t+B*.78) }
  function music(k){
    if(!running()||muted||k>3.2) return false; newMus();
    const now=ctx.currentTime, t0=now-k+.04, T=x=>t0+x;
    musG.gain.setValueAtTime(k<.05?.0001:.78,now); if(k<.05) musG.gain.linearRampToValueAtTime(.78,now+.8);
    /* before the drop: the screen switches on, a pad opens up, a pulse and an arpeggio climb, a riser and a snare roll lead into the hit */
    pluck(T(.55),81,.22,.05,.5,.6); pluck(T(.7),88,.22,.04,.5,.6);
    pad(T(.05),[45,52,57,60,64],3.4,.07,220,3200);
    for(let x=B*1.5;x<3.42;){ const late=x>=2.1; bass(T(x),33,.2,.09+.13*(x/3.4)); x+=late?B/4:B/2 }
    for(let b=2;b<6;b++){ kick(T(b*B),.3); pumpAt(T(b*B),.55) }
    { const seq=[57,60,64,69]; let n=0; for(let x=B*2;x<3.44;x+=B/4,n++){ pluck(T(x),seq[n%4]+(x>=2.1?12:0),.22,.03+.09*((x-1.1)/2.3),.5,.5) } }
    nm(T(2.1),1.38,"highpass",500,9000,.34,1.25,.5,0);
    [2.625,2.9167,3.1111,3.2083,3.3056,3.4028].forEach((x,i)=>snare(T(x),.06+.045*i));
    /* the drop */
    kick(T(HIT),.95,true); bass(T(HIT),33,BAR*.95,.34); nm(T(HIT),1.9,"highpass",5200,5200,.3,.005,.8,0);
    PROG[0].forEach(m=>pluck(T(HIT),m,1.2,.1,.6,.3));
    mT0=t0; return true }
  /* the groove that follows, laid out a few bars at a time so no single moment has too much to do */
  function groove(n0,n1){
    if(!ctx||!mIn) return; const t0=mT0, T=x=>t0+x, pat=[0,2,4,2,1,3,4,3,0,2,4,2,3,1,0,1];
    for(let n=n0;n<n1;n++){ const S=HIT+n*BAR; if(S>19.8) break; const ch=PROG[n%4];
      pad(T(S),ch,BAR+.1,.055,900,2600);
      if(n>0&&n%4===0) nm(T(S),1.8,"highpass",5200,5200,.16,.005,.8,0);                 /* a crash when the chords come round again */
      for(let bt=0;bt<4;bt++){ if(!(n===0&&bt===0)) kick(T(S+bt*B),.42); pumpAt(T(S+bt*B),n===0&&bt===0?.3:.42); if(bt===1||bt===3) clap(T(S+bt*B),.2);
        hat(T(S+bt*B+B/2),.1); hat(T(S+bt*B+B*.25),.035); hat(T(S+bt*B+B*.75),.035);
        if(n>=1) ch.slice(0,3).forEach(m=>pluck(T(S+bt*B+B/2),m+12,.2,.032,.5,.6)) }   /* offbeat chord stabs */
      if(n%4===3){ nm(T(S+2*B),2*B,"highpass",500,8000,.2,2*B*.9,.5,0); [0,.25,.5,.75].forEach((f,i)=>snare(T(S+3*B+f*B),.08+.05*i)) }   /* a build into the next chords */
      for(let j=0;j<8;j++){ if(n===0&&j===0) continue; bass(T(S+j*B/2),ROOT[n%4]+(j%4===3?12:0),.24,.2) }
      for(let q=0;q<16;q++){ if(n===0&&q<4) continue; pluck(T(S+q*B/4),ch[pat[q]]+12,.34,.075+(q%4===0?.035:0),.5,.55) }
      if(n>=1) lead(T(S+.05),LEADN[n%4],BAR*.9,.045) } }
  /* a touch came after the drop: the groove starts at once, on a bar line, in the same key */
  function musicLate(){
    if(!running()||muted) return false; newMus(); const now=ctx.currentTime; musG.gain.setValueAtTime(.0001,now); musG.gain.linearRampToValueAtTime(.78,now+.4);
    mT0=now+.05-(HIT+BAR); groove(1,7); return true }
  function musFade(sec){ if(!ctx||!musG) return; try{ const n=ctx.currentTime; musG.gain.cancelScheduledValues(n); musG.gain.setValueAtTime(musG.gain.value,n); musG.gain.linearRampToValueAtTime(0,n+(sec||.6)) }catch(e){} }
  /* her voice comes first: the music sinks under it, and the glass tail with it */
  function duck(){ if(!ctx) return; try{ const n=ctx.currentTime;
    if(fxg){ fxg.gain.cancelScheduledValues(n); fxg.gain.setValueAtTime(fxg.gain.value,n); fxg.gain.linearRampToValueAtTime(.04,n+.25) }
    if(musG){ musG.gain.cancelScheduledValues(n); musG.gain.setValueAtTime(musG.gain.value,n); musG.gain.linearRampToValueAtTime(.22,n+.45); musF.frequency.cancelScheduledValues(n); musF.frequency.setValueAtTime(musF.frequency.value,n); musF.frequency.linearRampToValueAtTime(3400,n+.45) } }catch(e){} }
  /* everything that is still sounding fades out (skip, escape, chat, mute) */
  function hush(sec){ if(!ctx) return; try{ const n=ctx.currentTime, old=fxg; old.gain.cancelScheduledValues(n); old.gain.setValueAtTime(old.gain.value,n); old.gain.linearRampToValueAtTime(0,n+.15); newFx(); musFade(sec||.15) }catch(e){} }
  /* how far her mouth is open: follows the loudness of her voice, wider on bright sounds */
  const c01=v=>v<0?0:v>1?1:v;
  /* the mouth-shape timeline, read with a smooth curve through the key shapes */
  function visAt(p,out){
    const v=curVis, n=v.length; if(p<=v[0][0]||p>=v[n-1][0]){ out[0]=out[1]=out[2]=out[3]=out[4]=0; return }
    let lo=0,hi=n-1; while(hi-lo>1){ const m=(lo+hi)>>1; if(v[m][0]<=p) lo=m; else hi=m }
    const a=v[lo], b=v[lo+1], p0=v[Math.max(0,lo-1)], p3=v[Math.min(n-1,lo+2)], h=b[0]-a[0], u=(p-a[0])/h, u2=u*u, u3=u2*u;
    for(let c=1;c<6;c++){ const m1=(b[c]-p0[c])/((b[0]-p0[0])||1)*h, m2=(p3[c]-a[c])/((p3[0]-a[0])||1)*h;
      out[c-1]=(2*u3-3*u2+1)*a[c]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*b[c]+(u3-u2)*m2 } }
  /* her mouth: the shape comes from the words, how far it opens from the loudness of her voice */
  function mouth(dt){
    let op=0, wd=0, pr=0, tt=0, tg=0;
    if(an&&vAlive){
      an.getByteTimeDomainData(td); let sq=0; for(let i=0;i<td.length;i++){ const v=(td[i]-128)/128; sq+=v*v } const r=Math.sqrt(sq/td.length);
      const A=Math.pow(c01((r-.013)/.12),.8);
      if(curVis){
        visAt(ctx.currentTime-vT0-(ctx.outputLatency||0),vtmp);
        const vop=c01(vtmp[0]); wd=Math.max(-1,Math.min(1,vtmp[1])); pr=c01(vtmp[2]); tt=c01(vtmp[3]); tg=c01(vtmp[4]);
        op=A*(.3+.95*vop); op=Math.max(op,.13*tt*Math.min(1,A*3)); op*=(1-pr); if(op>1) op=1;
      }else op=A;
    }
    mo+=(op-mo)*(1-Math.exp(-dt*(op>mo?55:22))); mw+=(wd-mw)*(1-Math.exp(-dt*26)); mp+=(pr-mp)*(1-Math.exp(-dt*40)); mt+=(tt-mt)*(1-Math.exp(-dt*30)); mg+=(tg-mg)*(1-Math.exp(-dt*30));
    mres.o=mo<.025?0:mo; mres.w=mw; mres.p=mp; mres.t=mt; mres.g=mg; return mres }
  const safe=f=>function(){ try{ return f.apply(null,arguments) }catch(e){ return false } };
  const mouthSafe=dt=>{ try{ return mouth(dt) }catch(e){ mres.o=mres.w=mres.p=mres.t=mres.g=0; return mres } };
  return { at(v){ AT=v||0 }, duck:safe(duck), music:safe(music), musicLate:safe(musicLate), groove:safe(groove), musFade:safe(musFade), mouth:mouthSafe, supported(){ return !!(window.AudioContext||window.webkitAudioContext) }, ac:safe(ac), load:safe(load), resume:function(){ try{ return resume() }catch(e){ return Promise.resolve(false) } }, running:function(){ try{ return running() }catch(e){ return false } }, can, speak, pos, stop, hush:safe(hush), fx:{ crack:safe(fx.crack), glass:safe(fx.glass) },
    muted(){ return muted }, setMuted(v){ muted=!!v; try{ if(localStorage.getItem("aa-ck")==="1") localStorage.setItem("aa_snd",v?"off":"on") }catch(e){} } };
})();
/* Browsers only allow sound after the visitor has touched the page once. Any click, tap or key (the sound button or anywhere else) frees it:
   if the greeting is already playing in silence, the music and her voice start right then; every later play has sound from its first second. */
(function(){ const ev=["pointerdown","keydown","touchend","click"], f=()=>{ SND.resume().then(ok=>{ if(!ok) return; ev.forEach(e=>removeEventListener(e,f,true));
    const o=intro; if(o&&!o.snd&&!SND.muted()){ o.snd=true; o.ul=performance.now(); if(o.vtried) lateVoice(o); if(o.paint) o.paint() } }) }; ev.forEach(e=>addEventListener(e,f,true)) })();
try{ if(/[?&]debug=1\b/.test(location.search)) window.__SND=SND }catch(e){}
const SPK='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/>';
const ICON_ON=SPK+'<path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>', ICON_OFF=SPK+'<path d="m16 9 5 6M21 9l-5 6"/></svg>';
/* the small sound button in her greeting box */
function wireSnd(o){
  const b=o.say.querySelector(".snd"); if(!b) return;
  if(!o.withFx||!SND.supported()){ b.remove(); return }
  const G=o.G, cb=document.createElement("button"); cb.type="button"; cb.id="introSnd";
  { /* a second sound button in the corner, there from the very start of the show, so nobody misses that it has sound */
    const hd=document.querySelector(".hd"), pm=document.getElementById("promo"); let top=(pm?pm.offsetHeight:0)+10;
    if(hd){ const r=hd.getBoundingClientRect(); if(r.bottom>0&&r.bottom<300) top=r.bottom+4 } cb.style.top=top+"px" }
  document.body.appendChild(cb); o.cb=cb; requestAnimationFrame(()=>{ cb.classList.add("show") });
  const btns=[b,cb];
  o.paint=()=>{ const off=SND.muted(), live=o.vplay||(o.snd&&SND.running()), st=off?" off":live?" on":" ask", lab=off?G.sndOn:G.sndOff;
    btns.forEach(x=>{ x.className=(x===cb?"tsnd show":"snd")+st; x.setAttribute("aria-label",lab); x.title=lab;
      x.innerHTML=(off?ICON_OFF:ICON_ON)+((!off&&!live)?"<span>"+(x===cb?G.sndOn:G.snd)+"</span>":"") }) };
  o.paint();
  const click=e=>{ e.stopPropagation(); if(o.ul&&performance.now()-o.ul<1200){ o.paint(); return }   /* this very touch just freed the sound */
    if(!SND.muted()&&(o.vplay||o.snd&&SND.running())){ SND.setMuted(true); SND.stop(o.vh); SND.hush(.3); o.vplay=false; o.vmode=false; o.snd=false; o.paint(); return }
    SND.setMuted(false);
    SND.resume().then(ok=>{ if(ok){ o.snd=true; if(o.vtried) lateVoice(o) } o.paint() }); };
  btns.forEach(x=>{ x.onclick=click });
}
function voiceDone(o,stopped){ o.vplay=false; o.vdone=true; o.vdoneK=o.t; if(!stopped&&intro===o) SND.musFade(1); if(o.paint) o.paint() }
/* voice started by a tap after the greeting has begun: it is spoken from its start */
function lateVoice(o){
  if(o.vplay||!intro||intro!==o) return;
  const h=SND.speak(o.lang,st=>voiceDone(o,st)); if(h){ SND.duck(); o.vh=h; o.vplay=true; o.vmode=false }
}
function startVoice(o){
  o.vtried=1;
  if(!o.snd||!intro) return;
  const h=SND.speak(o.lang,st=>voiceDone(o,st));
  if(h){ SND.duck(); o.vh=h; o.vplay=true; o.vmode=true; o.vt=0; if(o.paint) o.paint() }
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
   "#robotSay{position:fixed;z-index:50;left:50%;transform:translateX(-50%) translateY(12px);width:90vw;max-width:420px;width:min(90vw,420px);box-sizing:border-box;padding:12px 16px 11px;border-radius:16px;background:rgba(14,9,36,.93);border:1px solid rgba(255,255,255,.2);box-shadow:0 12px 44px rgba(0,0,0,.55),0 0 34px rgba(143,99,255,.35);color:#fff;font:500 14px/1.42 Inter,system-ui,sans-serif;opacity:0;transition:opacity .5s,transform .5s}"+
   "#robotSay.on{opacity:1;transform:translateX(-50%)}#robotSay.L{left:28px;width:42vw;max-width:430px;width:min(42vw,430px);font-size:14.5px;transform:translateY(12px)}#robotSay.L.on{transform:none}"+
   "#robotSay b{display:block;color:#ffc400;font-size:12px;margin-bottom:4px;letter-spacing:.2px}"+
   "#robotSay p{display:none;margin:0 0 4px}#robotSay p.on{display:block;animation:inLine .6s ease-out}@keyframes inLine{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}"+
   "#robotSay .acts{display:flex;margin-top:6px;flex-wrap:wrap}#robotSay .acts button{margin:0 8px 4px 0}"+
   "#robotSay button{font:600 13px Inter,system-ui,sans-serif;border-radius:999px;padding:7px 14px;cursor:pointer;border:1px solid rgba(255,255,255,.28);background:transparent;color:#fff}"+
   "#robotSay button.go{background:linear-gradient(90deg,#7c4dff,#ff4fb8);border-color:transparent}"+
   "#robotSay .snd{position:absolute;top:6px;right:9px;display:flex;align-items:center;padding:4px 7px;font-size:10.5px;line-height:1}#robotSay .snd span{margin-left:5px}#robotSay .snd svg{display:block}#robotSay .snd.ask{border-color:rgba(255,196,0,.75);color:#ffc400;animation:inAsk 1.6s ease-in-out infinite}@keyframes inAsk{50%{box-shadow:0 0 0 5px rgba(255,196,0,.18)}}#robotSay .snd.off{opacity:.65}"+
   "#introSnd{position:fixed;z-index:52;right:16px;display:flex;align-items:center;padding:8px 13px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(14,9,36,.88);color:#fff;font:600 13px/1 Inter,system-ui,sans-serif;cursor:pointer;opacity:0;transition:opacity .5s;box-shadow:0 6px 24px rgba(0,0,0,.45)}#introSnd.show{opacity:1}#introSnd svg{display:block}#introSnd span{margin-left:7px}"+
   "#introSnd.ask{border-color:rgba(255,196,0,.85);color:#ffc400;animation:inAsk 1.6s ease-in-out infinite}#introSnd.off{opacity:.7}"+
   "@media (prefers-reduced-motion:reduce){#introMon .scan{animation:none}#robotSay .snd.ask,#introSnd.ask{animation:none}}";
  document.head.appendChild(st);
  const mk=(id,cls,parent)=>{const d=document.createElement("div"); if(id) d.id=id; if(cls) d.className=cls; (parent||document.body).appendChild(d); return d};
  const o={el,G,ph};
  if(withScreen){
    o.dim=mk("introDim"); o.fx=mk("introFx"); o.mon=mk("introMon","",o.fx); o.mon.innerHTML="<div class=\"scr\"></div><div class=\"scan\"></div><div class=\"tag\"><i></i>ELIZABETH \u00b7 ONLINE</div>";
    o.glass=mk("introGlass"); o.shadow=mk("introShadow"); o.shards=mk("introShards"); o.flash=mk("introFlash"); o.rings=[mk("","introRing"),mk("","introRing b"),mk("","introRing c")];
    o.dim.addEventListener("click",()=>{ if(o.ul&&performance.now()-o.ul<1200) return; introEnd() });
    requestAnimationFrame(()=>{o.dim.style.opacity=1});
  }
  const say=mk("robotSay"); say.setAttribute("role","status"); say.setAttribute("aria-live","polite");
  say.innerHTML="<button type=\"button\" class=\"snd\"></button><b>Elizabeth</b>"+G.lines.map(l=>"<p>"+l+"</p>").join("")+"<div class=\"acts\"><button type=\"button\" class=\"go\">"+G.chat+"</button><button type=\"button\" class=\"sk\">"+G.skip+"</button></div>";
  say.querySelector(".go").onclick=()=>{introEnd(); const b=document.getElementById("chatBtn"); if(b) b.click()};
  say.querySelector(".sk").onclick=()=>introEnd();
  o.say=say; o.lang=el?"el":"en"; o.withFx=!!withScreen; o.paras=[...say.querySelectorAll("p")]; o.shown=0; o.acts=say.querySelector(".acts"); o.acts.style.display="none";
  wireSnd(o);
  return o;
}
function sayPlace(o){ /* above the chat button and the cookie note, never over them */
  const W=innerWidth, ck=document.querySelector(".cookie:not(.gone)"); let b=o.ph?108:40;
  const L=W>=1000; o.say.classList.toggle("L",L);   /* on a wide screen the box sits in the left corner, so her face and lips stay free */
  if(ck&&(L||W<1300)) b=Math.max(b,ck.offsetHeight+30);
  o.say.style.bottom=b+"px";
}
function sayTick(o,k){
  let tv=k, arr=LINE_AT;
  if(o.vmode){ if(!(o.vt>=0)) return; tv=o.vt; arr=VOICE[o.lang].lines }
  while(o.shown<arr.length&&tv>=arr[o.shown]){ if(o.shown===0){sayPlace(o); o.say.classList.add("on")} o.paras[o.shown].classList.add("on"); o.shown++; if(o.shown===arr.length) o.acts.style.display="flex" }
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
  o.snd=false; o.vmode=false; o.vplay=false; o.vdone=false; o.vdoneK=-99; o.vtried=0; o.vt=-1; o.sf=0; o.mus=0; o.mfade=0;
  if(SND.supported()){ SND.load(o.lang); } if(SND.supported()&&!SND.muted()){ if(SND.running()) o.snd=true; else SND.resume().then(ok=>{ if(ok&&intro===o){ o.snd=true; if(o.paint) o.paint() } }) }
  if(o.paint) o.paint();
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
  try{ if(o.vh) SND.stop(o.vh); SND.hush(.8) }catch(e){}
  removeEventListener("keydown",o.keys); removeEventListener("scroll",o.scr); removeEventListener("resize",o.rs);
  [o.dim,o.fx,o.flash,o.cb].forEach(x=>{ if(x){x.style.transition="opacity .7s"; x.style.opacity=0} });
  o.say.classList.remove("on"); cv.style.clipPath="none"; cv.style.webkitClipPath="none"; cv.style.filter=""; if(o.shadow) o.shadow.style.transition="opacity .7s", o.shadow.style.opacity=0;
  try{ renderer.setPixelRatio(o.pr0) }catch(e){}
  setTimeout(()=>{ [o.dim,o.fx,o.glass,o.shadow,o.shards,o.flash,o.say,o.cb,...(o.rings||[])].forEach(x=>x&&x.remove()); const s=document.getElementById("introCss"); if(s) s.remove(); document.documentElement.classList.remove("introing"); cv.style.zIndex=30 },900);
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
  /* sound: the music is laid out from the start, the glass is an effect at the hit */
  if(o.snd){
    if(!o.mus){ o.mus=1; o.gv=0; if(!SND.music(k)){ o.mus=2; if(k>3.2) SND.musicLate() } }
    if(o.mus===1){ if(o.gv===0&&k>=1.5){ o.gv=1; SND.groove(0,4) } else if(o.gv===1&&k>=6){ o.gv=2; SND.groove(4,8) } else if(o.gv===2&&k>=10.5){ o.gv=3; SND.groove(8,10) } }
    if(k>=T_HIT-.06&&o.sf<1){ o.sf=1; SND.fx.crack() }
    if(k>=T_HIT&&o.sf<2){ o.sf=2; SND.fx.glass() } }
  if(!o.vmode&&!o.vplay&&!o.mfade&&k>=END_AT-.9){ o.mfade=1; SND.musFade(.9) }
  if(!o.vtried&&k>=T_SET+.05) startVoice(o);
  if(o.vplay&&o.vh&&o.vmode) o.vt=SND.pos(o.vh);
  sayTick(o,k);
  if(o.vmode){ if(o.vdone&&k>=o.vdoneK+.9){ introEnd(); return false } }
  else if(k>=END_AT&&!o.vplay&&k>=o.vdoneK+.9){ introEnd(); return false }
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
let face, base, vix, viy, eyes=[], ready=false, mouthO=null;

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
  /* the inside of her mouth, drawn over the lips when they part */
  { const mc=mk(160,100), mt=new T.CanvasTexture(mc); mt.colorSpace=T.SRGBColorSpace;
    const mm=mesh(new T.PlaneGeometry(80*P,50*P),flat(mt),head,px(MOUTH[0]),py(MOUTH[1]),.004); mm.renderOrder=2; mouthO={c:mc,t:mt,k:"",m:mm}; }
  ready=true;
}

/* draw the open mouth: op is how far the lips part (0..1), wd how wide she smiles on bright sounds */
function setMouth(M,op,wd,tt,tg){
  if(!M) return; op=Math.round(op*30)/30; wd=Math.round(wd*8)/8; tt=Math.round((tt||0)*5)/5; tg=Math.round((tg||0)*5)/5; const key=op+"|"+wd+"|"+tt+"|"+tg; if(key===M.k) return; M.k=key;
  const g=M.c.getContext("2d"); g.clearRect(0,0,160,100); M.t.needsUpdate=true; if(op<.04) return;
  const ell=(cx,cy,rx,ry)=>{ if(g.ellipse) g.ellipse(cx,cy,rx,ry,0,0,6.2832); else { g.save(); g.translate(cx,cy); g.scale(rx,ry); g.arc(0,0,1,0,6.2832); g.restore() } };
  const wide=Math.max(0,wd), rd=Math.max(0,-wd), a=11+5*op+5*wide-3.5*rd, h=1.2+op*(9-2*wide+2.5*rd), kb=.78+.2*rd;
  g.save(); g.translate(80,50); g.scale(2,2);
  const shape=()=>{ g.beginPath(); g.moveTo(-a,.3); g.quadraticCurveTo(0,-1-op*1.3,a,.3); g.bezierCurveTo(a*kb,h*1.08,-a*kb,h*1.08,-a,.3); g.closePath() };
  shape(); const gr=g.createLinearGradient(0,-1,0,h); gr.addColorStop(0,"#3a0f15"); gr.addColorStop(.5,"#260a0f"); gr.addColorStop(1,"#130508"); g.fillStyle=gr; g.fill();
  g.save(); shape(); g.clip();
  const th=Math.min(h*.3,2.5)*(1-.6*rd)+1.1*tt*Math.min(1,h/3), tgr=g.createLinearGradient(0,-2,0,th); tgr.addColorStop(0,"#f3eee8"); tgr.addColorStop(1,"#cdc4ba"); g.fillStyle=tgr; g.fillRect(-a,-2,2*a,th+2);
  if((wide>.25&&op>.35)||(tt>.75&&h>1.8)){ g.fillStyle="rgba(222,214,205,.72)"; g.fillRect(-a*.8,h-1.5,1.6*a,1.5) }
  if(tg>.3){ g.fillStyle="rgba(176,78,90,.92)"; g.beginPath(); ell(0,Math.min(h*.62,th+1.1),a*.34,.9+.7*tg); g.fill() }
  if(h>5){ g.fillStyle="rgba(118,36,48,.85)"; g.beginPath(); ell(0,h*.95,a*.5,h*.2); g.fill() }
  g.restore();
  shape(); g.strokeStyle="rgba(150,72,84,.5)"; g.lineWidth=1.6; g.stroke(); g.strokeStyle="rgba(44,10,14,.55)"; g.lineWidth=.6; g.stroke();
  g.restore();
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
function bend(sm,wk,br,op,wd,pr){
  const wide=Math.max(0,wd), rd=Math.max(0,-wd);
  const p=face.geometry.attributes.position.array, n=vix.length;
  for(let i=0;i<n;i++){
    const x=vix[i], y=viy[i]; let dx=0, dy=0;
    for(let k=0;k<2;k++){const s=k?1:-1;
      const w=G(x-(MOUTH[0]+s*29),y-(MOUTH[1]-(k?0:-1)),9), c=G(x-(MOUTH[0]+s*50),y-246,15);
      dy-=6.2*sm*w+2.4*sm*c; dx+=s*2.8*sm*w;
      if(s<0) dy-=2.8*wk*G(x-192,y-218,13);
      dy-=2*br*G(x-(MOUTH[0]+s*40),y-178,14);
    }
    if(op>.02){ const lx=x-MOUTH[0]; /* the lower lip and the chin drop, the upper lip lifts a little */
      dy+=7*op*G(lx,y-(MOUTH[1]+7),11)+4*op*G(lx,y-(MOUTH[1]+27),17)-1.4*op*G(lx,y-(MOUTH[1]-5),8);
      for(let k2=0;k2<2;k2++){ const s2=k2?1:-1; dx+=s2*(2.4*wide-3.3*rd)*G(x-(MOUTH[0]+s2*29),y-MOUTH[1],9) } }   /* the corners spread on "ee" and draw in on "oo" */
    if(pr>.02){ const lx=x-MOUTH[0]; /* lips pressed together for m, b and p */
      dy+=1.3*pr*G(lx,y-(MOUTH[1]-3),8)-1.1*pr*G(lx,y-(MOUTH[1]+5),8);
      for(let k2=0;k2<2;k2++){ const s2=k2?1:-1; dx-=s2*1.6*pr*G(x-(MOUTH[0]+s2*29),y-MOUTH[1],9) } }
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

function pose(u,sm,wk,br,closeW,closeB,wave,op,wd,pr,tt,tg){
  bend(sm,wk,br,op||0,wd||0,pr||0); setMouth(mouthO,op||0,wd||0,tt||0,tg||0); setLid(eyes[0],closeW); setLid(eyes[1],closeB);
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
  const mv=SND.mouth(dt); let mo=mv.o, mw=mv.w, mp=mv.p, mt=mv.t, mg=mv.g; if(window.__mouthTest>=0){ mo=window.__mouthTest; mw=window.__mouthW||0; mp=window.__mouthP||0; mt=window.__mouthT||0; mg=window.__mouthG||0 }
  pose(u,sm,wink,.15+.5*smirk,closeR,closeL,g,mo,mw,mp,mt,mg);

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
