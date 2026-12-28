(()=>{'use strict';
// One snake, drawn in code: a smooth body with a scale texture, bent along any curve. d = distance from the snout.
const TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const LEN=7.6;
const kf=(x,K)=>{if(x<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(x<=K[i][0]){const a=K[i-1],b=K[i],k=(x-a[0])/(b[0]-a[0]),q=K[i-2]||a,r=K[i+1]||b,m0=(b[1]-q[1])/(b[0]-q[0]||1)*(b[0]-a[0]),m1=(r[1]-a[1])/(r[0]-a[0]||1)*(b[0]-a[0]),k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*a[1]+(k3-2*k2+k)*m0+(-2*k3+3*k2)*b[1]+(k3-k2)*m1}return K.at(-1)[1]};
const WID=[[0,.0],[.02,.078],[.07,.122],[.16,.150],[.24,.188],[.34,.252],[.52,.318],[.68,.326],[.84,.262],[1.02,.175],[1.3,.165],[2.4,.2],[4,.2],[5.4,.155],[6.6,.085],[7.3,.03],[LEN,.004]],
 TOP=[[0,.0],[.02,.045],[.07,.080],[.16,.100],[.24,.128],[.34,.168],[.55,.186],[.75,.168],[1.02,.15],[1.3,.155],[2.4,.19],[4,.19],[5.4,.15],[6.6,.083],[7.3,.03],[LEN,.004]],
 BOT=[[0,.0],[.02,.04],[.07,.062],[.18,.082],[.34,.10],[.55,.125],[.75,.13],[1.02,.125],[1.3,.14],[2.4,.17],[4,.17],[5.4,.14],[6.6,.08],[7.3,.03],[LEN,.004]];
// the jewel: slim drop shaped head, no neck
const WID2=[[0,.0],[.02,.045],[.08,.088],[.20,.140],[.38,.196],[.58,.226],[.85,.222],[1.15,.202],[1.5,.196],[2.4,.2],[4,.2],[5.4,.155],[6.6,.085],[7.3,.03],[LEN,.004]],
 TOP2=[[0,.0],[.02,.036],[.08,.066],[.20,.104],[.38,.146],[.58,.172],[.85,.178],[1.15,.172],[1.5,.172],[2.4,.18],[4,.18],[5.4,.142],[6.6,.08],[7.3,.03],[LEN,.004]],
 BOT2=[[0,.0],[.02,.034],[.08,.056],[.20,.080],[.38,.104],[.58,.122],[.85,.138],[1.15,.15],[1.5,.155],[2.4,.165],[4,.165],[5.4,.135],[6.6,.08],[7.3,.03],[LEN,.004]];
const shape2=(d,a)=>{const w=kf(d,WID2),up=Math.cos(a)>=0,h=up?kf(d,TOP2):kf(d,BOT2),c=Math.cos(a),s=Math.sin(a);let x=s*w,y=c*h;const aa=Math.abs(a),br=Math.exp(-Math.pow((d-.36)/.15,2)-Math.pow((aa-.80)/.22,2))*.012,so=Math.exp(-Math.pow((d-.31)/.10,2)-Math.pow((aa-1.22)/.26,2))*.030;x+=Math.sign(a)*(br-so);y+=br*.5-so*.2;return[x,y]};
// point on the straight body: a = 0 is the back, grows to the right side
const shape=(d,a)=>{const w=kf(d,WID),up=Math.cos(a)>=0,h=up?kf(d,TOP):kf(d,BOT),hd=1-ss(.7,1.15,d),e=lerp(1,.82,hd),c=Math.cos(a),s=Math.sin(a);let x=Math.sign(s)*Math.pow(Math.abs(s),e)*w,y=Math.sign(c)*Math.pow(Math.abs(c),lerp(1,up?.9:.75,hd))*h;
 const aa=Math.abs(a);const br=Math.exp(-Math.pow((d-.33)/.12,2)-Math.pow((aa-.84)/.19,2))*.074;x+=Math.sign(a)*br*1.0;y+=br*.60; // brow
 const so=Math.exp(-Math.pow((d-.262)/.060,2)-Math.pow((aa-1.17)/.24,2))*.040;x-=Math.sign(a)*so;y-=so*.35; // eye socket
 const pit=Math.exp(-Math.pow((d-.055)/.016,2)-Math.pow((aa-1.0)/.16,2))*.014;x-=Math.sign(a)*pit; // nostril
 const mid=Math.exp(-Math.pow((d-.5)/.22,2)-Math.pow(aa/.22,2))*.016;y-=mid;return[x,y]};

// ---- skin: the pictures hold only heights, the graphics card turns them into surface directions once at the start
// result per skin: red and green = direction, blue = height, alpha = a random number per scale
const SKIN_PASS={vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D tH,tI,tW;uniform vec2 px;uniform float gold;
 float h(vec2 o){return texture2D(tH,v+o*px).r*1.6-.25;}
 void main(){float d=v.x*${LEN.toFixed(2)},f=v.x*511.,w=mix(texelFetch(tW,ivec2(int(f),0),0).r,texelFetch(tW,ivec2(min(511,int(f)+1),0),0).r,fract(f))+.02;
  float amp=gold>.5?.042*min(1.,w/.18):mix(.0105,.021,smoothstep(.7,1.2,d))*min(1.,w/.17);
  // slope of the height, softened over a few dots so that the 256 steps of the picture do not show
  float hx=0.,hy=0.,sum=0.;for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++){vec2 o=vec2(float(x),float(y));float g=exp(-dot(o,o)/(gold>.5?4.2:1.7)),e=h(o);hx+=o.x*g*e;hy+=o.y*g*e;sum+=o.x*o.x*g;}hx=2.*hx/sum;hy=2.*hy/sum;
  vec3 n=normalize(vec3(-hx*amp/(2.*${LEN.toFixed(2)}*px.x),-hy*amp/(2.*6.2832*w*px.y),1.));
  gl_FragColor=vec4(n.xy*.5+.5,clamp(h(vec2(0.))*(gold>.5?1.7:1.25),0.,1.),texture2D(tI,v).r);}`};
const makeSkins=(ren,imgs,W,H)=>{
 const tex=img=>{const t=img.isTexture?img:new T.Texture(img);t.flipY=false;t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t};
 const sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),id=tex(imgs[2]);
 const out=[WID,WID2].map((K,q)=>{const prof=new Float32Array(512).map((_,i)=>kf(i/511*LEN,K)),tW=new T.DataTexture(prof,512,1,T.RedFormat,T.FloatType);tW.needsUpdate=true;const tH=tex(imgs[q]);
  const rt=new T.WebGLRenderTarget(W,H,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});rt.texture.wrapT=T.RepeatWrapping;rt.texture.anisotropy=8;
  const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({...SKIN_PASS,uniforms:{tH:{value:tH},tI:{value:id},tW:{value:tW},px:{value:new T.Vector2(1/W,1/H)},gold:{value:q}},blending:T.NoBlending,depthTest:false,toneMapped:false}));
  sc.add(m);ren.setRenderTarget(rt);ren.render(sc,cam);ren.setRenderTarget(null);sc.remove(m);m.geometry.dispose();m.material.dispose();tH.dispose();tW.dispose();return rt.texture});
 id.dispose();return out};
const Snake=(skin,skin2,NS=480,NA=80)=>{const g=new T.Object3D(),n=(NS+1)*(NA+1),pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),L=new Float32Array(n*2),L2=new Float32Array(n*2),D=[];
 for(let i=0;i<=NS;i++){const k=i/NS;D.push(k<.32?k/.32*1.15:1.15+(k-.32)/.68*(LEN-1.15))}
 for(let i=0;i<=NS;i++)for(let j=0;j<=NA;j++){const o=i*(NA+1)+j,a=(j/NA-.5)*TAU,[x,y]=shape(D[i],Math.max(-Math.PI+1e-4,Math.min(Math.PI-1e-4,a)));L[o*2]=x;L[o*2+1]=y;{const[p,q]=shape2(D[i],a);L2[o*2]=p;L2[o*2+1]=q}uv[o*2]=D[i]/LEN;uv[o*2+1]=j/NA}
 const idx=[];for(let i=0;i<NS;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setAttribute('uv',new T.BufferAttribute(uv,2));G.setIndex(idx);
 const U={gold:{value:0},gsoft:{value:.6},gn2:{value:skin2},cut:{value:-1},paper:{value:0},fade:{value:1},metalC:{value:new T.Color('#f3bf6c')}};
 const M=new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.4,metalness:0,normalMap:skin,normalScale:new T.Vector2(1,1),clearcoat:.0});
 M.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float gold,gsoft,cut,paper,fade;uniform sampler2D gn2;uniform vec3 metalC;float gGold,gRim;vec4 gT,gS;vec3 gN;')
  .replace('#include <color_fragment>',`vec4 q1=texture2D(normalMap,vNormalMapUv),q2=texture2D(gn2,vNormalMapUv);gT=vec4(q1.b,1.,q1.a,1.);gS=vec4(q2.b,1.,q2.a,1.);float dd=vNormalMapUv.x*${LEN.toFixed(2)};gGold=1.-smoothstep(0.,gsoft,(1.-gold)*(${LEN.toFixed(2)}+gsoft)-(${LEN.toFixed(2)}-dd)-(gT.b-.5)*.35*(1.-step(.999,gold)));gGold*=smoothstep(0.,.02,gold);
   vec3 blk=mix(vec3(.0025),vec3(.017,.016,.018)*(.7+.6*gT.b),gT.r);vec3 gld=metalC*mix(vec3(.22,.12,.06),vec3(1.),smoothstep(.05,.62,gS.r))*(.93+.10*gS.b);diffuseColor.rgb=mix(blk,gld,gGold);vec2 nn=mix(q1.rg,q2.rg,gGold)*2.-1.;gN=vec3(nn,sqrt(max(.05,1.-dot(nn,nn))))*.5+.5;
   // the old skin: opens scale by scale from the snout, dries to paper, fades
   float left=dd-cut-(gT.b-.5)*.45;if(left<0.)discard;gRim=(1.-smoothstep(0.,.16,left))*step(0.,cut);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.62,.55,.40),vec3(.20,.17,.11),gT.r),paper);diffuseColor.a*=mix(1.,mix(.62,.20,gT.r),paper)*fade;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.8,.25+.08*gT.b,gT.r),mix(.40,.17,smoothstep(0.,.5,gS.r)),gGold);').replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv ).xyz','gN')).replace('#include <opaque_fragment>','outgoingLight*=mix(mix(.05,1.,smoothstep(.45,1.,gT.r)),1.,max(gGold,paper));outgoingLight+=vec3(1.,.72,.30)*gRim*(1.-paper*.7)*.9;\n#include <opaque_fragment>').replace('#include <metalnessmap_fragment>','float metalnessFactor=gGold;')};
 const m=new T.Mesh(G,M);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;g.add(m);
 // eyes: slit pupil, cut stone look
 const eyeU={c1:{value:new T.Color('#cfd6df')},c2:{value:new T.Color('#4a5568')},slit:{value:1},gem:{value:0}};
 const EM=new T.MeshPhysicalMaterial({roughness:.05,metalness:0,clearcoat:1,clearcoatRoughness:.02,color:'#fff'});EM.onBeforeCompile=s=>{Object.assign(s.uniforms,eyeU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform float gem;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=normalize(position);transformed.y*=mix(1.,.30+.98*pow(max(0.,1.-abs(position.x)),.42),gem);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform vec3 c1,c2;uniform float slit,gem;')
  .replace('#include <color_fragment>',`float r=length(vO.xy),an=atan(vO.y,vO.x);float fib=.5+.5*sin(an*38.+sin(an*9.)*3.+r*9.);vec3 iris=mix(c1,c2,smoothstep(.12,.85,r))*(.55+.75*fib*(1.-r));float fa=floor(an/.7854+.5)*.7854;float fc=cos(an-fa)*r;float fq=fc<.34?.95:(fract(an/.7854)<.5?.30:.62)+.35*sin(fa*3.+1.);float f2=floor((an+.39)/.3927)*.3927,tw=.5+.5*sin(f2*7.3+floor(r*3.2)*2.1+vViewPosition.x*2.);vec3 st=mix(c2*.42,c1*.46,smoothstep(.1,.9,tw))*(.40+.70*smoothstep(1.,.15,r))*(.75+.5*smoothstep(-.6,.7,vO.y-vO.x*.4));st+=c1*.30*smoothstep(.030,.0,abs(fc-.40));st+=vec3(.35,.5,.42)*smoothstep(.22,.0,length(vO.xy-vec2(-.28,.34)));iris=mix(iris,st,gem);float sl=smoothstep(.055,.10,abs(vO.x)+.20*pow(abs(vO.y),2.2));iris*=mix(1.,sl,slit);iris*=1.-smoothstep(.86,1.,r)*.85;iris*=mix(1.-.93*smoothstep(.26,.44,vO.y),1.,gem);diffuseColor.rgb=iris;if(gem<.5&&vO.z<.42)discard;`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*mix(.55,.25,gem);')};
 const eg=new T.SphereGeometry(1,40,28),E=[-1,1].map(s=>{const e=new T.Mesh(eg,EM);e.castShadow=false;g.add(e);return e});
 const RM=new T.MeshPhysicalMaterial({color:'#d9a050',metalness:1,roughness:.2}),RG=(()=>{const G=new T.TorusGeometry(1.05,.11,14,72),p=G.attributes.position;for(let i=0;i<p.count;i++){const q=Math.min(1,Math.abs(p.getX(i))/1.05);p.setY(i,p.getY(i)*(.30+.98*Math.pow(Math.max(0,1-q),.42))*1.02+Math.sign(p.getY(i))*.05)}G.computeVertexNormals();return G})(),RI=[-1,1].map(s=>{const e=new T.Mesh(RG,RM);e.visible=false;g.add(e);return e});
 const A=new T.Vector3(),B=new T.Vector3(),TT=[],NN=[],BB=[],PP=[];
 // C = array of control points from the snout to the tail, up = direction of the back at the snout; roll(d) turns the back
 g.bend=(C,up,roll=()=>0,thick=1,gk=U.gold.value)=>{gk=cl(gk);const cv=new T.CatmullRomCurve3(C,false,'centripetal'),SN=420;const fine=cv.getSpacedPoints(SN);const tot=cv.getLength();g.scaleLen=tot/LEN;
  for(let i=0;i<=SN;i++){PP[i]=fine[i];TT[i]=(TT[i]||new T.Vector3()).copy(fine[Math.min(SN,i+1)]).sub(fine[Math.max(0,i-1)]).normalize()}
  let u=up.clone();for(let i=0;i<=SN;i++){u.addScaledVector(TT[i],-u.dot(TT[i])).normalize();NN[i]=(NN[i]||new T.Vector3()).copy(u);BB[i]=(BB[i]||new T.Vector3()).crossVectors(u,TT[i])}
  const at=(d)=>{const f=cl(d/LEN)*SN,i=Math.min(SN-1,Math.floor(f)),k=f-i;return[i,k]};
  for(let i=0;i<=NS;i++){const[ii,k]=at(D[i]),ro=roll(D[i]),cr=Math.cos(ro),sr=Math.sin(ro),p0=PP[ii],p1=PP[ii+1],n0=NN[ii],n1=NN[ii+1],b0=BB[ii],b1=BB[ii+1],px=lerp(p0.x,p1.x,k),py=lerp(p0.y,p1.y,k),pz=lerp(p0.z,p1.z,k),nx=lerp(n0.x,n1.x,k),ny=lerp(n0.y,n1.y,k),nz=lerp(n0.z,n1.z,k),bx=lerp(b0.x,b1.x,k),by=lerp(b0.y,b1.y,k),bz=lerp(b0.z,b1.z,k);
   for(let j=0;j<=NA;j++){const o=i*(NA+1)+j,x0=lerp(L[o*2],L2[o*2],gk)*thick,y0=lerp(L[o*2+1],L2[o*2+1],gk)*thick,x=x0*cr+y0*sr,y=-x0*sr+y0*cr,q=o*3;pos[q]=px+bx*x+nx*y;pos[q+1]=py+by*x+ny*y;pos[q+2]=pz+bz*x+nz*y}}
  // normals from the bent surface
  for(let i=0;i<=NS;i++)for(let j=0;j<=NA;j++){const o=(i*(NA+1)+j)*3,i1=Math.min(NS,i+1)*(NA+1),i0=Math.max(0,i-1)*(NA+1),j1=j==NA?1:j+1,j0=j==0?NA-1:j-1,a=(i1+j)*3,b=(i0+j)*3,c=(i*(NA+1)+j1)*3,e=(i*(NA+1)+j0)*3,ux=pos[a]-pos[b],uy=pos[a+1]-pos[b+1],uz=pos[a+2]-pos[b+2],vx=pos[c]-pos[e],vy=pos[c+1]-pos[e+1],vz=pos[c+2]-pos[e+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=1/(Math.hypot(x,y,z)||1);nor[o]=x*l*g.sg;nor[o+1]=y*l*g.sg;nor[o+2]=z*l*g.sg}
  G.attributes.position.needsUpdate=G.attributes.normal.needsUpdate=true;
  E.forEach((e,s)=>{const sg=s?1:-1,d=lerp(.272,.325,gk),[ii,k]=at(d),q1=shape(d,sg*1.17),q2=shape2(d,sg*1.18),x0=lerp(q1[0]+sg*.004,q2[0]+sg*.012,gk)*thick,y0=lerp(q1[1]-.004,q2[1]+.004,gk)*thick,ro=roll(d),cr=Math.cos(ro),sr=Math.sin(ro),x=x0*cr+y0*sr,y=-x0*sr+y0*cr,t=TT[ii],nn=NN[ii].clone().multiplyScalar(cr).addScaledVector(BB[ii],sr),bb=BB[ii].clone().multiplyScalar(cr).addScaledVector(NN[ii],-sr);
   e.position.copy(PP[ii]).lerp(PP[ii+1],k).addScaledVector(BB[ii],x).addScaledVector(NN[ii],y);A.copy(bb).multiplyScalar(sg*lerp(.80,.86,gk)).addScaledVector(t,lerp(-.62,-.26,gk)).addScaledVector(nn,lerp(.26,.50,gk)).normalize();e.up.copy(nn).addScaledVector(t,lerp(.80,.12,gk));e.lookAt(g.localToWorld(B.copy(e.position).add(A)));const qk=1-.42*Math.sin(Math.PI*Math.min(1,Math.pow(gk,.6)));e.scale.set(lerp(.092,.134,gk)*thick*qk,lerp(.056,.064,gk)*thick*lerp(1,qk,.5),lerp(.034,.030,gk)*thick);const r=RI[s];r.visible=gk>.6;r.position.copy(e.position).addScaledVector(A,.004*thick);r.quaternion.copy(e.quaternion);r.scale.copy(e.scale)})};
 g.sg=1;g.M=M;g.rim=RM;g.U=U;g.eye=eyeU;return g};

window.MOLT={Snake,makeSkins,cl,lerp,ss,LEN};})();
