// MOLT: one snake on one long scroll. Everything on the canvas is drawn in code, no video.
(()=>{
'use strict';
const $=s=>document.querySelector(s),root=document.documentElement;

// ---------- the shop works with and without 3D
const PIECE={coil:['Coil cuff',1850,690],spiral:['Spiral ring',1240,480],drop:['Drop earring',860,320]};
const METAL={gold:['Yellow gold','#f8cd86',1],silver:['Silver','#d9dde4',2],rose:['Rose gold','#eda88c',1]};
const STONE={emerald:['emerald','#22e07f','#065a2a',0],ruby:['ruby','#ff3a4a','#4a0410',0],diamond:['diamond','#e6ebf2','#4a5568',240]};
const panel=$('#panel'),pick=n=>panel.elements[n].value;let toastT,bag=0,piece='coil';
const showPick=()=>{$('#shop').dataset.piece=piece;const m=METAL[pick('metal')],s=STONE[pick('stone')];$('#name').textContent=PIECE[piece][0];$('#price').textContent='$'+(PIECE[piece][m[2]]+s[3]).toLocaleString('en-US');$('#picked').textContent=`${m[0]}, ${s[0]} eyes, size ${pick('size')}`};
panel.addEventListener('change',showPick);showPick();
panel.addEventListener('submit',e=>{e.preventDefault();$('#count').textContent=++bag;const t=$('#toast');t.textContent='In your bag. This is a sample shop, nothing was ordered.';t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3600)});
document.querySelectorAll('[data-shop]').forEach(a=>a.addEventListener('click',()=>{for(const n of['metal','stone'])if(a.dataset[n])panel.elements[n].value=a.dataset[n];piece=a.dataset.piece||'coil';showPick()}));

// the same page with still pictures: for less motion, for browsers without 3D, or when the graphics card gives up
let still=false;
const flat=()=>{still=true;root.classList.remove('live');root.classList.add('flat');document.querySelectorAll('[data-cap],#word,.bg').forEach(e=>e.removeAttribute('style'));
 const t=$('#turn');t.removeAttribute('role');t.removeAttribute('tabindex');t.style.height='';$('#shop').prepend($('#coil'))};
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!window.T||!window.MOLT)return flat();

const{Snake,makeSkins,cl,lerp,ss}=window.MOLT,TAU=Math.PI*2,V=(x,y,z)=>new T.Vector3(x,y,z);
const canvas=$('#snake'),stage=$('#stage'),track=$('#track'),word=$('#word');
const phone=Math.min(screen.width,screen.height)<700||matchMedia('(pointer: coarse)').matches;
let ren;try{ren=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return flat()}
ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.setClearColor(0,0);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();flat()});

const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='molt/'+src+'.webp'});
Promise.all(['skin','gold','scales','light1','light2','light3'].map(load)).then(start).catch(flat);

