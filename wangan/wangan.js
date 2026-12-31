import * as T from './three.min.js';
const G=window.G={};
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,$=q=>document.querySelector(q);
const sol=(r,g,b)=>{const t=new T.DataTexture(new Uint8Array([r,g,b,255]),1,1);t.needsUpdate=true;return t},whiteT=sol(255,255,255),paintT=sol(255,205,0);
let ldN=0,ldD=0;const TL=new T.TextureLoader(),again=async(f,n=4)=>{ldN++;for(let i=0;;i++)try{const v=await f();ldD++;const e=$('#lb');if(e)e.style.width=Math.max(5,ldD/Math.max(ldN,24)*96)+'%';return v}catch(e){if(i>=n)throw e;await new Promise(r=>setTimeout(r,250*2**i))}};
const tex=(f,o={})=>again(()=>new Promise((r,j)=>TL.load(f,t=>{t.flipY=false;t.anisotropy=4;Object.assign(t,o);r(t)},undefined,()=>j(new Error(f)))));

const RP={wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter};
const J=f=>again(()=>fetch(f).then(r=>{if(!r.ok)throw new Error(f);return r}));
let tb,D,carInfo,cb,mapT,roadT,signT,adT,enT,skA;const carTex=[];
try{[tb,D,carInfo,cb,mapT,roadT,signT,adT,enT,skA]=await Promise.all([J('tatemono.bin').then(r=>r.arrayBuffer()),J('data.json').then(r=>r.json()),J('car.json').then(r=>r.json()),J('car.bin').then(r=>r.arrayBuffer()),tex('chizu.jpg',{generateMipmaps:true}),tex('michi.jpg',{...RP,anisotropy:8}),tex('sign.jpg'),Promise.all([0,1,2].map(i=>tex(`kanban${i}.jpg`))),tex('riku.png',{generateMipmaps:true}),Promise.all(['hiru','sora'].map(n=>tex(n+'.jpg',{flipY:true,generateMipmaps:false,minFilter:T.LinearFilter})))]);
await Promise.all(carInfo.map(async(q,i)=>{carTex[i]=await Promise.all([tex(`car-${q.id}-c.jpg`),tex(`car-${q.id}-m.png`)])}))}catch(e){const l=document.querySelector('#load');l.hidden=false;document.querySelector('#lt').textContent='読み込めなかった。通信を確かめて、画面を押してね';l.onclick=()=>location.reload();throw e}

/* ---------- 車 ---------- */
const CD=[
 {id:'kusa',name:'草色のミニバン',ex:'重心は高いのに、なぜか軽い。立ち上がりが鋭い',paint:'#7ea33c',top:73.4,acc:1.2,grip:1.0,drift:.92,m:1.36,rwd:0,soft:1.25,w:[4,4,4,3]},
 {id:'yon',name:'丸い4灯のクーペ',ex:'四輪でふんばる。安定して速い、迷ったらこれ',paint:'#1c4fa8',top:75.4,acc:1.03,grip:1.06,drift:.88,m:1.54,rwd:.35,soft:.9,w:[5,3,5,2]},
 {id:'maru',name:'丸い軽量クーペ',ex:'横に流すのが得意。ドリフトの伸びがいちばん大きい',paint:'#e0a80f',top:74,acc:1.0,grip:.95,drift:1.2,m:1.26,rwd:1,soft:.95,w:[4,3,3,5]},
 {id:'shiro',name:'白黒のハッチバック',ex:'非力だけど、いちばん軽くてよく曲がる',paint:'#e9e9e4',top:72.2,acc:.98,grip:1.04,drift:1.1,m:1.0,rwd:.8,soft:1.15,w:[3,2,5,4]},
 {id:'patrol',name:'白黒のパトカー',ex:'低くて幅広いスポーツタイプ。最高速がいちばん高い',paint:'#ecece8',top:76,acc:1.0,grip:1.05,drift:.95,m:1.40,rwd:.6,soft:.8,w:[5,3,4,3]},
 {id:'zed',name:'鼻の長い旧車',ex:'紺色の古いスポーツカー。伸びはあるけど、尻が軽い',paint:'#142a78',top:75.8,acc:1.05,grip:.98,drift:1.15,m:1.1,rwd:1,soft:1.1,w:[5,4,3,4]},
 {id:'sup',name:'赤いスーパーカー',ex:'イタリア風で平たい。エンジンは座席の後ろ。高い声で一気に伸びる',paint:'#b80c14',top:75.9,acc:1.11,grip:1.05,drift:.88,m:1.45,rwd:.8,soft:.7,w:[5,5,4,2]},
 {id:'rr',name:'ドイツの丸目スポーツ',ex:'エンジンがいちばん後ろ。曲がりがいちばん得意',paint:'#b4bac1',top:75.2,acc:1.06,grip:1.07,drift:.95,m:1.42,rwd:.9,soft:.8,w:[4,4,5,3]},
 {id:'mus',name:'アメリカンマッスル',ex:'太い音で、まっすぐが速い。カーブは大味で、よく流れる',paint:'#d8560e',top:75.8,acc:1.13,grip:.96,drift:1.18,m:1.7,rwd:1,soft:1.15,w:[5,5,2,5]}];
const glowT=(()=>{const n=64,d=new Uint8Array(n*n*4).fill(255);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.min(1,Math.hypot(x-31.5,y-31.5)/31.5);d[(y*n+x)*4+3]=255*Math.pow(1-r,2.4)}const t=new T.DataTexture(d,n,n);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;return t})();
const shT=(()=>{const n=64,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=Math.max(0,Math.abs(x-31.5)/31.5-.55)/.45,b=Math.max(0,Math.abs(y-31.5)/31.5-.62)/.38;d[(y*n+x)*4+3]=235*Math.pow(Math.max(0,1-Math.hypot(a,b)),1.5)}const t=new T.DataTexture(d,n,n);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t})();
const envG=`uniform vec3 uHz,uMd,uTp,uSn,uSd,uAm,uLampC;uniform float uSp;uniform float uTun,uNi;
vec3 envc(vec3 r){float h=r.y;vec3 c=mix(uHz,uMd,smoothstep(0.,.28,h));c=mix(c,uTp,smoothstep(.2,.85,h));float s=max(dot(normalize(vec3(r.x,0.,r.z)),uSd),0.);c+=uSn*pow(s,6.)*exp(-max(h,0.)*7.)*.9;c=mix(c,vec3(.035,.04,.055),smoothstep(.03,-.06,h));return mix(c,vec3(.10,.075,.05)*(1.+h),uTun);}`;
const carMats={},carGeo={};
function mkGeo(b,o){const n=o.n,p=new Float32Array(n*6),nr=new Float32Array(n*6),u=new Float32Array(n*4),dv=new DataView(b,o.off,n*16),e=true;
 for(let i=0;i<n;i++){const k=i*16,x=dv.getInt16(k,e)/1e4,y=dv.getInt16(k+2,e)/1e4,z=dv.getInt16(k+4,e)/1e4,a=dv.getInt8(k+8)/127,c=dv.getInt8(k+9)/127,d=dv.getInt8(k+10)/127,U1=dv.getUint16(k+12,e)/65535,V1=dv.getUint16(k+14,e)/65535;
  p.set([x,y,z],i*3);nr.set([a,c,d],i*3);u.set([U1,V1],i*2);const t=i%3,j=n+i-t+(t?3-t:0),mu=V1>.588?(z<0?.5-U1:1.5-U1):U1;p.set([-x,y,z],j*3);nr.set([-a,c,d],j*3);u.set([mu,V1],j*2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nr,3));g.setAttribute('uv',new T.BufferAttribute(u,2));return g}
const bodyV=`varying vec3 vL,vN,vW;varying vec2 vU;void main(){vL=position;vU=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const bodyF=`uniform sampler2D tC,tM;uniform vec3 uP,uF,uR;uniform float uS,uBr,uWz0,uWz1,uWR,uFlash;varying vec3 vL,vN,vW;varying vec2 vU;
${envG}
void main(){if(vL.y<uWR*2.05&&abs(vL.x)>.42&&min(length(vec2(vL.z-uWz0,vL.y-uWR)),length(vec2(vL.z-uWz1,vL.y-uWR)))<uWR*1.10)discard;
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW),R=reflect(-V,N);vec4 c4=texture2D(tC,vU);vec3 m=texture2D(tM,vU).rgb;vec3 tx=pow(c4.rgb,vec3(2.2));
 float ar=min(abs(length(vec2(vL.z-uWz0,vL.y-uWR))-uWR*1.10),abs(length(vec2(vL.z-uWz1,vL.y-uWR))-uWR*1.10));float ao=vL.y<uWR*2.2?smoothstep(0.,.035,ar):1.;
 vec3 base=mix(tx,tx*uP,m.r);float up=N.y*.5+.5;vec3 amb=mix(vec3(.05,.05,.065),mix(uMd,uTp,.35)*1.05,up);amb=mix(amb,vec3(.42,.30,.17)*(.35+up*.75),uTun);
 float sun=max(dot(N,normalize(uSd+vec3(0.,.22,0.))),0.)*(1.-uTun);
 float ph=(uS+vL.z+uFlash)/44.;float lp=pow(.5+.5*cos(6.2832*ph),6.);vec3 lampL=max(uNi,uTun)*uLampC*lp*max(N.y*.8+.25,0.)*mix(.55,.9,uTun);
 vec3 c=base*(amb*uAm+uSn*sun*uSp+lampL);
 float fr=pow(1.-max(dot(N,V),0.),4.);float k=mix(.05,1.,fr)*(.35+.65*m.g)+m.r*.10;
 vec3 e=envc(normalize(R+vec3(0.,.02,0.)));
 float rf=dot(R,uF),rs=dot(R,uR);float ry=max(R.y,.02);float t=9./ry;float zz=(uS+vL.z+rf*t);float xx=rs*t;
 float gl=smoothstep(.12,.5,m.g);float seg=exp(-pow((fract(zz/44.+.5)-.5)*44./2.6,2.));float side=exp(-pow((abs(xx)-7.)/2.2,2.));float str=seg*side*step(.03,R.y);
 float ts=step(.03,R.y)*exp(-pow((abs(xx)-5.)/.9,2.))*smoothstep(.5,.42,abs(fract(zz/12.)-.5));
 e+=uLampC*(str*7.*uNi*(1.-uTun)+ts*4.*uTun);
 float bl=step(abs(N.y),.6)*smoothstep(-.02,.1,R.y)*smoothstep(.5,.12,R.y)*(1.-uTun);e*=1.-.35*bl;
 c+=e*k*gl;c=mix(c,c*.35,1.-ao);
 vec3 em=tx*m.b;bool red=c4.r>.35&&c4.g<.3;c+=red?em*vec3(3.2,.5,.4)*(.25+.35*max(uNi,uTun)+uBr*2.4):em*3.2*max(max(uNi,uTun),.12);
 c=c*1.12;c=c/(1.+max(max(c.r,c.g),c.b)*.28);gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.);}`;
const ENV={uHz:{value:new T.Color(1.0,.50,.28)},uMd:{value:new T.Color(.42,.36,.55)},uTp:{value:new T.Color(.05,.12,.33)},uSn:{value:new T.Color(1.,.52,.26)},uSd:{value:new T.Vector3(-.8,0,.6).normalize()},uTun:{value:0},uAm:{value:new T.Vector3(1,1,1)},uSp:{value:.9},uNi:{value:.8},uLampC:{value:new T.Color(1.,.86,.66)}};
const tyreM=new T.MeshBasicMaterial({color:0x0b0b0d}),darkM=new T.MeshBasicMaterial({color:0x050506,side:T.DoubleSide});
const rimM=new T.ShaderMaterial({uniforms:{...ENV},vertexShader:`varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec3 vN,vW;${envG}void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;vec3 c=vec3(.30,.31,.33)*(.35+.5*N.y)+envc(reflect(-V,N))*.42;gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}`,side:T.DoubleSide});
const lampM=new T.ShaderMaterial({uniforms:{uNi:ENV.uNi},vertexShader:'varying vec3 n,p;void main(){n=normalize(normalMatrix*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n,p;uniform float uNi;void main(){float r=length(p.xy)/.126;vec3 c=mix(vec3(.80,.86,.92),vec3(.42,.46,.52),smoothstep(.25,.95,r))*(.55+.45*n.y+.25*n.z);c+=vec3(.5)*exp(-pow((r-.45)/.10,2.))*.3;c+=vec3(1.,.95,.82)*uNi*(1.-r*.6);gl_FragColor=vec4(min(c,1.),1.);}'});
const blurM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:1}},vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;uniform float a;void main(){float r=length(p);float c=.20+.10*sin(r*40.)+.12*smoothstep(.12,.0,r)+.18*smoothstep(.93,.97,r);gl_FragColor=vec4(vec3(c)*vec3(.95,.97,1.05),a*smoothstep(1.,.98,r));}`});
function mkWheel(R,w){const g=new T.Group(),sp=new T.Group();const pr=[[.70,-.5],[.93,-.5],[1,-.36],[1,.36],[.93,.5],[.70,.5]].map(([r,x])=>new T.Vector2(r*R,x*w));const ty=new T.Mesh(new T.LatheGeometry(pr,36),tyreM);ty.rotation.x=Math.PI/2;g.add(ty);
 const lip=new T.Mesh(new T.TorusGeometry(R*.70,R*.03,6,40),rimM);lip.position.z=w*.48;sp.add(lip);const hub=new T.Mesh(new T.CylinderGeometry(R*.13,R*.15,.05,16),rimM);hub.rotation.x=Math.PI/2;hub.position.z=w*.36;sp.add(hub);
 const P=[],Q=[];for(let i=0;i<10;i++){const g=new T.BoxGeometry(R*.62,R*.075,.03).toNonIndexed();g.translate(R*.38,0,w*.40);g.rotateZ(i*Math.PI/5);P.push(...g.attributes.position.array);Q.push(...g.attributes.normal.array)}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(P,3));sg.setAttribute('normal',new T.Float32BufferAttribute(Q,3));sp.add(new T.Mesh(sg,rimM));
 const back=new T.Mesh(new T.CircleGeometry(R*.71,24),darkM);back.position.z=w*.05;g.add(back,sp);const bl=new T.Mesh(new T.CircleGeometry(1,36),blurM);bl.scale.setScalar(R*.70);bl.position.z=w*.43;g.add(bl);g.sp=sp;g.bl=bl;return g}
const spr=(c,s)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.scale.setScalar(s);return m};
class Car{constructor(k,paint){const d=CD[k],q=carInfo[k];this.k=k;this.d=d;this.q=q;const g=this.g=new T.Group(),b=this.b=new T.Group();g.add(b);
  this.m=new T.ShaderMaterial({uniforms:{...ENV,tC:{value:carTex[k][0]},tM:{value:carTex[k][1]},uP:{value:new T.Color(paint||d.paint)},uF:{value:new T.Vector3(0,0,1)},uR:{value:new T.Vector3(1,0,0)},uS:{value:0},uBr:{value:0},uFlash:{value:0},uWz0:{value:q.wz[0]},uWz1:{value:q.wz[1]},uWR:{value:q.R}},vertexShader:bodyV,fragmentShader:bodyF});
  b.add(new T.Mesh(carGeo[k],this.m));const liner=new T.Mesh(new T.BoxGeometry(q.W*.80,q.R*1.4,q.wz[1]-q.wz[0]+q.R*2.3),darkM);liner.position.y=q.R*1.15;b.add(liner);
  const part=(geo,x,y,z,m)=>{const e=new T.Mesh(geo,m||this.pm);e.position.set(x,y,z);b.add(e);return e};this.pm=this.m.clone();Object.assign(this.pm.uniforms,this.m.uniforms,{uWR:{value:0},tC:{value:whiteT},tM:{value:paintT}});
  const my=[1.13,.985,.90,.955,.865,.93,.80,.945,1.02][k],mz=[1.12,.62,.62,.56,.72,.36,.62,.64,.46][k];for(const s of[-1,1]){const e=part(new T.SphereGeometry(.085,14,10),s*(q.W/2+.06),my,mz);e.scale.set(1.05,.78,.62)}
  if(k===1){part(new T.BoxGeometry(1.44,.028,.27),0,1.235,-q.L/2+.17).rotation.x=.06;for(const s of[-1,1]){part(new T.BoxGeometry(.03,.16,.30),s*.725,1.20,-q.L/2+.17);part(new T.BoxGeometry(.035,.24,.16),s*.56,1.12,-q.L/2+.21)}}
  if(k===2){part(new T.BoxGeometry(1.24,.026,.2),0,1.02,-q.L/2+.22).rotation.x=.05;for(const s of[-1,1])part(new T.BoxGeometry(.03,.16,.15),s*.55,.95,-q.L/2+.24)}
  if(k===3){part(new T.BoxGeometry(1.20,.03,.20),0,1.02,-q.L/2+.13).rotation.x=.05;for(const s of[-1,1])part(new T.BoxGeometry(.06,.09,.16),s*.52,.975,-q.L/2+.15);
   this.pop=[];for(const s of[-1,1]){const h=part(new T.BoxGeometry(.265,.115,.20),s*.535,.795,q.L/2-.32),f=part(new T.PlaneGeometry(.215,.085),s*.535,.79,q.L/2-.218,new T.MeshBasicMaterial({color:0xfff4da}));this.pop.push(h,f)}}
  if(k===4){part(new T.BoxGeometry(1.56,.035,.26),0,1.055,-q.L/2+.20).rotation.x=.05;for(const s of[-1,1])part(new T.BoxGeometry(.045,.16,.26),s*.76,.985,-q.L/2+.20)}
  if(k===5){part(new T.BoxGeometry(1.22,.028,.17),0,.925,-q.L/2+.12).rotation.x=.12}
  if(k===7){part(new T.BoxGeometry(1.18,.03,.24),0,.915,-q.L/2+.40).rotation.x=.12;
   for(const s of[-1,1]){const x=s*.640,y=.625,z=q.L/2-.40;const o=part(new T.SphereGeometry(.165,24,16),x,y,z);o.scale.set(.98,.98,1.06);const r=part(new T.TorusGeometry(.128,.014,8,30),x,y+.028,z+.140,rimM),l=part(new T.SphereGeometry(.126,24,14),x,y+.024,z+.118,lampM);r.rotation.x=-.32;l.scale.set(1,1,.62);l.rotation.x=-.32}}
  if(k===8){part(new T.BoxGeometry(1.42,.035,.20),0,.998,-q.L/2+.12).rotation.x=.08;part(new T.BoxGeometry(.56,.075,.50),0,.912,1.30,darkM).rotation.x=.06}
  if(k===4){
   // 屋根の赤い回転灯：台・左右の赤い筒・まん中の箱・前の丸い灯
   const z0=-.12,y0=1.193;part(new T.BoxGeometry(1.02,.035,.20),0,y0,z0,darkM);this.beM=new T.ShaderMaterial({uniforms:{a:{value:new T.Vector2()},...{uNi:ENV.uNi}},vertexShader:'varying vec3 p,n;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p,n;uniform vec2 a;uniform float uNi;void main(){float o=p.x<0.?a.x:a.y;vec3 c=vec3(.55,.012,.02)*(.45+.55*max(n.y,0.))*mix(1.,.35,uNi)+vec3(.10)*pow(max(n.y,0.),8.);float s=.8+.2*sin(p.x*150.);c+=vec3(1.,.07,.05)*o*1.5*s;c+=vec3(1.,.6,.5)*o*o*exp(-pow((abs(p.x)-.31)/.09,2.))*.9;gl_FragColor=vec4(pow(min(c,1.),vec3(1./2.2)),1.);}'});
   const bg=new T.CapsuleGeometry(.062,.27,6,14);bg.rotateZ(Math.PI/2);for(const s of[-1,1]){const e=bg.clone();e.translate(s*.31,0,0);part(e,0,y0+.065,z0,this.beM)}part(new T.BoxGeometry(.20,.10,.15),0,y0+.055,z0,darkM);
   this.be=[-1,1].map(s=>{const e=spr(0xff1208,1);e.position.set(s*.33,y0+.08,z0);b.add(e);return e});this.bt=0}
  if(k===0){part(new T.BoxGeometry(1.16,.03,.26),0,1.735,-q.L/2+.24).rotation.x=-.07}
  const ex=new T.CylinderGeometry(.055,.055,.2,16,1,true);ex.rotateX(Math.PI/2);for(const x of[[.5],[.52],[-.5],[.46],[-.42,.42],[-.40,-.52],[-.12,.12],[-.52,.52],[-.50,.50]][k]){part(ex,x,.27,-q.L/2+.12,rimM);const c=part(new T.CircleGeometry(.05,16),x,.27,-q.L/2+.06,darkM);c.rotation.y=Math.PI}
  this.wh=[];for(const z of q.wz)for(const s of[-1,1]){const o=new T.Group(),w=mkWheel(q.R,[.19,.25,.25,.18,.25,.21,.27,.25,.24][k]);o.position.set(s*q.tr,q.R,z);w.rotation.y=s*Math.PI/2;o.add(w);g.add(o);this.wh.push({o,w,f:z>0,s})}
  const sh=new T.Mesh(new T.PlaneGeometry(q.W*1.32,q.L*1.18),new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false,color:0}));sh.rotation.x=-Math.PI/2;sh.position.y=.025;sh.renderOrder=1;g.add(sh);
  this.tl=[];const ty=[1.03,.725,.685,.65,.71,.73,.68,.65,.71][k],tx=[.70,.64,.62,.60,.70,.54,.64,.72,.65][k];for(const s of[-1,1]){const e=spr(0xff1a10,.9);e.position.set(s*tx,ty,-q.L/2-.12);b.add(e);this.tl.push(e)}
  this.hl=[];for(const s of[-1,1]){const e=spr(0xfff0d0,1.1);e.position.set(s*[.62,.62,.62,.535,.53,.65,.60,.67,.725][k],[.84,.63,.44,.79,.39,.60,.355,.66,.655][k],q.L/2+[.02,.02,.02,-.17,-.06,-.04,-.10,-.10,.0][k]);b.add(e);this.hl.push(e)}
  this.fl=[];for(const s of[0]){const e=spr(0x66bbff,.01);e.position.set([.5,.52,-.5,.46,.42,-.46,.12,.52,.50][k],.25,-q.L/2-.35);b.add(e);this.fl.push(e)}
  this.rot=0}
 upd(dt,v,steer,brake,s,tun){this.rot+=v*dt/this.q.R;const f=clamp((v-9)/10,0,1);for(const w of this.wh){w.w.sp.rotation.z=-this.rot*w.s;w.w.sp.visible=f<.98;w.w.bl.visible=f>.02;if(w.f)w.o.rotation.y=-steer*.42}blurM.uniforms.a.value=1;
  const u=this.m.uniforms;u.uS.value=s%440;for(const h of this.hl){const o=Math.max(ENV.uNi.value,ENV.uTun.value);h.material.opacity=o;h.visible=o>.02}u.uBr.value+=((brake?1:0)-u.uBr.value)*Math.min(1,dt*14);if(this.be){this.bt+=dt;const on=this.lamp?1:0;this.be.forEach((e,i)=>{const w=on*Math.pow(Math.max(0,Math.cos(this.bt*11+i*Math.PI)),3);this.beM.uniforms.a.value.setComponent(i,w);e.material.opacity=w*(.45+.5*Math.max(ENV.uNi.value,ENV.uTun.value));e.scale.setScalar(.5+w*1.9);e.visible=w>.03})}if(this.pop)for(const m of this.pop)m.visible=ENV.uNi.value>.5;const e=.75+u.uBr.value*1.0;for(const t of this.tl){t.scale.setScalar(e);t.material.opacity=(.42+.5*u.uBr.value)*Math.max(ENV.uNi.value,ENV.uTun.value,.25+u.uBr.value*.6)}}}

