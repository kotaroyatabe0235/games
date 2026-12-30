/* 選ぶ画面。景色と車は絵だけ。「走る」を押してから、選んだ面を読みこむ */
import {CD,NM,EX,LVN,MDN,SEL as S,put,bestR,pickR,cmp,rkOf,N3,TM,SEN,dexN} from './data.js';
const $=q=>document.querySelector(q),mod=(a,n)=>(a%n+n)%n,pic=(k=S.st)=>`e-men${k+1}.jpg`,seen=new Set(),pre=u=>{if(!seen.has(u)){seen.add(u);new Image().src=u}};let busy=0,mOn=1;try{mOn=localStorage['kaisou.kyoku']==='0'?0:1}catch(e){}
const show=n=>{document.body.dataset.m=n;for(const e of document.querySelectorAll('.pn'))e.classList.toggle('on',e.id==='p_'+n)};
const recT=r=>r.m==='rc'?`${r.r}位　${TM(r.t)}`:`${rkOf(r.s,r.l)}　${N3(r.s)}点`;
function draw(){const d=CD[S.car];$('#bg').style.backgroundImage=`url(${pic()})`;$('#kna').textContent=NM[S.st];$('#kex').textContent=EX[S.st];$('#kmap path').setAttribute('d','M'+SEN[S.st].map(p=>p.join(' ')).join('L')+'Z');$('#kmap circle').setAttribute('cx',SEN[S.st][0][0]);$('#kmap circle').setAttribute('cy',SEN[S.st][0][1]);
 document.querySelectorAll('#kdt i').forEach((e,i)=>e.className=i===S.st?'on':'');$('#sh').src=`e-car-${d.id}.webp`;document.body.classList.toggle('nt',S.st===1);$('#cn').textContent=d.name;$('#ce').textContent=d.ex;
 $('#cb').innerHTML=['最高速','加速','曲がり','重さ'].map((n,i)=>`<div><span>${n}</span><u>${[1,2,3,4,5].map(j=>`<i class="${j<=d.w[i]?'f':''}"></i>`).join('')}</u></div>`).join('');
 const b=bestR(S.st,S.lv,S.md);$('#rcl').textContent=(S.md==='ko'?'いちばん壊して、破壊王を取る。':'1位でゴールして、優勝を取る。')+(b?'　最高 '+recT(b):'');
 for(const[q,a]of[['#lv',S.lv],['#md',S.md]])document.querySelectorAll(q+' button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.v===String(a)));$('#mo').textContent=mOn?'曲 あり':'曲 なし';
 put('st',S.st+1);put('car',S.car);put('lv',S.lv);put('md',S.md);for(const n of[1,-1]){pre(pic(mod(S.st+n,3)));pre(`e-car-${CD[mod(S.car+n,CD.length)].id}.webp`)}}
const men=n=>{S.st=mod(S.st+n,3);draw()},car=n=>{S.car=mod(S.car+n,CD.length);draw()};
/* 関門：かけ算 */
let kA=0,kI='',ok=0;try{ok=sessionStorage['kaisou.ok']==='1'}catch(e){}
const kake=()=>{const r=()=>3+Math.floor(Math.random()*7),a=r(),b=r();kA=a*b;kI='';$('#kq').textContent=`${a} × ${b} ＝ ？`;show('kake')};
$('#kp').innerHTML=[1,2,3,4,5,6,7,8,9,'消す',0,'決定'].map(k=>`<button data-k="${k}">${k}</button>`).join('');
const kP=k=>{const q=$('#kq').textContent.split('＝')[0];if(k==='消す')kI=kI.slice(0,-1);else if(k==='決定'){if(+kI===kA&&kI){ok=1;try{sessionStorage['kaisou.ok']='1'}catch(e){}return go()}if(kI)return kake()}else if(kI.length<2)kI+=k;$('#kq').textContent=q+'＝ '+(kI||'？')};
async function go(quiet){if(busy)return;if(!ok&&!quiet)return kake();busy=1;show('load');const l=$('#load');l.style.backgroundImage=`url(${pic()})`;$('#ln').textContent=NM[S.st];$('#lb').style.width='6%';let w=6;const t=setInterval(()=>{w+=(92-w)*.07;$('#lb').style.width=w+'%'},120);
 if(!quiet){window.GO_=1;try{const A=window.AudioContext||window.webkitAudioContext;window.AC_=new A();window.AC_.resume?.()}catch(e){}}
 removeEventListener('keydown',key);try{await import('./game.js');clearInterval(t)}catch(e){clearInterval(t);console.error(e);$('#lt').textContent='読み込めなかった。通信を確かめて、画面を押してね';l.onclick=()=>location.reload()}}
/* 記録 */
let rv=0;const recs=()=>{const L=pickR(rv,S.lv,S.md),b=bestR(rv,S.lv,S.md);$('#rt_').innerHTML=NM.map((n,i)=>`<button data-i="${i}" aria-pressed="${i===rv}">${n}</button>`).join('');$('#rt_').querySelectorAll('button').forEach(e=>e.onclick=()=>{rv=+e.dataset.i;recs()});$('#dx').textContent=`${MDN[S.md]}　${LVN[S.lv]}　／　見つけた壊し方の組み合わせ ${dexN()}種類`;
 $('#rl').innerHTML=L.length?L.map(r=>{const d=new Date(r.d);return`<li${r===b?' class="mx"':''}><i>${r.m==='rc'?r.r+'位':rkOf(r.s,r.l)}</i><b>${r.m==='rc'?TM(r.t):N3(r.s)}</b><span>${r.k}台</span><time>${d.getMonth()+1}月${d.getDate()}日</time></li>`}).join(''):'<li class="no">まだ記録が無い。走り切ると、ここに残る。</li>';show('rec')};
const key=e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const m=document.body.dataset.m;if(m==='kake'){if(/^[0-9]$/.test(e.key))kP(e.key);else if(e.key==='Backspace')kP('消す');else if(e.key==='Enter'){e.preventDefault();kP('決定')}return}if(m!=='menu'||e.repeat)return;const k={ArrowLeft:()=>men(-1),ArrowRight:()=>men(1),ArrowUp:()=>car(-1),ArrowDown:()=>car(1),Enter:()=>e.target.closest?.('button,a')||go()}[e.key];if(k){if(e.key!=='Enter')e.preventDefault();k()}};addEventListener('keydown',key);
const on=(q,f)=>$(q).onclick=f;on('#kl',()=>men(-1));on('#kr',()=>men(1));on('#pv',()=>car(-1));on('#nxc',()=>car(1));on('#go',()=>go());on('#rcb',()=>{rv=S.st;recs()});on('#rcx',()=>{draw();show('menu')});on('#kx',()=>show('menu'));on('#mo',()=>{mOn=mOn?0:1;put('kyoku',mOn);draw()});
$('#kp').addEventListener('click',e=>{const k=e.target.dataset?.k;if(k!==undefined)kP(k)});for(const[q,k]of[['#lv','lv'],['#md','md']])document.querySelectorAll(q+' button').forEach(b=>b.onclick=()=>{S[k]=k==='lv'?+b.dataset.v:b.dataset.v;draw()});
let tx=null;$('#p_menu').addEventListener('pointerdown',e=>{tx=e.target.closest('#cx,a,button')?null:e.clientX});$('#p_menu').addEventListener('pointerup',e=>{if(tx===null)return;const d=e.clientX-tx;tx=null;if(Math.abs(d)>45)men(d<0?1:-1)});
for(const e of['gesturestart','contextmenu','dblclick'])addEventListener(e,q=>q.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest?.('.sl'))e.preventDefault()},{passive:false});
draw();show('menu');window.E={S,draw,recs,go,get kA(){return kA}};if(new URLSearchParams(location.search).has('now'))go(1);/* now は試験用：走らずに読みこむだけ */
