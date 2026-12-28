/* The site's assistant: an android woman. Her face and body come from a rendered portrait
   (assets/robot-img.js); on top of it she is animated: she glides to free space, waves, winks and smiles. */
(function(){
"use strict";
const T=window.__T&&window.__T.THREE, Room=window.__T&&window.__T.RoomEnvironment;
/* If 3D cannot run on this phone, she still shows: the same portrait, still, with a soft float. */
let fb=null;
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
    place(); document.body.appendChild(fb);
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
  const m2=mk(m.width,m.height), g2=m2.getContext("2d"); g2.filter="blur("+blur+"px)"; g2.drawImage(m,0,0); return m2;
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
  }else{
    Object.assign(cur,tgt); cv.style.opacity=1; last=performance.now(); requestAnimationFrame(frame);
  }
}
const img=new Image();
img.onload=()=>{try{build(img)}catch(e){console.warn("robot:",e); cv.style.display="none"; fallback2d(); return} start()};
img.onerror=()=>{};
img.src=window.__ROBOT_IMG;
})();