for(const[i,q]of carInfo.entries())carGeo[i]=mkGeo(cb,q);
/* ---------- バイク：形はここで計算して作る。人も車体も1つの形にまとめ、色は小さな見本帳から取る ---------- */
CD.push({id:'bike',name:'青緑のバイク',ex:'とにかく軽い。加速はいちばんだけど、ぶつかると弾かれる',paint:'#0a9c94',top:75.9,acc:1.24,grip:1.01,drift:.9,m:.62,rwd:.5,soft:.8,w:[5,5,4,2]});
const BK=CD.length-1;carInfo[BK]={id:'bike',L:2.05,W:.9,H:1.3,R:.315,tr:.02,wz:[-.70,.72],bike:1};
const bikeP=(()=>{const C=[[255,255,255],[20,21,24],[30,31,36],[238,238,234],[66,68,74],[10,12,18],[255,250,236],[225,22,14],[255,255,255],[226,229,224],[170,173,180],[182,142,62]],
 M=[[255,205,0],[0,150,0],[0,36,0],[0,205,0],[0,120,0],[0,255,0],[0,200,255],[0,160,255],[255,50,0],[0,50,18],[0,215,0],[0,200,0]];
 const t=A=>{const d=new Uint8Array(64);A.forEach((c,i)=>d.set([...c,255],i*4));const x=new T.DataTexture(d,16,1);x.magFilter=x.minFilter=T.NearestFilter;x.needsUpdate=true;return x};return[t(C),t(M)]})();
const bikeG=(()=>{let P,N,U;const beg=()=>{P=[];N=[];U=[]},end=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g};
 // 色の境目では、三角を線にそって切り分ける（ギザギザにしない）
 const mid=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),out=(A,B,C,c)=>{for(const v of[A,B,C]){P.push(v[0],v[1],v[2]);N.push(v[3],v[4],v[5]);U.push((c+.5)/16,.5)}};
 const cut=(A,B,C,f,d)=>{const c=[A,B,C].map(v=>f(v[0],v[1],v[2])),V=[A,B,C];if(c[0]===c[1]&&c[1]===c[2])return out(A,B,C,c[0]);const o=c[1]===c[2]?0:c[0]===c[2]?1:c[0]===c[1]?2:-1;
  if(o<0||d>0){const x=mid(A,B,.5),y=mid(B,C,.5),z=mid(C,A,.5);if(d<-3)return out(A,B,C,c[0]);for(const t of[[A,x,z],[x,B,y],[z,y,C],[x,y,z]])cut(...t,f,d-1);return}
  const p=V[o],q=V[(o+1)%3],r=V[(o+2)%3],bi=e=>{let a=0,b=1;for(let i=0;i<12;i++){const m=(a+b)/2,w=mid(p,e,m);f(w[0],w[1],w[2])===c[o]?a=m:b=m}return mid(p,e,a)},x=bi(q),y=bi(r),k=c[(o+1)%3];out(p,x,y,c[o]);out(x,q,r,k);out(x,r,y,k)};
 const add=(g,cell)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i+=9){const v=j=>[p[i+j],p[i+j+1],p[i+j+2],n[i+j],n[i+j+1],n[i+j+2]];typeof cell==='function'?cut(v(0),v(3),v(6),cell,1):out(v(0),v(3),v(6),cell)}};
 // 断面をつないで面を張る。1点＝[x,y,z,横の半径,縦の半径,角ばり]
 const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 const skin=(S,cell,sub=6,n=28)=>{const Q=[];for(let i=0;i<S.length-1;i++)for(let k=0;k<sub;k++){const g=j=>S[clamp(j,0,S.length-1)];Q.push([0,1,2,3,4,5].map(m=>cr(g(i-1)[m]??2,g(i)[m]??2,g(i+1)[m]??2,g(i+2)[m]??2,k/sub)))}Q.push(S.at(-1).concat(2).slice(0,6));
  const V=[],I=[],t=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();Q.forEach((q,i)=>{const u=Q[Math.max(0,i-1)],w=Q[Math.min(Q.length-1,i+1)];t.set(w[0]-u[0],w[1]-u[1],w[2]-u[2]).normalize();a.set(1,0,0);if(Math.abs(t.x)>.93)a.set(0,0,1);a.addScaledVector(t,-a.dot(t)).normalize();b.crossVectors(t,a);
   for(let j=0;j<n;j++){const h=j/n*6.28319,c=Math.cos(h),s=Math.sin(h),e=2/q[5],x=Math.sign(c)*Math.abs(c)**e*Math.max(q[3],.002),y=Math.sign(s)*Math.abs(s)**e*Math.max(q[4],.002);V.push(q[0]+a.x*x+b.x*y,q[1]+a.y*x+b.y*y,q[2]+a.z*x+b.z*y)}});
  const m=Q.length;for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n,A=i*n+j,B=i*n+k,C=A+n,D=B+n;I.push(A,B,C,B,D,C)}
  for(const[r,f]of[[0,1],[m-1,0]]){const c=V.length/3;V.push(Q[r][0],Q[r][1],Q[r][2]);for(let j=0;j<n;j++){const A=r*n+j,B=r*n+(j+1)%n;f?I.push(c,B,A):I.push(c,A,B)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();add(g,cell)};
 const both=f=>{f(1);f(-1)},ball=(x,y,z,a,b,c,cell,rx=0,ry=0)=>{const g=new T.SphereGeometry(1,24,16);g.scale(a,b,c);g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);add(g,cell)};
 const box=(x,y,z,a,b,c,cell,rx=0)=>{const g=new T.BoxGeometry(a,b,c);g.rotateX(rx);g.translate(x,y,z);add(g,cell)};
 // ---- 車体
 beg();
 skin([[0,.785,.95,.035,.03],[0,.80,.89,.115,.085],[0,.835,.76,.185,.135],[0,.85,.60,.225,.185,2.3],[0,.775,.43,.236,.285,2.6],[0,.645,.28,.236,.375,2.9],[0,.575,.08,.222,.375,3],[0,.525,-.12,.19,.315,2.9],[0,.47,-.30,.135,.21,2.5],[0,.44,-.40,.07,.12,2.4]],
  (x,y,z)=>{const l=.355+z*.42,a=Math.abs(x);if(y<l-.05)return 1;if(y<l)return 3;if(z<.27&&z>-.06&&a>.15&&y>.60+z*.30&&y<.67+z*.30)return 1;if(z>.5&&y<.80-(.93-z)*.32)return 1;return 0},10,40);
 skin([[0,.885,.83,.05,.02],[0,.955,.70,.135,.065],[0,1.03,.54,.165,.085],[0,1.06,.42,.155,.085],[0,1.05,.36,.12,.06]],5);
 both(s=>{ball(s*.098,.812,.868,.062,.021,.045,6,.25,s*.55);ball(s*.10,.772,.862,.05,.012,.04,1,.2,s*.55);
  skin([[s*.19,.97,.60,.012,.010],[s*.28,1.03,.56,.011,.009],[s*.33,1.055,.53,.010,.009]],1,3,10);ball(s*.365,1.062,.525,.062,.036,.026,1,0,s*-.15);
  skin([[s*.095,.86,.50,.029,.029],[s*.10,.60,.605,.029,.029]],11,2,14);skin([[s*.10,.61,.60,.024,.024],[s*.105,.315,.72,.024,.024]],10,2,14);ball(s*.108,.315,.72,.03,.045,.045,4);
  skin([[s*.10,.885,.50,.016,.016],[s*.20,.90,.46,.017,.017],[s*.31,.885,.40,.019,.019]],1,3,12);
  skin([[s*.115,.44,-.16,.028,.055],[s*.128,.40,-.42,.026,.045],[s*.128,.33,-.66,.022,.036],[s*.128,.315,-.74,.018,.03]],10,5,14)});
 skin([[0,.94,.31,.12,.07],[0,.975,.18,.158,.105],[0,.965,.02,.163,.11],[0,.89,-.14,.115,.08],[0,.835,-.24,.07,.045]],(x,y,z)=>Math.abs(x)<.035?3:0,7,32);
 skin([[0,.62,.0,.12,.20,3],[0,.62,-.22,.13,.19,3],[0,.66,-.42,.10,.13,3],[0,.74,-.56,.07,.07]],1);
 skin([[0,.81,-.13,.09,.035],[0,.812,-.30,.137,.042],[0,.845,-.47,.118,.04]],2);
 skin([[0,.79,-.30,.09,.05],[0,.845,-.48,.128,.075],[0,.915,-.68,.108,.066],[0,.965,-.86,.075,.044],[0,.985,-.99,.036,.017]],(x,y,z)=>y<.79-(z+.3)*.25?1:Math.abs(x)<.032?3:0,8,32);
 ball(0,.935,-.945,.062,.017,.03,7,-.3);skin([[0,.90,-.78,.03,.012],[0,.76,-.93,.028,.01]],1,3,10);box(0,.715,-.955,.17,.115,.008,9,.28);
 skin([[-.10,.24,.10,.035,.035],[-.13,.27,-.18,.036,.036],[-.175,.40,-.36,.04,.04],[-.19,.47,-.46,.056,.064],[-.20,.60,-.80,.056,.066],[-.20,.605,-.815,.042,.05]],(x,y,z)=>z<-.805?1:10,6,20);
 const arc=(z,R,a,b,w,h,c)=>skin([...Array(9)].map((_,i)=>{const t=a+(b-a)*i/8,k=i===0||i===8?.35:1;return[0,.315+Math.sin(t)*R,z+Math.cos(t)*R,w*k,h,2.6]}),c,3,20);
 arc(.72,.342,.62,2.45,.072,.013,0);arc(-.70,.345,.55,1.75,.085,.012,1);   // 泥よけ
 const body=end();
 // ---- 人：前へ伏せて乗る
 beg();
 skin([[0,.88,-.36,.13,.09],[0,.95,-.27,.165,.125],[0,1.05,-.12,.155,.12],[0,1.135,.03,.18,.125],[0,1.165,.14,.185,.105],[0,1.165,.22,.10,.07]],(x,y,z)=>Math.abs(x)<.05&&y>.98?8:Math.abs(x)>.12&&y<1.07&&z<.05?3:2,7,30);
 skin([[0,1.215,.02,.07,.03],[0,1.262,.07,.075,.05],[0,1.235,.14,.05,.04]],8,5,18);
 {const g=new T.SphereGeometry(1,36,26);g.scale(.125,.138,.158);g.rotateX(.12);g.translate(0,1.285,.27);add(g,(x,y,z)=>z>.315&&y>1.225&&y<1.325?5:Math.abs(x)<.03&&y>1.3?3:y<1.215?1:0)}
 both(s=>{skin([[s*.15,1.15,.13,.062,.062],[s*.235,1.10,.15,.066,.066],[s*.315,.985,.17,.052,.054],[s*.33,.93,.22,.046,.046],[s*.305,.90,.37,.036,.036]],(x,y,z)=>y>1.07&&Math.abs(x)>.19?8:2,6,18);ball(s*.295,.892,.405,.05,.042,.055,1);
  skin([[s*.10,.90,-.30,.09,.095],[s*.18,.86,-.13,.092,.092],[s*.245,.79,.08,.070,.070],[s*.25,.745,.12,.062,.062]],(x,y,z)=>z>.0&&Math.abs(x)>.24?8:2,6,20);
  skin([[s*.25,.77,.10,.062,.064],[s*.235,.65,-.02,.063,.062],[s*.205,.50,-.20,.048,.050],[s*.195,.43,-.27,.045,.045]],(x,y,z)=>z>.03?3:y<.60?1:2,6,18);
  skin([[s*.195,.42,-.32,.034,.04],[s*.20,.395,-.22,.042,.036],[s*.205,.375,-.10,.036,.026]],1,5,14)});
 const man=end();return{body,man}})();
const bikeW=(()=>{const mk=w=>{const R=.315,pr=[];for(let i=0;i<=14;i++){const a=-1.35+i/14*2.7;pr.push(new T.Vector2(R-.085+.085*Math.cos(a)/1,w/2*Math.sin(a)/Math.sin(1.35)))}const ty=new T.LatheGeometry(pr,40);ty.rotateZ(Math.PI/2);
  const P=[],N=[],put=g=>{g=g.index?g.toNonIndexed():g;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array)};for(const s of[-1,1]){const t=new T.TorusGeometry(R*.725,R*.045,8,40);t.rotateY(Math.PI/2);t.translate(s*w*.30,0,0);put(t)}
  const h=new T.CylinderGeometry(.038,.038,w*.95,16);h.rotateZ(Math.PI/2);put(h);for(let i=0;i<5;i++)for(const q of[-.16,.16]){const b=new T.BoxGeometry(w*.34,R*.70,.022);b.translate(0,R*.37,0);b.rotateX(i*1.25664+q);put(b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return{ty,g,w}};return[mk(.19),mk(.125)]})();
class Bike{constructor(k,paint){this.k=k;this.d=CD[k];const q=this.q=carInfo[k],g=this.g=new T.Group(),b=this.b=new T.Group();g.add(b);
  this.m=this.pm=new T.ShaderMaterial({uniforms:{...ENV,tC:{value:bikeP[0]},tM:{value:bikeP[1]},uP:{value:new T.Color(paint||this.d.paint)},uF:{value:new T.Vector3(0,0,1)},uR:{value:new T.Vector3(1,0,0)},uS:{value:0},uBr:{value:0},uFlash:{value:0},uWz0:{value:0},uWz1:{value:0},uWR:{value:0}},vertexShader:bodyV,fragmentShader:bodyF,side:T.DoubleSide});
  b.add(new T.Mesh(bikeG.body,this.m));this.man=new T.Group();this.man.position.y=.78;const mm=new T.Mesh(bikeG.man,this.m);mm.position.y=-.78;this.man.add(mm);b.add(this.man);
  this.wh=q.wz.map((z,i)=>{const o=new T.Group(),sp=new T.Group(),W_=bikeW[i];o.position.set(0,q.R,z);o.add(new T.Mesh(W_.ty,tyreM));sp.add(new T.Mesh(W_.g,rimM));o.add(sp);const bl=[-1,1].map(s=>{const m=new T.Mesh(new T.CircleGeometry(1,32),blurM);m.rotation.y=s*Math.PI/2;m.position.x=s*W_.w*.36;m.scale.setScalar(q.R*.74);o.add(m);return m});
   if(i)for(const s of[-1,1]){const d=new T.Mesh(new T.RingGeometry(.09,.155,32),rimM);d.rotation.y=s*Math.PI/2;d.position.x=s*.078;o.add(d)}b.add(o);return{o,sp,bl,f:i}});
  const sh=this.sh=new T.Mesh(new T.PlaneGeometry(.85,2.45),new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false,color:0}));sh.rotation.x=-Math.PI/2;sh.position.y=.025;sh.renderOrder=1;g.add(sh);
  const sp=(c,s,x,y,z)=>{const e=spr(c,s);e.position.set(x,y,z);b.add(e);return e};this.tl=[-1,1].map(s=>sp(0xff1a10,.6,s*.045,.935,-1.0));this.hl=[-1,1].map(s=>sp(0xfff0d0,.75,s*.098,.812,.93));this.fl=[sp(0x66bbff,.01,-.20,.61,-.95)];this.rot=this.ln=this.up=0}
 // 曲がる側へ寝かせる。壁や隣の車に体が入る所では、起こす
 pose(r,dt){let a=clamp((r.ay||0)/(CO.A*1.05),-1,1)*.90;const s=Math.sign(a);let room=HW+.1-r.d*s;for(const o of G.cars)if(o!==r&&Math.abs(o.s-r.s)<(o.c.q.L+this.q.L)/2+.6&&(o.d-r.d)*s>0)room=Math.min(room,Math.abs(o.d-r.d)-half(o));
  const cap=Math.asin(clamp((room-.42-Math.abs(Math.sin(r.yw||0))*.3)/1.52,0,.8)),t=s*Math.min(Math.abs(a),cap);this.ln+=(t-this.ln)*(1-Math.exp(-dt*(Math.abs(t)<Math.abs(this.ln)?11:6.5)));
  if(this.ln*s>cap)this.ln+=(s*cap-this.ln)*(1-Math.exp(-dt*45));
  this.up+=((r.boost>0&&!r.brk?.17:0)-this.up)*(1-Math.exp(-dt*(r.boost>0?6:4)));const u=this.up+(r.pt||0)*-.5;this.b.rotation.set(-u,0,this.ln+(r.rl||0)*.4);this.b.position.y=.008+Math.max(0,Math.sin(u))*.70+Math.abs(Math.sin(this.ln))*.03+clamp((r.by||0)*.5,-.01,.02);
  this.man.rotation.z=this.ln*.17;this.man.position.x=-Math.sin(this.ln)*.045;this.sh.position.x=-Math.sin(this.ln)*.42;this.sh.scale.x=1+Math.abs(Math.sin(this.ln))*.7}
 upd(dt,v,steer,brake,s){this.rot+=v*dt/this.q.R;const f=clamp((v-9)/10,0,1);for(const w of this.wh){w.sp.rotation.x=this.rot%6.28319;w.sp.visible=f<.98;for(const e of w.bl)e.visible=f>.02;if(w.f)w.o.rotation.y=-steer*.16}
  const u=this.m.uniforms,ni=Math.max(ENV.uNi.value,ENV.uTun.value);u.uS.value=s%440;u.uBr.value+=((brake?1:0)-u.uBr.value)*Math.min(1,dt*14);for(const h of this.hl){h.material.opacity=ni;h.visible=ni>.02}for(const t of this.tl){t.scale.setScalar(.5+u.uBr.value*.7);t.material.opacity=(.42+.5*u.uBr.value)*Math.max(ni,.25+u.uBr.value*.6)}}}

