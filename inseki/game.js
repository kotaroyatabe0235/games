import * as T from './three.min.js';
/* ===== 道具 ===== */
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const cam=$('cam'),bone=$('bone'),bc=bone.getContext('2d');
let W=1,H=1;const V={x:0,y:0,w:1,h:1,s:1};   // 映像を画面のどこに、何倍で置いたか
const G={mode:'title',t:0,score:0,combo:0,best:0,hp:100,seat:false,legs:false,max:0,objs:[],n:{},seg:null,lost:false,mute:false};window.G=G;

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
let vf=0,stall=0,tried=0,triedAt=0,remade=0,opening=false,mending=false;window.SIGN=()=>vf+' '+sign()+(G.seat?'座':'立')+' よこ'+B.x.toFixed(2)+' 肩幅'+Math.round(eye.sw)+' しずみ'+B.drop.toFixed(2)+' 足'+run.n.join('/')+' ひざ'+B.lift.toFixed(2)+'/'+TH.toFixed(2)+' 上げた'+B.lifts+(G.legs?'':' 足なし');
const WANT=()=>({audio:false,video:{facingMode:'user',width:{ideal:innerWidth>innerHeight?854:640},height:{ideal:480},frameRate:{ideal:30}}});
const sign=()=>{const t=stream?.getVideoTracks()[0];return'（印 '+[cam.paused?'停':'動',cam.readyState,t?t.readyState[0]+(t.muted?'消':''):'無',cam.videoWidth+'x'+cam.videoHeight,useCpu?'C':'G',Math.round(eye.ms),tried].join(' ')+'）'};
if(cam.requestVideoFrameCallback){const f=()=>{vf++;cam.requestVideoFrameCallback(f)};cam.requestVideoFrameCallback(f)}
async function reopen(){opening=true;try{stream?.getTracks().forEach(t=>t.stop());const n=await navigator.mediaDevices.getUserMedia(WANT());if(!stream){n.getTracks().forEach(t=>t.stop());return}stream=n;cam.srcObject=n;await cam.play()}catch(e){}finally{opening=false}}
function guard(dt,now){if(!stream||G.fake||opening)return;stall+=dt;if(stall<1.2)return;stall=0;tried++;triedAt=now;mending=true;guide('カメラをつなぎ直しているよ');if(tried===1)cam.play().catch(()=>{});else if(tried<4)reopen();else fail('カメラの映像が止まった。もう一度ボタンを押して。'+sign())}
function look(now){ // 1コマ読む。新しい映像が来ていなければ何もしない
  if(!stream||cam.readyState<2||cam.paused||stream.getVideoTracks()[0]?.readyState!=='live')return false;const key=cam.currentTime+':'+vf;if(key===lastV)return false;stall=0;if(mending){mending=false;G.lost=null}if(tried&&now-triedAt>4000)tried=0;if(!lm)return false;lastV=key;
  const a=performance.now();let r;tsL=Math.max(tsL+1,Math.ceil(now));try{r=lm.detectForVideo(cam,tsL);bad=0}catch(e){if(++bad===4){const o=lm;lm=null;bad=0;try{o.close()}catch(_){}if(++remade>1)useCpu=true;if(remade>3)fail('体の読み取りが止まった。もう一度ボタンを押して。'+sign());else make().catch(()=>fail('読み取りの部品が止まった。もう一度ボタンを押して。'))}return false}eye.ms=mix(eye.ms||20,performance.now()-a,.1);if(!eye.t0)eye.t0=now;eye.n++;
  const p=r.landmarks[0];if(!p){eye.raw=null;return true}
  const w=cam.videoWidth,h=cam.videoHeight,q={vis:{}};for(const k in J){const m=p[J[k]];q[k]=[(1-m.x)*w,m.y*h,m.z*w];q.vis[k]=(m.visibility??1)>.5&&m.y>-.04&&m.y<1.04&&m.x>-.04&&m.x<1.04}
  const v=q.vis;eye.raw=q;eye.ok=v.head&&v.sl&&v.sr;if(v.head&&(v.sl||v.sr)||v.sl&&v.sr)eye.seen=now;return true}
/* 体：横の位置 x、沈み drop、足ぶみ steps、手 hand[左,右] の位置と速さ。単位は L、上が正、肩の高さが 0 */
const B={x:0,drop:0,steps:0,top:0,hand:[null,null],lift:0,lifts:0,up:false,upT:-9,knee:null};window.B=B;
const run0=()=>({h:[],y:0,n:[0,0,0,0],b:[0,0,0,0],a:[],s0:B.steps,at:0,t:0}),run=run0();
/* 腿上げ：腰とひざの高さの差が縮む分と、ひざが前に出る分を足して見る。ひざが画面の下に切れていても、読み取りは位置を見つもる。
   切れた画角では左右がまざりやすいので、「どちらかのひざが上がった」とだけ数える */