function start(imgs){
 const[skin,skin2]=makeSkins(ren,imgs,phone?2048:4096,phone?512:1024);
 const NS=phone?360:480,NA=phone?64:80;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1.6,.1,80),snake=Snake(skin,skin2,NS,NA),old=Snake(skin,skin2,phone?240:360,phone?56:72);
 sc.add(snake,old);old.visible=false;old.M.transparent=true;old.eye.slit.value=1;old.eye.c1.value.set('#ffd23a');old.eye.c2.value.set('#8a2c00');

 // light: three painted surroundings, blended in small steps
 const pm=new T.PMREMGenerator(ren),STEPS=5,env=(a,b,k)=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.drawImage(a,0,0);x.globalAlpha=k;x.drawImage(b,0,0);const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;const e=pm.fromEquirectangular(t).texture;t.dispose();return e};
 const envs=[];for(let q=0;q<2;q++)for(let i=0;i<STEPS;i++)envs.push(env(imgs[3+q],imgs[4+q],i/STEPS));envs.push(env(imgs[5],imgs[5],0));
 const key=new T.DirectionalLight('#fff4e6',3),rimA=new T.DirectionalLight('#ffb12e',2),rimB=new T.DirectionalLight('#ff8a1e',2);
 key.castShadow=true;key.shadow.mapSize.set(phone?1024:2048,phone?1024:2048);key.shadow.radius=6;key.shadow.bias=-.0006;key.shadow.normalBias=.02;Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.5,far:22});
 rimA.position.set(-5,1.2,-1.5);rimB.position.set(5,3,-3);sc.add(key,key.target,rimA,rimB);
 const floor=new T.Mesh(new T.PlaneGeometry(16,12),new T.ShadowMaterial({opacity:.2,color:'#5a4322'}));floor.receiveShadow=true;floor.position.set(0,0,-.5);floor.visible=false;sc.add(floor);

 // ---------- poses, each 60 points from the snout to the tail
 const NP=60,even=C=>new T.CatmullRomCurve3(C,false,'centripetal').getSpacedPoints(NP-1);
 const hero=(px,py)=>{const x=.30*px,y=.20*py;return even([V(-.02+x*1.25,-.10+y*1.2,1.86),V(-.02+x,.05+y,1.32),V(.06+x*.55,.20+y*.5,.50),V(.55,.15,-.35),V(1.18,-.25,-.75),V(1.45,-.80,-.70),V(1.05,-1.32,-.25),V(0,-1.50,-.2),V(-1.2,-1.25,-1),V(-2.2,-.95,-1.9),V(-3.3,-1.15,-2.6)])};
 const CLOSE=even([V(-.24,.10,.30),V(.02,.34,.36),V(.34,.60,.34),V(.74,.78,.22),V(1.2,.80,.05),V(1.8,.45,-.2),V(1.75,-.55,-.35),V(.8,-1.35,-.35),V(-.5,-1.35,-.25),V(-1.05,-.72,-.05),V(-.55,-.34,.10),V(.12,-.14,.18),V(.62,.10,.20),V(1,.40,.20)]),CLOSE_UP=V(-.42,.40,.80);
 const RING=even([V(-.22,.72,.42),V(.12,.98,.36),V(.62,.92,.20),V(1.02,.42,.02),V(1.04,-.28,-.06),V(.62,-.86,-.04),V(-.05,-1.05,.06),V(-.72,-.82,.14),V(-1,-.35,.18),V(-.74,.02,.24),V(-.22,.22,.36),V(.36,.44,.52)]),RING_UP=V(.35,.6,.75);
 // the three pieces in the shop: points, direction of the back, thickness
 const POSE={coil:[RING,RING_UP,.74],
  spiral:[even(Array.from({length:41},(_,i)=>{const k=i/40,a=k*TAU*2.3+1.75,n=1-ss(0,.12,k);return V(Math.cos(a)*(.66+.10*n),.92-1.80*k+.10*n,Math.sin(a)*(.66+.16*n))})),V(-.25,.45,.85),.84],
  drop:[even([V(-.10,-1.18,.42),V(.16,-1.02,.40),V(.46,-.66,.26),V(.40,-.20,.10),V(-.05,.06,.02),V(-.46,.36,.02),V(-.40,.78,.04),V(0,.92,.06),V(.34,.72,.10),V(.26,.36,.20),V(-.02,.22,.30)]),V(.1,.35,1),.70]};
 let worn=POSE.coil[0].map(v=>v.clone()),wornUp=RING_UP.clone(),wornTh=.74;
 // the way out of the old skin: once around the words, then into the ring
 let way,wayLen,from,snakeLen;
 const makeWay=tall=>{const rx=tall?1.18:2.55,ry=tall?1.95:1.32,P=CLOSE.filter((_,i)=>i%3==0||i==NP-1).reverse();const n=P.length;
  const A0=205,A1=827,N=44;for(let i=1;i<=N;i++){const a=lerp(A0,A1,i/N),q=a*Math.PI/180,k=ss(480,610,a),e=ss(A0-20,270,a);P.push(V(Math.cos(q)*lerp(lerp(.75,rx,e),1.04,k),Math.sin(q)*lerp(lerp(.75,ry,e),1.02,k),lerp(.32,lerp(0,.30,ss(650,A1,a)),k)))}
  way=new T.CatmullRomCurve3(P,false,'centripetal');way.arcLengthDivisions=1200;wayLen=way.getLength();from=new T.CatmullRomCurve3(P.slice(0,n),false,'centripetal').getLength();snakeLen=from};
 const slide=(s,L)=>Array.from({length:NP},(_,i)=>way.getPointAt(cl((s-i/(NP-1)*L)/wayLen)));
 const mix=(A,B,k)=>A.map((a,i)=>a.clone().lerp(B[i],k));
 const io=k=>{k=cl(k);return k<.5?4*k*k*k:1-Math.pow(2-2*k,3)/2},seg=(p,a,b)=>cl((p-a)/(b-a));

 // ---------- size
 const pad=$('#turn');let ringX=0,ringY=0,ringFar=0,oldReady=false,W=0,H=0,tall=false,dpr=Math.min(devicePixelRatio||1,phone?2:1.75);
 const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||(w===W&&h===H))return;W=w;H=h;const t=matchMedia('(max-aspect-ratio:4/5)').matches;if(t!==tall||!way){tall=t;makeWay(t)}
  // on tall screens the ring gets exactly the room above the choices
  const strip=36,room=panel.offsetTop-strip-30;pad.style.height=t?panel.offsetTop-strip+'px':'';ringY=.5-(strip+room/2)/H;ringFar=2.5/(.5735*room/H);
  if(!t){const free=panel.offsetLeft;ringX=.5-free/2/W;ringFar=Math.max(6.3,2.75*H/(.5735*free))}
 ren.setPixelRatio(dpr);ren.setSize(W,H,false);oldReady=false};
 addEventListener('resize',size);document.fonts&&document.fonts.ready.then(()=>{W=0});

 // ---------- pointer and turning the ring
 let mx=0,my=0,hx=0,hy=0,turn=0,spin=0,drag=null;
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2}},{passive:true});
 pad.addEventListener('pointerdown',e=>{drag=e.clientX;pad.setPointerCapture(e.pointerId)});
 pad.addEventListener('pointermove',e=>{if(drag===null)return;spin=(e.clientX-drag)*.009;turn+=spin;drag=e.clientX});
 for(const n of['pointerup','pointercancel'])pad.addEventListener(n,()=>{drag=null});
 pad.addEventListener('keydown',e=>{const d={ArrowLeft:-.25,ArrowRight:.25}[e.key];if(d){turn+=d;e.preventDefault()}});

 // ---------- the words on the stage
 const caps={};document.querySelectorAll('[data-cap]').forEach(c=>caps[c.dataset.cap]=c);
 const cap=(n,a,y=0)=>{const c=caps[n];c.style.opacity=a;c.style.visibility=a>.02?'visible':'hidden';if(n!=='shop')c.style.transform=`translateY(${y}px)`};
 const hole=(el,k,x,y)=>{el.style.clipPath=k<=0?'circle(0)':k>=1?'none':`circle(${(k*1.25*Math.hypot(W,H)).toFixed(0)}px at ${x}% ${y}%)`};

 const metal=new T.Color(METAL.gold[1]),c1=new T.Color(),c2=new T.Color(),tmp=new T.Color(),EYE=[new T.Color('#ffd23a'),new T.Color('#8a2c00')];
 const look=(p,l,f,ox,oy)=>{cam.position.copy(p);cam.fov=f;cam.aspect=W/H;cam.setViewOffset(W,H,ox*W,oy*H,W,H);cam.lookAt(l);cam.updateProjectionMatrix()};
 const far=(p,l,k)=>p.clone().sub(l).multiplyScalar(k).add(l);

 // p = how far the stage has been scrolled, 0 to 1
 function draw(p,t,dt){
  const near=io(seg(p,.07,.20)),open=seg(p,.30,.47),go=seg(p,.35,.78),back=io(seg(p,.335,.455)),form=ss(.66,.79,p),shop=ss(.77,.82,p);
  const toGreen=seg(p,.335,.45),toBone=seg(p,.65,.76);
  hole($('#bgGreen'),toGreen,tall?42:44,tall?50:48);hole($('#bgBone'),toBone,tall?50:36,tall?30:50);
  const wk=1-seg(p,.05,.16);word.style.opacity=wk;word.style.transform=`scale(${1+.35*near}) translateY(${-6*near}vh)`;
  cap('hero',1-seg(p,.02,.07));cap('tight',seg(p,.19,.23)*(1-seg(p,.31,.345)),(1-ss(.19,.24,p))*40);
  const g0=tall?.565:.54;cap('gold',seg(p,g0,g0+.03)*(1-seg(p,.645,.675)),(1-ss(g0,g0+.04,p))*40);cap('shop',shop);
  document.body.dataset.scene=toGreen>.5&&toBone<.5?'dark':'light';

  // colour of metal and stones
  const k=1-Math.exp(-dt*6);metal.lerp(tmp.set(p>.7?METAL[pick('metal')][1]:METAL.gold[1]),k);
  const st=STONE[p>.7?pick('stone'):'emerald'];c1.lerp(tmp.set(st[1]),k);c2.lerp(tmp.set(st[2]),k);
  const isGold=open>0;snake.U.gold.value=isGold?1:0;snake.U.metalC.value.copy(metal);snake.rim.color.copy(metal);snake.eye.gem.value=isGold?1:0;snake.eye.slit.value=isGold?0:1;
  snake.eye.c1.value.copy(isGold?c1:EYE[0]);snake.eye.c2.value.copy(isGold?c2:EYE[1]);

  // light follows the page colour
  sc.environment=envs[Math.round(toBone>0?STEPS+toBone*STEPS:toGreen*STEPS)];sc.environmentIntensity=lerp(1.35,1.5,toBone);
  key.intensity=lerp(3.6,3,toGreen);rimA.intensity=lerp(2.6,0,toGreen);rimB.intensity=lerp(2.6,0,toGreen);
  key.position.set(lerp(-2,-.9,toBone),lerp(4,2.4,toBone),lerp(5,6,toBone));key.shadow.radius=lerp(5,11,toBone);

  // the snake
  let P,up=V(0,1,.25),th;
  hx=lerp(hx,mx,1-Math.exp(-dt*5));hy=lerp(hy,my,1-Math.exp(-dt*5));
  if(!isGold){const auto=phone?.55:.12,h=hero(hx+auto*Math.sin(t*.9),hy*.8+.14*Math.sin(t*1.3+1));P=mix(h,CLOSE,near);const b=Math.sin(Math.PI*near);P.forEach((q,i)=>{q.x+=b*.35*(1-i/NP);q.z+=b*.5*(1-i/NP);if(near>.5){const w=(near-.5)*.02;q.y+=w*Math.sin(t*1.6-i*.3)}});up.lerp(CLOSE_UP,near).normalize();th=lerp(1.7,1.22,near)}
  else{const s=lerp(from,wayLen,io(go)*.35+go*.65),L=lerp(snakeLen*(tall?lerp(1,.8,ss(.02,.3,go)):1),7.5,form);P=slide(s,L);
   const w=ss(.02,.2,go)*(1-form)*(tall?.09:.13);if(w>0){const Q=P.map(q=>q.clone());P.forEach((q,i)=>{const a=Q[Math.max(0,i-2)],b=Q[Math.min(NP-1,i+2)],x=b.x-a.x,y=b.y-a.y,l=Math.hypot(x,y)+.05,d=w*Math.sin(i*.235-s*5-t*1.2)*(1-Math.exp(-i*.12))*ss(.25,.6,Math.hypot(q.x,q.y));q.x-=y/l*d;q.y+=x/l*d})}
   const pose=POSE[piece],pk=1-Math.exp(-dt*5);worn.forEach((v,i)=>v.lerp(pose[0][i],pk));wornUp.lerp(pose[1],pk);wornTh=lerp(wornTh,pose[2],pk);
   up=CLOSE_UP.clone().lerp(V(-.05,.15,1),seg(go,0,.2)).lerp(wornUp,form).normalize();th=lerp(lerp(.9,1.05,ss(0,.12,go)),wornTh,ss(.1,.8,go));
   if(form>0){if(drag===null){spin*=Math.exp(-dt*3);turn+=spin;const rest=Math.round(turn/TAU)*TAU;if(Math.abs(spin)<.002&&p<.76)turn=lerp(turn,rest,1-Math.exp(-dt*3))}
    const a=(turn+.16*Math.sin(t*.7))*shop,q=new T.Quaternion().setFromEuler(new T.Euler(-.06*Math.sin(t*.9)*shop,a,0));P=mix(P,worn,ss(.68,.80,p)).map(v=>v.applyQuaternion(q));up.applyQuaternion(q);const deg=Math.round(((turn/TAU*360)%360+360)%360);if(pad.ariaValueNow!=deg)pad.setAttribute('aria-valuenow',deg)}}
  snake.bend(P,up,()=>0,th);

  // the old skin stays where it was, opens at the snout, dries and falls
  const left=isGold&&p<.60;old.visible=left;
  if(left){if(!oldReady){old.position.set(0,0,0);old.bend(CLOSE,CLOSE_UP.clone().normalize(),()=>0,1.245);oldReady=true}
   old.U.cut.value=lerp(-.35,3.1,io(open)*.5+open*.5);old.U.paper.value=ss(.38,.48,p);old.U.fade.value=1-ss(.50,.60,p);const f=ss(.44,.62,p);old.position.set(-.1*f,-1.5*f*f,-.6*f);old.rotation.z=.12*f;old.children.forEach((c,i)=>{if(i)c.visible=old.U.cut.value<.12&&i<3});old.M.depthWrite=true}

  floor.visible=toBone>=1;floor.material.opacity=.26*ss(.765,.83,p);

  // the camera
  const wide=W/H,l0=V(-.02,-.20,0),l1=V(.02,.32,0),l2=V(0,0,0),l3=V(0,-.02,0);
  const p0=far(V(-.12,.42,3.72),l0,tall?1.28:1),p1=far(V(-.05,.40,2.75),l1,tall?1.75:1),p2=V(0,0,tall?Math.max(8.6,4.45/wide):Math.max(6.3,10.2/wide)),p3=V(0,.12,tall?Math.max(ringFar,5.0/wide):ringFar);
  const m=io(seg(p,.64,.80)),c=p0.lerp(p1,near).lerp(p2,back).lerp(p3,m),l=l0.lerp(l1,near).lerp(l2,back).lerp(l3,m);
  look(c,l,lerp(36,32,near),lerp(tall?0:-.02*near,tall?0:ringX,m),lerp(tall?lerp(-.04,-.09,near):0,tall?ringY:-.015,m));
  ren.render(sc,cam);
 }

 // ---------- run only while the stage is on screen
 let pos=-1,last=0,on=true,slow=0,frames=0;
 const target=()=>cl(-track.getBoundingClientRect().top/Math.max(1,track.offsetHeight-stage.offsetHeight));
 new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;if(on)last=0}).observe(stage);
 const frame=now=>{if(still)return;requestAnimationFrame(frame);if(!on||document.hidden)return;const dt=last?Math.max(.001,(now-last)/1000):.016;last=now;size();const to=target();pos=pos<0||dt>.5?to:lerp(pos,to,1-Math.exp(-dt*9));if(Math.abs(to-pos)<.00002)pos=to;
  draw(pos,now/1000,Math.min(dt,.1));
  // too slow for this device: draw fewer pixels
  if(dt<.5&&++frames>20){slow=slow*.95+dt*.05;if(slow>.030&&dpr>1&&frames>60){dpr=Math.max(1,dpr*.8);frames=0;slow=0;W=0}}
 };
 // draw every kind of scene once behind the still picture, so nothing has to be prepared in the middle of the scroll
 size();for(const p of[0,.42,.95])draw(p,0,1);draw(target(),0,1);root.classList.add('live');requestAnimationFrame(frame);
}
})();
