import * as T from './three.min.js';
/* ===== 道具 ===== */
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const cam=$('cam'),bone=$('bone'),bc=bone.getContext('2d');
let W=1,H=1;const V={x:0,y:0,w:1,h:1,s:1};   // 映像を画面のどこに、何倍で置いたか
const G={mode:'title',t:0,score:0,combo:0,best:0,stage:1,round:0,done:0,base:null,objs:[],n:{rock:0,rockAll:0,duck:0,duckAll:0,side:0,sideAll:0,step:0},seg:null,lost:false,mute:false};window.G=G;

/* ===== カメラと骨格（顔と両肩、見えていれば腕） ===== */
const J={head:0,sl:11,sr:12,el:13,er:14,hl:15,hr:16,pl:23,pr:24,kl:25,kr:26},SW=.44;   // 長さの単位 L＝腰から足首まで。肩幅はそのおよそ0.44倍
let tsL=0,bad=0;   // 読み取りに渡す時刻は、必ず前より進める（Safari は同じ時刻が2回来ることがあり、渡すと読み取りが止まる）
let lm=null,Vis=null,stream=null,useCpu=false,model=null,lastV=-1,wasm=0;
const eye={sw:0,sw0:0,ws:[],off:0,x0:0,raw:null,ok:false,seen:0,n:0,t0:0,ms:0,hold:0,still:null,acc:[]};window.EYE=eye;
async function load(u,say){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const rd=r.body.getReader(),a=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);n+=value.length;say(n)}const b=new Uint8Array(n);let i=0;for(const c of a){b.set(c,i);i+=c.length}return b}
async function prepare(){if(lm)return;let base=0;const say=n=>guide('準備しているよ '+Math.min(99,Math.round((base+n)/20.6e6*100))+'%');
  Vis=Vis||await import('./vision_bundle.mjs');if(!model)model=await load('pose_landmarker_lite.task',say);base=model.length;if(!wasm){await load('vision_wasm_internal.wasm',say);wasm=1}await make()}
async function make(){const u=f=>new URL(f,document.baseURI).href,files={wasmLoaderPath:u('vision_wasm_internal.js'),wasmBinaryPath:u('vision_wasm_internal.wasm')},o=d=>({baseOptions:{modelAssetBuffer:model.slice(),delegate:d},runningMode:'VIDEO',numPoses:1});
  if(!useCpu)try{lm=await Vis.PoseLandmarker.createFromOptions(files,o('GPU'));return}catch(e){useCpu=true}lm=await Vis.PoseLandmarker.createFromOptions(files,o('CPU'))}
/* 映像が止まったとき：流し直す → カメラをつなぎ直す → だめなら、様子を文字で出す */
cam.addEventListener('pause',()=>{if(stream&&!document.hidden)cam.play().catch(()=>{})});   // 何かに止められたら、すぐ流し直す
let vf=0,stall=0,tried=0,triedAt=0,remade=0,opening=false,mending=false;window.SIGN=()=>vf+' '+sign()+(G.seat?'座':'立')+' よこ'+B.x.toFixed(2)+' 肩幅'+Math.round(eye.sw)+' しずみ'+B.drop.toFixed(2)+' 足'+run.n.join('/')+' もも'+(eye.thigh==null?'-':eye.thigh.toFixed(2));
const WANT=()=>({audio:false,video:{facingMode:'user',width:{ideal:innerWidth>innerHeight?854:640},height:{ideal:480},frameRate:{ideal:30}}});
const sign=()=>{const t=stream?.getVideoTracks()[0];return'（印 '+[cam.paused?'停':'動',cam.readyState,t?t.readyState[0]+(t.muted?'消':''):'無',cam.videoWidth+'x'+cam.videoHeight,useCpu?'C':'G',Math.round(eye.ms),tried].join(' ')+'）'};
if(cam.requestVideoFrameCallback){const f=()=>{vf++;cam.requestVideoFrameCallback(f)};cam.requestVideoFrameCallback(f)}
async function reopen(){opening=true;try{stream?.getTracks().forEach(t=>t.stop());const n=await navigator.mediaDevices.getUserMedia(WANT());if(!stream){n.getTracks().forEach(t=>t.stop());return}stream=n;cam.srcObject=n;await cam.play()}catch(e){}finally{opening=false}}
function guard(dt,now){if(!stream||G.fake||opening)return;stall+=dt;if(stall<1.2)return;stall=0;tried++;triedAt=now;mending=true;guide('カメラをつなぎ直しているよ');if(tried===1)cam.play().catch(()=>{});else if(tried<4)reopen();else fail('カメラの映像が止まった。もう一度ボタンを押して。'+sign())}
function look(now){ // 1コマ読む。新しい映像が来ていなければ何もしない
  if(!stream||cam.readyState<2||cam.paused||stream.getVideoTracks()[0]?.readyState!=='live')return false;const key=cam.currentTime+':'+vf;if(key===lastV)return false;stall=0;if(mending){mending=false;G.lost=null}if(tried&&now-triedAt>4000)tried=0;if(!lm)return false;lastV=key;
  const a=performance.now();let r;tsL=Math.max(tsL+1,Math.ceil(now));try{r=lm.detectForVideo(cam,tsL);bad=0}catch(e){if(++bad===4){const o=lm;lm=null;bad=0;try{o.close()}catch(_){}if(++remade>1)useCpu=true;if(remade>3)fail('体の読み取りが止まった。もう一度ボタンを押して。'+sign());else make().catch(()=>fail('読み取りの部品が止まった。もう一度ボタンを押して。'))}return false}eye.ms=mix(eye.ms||20,performance.now()-a,.1);if(!eye.t0)eye.t0=now;eye.n++;
  const p=r.landmarks[0];if(!p){eye.raw=null;return true}
  const w=cam.videoWidth,h=cam.videoHeight,q={vis:{}};for(const k in J){const m=p[J[k]];q[k]=[(1-m.x)*w,m.y*h];q.vis[k]=(m.visibility??1)>.5&&m.y>-.04&&m.y<1.04&&m.x>-.04&&m.x<1.04}
  const v=q.vis;eye.raw=q;eye.ok=v.head&&v.sl&&v.sr;if(v.head&&(v.sl||v.sr)||v.sl&&v.sr)eye.seen=now;return true}
/* 体：横の位置 x、沈み drop、足ぶみ steps、手 hand[左,右] の位置と速さ。単位は L、上が正、肩の高さが 0 */
const B={x:0,drop:0,steps:0,top:0,hand:[null,null]};window.B=B;
const run0=()=>({h:[],y:0,n:[0,0,0,0],b:[0,0,0,0],a:[],s0:B.steps,at:0,t:0}),run=run0();
function calm(){Object.assign(run,run0());B.x=B.drop=0;B.hand=[null,null]}
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
function body(q,now){
  const v=q.vis,m=mid(q.sl,q.sr),wd=Math.hypot(q.sl[0]-q.sr[0],q.sl[1]-q.sr[1]),first=!run.t,dt=clamp((now-(run.t||now))/1000,0,.2);run.t=now;
  if(v.sl&&v.sr){const g=wd/eye.sw;eye.ws.push([now,wd]);while(now-eye.ws[0][0]>900)eye.ws.shift();const md=eye.ws.map(a=>a[1]).sort((a,b)=>a-b)[eye.ws.length>>1];
    // 体の大きさ：ふだんはゆっくり追いかける。急に細くなったら、ひねっただけかもしれないので1秒待ち、続いていれば本当に離れたとみて合わせ直す
    if(g>.7&&g<1.9){eye.sw+=(wd-eye.sw)*(eye.near?.12:.015);eye.off=0}else{eye.off=eye.off||now;if(now-eye.off>1000||eye.near&&now-eye.off>350){eye.sw=md;eye.off=0;run.h=[]}}
    const lim=Math.min(cam.videoWidth,cam.videoHeight*.8),far=Math.max(lim*.43,eye.sw0*1.22);eye.near=eye.near?md>far*.93:md>far}   // 近づきすぎ：両手が映らなくなる手前で止める。はじめに立った所までさがれば、必ず消える
  if(!first)eye.x0+=(m[0]-eye.x0)*(1-Math.exp(-dt/6));   // 立つ場所が少しずつずれても、ゆっくり追いかける
  const L=eye.sw/SW,y=run.y=first?m[1]:mix(run.y,m[1],.6);
  run.h.push([now,y]);while(now-run.h[0][0]>5000)run.h.shift();const top=run.h.map(a=>a[1]).sort((a,b)=>a-b)[Math.min(3,run.h.length-1)];
  B.top=first?top:mix(B.top,top,.12);const drop=clamp((y-top)/L/1.12,0,.75),x=(m[0]-eye.x0)/L;B.drop=first?drop:mix(B.drop,drop,.65);B.x=first?x:mix(B.x,x,.65);
  // 足ぶみ：体の上下・ひじ・手首・ひざの4つで、動きの折り返しを数える（ゆるい足ぶみは、決まった線をまたがない）。2.5秒ごとに数え始めをそろえ、いちばん多いものを使う
  const turn=(i,val,th,both)=>{const a=run.a[i]||(run.a[i]={d:1,e:val,t:0});if(a.d>0?val>a.e:val<a.e)a.e=val;else if(Math.abs(val-a.e)>th){const g=now-a.t;a.d=-a.d;a.e=val;if(both||a.d<0){if(g>(both?170:230)&&g<1300)run.n[i]++;a.t=now}}};
  turn(0,y/L,.012);if(v.el&&v.er)turn(1,((q.el[1]-q.sl[1])-(q.er[1]-q.sr[1]))/L,.03,1);if(v.hl&&v.hr)turn(2,((q.hl[1]-q.sl[1])-(q.hr[1]-q.sr[1]))/L,.05,1);if(v.kl&&v.kr)turn(3,(q.kr[1]-q.kl[1])/L,.05,1);
  if(now-run.at>2500){run.at=now;run.b=run.n.slice();run.s0=B.steps}
  B.steps=Math.max(B.steps,run.s0+Math.max(...run.n.map((a,i)=>a-run.b[i])));
  // 手：手首より少し先。手首が見えないときは、ひじから先へのばす
  ['l','r'].forEach((c,i)=>{const s=q['s'+c],e=q['e'+c],w=q['h'+c];let p=null;if(v['h'+c])p=[w[0]+(w[0]-e[0])*.28,w[1]+(w[1]-e[1])*.28];else if(v['e'+c])p=[e[0]+(e[0]-s[0])*.9,e[1]+(e[1]-s[1])*.9];
    const o=B.hand[i];if(!p){if(o&&now-o.at>250)B.hand[i]=null;return}
    const n=[(p[0]-eye.x0)/L,(B.top-p[1])/L];if(!o||now-o.at>300){B.hand[i]={x:n[0],y:n[1],px:n[0],py:n[1],v:0,at:now,sure:v['h'+c]};return}
    const d=Math.max((now-o.at)/1000,.008),nx=mix(o.x,n[0],.75),ny=mix(o.y,n[1],.75);B.hand[i]={x:nx,y:ny,px:o.x,py:o.y,v:mix(o.v,Math.hypot(nx-o.x,ny-o.y)/d,.6),vx:(nx-o.x)/d,vy:(ny-o.y)/d,at:now,sure:v['h'+c]}});
}
/* 単位 L の場所 → 画面 */
const px=()=>eye.sw/SW*V.s,SX=x=>V.x+(eye.x0*V.s)+x*px(),SY=y=>V.y+B.top*V.s-y*px();
const room=()=>Math.min(eye.x0,cam.videoWidth-eye.x0)/(eye.sw/SW);   // 立つ場所から、映像の端まで

