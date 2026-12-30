/* Your town's star: a small world map drawn on a canvas. No outside code, no outside calls. */
(()=>{'use strict';
const D2R=Math.PI/180,vec=(lo,la)=>{const c=Math.cos(la*D2R);return[c*Math.cos(lo*D2R),c*Math.sin(lo*D2R),Math.sin(la*D2R)]};
/* line file: count, then per line start lon, start lat, number of steps, steps (1/2000 degree) */
const unpack=(buf,Q=2000)=>{const d=new DataView(buf);let o=0;const n=d.getInt32(0,true);o=4;const L=[];
for(let i=0;i<n;i++){let x=d.getInt32(o,true),y=d.getInt32(o+4,true);const k=d.getInt32(o+8,true);o+=12;const P=new Float32Array((k+1)*3);let sx=0,sy=0,sz=0;for(let j=0;j<=k;j++){if(j){x+=d.getInt16(o,true);y+=d.getInt16(o+2,true);o+=4}const la=y/Q*D2R,lo=x/Q*D2R,c=Math.cos(la);sx+=P[j*3]=c*Math.cos(lo);sy+=P[j*3+1]=c*Math.sin(lo);sz+=P[j*3+2]=Math.sin(la)}
const m=Math.hypot(sx,sy,sz)||1;sx/=m;sy/=m;sz/=m;let r=1;for(let j=0;j<P.length;j+=3)r=Math.min(r,P[j]*sx+P[j+1]*sy+P[j+2]*sz);L.push({P,c:[sx,sy,sz],r:Math.acos(Math.max(-1,Math.min(1,r)))})}return L};
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
class StarMap{
constructor(cv,o={}){this.cv=cv;this.g=cv.getContext('2d',{alpha:false});this.base=o.base||'';this.font=o.font||'"Inter Tight",system-ui,sans-serif';this.k=o.k||1;this.L={};this.P=[];this.lon=12;this.lat=32;this.R=400;this.cx=.5;this.cy=.5;this.cat=-1;this.sel=-1;this.a=null;this.stars=null;this.labelScale=o.labelScale||1;this.minZ=.12;this.pulse=0;this.block=[]}
async load(names){await Promise.all(names.map(async n=>{if(this.L[n])return;const r=await fetch(this.base+'data/'+n+'.bin');if(!r.ok)throw n;this.L[n]=unpack(await r.arrayBuffer(),n.startsWith('s_')?20000:2000)}))}
people(P){this.P=P.map((p,i)=>({i,name:p[0],town:p[1],v:vec(p[3],p[2]),cat:p[7],n:p[10]}));this.a=new Float32Array(P.length);this.W=new Map()}
frame(){const c=vec(this.lon,this.lat),lo=this.lon*D2R,e=[-Math.sin(lo),Math.cos(lo),0],n=[c[1]*e[2]-c[2]*e[1],c[2]*e[0]-c[0]*e[2],c[0]*e[1]-c[1]*e[0]];this.C=c;this.E=e;this.N=n;this.w=this.cv.width;this.h=this.cv.height;this.X=this.cx*this.w;this.Y=this.cy*this.h}
px(lo,la){const v=vec(lo,la);return this.pv(v)}
pv(v){const{C,E,N,R}=this;return[this.X+R*(v[0]*E[0]+v[1]*E[1]),this.Y-R*(v[0]*N[0]+v[1]*N[1]+v[2]*N[2]),v[0]*C[0]+v[1]*C[1]+v[2]*C[2]]}
/* lines of one layer, culled to the picture, points closer than a pixel are skipped */
path(L,fill){const g=this.g,{C,E,N,R,X,Y,w,h}=this,view=this.view,tol=(this.fast?2.2:1.1)*this.k;g.beginPath();
for(const l of L){const d=l.c[0]*C[0]+l.c[1]*C[1]+l.c[2]*C[2];if(d<Math.cos(Math.min(Math.PI,view+l.r)))continue;if(l.r*R<(fill?1.2:.8)*this.k)continue;const P=l.P;let lx=1e9,ly=1e9,on=false,bk=false,pa=0,last=P.length-3;
for(let j=0;j<=last;j+=3){const a=P[j],b=P[j+1],c=P[j+2],z=a*C[0]+b*C[1]+c*C[2];let x=a*E[0]+b*E[1],y=a*N[0]+b*N[1]+c*N[2];if(z<0){if(!fill){on=false;continue}const t=Math.atan2(y,x);if(bk){let d=t-pa;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;const q=Math.ceil(Math.abs(d)/.05);for(let i=1;i<q;i++)g.lineTo(X+R*Math.cos(pa+d*i/q),Y-R*Math.sin(pa+d*i/q))}x=Math.cos(t);y=Math.sin(t);pa=t;bk=true}else bk=false;x=X+R*x;y=Y-R*y;if(on&&j<last&&!bk&&Math.abs(x-lx)+Math.abs(y-ly)<tol)continue;if(on)g.lineTo(x,y);else{g.moveTo(x,y);on=true}lx=x;ly=y}if(fill)g.closePath()}}
/* is the point behind the globe on land? then the outline drawn along the rim has to be turned inside out */
back(){const x0=((this.lon+180+540)%360)-180,y0=-this.lat;let c=false;const C=this.C;for(const l of this.L[this.landN]||[]){if(l.c[0]*C[0]+l.c[1]*C[1]+l.c[2]*C[2]<Math.cos(Math.min(Math.PI,this.view+l.r))||l.r*this.R<1.2*this.k)continue;const P=l.P;let px=0,py=0;for(let j=0;j<P.length;j+=3){const x=Math.atan2(P[j+1],P[j])/D2R,y=Math.asin(cl(P[j+2],-1,1))/D2R;if(j){let a=px-x0,b=x-x0;a=((a+540)%360+360)%360-180;b=((b+540)%360+360)%360-180;if(Math.abs(a-b)<180&&(a>0)!==(b>0)&&py+(y-py)*a/(a-b)>y0)c=!c}px=x;py=y}}return c}
fillL(n,col,a=1){const L=this.L[n];if(!L||a<=.01)return;const g=this.g;this.path(L,true);if(this.flip&&n.startsWith('land')){g.moveTo(this.X+this.R,this.Y);g.arc(this.X,this.Y,this.R,0,7)}g.globalAlpha=a;g.fillStyle=col;g.fill('evenodd');g.globalAlpha=1}
strokeL(n,col,wd,a=1){const L=this.L[n];if(!L||a<=.01)return;const g=this.g;this.path(L,false);g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=wd*this.k;g.lineJoin='round';g.lineCap='round';g.stroke();g.globalAlpha=1}
sky(){const g=this.g,{w,h,X,Y,R,k}=this;const b=g.createLinearGradient(0,0,0,h);b.addColorStop(0,'#3a0c58');b.addColorStop(.5,'#4d1268');b.addColorStop(1,'#3b1160');g.fillStyle=b;g.fillRect(0,0,w,h);
const q=g.createRadialGradient(X,Y,R*.96,X,Y,R*1.55);q.addColorStop(0,'#ff7ad0');q.addColorStop(.09,'#e268c8');q.addColorStop(.28,'#a43f9f');q.addColorStop(.6,'rgba(110,34,120,.55)');q.addColorStop(1,'rgba(80,20,100,0)');g.fillStyle=q;g.fillRect(0,0,w,h);
if(!this.stars){let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;this.stars=Array.from({length:260},()=>{const z=r()*2-1,a=r()*6.283,q=Math.sqrt(1-z*z);return[q*Math.cos(a),q*Math.sin(a),z,.5+r()*1.3,.35+r()*.65]})}
const f=Math.max(w,h)*.95;for(const s of this.stars){const z=-(s[0]*this.C[0]+s[1]*this.C[1]+s[2]*this.C[2]);if(z<.25)continue;const x=w/2+f*(s[0]*this.E[0]+s[1]*this.E[1])/z*.7,y=h/2-f*(s[0]*this.N[0]+s[1]*this.N[1]+s[2]*this.N[2])/z*.7;if(x<0||y<0||x>w||y>h)continue;g.globalAlpha=s[4]*.8;g.fillStyle='#fff';g.beginPath();g.arc(x,y,s[3]*k*1.25,0,7);g.fill()}g.globalAlpha=1}
settle(dt){this.dry=true;this.frame();this.labels(dt,this.R/this.k/6371);this.dry=false}
draw(dt=1/60){this.frame();const g=this.g,{w,h,X,Y,R,k}=this,s=R/k/6371,far=Math.max(Math.hypot(X,Y),Math.hypot(w-X,Y),Math.hypot(X,h-Y),Math.hypot(w-X,h-Y)),globe=far>R*.985;
if(globe)this.sky();const oc='#0d0672';if(globe){const q=g.createRadialGradient(X-R*.12,Y-R*.05,R*.1,X,Y,R);q.addColorStop(0,'#0c0560');q.addColorStop(.72,'#130a80');q.addColorStop(.93,'#35189c');q.addColorStop(1,'#8a3cb4');g.fillStyle=q;g.beginPath();g.arc(X,Y,R,0,7);g.fill()}else{g.fillStyle=oc;g.fillRect(0,0,w,h)}
const fine=s>.2&&this.L.land;this.landN=fine?'land':'land0';this.view=far>=R?Math.PI/2:Math.asin(far/R);this.flip=this.view>.9?this.back():false;const st=1-(this.streetA?this.streetA(s):0),z=globe?ss(.05,.25,s):1;
this.fillL(fine?'land':'land0','#2c23c6');
if(s>.4)this.fillL('urban','#4a48e6',ss(.4,1.4,s)*.62*st);
if(s>.16)this.fillL('lake','#0d0672',ss(.16,.4,s));
if(this.under)this.under(s);if(s>.22)this.strokeL('river','#120a86',mix(.8,3.2,ss(.3,6,s)),ss(.22,.7,s)*st);
if(s>.3)this.strokeL('road2','#6d1fe0',mix(.7,1.9,ss(.8,8,s)),ss(.8,2.2,s)*.85*st);
if(s>.2)this.strokeL('road1','#8326ef',mix(.8,3,ss(.4,8,s)),ss(.3,1,s)*.9*st);
if(s>.25)this.strokeL('state','#b9a8ff',.9,ss(.25,.7,s)*.42*st);
this.strokeL(fine?'border':'border0',s>.4?'#d79bea':'#a99bff',mix(.9,1.9,ss(.1,1.4,s)),.8*mix(.35,1,st));
if(globe){const q=g.createRadialGradient(X,Y,R*.78,X,Y,R*1.002);q.addColorStop(0,'rgba(190,80,200,0)');q.addColorStop(.8,'rgba(190,80,200,.18)');q.addColorStop(1,'rgba(255,130,220,.55)');g.fillStyle=q;g.beginPath();g.arc(X,Y,R,0,7);g.fill()}
if(this.over)this.over(s);if(this.onmap)this.onmap(g,s);this.labels(dt,s)}
wrap(name){let r=this.W.get(name);if(r)return r;let t=[name];if(name.length>17){const m=name.length/2;let b=-1;for(let i=0;i<name.length;i++)if(name[i]==' '&&(b<0||Math.abs(i-m)<Math.abs(b-m)))b=i;if(b>0)t=[name.slice(0,b),name.slice(b+1)]}const g=this.g;g.font='700 100px '+this.font;r={t,w:Math.max(...t.map(x=>g.measureText(x).width))/100};this.W.set(name,r);return r}
labels(dt,s){const g=this.g,{w,h,k,P,a}=this;if(!P.length)return;const S=this.labelScale*k,B=this.block.map(b=>b.slice()),cs=26*S,grid=new Map(),hit=r=>{for(let i=Math.floor(r[0]/90);i<=Math.floor(r[2]/90);i++)for(let j=Math.floor(r[1]/90);j<=Math.floor(r[3]/90);j++){const q=grid.get(i*4099+j);if(q)for(const b of q)if(r[0]<b[2]&&r[2]>b[0]&&r[1]<b[3]&&r[3]>b[1])return true}return false},put=r=>{for(let i=Math.floor(r[0]/90);i<=Math.floor(r[2]/90);i++)for(let j=Math.floor(r[1]/90);j<=Math.floor(r[3]/90);j++){const q=i*4099+j;grid.has(q)?grid.get(q).push(r):grid.set(q,[r])}};B.forEach(put);
const step=dt/.28,max=this.fast?90:260;let shown=0;const out=[];this.vis=out;
const one=(p,force)=>{const q=this.pv(p.v),i=p.i;let on=false,r=null;if(q[2]>this.minZ&&q[0]>-80*k&&q[0]<w+80*k&&q[1]>-30*k&&q[1]<h+30*k){const zf=ss(.08,3,s),f=cl((Math.log(p.n)-Math.log(14))/(Math.log(275)-Math.log(14)));let z=(mix(8.4,14.5,Math.pow(f,1.25))+zf*mix(2.6,4.2,f))*S;if(force)z*=this.selScale||1.3;const m=this.wrap(p.name),lw=m.w*z,lh=z*1.14*m.t.length,pad=(force?5:4)*k;r=[q[0]-lw/2-pad,q[1]-lh/2-pad*.5-(force?z*1.5:0),q[0]+lw/2+pad,q[1]+lh/2+pad*.5];const cok=force||this.cat<0||p.cat==this.cat;if(cok&&(force||shown<max)&&(force||!hit(r))){on=true;put(r);shown++}
if(on||a[i]>0){a[i]=cl(a[i]+(on?step:-step*1.4));if(a[i]>0)out.push([p,q,z,f,m,force,r])}else a[i]=0}else a[i]=0};
if(this.sel>=0)one(P[this.sel],true);for(const p of P){if(p.i===this.sel)continue;if(shown>=max&&a[p.i]<=0)continue;one(p,false)}
if(this.dry)return;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';for(let j=out.length-1;j>=0;j--){const[p,q,z,f,m,force]=out[j];const edge=cl((q[2]-this.minZ)/.18),al=a[p.i]*edge*(force?1:mix(.62,1,ss(0,.45,f)));g.globalAlpha=al;g.font=(force?800:f>.55?800:f>.3?700:500)+' '+z+'px '+this.font;const n=m.t.length;for(let t=0;t<n;t++){const y=q[1]+(t-(n-1)/2)*z*1.12;g.lineWidth=z*.2;g.strokeStyle='rgba(16,8,110,.62)';g.strokeText(m.t[t],q[0],y);g.fillStyle=force?'#ffe08a':'#fff';g.fillText(m.t[t],q[0],y)}
if(force){this.starAt(q[0],q[1]-z*(n*.56+.95),z*.72*(1+.12*Math.sin(this.pulse*5)),al)}}g.globalAlpha=1}
starAt(x,y,r,al=1){const g=this.g;g.globalAlpha=al;g.beginPath();for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;g.lineTo(x+q*Math.cos(t),y+q*Math.sin(t))}g.closePath();g.fillStyle='#ffd34d';g.fill()}
hit(x,y){for(const o of this.vis||[]){const r=o[6];if(r&&x>=r[0]-6&&x<=r[2]+6&&y>=r[1]-8&&y<=r[3]+8)return o[0].i}return-1}
unproject(x,y){this.frame();const a=(x-this.X)/this.R,b=-(y-this.Y)/this.R,q=a*a+b*b;if(q>1)return null;const c=Math.sqrt(1-q),v=[0,1,2].map(i=>a*this.E[i]+b*this.N[i]+c*this.C[i]);return[Math.atan2(v[1],v[0])/D2R,Math.asin(cl(v[2],-1,1))/D2R]}
}
window.StarMap=StarMap;window.StarMap.vec=vec})();