/* ---------- コースの線 ---------- */
const DS=D.ds,N=D.n,TOTAL=(N-1)*DS,M=D.m,START=70,GOAL=TOTAL-700,HW=7.6;
/* 走りの決まり：A 踏んばり、acc 加速、coast 離したときの減り、ff 道なりに曲がる手伝い、yaw・cen・dmax 向きの限り、see 先を見る距離、stopA ゴールの後に走る距離 */
const CO={id:'',A:43,acc:9.4,coast:4.2,brk:22,top:1,bst:8,auto:0,ff:.87,yaw:.50,cen:2.3,dmax:.40,da:.8,dmin:26,dk:1/900,dn:1/600,ez:.88,hd:1.045,az:2.0,ad:.13,ay:2.6,am:2.0,scrub:.42,see:90,rub:1400,k1:1/700,gapL:20,slip:40,stopA:420,end:30,cy:7,cl:7.5,look:22,fv0:30,lat:9.9,sk:1.013,aib:.95,ws:[.20,9],gr:1,map:330,ms:16,cv:[260,450,800,25],cp:[[2400,'橋の手前'],[4700,'湾岸線'],[6650,'トンネル']]};
const TX=new Float32Array(N),TZ=new Float32Array(N),KA=new Float32Array(N);
for(let i=0;i<N;i++){const a=Math.max(0,i-1),b=Math.min(N-1,i+1),x=D.x[b]-D.x[a],z=D.z[b]-D.z[a],l=Math.hypot(x,z);TX[i]=x/l;TZ[i]=z/l}
{const k=new Float32Array(N);for(let i=1;i<N-1;i++)k[i]=(TX[i-1]*TZ[i+1]-TZ[i-1]*TX[i+1])/(2*DS);for(let i=0;i<N;i++){let s=0,c=0;for(let j=-4;j<=4;j++)if(k[i+j]!==undefined){s+=k[i+j];c++}KA[i]=s/c}}
const at=(A,s)=>{const f=clamp(s/DS,0,N-1.001),i=f|0;return A[i]+(A[i+1]-A[i])*(f-i)};
const fr=(s,o={})=>{o.x=at(D.x,s);o.z=at(D.z,s);o.y=at(D.y,s);o.fx=at(TX,s);o.fz=at(TZ,s);const l=Math.hypot(o.fx,o.fz);o.fx/=l;o.fz/=l;o.sl=(at(D.y,s+4)-at(D.y,s-4))/8;return o};
const _q={};const pt=(s,d,h)=>{fr(s,_q);return[_q.x-_q.fz*d,_q.y+h,_q.z+_q.fx*d]};
const kap=s=>at(KA,s);const tubeH=s=>s>M.tube[0]-40&&s<M.tube[1]+40?clamp(3.6-at(D.y,s),1,6.3):1;const closed=s=>s>M.tube[0]&&s<M.tube[1]&&at(D.y,s)<-3.2;
const TUN=[0,0];{let i=0;while(!closed(i*DS))i++;TUN[0]=i*DS;i=N-1;while(!closed(i*DS))i--;TUN[1]=i*DS}
const rng=(s=>()=>(s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296))(20261229);
/* ---------- 空気 ---------- */
const MODE={
 hiru:{n:'昼',sky:'hiru',hz:[.66,.80,.95],md:[.34,.56,.90],tp:[.09,.27,.70],sn:[1.0,.93,.78],sd:[-.55,.75,.45],am:1.25,sp:1.5,ni:0,ex:1.0,fog:[.60,.74,.88]},
 yuu:{n:'夕暮れ',sky:'sora',hz:[1.0,.50,.28],md:[.42,.36,.55],tp:[.05,.12,.33],sn:[1.,.52,.26],sd:[-.8,.12,.6],am:1.0,sp:.9,ni:.8,ex:1,fog:[.55,.36,.36]},
 yoru:{n:'夜',sky:'yoru',hz:[.040,.052,.085],md:[.012,.017,.038],tp:[.003,.005,.014],sn:[.10,.13,.2],sd:[.5,.7,.4],am:1.5,sp:.22,ni:1,ex:1,fog:[.020,.026,.044]}};
const SKY={},W={uSky:{value:null},uFog:{value:new T.Color()},uT:{value:0},uMe:{value:0},uPx:{value:900}};
const UU={...ENV,...W};
function setMode(k){const m=MODE[k];G.time=k;ENV.uHz.value.setRGB(...m.hz);ENV.uMd.value.setRGB(...m.md);ENV.uTp.value.setRGB(...m.tp);ENV.uSn.value.setRGB(...m.sn);ENV.uSd.value.set(...m.sd).normalize();ENV.uAm.value.setScalar(m.am);ENV.uSp.value=m.sp;ENV.uNi.value=m.ni;W.uFog.value.setRGB(...m.fog);W.uSky.value=SKY[m.sky]}
const FOG=`uniform vec3 uFog;vec3 fogit(vec3 c,vec3 w){float d=length(w-cameraPosition);return mix(c,uFog,(1.-exp(-pow(d/5200.,1.25)))*(1.-uTun));}
vec3 outc(vec3 c){c=c/(1.+max(max(c.r,c.g),c.b)*.22)*1.08;return pow(max(c,0.),vec3(1./2.2));}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
const VW=`varying vec3 vW,vN;varying vec2 vU;void main(){vU=uv;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.4,14000);
const sky=new T.Mesh(new T.SphereGeometry(9000,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:UU,vertexShader:`varying vec3 p;void main(){p=position;vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=q;}`,fragmentShader:`varying vec3 p;uniform sampler2D uSky;${envG}${FOG}void main(){vec3 r=normalize(p);float az=atan(r.x,-r.z)/3.14159265*.5+.5;float u=abs(fract(az*2.)*2.-1.);u=u*u*(3.-2.*u);float h=clamp(r.y/.72,0.,1.);vec3 c=pow(textureGrad(uSky,vec2(.01+.98*u,.05+.94*h),dFdx(p.xy)*1e-4,dFdy(p.xy)*1e-4).rgb,vec3(2.2));c=mix(c,uFog,smoothstep(.05,-.02,r.y)*.85);if(uNi>.95){float y=max(r.y,0.);c=mix(vec3(.020,.026,.044),vec3(.0022,.0036,.010),smoothstep(0.,.42,y))+vec3(.030,.026,.024)*exp(-y*16.);   // 夜：星と、街明かりのにじみだけ
   vec3 g=r*170.,k=floor(g);float h=hs(k.xy+k.z*17.3);vec3 q=fract(g)-.5;float st=step(.985,h)*smoothstep(.34,.0,length(q))*smoothstep(.06,.30,y)*(.25+.75*hs(k.yz+3.));c+=mix(vec3(1.,.86,.70),vec3(.72,.84,1.),hs(k.zx))*st*.55;
   vec3 mn=normalize(vec3(.42,.40,.62));float md=dot(r,mn);c+=vec3(.95,.93,.84)*smoothstep(.99982,.99988,md)*.9+vec3(.10,.12,.17)*pow(max(md,0.),700.);}
  float s=max(dot(r,uSd),0.);c+=uSn*(pow(s,900.)*4.+pow(s,24.)*.25)*uSp*step(uNi,.9);gl_FragColor=vec4(outc(c*1.05),1.);}`}));sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
/* ---------- 海と陸 ---------- */
const MP=`uniform sampler2D tMap;uniform sampler2D tEn;uniform vec3 uMp;vec3 mapp(vec3 w){vec2 u=(w.xz-uMp.xy)/uMp.z;if(u.x<.002||u.y<.002||u.x>.998||u.y>.998)return vec3(texture2D(tEn,clamp((w.xz-vec2(-9240.,-6700.))/20480.,.001,.999)).r,0.,0.);return texture2D(tMap,u).rgb;}`;
const uMap={...UU,tMap:{value:mapT},tEn:{value:enT},uMp:{value:new T.Vector3(...D.map)}};
const pl=(y,f)=>{const m=new T.Mesh(new T.PlaneGeometry(26000,26000).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:uMap,vertexShader:VW,fragmentShader:`varying vec3 vW,vN;varying vec2 vU;uniform float uT;${envG}${FOG}${MP}${f}`}));m.position.set(1000,y,3200);scene.add(m);return m};
pl(0,`void main(){vec3 m=mapp(vW);if(m.b>.4)discard;vec3 V=normalize(cameraPosition-vW);float d=length(cameraPosition-vW);vec2 q=vW.xz*.06;float a=exp(-d/900.);vec2 n=vec2(vn(q+uT*.5)-.5+(vn(q*3.1-uT*.7)-.5)*.6,vn(q+40.-uT*.45)-.5+(vn(q*2.7+uT*.6)-.5)*.6)*(.05+.16*a);vec3 N=normalize(vec3(n.x,1.,n.y));vec3 R=reflect(-V,N);R.y=abs(R.y);float f=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 c=mix(vec3(.010,.055,.085)*(uMd*1.6+.1),envc(vec3(R.x,R.y+.10,R.z))*vec3(.62,.72,.85),f*.80);
 float az=atan(vW.x-cameraPosition.x,vW.z-cameraPosition.z);float k=pow(hs(vec2(floor(az*260.),3.)),14.)*smoothstep(250.,1500.,d)*(.6+.4*vn(vec2(d*.02-uT,az*300.)));c+=mix(vec3(1.,.62,.3),vec3(.5,.75,1.),step(.8,hs(vec2(floor(az*260.),9.))))*k*uNi*.7;
 float s=max(dot(R,uSd),0.);c+=uSn*uSp*(pow(s,120.)*1.2)*step(uNi,.9);gl_FragColor=vec4(outc(fogit(c,vW)),1.);}`);
pl(2.6,`void main(){vec3 m=mapp(vW);if(m.r<.5||m.b>.4)discard;float g=vn(vW.xz*.02)*.5+vn(vW.xz*.11)*.5;vec3 c=mix(vec3(.10,.11,.10),vec3(.055,.10,.045),smoothstep(.45,.7,g))*(uMd*uAm*.9+uSn*uSp*.35+.05);c=mix(c,vec3(.13)*(uMd*uAm+uSn*uSp*.4+.04),smoothstep(.1,.35,m.g));float l=smoothstep(.15,.9,m.g);c+=vec3(1.,.62,.28)*l*uNi*(.10+.5*pow(vn(vW.xz*.09),3.));c*=.6+.4*smoothstep(.5,.7,m.r);gl_FragColor=vec4(outc(fogit(c,vW)),1.);}`);
/* ---------- 形をためる箱 ---------- */
class Bag{constructor(){this.p=[];this.n=[];this.u=[];this.k=[]}
 q(a,b,c,d,k=0,uv=[[0,0],[1,0],[1,1],[0,1]]){const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l);for(const[P,U]of[[a,uv[0]],[b,uv[1]],[c,uv[2]],[a,uv[0]],[c,uv[2]],[d,uv[3]]]){this.p.push(...P);this.n.push(...n);this.u.push(...U);this.k.push(k)}}
 box(c,sz,ax=[1,0,0],k=0,up=[0,1,0]){const az=[ax[1]*up[2]-ax[2]*up[1],ax[2]*up[0]-ax[0]*up[2],ax[0]*up[1]-ax[1]*up[0]],P=(i,j,l)=>[0,1,2].map(t=>c[t]+ax[t]*sz[0]/2*i+up[t]*sz[1]/2*j+az[t]*sz[2]/2*l);
  this.q(P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1),k);this.q(P(1,-1,-1),P(-1,-1,-1),P(-1,1,-1),P(1,1,-1),k);this.q(P(1,-1,1),P(1,-1,-1),P(1,1,-1),P(1,1,1),k);this.q(P(-1,-1,-1),P(-1,-1,1),P(-1,1,1),P(-1,1,-1),k);this.q(P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),k);this.q(P(-1,-1,-1),P(1,-1,-1),P(1,-1,1),P(-1,-1,1),k)}
 beam(a,b,w,k=0,h=w){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),ax=d.map(v=>v/l);let up=Math.abs(ax[1])>.95?[1,0,0]:[0,1,0];const dt=up[0]*ax[0]+up[1]*ax[1]+up[2]*ax[2];up=up.map((v,i)=>v-ax[i]*dt);const u=Math.hypot(...up);up=up.map(v=>v/u);this.box([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[l,h,w],ax,k,up)}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('k',new T.Float32BufferAttribute(this.k,1));return g}
 mesh(m){const o=new T.Mesh(this.geo(),m);scene.add(o);return o}}