/* ===== 音 ===== */
let ac=null,out=null,nb=null;
function audio(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();out=ac.createGain();const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}out.gain.value=G.mute?0:.8;ac.resume?.()}
function tone(f,f2,len,vol,type='triangle',at=0,cut=0){if(!ac)return;const t=ac.currentTime+Math.max(0,at),o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2!==f)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+len);let n=o;if(cut){const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(cut,t);b.frequency.exponentialRampToValueAtTime(cut*.25,t+len);o.connect(b);n=b}n.connect(g);g.connect(out);o.start(t);o.stop(t+len+.02)}
function noise(len,vol,f,f2,at=0,type='lowpass'){if(!ac)return;const t=ac.currentTime+Math.max(0,at),s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+len)}
const SC=[0,3,5,7,10,12,15,17,19,22];
const snd={crash(){noise(.5,1,3500,90);tone(150,38,.5,1,'sawtooth',0,900);tone(90,30,.6,.9,'sine');tone(233,196,.35,.3,'square',.08,1500)},call(k){k==='beam'?(tone(880,440,.16,.3),tone(660,330,.2,.3,'triangle',.16)):(tone(520,780,.14,.3),tone(520,780,.14,.3,'triangle',.18))},near(){tone(660,440,.25,.35,'triangle');tone(660,440,.25,.35,'triangle',.3)},hit(p,c){noise(.22+p*.12,.8,7000,300);noise(.06,.7,3000,2500,0,'highpass');tone(170,45,.22,.8,'sine');const f=330*2**(SC[Math.min(c,9)]/12);tone(f,f,.28,.22,'triangle',.01);tone(f*2,f*2,.2,.1,'sine',.02)},duck(){noise(.5,.5,400,2600,0,'bandpass');tone(660,990,.2,.22)},side(){noise(.5,.5,500,1900,0,'bandpass');tone(740,1110,.2,.22)},ouch(){noise(.3,.6,700,70);tone(110,45,.35,.7,'sawtooth',0,600)},step(k){tone(120+k*90,60+k*50,.13,.55,'sine');tone(300+k*600,300+k*600,.07,.12,'square',0,2200)},full(){[0,4,7,12].forEach((n,i)=>tone(440*2**(n/12),440*2**(n/12),.3,.25,'sawtooth',i*.06,3000))},boom(){noise(1.6,1,6000,60);tone(140,24,1.3,1,'sine');tone(70,22,1.5,.8,'triangle',.05)},open(){noise(2,.5,120,1800,0,'bandpass');tone(55,110,1.8,.4,'sawtooth',0,500)},win(){[0,4,7,12,16].forEach((n,i)=>tone(392*2**(n/12),392*2**(n/12),.6,.25,'triangle',i*.12))},tick(){tone(880,880,.07,.3,'square',0,3000)}};
let BEAT=.5,nextB=0;   // 1分に120拍。毎日の運動では、きつさの段で変わる
function music(){ // 時計 G.t に合わせて、少し先まで音を置く。続けて成功するほど、音が増える
  if(!ac)return;while(nextB*BEAT/2<G.t-.02)nextB++;while(nextB*BEAT/2<G.t+.16){const i=nextB++,a=i*BEAT/2-G.t,b=i%16,bar=(i>>4)%4,root=[55,55,65.4,49][bar],c=G.combo,hot=G.seg?.k==='boss';
    if(i%2===0&&(b!==14||hot))tone(130,42,.2,.75,'sine',a);if(b===4||b===12){noise(.13,.35,2600,900,a,'bandpass')}if(i%2)noise(.04,.16,8000,7000,a,'highpass');
    if([0,3,6,8,11,14].includes(b))tone(root*(b===14?1.5:1),root*(b===14?1.5:1),.2,.34,'sawtooth',a,480+Math.min(c,12)*60);
    if(c>=4||hot){const n=SC[[0,3,4,6,5,4,3,6][i%8]];tone(root*4*2**(n/12),root*4*2**(n/12),.14,.09,'square',a,1800)}
    if(c>=10&&b%4===0){[0,7,12].forEach(n=>tone(root*4*2**(n/12),root*4*2**(n/12),.4,.05,'sawtooth',a,2400))}}}
// 読み上げは、カメラを使っていないときだけ。iPhone の Safari は、読み上げが始まるとカメラの映像を止める（12/29 実機の記録で確かめた）。遊んでいる間は合図の音
function voice(t){if(stream||busy){if(ac){tone(784,784,.12,.3);tone(1175,1175,.22,.3,'triangle',.12)}return}try{if(G.mute)return;const s=speechSynthesis;s.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=1.25;s.speak(u)}catch(e){}}

/* ===== 絵 ===== */
const rn=new T.WebGLRenderer({canvas:$('cv'),alpha:true,antialias:true,powerPreference:'high-performance'});rn.setClearColor(0,0);
const scene=new T.Scene(),F=1000,camera=new T.PerspectiveCamera(50,1,20,9000);camera.position.z=F;scene.add(new T.HemisphereLight(0xcfc4ff,0x2a1830,1.5));const sun=new T.DirectionalLight(0xffd9b0,2.6);sun.position.set(-.5,1,.9);scene.add(sun);
const FAR=5000,LEAD=2,LD=k=>(k==='rock'?LEAD:3.2)*CUR().ld;   // 出てから当たるまでの秒。体ごと動くものは長め
function size(){W=innerWidth;H=innerHeight;const r=Math.min(devicePixelRatio||1,1.6);rn.setPixelRatio(r);rn.setSize(W,H,false);camera.fov=2*Math.atan(H/2/F)*180/Math.PI;camera.aspect=W/H;camera.updateProjectionMatrix();place()}
function place(){const w=cam.videoWidth||3,h=cam.videoHeight||4;V.s=Math.min(W/w,H/h);V.w=w*V.s;V.h=h*V.s;V.x=(W-V.w)/2;V.y=(H-V.h)*.5;document.body.classList.toggle('wide',V.x>4);for(const e of[cam,$('fade')]){e.style.left=V.x+'px';e.style.top=V.y+'px';e.style.width=V.w+'px';e.style.height=V.h+'px'}const f=$('fade').style;f.left=V.x-1+'px';f.width=V.w+2+'px';
  // 裂け目の置き場所：顔より上に入るならまん中に1つ。入らなければ、顔をよけて左右に2つ（石と壁は、来る側の裂け目から出る）
  const k=(F+FAR)/F,sw=eye.sw*V.s,live=G.mode==='play'&&eye.sw>0,top=live?SY(0)-sw*1.12:1e9,mid0=V.y>70?V.y*.72+14:H*.12;let rw=Math.min(W*.46,V.y>70?V.y*1.5:H*.42,340);
  const room0=top-20;split=live&&mid0+rw*.36>top&&room0<78;if(split){rw=Math.min(W*.2,H*.3,(W/2-sw*.62)*.62);riftX=clamp(sw*.62+rw*.86,W*.27,W/2-rw*.45);riftY=Math.max(rw*.3,H*.13)}else{riftX=0;riftY=mid0;if(mid0+rw*.36>top){rw=Math.min(rw,room0/2/.36);riftY=20+room0/2}}
  const cx=split?SX(0)-W/2:0;[rift,rift2].forEach((m,i)=>{m.position.set((cx+(split?(i?1:-1)*riftX:0))*k,(H/2-riftY)*k,-FAR);m.scale.set(rw*k,rw*.42*k,1)});rift2.visible=split}
let split=false,riftX=0,placeT=0,placeW=1;
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
let riftY=90;const RU={t:{value:0},o:{value:1},hot:{value:0}};
const rift=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:RU,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+`varying vec2 u;uniform float t,o,hot;void main(){float r=length(u),a=atan(u.y,u.x);float n=ns(vec3(cos(a)*2.2,sin(a)*2.2,t*.7))*.6+ns(vec3(cos(a)*6.,sin(a)*6.,t*1.4))*.4;float R=mix(.0,.62+n*.22,o);float e=r-R;
 vec3 deep=vec3(.05,.02,.13)+vec3(.30,.10,.52)*pow(ns(vec3(u*3.+r*2.,t*.5-r*3.)),2.);deep+=vec3(1.,.9,.8)*step(.93,h3(vec3(floor(u*vec2(40.,17.)),1.)))*smoothstep(.3,.04,length(fract(u*vec2(40.,17.))-.5))*(.5+h3(vec3(floor(u*vec2(40.,17.)),7.)));
 float rim=exp(-abs(e)*18.),glow=exp(-max(e,0.)*6.)*(1.-smoothstep(.75,1.,r));vec3 fire=mix(vec3(1.,.42,.12),vec3(1.,.86,.55),rim);fire=mix(fire,vec3(1.,.25,.2),hot*.6);
 float in_=smoothstep(.02,-.02,e);float al=max(in_*.96,glow*.8+rim*.6);gl_FragColor=vec4(mix(fire*(rim*1.5+.35),deep+fire*rim*1.3,in_),clamp(al,0.,1.)*step(.02,o));}`}));scene.add(rift);const rift2=new T.Mesh(rift.geometry,rift.material);rift2.visible=false;scene.add(rift2);
