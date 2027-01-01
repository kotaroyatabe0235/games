import * as T from './three.min.js';
/* ===== 道具 ===== */
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const cam=$('cam'),bone=$('bone'),bc=bone.getContext('2d');
let W=1,H=1;const V={x:0,y:0,w:1,h:1,s:1};   // 映像を画面のどこに、何倍で置いたか
const G={mode:'title',t:0,score:0,combo:0,best:0,hp:100,seat:false,legs:false,max:0,objs:[],n:{},seg:null,lost:false,mute:false};window.G=G;

/* ===== 棒人間：してほしい動きを、くり返しやって見せる =====
   点は 頭・首・腰・左ひじ・左手・右ひじ・右手・左ひざ・左足・右ひざ・右足。1コマに、ふだんの姿から変わる所だけを書く。r は石の場所と大きさ、b は頭の上の大きいの、z は全体の大きさ、x は横へのずれ */
const JO=['hd','ne','hi','el','hl','er','hr','kl','fl','kr','fr'],STD={hd:[50,18],ne:[50,32],hi:[50,58],el:[38,42],hl:[36,54],er:[62,42],hr:[64,54],kl:[44,75],fl:[42,93],kr:[56,75],fr:[58,93]},SIT={hi:[50,64],kl:[40,72],fl:[40,93],kr:[60,72],fr:[60,93]};
const MOVE={
 h:[1.1,[0,{er:[66,44],hr:[60,34],r:[104,2,5]}],[.42,{er:[66,44],hr:[56,38],r:[90,22,12]}],[.56,{ne:[53,32],hd:[53,18],er:[68,32],hr:[82,26],r:[86,26,14],hit:1}],[.8,{er:[66,38],hr:[76,32],r:[86,26,0]}],[1,{er:[66,44],hr:[60,34],r:[104,2,0]}]],
 l:[1.2,[0,{r:[104,14,5]}],[.4,{r:[86,40,11]}],[.55,{ne:[48,32],hd:[47,18],el:[36,38],hl:[28,46],kr:[72,52],fr:[68,72],r:[80,46,14],hit:1}],[.78,{kr:[70,54],fr:[66,74],r:[80,46,0]}],[1,{r:[104,14,0]}]],
 wave:[.6,[0,{el:[34,24],hl:[24,10],er:[66,24],hr:[60,8]}],[.5,{el:[34,24],hl:[40,8],er:[66,24],hr:[76,10]}],[1,{el:[34,24],hl:[24,10],er:[66,24],hr:[60,8]}]],
 run:[.62,[0,{kl:[34,56],fl:[40,76],er:[64,40],hr:[56,28],el:[36,40],hl:[30,54]}],[.5,{kr:[66,56],fr:[60,76],el:[36,40],hl:[44,28],er:[64,40],hr:[70,54]}],[1,{kl:[34,56],fl:[40,76],er:[64,40],hr:[56,28],el:[36,40],hl:[30,54]}]],
 pun:[.8,[0,{r:[86,26,15],er:[66,44],hr:[58,36],el:[36,42],hl:[42,34]}],[.2,{r:[86,26,15],ne:[53,32],hd:[52,18],er:[66,32],hr:[76,28],el:[38,42],hl:[42,36],hit:1}],[.5,{r:[86,26,15],er:[66,44],hr:[58,36],el:[36,42],hl:[42,34]}],[.7,{r:[86,26,15],ne:[56,32],hd:[55,18],el:[62,38],hl:[74,30],er:[64,44],hr:[56,38],hit:1}],[1,{r:[86,26,15],er:[66,44],hr:[58,36],el:[36,42],hl:[42,34]}]],
 beam:[1.7,[0,{b:-14}],[.3,{b:4}],[.45,{hd:[50,50],ne:[50,62],hi:[50,78],el:[36,68],hl:[40,58],er:[64,68],hr:[60,58],kl:[32,78],fl:[38,93],kr:[68,78],fr:[62,93],b:22}],[.75,{hd:[50,50],ne:[50,62],hi:[50,78],el:[36,68],hl:[40,58],er:[64,68],hr:[60,58],kl:[32,78],fl:[38,93],kr:[68,78],fr:[62,93],b:22}],[.95,{b:-14}],[1,{b:-14}]],
 beams:[1.7,[0,{b:-14}],[.3,{b:4}],[.45,{hd:[50,48],ne:[50,57],el:[36,62],hl:[42,72],er:[64,62],hr:[58,72],b:20}],[.75,{hd:[50,48],ne:[50,57],el:[36,62],hl:[42,72],er:[64,62],hr:[58,72],b:20}],[.95,{b:-14}],[1,{b:-14}]],
 knee:[1.4,[0,{}],[.22,{kl:[32,54],fl:[36,74],er:[64,38],hr:[58,28]}],[.5,{}],[.72,{kr:[68,54],fr:[64,74],el:[36,38],hl:[42,28]}],[1,{}]],
 up:[1.6,[0,{}],[.3,{el:[36,22],hl:[32,6],er:[64,22],hr:[68,6]}],[.7,{el:[36,22],hl:[32,6],er:[64,22],hr:[68,6]}],[1,{}]],
 dodge:[1.7,[0,{x:14,w:.3}],[.3,{x:14,w:1}],[.45,{x:-4,kl:[34,72],fl:[28,90],w:1}],[.6,{x:-22,w:1,v:0}],[.72,{x:-22,w:1,v:1}],[.86,{x:-22,w:.6,v:0}],[1,{x:-22,w:.2,v:0}]],
 jump:[1.5,[0,{z:.9,b:120}],[.25,{z:.9,b:104,hd:[50,26],ne:[50,40],hi:[50,64],kl:[40,78],kr:[60,78]}],[.42,{z:.9,b:85,y:-9,el:[36,24],hl:[30,12],er:[64,24],hr:[70,12],kl:[40,72],fl:[45,80],kr:[60,72],fr:[55,80]}],[.62,{z:.9,b:85,y:-9,el:[36,24],hl:[30,12],er:[64,24],hr:[70,12],kl:[40,72],fl:[45,80],kr:[60,72],fr:[55,80]}],[.78,{z:.9,b:104}],[1,{z:.9,b:120}]],
 back:[2.2,[0,{z:1.35}],[.2,{z:1.35}],[.35,{z:1.1,kl:[42,70],fl:[42,86]}],[.5,{z:.92}],[.62,{z:.78,kr:[58,70],fr:[58,86]}],[.75,{z:.7}],[.95,{z:.7}],[1,{z:.7}]],
 side:[1.8,[0,{x:-20}],[.25,{x:-8,kr:[66,72],fr:[72,90]}],[.5,{x:8}],[.65,{x:16,kr:[66,72],fr:[72,90]}],[.8,{x:22}],[1,{x:22}]]};