const PT={p:[],c:[],s:[]};const light=(p,c,s,m=1)=>{PT.p.push(...p);PT.c.push(...c,m);PT.s.push(s)};   // m：1は夜だけ、0はいつも
/* ---------- 道 ---------- */
const roadM=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...UU,tR:{value:roadT},uB:{value:new T.Vector2(...M.bridge)},uG:{value:new T.Vector2(START,GOAL)},uTn:{value:new T.Vector2(...TUN)}},vertexShader:`attribute vec3 a;varying vec3 vA,vW,vN;void main(){vA=a;vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 vA,vW,vN;uniform sampler2D tR;uniform vec2 uB,uG,uTn;${envG}${FOG}
float ln(float d,float c,float w){float f=fwidth(d);return smoothstep(w+f,w-f*.2,abs(d-c))*min(1.,w*2.5/max(f,.001));}
void main(){float d=vA.x,s=vA.y,t=vA.z;vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;float D=length(cameraPosition-vW);float inT=smoothstep(uTn.x-4.,uTn.x+10.,s)*smoothstep(uTn.y+4.,uTn.y-10.,s);
 float br=smoothstep(uB.x-20.,uB.x+20.,s)*smoothstep(uB.y+20.,uB.y-20.,s);vec3 alb,em=vec3(0.);float gl=0.;
 float ph=(fract(s/44.+.5)-.5)*44.;float pool=(exp(-(ph*ph)/150.-pow((d+4.)/6.5,2.))+exp(-(ph*ph)/150.-pow((d-4.)/6.5,2.)))*uNi*(1.-inT);
 if(t<.5){vec3 r=pow(texture2D(tR,vec2(d,s)*.33).rgb,vec3(2.2));vec3 r2=pow(texture2D(tR,vec2(d*.5,s*.12)*.06+.3).rgb,vec3(2.2));alb=mix(r,vec3(dot(r2,vec3(.33))),.40)*1.0+.012;float wt=0.;for(int i=0;i<3;i++){float c=(float(i)-1.)*4.4;wt+=exp(-pow((abs(d-c)-.8)/.35,2.));}alb*=1.-.22*wt;
  float w=ln(abs(d),6.75,.09);float dash=step(fract(s/16.),.5);dash=mix(dash,.5,smoothstep(.25,.9,fwidth(s)/8.));w+=ln(abs(d),2.2,.075)*dash;float jt=smoothstep(.35,.1,abs(fract(s/40.)*40.-20.))*.6;alb*=1.-jt;
  if(abs(s-uG.x)<1.6||abs(s-uG.y)<2.4){vec2 c=floor(vec2(d,s)/.8);w=mod(c.x+c.y,2.);alb*=.4;}
  float gd=uG.y-s;if(gd>6.&&gd<60.){float ch=step(.5,fract((gd-abs(d)*1.2)/14.));w=max(w,ch*.35*step(abs(d),6.));}
  alb=mix(alb,vec3(.78,.79,.76),clamp(w,0.,1.)*.86);gl=.5;}
 else if(t<1.5){alb=mix(vec3(.36,.355,.34),vec3(.72,.75,.76),br);float h=vW.y;alb*=.82+.18*vn(vec2(s*.5,h*3.));alb*=1.-.35*smoothstep(.06,.0,abs(fract(s/8.)-.5)*8.);float hh=N.y;em+=vec3(1.,.45,.08)*step(.88,fract(s/8.))*step(abs(hh),.4)*0.;}
 else if(t<2.5){alb=mix(vec3(.20,.20,.205),vec3(.50,.55,.55),br);}
 else if(t<3.5){float h=fract(t*1.);vec2 q=vec2(s/.9,vW.y/.45);vec2 f=fract(q);float gr=smoothstep(.0,.06,f.x)*smoothstep(.0,.1,f.y);alb=vec3(.52,.53,.50)*(.75+.25*gr)*(.92+.08*hs(floor(q)));gl=.25;}
 else{alb=vec3(.10);float st=exp(-pow((abs(d)-5.)/.22,2.))*smoothstep(.46,.40,abs(fract(s/12.)-.5));em+=uLampC*st*9.;}
 vec3 amb=mix(vec3(.05),mix(uHz,uTp,.55)*.55+uMd*.45,N.y*.5+.5)*uAm;vec3 l=amb+uSn*uSp*max(dot(N,uSd),0.)*.95;l=mix(l,vec3(.40,.31,.21)*(.75+.25*cos(s*6.2832/12.)),inT);
 vec3 c=alb*(l+uLampC*pool*(t<.5?2.3:1.1));
 if(gl>0.){vec3 R=reflect(-V,N);float f=.02+.5*pow(1.-max(dot(N,V),0.),5.);c+=envc(vec3(R.x,abs(R.y)+.02,R.z))*f*gl*(1.-inT)*(t<.5?.8:0.);c+=uLampC*inT*f*gl*1.6*exp(-pow((abs(d)-5.)/1.6,2.));}
 float hd=max(0.,1.-length(vec2(d,0.))/12.);gl_FragColor=vec4(outc(fogit(c+em,vW)),1.);}`});
{const CH=60;for(let c=0;c<N-1;c+=CH){const p=[],n=[],a=[],ix=[];const e=Math.min(N-1,c+CH);const prof=s=>{const h=tubeH(s),o=[];const g=(x0,y0,x1,y1,t)=>o.push([x0,y0,x1,y1,t]);const T1=h>1.05?3:1;
   g(-7.9,0,7.9,0,0);if(closed(s)){for(const k of[-1,1])g(k*7.9,0,k*7.9,6.2,3);g(-7.9,6.2,7.9,6.2,4)}else{for(const k of[-1,1]){g(k*7.9,0,k*8.0,h,T1);g(k*8.0,h,k*(h>1.05?15:8.35),h,1);g(k*8.35,1,k*8.4,-1.5,2)}g(-8.4,-1.5,-4.5,-2.5,2);g(-4.5,-2.5,4.5,-2.5,2);g(4.5,-2.5,8.4,-1.5,2)}return o};
  for(let i=c;i<e;i++){const s0=i*DS,s1=s0+DS,A=prof(s0+.01),B=prof(s1-.01);const Q=A.length===B.length?B:A;for(let j=0;j<A.length;j++){const u=A[j],v=Q[j],k=p.length/3;const P=[pt(s0,u[0],u[1]),pt(s0,u[2],u[3]),pt(s1,v[2],v[3]),pt(s1,v[0],v[1])];const e1=[0,1,2].map(t=>P[1][t]-P[0][t]),e2=[0,1,2].map(t=>P[3][t]-P[0][t]);let m=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const l=Math.hypot(...m)||1;m=m.map(x=>x/l);if(u[4]===0&&m[1]<0)m=m.map(x=>-x);
    P.forEach((w,q)=>{p.push(...w);n.push(...m);a.push(q===0||q===3?u[0]:u[2],q<2?s0:s1,u[4])});ix.push(k,k+1,k+2,k,k+2,k+3)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('a',new T.Float32BufferAttribute(a,3));g.setIndex(ix);scene.add(new T.Mesh(g,roadM))}}
/* ---------- 鉄とコンクリートのもの ---------- */
// k: 0白い鋼 1コンクリート 2赤白 3黒い鋼 4光る黄 5光る赤 6光る白 7橙の鉄塔 8銀の球
const solidM=new T.ShaderMaterial({side:T.DoubleSide,uniforms:UU,vertexShader:`attribute float k;varying float vK;varying vec3 vW,vN;varying vec2 vU;void main(){vK=k;vU=uv;vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`varying float vK;varying vec3 vW,vN;varying vec2 vU;${envG}${FOG}void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;float k=floor(vK+.5);vec3 a=vec3(.78,.80,.80),e=vec3(0.);
 if(k==1.)a=vec3(.34,.33,.32);else if(k==2.)a=vec3(.62,.10,.07);else if(k==3.)a=vec3(.10,.11,.12);else if(k==4.){a=vec3(.8,.6,.05);e=vec3(1.,.62,.05)*1.2;}else if(k==5.){a=vec3(.6,.05,.03);e=vec3(1.,.10,.05)*1.6;}else if(k==6.){a=vec3(.8);e=uLampC*3.*uNi;}else if(k==7.){a=vec3(.72,.16,.05);e=vec3(1.,.36,.08)*uNi*(.35+.35*fract(vW.y*.013));}else if(k==8.)a=vec3(.55,.57,.6);else if(k>8.5){a=k==9.?vec3(.45,.10,.07):k==10.?vec3(.06,.20,.42):k==11.?vec3(.62,.63,.62):k==12.?vec3(.09,.33,.24):k==13.?vec3(.66,.33,.06):vec3(.33,.35,.38);float r=fract(vU.x*28.);a*=1.-.28*step(.5,r)*clamp(1.-fwidth(vU.x)*28.,0.,1.)*step(abs(N.y),.5);}
 if(k==0.)e=mix(vec3(.75,.85,1.),vec3(1.,.9,.75),.3)*uNi*.26*(.6+.4*smoothstep(120.,60.,vW.y));
 vec3 l=mix(uFog*.35+.02,mix(uHz,uTp,.5)*.5+uMd*.5,N.y*.5+.5)*uAm+uSn*uSp*max(dot(N,uSd),0.);vec3 c=a*l+e*(k==0.?a:vec3(1.));if(k==8.||k==0.)c+=envc(reflect(-V,N))*(k==8.?.4:.05);gl_FragColor=vec4(outc(fogit(c,vW)),1.);}`});
const B=new Bag();const land=2.6;
const inB=s=>s>M.bridge[0]-130&&s<M.bridge[1]+130;const bcn=(M.bridge[0]+M.bridge[1])/2;
for(let s=30;s<TOTAL-10;s+=44){const y=at(D.y,s);fr(s,_q);const ax=[-_q.fz,0,_q.fx];
 if(y>5.5&&!(Math.abs(s-bcn)<405)){B.box(pt(s,0,-3.3),[13,1.5,2.4],ax,1);const g=y-4;for(const d of y>18?[-4,4]:[0]){const p=pt(s,d,0);B.box([p[0],g/2,p[2]],[y>18?2.4:3.2,g,2.4],ax,1)}}
 const S0=Math.round(s/44)*44;if(!(S0>M.tube[0]-6&&S0<M.tube[1]+6)&&S0>4&&S0<TOTAL-8)for(const k of[-1,1]){const a=pt(S0,k*8.15,.9),b=pt(S0,k*8.0,8.6),c=pt(S0,k*5.6,9.1);B.beam(a,b,.17,3);B.beam(b,c,.13,3);B.box(pt(S0,k*5.4,9.05),[1.1,.12,.34],[-at(TZ,S0),0,at(TX,S0)],6);light(pt(S0,k*5.4,8.9),[1,.82,.58],3.6)}}
/* 橋 */
{const L=285,DK=s=>pt(s,0,0)[1];for(const q of[-1,1]){const s=bcn+q*L;fr(s,_q);const ax=[-_q.fz,0,_q.fx],top=126;for(const k of[-1,1]){const a=pt(s,k*13.5,0),b=pt(s,k*11,0);B.beam([a[0],0,a[2]],[b[0],top,b[2]],5.2,0,4.4);light([b[0],top+2,b[2]],[1,.12,.08],9)}
   for(const y of[40,72,121]){const p=pt(s,0,0);B.box([p[0],y,p[2]],[25,y===40?5:4.2,3.6],ax,0)}const p=pt(s,0,0);B.box([p[0],3,p[2]],[44,8,20],ax,1)}
 const cy=s=>{const u=Math.abs(s-bcn);if(u<=L)return 66+(123-66)*(u/L)**2;return lerp(123,DK(s)+2,(u-L)/115)};
 for(const k of[-1,1]){let pv=null;for(let s=bcn-L-115;s<=bcn+L+115.1;s+=10){const p=pt(s,k*11,0);p[1]=cy(s);if(pv)B.beam(pv,p,.75,0);pv=p;if(Math.abs(s-bcn)<L+90){const q=pt(s,k*9.4,.2);if(p[1]-q[1]>1.5)B.beam(q,p,.14,0)}light([p[0],p[1]+.8,p[2]],[.72,.88,1],4.2)}
  for(let s=bcn-L-115;s<bcn+L+115;s+=8){B.beam(pt(s,k*9.6,-7.5),pt(s+8,k*9.6,-7.5),.7,0);B.beam(pt(s,k*9.6,-1.6),pt(s+4,k*9.6,-7.5),.4,0);B.beam(pt(s+4,k*9.6,-7.5),pt(s+8,k*9.6,-1.6),.4,0)}}}
/* 東京タワーと、お台場の球のビル、スカイツリー */
const LL=(la,lo)=>[(lo-139.76)*111320*Math.cos(35.66*Math.PI/180),-(la-35.66)*111000];
{const[x,z]=LL(35.6586,139.7454),w=h=>h<150?46*Math.pow(1-h/165,1.7)+7:h<250?6.5*(1-(h-150)/170):1.6;for(let h=0;h<333;h+=h<250?14:20){const h2=Math.min(333,h+(h<250?14:20)),a=w(h),b=w(h2);for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){B.beam([x+i*a,h+4,z+j*a],[x+i*b,h2+4,z+j*b],h<150?2.4:1.4,7);const[i2,j2]=i===j?[-i,j]:[i,-j];if(h<250){B.beam([x+i*a,h+4,z+j*a],[x+i2*b,h2+4,z+j2*b],.9,7);B.beam([x+i*b,h2+4,z+j*b],[x+i2*b,h2+4,z+j2*b],.9,7)}}}B.box([x,154,z],[26,12,26],[1,0,0],6);B.box([x,254,z],[11,8,11],[1,0,0],6);light([x,150,z],[1,.6,.25],110);light([x,60,z],[1,.45,.15],150);light([x,337,z],[1,.1,.05],16)}
{const[x,z]=LL(35.7101,139.8107);for(let h=0;h<634;h+=40){const a=h<350?lerp(34,14,h/350):h<500?11:3,b=h+40<350?lerp(34,14,(h+40)/350):h+40<=500?11:3;B.beam([x,h,z],[x,Math.min(634,h+40),z],a,0,b)}light([x,350,z],[.55,.75,1],130);light([x,450,z],[.55,.75,1],90)}
const fuji=(()=>{const s=6000,d=(()=>{const q=LL(35.6267,139.7745),p=pt(s,0,0);fr(s,_q);return(q[0]-p[0])*-_q.fz+(q[1]-p[2])*_q.fx>0?1:-1})();const p=pt(s,d*88,0);fr(s,_q);return{c:[p[0],p[2]],a:Math.atan2(_q.fz,_q.fx)}})();
const hidB=(x,z)=>{const u=x-fuji.c[0],v=z-fuji.c[1],c=Math.cos(fuji.a),s=Math.sin(fuji.a);return Math.abs(u*c+v*s)<112&&Math.abs(v*c-u*s)<42};
/* 港のクレーン */
const crane=(x,z,a)=>{const c=Math.cos(a),s=Math.sin(a),P=(u,y,w)=>[x+c*u-s*w,y,z+s*u+c*w];for(const w of[-9,9]){B.beam(P(-10,2,w),P(-10,48,w),1.8,2);B.beam(P(10,2,w),P(10,48,w),1.8,2);B.beam(P(-10,20,w),P(10,20,w),1.4,2);B.beam(P(-10,20,w),P(10,46,w),1,2)}B.beam(P(-24,48,0),P(58,48,0),3,2,3.4);B.beam(P(8,48,0),P(4,72,0),1.6,2);B.beam(P(4,72,0),P(54,50,0),.6,0);B.beam(P(4,72,0),P(-22,50,0),.6,0);light(P(4,74,0),[1,.12,.06],13);light(P(20,46,0),[1,.9,.7],22);light(P(-10,30,0),[1,.8,.5],18)};
for(const[x,z,a]of D.cr)crane(x,z,a);
/* 曲がり角の矢印 */
const chev=[];for(let s=60;s<GOAL;s+=20){const k=kap(s);if(Math.abs(k)>1/480&&!(s>M.tube[0]-30&&s<M.tube[1]+30))chev.push([s,k>0?-1:1])}
{const V=new Bag();for(const[s,o]of chev){const a=pt(s-1.7,o*7.85,1.15),b=pt(s+1.7,o*7.85,1.15);const c=[...b],d=[...a];c[1]+=1.25;d[1]+=1.25;V.q(a,b,c,d,o)}
 scene.add(new T.Mesh(V.geo(),new T.ShaderMaterial({side:T.DoubleSide,uniforms:UU,vertexShader:VW,fragmentShader:`varying vec3 vW,vN;varying vec2 vU;${envG}${FOG}void main(){float x=fract(vU.x*2.-abs(vU.y-.5)*.9);float a=smoothstep(.42,.47,x);vec3 c=mix(vec3(.02,.02,.03),vec3(1.,.66,.04)*(1.1+.7*uNi),a);gl_FragColor=vec4(outc(fogit(c,vW)),1.);}`})))}
/* 看板と門 */
const picM=(t,e)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...UU,t:{value:t}},vertexShader:VW,fragmentShader:`varying vec3 vW,vN;varying vec2 vU;uniform sampler2D t;${envG}${FOG}void main(){vec3 c=pow(texture2D(t,vec2(vU.x,1.-vU.y)).rgb,vec3(2.2))*${e};gl_FragColor=vec4(outc(fogit(c,vW)),1.);}`});
const SG=new Bag(),panel=(bag,s,d,y,w,h,uv,yaw=0)=>{fr(s,_q);const c=pt(s,d,y),rx=-_q.fz*Math.cos(yaw)+_q.fx*Math.sin(yaw),rz=_q.fx*Math.cos(yaw)+_q.fz*Math.sin(yaw),P=(i,j)=>[c[0]+rx*w/2*i,c[1]+h/2*j,c[2]+rz*w/2*i];bag.q(P(-1,-1),P(1,-1),P(1,1),P(-1,1),0,uv)};
const row=(i,a=0,b=1)=>[[a,1-(i+1)/8],[b,1-(i+1)/8],[b,1-i/8],[a,1-i/8]];
const gate=(s,k)=>{for(const o of[-1,1])B.beam(pt(s,o*8.3,-1),pt(s,o*8.3,8),.55,k);B.beam(pt(s,-8.4,7.4),pt(s,8.4,7.4),.5,k);B.beam(pt(s,-8.4,5.7),pt(s,8.4,5.7),.3,k)};
for(const[s,i]of[[640,0],[M.bridge[0]-620,1],[M.bridge[1]+200,2],[M.wangan+130,3],[M.tunnel[0]-460,4],[GOAL-1000,5],[GOAL-500,6]]){gate(s,3);panel(SG,s-.5,-1.2,6.6,11.5,1.55,row(i));light(pt(s-1.5,-1.2,8.2),[1,1,.95],2.6)}
{const f=(s,a,b,k)=>{gate(s,k);panel(SG,s-.5,0,7.3,13,2.6,row(7,a,b));for(let i=0;i<34;i++)for(let j=0;j<2;j++)B.box(pt(s-.35,-8.2+i*.497,5.2+j*.45),[.49,.44,.1],[-at(TZ,s),0,at(TX,s)],(i+j)%2?6:3);for(const o of[-1,1])for(let y=1;y<8;y+=1.2)light(pt(s-.6,o*8.3,y),k===5?[1,.8,.2]:[.3,1,.5],2.2,0)};f(START+1,0,.5,3);f(GOAL,.5,1,5);
 for(let s=GOAL-300;s<GOAL;s+=12)for(const o of[-1,1]){B.box(pt(s,o*8.05,1.35),[.2,.5,2.2],[-at(TZ,s),0,at(TX,s)],(s/12|0)%2?5:6);light(pt(s,o*7.9,1.6),(s/12|0)%2?[1,.15,.1]:[1,1,1],1.8,0)}}
SG.mesh(picM(signT,'(.55+.55*uNi+.35*(1.-uNi))'));
for(let i=0;i<3;i++){const b=new Bag();for(const[s,d]of[[[430,24],[1960,-24],[5750,-25],[8650,25]],[[980,-25],[2200,25],[5560,26],[8850,-25]],[[1420,25],[4900,25],[6050,26],[8420,25]]][i]){const y=9;panel(b,s,d,y,17,8.5,undefined,d>0?.32:-.32);fr(s,_q);const c=pt(s+.6,d,y),ax=[-_q.fz,0,_q.fx];const g=c[1]-4;for(const o of[-5,5])B.box([c[0]+ax[0]*o+_q.fx*.8,g/2,c[2]+ax[2]*o+_q.fz*.8],[1,g,1],ax,3);light(pt(s-3,d,y-4.6),[1,1,.95],6)}b.mesh(picM(adT[i],'(1.05-.2*uNi)'))}
/* 坑口 */
for(const[s,o]of[[TUN[0],-1],[TUN[1]+DS,1]]){const y0=6.2,y1=Math.max(8.2,4.4-at(D.y,s));const V=[pt(s,-15,y0),pt(s,15,y0),pt(s,15,y1),pt(s,-15,y1)];B.q(...V,1);for(let d=-7;d<=7;d+=1.4)light(pt(s+o*.4,d,y0+.35),[1,.65,.25],2.2,0)}
/* ---------- 建物：窓・ベランダ・目地を、その場で計算して描く ---------- */
// q：種類, 乱数, 壁の長さ, 高さ ／ 種類 0ガラス 1集合住宅 2横長の窓 3四角い窓 4倉庫 5縦の柱 6銀の塔 9屋根
{const bm=new T.ShaderMaterial({side:T.DoubleSide,uniforms:UU,vertexShader:`attribute vec4 q;varying vec4 vQ;varying vec3 vW,vN;varying vec2 vU;void main(){vQ=q;vU=uv;vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec4 vQ;varying vec3 vW,vN;varying vec2 vU;${envG}${FOG}
float bar(float x,float a,float b,float w){float v=clamp((x-a)/w+.5,0.,1.)*clamp((b-x)/w+.5,0.,1.);return mix(v,b-a,smoothstep(.45,1.1,w));}
vec3 city(vec3 R){vec3 c=envc(vec3(R.x,abs(R.y)+.02,R.z));float az=atan(R.x,R.z);float h=.05+.16*hs(vec2(floor(az*22.),4.));return mix(c*vec3(.36,.40,.46),c,smoothstep(h-.02,h+.03,abs(R.y)));}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;float ty=floor(vQ.x+.5),sd=vQ.y;float s1=hs(vec2(sd*91.,3.)),s2=hs(vec2(sd*57.,8.)),s3=hs(vec2(sd*33.,5.));
 vec3 amb=mix(uFog*.35+.02,mix(uHz,uTp,.55)*.50+uMd*.55,N.y*.5+.5)*uAm;amb=mix(amb,vec3(dot(amb,vec3(.3,.5,.2))),.45);float sun=max(dot(N,uSd),0.);vec3 L=amb+uSn*uSp*sun;vec3 c;
 float dst=length(cameraPosition-vW);
 if(ty>8.5){float g=vn(vW.xz*.35)*.5+vn(vW.xz*1.7)*.5;vec2 t=abs(fract(vW.xz/3.)-.5);vec3 a=mix(vec3(.34,.34,.33),vec3(.24,.27,.25),s1)*(.75+.4*g);a*=1.-.25*smoothstep(.47,.5,max(t.x,t.y))*smoothstep(300.,60.,dst);c=a*L;}
 else{float len=vQ.z,H=vQ.w,x=vU.x,y=vU.y;float bw=ty<.5?1.6:ty<1.5?6.2:ty<2.5?3.2:ty<3.5?(s2<.5?2.9:3.6):ty<4.5?6.:ty<5.5?3.4:4.;float fh=ty<.5?4.:ty<1.5?3.05:ty<4.5&&ty>3.5?H:3.8;
  float g0=ty>3.5&&ty<4.5?0.:min(4.6,H*.3);float nb=max(1.,floor(len/bw+.5)),nf=max(1.,floor((H-g0)/fh+.5));bw=len/nb;fh=(H-g0)/nf;
  float X=x/bw,Y=(y-g0)/fh;float wx=max(fwidth(X),1e-4),wy=max(fwidth(Y),1e-4);vec2 id=vec2(floor(X),floor(Y)),f=vec2(X,Y)-id;bool gf=y<g0;float top=smoothstep(nf-1.02,nf-.98,Y);
  vec3 base;float gl=0.,sh=1.;vec3 frame=vec3(.10,.11,.12);float mull=0.;vec2 wa=vec2(.0),wb=vec2(1.);
  if(ty<.5){base=mix(vec3(.10,.13,.16),vec3(.42,.45,.47),step(.5,s2));wa=vec2(.045,.20);wb=vec2(.955,.985);}
  else if(ty<1.5){base=s1<.35?vec3(.70,.67,.61):s1<.6?vec3(.62,.52,.43):s1<.8?vec3(.72,.73,.72):vec3(.50,.47,.45);wa=vec2(.10,.02);wb=vec2(.90,.78);}
  else if(ty<2.5){base=s1<.4?vec3(.74,.74,.72):s1<.7?vec3(.60,.57,.52):vec3(.46,.49,.52);wa=vec2(0.,.30);wb=vec2(1.,.84);}
  else if(ty<3.5){base=s1<.3?vec3(.66,.60,.50):s1<.55?vec3(.42,.27,.20):s1<.8?vec3(.70,.69,.66):vec3(.45,.46,.47);wa=vec2(.20,.27);wb=vec2(.80,.80);}
  else if(ty<4.5){base=s1<.4?vec3(.68,.70,.70):s1<.7?vec3(.58,.62,.66):vec3(.66,.62,.54);}
  else if(ty<5.5){base=s1<.5?vec3(.74,.71,.64):vec3(.55,.53,.51);wa=vec2(.27,.05);wb=vec2(.73,.93);}
  else{base=vec3(.72,.75,.78);wa=vec2(.0,.38);wb=vec2(1.,.92);}
  float grime=.86+.14*vn(vec2(x*.35,y*.06))+.05*(vn(vec2(x*2.2,y*2.2))-.5);base*=grime*(.93+.14*s3);
  vec2 cell=id;vec2 room=vec2(bw,fh);
  if(ty>3.5&&ty<4.5){   // 倉庫
   float rib=.5+.5*sin(x*12.566);float rf=clamp(1.-fwidth(x)*3.,0.,1.);base*=1.-.16*rib*rf;vec3 st=s3<.33?vec3(.08,.22,.48):s3<.66?vec3(.55,.12,.08):vec3(.10,.34,.24);base=mix(base,st,bar(y/H,.80,.90,max(fwidth(y/H),1e-4))*step(.35,s2));
   float dr=bar(f.x,.16,.84,wx)*bar(y,.2,4.4,max(fwidth(y),1e-3));vec3 sc=vec3(.50,.53,.55)*(1.-.25*step(.5,fract(y*3.))*clamp(1.-fwidth(y)*4.,0.,1.));base=mix(base,sc,dr);
   float hw=bar(f.x,.25,.75,wx)*bar(y/H,.62,.72,max(fwidth(y/H),1e-4))*step(9.,H);gl=hw;c=base*L;c+=uLampC*uNi*.55*exp(-pow((f.x-.5)*3.2,2.)-pow((y-4.9)/2.6,2.))*base;if(gl>0.){float on=step(.55,hs(id+sd*37.));vec3 gc=mix(city(reflect(-V,N))*.5+.02,uLampC*1.3*on,uNi*.8);c=mix(c,gc,gl);}
  }else{
   if(gf){wa=vec2(.05,.05);wb=vec2(.95,.80);f.y=y/g0;wy=max(fwidth(y/g0),1e-4);cell.y=-1.;room.y=g0;base*=.8;}
   float open=bar(f.x,wa.x,wb.x,wx)*bar(f.y,wa.y,wb.y,wy);if(top>.5&&!gf&&H>30.&&ty!=1.){open=0.;base*=.62+.38*step(.45,fract(y*1.6))*clamp(1.-fwidth(y)*2.,0.,1.)+.15;}
   if(ty>5.5)open*=1.;
   // 窓のふち
   vec2 e=vec2(.07/bw,.07/fh);float inn=bar(f.x,wa.x+e.x,wb.x-e.x,wx)*bar(f.y,wa.y+e.y,wb.y-e.y,wy);float mid=0.;if(ty>.5)mid=bar(fract(f.x*(ty<1.5?4.:2.)+.5),.5-.045,.5+.045,wx*(ty<1.5?4.:2.));inn*=1.-mid*.9;gl=min(open,inn);
   // 壁の目地
   if(ty>1.5&&ty<3.5){float j=bar(fract(X*2.),0.,.018,wx*2.)+bar(f.y,0.,.018,wy);base*=1.-.30*min(j,1.)*smoothstep(260.,60.,dst);}
   // 部屋の中（奥行きのある箱として見る）
   vec3 tg=normalize(vec3(dFdx(x)*dFdy(vW.x)-dFdy(x)*dFdx(vW.x),0.,dFdx(x)*dFdy(vW.z)-dFdy(x)*dFdx(vW.z)));tg=normalize(cross(vec3(0.,1.,0.),N));vec3 rd=-V;vec3 r=vec3(dot(rd,tg),rd.y,max(dot(rd,-N),.02));
   vec2 q=f*room;float dp=ty<1.5&&ty>.5?4.5:6.;vec3 k=vec3((r.x>0.?room.x-q.x:-q.x)/(abs(r.x)<1e-3?1e-3:r.x),(r.y>0.?room.y-q.y:-q.y)/(abs(r.y)<1e-3?1e-3:r.y),dp/r.z);float tt=min(k.x,min(k.y,k.z));float z=clamp(tt*r.z/dp,0.,1.);
   vec2 rid=ty<.5?vec2(floor(id.x/4.),cell.y):cell;float h1=hs(rid+floor(sd*400.)),h2=hs(rid*1.7+floor(sd*300.)+9.),hf=hs(vec2(cell.y,floor(sd*500.)));
   vec3 wal=mix(vec3(.62,.58,.52),vec3(.50,.55,.60),h2);if(k.y<k.x&&k.y<k.z)wal=r.y>0.?vec3(.85):vec3(.28,.24,.20);wal*=1.-.45*z;float far=smoothstep(.25,.7,max(wx,wy));wal=mix(wal,vec3(.42),far);
   float bl=hs(rid*2.3+floor(sd*200.)+4.);float cur=ty>.5&&ty<1.5?step(.45,bl)*step(abs(f.x-.5),.16+.3*h2):step(1.-(bl*1.3-.45)*(wb.y-wa.y)-(1.-wb.y),f.y)*step(.35,bl);if(gf)cur=0.;wal=mix(wal,vec3(.74,.72,.67)*(.9+.1*sin(f.x*90.)*(1.-far)),cur*(1.-.5*far));
   float on=ty>.5&&ty<1.5?step(.48,h1):step(.42,h1*.55+hf*.45);if(gf)on=step(.25,h1);if(ty>5.5)on=1.;
   vec3 lc=ty>.5&&ty<1.5?mix(vec3(1.,.62,.28),vec3(1.,.86,.62),h2):mix(vec3(1.,.80,.52),vec3(.86,.94,1.),h2*h2);
   vec3 rm=wal*(uMd*uAm*.16+uSn*uSp*.05)*(1.-uNi*.8)+wal*lc*on*uNi*(ty<.5?.75:1.0)*(.55+.6*h1)*(gf?1.5:1.);
   float fr=.06+.94*pow(1.-max(dot(N,V),0.),5.);vec3 tint=ty<.5?(s1<.4?vec3(.55,.75,.95):s1<.7?vec3(.62,.86,.84):vec3(.80,.82,.84)):vec3(.85,.93,1.);float rf=ty<.5?.34:.17;vec2 wob=(vec2(hs(id),hs(id+7.))-.5)*.030*(1.-far);vec3 R=reflect(-V,normalize(N+tg*wob.x+vec3(0.,wob.y,0.)));
   vec3 gc=rm*tint+city(R)*tint*min(1.,rf+fr)*(1.-.45*uNi);
   if(uSp>1.)gc+=uSn*pow(max(dot(R,uSd),0.),220.)*2.*step(ty,.5);
   vec3 wl=base*L;
   if(ty>.5&&ty<1.5&&!gf){   // ベランダ：上の階の影、手すり、仕切り
    float shd=mix(1.,.42,smoothstep(.45,1.,f.y)*(1.-far)+.5*far);gc*=shd;wl=mix(wl,base*L*.62,open*(1.-inn));
    float rail=bar(f.y,.0,.36,wy)*bar(f.x,.03,.97,wx);vec3 rc=s2<.4?base*1.08:s2<.7?vec3(.62,.68,.70):vec3(.34,.36,.38);rc*=(.97-.10*step(.93,fract(f.x*6.)))*L;if(s2>.7)rail*=mix(.5,step(.5,fract(x*7.)),clamp(1.-fwidth(x)*8.,0.,1.));
    c=mix(wl,gc,gl);c=mix(c,rc,rail);float slab=bar(f.y,.92,1.,wy);c=mix(c,base*1.12*L,slab);c*=1.-.35*bar(f.y,.80,.92,wy);
   }else{float ins=smoothstep(wb.y-.14,wb.y,f.y)*(1.-far);gc*=1.-.45*ins*step(.5,ty);c=mix(mix(wl,frame*L,open),gc,gl);
    if(ty>4.5&&ty<5.5&&!gf)c*=1.-.28*open*(1.-far);if(ty>1.5&&ty<2.5&&!gf)c=mix(c,wl*1.12,bar(f.y,.22,.28,wy)*.8);}
   if(gf)c=mix(c,base*1.15*L,bar(f.y,.86,1.,wy));
  }
  float edge=min(x,len-x);c*=.90+.10*smoothstep(0.,.35,edge);c=mix(c,base*L*1.05,smoothstep(H-.02,H+.02,y));
 }
 c*=.62+.38*smoothstep(0.,9.,vW.y-2.);gl_FragColor=vec4(outc(fogit(c,vW)),1.);}`});
 const grid={};const bs=k=>grid[k]||(grid[k]={p:[],n:[],u:[],q:[]});
 const prism=(o,P,yb,h,ty,sd,pr=1)=>{   // pr：屋上の立ち上がり
  let per=0,sm=0;const m=P.length,E=P.map((a,i)=>{const b=P[(i+1)%m],l=Math.hypot(b[0]-a[0],b[1]-a[1]);per+=l;if(l<5)sm++;return l});const rn=m>7&&sm>m*.5;let L=0;const y1=yb+h;
  for(let i=0;i<m;i++){const a=P[i],b=P[(i+1)%m],l=E[i];if(l<.3)continue;const n=[(b[1]-a[1])/l,0,-(b[0]-a[0])/l],u0=rn?L:0,u1=u0+l,ln=rn?per:l;const V=[[a[0],yb,a[1],u0,0],[b[0],yb,b[1],u1,0],[b[0],y1+pr,b[1],u1,h+pr],[a[0],y1+pr,a[1],u0,h+pr]];for(const j of[0,2,1,0,3,2]){const v=V[j];o.p.push(v[0],v[1],v[2]);o.n.push(...n);o.u.push(v[3],v[4]);o.q.push(ty,sd,ln,h)}L+=l}
  const f=T.ShapeUtils.triangulateShape(P.map(v=>new T.Vector2(v[0],v[1])),[]);for(const t of f)for(const j of[t[0],t[2],t[1]]){o.p.push(P[j][0],y1,P[j][1]);o.n.push(0,1,0);o.u.push(0,0);o.q.push(9,sd,1,1)}};
 const inP=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 const add=(P,h,far)=>{let cx=0,cz=0;for(const v of P){cx+=v[0]/P.length;cz+=v[1]/P.length}if(P.some(v=>hidB(v[0],v[1])))return;const o=bs(far?'f'+(cx>1500)+(cz>1500):(Math.floor(cx/700)+'_'+Math.floor(cz/700)));const sd=rng(),r=rng();let i=0;
  const w=Math.min(...P.map(v=>Math.hypot(v[0]-cx,v[1]-cz)));const ty=h<19?(cz>3300?4:r<.5?3:2):h<48?(r<.34?1:r<.66?3:r<.88?2:5):r<.38?0:r<.64?1:r<.84?2:5;prism(o,P,2,h,ty,sd);
  if(ty!==4&&h>12&&inP(P,cx,cz)&&w>5){const k=.34+.2*sd,hh=3+4*r;prism(o,P.map(v=>[cx+(v[0]-cx)*k,cz+(v[1]-cz)*k]),2+h,hh,4,.05+sd*.2,0);if(h>70&&r<.5)B.beam([cx,2+h+hh,cz],[cx,2+h+hh+14+20*sd,cz],.5,sd<.5?2:0)}
  if(h>58)for(const j of[0,P.length>>1])light([P[j][0],h+4.5,P[j][1]],[1,.10,.06],far?11:6,1);
  if(far&&rng()<.7)light([cx,6+rng()*Math.min(60,h),cz],rng()<.7?[1,.72,.4]:[.75,.88,1],8+rng()*9)};
 /* 球の付いたビル（お台場）。道と平行に、離して建てる */
 {const{c:[x,z],a}=fuji,ax=[Math.cos(a),0,Math.sin(a)],nx=[-ax[2],0,ax[0]],R=(u,v,w,d)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([i,j])=>[x+ax[0]*(u+i)+nx[0]*(v+j),z+ax[2]*(u+i)+nx[2]*(v+j)]),o=bs('fuji');
  prism(o,R(0,0,96,24),2,16,6,.31);prism(o,R(-66,0,25,17),18,88,6,.42);prism(o,R(68,0,17,17),18,88,6,.42);
  for(const y of[42,66,90])for(const v of[-13,13])prism(o,R(8,v,52,3.2),y,7,6,.77,0);
  for(let u=-36;u<=44;u+=16)for(const v of[-13,13]){const p=[x+ax[0]*u+nx[0]*v,z+ax[2]*u+nx[2]*v];B.beam([p[0],18,p[1]],[p[0],97,p[1]],2,0)}
  const g=new T.IcosahedronGeometry(16,5),q=g.attributes.position,c=[x+ax[0]*22,80,z+ax[2]*22];for(let i=0;i<q.count;i++){B.p.push(q.getX(i)+c[0],q.getY(i)+c[1],q.getZ(i)+c[2]);B.n.push(q.getX(i)/16,q.getY(i)/16,q.getZ(i)/16);B.u.push(0,0);B.k.push(8)}light(c,[.6,.8,1],70)}
 const rd=(b,f)=>{const v=new DataView(b.buffer,b.byteOffset,b.length);let i=0;while(i<b.length){const n=v.getUint8(i),h=v.getUint16(i+1,true)/10;i+=3;const P=[];for(let k=0;k<n;k++,i+=4)P.push([v.getInt16(i,true)/2,v.getInt16(i+2,true)/2]);add(P,h,f)}};
 const nb=new DataView(tb).getUint32(0,true);rd(new Uint8Array(tb,4,nb),0);rd(new Uint8Array(tb,4+nb),1);
 for(const k in grid){const o=grid[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));g.setAttribute('q',new T.Float32BufferAttribute(o.q,4));scene.add(new T.Mesh(g,bm))}
 G.tate=grid}
/* ---------- コンテナ ---------- */
for(const[x,z,a]of D.ko){const c=Math.cos(a),s=Math.sin(a),ax=[c,0,s];for(let i=-1;i<=1;i++)for(let j=-3;j<=3;j++){const h=rng()*4.6|0;for(let k=0;k<h;k++){const u=i*12.8,v=j*2.75;B.box([x+c*u-s*v,2.6+1.3+k*2.62,z+s*u+c*v],[12.1,2.55,2.4],ax,9+(rng()*6|0))}}}
/* ---------- 木 ---------- */
{const g=new T.IcosahedronGeometry(1,3),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),k=.80+.30*Math.abs(Math.sin(x*5.1+y*3.3)*Math.sin(z*4.7-y*2.1))+.12*Math.sin(x*11+z*9);q.setXYZ(i,x*k,y*k,z*k);const u=g.attributes.normal,l=Math.hypot(x,y,z);u.setXYZ(i,x/l,y/l,z/l)}
 const n=D.ki.length/2,m=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:UU,vertexShader:`varying vec3 vW,vN,vO;varying float vS;void main(){vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vO=position;vN=normalize(mat3(instanceMatrix)*normal);vS=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec3 vW,vN,vO;varying float vS;${envG}${FOG}void main(){vec3 N=normalize(vN);vec3 V=normalize(cameraPosition-vW);float d=length(cameraPosition-vW);float n=vn(vW.xz*2.1+vW.y*1.7)*.5+vn(vW.zy*4.3+vW.x*2.)*.3+vn(vW.xy*9.+vW.z*5.)*.2;if(dot(N,V)<.62*n)discard;N=normalize(N+(vec3(n,vn(vW.zx*3.),vn(vW.yz*3.))-.5)*1.3*exp(-d/200.));vec3 a=mix(vec3(.050,.090,.030),vec3(.100,.125,.045),vS)*(.25+1.5*n*n+.4*n);vec3 l=(mix(uHz,uTp,.5)*.5+uMd*.5)*uAm*(.45+.55*N.y)+uSn*uSp*max(dot(N,uSd)*.7+.3,0.);vec3 c=a*l*(.45+.55*smoothstep(-1.,.6,vO.y));gl_FragColor=vec4(outc(fogit(c+uLampC*uNi*.012*smoothstep(12.,3.,vW.y),vW)),1.);}`}),n);
 const o=new T.Object3D();for(let i=0;i<n;i++){const s=2.4+rng()*1.9;o.position.set(D.ki[i*2],2.2+s*1.1,D.ki[i*2+1]);o.rotation.set(0,rng()*6.28,0);o.scale.set(s,s*(1.1+rng()*.5),s);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.frustumCulled=false;scene.add(m)}
B.mesh(solidM);

/* ---------- 灯り ---------- */
{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(PT.p,3));g.setAttribute('c',new T.Float32BufferAttribute(PT.c,4));g.setAttribute('s',new T.Float32BufferAttribute(PT.s,1));
 const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:UU,vertexShader:`attribute vec4 c;attribute float s;varying vec4 vC;uniform float uPx,uNi,uTun;void main(){vec4 p=viewMatrix*vec4(position,1.);float d=-p.z;gl_Position=projectionMatrix*p;float z=s*uPx/max(d,1.);gl_PointSize=clamp(z,2.,uPx*.22);float a=mix(1.,uNi,c.a)*min(1.,z/2.+.25);vC=vec4(c.rgb,a*exp(-d/7000.)*.62*smoothstep(2.,14.,d));}`,fragmentShader:`varying vec4 vC;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float k=1.-r;gl_FragColor=vec4(vC.rgb*vC.a*(k*k*k*.7+smoothstep(.22,.05,r)*.9),1.);}`}));m.frustumCulled=false;scene.add(m)}

SKY.hiru=skA[0];SKY.sora=skA[1];SKY.yoru=skA[1];
/* ---------- 車の置き場 ---------- */
const PAINT=[['#7ea33c','#d8d6cf','#39424f'],['#1c4fa8','#c9ccd2','#8d1420'],['#e0a80f','#b8161c','#20242c'],['#e9e9e4','#c0392b','#e6c23a'],['#ecece8'],['#142a78','#c9c7bd','#a3261c'],['#b80c14','#e3b912','#ece9e2'],['#b4bac1','#1f5a3c','#a8141c'],['#d8560e','#1d3f7a','#d9b21a'],['#0a9c94']];
const BK_=()=>CO.id+(G.lv?'':'e.'),WK_=()=>CO.id+['e.','','h.'][G.lv];   // 記録は、コースと難易度ごと
const NAMES=['タカセ','ミナト','クロイ','シラセ','ハヤミ'];
const store={get(k,d){try{return JSON.parse(localStorage.getItem('shuto.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('shuto.'+k,JSON.stringify(v))}catch{}}};
Object.assign(G,{st:'menu',pick:Math.min(CD.length-1,store.get('pick',0)),time:store.get('time','yuu'),mode:'race',t:0,cars:[],siren:store.get('siren',true),lv:store.get('lv',1),sound:store.get('sound',true),music:store.get('music',true)});
const mkRacer=(k,paint,name,ai)=>{const c=new(k===BK?Bike:Car)(k,paint);scene.add(c.g);return{c,k,d0:CD[k],name,ai,s:0,d:0,v:0,w:0,yw:0,yr:0,aim:0,dl:0,ay:0,pw:0,sl:0,va:0,st:0,dr:0,boost:0,hist:[],lane:0,think:0,skill:1,push:0,tr:[]}};
let me=null,ghost=null,rec=null;
const clearCars=()=>{for(const r of G.cars)scene.remove(r.c.g);G.cars=[];if(ghost){scene.remove(ghost.c.g);ghost=null}};
function setup(mode){clearCars();G.mode=mode;G.t=G.rt=0;G.cd=0;G.fin=false;G.res=null;G.sp=[];me=mkRacer(G.pick,null,'君',false);G.cars=[me];
 if(mode==='race'){const o=[];for(let i=0;i<5;i++){const k=i===4&&G.pick!==BK?BK:(G.pick+1+i)%BK,p=PAINT[k].filter(x=>!(k===G.pick&&x===CD[k].paint));const r=mkRacer(k,p[(i/CD.length|0)%p.length===0&&k!==G.pick?0:(1+i)%p.length],NAMES[i],true);r.skill=[1.015,1.0,.985,.965,.945][i]*CO.sk*[CO.ez,1,CO.hd][G.lv];o.push(r)}
  o.forEach((r,i)=>{r.s=START-8-i*8;r.d=(i%2?1:-1)*HW*.42;r.lane=r.d});G.cars.push(...o);me.s=START-8-5*8;me.d=HW*.42}
 else{me.s=START-10;me.d=0;const b=store.get(BK_()+'ghost',null);if(b&&CD[b.k]&&b.p?.length>9){ghost=mkRacer(b.k,'#9fd8ff','前の自分',true);ghost.p=b.p;ghost.c.g.visible=true;ghost.c.m.transparent=true;ghost.c.m.fragmentShader=bodyF.replace('void main(){','void main(){if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<.5)discard;')}}
 rec=[];for(const r of G.cars){r.v=0;place(r,0)}snapCam();G.rank=G.cars.length;wrong=0}
/* ---------- 走り：前後のタイヤの力、重さ、向きの勢い ---------- */
const inp={gas:false,brk:false,st:0,kst:0,drift:false,joy:0,gasT:-9,lift:-9};let wrong=0,clock=0;
const AX=1.2,BX=1.3,KZ2=1.7,WALL=.15;   // 重心から前輪・後輪まで、回りにくさ
const sat=a=>Math.sin(1.5*Math.atan(12.4*a));   // タイヤの力：約8度で最大、それを超えると少し抜ける
const half=(r,y=r.yw)=>r.c.q.W/2*Math.abs(Math.cos(y))+r.c.q.L*.47*Math.abs(Math.sin(y));
const LIM=r=>HW-Math.min(half(r),r.c.q.W/2+.9)+WALL-.12;
const toRoad=r=>{const c=Math.cos(r.yw),s=Math.sin(r.yw);return[r.v*c-r.w*s,r.v*s+r.w*c]};   // 道に沿う速さ、横へ動く速さ
const fromRoad=(r,t,n)=>{const c=Math.cos(r.yw),s=Math.sin(r.yw);r.v=t*c+n*s;r.w=-t*s+n*c};
const cornerV=(r,k)=>Math.sqrt(CO.A*r.d0.grip/Math.max(Math.abs(k),1e-4));
function needBrake(r,f){let ex=0;for(let o=0;o<CO.see;o+=5){const vc=cornerV(r,kap(r.s+o))*f,vm=Math.sqrt(vc*vc+2*CO.brk*.62*o);ex=Math.max(ex,r.v-vm)}return ex}
function drive(r,dt){const S=r.d0,go=r.gas&&!G.lock,ai=r.ai;const top=S.top*CO.top*(ai?r.skill*r.rub:1)+(r.slip?3.5:0)+(r.boost>0?CO.bst:0);
 if(r.boost>0)r.boost-=dt;
 let ax=go?S.acc*CO.acc*(1-Math.pow(Math.min(r.v/top,1.4),2.2))*(r.boost>0?1.5:1):-(CO.coast+r.v*.045);if(r.brk)ax=-CO.brk;
 r.ab=0;if(!ai&&CO.auto&&go&&!G.fin){const e=needBrake(r,(r.dr?1.32:CO.ab[G.lv]));if(e>0){r.ab=Math.min(1,e/3);ax=Math.min(ax,ax*(1-r.ab)-CO.brk*.8*r.ab)}}   // 峠だけ：曲がりきれない速さなら、少しだけ手伝って落とす
 if(G.lock){r.v=0;r.w=r.yr=0;ax=0}
 r.pw=lerp(r.pw||0,ax,1-Math.exp(-dt*9));   // 力の立ち上がり
 // ドリフト：きついカーブの中で、いっぱいまで切ったまま、アクセルを一瞬（0.2秒まで）離して踏み直す
 if(!ai){const sg=Math.sign(r.st),k=kap(r.s);if(!r.dr&&r.v>CO.dmin*1.2&&Math.abs(r.st)>.8&&Math.max(k*sg,kap(r.s+r.v*.35)*sg)>CO.dn&&(r.kick>0||inp.drift&&go)){r.dr=sg;r.drT=0;r.ch=0;r.kick=0;r.low=r.off=0}
  if(r.dr){r.drT+=dt;const f=r.st*r.dr;if(k*r.dr>CO.dk)r.ch+=dt*(.75+.5*Math.max(f,0));r.low=f<.12?(r.low||0)+dt:0;r.off=go?0:(r.off||0)+dt;
   if(f<-.5||r.low>.4||r.off>.55||r.v<CO.dmin*.6||r.brk){const c=Math.min(r.ch,3);if(c>.7&&r.off<.5){r.boost=(.45+c*.5)*S.drift;ev('boost',c)}r.dr=0;r.off=0;r.low=0}}}
 const A=CO.A*S.grip*(ai?1.3:CO.gp&&!r.dr?CO.gp[G.lv]:1),n=4,h=dt/n;let slf=0,slr=0,ay=0;r.w??=0;r.yr??=0;
 for(let i=0;i<n;i++){const k=kap(r.s),u=Math.max(r.v,4),be=Math.atan2(r.w,u),dir=r.yw+be;let rt;   // 目標の「向きの変わる速さ」
  if(ai)rt=k*r.v+clamp((r.aim-dir)*2.6,-.7,.7);
  else{const free=1-.72*Math.min(1,Math.abs(r.st));rt=k*r.v*CO.ff+r.st*Math.min(CO.yaw,.80*A/u)*Math.min(1,r.v/9)-dir*free*CO.cen;const ov=Math.abs(dir)-Math.min(CO.dmax,CO.lat/u);if(ov>0)rt-=Math.sign(dir)*ov*7;if(G.fin)rt=k*r.v+clamp((clamp(-r.d*.03,-.1,.1)-dir)*2.6,-.7,.7)}
  const vf=Math.atan2(r.w+AX*r.yr,u),af=clamp(.115*u*rt/A*(1+.35*Math.abs(u*rt/A))+.10*(rt-r.yr),-.21,.21);const dl=clamp(vf+af,-.55,.55);r.dl=dl;
  const lf=clamp(.52-r.pw*.0085,.36,.66),pwr=go&&S.rwd?clamp(r.pw/16,0,.5)*S.rwd:0;   // 前と後ろの荷重。踏むと後ろ、離すと前へ移る
  const aF=dl-vf,aR=-Math.atan2(r.w-BX*r.yr,u);const F=A*lf*sat(aF),R=A*(1-lf)*sat(aR)*Math.sqrt(1-pwr*pwr)*(r.dr?.90:1.22);ay=F+R;
  let yd=(AX*F-BX*R)/KZ2-r.yr*.8;
  if(!r.dr&&r.v>5){const m=clamp((Math.abs(be)-.09)/.09,0,1);if(m>0)yd+=(ay/u+5*be-r.yr)*11*m}   // 流していないときは、尻が出かけたら後ろのタイヤが踏ん張って戻す
  if(r.dr){const bt=-r.dr*(.27+.24*Math.max(0,r.st*r.dr))*Math.sqrt(S.drift)*CO.da;yd+=(ay/u+4.2*(be-bt)-r.yr)*9;{const f=r.st*r.dr,want=u*(k*r.v*.97+r.dr*(f-.45)*CO.yaw*.42-dir*CO.cen*.9);ay=lerp(ay,clamp(want,-A*1.08,A*1.08),.88)}if(go)r.v+=CO.acc*.22*h}   // 流しているあいだの当て舵の手伝い
  r.w+=(ay-r.yr*r.v)*h;r.v+=(r.pw-(Math.abs(F*Math.sin(dl))-r.yr*r.w*Math.sign(1))*CO.scrub)*h;r.yr+=yd*h;
  if(r.v<7){const q=Math.exp(-h*14*(1-r.v/7));r.w*=q;r.yr=lerp(rt,r.yr,q)}
  if(r.v<0)r.v=0;const[vt,vn]=toRoad(r),ds=vt/(1-clamp(k*r.d,-.45,.45));r.s+=ds*h;r.d+=vn*h;r.yw+=(r.yr-k*ds)*h;
  if(r.yw>1.1||r.yw<-1.1){r.yw=clamp(r.yw,-1.1,1.1);r.yr*=.5}
  slf=Math.max(slf,Math.abs(aF));slr=Math.max(slr,Math.abs(aR))}
 r.ay=ay;r.sl=clamp((Math.max(slf*.8,slr)-(r.dr?.085:.215))/.16,0,1)*Math.min(1,r.v/9);r.va=r.yw+Math.atan2(r.w,Math.max(r.v,4));
 wall(r,dt);if(r.s>TOTAL-CO.end){r.s=TOTAL-CO.end;r.v=r.w=r.yr=0}}
/* 壁：当たった角を押し返す。勢いは返さず、向きと速さが変わる */
function wall(r,dt){const lim=LIM(r);r.wall=0;if(Math.abs(r.d)<=lim){r.was=false;return}const w=Math.sign(r.d);r.wall=w;let[t,n]=toRoad(r);const hit=Math.max(0,n*w);r.d=w*Math.max(lim,Math.abs(r.d)-Math.max(.02,(Math.abs(r.d)-lim)*.5));if(Math.abs(r.d)>lim+.18)r.d=w*(lim+.18);
 if(hit>0){const e=.22,j=hit*(1+e);n-=w*j;t=Math.max(t*.35,t-Math.min(j*.32,t*.15));const nose=r.yw*w>0?1:-1;   // 鼻先から当たれば鼻が、尻から当たれば尻が離れる
  r.yr-=w*nose*Math.min(1.7,hit*.17+Math.abs(r.yw)*.9);fromRoad(r,t,n);
  if(hit>.45){r.hx=(r.hx||0)-w*Math.min(1.6,hit*.22);r.hz=(r.hz||0)+Math.min(1.2,hit*.12);if(!r.ai&&!(r.was&&hit<1.6)){ev('kabe',hit,w);if(hit>4&&r.dr)r.dr=0}}}
 else{r.v-=Math.min(r.v*CO.ws[0],CO.ws[1])*dt}
 r.was=true}
function think(r,dt){r.gas=true;r.brk=false;const gap=me.s-r.s;r.rub=clamp(1+gap/CO.rub,G.lv===0?.80:G.lv===2?.97:.93,G.lv===0?1:1.05)*(G.fin?.9:1);const f=r.skill*r.rub;
 if(CO.auto){const e=needBrake(r,CO.aib*f);if(e>0){r.gas=false;r.brk=e>1.5}}
 else{const k=Math.max(...[0,40,90].map(o=>Math.abs(kap(r.s+o))));const vm=Math.sqrt(26/Math.max(k,.0026))*.92,cor=Math.max(r.d0.top*.76,Math.min(vm,99));if(r.v>cor*f)r.v-=Math.min(9*dt,r.v-cor*f)}
 const mx=HW-1.9;r.think-=dt;const kk=kap(r.s+CO.see*.5);if(r.think<0){r.think=1.2+Math.random()*2;const base=Math.abs(kk)>CO.k1?Math.sign(kk)*HW*.42:0;r.lane=clamp(base+(Math.random()-.5)*HW*.85,-mx,mx)}
 for(const o of G.cars)if(o!==r){const ds=o.s-r.s;if(ds>0&&ds<CO.gapL&&Math.abs(o.d-r.lane)<2.3){r.lane=o.d>0?o.d-2.9:o.d+2.9;r.think=1}if(ds>0&&ds<8.5&&Math.abs(o.d-r.d)<1.9&&r.v>o.v-.5){r.gas=false;r.brk=ds<6.5}}
 r.lane=clamp(r.lane,-mx,mx);r.aim=clamp((r.lane-r.d)*.05,-.13,.13);r.st=clamp(r.dl*4,-1,1);if(r.s>GOAL+CO.stopA){r.gas=false;r.brk=true}}
/* 車どうし：重さと、当たった場所で、押し合いと向きの変わり方を決める */
function touch(dt){const c=G.cars;for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){const a=c[i],b=c[j],ds=(a.s-b.s)*(1-clamp(kap(a.s)*(a.d+b.d)/2,-.4,.4)),dd=a.d-b.d,L=(a.c.q.L+b.c.q.L)/2*.97,W=half(a)+half(b)-.06;if(Math.abs(ds)>=L||Math.abs(dd)>=W)continue;
  const px=W-Math.abs(dd),ps=L-Math.abs(ds),ma=a.d0.m,mb=b.d0.m,ia=1/ma,ib=1/mb,sd=px<ps*.8;const[at_,an]=toRoad(a),[bt,bn]=toRoad(b);const sg=sd?(dd>=0?1:-1):(ds>=0?1:-1);const rel=(sd?an-bn:at_-bt)*sg;   // 負なら近づいている
  const la=clamp(-ds*.5,-2,2),lb=clamp(ds*.5,-2,2),fix=(sd?px:ps)*Math.min(1,dt*16);
  if(sd){a.d+=sg*fix*ia/(ia+ib);b.d-=sg*fix*ib/(ia+ib)}else{a.s+=sg*fix*ia/(ia+ib);b.s-=sg*fix*ib/(ia+ib)}
  if(rel<0){const J=-rel*(sd?1.28:1.18)/(ia+ib+(sd?(la*la*ia+lb*lb*ib)/KZ2*.5:0)),F=J*(sd?.10:.05);
   if(sd){fromRoad(a,at_-F*ia*Math.sign(at_-bt),an+sg*J*ia);fromRoad(b,bt+F*ib*Math.sign(at_-bt),bn-sg*J*ib);a.yr+=sg*J*ia*la/KZ2*.55;b.yr-=sg*J*ib*lb/KZ2*.55;a.hx=(a.hx||0)+sg*J*ia*.25;b.hx=(b.hx||0)-sg*J*ib*.25}
   else{fromRoad(a,at_+sg*J*ia,an);fromRoad(b,bt-sg*J*ib,bn);const o=clamp(dd*.5,-1,1);a.yr-=sg*J*ia*o/KZ2*.35;b.yr-=sg*J*ib*o/KZ2*.35;a.hz=(a.hz||0)+sg*J*ia*.12;b.hz=(b.hz||0)-sg*J*ib*.12}
   if((a===me||b===me)&&-rel>.5&&(!G.tc||clock-G.tc>.14)){G.tc=clock;const o=a===me?b:a;ev('bump',-rel*(o.d0.m/(me.d0.m+o.d0.m))*2,Math.sign(o.d-me.d))}}
  for(const r of[a,b]){const l=LIM(r)+.1;r.d=clamp(r.d,-l,l)}}}
const FR={};const mB=new T.Matrix4(),vX=new T.Vector3(),vY=new T.Vector3(),vZ=new T.Vector3();
function place(r,dt){fr(r.s,FR);const p=[FR.x-FR.fz*r.d,FR.y,FR.z+FR.fx*r.d],a=r.yw||0,c=Math.cos(a),s=Math.sin(a);
 vZ.set(FR.fx*c-FR.fz*s,FR.sl*c,FR.fz*c+FR.fx*s).normalize();vX.set(FR.fz*c+FR.fx*s,0,-FR.fx*c+FR.fz*s).normalize();vY.crossVectors(vZ,vX);mB.makeBasis(vX,vY,vZ);r.c.g.quaternion.setFromRotationMatrix(mB);r.c.g.position.set(p[0],p[1]+.01,p[2]);
 r.c.pm.uniforms.uF.value.copy(vZ);r.c.m.uniforms.uF.value.copy(vZ);r.c.m.uniforms.uR.value.copy(vX);r.c.pm.uniforms.uR.value.copy(vX);
 // ばねと油：横の力で外へ傾き、加速で尻が沈み、ぶつかると揺れる
 const S=r.d0.soft||1,g=CO.A/20;const tr=clamp((r.ay||0)/g*.0034*S,-.085,.085),tp=clamp(-(r.pw||0)*.0030*S,-.045,.05);r.rl??=0;r.pt??=0;r.rv??=0;r.pv??=0;r.by??=0;r.bv??=0;
 r.rv+=(r.hx||0)*1.1;r.pv+=(r.hz||0)*.5;r.hx=r.hz=0;const h=Math.min(dt,.03);r.rv+=((tr-r.rl)*150-r.rv*9)*h;r.rl=clamp(r.rl+r.rv*h,-.14,.14);r.pv+=((tp-r.pt)*170-r.pv*10)*h;r.pt=clamp(r.pt+r.pv*h,-.09,.09);
 const nz=r.v>3?(Math.sin(r.s*.9+r.k)+Math.sin(r.s*2.3)*.6+(r.wall?Math.sin(r.s*7)*2:0))*.05*Math.min(1,r.v/30):0;r.bv+=((-r.by)*260-r.bv*12+nz*20)*h;r.by+=r.bv*h;if(r.c.pose)r.c.pose(r,dt);else{r.c.b.rotation.set(r.pt,0,r.rl);r.c.b.position.y=.012+clamp(r.by,-.03,.03)}
 r.c.upd(dt,r.v,clamp((r.dl||0)*1.5,-.6,.6)/.42,r.brk||r.ab>.25||(!r.gas&&r.v>3),r.s,0);const f=r.c.fl[0];f.scale.setScalar(r.boost>0?1.0+Math.random()*.7:.01)}
/* タイヤの跡 */
const SKN=420,skP=new Float32Array(SKN*18),skC=new Float32Array(SKN*24),skG=new T.BufferGeometry();skG.setAttribute('position',new T.BufferAttribute(skP,3));skG.setAttribute('color',new T.BufferAttribute(skC,4));const skM=new T.Mesh(skG,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide}));skM.frustumCulled=false;skM.renderOrder=1;scene.add(skM);let skI=0;
function skid(r){const on=r.sl>.25&&r.v>6;if(!on){r.sk=null;return}const c=Math.cos(r.yw),s=Math.sin(r.yw),z=r.c.q.wz[0],P=[-1,1].map(q=>{const x=q*r.c.q.tr;return pt(r.s+z*c-x*s,r.d+z*s+x*c,.022)});if(r.sk){const dx=P[0][0]-r.sk.P[0][0],dz=P[0][2]-r.sk.P[0][2];if(dx*dx+dz*dz<.5)return;const l=Math.hypot(dx,dz),nx=-dz/l*.1,nz=dx/l*.1,a=clamp(r.sl*.75,0,.6);if(l<9)for(let q=0;q<2;q++){const A=r.sk.P[q],B=P[q],o=skI*18,k=skI*24;skI=(skI+1)%SKN;[[A,1,r.sk.a],[A,-1,r.sk.a],[B,-1,a],[A,1,r.sk.a],[B,-1,a],[B,1,a]].forEach(([v,m,al],i)=>{skP[o+i*3]=v[0]+nx*m;skP[o+i*3+1]=v[1];skP[o+i*3+2]=v[2]+nz*m;skC[k+i*4+3]=al})}skG.attributes.position.needsUpdate=skG.attributes.color.needsUpdate=true;r.sk={P,a}}else r.sk={P,a:0}}

/* ---------- テールの尾・火花・煙 ---------- */
const TRN=11;const trG=new T.BufferGeometry(),trP=new Float32Array(6*2*TRN*6*3),trC=new Float32Array(6*2*TRN*6*3);trG.setAttribute('position',new T.BufferAttribute(trP,3));trG.setAttribute('color',new T.BufferAttribute(trC,3));const trM=new T.Mesh(trG,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));trM.frustumCulled=false;scene.add(trM);
const tv=new T.Vector3();
function trails(){let o=0;trC.fill(0);trP.fill(0);const ni=.03+.97*Math.max(ENV.uNi.value,ENV.uTun.value*.9);G.cars.forEach((r,ci)=>{if(ci>5)return;r.c.g.updateMatrixWorld(true);const cur=r.c.tl.map(t=>tv.setFromMatrixPosition(t.matrixWorld).toArray());if(r.v>2)r.tr.unshift(cur);if(r.tr.length>TRN+1)r.tr.length=TRN+1;const on=clamp((r.v-14)/30,0,1)*ni*(r.boost>0?1.7:.55)*(r===me?.55:1)*(r.c.m.uniforms.uBr.value*.6+1);
  for(let q=0;q<2;q++)for(let i=0;i<TRN;i++){const a=r.tr[i],b=r.tr[i+1],ix=o;o+=18;if(!a||!b)continue;const A=a[q],E=b[q],w0=.045*(1-i/TRN),w1=.045*(1-(i+1)/TRN),c0=on*(1-i/TRN)**1.5*.62,c1=on*(1-(i+1)/TRN)**1.5*.62;const V=[[A,-w0,c0],[A,w0,c0],[E,w1,c1],[A,-w0,c0],[E,w1,c1],[E,-w1,c1]];V.forEach((v,j)=>{trP[ix+j*3]=v[0][0];trP[ix+j*3+1]=v[0][1]+v[1];trP[ix+j*3+2]=v[0][2];trC[ix+j*3]=v[2];trC[ix+j*3+1]=v[2]*.06;trC[ix+j*3+2]=v[2]*.03})}});trG.attributes.position.needsUpdate=trG.attributes.color.needsUpdate=true}
class Pool{constructor(n,add){this.n=n;this.i=0;this.o=[];for(let i=0;i<n;i++){const m=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));m.visible=false;scene.add(m);this.o.push({m,l:0,v:new T.Vector3()})}}
 put(p,v,l,s,g,c,a,gr=0){const e=this.o[this.i=(this.i+1)%this.n];e.m.position.set(...p);e.v.set(...v);e.l=e.L=l;e.s=s;e.g=g;e.a=a;e.gr=gr;e.m.material.color.setRGB(...c);e.m.visible=true}
 step(dt){for(const e of this.o)if(e.l>0){e.l-=dt;if(e.l<=0){e.m.visible=false;continue}e.v.y-=e.gr*dt;e.m.position.addScaledVector(e.v,dt);const t=1-e.l/e.L;e.m.scale.setScalar(e.s+e.g*t);e.m.material.opacity=e.a*(1-t)}}}
const spark=new Pool(70,true),smoke=new Pool(46,false);
function fx(r,dt){const f=fr(r.s,{});const vel=r.v*.8;if(r.wall&&r.v>12)for(let i=0;i<2;i++){const p=pt(r.s+(Math.random()-.7)*3,r.wall*(HW+.12),.4+Math.random()*.4);spark.put(p,[f.fx*vel*.6+(Math.random()-.5)*8+f.fz*r.wall*4,2+Math.random()*4,f.fz*vel*.6+(Math.random()-.5)*8-f.fx*r.wall*4],.35+Math.random()*.3,.16,.05,[1,.72,.3],1,12)}
 if(r.sl>.45&&r.v>CO.dmin*.6&&Math.random()<dt*70*r.sl){const sd=Math.random()<.5?-1:1;const g=mix3(ENV.uMd.value,.35,.5+.35*(1-ENV.uNi.value));smoke.put(pt(r.s-1.6*Math.cos(r.yw)-sd*.7*Math.sin(r.yw),r.d+sd*.75-1.5*Math.sin(r.yw),.3),[f.fx*vel*.72,1.0,f.fz*vel*.72],.8,.6,3.2,g,r.dr?.34:.18)}
 const bs=r.c.fl[0];bs.visible=r.boost>0}
const mix3=(c,a,b)=>[c.r*a+b*.9,c.g*a+b*.9,c.b*a+b*.95];
/* 風の筋 */
const WN=44,wG=new T.BufferGeometry(),wP=new Float32Array(WN*6),wd=Array.from({length:WN},()=>({a:Math.random()*6.28,r:3.4+Math.random()*4.5,z:Math.random()*60}));wG.setAttribute('position',new T.BufferAttribute(wP,3));const wM=new T.LineSegments(wG,new T.LineBasicMaterial({color:0xcfe4ff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));wM.frustumCulled=false;scene.add(wM);
function wind(dt){const v=me.v;wM.material.opacity=clamp((v-52*CO.top)/60,0,.32)+(me.boost>0?.28:0);if(wM.material.opacity<=0){wM.visible=false;return}wM.visible=true;const c=cam.position,f=cam.getWorldDirection(vZ),x=vX.crossVectors(f,vY.set(0,1,0)).normalize(),y=vY.crossVectors(x,f);wd.forEach((w,i)=>{w.z-=v*1.6*dt;if(w.z<2){w.z=60+Math.random()*10;w.a=Math.random()*6.28}const a=Math.cos(w.a)*w.r,b=Math.sin(w.a)*w.r;for(let j=0;j<2;j++){const z=w.z+j*(2+v*.05);wP[i*6+j*3]=c.x+f.x*z+x.x*a+y.x*b;wP[i*6+j*3+1]=c.y+f.y*z+x.y*a+y.y*b;wP[i*6+j*3+2]=c.z+f.z*z+x.z*a+y.z*b}});wG.attributes.position.needsUpdate=true}
/* ---------- カメラ ---------- */
const cs={yaw:0,sh:0,fov:60,x:0,xv:0,ax:0};const port=()=>innerHeight>innerWidth;
function camAt(dt,snap){const v=me.v,big=me.c.q.H>1.6;const F=fr(me.s+CO.cy,{});const ya=Math.atan2(F.fx,F.fz)-(me.va*.62+me.yw*.22);let dy=ya-cs.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));cs.yaw+=dy*(snap?1:1-Math.exp(-dt*CO.cl));const sx=Math.sin(cs.yaw),cz=Math.cos(cs.yaw);const P=me.c.g.position;cs.ax=lerp(cs.ax,me.pw,snap?1:1-Math.exp(-dt*3.2));
 const back=(port()?7.4:6.4)+(big?1.4:me.c.q.bike?-1.15:.2)+clamp(v/76,0,1.2)*.6+clamp(cs.ax*.055,-.75,.6)+(me.boost>0?.5:0);cs.bk=lerp(cs.bk||back,back,snap?1:1-Math.exp(-dt*5));const h=(big?3.0:me.c.q.bike?1.95:2.2)+(port()?.45:0);
 cs.xv+=(-cs.x*160-cs.xv*13)*dt;cs.x+=cs.xv*dt;
 cam.position.set(P.x-sx*cs.bk-cz*cs.x,P.y+h,P.z-cz*cs.bk+sx*cs.x);const lim=HW-.6;const f=fr(me.s-cs.bk*.94,{});const dd=(cam.position.x-f.x)*-f.fz+(cam.position.z-f.z)*f.fx;if(Math.abs(dd)>lim){const e=dd-Math.sign(dd)*lim;cam.position.x+=f.fz*e;cam.position.z-=f.fx*e}const g=f.y+1.2;if(cam.position.y<g)cam.position.y=g;
 cs.sh=Math.max(0,cs.sh-dt*2.6);const j=cs.sh*cs.sh*.10+(v>60?(v-60)*.0006:0)+me.sl*.006;cam.position.x+=(Math.random()-.5)*j;cam.position.y+=(Math.random()-.5)*j;
 const A=fr(me.s+CO.look,{});cam.up.set(0,1,0);cam.lookAt(lerp(P.x+sx*16,A.x-A.fz*me.d*.75,.32),lerp(P.y+(port()?.9:1.15)+A.sl*0,A.y+1.15,.45),lerp(P.z+cz*16,A.z+A.fx*me.d*.75,.32));cam.rotateZ(clamp(-(me.ay||0)/CO.A*.026,-.035,.035));
 const fv=(port()?68:54)+clamp((v-CO.fv0)/46,0,1.3)*13+(me.boost>0?6:0);cs.fov=lerp(cs.fov,fv,snap?1:Math.min(1,dt*3.5));cam.fov=cs.fov;cam.updateProjectionMatrix()}
const snapCam=()=>camAt(.016,true);
function orbit(t){const P=me.c.g.position,a=CO.orb?CO.orb(t):t*.32+2.6,F=fr(me.s,{}),b=Math.atan2(F.fx,F.fz)+a;const big_=me.c.q.H>2?1.22:1,r=(port()?10.5:8.6)*big_;cam.position.set(P.x+Math.sin(b)*r,P.y+1.75+.35*Math.sin(t*.4),P.z+Math.cos(b)*r);const f=pt(me.s,0,0);cam.fov=port()?46:34;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(P.x,P.y+(port()?-.35:.55),P.z);const w0=innerWidth,h0=innerHeight;if(port())cam.clearViewOffset();else cam.setViewOffset(w0,h0,w0*.24,0,w0,h0)}
/* ---------- 進行 ---------- */
const CP=CO.cp;
const fmt=t=>{const m=t/60|0,s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2)};
function ev(k,x,w){if(k==='kabe'){snd.wall(x,w,me.v);cs.sh=Math.min(1,cs.sh+.18+x*.07);cs.xv+=w*Math.min(3.2,x*.38);if(x>2.5)navigator.vibrate?.(30)}if(k==='bump'){cs.sh=Math.min(1,cs.sh+.15+x*.07);cs.xv+=(w||0)*Math.min(2.4,x*.3);snd.hit(x);if(x>2)navigator.vibrate?.(30)}if(k==='boost'){snd.boost();say(x>2?'ロングドリフト！':'ドリフト！','#7fe3ff')}}
function start(mode){setup(mode);cam.clearViewOffset();cam.aspect=innerWidth/innerHeight;G.st='run';G.lock=true;G.cd=3.6;inp.gas=false;inp.touch=false;inp.joy=inp.hold=inp.keep=0;act=null;$('#joy').className='';document.body.className='run '+mode+(me.c.be?' pat':'');snapCam();ui.start();snd.music(true)}
function step(dt){clock+=dt;W.uT.value=clock;
 if(G.st==='menu'){if(me.c.be)me.c.lamp=true;place(me,dt);orbit(clock);CO.tick?.(me);trM.visible=false;wM.visible=false;return}trM.visible=true;
 if(G.st==='pause')return;
 if(G.lock){const a=Math.ceil(G.cd-.6);G.cd-=dt;const b=Math.ceil(G.cd-.6);if(b!==a&&b>0&&b<4){big(b);snd.beep(440)}if(G.cd<=.6&&G.cd+dt>.6&&true){G.lock=false;big('GO！',1);snd.beep(880);if(inp.gas&&clock-inp.gasT<.55){me.v=9*CO.top;me.boost=.7;say('いいスタート','#ffd34d')}}}
 if(!G.lock){G.rt+=dt;if(!G.fin)G.t+=dt}
 // 入力
 if(!G.fin||me.s<GOAL+260){}
 const ks=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);inp.kst+=(ks-inp.kst)*(1-Math.exp(-dt*(ks?7:12)));
 if(!inp.touch&&inp.hold>0&&(inp.hold-=dt)<=0)inp.joy=0;
 const gas=inp.touch||keys.ArrowUp||keys.KeyW||keys.Space;const was=me.gas;let ss=clamp(inp.joy+inp.kst,-1,1);
 if(G.fin){me.gas=me.s<GOAL+CO.stopA*.55;me.brk=me.s>GOAL+CO.stopA*.72;ss=0;me.dr=0}else if(G.auto){me.gas=true;me.brk=false;ss=G.auto(me)}
 else{me.gas=!!gas;me.brk=!!(keys.ArrowDown||keys.KeyS)}if(G.lv===0&&!G.fin&&!G.auto){me.gas=!me.brk;const j=ss,mx=HW-me.c.q.W/2-CO.am,k=kap(me.s+CO.look*.6);ss=clamp(k*me.v*CO.az-(me.d-(Math.abs(j)>.12?j*mx:0))*CO.ad-me.yw*CO.ay,-1,1)}
 if(me.gas&&!was)inp.gasT=clock;if(!me.gas&&was){inp.lift=clock;inp.lf=(inp.full||0)>.4?Math.sign(ss):0}inp.full=me.gas&&Math.abs(ss)>.9?(inp.full||0)+dt:0;me.kick=(me.kick||0)-dt;if(me.gas&&!was&&clock-inp.lift<.2&&inp.lf&&ss*inp.lf>.9&&!G.lock&&G.lv)me.kick=.12;inp.drift=!!(keys.ShiftLeft||keys.ShiftRight||G.adrift);
 me.st+=clamp(ss-me.st,-dt*9,dt*9)*(1-Math.exp(-dt*22))/Math.max(1-Math.exp(-dt*22),.01)*.9;
 me.slip=false;for(const o of G.cars)if(o!==me){const ds=o.s-me.s;if(ds>5&&ds<34&&Math.abs(o.d-me.d)<1.5&&me.v>CO.slip)me.slip=true}
 for(const r of G.cars){if(r.ai)think(r,dt);const s0=r.s;drive(r,dt);if(!r.ft&&r.s>=GOAL){r.ft=G.rt-(r.s-GOAL)/Math.max(r.v,1)}}
 touch(dt);
 const tn=closed(me.s-cs.bk+3)?1:0;ENV.uTun.value+=(tn-ENV.uTun.value)*Math.min(1,dt*5);
 for(const r of G.cars){if(r.c.be)r.c.lamp=r!==me||G.siren;place(r,dt);fx(r,dt);if(r===me||r.sl>.4)skid(r)}
 if(ghost){const f=G.t*5,i=f|0,p=ghost.p;if(!G.lock&&i<p.length/3-1){const l=f-i,g=j=>lerp(p[i*3+j],p[i*3+3+j],l);const s=g(0)/10;ghost.v=(s-ghost.s)/dt;ghost.s=s;ghost.d=g(1)/100;ghost.yw=g(2)/100}else if(G.lock){ghost.s=me.s;ghost.d=0}else ghost.c.g.visible=false;ghost.gas=true;place(ghost,dt);if(Math.abs(ghost.s-me.s)<5)ghost.c.g.visible=false;else if(i<p.length/3-1)ghost.c.g.visible=true}
 if(G.mode==='ta'&&!G.fin&&!G.lock&&rec.length/3<=G.t*5)rec.push(Math.round(me.s*10),Math.round(me.d*100),Math.round(me.yw*100));
 const ord=[...G.cars].sort((a,b)=>(a.ft&&b.ft)?a.ft-b.ft:a.ft?-1:b.ft?1:b.s-a.s);G.ord=ord;const rk=ord.indexOf(me)+1;if(rk<G.rank&&!G.lock&&!G.fin&&G.t>1.5)say(rk===1?'トップ！':rk+'位に上がった','#ffd34d');G.rank=rk;
 CP.forEach(([s,n],i)=>{if(!G.sp[i]&&me.s>=s){G.sp[i]=G.t;const b=store.get(BK_()+'best.'+me.k,null);const df=b?.sp?.[i]?G.t-b.sp[i]:null;if(G.mode==='ta')say(n+'　'+fmt(G.t)+(df===null?'':'　'+(df<0?'−':'+')+Math.abs(df).toFixed(2)),df===null||df<0?'#8dffb0':'#ff9a8a',2.4)}});
 if(!G.fin&&me.ft){G.fin=true;G.t=me.ft;finish()}
 CO.tick?.(me);trails();spark.step(dt);smoke.step(dt);camAt(dt);wind(dt);ui.tick(dt)}
function finish(){const t=me.ft;const R={t,rank:G.rank,mode:G.mode};if(G.mode==='ta'){const b=store.get(BK_()+'best.'+me.k,null);R.old=b?.t;if(!b||t<b.t){store.set(BK_()+'best.'+me.k,{t,sp:G.sp});R.new=true}const g=store.get(BK_()+'ghost',null);if(!g||t<g.t)store.set(BK_()+'ghost',{k:me.k,t,p:rec})}else{const w=store.get(WK_()+'win',{});const o=w[me.k];if(!o||G.rank<o)w[me.k]=G.rank;store.set(WK_()+'win',w)}G.res=R;snd.fin(G.mode==='race'?G.rank===1:R.new);big(G.mode==='race'?(G.rank===1?'優勝！':G.rank+'位'):'ゴール！',2.6);G.resT=clock+2.6}
/* ---------- 音 ---------- */
const LOOP=4770253/44100;
const snd=(()=>{let ac,ma,fxb,nb,eng=null,riv,wd,sq,mg,ms=null,ech,ek=-1,buf={},gear=1,cut=0,pg=true,want=false,raw=null,wt=0,sc=null,hb,md,si=null;const B=['l','h'];
 const NM=CD.map(c=>c.id),BASE=[[100,210],[150,330],[130,300],[110,245],[155,350],[135,310],[250,640],[145,380],[110,290],[190,430]],CYL=[30,20,30,30,20,20,10,20,15,30],RED=[7000,8200,9200,7800,8400,7600,8600,8800,6300,13200];
 const get=async(n,f)=>{if(buf[n])return buf[n];const a=await again(()=>fetch(f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}));return buf[n]=await new Promise((r,j)=>{const p=ac.decodeAudioData(a,r,j);p?.catch?.(j)})};
 const loop=(b,dst,g=0)=>{const s=ac.createBufferSource(),v=ac.createGain();s.buffer=b;s.loop=true;v.gain.value=g;s.connect(v);v.connect(dst);s.start(0,Math.random()*b.duration*.8);return{s,v}};
 const init=()=>{if(ac)return;ac=window.AC_||new(window.AudioContext||window.webkitAudioContext)();ma=ac.createGain();ma.gain.value=G.sound?1:0;const cp=ac.createDynamicsCompressor();cp.threshold.value=-10;cp.ratio.value=6;ma.connect(cp);{const a=ac.createGain(),w=ac.createWaveShaper(),c=new Float32Array(2049);a.gain.value=.4;for(let i=0;i<2049;i++)c[i]=Math.tanh((i/1024-1)*2.5)*.98;w.curve=c;cp.connect(a);a.connect(w);w.connect(ac.destination)}hb=ac.createGain();hb.gain.value=1.5;hb.connect(ma);md=ac.createGain();md.connect(ma);fxb=ac.createGain();fxb.connect(ma);ech=ac.createGain();ech.gain.value=0;const d1=ac.createDelay(.3),d2=ac.createGain();d1.delayTime.value=.071;d2.gain.value=.52;fxb.connect(ech);ech.connect(d1);d1.connect(d2);d2.connect(d1);d1.connect(ma);
  nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=600;f.Q.value=.5;f.connect(fxb);wd=loop(nb,f);wd.f=f;{const v=ac.createGain(),tr=ac.createGain(),lf=ac.createOscillator(),la=ac.createGain();v.gain.value=0;tr.gain.value=.7;lf.type='sawtooth';lf.frequency.value=31;la.gain.value=.3;lf.connect(la);la.connect(tr.gain);lf.start();const fs=[[1250,2.2,1],[2900,3,.8]].map(([q,Q,a])=>{const f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.frequency.value=q;f.Q.value=Q;g.gain.value=a;loop(nb,f,1);f.connect(g);g.connect(tr);return f});tr.connect(v);v.connect(hb);sc={v,fs,lf}}mg=ac.createGain();mg.gain.value=.5;mg.connect(md);
  get('sq','s-squeal.wav').then(b=>sq=loop(b,fxb)).catch(()=>{});for(const n of NM)for(const h of B)get(n+h,`s-eng-${n}-${h}.wav`).catch(()=>{});get('m','kyoku.m4a').then(()=>{if(want)play()}).catch(()=>{})};
 const mk=(k,dst)=>{const lf=ac.createBiquadFilter();lf.type='lowpass';lf.Q.value=.6;lf.connect(dst);return{k,lf,p:B.map(h=>loop(buf[NM[k]+h],lf))}};
 const kill=e=>{if(e)for(const q of e.p)try{q.s.stop()}catch{}};
 const set=(e,rpm,vol,lpf,t)=>{const f=rpm/CYL[e.k],[a,b]=BASE[e.k],x=clamp((f-a*1.05)/(b*.85-a*1.05),0,1);e.p[0].s.playbackRate.setTargetAtTime(clamp(f/a,.25,2.4),t,.025);e.p[1].s.playbackRate.setTargetAtTime(clamp(f/b,.25,2.4),t,.025);e.p[0].v.gain.setTargetAtTime(vol*Math.cos(x*1.571),t,.04);e.p[1].v.gain.setTargetAtTime(vol*Math.sin(x*1.571),t,.04);e.lf.frequency.setTargetAtTime(lpf,t,.05)};
 const GR=[0,15,27,40,53,66,90].map(x=>x*CO.gr);const rpmOf=(k,v,g)=>RED[k]*clamp(.30+.68*(v-GR[g-1]*.62)/(GR[g]*1.02-GR[g-1]*.62),.24,1.02);
 const nz=(l,v,fq,ty='lowpass',f2)=>{if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=nb;const f=ac.createBiquadFilter();f.type=ty;f.frequency.setValueAtTime(fq,t);if(f2)f.frequency.exponentialRampToValueAtTime(f2,t+l);const g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(f);f.connect(g);g.connect(fxb);s.start(t,Math.random());s.stop(t+l)};
 const tone=(f,d,l,ty,v,f2)=>{if(!ac)return;const t=ac.currentTime+d,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+l);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g);g.connect(ma);o.start(t);o.stop(t+l)};
 const stop=()=>{if(ms){const m=ms;ms=null;m.v.gain.setTargetAtTime(0,ac.currentTime,.25);setTimeout(()=>{try{m.s.stop()}catch{}},1200)}};
 const play=()=>{if(!ac||!buf.m||!G.music)return;stop();const s=ac.createBufferSource(),v=ac.createGain();s.buffer=buf.m;s.loop=true;s.loopStart=.1;s.loopEnd=.1+LOOP;s.connect(v);v.connect(mg);s.start(0,.1);ms={s,v}};
 return{init(){init();if(ac.state!=='running')ac.resume()},set(v){G.sound=v;store.set('sound',v);if(ma)ma.gain.value=v?1:0},mus(v){G.music=v;store.set('music',v);if(!v)stop();else if(want)play()},music(v){want=v;if(!ac)return;if(v)play();else stop()},get dbg(){return{ac:ac?.state,buf:Object.keys(buf).length,ms:!!ms,eng:!!eng,gear}},ma:()=>[ac,ma],
  tick(dt=.016){if(!ac||!me)return;const t=ac.currentTime,run=G.st==='run',v=me.v,k=me.k;if(ek!==k&&buf[NM[k]+'l']&&buf[NM[k]+'h']){kill(eng);eng=mk(k,fxb);ek=k;gear=1}
   mg.gain.setTargetAtTime(G.st==='pause'?.2:G.st==='run'?.75:.95,t,.15);if(!eng)return;
   if(gear<6&&v>GR[gear]){gear++;cut=.13;if(me.gas&&run){if(k===1)nz(.28,.16,5200,'bandpass',2200);if(k===2){nz(.05,.30,1500);setTimeout(()=>nz(.06,.22,1100),70)}}}else if(gear>1&&v<GR[gear-1]*.86)gear--;cut-=dt;
   let rpm=rpmOf(k,v,gear);if(G.lock&&run)rpm=me.gas?RED[k]*(.62+.10*Math.sin(t*19)):RED[k]*.17;if(G.st==='menu')rpm=RED[k]*.15;if(me.dr&&me.gas)rpm=Math.min(RED[k],rpm*1.10);
   const gas=me.gas&&cut<=0;const vol=G.st==='pause'?0:G.st==='menu'?.14:(gas?.44:.26);set(eng,rpm,vol,gas?2600+rpm*.5:1500+rpm*.2,t);
   wd.v.gain.setTargetAtTime(run?clamp(v/74,0,1.2)**2*.13:0,t,.1);wd.f.frequency.setTargetAtTime(350+v*9,t,.1);if(sq){sq.v.gain.setTargetAtTime(run&&v>5?me.sl*.34:0,t,.06);sq.s.playbackRate.setTargetAtTime(.82+v*.0035,t,.05)}{const on=run&&me.wall&&v>6,x=clamp(v/70,0,1);sc.v.gain.setTargetAtTime(on?.55+.55*x:0,t,on?.02:.07);sc.fs[0].frequency.setTargetAtTime(900+700*x,t,.05);sc.fs[1].frequency.setTargetAtTime(2300+1300*x,t,.05);sc.lf.frequency.setTargetAtTime(18+34*x,t,.05)}
   ech.gain.setTargetAtTime(ENV.uTun.value*.5,t,.1);
   let n=null,nd=60;if(run)for(const r of G.cars)if(r!==me){const d=Math.hypot(r.s-me.s,(r.d-me.d)*1.5);if(d<nd){nd=d;n=r}}if(n&&buf[NM[n.k]+'l']&&buf[NM[n.k]+'h']){if(riv?.r!==n){kill(riv);const p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();p.connect(fxb);riv=mk(n.k,p);riv.r=n;riv.pan=p}let g=1;while(g<6&&n.v>GR[g])g++;riv.pan.pan?.setTargetAtTime(clamp((n.d-me.d)/6,-.8,.8),t,.05);set(riv,rpmOf(n.k,n.v,g)*(1+clamp((me.v-n.v)*(n.s>me.s?1:-1)/340,-.12,.12)),.26*(1-nd/60)**2,3200,t)}else if(riv)set(riv,3000,0,900,t)},
  siren(){if(!ac||!me)return;const t=ac.currentTime;let g=0,p=0,dp=1;if(G.st==='run'){if(me.c.be){if(G.siren)g=.085}else{const r=G.cars.filter(r=>r.c.be).sort((a,b)=>Math.abs(a.s-me.s)-Math.abs(b.s-me.s))[0];if(r){const x=r.s-me.s,d=Math.hypot(x,(r.d-me.d)*2);g=.075*Math.max(0,1-d/150)**2;p=clamp((r.d-me.d)/7,-.7,.7);dp=1+clamp((me.v-r.v)*(x>0?1:-1)/340,-.1,.1)}}}if(!si){if(g<=0)return;const o=ac.createOscillator(),o2=ac.createOscillator(),sh=ac.createWaveShaper(),f=ac.createBiquadFilter(),h=ac.createBiquadFilter(),v=ac.createGain(),q=ac.createStereoPanner?ac.createStereoPanner():null;o.type='sawtooth';o2.type='square';const c=new Float32Array(513);for(let i=0;i<513;i++)c[i]=Math.tanh((i/256-1)*2.2);sh.curve=c;f.type='bandpass';f.frequency.value=1350;f.Q.value=.6;h.type='lowpass';h.frequency.value=4800;v.gain.value=0;const m=ac.createGain();m.gain.value=.25;o.connect(sh);o2.connect(m);m.connect(sh);sh.connect(f);f.connect(h);h.connect(v);if(q){v.connect(q);q.connect(fxb)}else v.connect(fxb);o.start();o2.start();si={o,o2,v,q}}
   const u=t%7,e=u<2.6?1-(1-u/2.6)**2.2:u<3.9?1:Math.pow(1-(u-3.9)/3.1,1.5),fq=(420+450*e)*dp;si.o.frequency.setTargetAtTime(fq,t,.02);si.o2.frequency.setTargetAtTime(fq*1.004,t,.02);si.v.gain.setTargetAtTime(g*(.6+.4*e)*8,t,.06);si.q?.pan.setTargetAtTime(p,t,.05)},
  beep(f){tone(f,0,.3,'square',.15)},hit(x){nz(.24,Math.min(.7,.2+x*.07),480);nz(.12,Math.min(.6,.25+x*.05),1300,'bandpass')},wall(x,w,v){if(!ac||ac.currentTime<wt)return;const t=ac.currentTime;wt=t+.16;const p=clamp((x-.5)/7,0,1)*.75+clamp(v/70,0,1)*.25,L=.28+p*.75,o=ac.createGain();o.gain.value=x>2.5?.55+.5*p:.46+.2*p;let d=o;if(ac.createStereoPanner){d=ac.createStereoPanner();d.pan.value=w*.45;o.connect(d)}d.connect(hb);if(x>1)for(const[q,z]of[[fxb.gain,1-.72*p-.1],[md.gain,1-.6*p-.1]]){q.cancelScheduledValues(t);q.setTargetAtTime(z,t,.006);q.setTargetAtTime(1,t+.10+.12*p,.13)}const n=(l,g0,ty,f1,f2,Q,at=0)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type=ty;f.Q.value=Q;f.frequency.setValueAtTime(f1,t+at);f.frequency.exponentialRampToValueAtTime(f2,t+at+l);g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(g0,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+l);s.connect(f);f.connect(g);g.connect(o);s.start(t+at,Math.random());s.stop(t+at+l+.02)};n(.05,1.3,'highpass',1400,1400,.5);n(L*.55,1.5,'bandpass',1500,520,.7);if(x>2.5)for(let i=1;i<4;i++)n(.07,.9*p+.25,'bandpass',900+Math.random()*1500,700,1.1,.035*i+Math.random()*.03);for(const[f,a]of[[412,.20],[687,.22],[1130,.20],[1790,.13],[2630,.08]]){const s=ac.createOscillator(),g=ac.createGain();s.type='triangle';s.frequency.value=f*(.94+Math.random()*.12);g.gain.setValueAtTime(a*(.4+p),t);g.gain.exponentialRampToValueAtTime(.001,t+L*(1.2-f/4000));s.connect(g);g.connect(o);s.start(t);s.stop(t+L*1.3)}const s=ac.createOscillator(),g=ac.createGain();s.frequency.setValueAtTime(170,t);s.frequency.exponentialRampToValueAtTime(48,t+.2);g.gain.setValueAtTime(.9*p+.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.24);s.connect(g);g.connect(o);s.start(t);s.stop(t+.26)},boost(){nz(.75,.30,900,'bandpass',4200);tone(170,0,.6,'sawtooth',.08,640)},fin(w){if(!ac)return;const t=ac.currentTime;for(const q of[fxb.gain,md.gain]){q.cancelScheduledValues(t);q.setTargetAtTime(.35,t,.05);q.setTargetAtTime(1,t+(w?2.2:1.3),.5)}const f=(m,d,l,v)=>{const h=440*2**((m-69)/12);tone(h,d,l,'square',v);tone(h*1.003,d,l,'sawtooth',v*.8);tone(h*2,d,l*.7,'triangle',v*.9)};[71,76,79,83].forEach((m,i)=>f(m,i*.11,.45,.42));[76,83,88].forEach(m=>f(m,.44,w?.5:1.6,.30));if(w){[78,85,90].forEach(m=>f(m,.92,.4,.30));[80,83,88,92].forEach(m=>f(m,1.22,1.9,.28))}}}})();
/* ---------- 画面の文字 ---------- */
let bigT=0,sayT=0;const big=(x,l=.8)=>{const e=$('#big');e.textContent=x;e.className='';void e.offsetWidth;e.className='on';bigT=clock+l};const say=(x,c='#fff',l=1.5)=>{const e=$('#say');e.textContent=x;e.style.color=c;e.className='on';sayT=clock+l};
const ui=(()=>{const mc=$('#map').getContext('2d'),MS=300;const COL=['#ff5a4d','#5fb3ff','#ffb53d','#c98bff','#6be08e'];let lastS='';
 const set=(q,v)=>{const e=$(q);if(e.textContent!==v)e.textContent=v};
 const dial=()=>{let s='';for(let i=0;i<=30;i++){const a=(-215+i*250/30)*Math.PI/180,b=i%5===0,r=b?39:42.5;s+=`<line x1="${50+Math.cos(a)*r}" y1="${50+Math.sin(a)*r}" x2="${50+Math.cos(a)*46}" y2="${50+Math.sin(a)*46}" stroke="${i>=25?'#ff5a4d':'#e9eef5'}" stroke-width="${b?1.8:.8}"/>`;if(b&&i>0&&i<30)s+=`<text x="${50+Math.cos(a)*31.5}" y="${50+Math.sin(a)*31.5+2.6}" font-size="7.4" fill="#e9eef5" text-anchor="middle" font-weight="700">${i*10}</text>`}$('#ticks').innerHTML=s};dial();
 const ov=()=>{const xs=[],zs=[];for(let s=0;s<=GOAL;s+=40){xs.push(at(D.x,s));zs.push(at(D.z,s))}return{xs,zs}};
 const map=()=>{const c=mc,R=MS/2,sc=R/CO.map;c.clearRect(0,0,MS,MS);c.save();c.beginPath();c.arc(R,R,R-4,0,7);c.fillStyle='rgba(8,12,22,.72)';c.fill();c.clip();const F=fr(me.s,{}),a=Math.atan2(F.fx,-F.fz);const cx=at(D.x,me.s),cz=at(D.z,me.s);const P=(x,z)=>{const dx=(x-cx)*sc,dz=(z-cz)*sc;return[R+dx*Math.cos(a)+dz*Math.sin(a),R+58-dx*Math.sin(a)+dz*Math.cos(a)]};
  c.lineJoin='round';for(const[w,k]of[[22,'#e9eef5'],[16,'#3a4356']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();for(let s=Math.max(0,me.s-260);s<=Math.min(TOTAL-40,me.s+520);s+=CO.ms){const p=P(at(D.x,s),at(D.z,s));s===Math.max(0,me.s-260)?c.moveTo(...p):c.lineTo(...p)}c.stroke()}
  for(const[s,k]of[[START,'#6be08e'],[GOAL,'#ffd34d']])if(Math.abs(s-me.s)<520){const p=pt(s,-26,0),q=pt(s,26,0);c.lineWidth=8;c.strokeStyle=k;c.beginPath();c.moveTo(...P(p[0],p[2]));c.lineTo(...P(q[0],q[2]));c.stroke()}
  const dot=(r,k,z)=>{const p=pt(r.s,r.d*2.2,0),q=P(p[0],p[2]);c.fillStyle='#fff';c.beginPath();c.arc(q[0],q[1],z+3,0,7);c.fill();c.fillStyle=k;c.beginPath();c.arc(q[0],q[1],z,0,7);c.fill()};
  G.cars.forEach((r,i)=>{if(r!==me)dot(r,COL[i-1],10)});if(ghost?.c.g.visible)dot(ghost,'#9fd8ff',9);const q=P(...((p)=>[p[0],p[2]])(pt(me.s,me.d*2.2,0)));c.fillStyle='#fff';c.beginPath();c.moveTo(q[0],q[1]-19);c.lineTo(q[0]+14,q[1]+14);c.lineTo(q[0],q[1]+7);c.lineTo(q[0]-14,q[1]+14);c.fill();c.fillStyle='#e8322a';c.beginPath();c.moveTo(q[0],q[1]-12);c.lineTo(q[0]+8,q[1]+9);c.lineTo(q[0],q[1]+4);c.lineTo(q[0]-8,q[1]+9);c.fill();c.restore();c.lineWidth=5;c.strokeStyle='rgba(233,238,245,.85)';c.beginPath();c.arc(R,R,R-4,0,7);c.stroke()};
 let f=0;return{start(){$('#dots').innerHTML=G.cars.map((r,i)=>`<i style="background:${r===me?'#fff':COL[i-1]}" class="${r===me?'me':''}"></i>`).join('');$('#res').classList.remove('on');$('#n').textContent='/'+G.cars.length},
 tick(dt){const kmh=Math.round(me.v*3.6);set('#kmh',''+kmh);$('#ndl').setAttribute('transform',`rotate(${-215+Math.min(kmh,310)*250/300} 50 50)`);if(f++%2===0)map();set('#rank',''+G.rank);set('#time',fmt(G.t));
  const pr=s=>clamp((s-START)/(GOAL-START),0,1)*100+'%';[...$('#dots').children].forEach((e,i)=>e.style.left=pr(G.cars[i].s));const lf=Math.max(0,GOAL-me.s);set('#left',G.fin?'ゴール':lf>1000?'ゴールまで '+(lf/1000).toFixed(1)+' km':'ゴールまで '+Math.ceil(lf/10)*10+' m');$('#left').classList.toggle('hot',lf<1000);
  if(G.mode==='race'&&f%8===0){const i=G.ord.indexOf(me),a=G.ord[i-1],b=G.ord[i+1];const m=x=>x<1?'すぐ':Math.round(x)+' m';set('#gf',a?`前　${a.name}　${a.ft?'ゴール':m(a.s-me.s-4)}`:'前に誰もいない');set('#gb',b?`後ろ　${b.name}　${m(me.s-b.s-4)}`:'後ろに誰もいない')}
  if(G.mode==='ta'&&f%8===0){const b=store.get(BK_()+'best.'+me.k,null);set('#gf',b?'自己ベスト　'+fmt(b.t):'まだ記録なし');set('#gb',ghost&&!G.lock?`前の自分と　${me.s>=ghost.s?'+':'−'}${Math.abs(Math.round(me.s-ghost.s))} m`:'')}
  let k=0,far=0;const vv=Math.max(me.v,CO.cv[3]);for(let o=0;o<vv*2.3;o+=CO.ms*.75){const q=kap(me.s+o);if(Math.abs(q)>Math.abs(k)){k=q;far=o}}const lv=G.fin?0:Math.abs(k)>1/CO.cv[0]?3:Math.abs(k)>1/CO.cv[1]?2:Math.abs(k)>1/CO.cv[2]?1:0;const key=lv+(k>0?'r':'l');if(key!==lastS){lastS=key;const e=$('#cv');e.className=lv?'on l'+lv:'';e.innerHTML=lv?Array(lv).fill(`<svg viewBox="0 0 20 24"><path d="${k>0?'M3 2h6l8 10-8 10H3l8-10z':'M17 2h-6L3 12l8 10h6L9 12z'}"/></svg>`).join(''):''}
  const dg=$('#dg');dg.className=me.dr?'on':'';if(me.dr)$('#dgb').style.width=Math.min(100,me.ch/2.5*100)+'%';$('#slip').className=me.slip?'on':'';document.body.classList.toggle('bst',me.boost>0);
  if(clock>bigT)$('#big').className='';if(clock>sayT)$('#say').className='';if(G.res&&clock>G.resT&&!$('#res').classList.contains('on'))this.result()},
 result(){const r=G.res;$('#rh').textContent=r.mode==='race'?(r.rank===1?'優勝':r.rank+'位'):fmt(r.t);const L=r.mode==='race'?G.ord.map((o,i)=>`<li class="${o===me?'me':''}"><b>${i+1}</b><span>${o.name}</span><em>${o.ft?fmt(o.ft):'走行中'}</em></li>`).join(''):`<li><span>${CD[me.k].name}</span><em>${r.new?'自己ベスト更新':'自己ベスト '+fmt(r.old)}</em></li>`+CP.map(([,n],i)=>`<li><span>${n}</span><em>${fmt(G.sp[i])}</em></li>`).join('');$('#rl').innerHTML=L;$('#res').classList.add('on')},
 menu(){const d=CD[G.pick];set('#cn',d.name);set('#ce',d.ex);$('#cb').innerHTML=['最高速','加速','曲がり','ドリフト'].map((n,i)=>`<div><span>${n}</span><u>${[1,2,3,4,5].map(j=>`<i class="${j<=d.w[i]?'f':''}"></i>`).join('')}</u></div>`).join('');const b=store.get(BK_()+'best.'+G.pick,null),w=store.get(WK_()+'win',{})[G.pick];set('#rc',(w?'レース最高 '+w+'位':'レースはまだ')+'　／　'+(b?'タイム '+fmt(b.t):'タイムはまだ'));document.querySelectorAll('#lv button').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.l===G.lv));document.querySelectorAll('#tm button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.t===G.time))}}})();
function menu(){cam.clearViewOffset();G.st='menu';document.body.className='menu';$('#res').classList.remove('on');$('#ps').classList.remove('on');$('#big').className=$('#say').className='';snd.music(false);showCar()}
function showCar(){clearCars();ENV.uTun.value=0;me=mkRacer(G.pick,null,'君',false);me.s=START-14;me.gas=true;G.cars=[me];ui.menu();store.set('pick',G.pick)}
/* ---------- 指とキー ---------- */
const keys={};addEventListener('keydown',e=>{if(/^(Arrow|Space)/.test(e.code)&&G.st==='run')e.preventDefault();if(e.repeat)return;keys[e.code]=1;snd.init();if((e.code==='Escape'||e.code==='KeyP')&&(G.st==='run'||G.st==='pause'))pause();if(G.st==='menu'){if(e.code==='ArrowRight')pick(1);if(e.code==='ArrowLeft')pick(-1);if(e.code==='Enter'&&!e.target.closest?.('button'))start('race')}});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const cv=$('#pad'),jr=()=>Math.min(80,innerWidth*.18);let act=null,ox=0,upT=-9;
/* 指1本：押しているあいだ加速、そのまま左右に動かして曲がる。離すと減速。すぐ押し直すと、曲がりの続きから（ドリフトのきっかけ） */
const setJoy=x=>{const r=jr();let d=x-ox;if(d>r){ox+=d-r;d=r}if(d<-r){ox+=d+r;d=-r}const v=d/r;inp.joy=Math.sign(v)*Math.max(0,Math.abs(v)-.06)/.94;const k=$('#joy');k.style.left=ox+'px';$('#kn').style.transform=`translateX(${d*.75}px)`};
cv.addEventListener('pointerdown',e=>{e.preventDefault();snd.init();if(act!==null)return;try{cv.setPointerCapture(e.pointerId)}catch{}act=e.pointerId;const j=clock-upT<.5?inp.keep||0:0;ox=e.clientX-Math.sign(j)*(Math.abs(j)>.01?Math.abs(j)*.94+.06:0)*jr();inp.touch=true;inp.hold=0;$('#joy').style.top=e.clientY+'px';$('#joy').className='on';setJoy(e.clientX)});
cv.addEventListener('pointermove',e=>{if(e.pointerId===act)setJoy(e.clientX)});
const up=e=>{if(e.pointerId!==act)return;act=null;upT=clock;inp.keep=inp.joy;inp.hold=Math.abs(inp.joy)>.35?.3:0;if(!inp.hold)inp.joy=0;inp.touch=false;$('#joy').className=''};for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,up);document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(document.body.classList.contains('run'))e.preventDefault()},{passive:false});
const pick=n=>{G.pick=(G.pick+n+CD.length)%CD.length;showCar()};const pause=()=>{if(G.st==='run'){if(G.fin)return;inp.touch=false;inp.joy=inp.hold=0;act=null;$('#joy').className='';G.st='pause';$('#ps').classList.add('on')}else{G.st='run';$('#ps').classList.remove('on')}};
$('#pv').onclick=()=>pick(-1);$('#nx').onclick=()=>pick(1);$('#go').onclick=()=>{snd.init();start('race')};$('#ta').onclick=()=>{snd.init();start('ta')};document.querySelectorAll('#tm button').forEach(b=>b.onclick=()=>{setMode(b.dataset.t);store.set('time',b.dataset.t);ui.menu()});$('#stop').onclick=pause;document.querySelectorAll('#lv button').forEach(b=>b.onclick=()=>{G.lv=+b.dataset.l;store.set('lv',G.lv);ui.menu()});const sr=()=>{G.siren=!G.siren;store.set('siren',G.siren);srl()},srl=()=>$('#sir').setAttribute('aria-pressed',G.siren);srl();$('#sir').onclick=()=>{snd.init();sr()};addEventListener('keydown',e=>{if(e.code==='KeyB'&&!e.repeat&&G.st==='run')sr()});$('#re').onclick=pause;const mb=$('#mus'),ml=()=>mb.textContent=G.music?'曲を消す':'曲を流す';ml();mb.onclick=()=>{snd.mus(!G.music);ml()};document.querySelectorAll('.again').forEach(b=>b.onclick=()=>{$('#ps').classList.remove('on');start(G.mode)});document.querySelectorAll('.tomenu').forEach(b=>b.onclick=()=>location.replace('./'));const sb=$('#snd'),sl=()=>sb.textContent=G.sound?'音を消す':'音を出す';sl();sb.onclick=()=>{snd.init();snd.set(!G.sound);sl()};document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.st==='run')pause()});
/* ---------- 描く ---------- */
const rn=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});let q=Math.min(devicePixelRatio||1,2);$('#gl').append(rn.domElement);
const size=()=>{rn.setPixelRatio(q);rn.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();W.uPx.value=innerHeight*q/(2*Math.tan(30*Math.PI/180))};size();addEventListener('resize',()=>{size();if(G.st==='menu')cam.clearViewOffset()});
G.T=T;G.CO=CO;G.draw=()=>rn.render(scene,cam);G.step=step;G.start=start;G.setMode=setMode;G.pt=pt;G.at=at;G.D=D;G.GOAL=GOAL;G.kap=kap;G.rn=rn;G.scene=scene;G.snd=snd;Object.defineProperty(G,'me',{get:()=>me});G.inp=inp;G.cam=cam;G.menu=menu;G.fmt=fmt;
let last=0,slow=0,ft=16;function loop(t){requestAnimationFrame(loop);if(G.manual)return;const dt=Math.min(.05,(t-last)/1000||.016);last=t;ft+=((dt*1000)-ft)*.05;if(dt<.05){if(ft>21)slow+=dt;else slow=Math.max(0,slow-dt*.5);if(slow>2.5&&q>1){q=Math.max(1,q-.35);size();slow=0;ft=16}}const n=dt>.024?2:1;for(let i=0;i<n;i++)step(dt/n);snd.tick();snd.siren();G.draw()}
setMode(G.time in MODE?G.time:'yuu');document.documentElement.classList.add('live');$('#menu').style.pointerEvents='';menu();
// 「レース」を押してから読みこんだときは、1枚描いてから（絵の準備を済ませてから）始める
if(window.GO_){snd.init();start(window.GO_)}step(0);rn.render(scene,cam);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));$('#load').hidden=true;requestAnimationFrame(loop);G.ready=1;