function rockMat(hot,base){const m=new T.MeshStandardMaterial({color:base,roughness:.85,metalness:.05,flatShading:true});m.onBeforeCompile=s=>{s.uniforms.hot={value:new T.Color(hot)};s.uniforms.t=RU.t;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 op;').replace('#include <begin_vertex>','#include <begin_vertex>\nop=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 op;uniform vec3 hot;uniform float t;\n'+NOISE).replace('#include <emissivemap_fragment>','float cr=abs(ns(op*2.6+3.)-.5)+abs(ns(op*5.5)-.5)*.35;float gl=smoothstep(.11,.0,cr);totalEmissiveRadiance+=hot*(gl*(1.9+.5*sin(t*6.))+smoothstep(.3,.0,cr)*.28);')};return m}
const M={rock:rockMat(0xff6a1a,0x6b5a58),beam:rockMat(0x19c8ff,0x4f6070),wall:rockMat(0xa04dff,0x5d5272),boss:rockMat(0xff3318,0x5a4648)};
function lump(g,k,f=1.6){const p=g.attributes.position,seed=Math.random()*50,n=(x,y,z)=>Math.sin(x*f+seed)*Math.cos(y*f*1.3+seed*2)*.6+Math.sin(z*f*1.7+x*2.1+seed)*.4;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=1+k*n(x,y,z);p.setXYZ(i,x*d,y*d,z*d)}g.computeVertexNormals();return g}
const GR=[0,1,2].map(()=>lump(new T.IcosahedronGeometry(1,3),.24,2)),GB=lump(new T.IcosahedronGeometry(1,5),.2,2.4);
function slab(w,h,d,sw,sh){const g=new T.BoxGeometry(w,h,d,sw,sh,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.sin(x*9+y*7)*.5+Math.sin(y*13-x*5+z*8)*.5;p.setXYZ(i,x+a*.035,y+Math.sin(x*11+z*6)*.03,z+a*.05)}g.computeVertexNormals();return g}
const GBeam=slab(2.9,.3,.34,22,3),GWall=slab(1,2.5,.34,7,18);
const tx=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const TG=tx(128,(c,n)=>{const g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'#fff');g.addColorStop(.22,'#ffffffb0');g.addColorStop(.5,'#ffffff38');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,n,n)}),TR=tx(256,(c,n)=>{c.strokeStyle='#fff';c.shadowColor='#fff';c.shadowBlur=14;c.lineWidth=9;c.beginPath();c.arc(n/2,n/2,n*.42,0,7);c.stroke()});
const ADD={transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};   // 映像の上に光だけを足す
const spr=(map,col)=>{const s=new T.Sprite(new T.SpriteMaterial({map,color:col,...ADD}));s.visible=false;scene.add(s);return s};
// くだけた破片・火の粉・輪・手の光
const FR=new T.InstancedMesh(lump(new T.IcosahedronGeometry(1,0),.3,3),new T.MeshStandardMaterial({color:0xffffff,roughness:.8,flatShading:true}),260);FR.frustumCulled=false;scene.add(FR);const fr=[...Array(260)].map(()=>({a:9,l:1,p:new T.Vector3,v:new T.Vector3,r:new T.Euler,s:1})),m4=new T.Matrix4,qt=new T.Quaternion,sc3=new T.Vector3;for(let i=0;i<260;i++)FR.setColorAt(i,new T.Color(1,1,1));
const SN=420,sg=new T.BufferGeometry(),sp=new Float32Array(SN*3),scl=new Float32Array(SN*3),sk=[...Array(SN)].map(()=>({a:9,l:1,v:[0,0,0],c:[1,1,1]}));sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setAttribute('color',new T.BufferAttribute(scl,3));const SPK=new T.Points(sg,new T.PointsMaterial({map:TG,size:26,vertexColors:true,...ADD,sizeAttenuation:true}));SPK.frustumCulled=false;scene.add(SPK);
const rings=[...Array(10)].map(()=>({s:spr(TR,0xffffff),a:9,l:.5,r:1})),HC=[0x5ff0ff,0xffd75a],hands=[0,1].map(i=>({g:spr(TG,HC[i]),c:spr(TG,0xffffff),r:spr(TR,HC[i]),tr:[...Array(9)].map(()=>spr(TG,HC[i])),h:[]}));
let fi=0,si=0,ri=0;
function burst(x,y,z,r,col,n,pow){const C=new T.Color(col),dark=new T.Color(col).lerp(new T.Color(0x4a3e40),.72);
  for(let i=0;i<n;i++){const k=fi=(fi+1)%260,f=fr[k],a=rnd(0,6.28),b=rnd(-1,1);f.a=0;f.l=rnd(.6,1.2);f.s=r*rnd(.12,.34);f.p.set(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.4,z+b*r*.4);f.v.set(Math.cos(a)*rnd(.6,2)*pow,Math.sin(a)*rnd(.6,2)*pow+pow*.5,rnd(-.4,1.7)*pow);f.r.set(rnd(0,6),rnd(0,6),0);FR.setColorAt(k,Math.random()<.3?C:dark)}FR.instanceColor.needsUpdate=true;
  for(let i=0;i<n*2;i++){const k=si=(si+1)%SN,s=sk[k],a=rnd(0,6.28),v=rnd(.5,3)*pow;s.a=0;s.l=rnd(.25,.7);sp.set([x,y,z],k*3);s.v=[Math.cos(a)*v,Math.sin(a)*v,rnd(-.3,1)*pow];s.c=[C.r+.25,C.g+.2,C.b+.1]}ring(x,y,z,r*2.2,col)}
function ring(x,y,z,r,col,l=.45){const g=rings[ri=(ri+1)%10];g.a=0;g.l=l;g.r=r;g.s.position.set(x,y,z);g.s.material.color.set(col)}
let shake=0;
function fx(dt){ // 飛び散ったものを動かす
  for(let i=0;i<260;i++){const f=fr[i];if(f.a>9)continue;f.a+=dt;if(f.a>=f.l){m4.makeScale(0,0,0);f.a=99}else{f.v.y-=1500*dt;f.p.addScaledVector(f.v,dt);f.r.x+=dt*7;f.r.y+=dt*5;m4.compose(f.p,qt.setFromEuler(f.r),sc3.setScalar(f.s*(1-(f.a/f.l)**3)))}FR.setMatrixAt(i,m4)}FR.instanceMatrix.needsUpdate=true;
  for(let i=0;i<SN;i++){const s=sk[i],k=i*3;if(s.a>s.l){sp[k+2]=9e4;scl[k]=scl[k+1]=scl[k+2]=0;continue}s.a+=dt;const d=Math.exp(-dt*2.5);for(let j=0;j<3;j++){s.v[j]*=d;sp[k+j]+=s.v[j]*dt;scl[k+j]=s.c[j]*Math.max(0,1-s.a/s.l)}}sg.attributes.position.needsUpdate=sg.attributes.color.needsUpdate=true;
  for(const g of rings){g.a+=dt;const k=g.a/g.l;g.s.visible=k<1;if(k<1){g.s.scale.setScalar(g.r*(.6+k*1.9));g.s.material.opacity=(1-k)*.9}}
  shake=Math.max(0,shake-dt*2.6);camera.position.x=rnd(-1,1)*shake*16;camera.position.y=rnd(-1,1)*shake*16;const f=$('flash');f.style.opacity=hurtA=Math.max(0,hurtA-dt*1.6)}
let hurtA=0;
function drawHands(now){hands.forEach((o,i)=>{const h=B.hand[i],on=!!h&&G.mode==='play';o.g.visible=o.c.visible=o.r.visible=on;if(!on){o.h.length=0;o.tr.forEach(s=>s.visible=false);return}
  const U=px(),late=clamp((now-h.at)/1000,0,.05)+.03,x=SX(h.x+(h.vx||0)*late)-W/2,y=H/2-SY(h.y+(h.vy||0)*late),k=clamp(h.v/4,0,1),arm=G.seg?.power||0;o.h.unshift([x,y]);if(o.h.length>10)o.h.pop();
  o.g.position.set(x,y,40);o.g.scale.setScalar(U*(.5+k*.25+arm*.35));o.g.material.opacity=.5-arm*.12;o.c.position.set(x,y,42);o.c.scale.setScalar(U*.17);o.r.position.set(x,y,41);o.r.scale.setScalar(U*.27);o.r.material.opacity=.9;
  o.tr.forEach((s,j)=>{const p=o.h[j+1];s.visible=!!p&&k>.15;if(s.visible){s.position.set(p[0],p[1],38);s.scale.setScalar(U*.34*(1-j/10));s.material.opacity=k*.6*(1-j/9)}})})}

/* ===== ゲームの流れ ===== */
const POS=[[.82,.16],[.66,.74],[.6,-.36],[.28,.98]];
/* ステージ。q は並び（r 石、d 両手で2つ、b 梁、w 壁）。g は石の、m は梁と壁のあとの間（拍）。ld は出てから当たるまでの長さの倍率。hit は石の当たりの広さ。need は足ぶみの数 */
const ST=[{n:'石を たたく',q:'rrrrrrrrrrrr',g:3,m:4,ld:1.35,hit:.43,need:8},
 {n:'しゃがむ',q:'rrrbrrbrrbrrb',g:2.5,m:4,ld:1.25,hit:.4,need:10},
 {n:'よける',q:'rrwrrwrrwrrwrb',g:2.5,m:4,ld:1.15,hit:.37,need:12},
 {n:'ぜんぶ まざる',q:'rrbrrwrdbrwrrbrwrd',g:2,m:3.5,ld:1,hit:.35,need:14},
 {n:'両手で はやく',q:'rdbrwrrdbwrrdwbrdrbdr',g:1.5,m:3,ld:.9,hit:.33,need:17},
 {n:'隕石の あらし',q:'drrbwrdrbdwrrdbwrddrbrwdrrd',g:1,m:2.5,ld:.8,hit:.33,need:20}],MAXS=ST.length,SESS=3;G.sess=SESS;   // SESS：続けて進むステージの数。休みを入れて約3分半で一区切り