const MEN=new Set();
function man(el,k,flip=false){const key=k?k+flip+G.seat:'';if(el.mk===key)return;el.mk=key;if(!k){el.innerHTML='';MEN.delete(el);return}
  el.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><g'+(flip?' transform="matrix(-1 0 0 1 100 0)"':'')+'><rect class="wn" x="52" y="-10" width="60" height="120"/><path class="ch"/><rect class="bm" x="4" width="92" height="14" rx="5"/><circle class="rk"/><rect class="wb" y="8" width="24" height="80" rx="6"/><path class="ht"/><path class="bd"/><circle class="hd" r="10"/></g></svg>';el.pt=['ch','bm','rk','ht','bd','hd','wn','wb'].map(c=>el.querySelector('.'+c));el.mv=k==='beam'&&G.seat?'beams':k;el.sit=G.seat&&!/back|side|dodge/.test(k);MEN.add(el)}
function menMove(t){for(const el of MEN){if(el.closest('[hidden]'))continue;const[d,...f]=MOVE[el.mv],u=t/d%1;let i=0;while(i<f.length-2&&f[i+1][0]<=u)i++;const A=f[i],Z=f[i+1],k=clamp((u-A[0])/(Z[0]-A[0]),0,1),e=k*k*(3-2*k),b=el.sit?{...STD,...SIT}:STD,g=(n,o)=>A[1][n]??o,h=(n,o)=>Z[1][n]??o,num=(n,o)=>mix(g(n,o),h(n,o),e);
  const z=num('z',1),dx=num('x',0),dy=num('y',0),q={};for(const n of JO){const a=g(n,b[n]),c=h(n,b[n]);q[n]=[50+(mix(a[0],c[0],e)-50)*z+dx,93+(mix(a[1],c[1],e)-93)*z+dy].map(v=>v.toFixed(1))}
  const[ch,bm,rk,ht,bd,hd,wn,wb]=el.pt,L=(...a)=>'M'+a.map(n=>q[n].join(' ')).join('L');bd.setAttribute('d',L('ne','hi')+L('ne','el','hl')+L('ne','er','hr')+L('hi','kl','fl')+L('hi','kr','fr'));bd.style.strokeWidth=8*z;hd.setAttribute('cx',q.hd[0]);hd.setAttribute('cy',q.hd[1]);hd.setAttribute('r',10*z);
  if(el.sit)ch.setAttribute('d','M30 69H70M32 69V93M68 69V93');const r=A[1].r&&[0,1,2].map(j=>mix(A[1].r[j],Z[1].r[j],e));rk.setAttribute('r',r?r[2]:0);if(r){rk.setAttribute('cx',r[0]);rk.setAttribute('cy',r[1])}
  bm.setAttribute('y',num('b',-40));wn.style.opacity=num('w',0);wb.setAttribute('x',104-num('v',0)*46);wb.style.opacity=el.mv==='dodge'?1:0;ht.setAttribute('d',r&&A[1].hit?[0,1,2,3,4,5].map(j=>{const a=j*1.05+.3,s=8+e*8,l=15+e*10;return'M'+(r[0]+Math.cos(a)*s).toFixed(1)+' '+(r[1]+Math.sin(a)*s).toFixed(1)+'L'+(r[0]+Math.cos(a)*l).toFixed(1)+' '+(r[1]+Math.sin(a)*l).toFixed(1)}).join(''):'M0 0')}}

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
let vf=0,stall=0,tried=0,triedAt=0,remade=0,opening=false,mending=false;window.SIGN=()=>vf+' '+sign()+(G.seat?'座':'立')+' よこ'+B.x.toFixed(2)+' 肩幅'+Math.round(eye.sw)+' しずみ'+B.drop.toFixed(2)+' 足ぶみ'+B.feet+' とび'+B.rise.toFixed(2)+' ひざ'+B.lift.toFixed(2)+'/'+TH.toFixed(2)+' 上げた'+B.lifts+(G.legs?'':' 足なし');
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
const B={x:0,drop:0,steps:0,feet:0,top:0,rise:0,air:-9,hand:[null,null],lift:0,lifts:0,up:false,upT:-9,knee:null};window.B=B;
const JUMP=.06;   // 体の長さ（腰から足首）に対する割合。大人で5センチくらい
const run0=()=>({h:[],m:[],up:0,y:0,n:[0,0,0,0],b:[0,0,0,0],a:[],s0:B.steps,at:0,t:0}),run=run0();
/* 腿上げ：腰とひざの高さの差が縮む分と、ひざが前に出る分を足して見る。ひざが画面の下に切れていても、読み取りは位置を見つもる。
   切れた画角では左右がまざりやすいので、「どちらかのひざが上がった」とだけ数える */
let TH=.07;const kn={b:[[0,0],[0,0]],s:[0,0],on:[false,false],sm:[false,false],fa:0,pk:0,peaks:[],at:0,since:0,ok:false};window.KN=kn;
const legs=q=>{const L=eye.sw/SW;return['l','r'].map(c=>[(q['k'+c][1]-q['p'+c][1])/L,(q['k'+c][2]-q['p'+c][2])/L])};
const hips=q=>Math.max(q.pl[1],q.pr[1])<cam.videoHeight*1.01;   // 腰が映っているか
function kneeReset(b){kn.b=b;kn.s=[0,0];kn.on=[false,false];kn.pk=0;kn.peaks=[];kn.at=kn.since=0;B.lift=0;B.up=false;B.knee=null}
function knee(q,now){if(G.seat)return;kn.ok=hips(q);if(!kn.ok||B.drop>.13){kn.on=[false,false];B.up=false;B.lift=0;B.knee=null;return}
  const d=legs(q);let best=0;d.forEach((v,i)=>{const b=kn.b[i],s=kn.s[i]=mix(kn.s[i],(b[0]-v[0])+.15*clamp(b[1]-v[1],-.3,1.2),.7);
    // 足ぶみ：低いひざでも1歩。叩く動きを歩数に入れないように、腕や肩ではなく、ひざだけを見る
    if(!kn.sm[i]&&s>TH*.6){kn.sm[i]=true;if(now-kn.fa>170){B.feet++;kn.fa=now}}else if(kn.sm[i]&&s<TH*.3)kn.sm[i]=false;
    if(Math.abs(s)<TH*.5||s<0){b[0]=mix(b[0],v[0],.02);b[1]=mix(b[1],v[1],.02)}   // 立っている間だけ、もとの高さをゆっくり合わせる
    if(!kn.on[i]&&s>TH){kn.on[i]=true;if(now-kn.at>200){B.lifts++;B.upT=G.t}kn.at=now}else if(kn.on[i]&&s<TH*.55)kn.on[i]=false;if(s>kn.s[best])best=i});
  B.lift=kn.s[best];const up=kn.on[0]||kn.on[1];if(up){if(!B.up)kn.since=now;kn.pk=Math.max(kn.pk,B.lift)}else if(kn.pk){kn.peaks.push(kn.pk);kn.pk=0}B.up=up;
  if(up&&now-kn.since>9000){kn.b=d;kn.s=[0,0];kn.on=[false,false];B.up=false}   // ずっと上がったまま：立つ場所が変わっただけなので、合わせ直す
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
  // ジャンプ：肩と顔が、ふだんの高さ（2.5秒の真ん中の値）より、そろって上がった分。腕を上げただけでは、顔は上がらない。しゃがんでいる間の高さは、この基準に入れない。とんでいる間の高さは、しゃがみの基準に入れない
  if(B.drop<.07||run.m.length<5)run.m.push([now,m[1],q.head[1]]);while(run.m.length>12&&now-run.m[0][0]>2500)run.m.shift();const mdn=i=>run.m.map(a=>a[i]).sort((a,b)=>a-b)[run.m.length>>1],bs=mdn(1);B.rise=v.head&&run.m.length>8?Math.min(bs-m[1],mdn(2)-q.head[1])/L:0;if(B.rise>JUMP&&B.drop<.08)B.air=G.t;
  run.up=B.rise>.04?run.up||now:0;run.h.push([now,run.up&&now-run.up<900?Math.max(y,bs):y]);while(now-run.h[0][0]>5000)run.h.shift();const top=run.h.map(a=>a[1]).sort((a,b)=>a-b)[Math.min(3,run.h.length-1)];
  B.top=first?top:mix(B.top,top,.12);const drop=clamp((y-top)/L/1.12,0,.75),x=(m[0]-eye.x0)/L;B.drop=first?drop:mix(B.drop,drop,.65);B.x=first?x:mix(B.x,x,.65);
  // 足ぶみ：体の上下・ひじ・手首・ひざの4つで、動きの折り返しを数える（ゆるい足ぶみは、決まった線をまたがない）。2.5秒ごとに数え始めをそろえ、いちばん多いものを使う
  const turn=(i,val,th,both)=>{const a=run.a[i]||(run.a[i]={d:1,e:val,t:0});if(a.d>0?val>a.e:val<a.e)a.e=val;else if(Math.abs(val-a.e)>th){const g=now-a.t;a.d=-a.d;a.e=val;if(both||a.d<0){if(g>(both?170:230)&&g<1300)run.n[i]++;a.t=now}}};
  turn(0,y/L,.012);if(v.el&&v.er)turn(1,((q.el[1]-q.sl[1])-(q.er[1]-q.sr[1]))/L,.03,1);if(v.hl&&v.hr)turn(2,((q.hl[1]-q.sl[1])-(q.hr[1]-q.sr[1]))/L,.05,1);if(v.kl&&v.kr)turn(3,(q.kr[1]-q.kl[1])/L,.05,1);
  if(now-run.at>2500){run.at=now;run.b=run.n.slice();run.s0=B.steps}
  const st0=B.steps;B.steps=Math.max(B.steps,run.s0+Math.max(...run.n.map((a,i)=>a-run.b[i])));
  if(G.seat||!G.legs)B.feet+=B.steps-st0;   // 座り・足なしは、腕の振りと体のはずみで数える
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
const snd={crash(){noise(.5,1,3500,90);tone(150,38,.5,1,'sawtooth',0,900);tone(90,30,.6,.9,'sine');tone(233,196,.35,.3,'square',.08,1500)},call(k){k==='jump'?(tone(330,990,.2,.35),tone(330,990,.2,.3,'triangle',.24)):k==='beam'?(tone(880,440,.16,.3),tone(660,330,.2,.3,'triangle',.16)):(tone(520,780,.14,.3),tone(520,780,.14,.3,'triangle',.18))},near(){tone(660,440,.25,.35,'triangle');tone(660,440,.25,.35,'triangle',.3)},hit(p,c){noise(.22+p*.12,.8,7000,300);noise(.06,.7,3000,2500,0,'highpass');tone(170,45,.22,.8,'sine');const f=330*2**(SC[Math.min(c,9)]/12);tone(f,f,.28,.22,'triangle',.01);tone(f*2,f*2,.2,.1,'sine',.02)},duck(){noise(.5,.5,400,2600,0,'bandpass');tone(660,990,.2,.22)},ouch(){noise(.3,.6,700,70);tone(110,45,.35,.7,'sawtooth',0,600)},step(k){tone(120+k*90,60+k*50,.13,.55,'sine');tone(300+k*600,300+k*600,.07,.12,'square',0,2200)},full(){[0,4,7,12].forEach((n,i)=>tone(440*2**(n/12),440*2**(n/12),.3,.25,'sawtooth',i*.06,3000))},boom(){noise(1.6,1,6000,60);tone(140,24,1.3,1,'sine');tone(70,22,1.5,.8,'triangle',.05)},open(){noise(2,.5,120,1800,0,'bandpass');tone(55,110,1.8,.4,'sawtooth',0,500)},win(){[0,4,7,12,16].forEach((n,i)=>tone(392*2**(n/12),392*2**(n/12),.6,.25,'triangle',i*.12))},tick(){tone(880,880,.07,.3,'square',0,3000)}};
const KY=()=>cur().key;let BEAT=.5,nextB=0;   // 1分に120拍
function music(){ // 時計 G.t に合わせて、少し先まで音を置く。続けて成功するほど、音が増える
  if(!ac)return;while(nextB*BEAT/2<G.t-.02)nextB++;while(nextB*BEAT/2<G.t+.16){const i=nextB++,a=i*BEAT/2-G.t,b=i%16,bar=(i>>4)%4,root=[55,55,65.4,49][bar],c=G.combo,hot=G.seg?.k==='boss';
    if(i%2===0&&(b!==14||hot))tone(130,42,.2,.75,'sine',a);if(b===4||b===12){noise(.13,.35,2600,900,a,'bandpass')}if(i%2)noise(.04,.16,8000,7000,a,'highpass');
    if([0,3,6,8,11,14].includes(b))tone(root*KY()*(b===14?1.5:1),root*KY()*(b===14?1.5:1),.2,.34,'sawtooth',a,480+Math.min(c,12)*60);
    if(c>=4||hot){const n=SC[[0,3,4,6,5,4,3,6][i%8]];tone(root*KY()*4*2**(n/12),root*KY()*4*2**(n/12),.14,.09,'square',a,1800)}
    if(c>=10&&b%4===0){[0,7,12].forEach(n=>tone(root*KY()*4*2**(n/12),root*KY()*4*2**(n/12),.4,.05,'sawtooth',a,2400))}}}
// 読み上げは、カメラを使っていないときだけ。iPhone の Safari は、読み上げが始まるとカメラの映像を止める（12/29 実機の記録で確かめた）。遊んでいる間は合図の音
function voice(t){if(stream||busy){if(ac){tone(784,784,.12,.3);tone(1175,1175,.22,.3,'triangle',.12)}return}try{if(G.mute)return;const s=speechSynthesis;s.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=1.25;s.speak(u)}catch(e){}}

/* ===== 絵 ===== */
const rn=new T.WebGLRenderer({canvas:$('cv'),alpha:true,antialias:true,powerPreference:'high-performance'});rn.setClearColor(0,0);
const scene=new T.Scene(),F=1000,camera=new T.PerspectiveCamera(50,1,20,9000);camera.position.z=F;scene.add(new T.HemisphereLight(0xcfc4ff,0x2a1830,1.5));const sun=new T.DirectionalLight(0xffd9b0,2.6);sun.position.set(-.5,1,.9);scene.add(sun);
const FAR=5000,LD=(k,t)=>k==='rock'?mix(2.6,1.9,t):mix(3.1,2.3,t);   // 出てから当たるまでの秒（t は全体の進みぐあい 0〜1）。体ごと動くものは長め
function size(){W=innerWidth;H=innerHeight;const r=Math.min(devicePixelRatio||1,1.2);rn.setPixelRatio(r);rn.setSize(W,H,false);camera.fov=2*Math.atan(H/2/F)*180/Math.PI;camera.aspect=W/H;camera.updateProjectionMatrix();place()}
function place(){const w=cam.videoWidth||3,h=cam.videoHeight||4;V.s=Math.min(W/w,H/h);V.w=w*V.s;V.h=h*V.s;V.x=(W-V.w)/2;V.y=(H-V.h)*.5;document.body.classList.toggle('wide',V.x>4);for(const e of[cam,$('fade')]){e.style.left=V.x+'px';e.style.top=V.y+'px';e.style.width=V.w+'px';e.style.height=V.h+'px'}const f=$('fade').style;f.left=V.x-1+'px';f.width=V.w+2+'px';
  // 裂け目の置き場所：顔より上に入るならまん中に1つ。入らなければ、顔をよけて左右に2つ（石と壁は、来る側の裂け目から出る）
  const k=(F+FAR)/F,sw=eye.sw*V.s,live=/play|count/.test(G.mode)&&eye.sw>0,top=live?SY(0)-sw*1.12:1e9,mid0=V.y>70?V.y*.72+14:H*.12;let rw=Math.min(W*.46,V.y>70?V.y*1.5:H*.42,340);
  const room0=top-20;split=live&&mid0+rw*.36>top&&room0<78;if(split){rw=Math.min(W*.2,H*.3,(W/2-sw*.62)*.62);riftX=clamp(sw*.62+rw*.86,W*.27,W/2-rw*.45);riftY=Math.max(rw*.3,H*.13)}else{riftX=0;riftY=mid0;if(mid0+rw*.36>top){rw=Math.min(rw,room0/2/.36);riftY=20+room0/2}}
  const cx=split?SX(0)-W/2:0;[rift,rift2].forEach((m,i)=>{m.position.set((cx+(split?(i?1:-1)*riftX:0))*k,(H/2-riftY)*k,-FAR);m.scale.set(rw*k,rw*.42*k,1)});rift2.visible=split}
let split=false,riftX=0,placeT=0,placeW=1;
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
let riftY=90;const RU={t:{value:0},o:{value:1},hot:{value:0},c1:{value:new T.Color(1,.42,.12)},c2:{value:new T.Color(1,.86,.55)}};
const rift=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:RU,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+`varying vec2 u;uniform float t,o,hot;uniform vec3 c1,c2;void main(){float r=length(u),a=atan(u.y,u.x);float n=ns(vec3(cos(a)*2.2,sin(a)*2.2,t*.7))*.6+ns(vec3(cos(a)*6.,sin(a)*6.,t*1.4))*.4;float R=mix(.0,.62+n*.22,o);float e=r-R;
 vec3 deep=vec3(.05,.02,.13)+vec3(.30,.10,.52)*pow(ns(vec3(u*3.+r*2.,t*.5-r*3.)),2.);deep+=vec3(1.,.9,.8)*step(.93,h3(vec3(floor(u*vec2(40.,17.)),1.)))*smoothstep(.3,.04,length(fract(u*vec2(40.,17.))-.5))*(.5+h3(vec3(floor(u*vec2(40.,17.)),7.)));
 float rim=exp(-abs(e)*18.),glow=exp(-max(e,0.)*6.)*(1.-smoothstep(.75,1.,r));vec3 fire=mix(c1,c2,rim);fire=mix(fire,vec3(1.,.25,.2),hot*.6);
 float in_=smoothstep(.02,-.02,e);float al=max(in_*.96,glow*.8+rim*.6);gl_FragColor=vec4(mix(fire*(rim*1.5+.35),deep+fire*rim*1.3,in_),clamp(al,0.,1.)*step(.02,o));}`}));scene.add(rift);const rift2=new T.Mesh(rift.geometry,rift.material);rift2.visible=false;scene.add(rift2);