let TH=.07;const kn={b:[[0,0],[0,0]],s:[0,0],on:[false,false],pk:0,peaks:[],at:0,since:0,ok:false};window.KN=kn;
const legs=q=>{const L=eye.sw/SW;return['l','r'].map(c=>[(q['k'+c][1]-q['p'+c][1])/L,(q['k'+c][2]-q['p'+c][2])/L])};
const hips=q=>Math.max(q.pl[1],q.pr[1])<cam.videoHeight*1.01;   // 腰が映っているか
function kneeReset(b){kn.b=b;kn.s=[0,0];kn.on=[false,false];kn.pk=0;kn.peaks=[];kn.at=kn.since=0;B.lift=0;B.up=false;B.knee=null}
function knee(q,now){if(G.seat)return;kn.ok=hips(q);if(!kn.ok||B.drop>.13){kn.on=[false,false];B.up=false;B.lift=0;B.knee=null;return}
  const d=legs(q);let best=0;d.forEach((v,i)=>{const b=kn.b[i],s=kn.s[i]=mix(kn.s[i],(b[0]-v[0])+.15*clamp(b[1]-v[1],-.3,1.2),.7);
    if(Math.abs(s)<TH*.5||s<0){b[0]=mix(b[0],v[0],.02);b[1]=mix(b[1],v[1],.02)}   // 立っている間だけ、もとの高さをゆっくり合わせる
    if(!kn.on[i]&&s>TH){kn.on[i]=true;if(now-kn.at>200){B.lifts++;B.upT=G.t}kn.at=now}else if(kn.on[i]&&s<TH*.55)kn.on[i]=false;if(s>kn.s[best])best=i});
  B.lift=kn.s[best];const up=kn.on[0]||kn.on[1];if(up){if(!B.up)kn.since=now;kn.pk=Math.max(kn.pk,B.lift)}else if(kn.pk){kn.peaks.push(kn.pk);kn.pk=0}B.up=up;
  if(up&&now-kn.since>9000&&!G.objs.some(o=>o.k==='hold')){kn.b=d;kn.s=[0,0];kn.on=[false,false];B.up=false}   // ずっと上がったまま：立つ場所が変わっただけなので、合わせ直す
  const c=q[best?'kr':'kl'];B.knee=up?[(c[0]-eye.x0)/(eye.sw/SW),(B.top-c[1])/(eye.sw/SW)]:null}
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
  knee(q,now);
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
const snd={crash(){noise(.5,1,3500,90);tone(150,38,.5,1,'sawtooth',0,900);tone(90,30,.6,.9,'sine');tone(233,196,.35,.3,'square',.08,1500)},call(k){k==='beam'?(tone(880,440,.16,.3),tone(660,330,.2,.3,'triangle',.16)):/kick|clap|run|hold/.test(k)?[0,1,2].forEach(i=>tone(392*(1+i*.25),392*(1+i*.25),.1,.3,'square',i*.09,2600)):k==='press'?(tone(330,660,.3,.35),tone(495,990,.3,.25)):k==='hard'?(tone(260,260,.1,.4,'square',0,1800),tone(260,260,.1,.4,'square',.14,1800),tone(390,390,.16,.4,'square',.28,1800)):(tone(520,780,.14,.3),tone(520,780,.14,.3,'triangle',.18))},near(){tone(660,440,.25,.35,'triangle');tone(660,440,.25,.35,'triangle',.3)},hit(p,c){noise(.22+p*.12,.8,7000,300);noise(.06,.7,3000,2500,0,'highpass');tone(170,45,.22,.8,'sine');const f=330*2**(SC[Math.min(c,9)]/12);tone(f,f,.28,.22,'triangle',.01);tone(f*2,f*2,.2,.1,'sine',.02)},duck(){noise(.5,.5,400,2600,0,'bandpass');tone(660,990,.2,.22)},side(){noise(.5,.5,500,1900,0,'bandpass');tone(740,1110,.2,.22)},ouch(){noise(.3,.6,700,70);tone(110,45,.35,.7,'sawtooth',0,600)},step(k){tone(120+k*90,60+k*50,.13,.55,'sine');tone(300+k*600,300+k*600,.07,.12,'square',0,2200)},full(){[0,4,7,12].forEach((n,i)=>tone(440*2**(n/12),440*2**(n/12),.3,.25,'sawtooth',i*.06,3000))},boom(){noise(1.6,1,6000,60);tone(140,24,1.3,1,'sine');tone(70,22,1.5,.8,'triangle',.05)},open(){noise(2,.5,120,1800,0,'bandpass');tone(55,110,1.8,.4,'sawtooth',0,500)},win(){[0,4,7,12,16].forEach((n,i)=>tone(392*2**(n/12),392*2**(n/12),.6,.25,'triangle',i*.12))},tick(){tone(880,880,.07,.3,'square',0,3000)}};
let BEAT=.5,nextB=0;   // 1分に120拍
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
const FAR=5000,LEN=600,lv=t=>clamp(t/LEN,0,1),LD=(k,t)=>/rock|kick|clap|hard/.test(k)?mix(2.6,1.7,lv(t)):mix(3.1,2.2,lv(t));   // 出てから当たるまでの秒。体ごと動くものは長め。10分かけて、少しずつ速くなる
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
const M={rock:rockMat(0xff6a1a,0x6b5a58),beam:rockMat(0x19c8ff,0x4f6070),wall:rockMat(0xa04dff,0x5d5272),leg:rockMat(0x3dff74,0x4a6650),press:rockMat(0xff4fc0,0x6b5064),hard:rockMat(0xffd23a,0x565a74),boss:rockMat(0xff3318,0x5a4648)};
function lump(g,k,f=1.6){const p=g.attributes.position,seed=Math.random()*50,n=(x,y,z)=>Math.sin(x*f+seed)*Math.cos(y*f*1.3+seed*2)*.6+Math.sin(z*f*1.7+x*2.1+seed)*.4;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=1+k*n(x,y,z);p.setXYZ(i,x*d,y*d,z*d)}g.computeVertexNormals();return g}
const GR=[0,1,2].map(()=>lump(new T.IcosahedronGeometry(1,3),.24,2)),GB=lump(new T.IcosahedronGeometry(1,5),.2,2.4);
function slab(w,h,d,sw,sh){const g=new T.BoxGeometry(w,h,d,sw,sh,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.sin(x*9+y*7)*.5+Math.sin(y*13-x*5+z*8)*.5;p.setXYZ(i,x+a*.035,y+Math.sin(x*11+z*6)*.03,z+a*.05)}g.computeVertexNormals();return g}
const GBeam=slab(2.9,.3,.34,22,3),GWall=slab(1,2.5,.34,7,18),GPress=slab(2.3,.62,.6,20,6);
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
const kneeS=[spr(TG,0x5dff9a),spr(TR,0x5dff9a)],fire=[...Array(18)].map(()=>spr(TG,0xff6a24));
function drawKnee(){const p=G.mode==='play'&&G.legs&&B.knee;kneeS.forEach((s,i)=>{s.visible=!!p;if(p){s.position.set(SX(p[0])-W/2,H/2-SY(p[1]),39);s.scale.setScalar(px()*(i?.34:.8));s.material.opacity=i?.9:.45}})}
function drawHands(now){hands.forEach((o,i)=>{const h=B.hand[i],on=!!h&&G.mode==='play';o.g.visible=o.c.visible=o.r.visible=on;if(!on){o.h.length=0;o.tr.forEach(s=>s.visible=false);return}
  const U=px(),late=clamp((now-h.at)/1000,0,.05)+.03,x=SX(h.x+(h.vx||0)*late)-W/2,y=H/2-SY(h.y+(h.vy||0)*late),k=clamp(h.v/4,0,1),arm=G.seg?.power||0;o.h.unshift([x,y]);if(o.h.length>10)o.h.pop();
  o.g.position.set(x,y,40);o.g.scale.setScalar(U*(.5+k*.25+arm*.35));o.g.material.opacity=.5-arm*.12;o.c.position.set(x,y,42);o.c.scale.setScalar(U*.17);o.r.position.set(x,y,41);o.r.scale.setScalar(U*.27);o.r.material.opacity=.9;
  o.tr.forEach((s,j)=>{const p=o.h[j+1];s.visible=!!p&&k>.15;if(s.visible){s.position.set(p[0],p[1],38);s.scale.setScalar(U*.34*(1-j/10));s.material.opacity=k*.6*(1-j/9)}})})}