function chart(n){const c=ST[n-1],L=[];let b=Math.ceil(LD('beam')/BEAT)+1,s=1,w=1,k=0;const P=n===1?[0,1]:n===2?[0,1,2]:[0,1,0,2,1,3];
  for(const q of c.q){if(q==='b')L.push({k:'beam',b});else if(q==='w'){L.push({k:'wall',b,d:w});w=-w}else{const p=POS[P[k++%P.length]];L.push({k:'rock',b,x:s*p[0],y:p[1]});if(q==='d')L.push({k:'rock',b,x:-s*p[0],y:p[1]});s=-s}b+=q==='b'||q==='w'?c.m:c.g}
  return{L:L.sort((a,c)=>a.b*BEAT-LD(a.k)-c.b*BEAT+LD(c.k)),end:b}}
const CUR=()=>G.day?LV[G.lv-1]:ST[G.stage-1];

/* ===== 毎日の運動：約15分。息がはずむくらいを保ち、週2日は筋トレを入れる ===== */
// きつさの段。beat は1拍の秒（足ぶみは1拍に1歩）、g は石の間の拍、ld は出てから当たるまでの倍率
const LV=[{beat:.56,g:3,ld:1.3,hit:.42},{beat:.53,g:2.5,ld:1.2,hit:.4},{beat:.5,g:2,ld:1.1,hit:.38},{beat:.48,g:2,ld:1,hit:.36},{beat:.46,g:1.5,ld:.95,hit:.35}];
const store={get:k=>{try{return+localStorage.getItem(k)||0}catch(e){return 0}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
/* 巨大隕石：どの動きも、1回ごとに攻撃になる。こわすと次が来る。こわした数は貯まる */
const TITLE=[[0,'みならい'],[3,'見はり番'],[9,'石わり名人'],[21,'まちの守り手'],[45,'空の番人'],[90,'流星ハンター'],[180,'宇宙の英雄']];
const HIT={step:1,sq:4,fl:4,rock:3,big:5};
function hpOf(L,n){let e=0;for(const b of L){if(/warm|march|high/.test(b.k))e+=b.s/BEAT;if(b.k==='squat')e+=b.s/(BEAT*6)*HIT.sq;if(FLOOR[b.k])e+=b.s/4*HIT.fl;if(b.k==='play')e+=b.s/(BEAT*2.7)*HIT.rock}return Math.round(e*.75/n)}   // めやすの4分の3動けば、くり返しの数（1・3・5）だけこわせる
const bpos=()=>[(split?-riftX:0),H/2-Math.max(riftY+H*.035,H*.115)];
function dmg(p,x,y,big){const D=G.day;if(!D||D.over)return;D.hit+=p;D.fl=.18;const[bx,by]=bpos();
  if(x!=null){for(let i=0;i<(big?26:12);i++){const k=si=(si+1)%SN,u=i/(big?26:12);sk[k].a=0;sk[k].l=.3;sp.set([mix(x,bx,u),mix(y,by,u),30],k*3);sk[k].v=[rnd(-40,40),rnd(-40,40),0];sk[k].c=[1.3,1.1,.6]}burst(bx,by,40,U0()*.1,0xff8a3a,big?14:5,U0()*.7)}
  if(D.hit>=D.hp){D.hit-=D.hp;D.broken++;store.set('inseki-hahen',store.get('inseki-hahen')+1);burst(bx,by,40,U0()*.35,0xff5a20,110,U0()*2.6);ring(bx,by,40,U0()*1.6,0xffffff,.8);shake=1;snd.boom();D.born=G.t;verdict(true,'隕石 '+D.broken+'こめ\nこわした！')}}
const U0=()=>Math.min(W,H)*.42;
function bossDay(dt){const D=G.day;if(!D.m){D.m=new T.Mesh(GB,M.boss);scene.add(D.m);D.g=spr(TG,0xff4020)}const k=clamp((G.t-D.born)/1.2,0,1),on=G.seg&&!D.over,[x,y]=bpos(),r=U0()*(split?.12:.17)*(1-.45*D.hit/D.hp)*k*(1+(D.fl>0?.12:0));D.fl=Math.max(0,(D.fl||0)-dt);D.m.visible=D.g.visible=!!on;D.m.position.set(x,y,-60);D.m.scale.setScalar(Math.max(.01,r));D.m.rotation.y+=dt*.5;D.m.rotation.x+=dt*.2;D.g.position.copy(D.m.position);D.g.scale.setScalar(r*3.6);D.g.material.opacity=D.fl>0?.9:.4;$('hp').firstChild.style.width=(1-D.hit/D.hp)*100+'%';$('hp').hidden=!!D.over}
const rank=n=>{let i=0;while(i<TITLE.length-1&&n>=TITLE[i+1][0])i++;return'<p class="rk">'+TITLE[i][1]+'　<b>こわした隕石 '+n+'こ</b>'+(TITLE[i+1]?'<small>あと'+(TITLE[i+1][0]-n)+'こで「'+TITLE[i+1][1]+'」</small>':'')+'</p>'};
const MOVE={warm:['あしぶみ','隕石が来た。ゆっくり ならす'],march:['あしぶみ','拍に合わせて、1歩ごとに 攻撃'],high:['もも上げ','ひざを高く。1歩ごとに 攻撃'],cool:['あしぶみ','空が晴れた。ゆっくり 息をととのえる'],squat:['スクワット','下がって ためて、立って 撃つ'],push:['腕立て','きつければ ひざをつく'],hip:['お尻上げ','あおむけで ひざを立てる'],back:['手と足を のばす','四つんばい。右手と左足、左手と右足'],breath:['しんこきゅう','吸いながら 手を上げる'],play:['隕石！','割って、しゃがんで、よける'],rest:['ひと休み','水を ひとくち']};
const FLOOR={push:1,hip:1,back:1};
// [種類, 本番の秒, その前の準備の秒]
function plan(strong,n=3){const L=[['warm',n>3?90:60,4]],mv=()=>L.push(['play',66,4],['march',35,4],['high',25,0],['squat',42,5],['rest',18,0]);
  if(strong)for(let i=0;i<Math.min(3,n);i++)L.push(['march',22,i?12:4],['high',20,0],['squat',42,5],['push',36,12],['hip',36,8],['back',36,8]);
  const m=strong?Math.max(0,n-3):n;for(let i=0;i<m;i++){mv();if(strong&&!i)L[L.length-5][2]=12}if(!strong)L.push(['play',n>3?108:n>1?72:40,4]);
  L.push(['cool',60,strong&&!m?12:4],['breath',40,3]);return L.map(([k,s,p])=>({k,s,p}))}
const FIG={march:['<circle cx="50" cy="14" r="10"/><path d="M50 27v29M50 56l-5 37M50 56l19 4-3 20M50 33l-19 9 3 13M50 33l17 12 8-14"/>','<circle cx="50" cy="14" r="10"/><path d="M50 27v29M50 56l5 37M50 56l-19 4 3 20M50 33l19 9-3 13M50 33l-17 12-8-14"/>'],
 squat:['<circle cx="50" cy="13" r="10"/><path d="M50 26v30M50 56l-7 36M50 56l8 36M50 33l24 5"/>','<circle cx="46" cy="36" r="10"/><path d="M44 49l-13 24M31 73l28-3-4 23M43 55l30-2"/>'],
 push:['<circle cx="13" cy="38" r="9"/><path d="M24 44l66 32M29 47v32M6 86h90"/>','<circle cx="11" cy="60" r="9"/><path d="M23 65l67 12M30 66l-12-9 10 23M6 86h90"/>'],
 hip:['<circle cx="13" cy="72" r="9"/><path d="M25 76h28l14-27 8 30M6 86h90"/>','<circle cx="13" cy="72" r="9"/><path d="M25 75l27-23 16-4 7 31M6 86h90"/>'],
 back:['<circle cx="20" cy="40" r="9"/><path d="M31 46h37M34 46v33M66 46v33h20M6 86h90"/>','<circle cx="24" cy="33" r="9"/><path d="M34 46h32M38 46v33M62 46v33h18M35 46l-29 4M66 45l29-7M6 86h90"/>'],
 breath:['<circle cx="50" cy="20" r="10"/><path d="M50 33v30M50 63l-9 30M50 63l9 30M50 39l-15 22M50 39l15 22"/>','<circle cx="50" cy="26" r="10"/><path d="M50 39v26M50 65l-9 28M50 65l9 28M50 44l-24-32M50 44l24-32"/>'],
 play:['<circle cx="76" cy="24" r="15"/><circle cx="38" cy="28" r="10"/><path d="M38 40v28M38 68l-13 24M38 68l13 24M38 46l26-14M38 46l-17 14"/>'],rest:['<path d="M28 24h44l-6 62H34zM31 48h38"/>']};
FIG.warm=FIG.cool=FIG.high=FIG.march;
let figK='',figI=-1;function fig(k,i){if(k!==figK){figK=k;figI=-1;$('dfig').innerHTML=FIG[k].map(f=>'<svg viewBox="0 0 100 100">'+f+'</svg>').join('')}i%=FIG[k].length;if(i!==figI){figI=i;[...$('dfig').children].forEach((e,j)=>e.style.visibility=j===i?'visible':'hidden')}}
const txt=(i,t)=>{const e=$(i);if(e.textContent!==t)e.textContent=t};
function dayNext(){const D=G.day;D.i++;const b=D.L[D.i];if(!b)return dayEnd();D.past=D.L.slice(0,D.i).reduce((a,b)=>a+b.s+b.p,0);act(null);if(b.k==='cool')D.over=true;G.seg={k:'day',b,t:G.t,pre:b.p,free:!!FLOOR[b.k]||!!FLOOR[D.L[D.i-1]?.k],n0:B.steps,cnt:0,rep:0,low:false,ph:-1,tk:-1,sp:[]};if(b.p)snd.call(b.k==='squat'||FLOOR[b.k]?'beam':'wall');else dayGo(G.seg)}
function dayGo(S){const b=S.b;S.pre=0;S.t=G.t;S.n0=B.steps;S.free=!!FLOOR[b.k];if(!S.free&&relock.length)lock();if(b.k!=='rest')snd.full();
  if(b.k==='play'){const c=LV[G.lv-1],L=[],pat='rrbrrwrdbrrwrb';let q=Math.ceil(LD('beam')/BEAT),s=1,w=1,k=0;const P=[0,1,0,2,1,3],t=Math.ceil(G.t/(BEAT*2))*BEAT*2;
    for(let i=0;t-G.t+q*BEAT<b.s-1;i++){const a=pat[i%pat.length];if(a==='b')L.push({k:'beam',b:q});else if(a==='w'){L.push({k:'wall',b:q,d:w});w=-w}else{const p=POS[P[k++%6]];L.push({k:'rock',b:q,x:s*p[0],y:p[1]});if(a==='d')L.push({k:'rock',b:q,x:-s*p[0],y:p[1]});s=-s}q+=a==='b'||a==='w'?3.5:c.g}
    G.seg={k:'chart',day:b,t,t0:G.t,L:L.sort((a,c)=>a.b*BEAT-LD(a.k)-c.b*BEAT+LD(c.k)),i:0,end:q};$('dayp').hidden=true}}
// 床の運動のあと：立つ場所と体の大きさを、いま立っている所で合わせ直す
const relock=[];function peek(now){const q=eye.raw;if(!q||!eye.ok)return;relock.push([now,Math.hypot(q.sl[0]-q.sr[0],q.sl[1]-q.sr[1]),(q.sl[0]+q.sr[0])/2]);while(relock.length>1&&now-relock[0][0]>1000)relock.shift()}
function lock(){const f=i=>relock.map(a=>a[i]).sort((a,b)=>a-b)[relock.length>>1],w=f(1);if(w>eye.sw0*.6&&w<eye.sw0*1.7){eye.sw=w;eye.x0=f(2)}eye.ws=[];eye.off=0;eye.near=false;relock.length=0;calm();place()}
function dayStep(S,dt){const D=G.day,b=S.b,M=MOVE[b.k],e=G.t-S.t,p=$('dayp');p.hidden=false;
  if(S.pre){const l=S.pre-e;p.className='pre';txt('dn',M[0]);txt('dh',M[1]);txt('dc','つぎ');txt('dt',String(Math.max(1,Math.ceil(l))));fig(b.k,Math.floor(e/1.2));const k=Math.ceil(l);if(k<=3&&k>0&&k!==S.tk){S.tk=k;snd.tick()}if(l<=0)dayGo(S);return}
  const left=b.s-e,k=Math.ceil(left);p.className=S.free?'floor':'';txt('dt',String(Math.max(0,k)));txt('dn',M[0]);if(k<=3&&k>0&&k!==S.tk){S.tk=k;snd.tick()}
  if(/^(warm|march|high|cool)$/.test(b.k)){const c=B.steps-S.n0,slow=b.k==='warm'||b.k==='cool';if(c>S.cnt){G.n.step+=c-S.cnt;G.score+=(c-S.cnt)*10;const m=Math.floor(c/8)>Math.floor(S.cnt/8);S.cnt=c;snd.step((c%8)/8);if(b.k!=='cool')dmg(HIT.step,m?SX(B.x)-W/2:null,H/2-SY(-.1),true);S.sp.push(G.t)}while(S.sp.length&&G.t-S.sp[0]>4)S.sp.shift();
    const rate=S.sp.length/Math.min(4,Math.max(e,.5))*BEAT;fig(b.k,Math.floor(G.t/BEAT));txt('dc',S.cnt+'歩');txt('dh',e<4||slow?M[1]:rate>.75?'いいペース！':'拍に合わせて もう少し速く');p.classList.toggle('good',!slow&&e>4&&rate>.75)}
  else if(b.k==='squat'){const c=e/(BEAT*6),i=Math.floor(c),h=c%1;if(i*2+(h>.5)!==S.ph){S.ph=i*2+(h>.5);h>.5?tone(440,660,.25,.3):tone(520,330,.25,.3)}fig('squat',h>.12&&h<.6?1:0);
    if(!S.low&&B.drop>.15)S.low=true;else if(S.low&&B.drop<.07){S.low=false;S.rep++;G.n.sq++;dmg(HIT.sq,SX(B.x)-W/2,H/2-SY(-.1),true);G.score+=100;snd.hit(.2,Math.min(S.rep,9));ring(SX(B.x)-W/2,H/2-SY(-.1),0,px()*1.2,0x19c8ff,.4)}txt('dc',S.rep+'回');txt('dh',h>.5?'立って 撃つ！':'下がって ためる')}
  else if(S.free){const c=e/4,i=Math.floor(c),h=c%1;if(i*2+(h>.5)!==S.ph){if(S.ph%2===1){dmg(HIT.fl,0,-H*.1,true);snd.hit(.3,Math.min(i,9))}S.ph=i*2+(h>.5);h>.5?tone(440,660,.3,.4):tone(520,330,.3,.4)}const dn=b.k==='push';fig(b.k,h<.5?1:0);if(b.k==='back')$('dfig').style.transform=i%2?'scaleX(-1)':'';txt('dc',i+1+'回目');txt('dh',b.k==='push'?(h<.5?'下がる':'隕石を おし返す！'):b.k==='hip'?(h<.5?'上げて 撃つ！':'下ろす'):h<.5?'のばして 撃つ！':'もどす')}
  else if(b.k==='breath'){const h=e%8;fig('breath',h<3.5?1:0);txt('dc','');txt('dh',h<3.5?'すって':'ゆっくり はいて');if((h<3.5)!==S.low){S.low=h<3.5;tone(S.low?330:440,S.low?440:294,.9,.18,'sine')}}
  else{fig(b.k,0);txt('dc','');const n=D.L[D.i+1];txt('dh',M[1]+(n?'。つぎは '+MOVE[n.k][0]:''))}
  if(b.k!=='back')$('dfig').style.transform='';
  if(left<=0){if(S.free)G.n.fl++;dayNext()}}
/* 記録：この端末のブラウザの中だけ。[日付, 分, 筋トレ] */
const dstr=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const days=()=>{try{const a=JSON.parse(localStorage.getItem('inseki-day')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
function week(){const n=new Date(),L=days(),W7=[...Array(7)].map((_,i)=>{const d=new Date(n.getFullYear(),n.getMonth(),n.getDate()-(n.getDay()+6)%7+i),k=dstr(d),r=L.filter(a=>a[0]===k);return{k,min:r.reduce((a,b)=>a+b[1],0),st:r.some(a=>a[2])}});return{W7,min:W7.reduce((a,b)=>a+b.min,0),st:W7.filter(d=>d.st).length}}
const needStrong=()=>{const y=new Date();y.setDate(y.getDate()-1);const t=[dstr(),dstr(y)];return week().st<2&&!days().some(a=>a[2]&&t.includes(a[0]))};   // 週2日まで。続けては入れない
function save(){const D=G.day;if(!D||D.saved)return;const m=Math.round(G.t/60);if(m<1)return;D.saved=true;const L=days();L.push([dstr(),m,D.strong&&G.n.fl>=3?1:0]);try{localStorage.setItem('inseki-day',JSON.stringify(L.slice(-800)))}catch(e){}}
function weekHtml(){const w=week(),t=dstr();return'<div class="wk">'+w.W7.map((d,i)=>'<span class="'+(d.min?'on':'')+(d.k===t?' td':'')+'"><i>'+(d.min?d.min:'')+'</i>'+'月火水木金土日'[i]+(d.st?'<u>筋</u>':'')+'</span>').join('')+'</div><p class="wt">今週 <b>'+w.min+'</b> / 150分　筋トレ <b>'+w.st+'</b> / 2日</p><div class="wb"><i style="width:'+Math.min(100,w.min/1.5)+'%"></i></div>'}
let mode='play',strong=false,sets=[1,3,5].includes(store.get('inseki-len'))?store.get('inseki-len'):5;const LEN=()=>Math.round(plan(strong,sets).reduce((a,b)=>a+b.s+b.p,0)/60);function setLen(n){sets=n;store.set('inseki-len',n);document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.l===n)));setStrong(strong)}
function setMode(m){mode=m;try{localStorage.setItem('inseki-mode',m)}catch(e){}document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));document.querySelectorAll('.only-play').forEach(e=>e.hidden=m!=='play');$('daybox').hidden=m!=='day';if(m==='day'){$('week').innerHTML=rank(store.get('inseki-hahen'))+weekHtml();strong=needStrong();setLen(sets)}else seat(pref);if(m==='day')$('how2').textContent='スマホを立てて、2歩さがって立つ。'}
function setStrong(v){strong=v;document.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.g==='1')===v)));$('dd').textContent=(v?'足ぶみ、スクワット、腕立て、お尻上げ、背中。床に手をつける場所で。':'隕石、足ぶみ、もも上げ、スクワット。')+(sets===5?'毎日やると、これだけで週150分に届く。':sets===1?'3回に分けても、合計は同じように貯まる。':'もう1回みじかいのを足すと、1日ぶんに届く。')}
function dayEnd(){save();const n=G.n,D=G.day;clear();G.mode='end';closeCam();$('hud').hidden=$('stop').hidden=true;$('ver').className='';$('et').textContent=D.broken?'うちを 守った！':'きょうの運動 おわり！';$('star').innerHTML='';$('es').innerHTML=rank(store.get('inseki-hahen'))+weekHtml();
  res([['こわした',D.broken+'こ'],['足ぶみ',n.step],['スクワット',n.sq],D.strong?['筋トレ',n.fl+'本']:['割った石',n.rock]]);$('again').hidden=true;$('ask').hidden=false;$('askr').textContent='';document.querySelectorAll('[data-e]').forEach(b=>b.setAttribute('aria-pressed','false'));$('end').hidden=false;snd.win();voice('おつかれさま')}