function rockMat(hot,base){const m=new T.MeshStandardMaterial({color:base,roughness:.85,metalness:.05,flatShading:true});m.onBeforeCompile=s=>{s.uniforms.hot={value:new T.Color(hot)};s.uniforms.t=RU.t;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 op;').replace('#include <begin_vertex>','#include <begin_vertex>\nop=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 op;uniform vec3 hot;uniform float t;\n'+NOISE).replace('#include <emissivemap_fragment>','float cr=abs(ns(op*2.6+3.)-.5)+abs(ns(op*5.5)-.5)*.35;float gl=smoothstep(.11,.0,cr);totalEmissiveRadiance+=hot*(gl*(1.9+.5*sin(t*6.))+smoothstep(.3,.0,cr)*.28);')};return m}
const M={rock:rockMat(0xff6a1a,0x6b5a58),beam:rockMat(0xff2a1a,0x7a3a38),boss:rockMat(0xff3318,0x5a4648)};
function lump(g,k,f=1.6){const p=g.attributes.position,seed=Math.random()*50,n=(x,y,z)=>Math.sin(x*f+seed)*Math.cos(y*f*1.3+seed*2)*.6+Math.sin(z*f*1.7+x*2.1+seed)*.4;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=1+k*n(x,y,z);p.setXYZ(i,x*d,y*d,z*d)}g.computeVertexNormals();return g}
const GR=[0,1,2].map(()=>lump(new T.IcosahedronGeometry(1,3),.24,2)),GB=lump(new T.IcosahedronGeometry(1,5),.2,2.4);
function slab(w,h,d,sw,sh){const g=new T.BoxGeometry(w,h,d,sw,sh,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.sin(x*9+y*7)*.5+Math.sin(y*13-x*5+z*8)*.5;p.setXYZ(i,x+a*.035,y+Math.sin(x*11+z*6)*.03,z+a*.05)}g.computeVertexNormals();return g}
const GBeam=slab(2.9,.3,.34,22,3);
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
const kneeS=[spr(TG,0x5dff9a),spr(TR,0x5dff9a)];
function drawKnee(){const p=/play|count/.test(G.mode)&&G.legs&&B.knee;kneeS.forEach((s,i)=>{s.visible=!!p;if(p){s.position.set(SX(p[0])-W/2,H/2-SY(p[1]),39);s.scale.setScalar(px()*(i?.34:.8));s.material.opacity=i?.9:.45}})}
function drawHands(now){hands.forEach((o,i)=>{const h=B.hand[i],on=!!h&&/play|count/.test(G.mode);o.g.visible=o.c.visible=o.r.visible=on;if(!on){o.h.length=0;o.tr.forEach(s=>s.visible=false);return}
  const U=px(),late=clamp((now-h.at)/1000,0,.05)+.03,x=SX(h.x+(h.vx||0)*late)-W/2,y=H/2-SY(h.y+(h.vy||0)*late),k=clamp(h.v/4,0,1);o.h.unshift([x,y]);if(o.h.length>10)o.h.pop();
  o.g.position.set(x,y,40);o.g.scale.setScalar(U*(.5+k*.25));o.g.material.opacity=.5;o.c.position.set(x,y,42);o.c.scale.setScalar(U*.17);o.r.position.set(x,y,41);o.r.scale.setScalar(U*.27);o.r.material.opacity=.9;
  o.tr.forEach((s,j)=>{const p=o.h[j+1];s.visible=!!p&&k>.15;if(s.visible){s.position.set(p[0],p[1],38);s.scale.setScalar(U*.34*(1-j/10));s.material.opacity=k*.6*(1-j/9)}})})}
/* ===== 5つのステージ：来るもの・動き方・くぐるもの・ボス・色が、まるごと変わる。
   どれも3分くらい＝来るものを割る → 走る（追う・逃げる）→ ボス。終わるたびに休める ===== */
const std=(c,e=0,ei=.4,flatS=true)=>new T.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:ei,roughness:.7,flatShading:flatS}),GS=new T.SphereGeometry(1,20,14),GC=new T.ConeGeometry(.16,.6,5),flat=c=>new T.MeshBasicMaterial({color:c}),DARK=flat(0x120818),MOUTH=flat(0xff7a2a);
const grp=(...L)=>{const g=new T.Group();for(const[geo,mat,p=[0,0,0],sc=[1,1,1],ro=[0,0,0]]of L){const m=new T.Mesh(geo,mat);m.position.set(...p);m.scale.set(...sc);m.rotation.set(...ro);g.add(m)}return g};
const GICE=lump(new T.IcosahedronGeometry(1,1),.12,2);GICE.scale(.62,1.3,.62);GICE.computeVertexNormals();
const GGH=new T.LatheGeometry([[0,1],[.4,.92],[.7,.68],[.84,.3],[.86,-.2],[.95,-.75],[1.02,-1],[.7,-.82],[.35,-.98],[0,-.85]].map(a=>new T.Vector2(...a)).reverse(),18);
const GBX=new T.BoxGeometry(1,1,1),GCY=new T.CylinderGeometry(1,1,1,14),GST=(()=>{const h=new T.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,q=i%2?.52:1.15;h[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}h.closePath();const g=new T.ExtrudeGeometry(h,{depth:.4,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:1});g.translate(0,0,-.2);return g})();
const GWG=(()=>{const h=new T.Shape();h.moveTo(0,.25);h.lineTo(1.5,1);h.lineTo(1.25,.2);h.lineTo(.95,.32);h.lineTo(.7,-.2);h.lineTo(.4,.02);h.lineTo(0,-.3);h.closePath();return new T.ShapeGeometry(h)})();
const X={fir:std(0xdfeef6,0x3a5a70,.3),bad:rockMat(0xff2010,0xb03a34),ice:rockMat(0x19c8ff,0x8fc4dc),gh:std(0xe9e4ff,0x8a78ff,.45,false),bat:new T.MeshStandardMaterial({color:0xb02a2a,emissive:0xd01a10,emissiveIntensity:.6,side:T.DoubleSide}),met:std(0x8b97a8,0x1a2638,.5),dk:std(0x39424f,0x0a1018,.5),red:flat(0xff4030),cyan:flat(0x6affea),gold:std(0xffc83a,0xff9a1a,.55),dr:std(0x2f9a66,0x0c5a3a,.5),drw:new T.MeshStandardMaterial({color:0xe07a34,emissive:0x8a2a10,emissiveIntensity:.5,side:T.DoubleSide,flatShading:true}),horn:std(0xffe9c0,0x806040,.3)};
const FOE={rock:()=>new T.Mesh(GR[Math.random()*3|0],M.rock),ice:()=>new T.Mesh(GICE,X.ice),
 ghost:()=>face(grp([GGH,X.gh],[GS,DARK,[-.3,.32,.72],[.13,.2,.1]],[GS,DARK,[.3,.32,.72],[.13,.2,.1]],[GS,DARK,[0,-.1,.8],[.16,.12,.1]])),
 drone:()=>{const g=face(grp([GBX,X.met,[0,0,0],[1.25,.85,.9]],[GS,X.red,[0,.02,.46],[.24,.24,.12]],[GBX,X.dk,[0,.5,0],[2.5,.12,.2]],[GCY,X.cyan,[-1.15,.66,0],[.55,.05,.55]],[GCY,X.cyan,[1.15,.66,0],[.55,.05,.55]],[GCY,X.dk,[0,-.55,0],[.2,.3,.2]]));return g},star:()=>new T.Mesh(GST,X.gold)};
function face(g){g.userData.face=true;return g}
/* くぐるもの：横いっぱい。幅は 2.9 */
const OBS={slab:()=>new T.Mesh(GBeam,M.beam),
 ice:()=>grp([GBeam,X.bad],...[...Array(11)].map((_,i)=>[GC,X.bad,[-1.3+i*.26,-.32,0],[.75,.7+(i*7%5)*.09,.75],[Math.PI,0,0]])),
 bats:()=>{const g=new T.Group();for(let i=0;i<7;i++){const b=grp([GS,X.bat,[0,0,0],[.09,.12,.09]],[GWG,X.bat,[0,0,0],[.2,.24,1]],[GWG,X.bat,[0,0,0],[-.2,.24,1]],[GS,X.gold,[-.035,.04,.09],[.02,.025,.01]],[GS,X.gold,[.035,.04,.09],[.02,.025,.01]]);b.position.set(-1.26+i*.42,0,0);g.add(b)}g.userData.tick=t=>g.children.forEach((b,i)=>{b.position.y=Math.sin(t*5+i*1.7)*.07;b.children[1].rotation.y=-Math.sin(t*22+i)*.9;b.children[2].rotation.y=Math.sin(t*22+i)*.9});return g},
 laser:()=>{const g=grp([GCY,X.red,[0,.07,0],[.035,2.7,.035],[0,0,Math.PI/2]],[GCY,X.red,[0,-.07,0],[.035,2.7,.035],[0,0,Math.PI/2]],[GBX,X.met,[-1.4,0,0],[.26,.42,.3]],[GBX,X.met,[1.4,0,0],[.26,.42,.3]]);g.userData.tick=t=>{const k=.03+.014*Math.sin(t*40);for(const i of[0,1])g.children[i].scale.x=g.children[i].scale.z=k};return g},
 tail:()=>{const g=new T.Group();for(let i=0;i<13;i++){const k=1-i/15,b=grp([GS,X.bad,[0,0,0],[.17*k,.19*k,.17*k]],[GC,X.horn,[0,.24*k,0],[.8*k,.5*k,.8*k]]);b.position.x=-1.4+i*.232;g.add(b)}g.userData.tick=t=>g.children.forEach((b,i)=>b.position.y=Math.sin(t*7-i*.6)*.06);return g}};
/* path：どれも、裂け目から当たる所まで一直線に来る（本人 12/31。上から落ちる・ゆれるは、やめた）。dash は向きはそのまま、後半で速くなる */
const ST=[
 {n:'もえる 隕石',foe:['rock'],obs:'slab',path:'',col:0xff7a2a,ring:0xffc46a,c:[0xff6b1e,0xffdb8c],sky:'#4a2a6e,#1c1640 45%,#0b0a1c',gnd:0xff6a24,side:()=>grp([GC,X.dk,[0,.3,0],[5,3,5]],[GS,MOUTH,[0,1.1,0],[.22,.12,.22]]),run:'chase',key:1},
 {n:'こおりの 空',foe:['ice'],obs:'ice',path:'',col:0x4fd0ff,ring:0xbdf0ff,c:[0x2a9cff,0xd8f8ff],sky:'#2a6a92,#143256 45%,#071326',gnd:0x4fd0ff,side:()=>grp([GCY,X.dk,[0,-.5,0],[.14,.6,.14]],[GC,X.fir,[0,.3,0],[4.4,2,4.4]],[GC,X.fir,[0,.95,0],[3.2,1.7,3.2]]),run:'flee',key:1.122},
 {n:'おばけの 夜',foe:['ghost'],obs:'bats',path:'',col:0xb79cff,ring:0xe0d4ff,c:[0x8a3aff,0xe6c4ff],sky:'#3a2070,#170c38 45%,#07040f',gnd:0x9a5cff,side:()=>grp([GBX,X.dk,[0,.1,0],[1,1.5,.3]],[GCY,X.dk,[0,.85,0],[.5,.3,.5],[Math.PI/2,0,0]]),run:'chase',key:.891},
 {n:'ロボットの むれ',foe:['drone'],obs:'laser',path:'dash',col:0x6affea,ring:0xc8fff6,c:[0x14c8a8,0xc8fff0],sky:'#1c5a5e,#0d2a36 45%,#050d14',gnd:0x24e0c0,side:()=>grp([GBX,X.dk,[0,.4,0],[.3,2.6,.3]],[GS,X.red,[0,1.8,0],[.24,.24,.24]]),run:'flee',key:1.06},
 {n:'りゅうの 星',foe:['star','rock','ice','ghost','drone'],obs:'tail',path:'mix',col:0xffd23a,ring:0xfff0b0,c:[0x2ad06a,0xfff0a0],sky:'#6a3a1e,#2a1a38 45%,#0a0714',gnd:0xffc83a,side:()=>grp([GCY,X.horn,[0,.3,0],[.2,2.2,.2]],[GBX,X.horn,[0,1.5,0],[.7,.2,.7]],[GBX,X.horn,[0,-.7,0],[.7,.2,.7]]),run:'chase',key:1.189}];