/* ===== ゲームの流れ：10分。はじめから全部まざる。間と速さだけが、ゆっくり上がる ===== */
const POS=[[.82,.16],[.66,.74],[.6,-.36],[.28,.98]],PAT=[0,1,0,2,1,3];
const store={get:k=>{try{return+localStorage.getItem(k)||0}catch(e){return 0}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
// 減る量。読みまちがいがあっても続けられるように、体力は多め。5回続けて成功すると少しもどる
const LOSS={rock:3,kick:4,clap:4},HEAL=3,lose=k=>LOSS[k]||6;
const BAG={leg:['R','b','K','R','w','X','D','H','R','P','C','T'],arm:['R','b','R','w','D','P','R','T']};
const BREATH=[90,270,440],BSEC=8,BT=[170,350,510];   // ひと息の時刻と、ボスが来る時刻（秒）
function deal(S){ // 次の1つを決めて、並べる。S.q は次に当たる時刻
  if(!S.bag.length){S.bag=BAG[G.legs?'leg':'arm'].slice();for(let i=S.bag.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[S.bag[i],S.bag[j]]=[S.bag[j],S.bag[i]]}if(S.bag[0]===S.last){S.bag.push(S.bag.shift())}
    for(let i=1;i<S.bag.length-1;i++)if(S.bag[i]===S.bag[i-1]){const j=S.bag.findIndex((c,j)=>j>i&&c!==S.bag[i]);if(j>0)[S.bag[i],S.bag[j]]=[S.bag[j],S.bag[i]]}}
  if(S.k==='mix'){if(S.q>=BT[S.bi]){S.wait=true;return}if(S.q>=BREATH[S.br]){S.L.push({k:'breath',t:S.q-1,at:S.q-1});S.br++;S.q+=BSEC;return}}else if(S.bag[0]==='X'){S.bag.push(S.bag.shift());if(S.bag[0]==='X')S.bag[0]='K'}   // ボスの攻撃に、走るのは混ぜない（力をためる所で足ぶみをするので）
  const c=S.last=S.bag.shift(),v=lv(S.q),tr=mix(2.2,1.35,v),put=(k,o={})=>{const t=Math.round((S.q+(o.w||0))*4)/4;S.L.push({k,t,at:t-LD(k,t),...o})},rock=two=>{const p=POS[PAT[S.p++%6]],s=S.s;S.s=-s;put('rock',{x:s*p[0],y:p[1]});if(two)put('rock',{x:-s*p[0],y:p[1]})};let e=0;
  if(c==='R'){const g=mix(1.5,.8,v),n=2+(Math.random()<.5)+(v>.4);for(let i=0;i<n;i++){rock();S.q+=g}e=tr-g}
  else if(c==='D'){rock(true);e=tr}
  else if(c==='b'){put('beam');e=tr+.2}
  else if(c==='w'){S.w=-S.w;put('wall',{d:S.w});e=tr+.2;if(v>.45&&Math.random()<.6){S.w=-S.w;put('wall',{d:S.w,w:mix(2.1,1.6,v)});e+=mix(2.1,1.6,v)}}
  else if(c==='K'){const g=mix(1.9,1.25,v);put('kick',{x:.2*S.s});put('kick',{x:-.2*S.s,w:g});e=tr+g}
  else if(c==='C'){put('clap',{x:0});e=tr}
  else if(c==='X'){put('run',{dur:5,need:Math.round(mix(7,10,v))});e=5+tr}
  else if(c==='H'){const d=mix(1.5,2.5,v);put('hold',{dur:d});e=d+tr}
  else if(c==='P'){const d=mix(1.5,2.5,v);put('press',{dur:d});e=d+tr}
  else if(c==='T'){const d=mix(3.8,3,v);put('hard',{dur:d,x:.5*S.s,y:.12});S.s=-S.s;e=d+tr}
  S.q+=e;S.L.sort((a,b)=>a.at-b.at)}
const txt=(i,t)=>{const e=$(i);if(e.textContent!==t)e.textContent=t};

/* いま何をすればいいか：次に来るものの絵と、ひとこと。来るまでの残り（続ける動きは、どこまでできたか）を帯で出す */
const PIC={rock:'<circle cx="76" cy="24" r="15" fill="#ff8a3a"/><circle cx="38" cy="28" r="10"/><path d="M38 40v28M38 68l-13 24M38 68l13 24M38 46l26-14M38 46l-17 14"/>',
 beam:'<rect x="6" y="14" width="88" height="15" rx="5" fill="#19c8ff"/><circle cx="50" cy="50" r="10"/><path d="M50 61l-6 15M44 76l19 1-5 17M44 76l-15 5 5 13M49 65l19 5"/><path class="a" d="M14 42v24m-8-9 8 10 8-10M86 42v24m-8-9 8 10 8-10"/>',
 wall:'<rect x="66" y="8" width="26" height="84" rx="6" fill="#a04dff"/><circle cx="27" cy="28" r="10"/><path d="M31 39l9 28M40 67l-10 25M40 67l12 25M33 46l-18 12M33 46l17 9"/><path class="a" d="M60 14H42m8-8-10 8 10 8"/>',
 kick:'<circle cx="80" cy="36" r="14" fill="#3dff74"/><circle cx="36" cy="16" r="10"/><path d="M36 28v30M36 58l-4 34M36 58l25-8-3 24M36 36l-17 12M36 36l18 6"/>',
 clap:'<circle cx="62" cy="36" r="11" fill="#3dff74"/><circle cx="36" cy="14" r="10"/><path d="M36 26v32M36 58l-4 34M36 58l26-5-2 23M36 33l25-11M36 33l-16 14"/><path class="a" d="M80 16v14m-7-6 7 8 7-8M80 66V52m-7 6 7-8 7 8"/>',
 run:'<circle cx="50" cy="15" r="10"/><path d="M50 27v29M50 56l-6 30M50 56l21-3-3 22M50 34l-19 9 3 13M50 34l17 11 8-14"/><path class="a" d="M8 94h84"/>',
 hold:'<circle cx="50" cy="14" r="10"/><path d="M50 26v32M50 58l-3 34M50 58l23-4-3 23M50 35H22M50 35h28"/><path class="a" d="M8 84h28M62 90h30"/>',
 press:'<rect x="8" y="4" width="84" height="16" rx="5" fill="#ff4fc0"/><circle cx="50" cy="42" r="10"/><path d="M50 54v22M50 76l-13 18M50 76l13 18M50 58L26 26M50 58l24-32"/>',
 hard:'<circle cx="70" cy="30" r="23" fill="#ffd23a"/><circle cx="27" cy="34" r="10"/><path d="M27 46v24M27 70l-11 23M27 70l13 23M27 51l22-12M27 51L13 63"/><path d="M63 20h13l-8 9c12 0 10 14-1 13l-5-2" style="stroke:#1a1530;stroke-width:5"/>',
 step:'<circle cx="50" cy="17" r="10"/><path d="M50 29v30M50 59l-4 33M50 59l19 5-3 19M50 36l-19 9 3 13M50 36l17 12 8-14"/>',up:'<circle cx="50" cy="34" r="10"/><path d="M50 46v26M50 72l-12 21M50 72l12 21M50 52L29 16M50 52l21-36"/>'};
const WORD=o=>o==='step'?(G.seat?'うでを ふる':'あしぶみ'):o==='up'?'りょうてを うえ':o.k==='rock'?'たたく':o.k==='beam'?(G.seat?'かがむ':'しゃがむ'):o.k==='wall'?(o.d>0?'ひだり':'みぎ')+(G.seat?'に かたむく':'へ よける'):{kick:'ひざで ける',clap:'ひざと手で はさむ',run:'ひざを上げて はしる',hold:'かたあしで とまる',press:'りょうてで ささえる',hard:'3回 たたく'}[o.k];
const DOWN=()=>G.seat?.09:.15,SIDE=()=>G.seat?-.11:-.15,both=()=>B.hand.filter(h=>h&&h.y>.33).length===2||B.hand.some(h=>h&&h.y>.45)&&B.hand.some(h=>!h);
const okNow=o=>o.k==='beam'?B.drop>DOWN():o.k==='wall'?B.x*o.d<SIDE():o.k==='hold'?B.up:o.k==='press'?both():false;
let actK='',actG=false;function act(o,left=1){const e=$('act'),ar=$('arw'),k=!o?'':typeof o==='string'?o:o.k+(o.d||'');if(k!==actK){actK=k;actG=false;e.className=ar.className=k?'on '+(o.k||o):'';if(k){e.firstChild.innerHTML='<svg viewBox="0 0 100 100"'+(o.d<0?' style="transform:scaleX(-1)"':'')+'>'+PIC[o.k||o]+'</svg>';e.children[1].firstChild.textContent=WORD(o);if(o.k==='beam'||o.k==='wall'){const w=o.k==='wall';ar.innerHTML=w?'<b></b>':'<b></b><b></b>';[...ar.children].forEach((b,i)=>{b.textContent=w?(o.d>0?'◀◀':'▶▶'):'▼';b.style.left=SX(w?-o.d*.62:i?.62:-.62)+'px';b.style.top=SY(w?.1:.15)+'px'})}else ar.innerHTML=''}}
  if(k){const g=okNow(o);if(g!==actG){actG=g;e.classList.toggle('good',g);ar.classList.toggle('good',g);if(!o.dur)e.children[1].firstChild.textContent=g?'OK！':WORD(o)}e.children[1].lastChild.firstChild.style.width=clamp(o.on?o.pr:left,0,1)*100+'%';e.classList.toggle('now',!!o.on||left<.16)}}
let cueT=0;function cue(t,l=1.3){const e=$('cue');e.textContent=t;e.classList.toggle('on',!!t);cueT=G.t+l}
const pops=[...Array(8)].map(()=>{const s=document.createElement('span');$('pops').append(s);return s});let pi=0;
function pop(t,x,y,c='#ffe27a',z=30){const s=pops[pi=(pi+1)%8];s.className='';s.textContent=t;s.style.cssText=`left:${clamp(x,70,W-70)}px;top:${y}px;color:${c};font-size:${z}px`;void s.offsetWidth;s.className='go'}
function add(p){G.score+=Math.round(p*(1+Math.min(G.combo,20)*.05));G.combo++;G.max=Math.max(G.max,G.combo);if(G.combo%5===0&&G.hp<100){G.hp=Math.min(100,G.hp+HEAL);$('hp').classList.remove('heal');void $('hp').offsetWidth;$('hp').classList.add('heal')}}
function hurt(k){G.combo=0;G.hp=Math.max(0,G.hp-lose(k));hurtA=Math.max(hurtA,k==='rock'?.16:.35);shake=Math.max(shake,k==='rock'?.2:.7);if(k==='rock')tone(180,70,.2,.45,'sawtooth',0,700);else snd.ouch()}
const low=()=>(B.top-cam.videoHeight)/(eye.sw/SW);   // 映像の下の端
function spawn(d){const o={...d,ld:d.t-d.at,born:G.t,done:false,on:false,pr:0},g=o.k;if(g==='breath'){cue('ひと息\nのこり '+Math.round((LEN-G.t)/60)+'分',5);$('cue').classList.add('sm');return}
  const mk=(geo,mat)=>{const m=new T.Mesh(geo,mat);scene.add(m);return m},hw=Math.max(.45,room()-.3),up=B.top/(eye.sw/SW)-.3,bx=clamp(B.x,-.3,.3);G.n[g+'All']=(G.n[g+'All']||0)+1;o.l0=null;
  if(/rock|kick|clap|hard/.test(g)){o.side=(o.x||S1())<0?-1:1;if(g==='rock'){o.y=Math.min(o.y,up);if(o.y>-.15&&o.y<.74&&Math.abs(o.x)<.56)o.x=o.side*.56}if(g==='kick'||g==='clap')o.y=Math.max(g==='kick'?-.74:-.6,low()+.3);o.x=clamp(bx+o.x,-hw,hw);o.m=mk(GR[Math.random()*3|0],g==='rock'?M.rock:g==='hard'?M.hard:M.leg);const c=g==='rock'?[0xff7a2a,0xffc46a]:g==='hard'?[0xffc42a,0xffe27a]:[0x3dff74,0x9dffb8];o.g=spr(TG,c[0]);o.a=spr(TR,c[1]);o.b2=spr(TR,0xffffff);o.w=[rnd(-3,3),rnd(-3,3)];o.r=g==='hard'?.34:g==='rock'?.21:.23;o.hits=0;o.ht=-9}
  if(g==='beam'){o.m=mk(GBeam,M.beam);o.x=0;o.y=.5}if(g==='wall'){o.m=mk(GWall,M.wall);o.x=o.d*.52;o.y=-.15;o.side=o.d}
  if(g==='press'){o.m=mk(GPress,M.press);o.x=0;o.y=Math.min(1.02,up+.12);o.mid=true}if(g==='hold'){o.m=mk(GBeam,M.leg);o.x=0;o.y=Math.max(-1.1,low()+.14);o.mid=true}
  if(g==='run'){o.c0=B.steps;o.c1=B.lifts}
  if(g!=='rock')snd.call(g);G.objs.push(o)}
const S1=()=>Math.random()-.5;
function kill(o){if(o.m)scene.remove(o.m);for(const s of[o.g,o.a,o.b2])if(s){scene.remove(s);s.material.dispose()}o.dead=true}
const at=(o,p)=>{const k=(F+FAR)/F,tx=SX(o.x)-W/2,ty=H/2-SY(o.y),mid=split&&(o.k==='beam'||o.mid),sx=split&&!mid?SX(0)-W/2+(o.side||1)*riftX:0,sy=mid?H*.05:riftY,arc=/kick|clap/.test(o.k)?Math.sin(clamp(p,0,1)*Math.PI)*(o.side||1)*Math.min(W*.3,px()*.75):0;return[mix(sx*k,tx,p)+arc,mix((H/2-sy)*k,ty,p),mix(-FAR,0,p)]};
function near(o,R){for(const h of B.hand){if(!h)continue;const ex=h.x+(h.vx||0)*.04,ey=h.y+(h.vy||0)*.04,dx=ex-h.px,dy=ey-h.py,l=dx*dx+dy*dy,u=l?clamp(((o.x-h.px)*dx+(o.y-h.py)*dy)/l,0,1):0;if(Math.hypot(h.px+dx*u-o.x,h.py+dy*u-o.y)<R)return h}return null}
// くぐれた・ぶつかったの判定を、画面いっぱいで見せる。ぶつかったら、一瞬止まって砕ける
let stop=0;function verdict(ok,t){const e=$('ver');e.className='';e.innerHTML='<i>'+(ok?'○':'×')+'</i>'+t;void e.offsetWidth;e.className=ok?'ok':'ng'}
const COL={rock:0xff7a2a,kick:0x3dff74,clap:0x3dff74,hard:0xffd23a,beam:0x19c8ff,wall:0xa04dff,press:0xff4fc0,hold:0x3dff74,run:0xff6a24};
function win(o,p,t,big){o.done=true;if(G.seg?.k==='boss')bossHit(G.seg,o.k==='rock'?4:o.k==='hard'?10:7,SX(o.x||0)-W/2,H/2-SY(o.y??-.7));G.n[o.k]=(G.n[o.k]||0)+1;add(p);const x=SX(o.x||0)-W/2,y=H/2-SY(o.y??-.7),U=px();
  if(/rock|kick|clap|hard/.test(o.k)){const s=big||0;snd.hit(s,G.combo-1);burst(o.m.position.x,o.m.position.y,Math.min(o.m.position.z,0),U*o.r,COL[o.k],16+s*18|0,U*(1.2+s*1.3));shake=Math.max(shake,.25+s*.5);pop(t,SX(o.x),SY(o.y)-20,s>.6?'#fff':'#ffe27a',30+s*14);kill(o)}
  else{(o.k==='beam'||o.k==='press'?snd.duck:snd.side)();if(o.dur){snd.hit(.5,G.combo-1);if(o.m){burst(x,y,0,U*.3,COL[o.k],30,U*2);kill(o)}else o.dead=true;ring(x,y,0,U*1.6,COL[o.k],.5)}verdict(true,t)}}
function fail1(o,t){o.done=true;hurt(o.k);if(o.k==='rock')pop(t,SX(o.x),SY(o.y),'#c9c4e4',26);else{stop=.22;if(!/kick|clap/.test(o.k)){snd.crash();verdict(false,t)}else pop(t,SX(o.x),SY(o.y)-10,'#ff9b86',34);if(o.m){burst(SX(B.x)-W/2,H/2-SY(clamp(o.y,-.6,.3)),20,px()*.28,COL[o.k],30,px()*2);kill(o)}else o.dead=true}}
const mmss=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function step(dt,now){
  if(stop>0){stop-=dt;return}
  G.t+=dt;const U=px(),S=G.seg;if(cueT&&G.t>cueT){cueT=0;$('cue').classList.remove('on','sm')}
  if(S&&S.L){if(S.k==='mix')while(!S.wait&&S.q<G.t+9)deal(S);while(S.L.length&&S.L[0].at<=G.t)spawn(S.L.shift());$('bar').firstChild.style.width=clamp(G.t/LEN,0,1)*100+'%';if(S.wait&&S.k==='mix'&&!S.L.length&&!G.objs.length)startBoss(S)}
  for(const o of G.objs){const p=1+(G.t-o.t)/o.ld,e=G.t-o.t,k=clamp((G.t-o.born)*5,0,1),stay=o.dur?Math.min(p,1):p;let c;if(o.m){c=at(o,stay);o.m.position.set(...c)}
    if(o.dur&&!o.on&&!o.done&&e>=0){o.on=true;if(o.k==='run'){o.c0=B.steps;o.c1=B.lifts}}
    if(o.g){const r=U*o.r*k,q=clamp(-e/2,0,1),x=SX(o.x)-W/2,y=H/2-SY(o.y),z=o.r/.21;o.m.scale.setScalar(r*(1+(e-o.ht<.12?.25:0)));o.m.rotation.x+=o.w[0]*dt;o.m.rotation.y+=o.w[1]*dt;o.g.visible=true;o.g.position.set(...c);o.g.scale.setScalar(r*3.4);o.g.material.opacity=.5;
      o.a.visible=o.b2.visible=p<1.02||o.on;o.a.position.set(x,y,0);o.a.scale.setScalar(U*.5*z);o.a.material.opacity=.25+.5*(1-q);o.b2.position.set(x,y,0);o.b2.scale.setScalar(U*(.5*z+q*1.1));o.b2.material.opacity=clamp(1.1-q*1.4,0,.9)}
    else if(o.m){const s=U*k;o.m.scale.set(s,s,s);if(o.k==='beam')o.m.rotation.x=Math.max(0,p-1)*3;if(o.k==='press')o.m.rotation.z=Math.sin(G.t*22)*(o.on?.02:0);if(o.k==='hold')o.m.rotation.x+=dt*(o.on?9:2)}
    if(o.done){if(o.m&&/beam|wall/.test(o.k)&&e>.17){const f=(e-.17)/.16;o.m.scale.multiplyScalar(Math.max(.001,1-f));if(f>=1)kill(o)}else if(p>1.3)kill(o);continue}
    if(o.k==='rock'){if(e>-.2&&e<.28){const h=near(o,mix(.43,.36,lv(G.t)));if(h){const s=clamp((h.v-1)/3.5,0,1);win(o,100+s*100,s>.6?'すごい！':s>.25?'いいぞ！':'割れた',s);continue}}if(e>=.28)fail1(o,'のがした')}
    else if(o.k==='kick'||o.k==='clap'){if(e>-.5){if(o.l0==null)o.l0=B.lifts;if(B.lifts>o.l0||B.up&&e>-.2)o.kn=true;if(o.k==='kick'||B.hand.some(h=>h&&h.y<-.08&&h.y>-.78&&Math.abs(h.x-o.x)<.34))o.hn=true;if(o.kn&&o.hn&&e>-.3){win(o,150,o.k==='kick'?'けった！':'はさんだ！',.7);continue}}if(e>=.42)fail1(o,o.k==='clap'&&o.kn?'手も つかって！':'ひざを もっと高く！')}
    else if(o.k==='beam'||o.k==='wall'){if(Math.abs(e)<.18&&okNow(o))o.ok=true;if(e>.18){if(o.ok)win(o,150,o.k==='beam'?'くぐった！':'よけた！');else fail1(o,'ぶつかった！')}}
    else if(o.k==='hard'){if(e>-.15&&G.t-o.t-o.ht>.3){const h=near(o,.46);if(h&&h.v>.9){o.ht=e;o.hits++;o.pr=o.hits/3;if(o.hits>=3){win(o,300,'くだけた！',1);continue}snd.hit(.4,o.hits*2);ring(o.a.position.x,o.a.position.y,10,U*.7,0xffe27a,.3);shake=Math.max(shake,.3);pop('あと'+(3-o.hits),SX(o.x),SY(o.y)-30)}}if(e>o.dur)fail1(o,'くだけなかった！')}
    else if(o.on){ // 続ける動き。めやすの6割できていれば通す
      if(o.k==='run'){const n=Math.min(B.steps-o.c0,(B.lifts-o.c1)*2+1),c=Math.max(B.lifts-o.c1,n);if(c>(o.c||0)){o.c=c;snd.step(c/o.need);G.n.foot=(G.n.foot||0)+1}o.pr=Math.min(1,(o.c||0)/o.need)}
      else{if(okNow(o)){o.held=(o.held||0)+dt;if(Math.floor(o.held*4)>Math.floor((o.held-dt)*4))tone(440+o.held*160,440+o.held*160,.08,.16,'triangle')}o.pr=Math.min(1,(o.held||0)/(o.dur*.75))}
      if(o.pr>=1||e>o.dur){if(o.pr>=.6)win(o,250,{run:'はしりきった！',hold:'とまれた！',press:'ささえた！'}[o.k]);else fail1(o,{run:'ひざを もっと高く！',hold:'ひざを 上げたまま！',press:'りょうてを うえに！'}[o.k])}}}
  G.objs=G.objs.filter(o=>!o.dead);
  {const R=G.objs.find(o=>o.k==='run'&&!o.done),h=R?clamp(1+(G.t-R.t)/R.ld,0,1)*(1-R.pr*.85):0;fire.forEach((s,i)=>{s.visible=h>.02;if(s.visible){const f=(i+.5)/18,w=Math.sin(G.t*7+i*2.3)*.5+.5;s.position.set((f-.5)*W*1.05,-H/2+H*.04+w*H*.05*h,30);s.scale.set(W*.2,H*(.16+.2*w)*h,1);s.material.opacity=.75;s.material.color.set(R.on?0xff5a1a:0xff8a3a)}})}
  {const o=G.objs.filter(o=>!o.done).sort((a,b)=>a.t-b.t)[0];act(S?.ph==='chg'?'step':S?.ph==='aim'?'up':o,o?(o.t-G.t)/o.ld:1)}
  if(S&&S.k==='boss')boss(S,dt,U);
  $('hp').firstChild.style.width=G.hp+'%';$('hp').classList.toggle('low',G.hp<30);txt('tm',G.t>=LEN?'さいご！':mmss(LEN-G.t));txt('co',G.combo>1?G.combo+' 連続':'');
  if(G.hp<=0&&G.mode==='play')finish(false)}
/* ===== ボス：10分のうちに3体。投げてくるものをさばいて削る → 足ぶみで力をためる → 両手を上げて撃つ、のくり返し ===== */
const BOSS=[{n:'ほのおの ひとつ目',hp:120,mat:rockMat(0xff3b14,0x5c4440),eye:0xffe45a,eyes:[[0,.16,.36]]},{n:'こおりの ふたつ目',hp:130,mat:rockMat(0x22d4ff,0x4a6078),eye:0xd8fbff,eyes:[[-.36,.2,.25],[.36,.2,.25]],spike:9},{n:'夜の王',hp:200,mat:rockMat(0xc04dff,0x2e2640),eye:0xff5a8a,eyes:[[0,.46,.22],[-.42,.08,.23],[.42,.08,.23]],spike:7,ring:true}];
const GS=new T.SphereGeometry(1,20,14),GC=new T.ConeGeometry(.16,.6,5),flat=c=>new T.MeshBasicMaterial({color:c}),DARK=flat(0x120818),MOUTH=flat(0xff7a2a);
BOSS.forEach(b=>{const g=b.g=new T.Group(),body=new T.Mesh(GB,b.mat);g.add(body);b.lids=[];for(const[x,y,r]of b.eyes){const e=new T.Group(),w=new T.Mesh(GS,flat(b.eye)),k=new T.Mesh(GS,DARK),z=1.02;k.scale.set(r*1.18,r*1.1,.1);w.scale.set(r,r*.86,.13);w.position.z=.06;const pu=new T.Mesh(GS,DARK);pu.scale.set(r*.26,r*.7,.08);pu.position.z=.19;e.add(k,w,pu);e.position.set(x,y,z);e.userData={w,pu,r};g.add(e);b.lids.push(e)}
  const m=b.m=new T.Group(),a=new T.Mesh(GS,DARK),c=new T.Mesh(GS,MOUTH);a.scale.set(.46,.2,.1);c.scale.set(.38,.13,.1);c.position.z=.06;m.add(a,c);for(let i=0;i<6;i++){const t=new T.Mesh(GC,flat(0xfff3df));t.scale.set(.42,.24,.3);t.position.set((i-2.5)*.13,i%2?.09:-.09,.13);t.rotation.z=i%2?Math.PI:0;m.add(t)}m.position.set(0,-.42,1.02);g.add(m);
  for(let i=0;i<(b.spike||0);i++){const a=(i+.5)/b.spike*Math.PI*2+.2,t=new T.Mesh(GC,b.mat);t.position.set(Math.cos(a)*1.12,Math.sin(a)*1.12,0);t.rotation.z=a-Math.PI/2;t.scale.setScalar(1.25);g.add(t)}
  if(b.ring){b.moon=[0,1,2,3].map(i=>{const t=new T.Mesh(GR[i%3],b.mat);t.scale.setScalar(.17);g.add(t);return t})}g.visible=false;scene.add(g)});
const bossAt=()=>{const T0=72,head=SY(0)-eye.sw*V.s*1.12,r=split?Math.min(W*.13,(H-T0)*.27):clamp((head-T0)/2,46,Math.min(W*.24,H*.17));return[split?SX(0)-W/2-riftX:0,H/2-(T0+r*1.12),r]};   // 上の帯と、顔のあいだに収める
function startBoss(S){const b=S.b=BOSS[S.bi];Object.assign(S,{k:'boss',ph:'in',at:G.t,hp:b.hp,rd:0,fl:0,power:0,m:b.g});snd.open();snd.call('beam');cue(b.n+'\nあらわる！',2.6);$('gauge').hidden=false;$('gauge').lastChild.textContent=b.n;$('gauge').classList.remove('chg')}
function bossHit(S,p,x,y){if(S.hp<=0)return;S.hp=Math.max(0,S.hp-p);S.fl=.22;if(x!=null){const[bx,by]=bossAt();for(let i=0;i<14;i++){const k=si=(si+1)%SN,u=i/14;sk[k].a=0;sk[k].l=.3;sp.set([mix(x,bx,u),mix(y,by,u),30],k*3);sk[k].v=[rnd(-40,40),rnd(-40,40),0];sk[k].c=[1.3,1.1,.6]}burst(bx,by,40,bossAt()[2]*.25,COL.rock,5,bossAt()[2]*1.6)}}
function attack(S){S.ph='atk';S.at=G.t;S.q=G.t+LD('beam',G.t)+.4;$('gauge').classList.remove('chg');for(let i=0;i<4+(S.bi>1);i++)deal(S)}
function boss(S,dt,U){const b=S.b,g=b.g,e=G.t-S.at,[x,y,r]=bossAt(),z=-900,k=(F-z)/F;S.fl=Math.max(0,S.fl-dt);RU.hot.value=1;
  let s=r,ox=Math.sin(G.t*1.7)*r*.07,oy=Math.sin(G.t*2.3)*r*.06;if(S.ph==='in')s*=clamp(e/1.4,.02,1);if(S.ph==='chg')s*=1+S.power*.1;if(S.ph==='die')s*=1+e*.12;const j=S.fl>0||S.ph==='die'?r*.09:0;
  g.visible=S.ph!=='gone';g.position.set((x+ox+rnd(-j,j))*k,(y+oy+rnd(-j,j))*k,z);g.scale.setScalar(Math.max(.01,s*k*.84*(1+S.fl*.5)));g.rotation.set(Math.sin(G.t*1.3)*.07,Math.sin(G.t*.9)*.2,Math.sin(G.t*1.1)*.05);
  const blink=S.fl>0||S.ph==='die'?.18:(G.t%3.1<.12?.1:1);for(const l of b.lids){l.scale.y=mix(l.scale.y,blink,.4);l.userData.pu.position.x=Math.sin(G.t*1.4)*l.userData.r*.35}b.m.scale.y=mix(b.m.scale.y,S.ph==='chg'?.5:S.fl>0?2.2:G.objs.some(o=>G.t-o.born<.4)?2:1,.25);if(b.moon)b.moon.forEach((m,i)=>{const a=G.t*1.5+i*Math.PI/2;m.position.set(Math.cos(a)*1.55,Math.sin(a)*.45,Math.sin(a)*1.1);m.rotation.x+=dt*2});
  const gg=$('gauge');if(S.ph!=='chg')gg.firstChild.style.width=S.hp/b.hp*100+'%';
  if(S.ph==='in'&&e>2.6)attack(S);
  else if(S.ph==='atk'&&!S.L.length&&!G.objs.length){S.ph='chg';S.at=G.t;S.n0=B.steps;S.cnt=0;S.power=0;gg.classList.add('chg');gg.lastChild.textContent='ちからを ためろ！';snd.call('run')}
  else if(S.ph==='chg'){const c=B.steps-S.n0,need=12;if(c>S.cnt){G.n.foot=(G.n.foot||0)+c-S.cnt;S.cnt=c;G.score+=20;S.power=clamp(c/need,0,1);snd.step(S.power);shake=Math.max(shake,.15);ring(SX(B.x)-W/2,H/2-SY(-.1),0,U*(.9+S.power*.6),0xffb84a,.35)}gg.firstChild.style.width=S.power*100+'%';if(S.power>=1||e>9){S.ph='aim';S.at=G.t;snd.full()}}
  else if(S.ph==='aim'){const ok=e>.35&&both();if(ok||e>5){S.ph='hit';S.at=G.t;gg.classList.remove('chg');gg.lastChild.textContent=b.n;beam3(U,S);S.p=Math.round((ok?20:8)+30*S.power)}}
  else if(S.ph==='hit'){if(S.p&&e>.22){const p=S.p;S.p=0;bossHit(S,p);S.fl=.5;burst(x,y,40,r*.5,COL.rock,50,r*4);ring(x,y,40,r*2.6,0xffffff,.6);shake=1.1;snd.crash();G.score+=p*10;pop(p>45?'ぜんりょく！':'めいちゅう！',W/2,SY(.35),'#fff',44)}
    if(e>1.3){if(S.hp<=0){S.ph='die';S.at=G.t;snd.crash()}else if(++S.rd>=(S.bi>1?6:5)){S.ph='gone';S.at=G.t;hurt('beam');cue('にげられた！',1.8)}else attack(S)}}
  else if(S.ph==='die'){if(!S.die){S.die=1;S.bn=0}if(e>S.bn*.22&&e<1.2){S.bn++;burst(x+rnd(-r,r)*.7,y+rnd(-r,r)*.7,60,r*.25,COL.rock,16,r*2.4);noise(.3,.6,2400,200)}
    if(e>1.3){S.die=0;burst(x,y,40,r*1.1,0xff5a20,120,r*6);burst(x,y,40,r*.7,b.eye,60,r*5);ring(x,y,40,r*6,0xffffff,.9);shake=1.5;snd.boom();G.n.boss=(G.n.boss||0)+1;G.score+=3000;G.hp=Math.min(100,G.hp+15);G.combo++;verdict(true,b.n+'\nたおした！');S.ph='gone';S.at=G.t}}
  else if(S.ph==='gone'&&e>2.2)bossEnd(S)}
function bossEnd(S){S.b.g.visible=false;$('gauge').hidden=true;RU.hot.value=0;if(++S.bi>=BOSS.length)return finish(true);S.k='mix';S.ph='';S.wait=false;S.q=G.t+3.6;S.L=[]}
function beam3(U,S){tone(200,1600,.22,.5,'sawtooth',0,5000);const ty=S.m.position.y*F/(F-S.m.position.z);for(const h of B.hand)if(h){const x=SX(h.x)-W/2,y=H/2-SY(h.y);for(let i=0;i<26;i++){const k=si=(si+1)%SN,s=sk[k],u=i/26;s.a=0;s.l=.35;sp.set([mix(x,0,u),mix(y,ty,u),10],k*3);s.v=[rnd(-60,60),rnd(-60,60),0];s.c=[1.3,1.1,.7]}ring(x,y,20,U*.5,0xffffff,.3)}}
function clear(){act(null);G.objs.forEach(kill);G.objs=[];fire.forEach(s=>s.visible=false);BOSS.forEach(b=>b.g.visible=false);G.seg=null;RU.hot.value=0;$('gauge').hidden=true;$('gauge').firstChild.style.width=0;$('cue').classList.remove('on','sm');cueT=0;stop=0}
function begin(){Object.assign(G,{mode:'play',t:0,score:0,combo:0,max:0,hp:100,objs:[],lost:false,n:{}});G.seg={k:'mix',q:4.5,L:[],bag:[],s:1,w:1,p:0,br:0,bi:0,wait:false,ph:'',last:''};B.steps=run.s0=0;B.lifts=0;run.at=0;nextB=0;stop=0;RU.o.value=0;$('hud').hidden=false;$('bar').firstChild.style.width=0;snd.open();place();cue(G.legs||G.seat?'10分 まもりきれ！':'足なしで いくよ\n10分 まもりきれ！',2.2)}
const res=L=>$('er').replaceChildren(...L.map(([a,b])=>{const d=document.createElement('div'),e=document.createElement('b');e.textContent=b;d.append(e,a);return d}));
const bkey=()=>'inseki-10-'+(G.seat?'s':'t'),bestTxt=()=>{const b=store.get(bkey());return!b?'まだ記録はない':b>=LEN?'10分 守りきった（最高 '+store.get(bkey()+'p').toLocaleString()+'点）':'これまでの最長 '+mmss(b)};
function finish(ok){const n=G.n,t=ok?LEN:Math.min(LEN-1,Math.floor(G.t)),was=store.get(bkey()),sc=G.score,k=(...a)=>a.reduce((s,q)=>s+(n[q]||0),0);if(t>was)store.set(bkey(),t);if(ok&&sc>store.get(bkey()+'p'))store.set(bkey()+'p',sc);
  clear();G.mode='end';closeCam();$('hud').hidden=$('stop').hidden=true;$('ver').className='';$('et').textContent=ok?((n.boss||0)>2?'うちを 守りきった！':'10分 守りきった！'):mmss(t)+' まで もちこたえた';$('es').textContent=sc.toLocaleString()+'点'+(t>was&&was?'　記録こうしん！':'　'+bestTxt());
  res([['石',k('rock','hard')],[G.seat||!G.legs?'ささえた':'足のわざ',G.seat||!G.legs?k('press'):k('kick','clap','hold','run')],['たおしたボス',k('boss')+'/3'],['最長の連続',G.max]]);$('end').hidden=false;ok?snd.win():snd.boom();voice(ok?'10分、守りきった。おつかれさま':'おつかれさま')}

/* ===== 立つ場所を決める ===== */
function guide(t){$('guide').hidden=!t;$('guide').innerText=t||''}
let setT=0,resume=false,pref=store.get('inseki-seat')===1,kt=0;   // kt：腿上げの確かめを始めた時刻
function seat(v){pref=G.seat=v;store.set('inseki-seat',v?1:0);document.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.s==='1')===v)));document.querySelectorAll('#how .l').forEach(e=>e.hidden=v);txt('w1',v?'かがむ':'しゃがむ');txt('w2',v?'かたむく':'よける');txt('how2',v?'スマホを立てて、正面に座る。両手を広げても、当たらない所で。':'スマホを立てて、2歩さがる。頭から太ももまで映ればいい。');txt('rec',bestTxt())}
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>seat(b.dataset.s==='1'));
function drawBone(){const r=Math.min(devicePixelRatio||1,2);bone.width=W*r;bone.height=H*r;bc.setTransform(r,0,0,r,0,0);const q=eye.raw;if(!q)return;bc.strokeStyle=eye.ok?'#ffe27a':'#ff7a59';bc.lineWidth=6;bc.lineCap=bc.lineJoin='round';for(const l of G.seat?['sl sr','sl el hl','sr er hr']:['sl sr','sl el hl','sr er hr','sl pl','sr pr','pl kl','pr kr']){const leg=/k/.test(l);if(leg&&kt)bc.strokeStyle=kn.on[l[1]==='l'?0:1]?'#3dff74':'#fff';bc.beginPath();l.split(' ').filter((k,i)=>l.length<6||i<2||q.vis[k]).forEach((k,i)=>bc[i?'lineTo':'moveTo'](V.x+q[k][0]*V.s,V.y+q[k][1]*V.s));bc.stroke()}}
function setup(now){if(!look(now)&&eye.n)return;drawBone();const q=eye.raw;if(!setT)setT=now;if(kt)return tryKnee(q,now);
  if(!q&&!useCpu&&now-setT>7000&&eye.n>20){useCpu=true;setT=now;lm=null;make().catch(()=>fail('読み取りの部品を動かせなかった。'));return}
  if(!q){guide(pref?'スマホを立てて、正面に座って':'スマホを立てて、2歩さがって');eye.hold=0;return}if(!eye.ok){guide('顔と両肩を画面に入れて');eye.hold=0;return}
  const m=mid(q.sl,q.sr),wd=Math.hypot(q.sl[0]-q.sr[0],q.sl[1]-q.sr[1]),w=cam.videoWidth,h=cam.videoHeight,lim=Math.min(w,h*.8)*(now-setT<9000?.29:.42);
  if(wd>lim||m[1]+wd*1.1>h){guide(pref?'スマホを少し遠くに。両手を広げられるくらい':'もう1歩さがって。両手を広げられるくらい');eye.hold=0;return}
  if(q.head[1]<wd*.5){guide('頭の上も少し映るように、スマホを起こして');eye.hold=0;return}
  if(Math.abs(m[0]-w/2)>w*.17){guide(m[0]<w/2?'少し右へ。まん中に来て':'少し左へ。まん中に来て');eye.hold=0;return}
  if(!eye.hold||Math.hypot(m[0]-eye.still[0],m[1]-eye.still[1])>wd*.25){eye.hold=now;eye.still=m;eye.acc=[]}
  if(!pref&&!hips(q)&&now-setT<20000){guide('腰と太ももまで映るように、スマホを起こすか、もう1歩さがって');eye.hold=0;return}
  eye.acc.push([wd,m[0],q.kl[1]-q.pl[1],q.kr[1]-q.pr[1],q.kl[2]-q.pl[2],q.kr[2]-q.pr[2]]);G.seat=pref;guide('いいよ。そのまま');
  if(now-eye.hold>900&&eye.acc.length>5){const f=i=>eye.acc.map(a=>a[i]).sort((a,b)=>a-b)[eye.acc.length>>1];eye.sw=f(0);eye.x0=f(1);eye.near=false;eye.sw0=eye.sw;eye.ws=[];eye.off=0;calm();G.legs=false;const L=eye.sw/SW;TH=.07;kneeReset([[f(2)/L,f(4)/L],[f(3)/L,f(5)/L]]);body(q,now);eye.n=0;eye.t0=now;if(pref)go();else{kt=now;B.lifts=0}}}