function feel(d){const n=clamp((G.day?.from||G.lv)+d,1,5);G.lv=n;store.set('inseki-lv',n);document.querySelectorAll('[data-e]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.e===d)));$('askr').textContent=d>0?(n>G.day.from?'つぎは、少し速くする。':'いちばん速い段。ひざを高く、深くしゃがむと、もっと効く。'):d<0?(n<G.day.from?'つぎは、少しゆっくりにする。':'いちばんゆっくりの段。ひざは低くていい。とちゅうで止めてもいい。'):'ちょうどいい。つぎも同じ速さで。'}

/* いま何をすればいいか：次に来るものの絵と、ひとこと。来るまでの残りを帯で出す */
const PIC={rock:'<circle cx="76" cy="24" r="15" fill="#ff8a3a"/><circle cx="38" cy="28" r="10"/><path d="M38 40v28M38 68l-13 24M38 68l13 24M38 46l26-14M38 46l-17 14"/>',
 beam:'<rect x="6" y="14" width="88" height="15" rx="5" fill="#19c8ff"/><circle cx="50" cy="50" r="10"/><path d="M50 61l-6 15M44 76l19 1-5 17M44 76l-15 5 5 13M49 65l19 5"/><path class="a" d="M14 42v24m-8-9 8 10 8-10M86 42v24m-8-9 8 10 8-10"/>',
 wall:'<rect x="66" y="8" width="26" height="84" rx="6" fill="#a04dff"/><circle cx="27" cy="28" r="10"/><path d="M31 39l9 28M40 67l-10 25M40 67l12 25M33 46l-18 12M33 46l17 9"/><path class="a" d="M60 14H42m8-8-10 8 10 8"/>',
 step:'<circle cx="50" cy="17" r="10"/><path d="M50 29v30M50 59l-4 33M50 59l19 5-3 19M50 36l-19 9 3 13M50 36l17 12 8-14"/>',up:'<circle cx="50" cy="34" r="10"/><path d="M50 46v26M50 72l-12 21M50 72l12 21M50 52L29 16M50 52l21-36"/>'};
const WORD=o=>o==='step'?(G.seat?'うでを ふる':'あしぶみ'):o==='up'?'りょうてを うえ':o.k==='rock'?'たたく':o.k==='beam'?(G.seat?'かがむ':'しゃがむ'):(o.d>0?'ひだり':'みぎ')+(G.seat?'に かたむく':'へ よける');
let actK='',actG=false;function act(o,left=1){const e=$('act'),ar=$('arw'),k=!o?'':typeof o==='string'?o:o.k+(o.d||'');if(k!==actK){actK=k;actG=false;e.className=ar.className=k?'on '+(o.k||o):'';if(k){e.firstChild.innerHTML='<svg viewBox="0 0 100 100"'+(o.d<0?' style="transform:scaleX(-1)"':'')+'>'+PIC[o.k||o]+'</svg>';e.children[1].firstChild.textContent=WORD(o);if(o.k==='beam'||o.k==='wall'){const w=o.k==='wall';ar.innerHTML=w?'<b></b>':'<b></b><b></b>';[...ar.children].forEach((b,i)=>{b.textContent=w?(o.d>0?'◀◀':'▶▶'):'▼';b.style.left=SX(w?-o.d*.62:i?.62:-.62)+'px';b.style.top=SY(w?.1:.15)+'px'})}else ar.innerHTML=''}}
  if(k){const g=o.k==='beam'?B.drop>(G.seat?.09:.15):o.k==='wall'?B.x*o.d<(G.seat?-.11:-.15):false;if(g!==actG){actG=g;e.classList.toggle('good',g);ar.classList.toggle('good',g);e.children[1].firstChild.textContent=g?'OK！':WORD(o)}e.children[1].lastChild.firstChild.style.width=clamp(left,0,1)*100+'%';e.classList.toggle('now',left<.16)}}
let cueT=0;function cue(t,l=1.3){const e=$('cue');e.textContent=t;e.classList.toggle('on',!!t);cueT=G.t+l}
const pops=[...Array(8)].map(()=>{const s=document.createElement('span');$('pops').append(s);return s});let pi=0;
function pop(t,x,y,c='#ffe27a',z=30){const s=pops[pi=(pi+1)%8];s.className='';s.textContent=t;s.style.cssText=`left:${clamp(x,70,W-70)}px;top:${y}px;color:${c};font-size:${z}px`;void s.offsetWidth;s.className='go'}
function add(p){G.score+=Math.round(p*(1+Math.min(G.combo,20)*.05));G.combo++}
function startSeg(k){const t=Math.ceil((G.t+.01)/(BEAT*2))*BEAT*2;if(k==='chart'){G.base={...G.n};cue('ステージ'+G.stage+'\n'+ST[G.stage-1].n,2.4);const c=chart(G.stage);G.seg={k,t,L:c.L,i:0,end:c.end,said:{}}}
  if(k==='boss'){G.seg={k,t,n0:B.steps,need:ST[G.stage-1].need,cnt:0,power:0,ph:0,m:null};snd.open();snd.call('beam');$('gauge').hidden=false}
  if(k==='rest'){G.seg={k,t,left:14};$('cue').classList.add('on','sm')}}
function spawn(d,t){const o={...d,t:t+d.b*BEAT,born:G.t,done:false},g=o.k;const mk=(geo,mat)=>{const m=new T.Mesh(geo,mat);scene.add(m);return m};
  if(g==='rock'){const hw=Math.max(.45,room()-.3),up=B.top/(eye.sw/SW)-.3;o.side=o.x<0?-1:1;const bx=clamp(B.x,-.3,.3);o.y=Math.min(o.y,up);if(o.y>-.15&&o.y<.74&&Math.abs(o.x)<.56)o.x=o.side*.56;o.x=clamp(bx+o.x,-hw,hw);o.m=mk(GR[Math.random()*3|0],M.rock);o.g=spr(TG,0xff7a2a);o.a=spr(TR,0xffc46a);o.b2=spr(TR,0xffffff);o.w=[rnd(-3,3),rnd(-3,3)];G.n.rockAll++}
  if(g==='beam'){o.m=mk(GBeam,M.beam);o.x=0;o.y=.5;G.n.duckAll++}if(g==='wall'){o.m=mk(GWall,M.wall);o.x=o.d*.52;o.y=-.15;o.side=o.d;G.n.sideAll++}
  G.objs.push(o)}
function kill(o){scene.remove(o.m);for(const s of[o.g,o.a,o.b2])if(s){scene.remove(s);s.material.dispose()}o.dead=true}
const at=(o,p)=>{const k=(F+FAR)/F,tx=SX(o.x)-W/2,ty=H/2-SY(o.y),mid=split&&o.k==='beam',sx=split&&!mid?SX(0)-W/2+(o.side||1)*riftX:0,sy=mid?H*.05:riftY;return[mix(sx*k,tx,p),mix((H/2-sy)*k,ty,p),mix(-FAR,0,p)]};
function near(o){for(const h of B.hand){if(!h)continue;const ex=h.x+(h.vx||0)*.04,ey=h.y+(h.vy||0)*.04,dx=ex-h.px,dy=ey-h.py,l=dx*dx+dy*dy,u=l?clamp(((o.x-h.px)*dx+(o.y-h.py)*dy)/l,0,1):0;if(Math.hypot(h.px+dx*u-o.x,h.py+dy*u-o.y)<CUR().hit)return h}return null}
// くぐれた・ぶつかったの判定を、画面いっぱいで見せる。ぶつかったら、一瞬止まって砕ける
let stop=0;function verdict(ok,t){const e=$('ver');e.className='';e.innerHTML='<i>'+(ok?'○':'×')+'</i>'+t;void e.offsetWidth;e.className=ok?'ok':'ng'}
function miss(t,x,y){G.combo=0;hurtA=.35;shake=.6;snd.ouch();pop(t,x,y,'#ff9b86',34)}
function step(dt,now){
  if(stop>0){stop-=dt;return}
  G.t+=dt;const U=px(),S=G.seg;if(cueT&&G.t>cueT){cueT=0;$('cue').classList.remove('on')}
  if(S&&S.k==='chart'){
    while(S.i<S.L.length&&S.t+S.L[S.i].b*BEAT-LD(S.L[S.i].k)<=G.t){const d=S.L[S.i++];spawn(d,S.t);if(d.k!=='rock')snd.call(d.k)}
    $('bar').firstChild.style.width=clamp((G.t-S.t)/BEAT/S.end,0,1)*85+'%';if(S.i>=S.L.length&&!G.objs.length&&(!S.day||G.t-S.t0>=S.day.s))S.day?dayNext():startSeg('boss')}
  if(G.day){const D=G.day,q=G.seg;$('bar').firstChild.style.width=clamp((D.past+(q.day?q.day.p+G.t-q.t0:q.b?(q.pre?0:q.b.p)+G.t-q.t:0))/D.all,0,1)*100+'%';if(q.k==='day')dayStep(q,dt);if(G.day&&G.mode==='play')bossDay(dt)}
  for(const o of G.objs){const p=1+(G.t-o.t)/LD(o.k),c=at(o,p);o.m.position.set(...c);const k=clamp((G.t-o.born)*5,0,1);
    if(o.k==='rock'){const r=U*.21*k;o.m.scale.setScalar(r);o.m.rotation.x+=o.w[0]*dt;o.m.rotation.y+=o.w[1]*dt;o.g.visible=true;o.g.position.set(...c);o.g.scale.setScalar(r*3.4);o.g.material.opacity=.5;
      const q=clamp((o.t-G.t)/LEAD,0,1),x=SX(o.x)-W/2,y=H/2-SY(o.y);o.a.visible=o.b2.visible=p<1.02;o.a.position.set(x,y,0);o.a.scale.setScalar(U*.5);o.a.material.opacity=.25+.5*(1-q);o.b2.position.set(x,y,0);o.b2.scale.setScalar(U*(.5+q*1.1));o.b2.material.opacity=clamp(1.1-q*1.4,0,.9);
      if(!o.done&&G.t>o.t-.2&&G.t<o.t+.28){const h=near(o);if(h){o.done=true;const s=clamp((h.v-1)/3.5,0,1);G.n.rock++;dmg(HIT.rock,SX(o.x)-W/2,H/2-SY(o.y));add(100+s*100);snd.hit(s,G.combo-1);burst(c[0],c[1],Math.min(c[2],0),r,0xff7a2a,16+s*16|0,U*(1.2+s*1.3));shake=Math.max(shake,.25+s*.5);pop(s>.6?'すごい！':s>.25?'いいぞ！':'割れた',SX(o.x),SY(o.y)-20,s>.6?'#fff':'#ffe27a',30+s*14);kill(o);continue}}
      if(!o.done&&G.t>=o.t+.28){o.done=true;G.combo=0;pop('のがした',SX(o.x),SY(o.y),'#c9c4e4',26)}if(p>1.3)kill(o)}
    else{const s=U*k;o.m.scale.set(s,s,s);if(o.k==='beam')o.m.rotation.x=Math.max(0,p-1)*3;const good=o.k==='beam'?B.drop>(G.seat?.09:.15):B.x*o.d<(G.seat?-.11:-.15);if(Math.abs(G.t-o.t)<.16&&good)o.ok=true;
      if(!o.done&&G.t>o.t+.16){o.done=true;if(o.ok){add(150);dmg(HIT.big,SX(B.x)-W/2,H/2-SY(0),true);const b=o.k==='beam';G.n[b?'duck':'side']++;b?snd.duck():snd.side();verdict(true,b?'くぐった！':'よけた！')}else{G.combo=0;shake=1;stop=.28;snd.crash();burst(SX(B.x)-W/2,H/2-SY(o.k==='beam'?.3:-.1),20,U*.3,o.k==='beam'?0x19c8ff:0xa04dff,40,U*2.2);kill(o);verdict(false,'ぶつかった！')}}
      if(G.t-o.t>.17){const e=(G.t-o.t-.17)/.16;o.m.scale.multiplyScalar(Math.max(.001,1-e));if(e>=1)kill(o)}}}
  G.objs=G.objs.filter(o=>!o.dead);
  {const L=G.objs.filter(o=>!o.done),b=L.filter(o=>o.k!=='rock').sort((a,c)=>a.t-c.t)[0],q=L.filter(o=>o.k==='rock').sort((a,c)=>a.t-c.t)[0],o=b&&(!q||b.t-q.t<.5)?b:q;act(S&&S.k==='boss'?S.ph===0?'step':S.ph===1?'up':null:o,o?(o.t-G.t)/LD(o.k):1)}
  if(S&&S.k==='boss')boss(S,dt,U);
  if(S&&S.k==='rest'){S.left-=dt;if(S.left<=0){$('cue').classList.remove('on','sm');startSeg('chart')}else $('cue').textContent=S.left>12.6?'':(G.pass?'つぎは ステージ'+G.stage:'もう1回 ステージ'+G.stage)+'\n'+ST[G.stage-1].n+'\nひと息　'+Math.ceil(S.left)}
  $('sc').firstChild.textContent=G.score.toLocaleString();$('sc').lastChild.textContent=G.day&&G.seg?.k==='day'?'':G.combo>1?G.combo+' 連続':''}
function boss(S,dt,U){
  if(!S.m){S.m=new T.Mesh(GB,M.boss);scene.add(S.m);S.g=spr(TG,0xff4020);S.age=0}
  S.age+=dt;RU.hot.value=1;const R=.62+S.power*.05,wob=Math.sin(G.t*2)*.03,py=mix(split?-H*.3:riftY,SY(.95),clamp(S.age/2,0,1)*(1-S.power*.35)),z=mix(-3200,-700,clamp(S.age/2,0,1))-S.power*500,k=(F-z)/F;
  S.m.position.set(wob*U,(H/2-py)*k,z);S.m.scale.setScalar(U*R*k*clamp(S.age/1.2,.05,1)*.8);S.m.rotation.y+=dt*.6;S.m.rotation.x+=dt*.25;S.g.visible=true;S.g.position.copy(S.m.position);S.g.scale.setScalar(U*2.6*k);S.g.material.opacity=.45;
  if(S.ph===0){const c=B.steps-S.n0;if(c>S.cnt){S.cnt=c;G.n.step++;G.score+=20;S.power=clamp(c/S.need,0,1);snd.step(S.power);shake=Math.max(shake,.18);ring(0,H/2-SY(-.1),0,U*(.9+S.power*.6),0xffb84a,.35)}$('gauge').firstChild.style.width=S.power*100+'%';
    if(S.power>=1||S.age>15){S.ph=1;S.at=G.t;snd.full();snd.call('wall')}}
  else if(S.ph===1){const up=B.hand.filter(h=>h&&h.y>.38).length;if(G.t-S.at>.35&&(up===2||up===1&&G.t-S.at>1.6)||G.t-S.at>6){S.ph=2;S.at=G.t;$('cue').classList.remove('on');beam3(U,S)}}
  else if(S.ph===2&&G.t-S.at>.22){S.ph=3;S.at=G.t;const p=S.m.position;burst(p.x,p.y,p.z,U*1.2,0xff5a20,120,U*3.4);burst(0,H/2-py,0,U*.8,0xffd27a,60,U*3);ring(0,H/2-py,0,U*3,0xffffff,.8);shake=1.5;snd.boom();G.score+=Math.round(1000*S.power);G.combo+=3;pop(S.power>=1?'粉々だ！':'なんとか割れた',W/2,SY(.5),'#fff',46);scene.remove(S.m,S.g);RU.hot.value=0;$('gauge').hidden=true;$('gauge').firstChild.style.width=0}
  else if(S.ph===3){S.m.visible=S.g.visible=false;if(G.t-S.at>1.9){stageEnd()}}}
function beam3(U,S){tone(200,1600,.22,.5,'sawtooth',0,5000);const ty=S.m.position.y*F/(F-S.m.position.z);for(const h of B.hand)if(h){const x=SX(h.x)-W/2,y=H/2-SY(h.y);for(let i=0;i<26;i++){const k=si=(si+1)%SN,s=sk[k],u=i/26;s.a=0;s.l=.35;sp.set([mix(x,0,u),mix(y,ty,u),10],k*3);s.v=[rnd(-60,60),rnd(-60,60),0];s.c=[1.3,1.1,.7]}ring(x,y,20,U*.5,0xffffff,.3)}}
function clear(){act(null);$('hp').hidden=true;if(G.day?.m){scene.remove(G.day.m,G.day.g);G.day.m=null}$('dayp').hidden=true;$('cue').classList.remove('sm');relock.length=0;G.objs.forEach(kill);G.objs=[];if(G.seg?.m)scene.remove(G.seg.m,G.seg.g);G.seg=null;RU.hot.value=0;$('gauge').hidden=true;$('gauge').firstChild.style.width=0;$('cue').classList.remove('on')}
function begin(){Object.assign(G,{mode:'play',t:0,score:0,combo:0,round:0,done:0,pass:true,objs:[],seg:null,lost:false,n:{rock:0,rockAll:0,duck:0,duckAll:0,side:0,sideAll:0,step:0,sq:0,fl:0}});G.lv=clamp(store.get('inseki-lv')||2,1,5);BEAT=mode==='day'?LV[G.lv-1].beat:.5;G.day=null;document.body.classList.remove('dayrun');if(mode==='day'){const L=plan(strong,sets);G.seat=false;document.body.classList.add('dayrun');G.day={L,strong,i:-1,past:0,from:G.lv,hit:0,broken:0,born:0,hp:hpOf(L,sets),all:L.reduce((a,b)=>a+b.s+b.p,0)}}B.steps=run.s0=0;run.at=0;nextB=0;RU.o.value=0;$('hud').hidden=false;$('bar').firstChild.style.width=0;snd.open();place();G.day?dayNext():startSeg('chart')}
const stars=n=>'★'.repeat(n)+'<i>'+'★'.repeat(3-n)+'</i>';
function stageEnd(){const d=k=>G.n[k]-G.base[k],r=(d('rock')+d('duck')+d('side'))/Math.max(1,d('rockAll')+d('duckAll')+d('sideAll')),st=r>=.85?3:r>=.65?2:1,key='inseki-st-'+G.stage;
  G.pass=r>=.5;G.last={stage:G.stage,st,pass:G.pass};if(G.pass){G.done++;if(st>store.get(key))store.set(key,st)}G.round++;const top=G.stage===MAXS&&G.pass;if(G.pass&&!top)G.stage++;
  if(top||G.round>=G.sess)return finish();verdict(G.pass,G.pass?'クリア！ '+'★'.repeat(st):'もうすこし！');snd.win();startSeg('rest')}
const res=L=>$('er').replaceChildren(...L.map(([a,b])=>{const d=document.createElement('div'),e=document.createElement('b');e.textContent=b;d.append(e,a);return d}));
function finish(){const n=G.n,l=G.last,all=l.stage===MAXS&&l.pass;clear();G.mode='end';closeCam();$('hud').hidden=true;$('stop').hidden=true;$('ver').className='';
  $('et').textContent=all?'うちを 守りきった！':l.pass?'ステージ'+l.stage+' クリア！':'ステージ'+l.stage+' もうすこし';$('star').innerHTML=stars(l.st);$('es').textContent=G.score.toLocaleString()+'点';$('again').textContent=all?'もう1回':l.pass?'ステージ'+G.stage+'へ':'もう1回';
  $('again').hidden=false;$('ask').hidden=true;res([['割った石',n.rock+'/'+n.rockAll],['しゃがむ',n.duck+'/'+n.duckAll],['よけた',n.side+'/'+n.sideAll],[G.seat?'腕ふり':'足ぶみ',n.step]]);$('end').hidden=false;snd.win();voice(l.pass?'クリア。おつかれさま':'おつかれさま')}
// 最初の画面のステージ選び。どれでも選べる。はじめは、クリアした次のステージを出す
function pickS(n){G.stage=(n-1+MAXS)%MAXS+1;const st=store.get('inseki-st-'+G.stage);$('sn').innerHTML='ステージ'+G.stage+'<small>'+ST[G.stage-1].n+'</small><em>'+stars(st)+'</em>'}window.STAGE=pickS;
{let n=1;while(n<MAXS&&store.get('inseki-st-'+n))n++;pickS(n)}$('sl').onclick=()=>pickS(G.stage-1);$('sr').onclick=()=>pickS(G.stage+1);

/* ===== 立つ場所を決める ===== */
function guide(t){$('guide').hidden=!t;$('guide').innerText=t||''}
let setT=0,resume=false,pref=store.get('inseki-seat')===1;
function seat(v){pref=G.seat=v;store.set('inseki-seat',v?1:0);document.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.s==='1')===v)));const l=$('how').children;l[1].lastChild.textContent=v?'かがむ':'しゃがむ';l[2].lastChild.textContent=v?'かたむく':'横へよける';$('how2').textContent=v?'スマホを立てて、正面に座る。両手を広げても、当たらない所で。':'スマホを立てて、2歩さがる。足は映らなくていい。'}
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>seat(b.dataset.s==='1'));
function drawBone(){const r=Math.min(devicePixelRatio||1,2);bone.width=W*r;bone.height=H*r;bc.setTransform(r,0,0,r,0,0);const q=eye.raw;if(!q)return;bc.strokeStyle=eye.ok?'#ffe27a':'#ff7a59';bc.lineWidth=6;bc.lineCap=bc.lineJoin='round';for(const l of['sl sr','sl el hl','sr er hr']){bc.beginPath();l.split(' ').filter((k,i)=>l.length<6||i<2||q.vis[k]).forEach((k,i)=>bc[i?'lineTo':'moveTo'](V.x+q[k][0]*V.s,V.y+q[k][1]*V.s));bc.stroke()}}
function setup(now){if(!look(now)&&eye.n)return;drawBone();const q=eye.raw;if(!setT)setT=now;
  if(!q&&!useCpu&&now-setT>7000&&eye.n>20){useCpu=true;setT=now;lm=null;make().catch(()=>fail('読み取りの部品を動かせなかった。'));return}
  if(!q){guide(pref&&mode!=='day'?'スマホを立てて、正面に座って':'スマホを立てて、2歩さがって');eye.hold=0;return}if(!eye.ok){guide('顔と両肩を画面に入れて');eye.hold=0;return}
  const m=mid(q.sl,q.sr),wd=Math.hypot(q.sl[0]-q.sr[0],q.sl[1]-q.sr[1]),w=cam.videoWidth,h=cam.videoHeight,lim=Math.min(w,h*.8)*(now-setT<9000?.29:.42);
  if(wd>lim||m[1]+wd*1.1>h){guide(pref&&mode!=='day'?'スマホを少し遠くに。両手を広げられるくらい':'もう1歩さがって。両手を広げられるくらい');eye.hold=0;return}
  if(q.head[1]<wd*.5){guide('頭の上も少し映るように、スマホを起こして');eye.hold=0;return}
  if(Math.abs(m[0]-w/2)>w*.17){guide(m[0]<w/2?'少し右へ。まん中に来て':'少し左へ。まん中に来て');eye.hold=0;return}
  if(!eye.hold||Math.hypot(m[0]-eye.still[0],m[1]-eye.still[1])>wd*.25){eye.hold=now;eye.still=m;eye.acc=[]}
  const v=q.vis,th=v.pl&&v.pr&&v.kl&&v.kr?((q.kl[1]+q.kr[1])-(q.pl[1]+q.pr[1]))/2/wd:null;   // ももの縦の長さ（肩幅を1として）。立つと約1.2、座ると短く映る。ひざが映らなければ null
  eye.acc.push([wd,m[0],th]);const ts=eye.acc.map(a=>a[2]).filter(a=>a!=null).sort((a,b)=>a-b);eye.thigh=ts.length>eye.acc.length*.7?ts[ts.length>>1]:null;G.seat=mode==='day'?false:eye.thigh==null?pref:eye.thigh<.88?true:eye.thigh>1.08?false:pref;guide(G.seat?'座って遊ぶ形だね。そのまま':'いいよ。そのまま');
  if(now-eye.hold>900&&eye.acc.length>5){const f=i=>eye.acc.map(a=>a[i]).sort((a,b)=>a-b)[eye.acc.length>>1];eye.sw=f(0);eye.x0=f(1);eye.near=false;eye.sw0=eye.sw;eye.ws=[];eye.off=0;calm();body(q,now);eye.n=0;eye.t0=now;guide('');bone.hidden=true;if(resume){resume=false;eye.seen=now;G.lost=false;G.mode='play';place()}else begin()}}