const cur=()=>ST[G.seg?.bi]||ST[0];
function theme(i){const t=ST[i];BOSS.forEach((b,j)=>{if(j!==i)b.g.visible=false});RU.c1.value.set(t.c[0]);RU.c2.value.set(t.c[1]);$('sky').style.background='radial-gradient(120% 60% at 50% 12%,'+t.sky+')'}
const HAND=[[.82,.16],[.66,.74],[.62,-.2],[.34,.98]];
const store={get:k=>{try{return+localStorage.getItem(k)||0}catch(e){return 0}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
// 減る量。読みまちがいがあっても続けられるように、体力は多め。5回続けて成功すると少しもどる
const LOSS={rock:2},HEAL=3,lose=k=>LOSS[k]||5;
const STG=125,RUN=14;   // ボスまでの道のり。止まっていれば進まない。ゆっくり腿上げ（1秒に1歩）で1秒に0.75、走る（1秒に2歩から）と1ほど進む。止まっている間は、新しい敵も来ない。RUN は追いかけっこの秒。ボスは40秒ほどなので、合わせて3分くらい
/* 同時に来る数：ステージごと（前半・後半）。4つ目は、少しおくれて来る */
const MANY=[[1,1.6],[1.7,2],[2.2,2.8],[3,3.5],[3.8,5]],many=(b,u)=>{const m=MANY[b][u>.5?1:0];const n=(m|0)+(Math.random()<m%1);return G.legs?n:Math.min(n,4)};
const wide=S=>clamp((S.bi+clamp(S.d/STG,0,1))/ST.length,0,1);
function deal(S){ // 次の1回分を決めて、並べる。S.q は次に当たる時刻
  if(S.k==='mix'&&S.d>=STG){S.wait=true;return}
  const v=wide(S,S.q),t=Math.round(S.q*4)/4,put=(k,o,w=0)=>S.L.push({k,t:t+w,at:t+w-LD(k,v),...o});S.c=(S.c||0)+1;let e=mix(1.7,1.55,v);
  const hand=(q,w)=>{const p=HAND[S.p++%4];put('rock',{z:'h',x:q*p[0],y:p[1]},w)},low=w=>{if(!G.legs)return hand(S.s,.6);put('rock',{z:'l',x:.2*S.f},w);S.f=-S.f},s=S.s;S.s=-s;
  if(S.c%6===0){const w=(S.o=(S.o||0)+1)%3;if(w===1){S.w=-(S.w||1);put('wall',{d:S.w})}else if(w===2||G.seat)put('beam',{});else put('jump',{});e=mix(2.4,1.9,v);if(S.bi>2){low(1);e+=.6}}   // 終わりのほうは、くぐった直後にもう1つ
  else{const n=many(S.bi,S.d/STG);
    if(n===1)S.c%3===0?low():hand(s);else if(n===2){hand(s);S.c%2?low():hand(-s)}else{hand(s);hand(-s);low();if(n>3){hand(s,.6);e+=.3}if(n>4){low(.75);e+=.1}}e+=(n-1)*.1}
  S.q+=e;S.L.sort((a,b)=>a.at-b.at)}
const txt=(i,t)=>{const e=$(i);if(e.textContent!==t)e.textContent=t};

/* 看板：棒人間のお手本と、ひとこと。大きいものは毎回。来るものは、それぞれの割り方が2回うまくいくまで（のがしたら、また出す） */
const WORD=(k,o)=>k==='dodge'?(o.d>0?'ひだりへ':'みぎへ'):({beam:G.seat?'かがむ':'しゃがむ',jump:'ジャンプ！',h:'たたく',l:'ける',run:o?.go?'足ぶみで すすむ':'はしる',pun:'ボスを なぐれ！'})[k];
const DOWN=()=>G.seat?.09:.15;
/* 見分けの決まり：わっかが出たら割れる。赤いものは壊せないので、赤く光った所から体を出す。横からのものは、光った側から出て同じ側へ引っこむ（12/30 本人の案） */
const SIDE=()=>G.seat?.1:.15,okNow=o=>o.k==='jump'?G.t-B.air<.12:o.k==='wall'?B.x*o.d<-SIDE():B.drop>DOWN();
function zone(){const o=/play|count/.test(G.mode)&&G.objs.find(o=>o.k!=='rock'&&!o.done),e=$('zone');e.hidden=!o;if(!o)return;const L=clamp(1+(G.t-o.t)/o.ld,0,1),x=SX(.07*(o.d||0));e.style.left=(o.d>0?x:0)+'px';e.style.width=Math.max(0,!o.d?W:o.d>0?W-x:x)+'px';const J=o.k==='jump';e.style.top=(J?SY(jy()):0)+'px';e.style.height=o.d||J?H+'px':SY(.2)+'px';e.className=J?'B':!o.d?'T':o.d>0?'R':'L';e.style.opacity=okNow(o)?.3:.5+.4*Math.abs(Math.sin(G.t*(4+L*7)))}
let actK='',actG=false;function act(o,left=1){const e=$('act'),ar=$('arw'),k=o?o.k==='wall'?'dodge':o.z||o.k:'',ky=k+(o?.d||'')+(o?.go||'');if(ky!==actK){actK=ky;actG=false;e.className=k?'on '+o.k:'';ar.className=/beam|jump/.test(k)?'on '+k:'';man(e.firstChild,k,o?.x<0);if(k){e.children[1].firstChild.textContent=WORD(k,o);ar.innerHTML=/beam|jump/.test(k)?'<b></b><b></b>':'';[...ar.children].forEach((b,i)=>{b.textContent=k==='jump'?'▲':'▼';b.style.left=SX(i?.62:-.62)+'px';b.style.top=SY(.15)+'px'})}}
  if(k){const g=/beam|dodge|jump/.test(k)&&okNow(o);if(g!==actG){actG=g;e.classList.toggle('good',g);ar.classList.toggle('good',g);e.children[1].firstChild.textContent=g?'OK！':WORD(k,o)}e.children[1].lastChild.firstChild.style.width=clamp(left,0,1)*100+'%';e.classList.toggle('now',left<.16&&k!=='run')}}
let cueT=0;function cue(t,l=1.3){const e=$('cue');e.textContent=t;e.classList.toggle('on',!!t);cueT=G.t+l}
const pops=[...Array(8)].map(()=>{const s=document.createElement('span');$('pops').append(s);return s});let pi=0;
function pop(t,x,y,c='#ffe27a',z=30){const s=pops[pi=(pi+1)%8];s.className='';s.textContent=t;s.style.cssText=`left:${clamp(x,Math.min(W/2,t.length*z*.55),Math.max(W/2,W-t.length*z*.55))}px;top:${y}px;color:${c};font-size:${z}px`;void s.offsetWidth;s.className='go'}
function add(p){G.score+=Math.round(p*(1+Math.min(G.combo,20)*.05));G.combo++;G.max=Math.max(G.max,G.combo);if(G.combo%5===0&&G.hp<100){G.hp=Math.min(100,G.hp+HEAL);$('hp').classList.remove('heal');void $('hp').offsetWidth;$('hp').classList.add('heal')}}
function hurt(k){G.combo=0;G.hp=Math.max(0,G.hp-lose(k));hurtA=Math.max(hurtA,k==='rock'?.16:.35);shake=Math.max(shake,k==='rock'?.2:.7);if(k==='rock')tone(180,70,.2,.45,'sawtooth',0,700);else snd.ouch()}
const low=()=>(B.top-cam.videoHeight)/(eye.sw/SW);   // 映像の下の端
function spawn(d){const o={...d,ld:d.t-d.at,born:G.t,done:false},g=o.k;
  const hw=Math.max(.45,room()-.3),up=B.top/(eye.sw/SW)-.3,bx=clamp(B.x,-.3,.3);G.n[g+'All']=(G.n[g+'All']||0)+1;o.l0=null;
  o.st=G.seg?.bi||0;const th=ST[o.st]||ST[0];
  if(g==='rock'){o.side=o.x<0?-1:1;if(o.z==='h'){o.y=Math.min(o.y,up);if(o.y>-.15&&o.y<.74&&Math.abs(o.x)<.56)o.x=o.side*.56}else o.y=Math.max(-.74,low()+.3);o.x=clamp(o.x+bx,-hw,hw);o.m=FOE[th.foe[Math.random()*th.foe.length|0]]();o.way=th.path==='mix'?['','dash'][Math.random()*2|0]:th.path;o.g=spr(TG,th.col);o.a=spr(TR,th.ring);o.b2=spr(TR,0xffffff);o.w=[rnd(-3,3),rnd(-3,3)];o.r=.21}
  else{o.m=OBS[th.obs]();if(g==='jump'){o.x=0;o.y=jy()-.16}else if(g==='wall'){o.x=o.d*.5;o.y=.1;o.m.rotation.z=Math.PI/2}else{o.x=0;o.y=.5}}scene.add(o.m);
  if(g!=='rock')snd.call(g);G.objs.push(o)}
function kill(o){if(o.m)scene.remove(o.m);for(const s of[o.g,o.a,o.b2])if(s){scene.remove(s);s.material.dispose()}o.dead=true}
const jy=()=>Math.max(-.8,low()+.42);   // これより下が赤くなる
const at=(o,p)=>{if(o.k==='jump'){const q=clamp(p,0,1.3)**2.4;return[0,mix(-H/2+H*GH*.75,H/2-SY(o.y),q),0]}if(o.k==='wall'){const e=G.t-o.t,U=px(),a=o.d*(W/2+U*.05),b=SX(o.x)-W/2,q=e<-1?0:e<-.3?.12*Math.sin((e+1)/.7*Math.PI):e<0?((e+.3)/.3)**2:e<.3?1:1-clamp((e-.3)/.35,0,1)**2;return[mix(a+o.d*(e<-1.2||e>.6?U*.5:0),b,q),H/2-SY(o.y),0]}const k=(F+FAR)/F,tx=SX(o.x)-W/2,ty=H/2-SY(o.y),mid=split&&o.k==='beam',sx=split&&!mid?SX(0)-W/2+(o.side||1)*riftX:0,sy=mid?H*.05:riftY,out=o.side||1;let ax=0,q1=p;
  if(o.z==='l')ax=Math.sin(clamp(p,0,1)**1.7*Math.PI)*out*Math.min(W*.32,px()*.8);   // 低いものは、顔をよけて外からまわりこむ
  if(o.way==='dash')q1=p<.68?.42*(1-(1-p/.68)**2):p<1?mix(.42,1,((p-.68)/.32)**1.6):1+(p-1)*2;
  return[mix(sx*k,tx,q1)+ax,mix((H/2-sy)*k,ty,q1),mix(-FAR,0,Math.min(q1,1.25))]};
function near(o,R){for(const h of B.hand){if(!h||o.y<-.3&&h.v<.8)continue;const ex=h.x+(h.vx||0)*.04,ey=h.y+(h.vy||0)*.04,dx=ex-h.px,dy=ey-h.py,l=dx*dx+dy*dy,u=l?clamp(((o.x-h.px)*dx+(o.y-h.py)*dy)/l,0,1):0;if(Math.hypot(h.px+dx*u-o.x,h.py+dy*u-o.y)<R)return h}return null}   // 低い石は、下げた手に勝手に当たらないように、振った手だけを数える
/* 何が当たったか：手か、ひざ。ひざは左右がまざりやすいので、上げた1回につき、低い石を1つ割る */
const kneeOn=(o,e)=>G.legs&&o.z==='l'&&e>-.35&&G.ku!==B.lifts&&(B.up||G.t-G.kt<.4);
// くぐれた・ぶつかったの判定を、画面いっぱいで見せる。ぶつかったら、一瞬止まって砕ける
let stop=0,slow=0,whit=0;   // stop 一瞬止まる、slow ゆっくりになる、whit 白く光る
function verdict(ok,t){const e=$('ver');e.className='';e.innerHTML='<i>'+(ok?'○':'×')+'</i>'+t;void e.offsetWidth;e.className=ok?'ok':'ng'}
const COL=o=>o.k==='rock'?ST[o.st||0].col:0xff3a2a;
function win(o,p,t,big,by){o.done=true;if(o.z&&G.teach?.[o.z])G.teach[o.z]--;if(G.seg?.k==='boss')bossHit(G.seg,o.k==='rock'?4:6,SX(o.x)-W/2,H/2-SY(o.y));G.n[o.k]=(G.n[o.k]||0)+1;if(by)G.n[by]=(G.n[by]||0)+1;add(p);const U=px();
  if(by){const s=big||0;snd.hit(s,G.combo-1);burst(o.m.position.x,o.m.position.y,Math.min(o.m.position.z,0),U*o.r,COL(o),16+s*18|0,U*(1.2+s*1.3));shake=Math.max(shake,.25+s*.5);pop(t,SX(o.x),SY(o.y)-20,s>.6?'#fff':'#ffe27a',30+s*14);kill(o)}
  else{snd.duck();verdict(true,t)}}
function fail1(o,t){o.done=true;if(o.z&&G.teach)G.teach[o.z]=Math.min(2,G.teach[o.z]+1);hurt(o.k);if(o.k==='rock')pop(t,SX(o.x),SY(o.y),'#c9c4e4',26);else{stop=.22;snd.crash();verdict(false,t);if(o.m){burst(SX(B.x)-W/2,H/2-SY(clamp(o.y,-.6,.3)),20,px()*.28,COL(o),30,px()*2);kill(o)}}}
const mmss=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function step(dt,now){
  whit=Math.max(0,whit-dt*1.4);$('whit').style.opacity=whit*.85;if(slow>0){slow-=dt;dt*=.3}
  if(stop>0){stop-=dt;return}
  if(G.t<120&&G.t+dt>=120)yatta(true);G.t+=dt;const U=px(),S=G.seg;if(B.lifts!==G.ls){G.ls=B.lifts;G.kt=G.t}if(cueT&&G.t>cueT){cueT=0;$('cue').classList.remove('on','sm')}
  if(S?.k&&S.ph!=='run'){const c=B.feet-G.sl,h=B.lifts-G.hl;if(c>0){for(;G.ft.length>7;)G.ft.shift();for(let i=0;i<c;i++)G.ft.push(G.t);G.n.foot=(G.n.foot||0)+c;for(const q of[-1,1])burst(SX(B.x)-W/2+q*px()*.25,-H/2+H*.05,0,px()*.06,cur().gnd,1,px()*.5)}if(h>0)G.hi=G.t;
    const last=G.ft.at(-1)??-9,rate=G.ft.filter(t=>G.t-t<2).length/2,go=G.t-last<1.3?clamp(.35+rate*.33+(G.t-G.hi<1.3?.12:0),.5,1.15):0;G.mv=mix(G.mv,go,1-Math.exp(-dt*(go?7:9)));if(!go&&G.mv<.03)G.mv=0;
    if(S.k==='mix'){S.d+=G.mv*dt;const w=dt*(1-Math.min(1,G.mv));if(!S.wait)S.q+=w;for(const o of S.L){o.t+=w;o.at+=w}G.idle=go?0:G.idle+dt}}G.sl=B.feet;G.hl=B.lifts;
  if(S&&S.L){if(S.k==='mix')while(!S.wait&&S.q<G.t+6)deal(S);while(S.L.length&&S.L[0].at<=G.t)spawn(S.L.shift());$('bar').firstChild.style.width=(S.k==='boss'?1:clamp(S.d/STG,0,1))*100+'%';if(S.wait&&S.k==='mix'&&!S.L.length&&!G.objs.length)startRun(S)}
  for(const o of G.objs){const p=1+(G.t-o.t)/o.ld,e=G.t-o.t,k=clamp((G.t-o.born)*5,0,1);let c;if(o.m){c=at(o,p);o.m.position.set(...c)}
    if(o.g){const r=U*o.r*k,q=clamp(-e/2,0,1),x=SX(o.x)-W/2,y=H/2-SY(o.y),z=o.r/.21;o.m.scale.setScalar(r);if(o.m.userData.face)o.m.rotation.set(0,Math.sin(G.t*3+o.t)*.25,Math.sin(G.t*5+o.t)*.16);else{o.m.rotation.x+=o.w[0]*dt;o.m.rotation.y+=o.w[1]*dt}o.g.visible=true;o.g.position.set(...c);o.g.scale.setScalar(r*3.4);o.g.material.opacity=.5;
      o.a.visible=o.b2.visible=p<1.02;o.a.position.set(x,y,0);o.a.scale.setScalar(U*.5*z);o.a.material.opacity=.25+.5*(1-q);o.b2.position.set(x,y,0);o.b2.scale.setScalar(U*(.5*z+q*1.1));o.b2.material.opacity=clamp(1.1-q*1.4,0,.9)}
    else if(o.m){const s=U*k*(o.k==='jump'?clamp(p,.05,1.15)**2.2:1);o.m.scale.set(s,s,s);o.m.userData.tick?.(G.t);}
    if(o.done){if(o.k==='wall'||o.k==='jump'){o.m.userData.tick?.(G.t);if(e>.7)kill(o)}else if(o.m&&o.k==='beam'&&e>.17){const f=(e-.17)/.16;o.m.scale.multiplyScalar(Math.max(.001,1-f));if(f>=1)kill(o)}else if(p>1.3)kill(o);continue}
    if(o.k==='rock'){if(e>-.35&&e<.3){const h=e>-.2&&near(o,mix(.43,.38,wide(S,G.t)));if(h){const s=clamp((h.v-1)/3.5,0,1);win(o,100+s*100,s>.6?'すごい！':s>.25?'いいぞ！':'割れた',s,'hand');continue}
        if(kneeOn(o,e)){G.ku=B.lifts;win(o,150,'けった！',.6,'knee');continue}}if(e>=.3)fail1(o,'のがした')}
    else{if(o.k==='jump'?e>-.45&&e<.3&&B.air>o.t-.45:Math.abs(e)<.18&&okNow(o))o.ok=true;if(e>.3){if(o.ok)win(o,150,{wall:'よけた！',jump:'とびこえた！',beam:'くぐった！'}[o.k]);else fail1(o,'ぶつかった！')}}}
  G.objs=G.objs.filter(o=>!o.dead);
  {const o=G.objs.find(o=>!o.done&&o.k!=='rock')||G.objs.find(o=>!o.done&&G.teach?.[o.z]>0);if(S?.ph==='run')act({k:'run'},S.pr);else if(S?.ph==='near'||S?.ph==='fin')act({k:'pun',x:S.side},S.ph==='fin'?1-S.fn/FINN:1-(G.t-S.at)/NEAR);else if(!o&&S?.k==='mix'&&!S.wait&&G.idle>1.5&&!G.objs.length)act({k:'run',go:1},0);else act(o,o?(o.t-G.t)/o.ld:1)}
  if(S&&S.k==='boss')boss(S,dt,U);
  $('hp').firstChild.style.width=G.hp+'%';$('hp').classList.toggle('low',G.hp<30);txt('tm',S?.ph==='run'?'はしれ！':S?.k==='boss'?'ボス！':S?.k==='mix'?'ボスまで '+Math.max(0,Math.ceil((STG-S.d)*4))+'m':'');txt('co',G.combo>1?G.combo+' 連続':'');
  if(G.hp<=0&&G.mode==='play')finish(false)}
/* ===== ボス：離れているときは、割ったものが返って削れる。近づいてきたら、手でもひざでも直接なぐれる ===== */
const BOSS=[{n:'ほのおの ひとつ目',hp:190,eye:0xffe45a,eyes:[[0,.16,.36]],body:()=>[[GB,rockMat(0xff3b14,0x5c4440)]]},
 {n:'こおりの ふたつ目',hp:215,eye:0xd8fbff,eyes:[[-.36,.2,.25],[.36,.2,.25]],body:()=>[[lump(new T.IcosahedronGeometry(1,1),.1,2),X.ice],...[...Array(11)].map((_,i)=>{const a=i/11*Math.PI*2;return[GC,X.ice,[Math.cos(a)*1.15,Math.sin(a)*1.15,-.1],[1.7,1.6,1.7],[0,0,a-Math.PI/2]]})]},
 {n:'おばけの 王さま',hp:240,eye:0xff5a8a,eyes:[[0,.42,.2],[-.36,.08,.21],[.36,.08,.21]],my:-.4,moon:'ghost',body:()=>[[GGH,X.gh,[0,0,0],[1.15,1.15,1.05]],[GCY,X.gold,[0,1,0],[.5,.2,.5]],...[-.4,-.2,0,.2,.4].map(x=>[GC,X.gold,[x,1.28,.2],[.9,.7,.9]])]},
 {n:'てつの きょじん',hp:265,eye:0xff5040,eyes:[[-.4,.26,.24],[.4,.26,.24]],moon:'drone',body:()=>[[GBX,X.met,[0,0,0],[2,1.75,1.85]],[GBX,X.dk,[0,.95,0],[1.3,.25,1.2]],[GCY,X.dk,[0,1.3,0],[.05,.6,.05]],[GS,X.red,[0,1.65,0],[.15,.15,.15]],[GCY,X.dk,[-1.1,0,0],[.36,.3,.36],[0,0,Math.PI/2]],[GCY,X.dk,[1.1,0,0],[.36,.3,.36],[0,0,Math.PI/2]]]},
 {n:'ほしの りゅう',hp:330,eye:0xffe45a,eyes:[[-.36,.34,.22],[.36,.34,.22]],my:-.34,wing:true,body:()=>[[GS,X.dr,[0,.08,0],[.92,.95,.95]],[GS,X.dr,[0,-.38,.35],[.74,.48,.72]],[GS,DARK,[-.2,-.1,1],[.07,.05,.06]],[GS,DARK,[.2,-.1,1],[.07,.05,.06]],[GC,X.horn,[-.5,1.05,0],[1.7,1.6,1.7],[0,0,.45]],[GC,X.horn,[.5,1.05,0],[1.7,1.6,1.7],[0,0,-.45]],[GC,X.gold,[0,1.1,.1],[1.2,1.1,1.2]],[GWG,X.drw,[.7,.1,-.4],[1.2,1.2,1]],[GWG,X.drw,[-.7,.1,-.4],[-1.2,1.2,1]]]}];
BOSS.forEach(b=>{const g=b.g=grp(...b.body());if(b.wing)b.wings=g.children.slice(-2);b.lids=[];for(const[x,y,q]of b.eyes){const e=new T.Group(),w=new T.Mesh(GS,flat(b.eye)),k=new T.Mesh(GS,DARK),z=1.02;k.scale.set(q*1.18,q*1.1,.1);w.scale.set(q,q*.86,.13);w.position.z=.06;const pu=new T.Mesh(GS,DARK);pu.scale.set(q*.26,q*.7,.08);pu.position.z=.19;e.add(k,w,pu);e.position.set(x,y,z);e.userData={w,pu,r:q};g.add(e);b.lids.push(e)}
  const m=b.m=new T.Group(),a=new T.Mesh(GS,DARK),c=new T.Mesh(GS,MOUTH);a.scale.set(.46,.2,.1);c.scale.set(.38,.13,.1);c.position.z=.06;m.add(a,c);for(let i=0;i<6;i++){const t=new T.Mesh(GC,flat(0xfff3df));t.scale.set(.42,.24,.3);t.position.set((i-2.5)*.13,i%2?.09:-.09,.13);t.rotation.z=i%2?Math.PI:0;m.add(t)}m.position.set(0,b.my??-.42,1.04);g.add(m);
  if(b.moon)b.moons=[0,1,2].map(()=>{const t=FOE[b.moon]();t.scale.setScalar(.19);g.add(t);return t});g.visible=false;scene.add(g)});
const bossAt=()=>{const T0=72,head=SY(0)-eye.sw*V.s*1.12,r=split?Math.min(W*.13,(H-T0)*.27):clamp((head-T0)/2,46,Math.min(W*.24,H*.17));return[split?SX(0)-W/2-riftX:0,H/2-(T0+r*1.12),r]};   // 上の帯と、顔のあいだに収める
/* 走る：足ぶみした分だけ、前へ進む。追いつく（逃げきる）と、ボスの体力が少し減った所から始まる。遅くても失敗にはしない */
const NEAD=26,ground=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{d:{value:0},a:{value:0},c:{value:new T.Color()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float d,a;uniform vec3 c;void main(){float z=1./(1.04-u.y),x=(u.x-.5)*z;float st=step(.5,fract(z*.55+d)),road=smoothstep(.62,.58,abs(x)),ed=smoothstep(.05,.0,abs(abs(x)-.6)),ln=smoothstep(.035,.0,abs(x))*st;vec3 g=mix(c*.16,c*.3,st)*(1.-road)+vec3(.07,.06,.13)*road*(1.+st*.5);g+=c*ed+vec3(1.)*ln*.9;gl_FragColor=vec4(g,a*(1.-smoothstep(.86,1.,u.y)));}`}));ground.visible=false;ground.renderOrder=-1;scene.add(ground);
let posts=[],pi0=-1,gA=0,gV=0,gD=0,GH=.3;
function startRun(S){const b=S.b=BOSS[S.bi],c=cur().run==='chase';mend(b);Object.assign(S,{k:'boss',ph:'run',brk:0,fn:0,at:G.t,hp:b.hp,fl:0,die:0,on:false,pr:0,s0r:B.feet,cnt:0,m:b.g,cl:0,side:1,pos:null});gV=0;snd.open();cue(c?'ボスが にげる！\nはしって おいかけろ！':'ボスが 来る！\nはしって にげろ！',3)}
function running(S,dt){const e=G.t-S.at,c=cur().run==='chase',n=B.feet-S.s0r;if(n>S.cnt){const k=n-S.cnt;S.cnt=n;G.n.foot=(G.n.foot||0)+k;G.score+=20*k;gV=Math.min(1.6,gV+.42*k);S.pr=clamp(n/NEAD,0,1);snd.step(S.pr);shake=Math.max(shake,.14);for(const q of[-1,1])burst(SX(B.x)-W/2+q*px()*.25,-H/2+H*.06,0,px()*.1,cur().gnd,3,px()*.7)}
  if(!c&&S.pr<(e-2)/RUN*.6)hurtA=Math.max(hurtA,.16+.1*Math.sin(G.t*9));
  if(S.pr>=1||e>RUN){const ok=S.pr>=1;if(ok){S.hp-=S.b.hp*.2;verdict(true,c?'おいついた！':'にげきった！');snd.full()}else cue(c?'ボスが ふりむいた！':'ボスに つかまった！',1.6);S.ph='in';S.at=G.t;$('gauge').hidden=false}}
function scenery(dt){const go=(G.mode==='play'||!!pz)&&!!G.seg,on=go&&G.seg.ph==='run',f=1-Math.exp(-dt*4);gA=mix(gA,on?1:go?.62:0,f);GH=mix(GH,on?.4:.3,f);gV*=Math.exp(-dt*1.6);const v=on?.12+gV:go?G.mv*(G.seg.k==='boss'?.6:.75):0;
  if(go&&pi0!==G.seg.bi){pi0=G.seg.bi;posts.forEach(o=>scene.remove(o.m));posts=[...Array(10)].map((_,i)=>{const m=cur().side();scene.add(m);return{m,q:i/10,s:i%2?1:-1}});ground.material.uniforms.c.value.set(cur().gnd)}gD+=v*dt*2.2;ground.visible=gA>.02;if(!ground.visible){if(posts.length){posts.forEach(o=>scene.remove(o.m));posts=[];pi0=-1}return}
  ground.scale.set(W*1.1,H*GH,1);ground.position.set(0,-H/2+H*GH/2,0);ground.material.uniforms.d.value=gD;ground.material.uniforms.a.value=gA*.86;
  for(const o of posts){o.q+=v*dt*.55;if(o.q>1.1)o.q-=1.1;const q=clamp(o.q,0,1.1)**2.2,s=(.06+q)*Math.min(W,H)*.16*gA;o.m.scale.setScalar(Math.max(.01,s));o.m.position.set(o.s*mix(W*.06,W*.62,q),-H/2+H*GH*(1-q*.95)+s*.8,20)}
  if(on&&gV>.35)for(let i=0;i<3;i++){const k=si=(si+1)%SN,a=rnd(0,6.28),q=Math.max(W,H)*.34;sk[k].a=0;sk[k].l=.3;sp.set([Math.cos(a)*q,Math.sin(a)*q,30],k*3);sk[k].v=[Math.cos(a)*q*4*gV,Math.sin(a)*q*4*gV,0];const c=new T.Color(cur().ring);sk[k].c=[c.r,c.g,c.b]}}
function bossHit(S,p,x,y){if(S.hp<=0||!S.on)return;S.hp=Math.max(0,S.hp-p);S.fl=.22;const[bx,by,br]=S.pos||bossAt();for(let i=0;i<14&&x!=null;i++){const k=si=(si+1)%SN,u=i/14;sk[k].a=0;sk[k].l=.3;sp.set([mix(x,bx,u),mix(y,by,u),30],k*3);sk[k].v=[rnd(-40,40),rnd(-40,40),0];sk[k].c=[1.3,1.1,.6]}burst(bx,by,40,br*.25,cur().col,5,br*1.6)}
const BMAX=80,FARS=9,NEAR=6;   // これより長引いたら、ボスは逃げる。離れている時間と、近づいている時間（秒）
function punch(S,U){ // 近くのボスを、手かひざでなぐる
  if(!S.on||S.hp<=0&&S.ph!=='fin')return;const[x,y,q]=S.pos,R=q/U+.24;B.hand.forEach((h,i)=>{if(!h||h.v<1.3||G.t-(S.pt?.[i]??-9)<.24)return;const bx=(x+W/2-SX(0))/U,by=(H/2-y-SY(0))/-U;if(Math.hypot(h.x-bx,h.y-by)<R){(S.pt=S.pt||[])[i]=G.t;blow(S,h.v,SX(h.x)-W/2,H/2-SY(h.y))}});
  if(/near|fin/.test(S.ph)&&G.legs&&G.ku!==B.lifts&&G.t-G.kt<.3&&G.t-(S.kp??-9)>.6){S.kp=G.t;G.ku=B.lifts;G.n.knee=(G.n.knee||0)+1;blow(S,3,SX(B.knee?.[0]||0)-W/2,H/2-SY(B.knee?.[1]??-.7))}}
/* 体力が3分の1減るたびに、体のどこかがくだけて、ひるむ。0になったら、ふらふらになって目の前に来る。連打で、とどめ */
const FINN=10,FINT=7;
function crackUp(S){const n=Math.floor((1-S.hp/S.b.hp)*3+1e-6);if(n<=(S.brk||0)||S.hp<=0)return;S.brk=n;const[x,y,q]=S.pos;stop=.16;S.fl=.8;shake=1.1;snd.crash();burst(x,y,45,q*.7,cur().col,46,q*4);ring(x,y,45,q*3,0xffffff,.5);pop(n>1?'もう すこし！':'くだけた！',x+W/2,clamp(H/2-y-q,90,H*.6),'#ffe27a',44);
  const c=S.b.g.children.filter(m=>m.isMesh&&m!==S.b.g.children[0]&&m.visible&&!S.b.wings?.includes(m)&&m.material!==DARK);c.slice(0,Math.ceil(c.length/(4-n))).forEach(m=>m.visible=false);if(n>1&&S.b.wings)S.b.wings[0].visible=false}
function mend(b){b.g.traverse(m=>m.visible=true)}
function finisher(S,dt,U){const e=G.t-S.at,[x,y,q]=S.pos;if(S.fn>=FINN||e>FINT){S.on=false;S.ph='die';S.at=G.t;S.fl=.5;slow=1.1;whit=1;shake=1.5;snd.crash();snd.boom();ring(x,y,45,q*4,0xffffff,.7);pop('とどめ！！',W/2,H*.3,'#fff',64)}}
function blow(S,v,x,y){if(S.ph==='fin'){S.fn++;const q=S.pos[2];S.fl=.2;stop=.03;shake=.5+S.fn*.07;snd.hit(.5+S.fn*.05,S.fn);tone(180+S.fn*45,90+S.fn*30,.16,.5,'square',0,1600);burst(x,y,45,q*.3,cur().col,12,q*3);ring(x,y,45,px()*(.8+S.fn*.12),0xffffff,.3);pop(S.fn+' れんだ！',x+W/2,H/2-y-24,'#fff',34+S.fn*3);G.score+=100*S.fn;G.n.blow=(G.n.blow||0)+1;return}
  const k=clamp((v-1)/3.5,0,1);bossHit(S,5);add(60);G.n.blow=(G.n.blow||0)+1;snd.hit(.4+k*.6,G.combo-1);ring(x,y,45,px()*.9,0xffffff,.3);shake=Math.max(shake,.35+k*.4);pop(k>.6?'ドカン！':'ポカッ',x+W/2,H/2-y-24,'#fff',32+k*14)}
function boss(S,dt,U){const b=S.b,g=b.g,e=G.t-S.at,far=bossAt(),z=-900,k=(F-z)/F;S.fl=Math.max(0,S.fl-dt);RU.hot.value=1;S.on=/atk|near|fin/.test(S.ph);if(S.ph==='run'){running(S,dt);if(S.ph!=='run')return}
  S.cl=mix(S.cl,/near|fin/.test(S.ph)?1:S.ph==='die'?S.cl:0,1-Math.exp(-dt*5));const nr=U*(S.ph==='fin'||S.ph==='die'?.5+.012*(S.fn||0):.48),nx=SX(S.side*clamp(room()-.36,.6,.84))-W/2,ny=Math.min(H/2-SY(.6),H/2-nr*1.05-26),x=mix(far[0],nx,S.cl),y=mix(far[1],ny,S.cl),r=mix(far[2],nr,S.cl);
  let s=r,ox=Math.sin(G.t*1.7)*r*.07,oy=Math.sin(G.t*2.3)*r*.06;if(S.ph==='run'){const c=cur().run==='chase';s*=(c?mix(.4,.95,S.pr):mix(1.05,.45,S.pr))*clamp(e/.8,.02,1);oy+=Math.abs(Math.sin(G.t*9))*r*.12}if(S.ph==='in')s*=mix(.7,1,clamp(e/1.2,0,1));if(S.ph==='die')s*=1+e*.12;if(S.ph==='fin')ox+=Math.sin(G.t*5)*r*.16;const j=S.fl>0||S.ph==='die'?r*.09:0;S.pos=[x+ox,y+oy,s];
  g.visible=S.ph!=='gone';g.position.set((x+ox+rnd(-j,j))*k,(y+oy+rnd(-j,j))*k,z);g.scale.setScalar(Math.max(.01,s*k*.84*(1+S.fl*.5)));g.rotation.set(Math.sin(G.t*1.3)*.07,Math.sin(G.t*.9)*.2,Math.sin(G.t*1.1)*.05+(S.ph==='fin'?Math.sin(G.t*5)*.35:0));if(S.ph==='fin')for(const l of b.lids)l.userData.pu.rotation.z=G.t*9;
  const blink=S.fl>0||S.ph==='die'?.18:(G.t%3.1<.12?.1:1);for(const l of b.lids){l.scale.y=mix(l.scale.y,blink,.4);l.userData.pu.position.x=Math.sin(G.t*1.4)*l.userData.r*.35}b.m.scale.y=mix(b.m.scale.y,S.fl>0||S.ph==='run'?2.2:G.objs.some(o=>G.t-o.born<.4)?2:1,.25);
  if(b.moons)b.moons.forEach((m,i)=>{const a=G.t*1.5+i*Math.PI/1.5;m.position.set(Math.cos(a)*1.6,Math.sin(a)*.4,Math.sin(a)*1.1)});if(b.wings){const a=Math.sin(G.t*6)*.55;b.wings[0].rotation.y=-a;b.wings[1].rotation.y=a}
  $('gauge').firstChild.style.width=S.hp/b.hp*100+'%';punch(S,U);
  if(S.ph==='in'){if(!S.say){S.say=1;snd.call('beam')}if(e>1.4&&e-dt<=1.4)cue(b.n,1.4);if(e>2.6){S.say=0;S.ph='atk';S.at=S.bt=G.t;S.nx=G.t+FARS;S.q=G.t+LD('beam',wide(S,G.t))+.2}}
  else if(S.on){if(S.ph!=='fin')crackUp(S);if(S.ph==='fin')finisher(S,dt,U);
    else if(S.hp<=0){G.objs.forEach(o=>{if(!o.done){if(o.m)burst(o.m.position.x,o.m.position.y,o.m.position.z,U*.2,COL(o),8,U);kill(o)}});G.objs=[];S.L=[];S.ph='fin';S.at=G.t;S.fn=0;S.pt=null;snd.open();slow=.5;cue('ふらふらだ！\nれんだで とどめ！',1.8)}
    else if(S.ph==='near'){if(e>NEAR){S.ph='atk';S.at=G.t;S.nx=G.t+FARS;S.side=-S.side;S.q=G.t+LD('beam',wide(S,G.t))+.2}}
    else if(G.t-S.bt>BMAX){if(!S.L.length&&!G.objs.length){S.ph='gone';S.at=G.t;hurt('beam');cue('にげられた！',1.8)}}
    else if(G.t>=S.nx){if(!S.L.length&&!G.objs.some(o=>!o.done)){S.ph='near';S.at=G.t;snd.call('beam');cue('なぐれ！',1)}}
    else while(S.q<Math.min(G.t+4,S.nx))deal(S)}
  else if(S.ph==='die'){if(!S.die){S.die=1;S.bn=0}if(e>S.bn*.22&&e<1.2){S.bn++;burst(x+rnd(-r,r)*.7,y+rnd(-r,r)*.7,60,r*.25,cur().col,16,r*2.4);noise(.3,.6,2400,200)}
    if(e>1.3){S.die=0;burst(x,y,40,r*1.1,0xff5a20,120,r*6);burst(x,y,40,r*.7,b.eye,60,r*5);ring(x,y,40,r*6,0xffffff,.9);shake=1.5;snd.boom();G.n.boss=(G.n.boss||0)+1;G.score+=3000;G.hp=Math.min(100,G.hp+15);G.combo++;verdict(true,b.n+'\nたおした！');S.ph='gone';S.at=G.t}}
  else if(S.ph==='gone'&&e>2.2)bossEnd(S)}
function bossEnd(S){S.b.g.visible=false;$('gauge').hidden=true;RU.hot.value=0;if(++S.bi>=BOSS.length)return finish(true);rest(S)}
/* お手本：遊ぶ前に、棒人間がひととおりやって見せる。両手を振りつづけるか、ボタンで、とばせる */
const LES=()=>[['h','<b class="w">わっか</b>が 出たら たたく'],...(G.legs?[['l','ひざで けっても いい']]:[]),['dodge','<b class="d">赤い</b>のは こわせない<br>赤くない ほうへ よける'],['beam','上が 赤いときは '+(G.seat?'かがむ':'しゃがむ')],...(G.seat?[]:[['jump','下が 赤くなったら<br>1回 ジャンプ']]),['run',(G.seat?'うでを ふると':'その場で 足ぶみで')+' すすむ<br>とまると とまる'],['pun','ボスが 近づいたら なぐれ！']],LT=3.2;
let lesT=0,lesI=-1,wav=0;
function lesson(){G.mode='lesson';lesT=0;lesI=-1;wav=0;man($('lw'),'wave');$('les').hidden=false}
function lesLook(dt){lesT+=dt;const L=LES(),i=lesT/LT|0;const fast=B.hand.filter(h=>h&&h.v>1.7).length;wav=clamp(wav+(fast?dt*(fast>1?1:.6):-dt*.5),0,1.2);$('lp').style.width=wav/1.2*100+'%';if(i>=L.length||wav>=1.2)return lesEnd();if(i!==lesI){lesI=i;man($('lm'),L[i][0]);$('lt').innerHTML=L[i][1];$('ln').textContent=(i+1)+' / '+L.length;tone(520,780,.14,.25)}}
function lesEnd(){if(G.mode!=='lesson')return;$('les').hidden=true;snd.full();begin(G.from||0)}
/* 休み：時間は決めない。ボタンか、両手を上げて1秒で、つぎへ。戻ってきた場所で立つ所を合わせ直してから始める（ひざの確かめは1回目のまま） */
let upFor=0,restAt=0;
/* 今日やった（12/31）：ステージを1つ終えるか、2分動いたらその場で付く。日付だけを inseki-yatta に残す。
   押しても消えない（1/2 付いたあとにもう一度押して消えるのを、やめた）。まちがいは「これまで」を開いて、その日を2回押すと消える。抜けた日は1回押すと足せる */
const ymd=(k=0)=>{const t=new Date();t.setDate(t.getDate()+k);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
let ytOpen=false,ytAsk='';const ytGet=()=>{try{const l=JSON.parse(localStorage.getItem('inseki-yatta')||'[]');return Array.isArray(l)?l:[]}catch(e){return[]}},ytPut=l=>{try{localStorage.setItem('inseki-yatta',JSON.stringify([...new Set(l)].sort().slice(-800)))}catch(e){}};
function yatta(set){try{let l=ytGet();const n=ymd();if(set&&!l.includes(n)){l=[...l,n];ytPut(l);l=ytGet();navigator.storage?.persist?.().catch(()=>{})}
  const on=l.includes(n),w=(new Date().getDay()+6)%7,e=$('yt'),wk=[...'月火水木金土日'],nm=d=>{const[,m,q]=d.split('-');return+m+'/'+ +q};
  e.innerHTML=`<button id="yn" aria-pressed="${on}" class="${on?'on':''}">${on?'今日 やった！':'今日 やった？'}</button><button id="yo" aria-expanded="${ytOpen}">${l.length?'これまで '+l.length+'日':'前の日を足す'}</button>`+(ytOpen?
   `<p>抜けている日は、押すと足せる。</p><div id="yc">${wk.map(c=>`<b>${c}</b>`).join('')}${[...Array(35)].map((_,k)=>{const o=k-28-w,d=ymd(o),f=l.includes(d);return`<button data-d="${d}" class="${f?'f':''}${o?'':' now'}" ${o>0?'disabled':''} aria-pressed="${f}" aria-label="${nm(d)}">${ytAsk===d?'消す？':nm(d)}</button>`}).join('')}</div>`:
   `<div role="img" aria-label="今週やった日">${wk.map((c,k)=>`<i class="${l.includes(ymd(k-w))?'f':''}${k===w?' t':''}">${c}</i>`).join('')}</div>`);
  $('yn').onclick=()=>yatta('tap');$('yo').onclick=()=>{ytOpen=!ytOpen;ytAsk='';yatta()};
  for(const b of e.querySelectorAll('[data-d]'))b.onclick=()=>{const d=b.dataset.d,c=ytGet();if(!c.includes(d)){ytAsk='';ytPut([...c,d])}else if(ytAsk===d){ytAsk='';ytPut(c.filter(x=>x!==d))}else ytAsk=d;yatta()}}catch(e){console.error(e)}}
function rest(S){yatta(true);const c=rk();if(S.bi>store.get(c))store.set(c,S.bi);act(null);cue('');G.mode='rest';upFor=0;restAt=performance.now();G.hp=Math.min(100,G.hp+30);$('hud').hidden=true;$('rt').textContent='ステージ'+S.bi+' クリア！';$('rb').textContent='ステージ'+(S.bi+1)+'へ すすむ';man($('rm'),'up');$('rest').hidden=false;$('stop').hidden=true;snd.win()}
function restLook(now,dt){const h=B.hand,ok=now-restAt>3000&&now-eye.seen<700&&h[0]&&h[1]&&h[0].y>.4&&h[1].y>.4;upFor=ok?upFor+dt:0;$('ru').style.width=clamp(upFor,0,1)*100+'%';if(upFor>=1)leave()}
let again=false;function leave(rep){if(G.mode!=='rest')return;again=rep===true;audio();snd.full();$('rest').hidden=true;$('stop').hidden=false;resume='rest';stall=tried=0;Object.assign(eye,{hold:0,raw:null,ok:false,n:0});setT=kt=0;G.mode='setup';bone.hidden=false;const t=stream?.getVideoTracks()[0];if(t&&t.readyState!=='live')reopen();else cam.play().catch(()=>{});try{navigator.wakeLock?.request('screen').catch(()=>{})}catch(e){}}
/* とめる：その場で時間を止める。つづけるときは、立つ所を合わせ直し、3つ数えてから動き出す。
   pz は止めた瞬間の控え。r は再開のしかた（休みのあとなら 'rest'、向きを変えた直後なら true、ふつうは 'pose'）。止めている間の足ぶみや、ひざ上げは、数に入れない */
let pz=null,cT=0;
const live=()=>!!G.seg&&(/play|count/.test(G.mode)||G.mode==='setup'&&!!resume);
function awake(){const t=stream?.getVideoTracks()[0];stall=tried=0;if(!opening){if(!t||t.readyState!=='live')reopen();else cam.play().catch(()=>{})}try{navigator.wakeLock?.request('screen').catch(()=>{})}catch(e){}}
function hold(msg){if(!live())return;if(!pz)pz={r:G.mode==='setup'?resume:'pose',feet:B.feet,lifts:B.lifts};resume=false;kt=0;mending=false;guide('');bone.hidden=true;$('cnt').hidden=true;G.mode='pose';upFor=0;$('pu').style.width=0;restAt=performance.now();$('pm').textContent=msg||'好きなだけ休んでいいよ。';$('hud').hidden=$('stop').hidden=$('hold').hidden=true;man($('pi'),'up');$('pose').hidden=false}
/* 休みと、とめている間は、体の読み取りを1秒に6回までにする（iPhone の熱をおさえる。両手を上げたのが分かればいい） */
let idleT=0;const lookIdle=now=>{if(now-idleT<160)return false;const ok=look(now);if(ok)idleT=now;return ok};
function poseLook(now,dt){if(G.fake)return;if(lookIdle(now)&&eye.raw)body(eye.raw,now);const h=B.hand,ok=now-restAt>3000&&now-eye.seen<700&&h[0]&&h[1]&&h[0].y>.4&&h[1].y>.4;upFor=ok?upFor+dt:0;$('pu').style.width=clamp(upFor,0,1)*100+'%';if(upFor>=1)unhold()}
function unhold(){if(G.mode!=='pose')return;audio();tone(520,780,.14,.25);$('pose').hidden=true;$('stop').hidden=false;$('hud').hidden=false;resume=pz.r;Object.assign(eye,{hold:0,raw:null,ok:false,n:0});setT=kt=0;G.mode='setup';bone.hidden=false;awake()}
function count3(){G.mode='count';cT=3;eye.seen=performance.now();G.lost=false;place();$('cnt').textContent='';$('cnt').hidden=false}
function counting(now,dt){if(G.fake)G.fake(now);else if(look(now)&&eye.raw)body(eye.raw,now);if(!G.fake&&now-eye.seen>1200){cT=3;$('cnt').textContent='';guide('顔と両肩を画面に入れて');return}
  guide('');const n=String(Math.ceil(cT));if($('cnt').textContent!==n){$('cnt').textContent=n;snd.tick()}cT-=dt;if(cT>0)return;
  $('cnt').hidden=true;B.feet=pz.feet;B.lifts=pz.lifts;B.air=-9;pz=null;eye.seen=now;G.lost=false;G.mode='play';snd.full()}
/* はじめの様子を覚えておいて、「くり返す」ではそこへ戻す */
const mark=S=>S.s0={t:G.t,score:G.score,hp:G.hp,n:{...G.n}};
function nextStage(){const S=G.seg;Object.assign(G,{ft:[],hi:-9,mv:0,idle:0});if(again){again=false;S.bi--;Object.assign(G,S.s0,{hp:100,combo:0,n:{...S.s0.n}});G.ku=G.ls=B.lifts;G.kt=-9;nextB=0}else mark(S);Object.assign(S,{k:'mix',ph:'',wait:false,d:0,t0:G.t,q:G.t+5,L:[]});G.mode='play';G.lost=false;eye.seen=performance.now();$('rest').hidden=true;$('hud').hidden=false;place();theme(S.bi);cue('ステージ'+(S.bi+1)+'\n'+ST[S.bi].n,2.4)}
function clear(){act(null);G.objs.forEach(kill);G.objs=[];BOSS.forEach(b=>b.g.visible=false);posts.forEach(o=>scene.remove(o.m));posts=[];pi0=-1;gA=gV=0;G.seg=null;RU.hot.value=0;$('gauge').hidden=true;$('gauge').firstChild.style.width=0;$('cue').classList.remove('on','sm');cueT=0;stop=slow=whit=0;$('whit').style.opacity=0}
function begin(from=0){Object.assign(G,{mode:'play',t:0,score:0,combo:0,max:0,hp:100,objs:[],lost:false,n:{}});G.teach={h:2,l:2};Object.assign(G,{sl:0,hl:0,ft:[],hi:-9,mv:0,idle:0});G.seg={k:'mix',d:0,t0:0,q:5,L:[],s:1,f:1,p:0,br:0,bi:from,wait:false,ph:''};theme(from);mark(G.seg);B.steps=run.s0=B.feet=0;run.at=0;B.air=-9;B.lifts=G.ls=G.ku=0;G.kt=-9;nextB=0;stop=0;RU.o.value=0;$('hud').hidden=false;$('bar').firstChild.style.width=0;snd.open();place();cue('ステージ'+(from+1)+'\n'+ST[from].n,2.4)}
const res=L=>$('er').replaceChildren(...L.map(([a,b])=>{const d=document.createElement('div'),e=document.createElement('b');e.textContent=b;d.append(e,a);return d}));
const rk=()=>'inseki-5-'+(G.seat?'s':'t'),bestTxt=()=>{const b=store.get(rk()),p=store.get(rk()+'p');return!b?'まだ記録はない':(b>=ST.length?'5ステージ 守りきった':'ステージ'+b+'まで クリア')+(p?'　最高 '+p.toLocaleString()+'点':'')};
function finish(ok){yatta(ok||G.t>=120);const n=G.n,sc=G.score,k=(...a)=>a.reduce((s,q)=>s+(n[q]||0),0),c=ok?ST.length:G.seg?.bi||0,q=G.mode==='rest',was=store.get(rk()+'p');if(ok)store.set(rk(),c);if(sc>was)store.set(rk()+'p',sc);G.from=ok?0:Math.min(c,ST.length-1);
  clear();$('rest').hidden=true;G.mode='end';closeCam();$('hud').hidden=$('stop').hidden=true;$('ver').className='';$('et').textContent=ok?'うちを 守りきった！':q?'ステージ'+c+'まで クリア':'ステージ'+(c+1)+'で 力つきた';$('es').textContent=sc.toLocaleString()+'点'+(sc>was&&was?'　記録こうしん！':'')+'　うごいた時間 '+mmss(G.t);$('again').textContent=ok?'もう1回':'ステージ'+(G.from+1)+'から';
  res([['手',k('hand')],['ひざ',k('knee')],['なぐった',k('blow')],['走った歩数',k('foot')]]);$('end').hidden=false;ok?snd.win():snd.boom();voice(ok?'守りきった。おつかれさま':'おつかれさま')}

/* ===== 立つ場所を決める ===== */
function guide(t){if(guide.t===t)return;guide.t=t;$('guide').hidden=!t;$('guide').innerText=t||'';const k=!t?'':/ひざを/.test(t)||/太ももが前/.test(t)?'knee':/少し右|少し左/.test(t)?'side':/さがって|遠くに/.test(t)?'back':'';man($('gm'),k,/少し左/.test(t||''));$('gm').hidden=!k}
let stage=0;   // 始めるステージ。クリアした次の番号まで選べる
function pick(i){stage=i;document.querySelectorAll('[data-g]').forEach(b=>{const n=+b.dataset.g,ok=n<=store.get(rk());b.disabled=!ok;b.setAttribute('aria-pressed',String(n===i))});txt('sn','ステージ'+(i+1)+'　'+ST[i].n);if(G.mode==='title')theme(i)}
document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>pick(+b.dataset.g));
let setT=0,resume=false,pref=store.get('inseki-seat')===1,kt=0;   // kt：腿上げの確かめを始めた時刻
function seat(v){pref=G.seat=v;store.set('inseki-seat',v?1:0);document.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.s==='1')===v)));document.querySelectorAll('#how .l').forEach(e=>e.hidden=v);txt('w1',v?'かがむ':'しゃがむ');txt('how2',v?'スマホを立てて、正面に座る。両手を広げても、当たらない所で。':'スマホを立てて、2歩さがる。頭から太ももまで映ればいい。');txt('rec',bestTxt());pick(stage<=store.get(rk())?stage:0);document.querySelectorAll('#how i').forEach(e=>man(e,e.dataset.m))}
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
  if(now-eye.hold>900&&eye.acc.length>5){const f=i=>eye.acc.map(a=>a[i]).sort((a,b)=>a-b)[eye.acc.length>>1];eye.sw=f(0);eye.x0=f(1);eye.near=false;eye.sw0=eye.sw;eye.ws=[];eye.off=0;const keep=resume==='rest'||resume==='pose';calm();if(!keep){G.legs=false;TH=.07}const L=eye.sw/SW;kneeReset([[f(2)/L,f(4)/L],[f(3)/L,f(5)/L]]);body(q,now);eye.n=0;eye.t0=now;if(pref||keep)go();else{kt=now;B.lifts=0}}}
function go(){kt=0;guide('');bone.hidden=true;if(resume==='rest'){resume=false;pz=null;return nextStage()}if(resume){resume=false;if(pz)return count3();eye.seen=performance.now();G.lost=false;G.mode='play';place()}else if(G.skip)begin(G.from||0);else lesson()}
/* 腿上げの確かめ：3回上げてもらい、その人の上がり方の3分の1ほどを、数える線にする。読めなければ、足のわざを出さずに始める */
function tryKnee(q,now){if(!q||!eye.ok){guide('顔と両肩を画面に入れて');if(now-kt>20000){kt=0;setT=now;eye.hold=0}return}body(q,now);const n=B.lifts,e=now-kt;
  if(n>=3&&!B.up&&kn.peaks.length>=2){const p=kn.peaks.slice().sort((a,b)=>a-b)[kn.peaks.length>>1];TH=clamp(p*.34,.06,.13);G.legs=true;snd.full();return go()}
  if(n>=3&&e>22000){G.legs=true;return go()}if(e>24000){G.legs=false;return go()}
  if(n!==tryKnee.n){tryKnee.n=n;if(n)snd.step(n/3)}guide(!kn.ok?'腰まで映るように、もう1歩さがって':e>9000&&n<1?'もっと高く。太ももが前に出るくらい':'その場で、ひざを高く上げて\nあと '+Math.max(0,3-n)+'回')}
function closeCam(){stream?.getTracks().forEach(t=>t.stop());stream=null;cam.srcObject=null;cam.hidden=bone.hidden=$('fade').hidden=true;lastV=-1}
function home(){yatta(G.t>=120&&G.mode!=='title');pz=null;upFor=0;$('pose').hidden=$('cnt').hidden=$('hold').hidden=true;resume=false;kt=0;clear();closeCam();guide('');G.mode='title';split=false;RU.o.value=1;$('hud').hidden=$('end').hidden=$('stop').hidden=$('rest').hidden=$('les').hidden=true;$('top').hidden=false;seat(pref);theme(stage);place();try{speechSynthesis.cancel()}catch(e){}}
function fail(t){if(pz&&G.seg)return hold(t);home();$('msg').textContent=t;$('msg').hidden=false}
let busy=false,warm=false;   // warm：重い初回の読み取りを、映像を見せる前に済ませる（見せてからだと、映像が固まって見える）
async function start(keep){if(busy)return;if(keep!==true)G.from=stage;G.skip=keep===true;busy=true;audio();voice(pref?'スマホを立てて、正面に座ってね':'スマホを立てて、2歩さがってね');$('msg').hidden=true;
  try{if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'NotAllowedError'});
    clear();stream=await navigator.mediaDevices.getUserMedia(WANT());cam.style.opacity=0;stall=tried=remade=0;
    G.mode='wait';$('top').hidden=$('end').hidden=true;$('stop').hidden=false;guide('準備しているよ');cam.srcObject=stream;cam.hidden=bone.hidden=$('fade').hidden=false;await cam.play();place();await prepare();if(!stream)return;if(!warm){guide('体を読む準備。少し待ってね');await new Promise(r=>setTimeout(r,60));const k=document.createElement('canvas');k.width=640;k.height=480;k.getContext('2d').fillRect(0,0,640,480);for(let i=0;i<3;i++){tsL=Math.max(tsL+1,Math.ceil(performance.now()));try{lm.detectForVideo(k,tsL)}catch(e){}await new Promise(r=>setTimeout(r,20))}warm=true;if(!stream)return}
    try{await navigator.wakeLock?.request('screen')}catch(e){}Object.assign(eye,{hold:0,raw:null,n:0,t0:0});setT=kt=0;cam.style.opacity=1;G.mode='setup'}
  catch(e){const n=e?.name;fail(n==='NotAllowedError'?'カメラがまだ使えない。いま許可したなら、もう一度ボタンを押して。だめなら、SafariかChromeで開いてね。':n==='NotFoundError'?'カメラが見つからなかった。':'準備に失敗した。電波のいいところで、もう一度押してみて。（'+String(e?.message||n).slice(0,80)+'）')}finally{busy=false}}
document.querySelectorAll('[data-r]').forEach(b=>b.onclick=start);$('again').onclick=()=>start(true);$('back').onclick=home;
/* 指のときは click を待たない。動いたあとの指は少しすべるので、iPhone が「押した」と見なさず click を出さないことがある（1/2 本人「やめるボタンが反応しない」）。
   とめる・やめるは触れた瞬間に、つづける・すすむは離した瞬間に効く（音を出す許しは、離したときに出るため）。あとから来る click は、下に出た別のボタンを押さないように捨てる */
const quit=()=>{if(G.mode==='rest')finish(false)};let eat=0;
for(const[i,f,up]of[['stop',home],['hold',()=>hold()],['pq',home],['rq',quit],['pb',unhold,1],['rb',()=>leave(),1],['ra',()=>leave(true),1],['lk',lesEnd,1]]){const b=$(i);let id=null,x=0,y=0;b.onclick=f;b.style.touchAction='none';
  b.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;if(up){id=e.pointerId;x=e.clientX;y=e.clientY;return}eat=Infinity;f()});
  if(up)b.addEventListener('pointerup',e=>{if(e.pointerId!==id)return;id=null;if(Math.hypot(e.clientX-x,e.clientY-y)>60)return;eat=performance.now()+450;f()})}
for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{if(eat===Infinity)eat=performance.now()+450},true);
addEventListener('click',e=>{if(performance.now()<eat){eat=0;e.preventDefault();e.stopPropagation()}},true);addEventListener('pointerdown',()=>{eat=0},true);
addEventListener('pageshow',()=>yatta());document.addEventListener('visibilitychange',()=>{if(!document.hidden)yatta()});   // 開いたまま日をまたいでも、今日と今週を出し直す

$('mute').onclick=()=>{G.mute=!G.mute;$('mute').textContent=G.mute?'音を出す':'音を消す';if(out)out.gain.value=G.mute?0:.8};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(G.mode==='pose')awake();return}if(live())hold();else if(!/title|end|rest|pose/.test(G.mode))home()});   // ほかの画面へ移ったら、消さずに、とめて待つ
addEventListener('resize',size);let vk='';cam.addEventListener('resize',()=>{place();const k=cam.videoWidth>cam.videoHeight?'w':'h';if(G.mode==='lesson'&&vk&&k!==vk){$('les').hidden=true;Object.assign(eye,{hold:0,raw:null,ok:false,n:0});setT=kt=0;G.mode='setup';bone.hidden=false}if(G.mode==='play'&&vk&&k!==vk){ // 遊んでいる途中で向きを変えた：立つ場所を合わせ直して、続きから
  resume=true;Object.assign(eye,{hold:0,raw:null,ok:false,n:0});setT=kt=0;G.mode='setup';bone.hidden=false}vk=k});

/* ===== 毎コマ ===== */
const deco=[...Array(7)].map((_,i)=>{const m=new T.Mesh(GR[i%3],M.rock);m.visible=false;scene.add(m);return{m,p:i/7,x:rnd(-1,1),y:rnd(-.6,.35)}});
function title(dt){const k=(F+FAR)/F;for(const d of deco){d.p+=dt*.22;if(d.p>1.12){d.p=0;d.x=rnd(-1,1);d.y=rnd(-.55,.3)}d.m.visible=true;d.m.position.set(mix(0,d.x*W*.6,d.p),mix((H/2-riftY)*k,-d.y*H,d.p),mix(-FAR,0,d.p));d.m.scale.setScalar(Math.min(W,H)*.09);d.m.rotation.x+=dt*(1+d.x);d.m.rotation.y+=dt*1.3}}
let last=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=clamp((now-last)/1000,0,.1);last=now;RU.t.value+=dt;
  if(G.mode==='title'||G.mode==='end')title(dt);else deco.forEach(d=>d.m.visible=false);
  if(/setup|play|lesson|count/.test(G.mode))guard(dt,now);$('hold').hidden=!live();
  if(G.mode==='setup'){try{setup(now)}catch(e){console.error(e)}if(!resume&&!pz)RU.o.value=0}
  if(G.mode==='wait')RU.o.value=0;
  if(G.mode==='play'){if(G.fake)G.fake(now);else if(look(now)&&eye.raw)body(eye.raw,now)
    const lost=G.fake?false:now-eye.seen>1200?1:eye.near?2:false;if(lost!==G.lost){if(lost===2){snd.near()}G.lost=lost;guide(lost===1?'顔と両肩を画面に入れて':lost===2?'近いよ！ うしろへさがって':'')}
    RU.o.value=mix(RU.o.value,1,1-Math.exp(-dt*3));if(!lost){step(dt,now);if(G.mode==='play')music()}}
  if(G.mode==='lesson'){if(G.fake)G.fake(now);else if(look(now)&&eye.raw)body(eye.raw,now);lesLook(dt)}
  if(G.mode==='pose')poseLook(now,dt);if(G.mode==='count')counting(now,dt);
  if(G.mode==='rest'&&!G.fake){if(lookIdle(now)&&eye.raw)body(eye.raw,now);restLook(now,dt)}
  if(G.mode==='play'&&now-placeT>1000){placeT=now;if(Math.abs(eye.sw/placeW-1)>.12)place(),placeW=eye.sw}   // 大きさが変わったら、裂け目も置き直す
  if(split&&/play|count/.test(G.mode)){const k=(F+FAR)/F,c=SX(0)-W/2;rift.position.x=(c-riftX)*k;rift2.position.x=(c+riftX)*k}
  zone();menMove(now/1000);scenery(pz?0:dt);drawHands(now);drawKnee();fx(dt);rn.render(scene,camera)}
window.FACE=()=>{const sw=eye.sw*V.s,cx=SX(B.x),t=SY(0)-sw*1.05,b=SY(0)-sw*.15,hw=sw*.36,hit=(x,y,r)=>Math.hypot(Math.max(0,Math.abs(x-cx)-hw),Math.max(0,t-y,y-b))<r,pr=v=>{const k=F/(F-v.z);return[W/2+v.x*k,H/2-v.y*k,k]};   // 試験用：顔に重なっているもの
  const o={rock:false,mark:false,rift:false};for(const e of G.objs)if(e.k==='rock'){const[x,y,k]=pr(e.m.position);if(G.t<e.t&&hit(x,y,e.m.scale.x*k*.9))o.rock=true;if(e.a.visible&&hit(e.a.position.x+W/2,H/2-e.a.position.y,px()*.2))o.mark=true}
  for(const m of[rift,rift2])if(m.visible){const[x,y,k]=pr(m.position);if(Math.abs(x-cx)<hw+m.scale.x*k*.8&&y+m.scale.y*k*.75>t)o.rift=true}return o};
seat(pref);yatta();size();requestAnimationFrame(frame);Object.defineProperty(window,'FOC',{get:()=>F});Object.assign(G,{step,begin,scene,finish,deal,ST,pick,theme,next:nextStage,rest,leave,hold:()=>hold(),setAgain:v=>again=v,setTH:v=>TH=v});