function go(){kt=0;guide('');bone.hidden=true;if(resume){resume=false;eye.seen=performance.now();G.lost=false;G.mode='play';place()}else begin()}
/* 腿上げの確かめ：3回上げてもらい、その人の上がり方の3分の1ほどを、数える線にする。読めなければ、足のわざを出さずに始める */
function tryKnee(q,now){if(!q||!eye.ok){guide('顔と両肩を画面に入れて');if(now-kt>20000){kt=0;setT=now;eye.hold=0}return}body(q,now);const n=B.lifts,e=now-kt;
  if(n>=3&&!B.up&&kn.peaks.length>=2){const p=kn.peaks.slice().sort((a,b)=>a-b)[kn.peaks.length>>1];TH=clamp(p*.34,.06,.13);G.legs=true;snd.full();return go()}
  if(n>=3&&e>22000){G.legs=true;return go()}if(e>24000){G.legs=false;return go()}
  if(n!==tryKnee.n){tryKnee.n=n;if(n)snd.step(n/3)}guide(!kn.ok?'腰まで映るように、もう1歩さがって':e>9000&&n<1?'もっと高く。太ももが前に出るくらい':'その場で、ひざを高く上げて\nあと '+Math.max(0,3-n)+'回')}
function closeCam(){stream?.getTracks().forEach(t=>t.stop());stream=null;cam.srcObject=null;cam.hidden=bone.hidden=$('fade').hidden=true;lastV=-1}
function home(){resume=false;kt=0;clear();closeCam();guide('');G.mode='title';split=false;RU.o.value=1;$('hud').hidden=$('end').hidden=$('stop').hidden=true;$('top').hidden=false;seat(pref);place();try{speechSynthesis.cancel()}catch(e){}}
function fail(t){home();$('msg').textContent=t;$('msg').hidden=false}
let busy=false,warm=false;   // warm：重い初回の読み取りを、映像を見せる前に済ませる（見せてからだと、映像が固まって見える）
async function start(){if(busy)return;busy=true;audio();voice(pref?'スマホを立てて、正面に座ってね':'スマホを立てて、2歩さがってね');$('msg').hidden=true;
  try{if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'NotAllowedError'});
    clear();stream=await navigator.mediaDevices.getUserMedia(WANT());cam.style.opacity=0;stall=tried=remade=0;
    G.mode='wait';$('top').hidden=$('end').hidden=true;$('stop').hidden=false;guide('準備しているよ');cam.srcObject=stream;cam.hidden=bone.hidden=$('fade').hidden=false;await cam.play();place();await prepare();if(!stream)return;if(!warm){guide('体を読む準備。少し待ってね');await new Promise(r=>setTimeout(r,60));const k=document.createElement('canvas');k.width=640;k.height=480;k.getContext('2d').fillRect(0,0,640,480);for(let i=0;i<3;i++){tsL=Math.max(tsL+1,Math.ceil(performance.now()));try{lm.detectForVideo(k,tsL)}catch(e){}await new Promise(r=>setTimeout(r,20))}warm=true;if(!stream)return}
    try{await navigator.wakeLock?.request('screen')}catch(e){}Object.assign(eye,{hold:0,raw:null,n:0,t0:0});setT=kt=0;cam.style.opacity=1;G.mode='setup'}
  catch(e){const n=e?.name;fail(n==='NotAllowedError'?'カメラがまだ使えない。いま許可したなら、もう一度ボタンを押して。だめなら、SafariかChromeで開いてね。':n==='NotFoundError'?'カメラが見つからなかった。':'準備に失敗した。電波のいいところで、もう一度押してみて。（'+String(e?.message||n).slice(0,80)+'）')}finally{busy=false}}