function closeCam(){stream?.getTracks().forEach(t=>t.stop());stream=null;cam.srcObject=null;cam.hidden=bone.hidden=$('fade').hidden=true;lastV=-1}
function home(){if(G.mode==='play'||G.mode==='setup'&&resume)save();G.day=null;resume=false;clear();closeCam();guide('');G.mode='title';pickS(G.stage);split=false;RU.o.value=1;$('hud').hidden=$('end').hidden=$('stop').hidden=true;$('top').hidden=false;setMode(mode);place();try{speechSynthesis.cancel()}catch(e){}}
function fail(t){home();$('msg').textContent=t;$('msg').hidden=false}
let busy=false,warm=false;   // warm：重い初回の読み取りを、映像を見せる前に済ませる（見せてからだと、映像が固まって見える）
async function start(){if(busy)return;busy=true;audio();voice('スマホを立てて、2歩さがってね');$('msg').hidden=true;
  try{if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'NotAllowedError'});
    clear();stream=await navigator.mediaDevices.getUserMedia(WANT());cam.style.opacity=0;stall=tried=remade=0;
    G.mode='wait';$('top').hidden=$('end').hidden=true;$('stop').hidden=false;guide('準備しているよ');cam.srcObject=stream;cam.hidden=bone.hidden=$('fade').hidden=false;await cam.play();place();await prepare();if(!stream)return;if(!warm){guide('体を読む準備。少し待ってね');await new Promise(r=>setTimeout(r,60));const k=document.createElement('canvas');k.width=640;k.height=480;k.getContext('2d').fillRect(0,0,640,480);for(let i=0;i<3;i++){tsL=Math.max(tsL+1,Math.ceil(performance.now()));try{lm.detectForVideo(k,tsL)}catch(e){}await new Promise(r=>setTimeout(r,20))}warm=true;if(!stream)return}
    try{await navigator.wakeLock?.request('screen')}catch(e){}Object.assign(eye,{hold:0,raw:null,n:0,t0:0});setT=0;cam.style.opacity=1;G.mode='setup'}
  catch(e){const n=e?.name;fail(n==='NotAllowedError'?'カメラがまだ使えない。いま許可したなら、もう一度ボタンを押して。だめなら、SafariかChromeで開いてね。':n==='NotFoundError'?'カメラが見つからなかった。':'準備に失敗した。電波のいいところで、もう一度押してみて。（'+String(e?.message||n).slice(0,80)+'）')}finally{busy=false}}
document.querySelectorAll('[data-r]').forEach(b=>b.onclick=start);$('again').onclick=start;$('back').onclick=$('stop').onclick=home;
$('mute').onclick=()=>{G.mute=!G.mute;$('mute').textContent=G.mute?'音を出す':'音を消す';if(out)out.gain.value=G.mute?0:.8};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode!=='title'&&G.mode!=='end')home()});
addEventListener('resize',size);let vk='';cam.addEventListener('resize',()=>{place();const k=cam.videoWidth>cam.videoHeight?'w':'h';if(G.mode==='play'&&vk&&k!==vk){ // 遊んでいる途中で向きを変えた：立つ場所を合わせ直して、続きから
  resume=true;Object.assign(eye,{hold:0,raw:null,ok:false,n:0});setT=0;G.mode='setup';bone.hidden=false}vk=k});

/* ===== 毎コマ ===== */
const deco=[...Array(7)].map((_,i)=>{const m=new T.Mesh(GR[i%3],M.rock);m.visible=false;scene.add(m);return{m,p:i/7,x:rnd(-1,1),y:rnd(-.6,.35)}});
function title(dt){const k=(F+FAR)/F;for(const d of deco){d.p+=dt*.22;if(d.p>1.12){d.p=0;d.x=rnd(-1,1);d.y=rnd(-.55,.3)}d.m.visible=true;d.m.position.set(mix(0,d.x*W*.6,d.p),mix((H/2-riftY)*k,-d.y*H,d.p),mix(-FAR,0,d.p));d.m.scale.setScalar(Math.min(W,H)*.09);d.m.rotation.x+=dt*(1+d.x);d.m.rotation.y+=dt*1.3}}
let last=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=clamp((now-last)/1000,0,.1);last=now;RU.t.value+=dt;
  if(G.mode==='title'||G.mode==='end')title(dt);else deco.forEach(d=>d.m.visible=false);
  if(G.mode==='setup'||G.mode==='play')guard(dt,now);
  if(G.mode==='setup'){try{setup(now)}catch(e){console.error(e)}if(!resume)RU.o.value=0}
  if(G.mode==='wait')RU.o.value=0;
  if(G.mode==='play'){if(G.fake)G.fake(now);else if(look(now)&&eye.raw){if(G.seg?.free)peek(now);else body(eye.raw,now)}
    const lost=G.fake||G.seg?.free?false:now-eye.seen>1200?1:eye.near?2:false;if(lost!==G.lost){if(lost===2){snd.near()}G.lost=lost;guide(lost===1?'顔と両肩を画面に入れて':lost===2?'近いよ！ うしろへさがって':'')}
    RU.o.value=mix(RU.o.value,1,1-Math.exp(-dt*3));if(!lost){step(dt,now);if(G.mode==='play'&&!/breath|rest/.test(G.seg?.b?.k))music()}}
  if(G.mode==='play'&&now-placeT>1000){placeT=now;if(Math.abs(eye.sw/placeW-1)>.12)place(),placeW=eye.sw}   // 大きさが変わったら、裂け目も置き直す
  if(split&&G.mode==='play'){const k=(F+FAR)/F,c=SX(0)-W/2;rift.position.x=(c-riftX)*k;rift2.position.x=(c+riftX)*k}
  drawHands(now);fx(dt);rn.render(scene,camera)}