document.querySelectorAll('[data-r]').forEach(b=>b.onclick=start);$('again').onclick=start;$('back').onclick=$('stop').onclick=home;
$('mute').onclick=()=>{G.mute=!G.mute;$('mute').textContent=G.mute?'音を出す':'音を消す';if(out)out.gain.value=G.mute?0:.8};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode!=='title'&&G.mode!=='end')home()});
addEventListener('resize',size);let vk='';cam.addEventListener('resize',()=>{place();const k=cam.videoWidth>cam.videoHeight?'w':'h';if(G.mode==='play'&&vk&&k!==vk){ // 遊んでいる途中で向きを変えた：立つ場所を合わせ直して、続きから
  resume=true;Object.assign(eye,{hold:0,raw:null,ok:false,n:0});setT=kt=0;G.mode='setup';bone.hidden=false}vk=k});

/* ===== 毎コマ ===== */
const deco=[...Array(7)].map((_,i)=>{const m=new T.Mesh(GR[i%3],M.rock);m.visible=false;scene.add(m);return{m,p:i/7,x:rnd(-1,1),y:rnd(-.6,.35)}});
function title(dt){const k=(F+FAR)/F;for(const d of deco){d.p+=dt*.22;if(d.p>1.12){d.p=0;d.x=rnd(-1,1);d.y=rnd(-.55,.3)}d.m.visible=true;d.m.position.set(mix(0,d.x*W*.6,d.p),mix((H/2-riftY)*k,-d.y*H,d.p),mix(-FAR,0,d.p));d.m.scale.setScalar(Math.min(W,H)*.09);d.m.rotation.x+=dt*(1+d.x);d.m.rotation.y+=dt*1.3}}
let last=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=clamp((now-last)/1000,0,.1);last=now;RU.t.value+=dt;
  if(G.mode==='title'||G.mode==='end')title(dt);else deco.forEach(d=>d.m.visible=false);
  if(G.mode==='setup'||G.mode==='play')guard(dt,now);
  if(G.mode==='setup'){try{setup(now)}catch(e){console.error(e)}if(!resume)RU.o.value=0}
  if(G.mode==='wait')RU.o.value=0;
  if(G.mode==='play'){if(G.fake)G.fake(now);else if(look(now)&&eye.raw)body(eye.raw,now)
    const lost=G.fake?false:now-eye.seen>1200?1:eye.near?2:false;if(lost!==G.lost){if(lost===2){snd.near()}G.lost=lost;guide(lost===1?'顔と両肩を画面に入れて':lost===2?'近いよ！ うしろへさがって':'')}
    RU.o.value=mix(RU.o.value,1,1-Math.exp(-dt*3));if(!lost){step(dt,now);if(G.mode==='play')music()}}
  if(G.mode==='play'&&now-placeT>1000){placeT=now;if(Math.abs(eye.sw/placeW-1)>.12)place(),placeW=eye.sw}   // 大きさが変わったら、裂け目も置き直す
  if(split&&G.mode==='play'){const k=(F+FAR)/F,c=SX(0)-W/2;rift.position.x=(c-riftX)*k;rift2.position.x=(c+riftX)*k}
  drawHands(now);drawKnee();fx(dt);rn.render(scene,camera)}
window.FACE=()=>{const sw=eye.sw*V.s,cx=SX(B.x),t=SY(0)-sw*1.05,b=SY(0)-sw*.15,hw=sw*.36,hit=(x,y,r)=>Math.hypot(Math.max(0,Math.abs(x-cx)-hw),Math.max(0,t-y,y-b))<r,pr=v=>{const k=F/(F-v.z);return[W/2+v.x*k,H/2-v.y*k,k]};   // 試験用：顔に重なっているもの
  const o={rock:false,mark:false,rift:false};for(const e of G.objs)if(e.k==='rock'){const[x,y,k]=pr(e.m.position);if(G.t<e.t&&hit(x,y,e.m.scale.x*k*.9))o.rock=true;if(e.a.visible&&hit(e.a.position.x+W/2,H/2-e.a.position.y,px()*.2))o.mark=true}
  for(const m of[rift,rift2])if(m.visible){const[x,y,k]=pr(m.position);if(Math.abs(x-cx)<hw+m.scale.x*k*.8&&y+m.scale.y*k*.75>t)o.rift=true}return o};
seat(pref);size();requestAnimationFrame(frame);Object.assign(G,{step,begin,scene,finish,deal,LEN,setTH:v=>TH=v});