window.FACE=()=>{const sw=eye.sw*V.s,cx=SX(B.x),t=SY(0)-sw*1.05,b=SY(0)-sw*.15,hw=sw*.36,hit=(x,y,r)=>Math.hypot(Math.max(0,Math.abs(x-cx)-hw),Math.max(0,t-y,y-b))<r,pr=v=>{const k=F/(F-v.z);return[W/2+v.x*k,H/2-v.y*k,k]};   // 試験用：顔に重なっているもの
  const o={rock:false,mark:false,rift:false};for(const e of G.objs)if(e.k==='rock'){const[x,y,k]=pr(e.m.position);if(G.t<e.t&&hit(x,y,e.m.scale.x*k*.9))o.rock=true;if(e.a.visible&&hit(e.a.position.x+W/2,H/2-e.a.position.y,px()*.2))o.mark=true}
  for(const m of[rift,rift2])if(m.visible){const[x,y,k]=pr(m.position);if(Math.abs(x-cx)<hw+m.scale.x*k*.8&&y+m.scale.y*k*.75>t)o.rift=true}return o};
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>setLen(+b.dataset.l));document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>setStrong(b.dataset.g==='1'));document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>feel(+b.dataset.e));
seat(pref);{let m='';try{m=localStorage.getItem('inseki-mode')}catch(e){}setMode(m==='day'?'day':'play')}G.plan=plan;size();requestAnimationFrame(frame);G.step=step;G.begin=begin;G.scene=scene;
