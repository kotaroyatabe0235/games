/* 記録の引っ越し：全部のゲームの記録を1つの呪文にして、ほかの端末と合わせる。
   知っている鍵だけを読み書きする。脳トレの家とのつなぎ（noutore-k）、休憩の残り、版の控えには触らない。
   合わせても、今ある記録は消さない。「やってない」と「やった」がぶつかったら、いつも「やった」を残す（2027/1/1 本人）。ゲームの記録の形を変えたら、下の RULES も直す */
(()=>{
const APPS=[['matenro','摩天楼','タスク名も入る'],['kaitai','解体屋','タスク名も入る'],['yuenchi','丘の上遊園地'],['densha','各駅停車'],['kaisou','壊走'],['robo','鉄と重油'],['akari','五つの灯'],['shuto','湾岸スプリント'],['hoshi','星が落ちる前に'],['inseki','うちに隕石'],['noutore','脳トレ'],['saa','SAA対策'],['hamigaki','ばいきん ばいばい']];
const num=Number.isFinite,obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},arr=x=>Array.isArray(x)?x:[],J=s=>{try{return JSON.parse(s)}catch(e){return null}},big=(a,b)=>num(a)?num(b)?Math.max(a,b):a:b;
/* ことばの記録に、画面を書きかえる字を持ちこませない（解体屋と摩天楼は自分で防いでいるので、そのまま） */
const wash=x=>typeof x==='string'?x.replace(/[<>&"'`]/g,''):Array.isArray(x)?x.map(wash):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).filter(([k])=>k!=='__proto__').map(([k,v])=>[wash(k),wash(v)])):x;
/* 並び順のちがいは、ちがいに数えない */
const canon=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort((a,b)=>a[0]<b[0]?-1:1)):v);
const both=(a,b,f)=>{a=obj(a);b=obj(b);const r={...a};for(const k in b)if(k!=='__proto__')r[k]=k in a?f(a[k],b[k]):b[k];return r};
const uni=(a,b,id=canon)=>{const s=new Set(),r=[];for(const x of[...arr(a),...arr(b)]){if(x===null||x===undefined)continue;const k=id(x);if(!s.has(k)){s.add(k);r.push(x)}}return r};
/* 新しい順に n 件。いちばん良かった1件は、古くても残す */
const cut=(l,n,when,good)=>{l=l.map((x,i)=>[x,when(x),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(a=>a[0]);if(l.length<=n||!good)return l.slice(0,n);const b=l.reduce((m,x)=>good(x,m)?x:m,l[0]),r=l.slice(0,n);if(!r.includes(b))r[n-1]=b;return r};
const days=(a,b)=>uni(a,b).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)).sort().slice(-800);
const keepA=(a,b)=>a??b;   // 設定や選んだもの：この端末のものを残し、無いときだけもらう
/* ロボの日付は「月/日　時:分」で年が無い。今日より先の日付は去年とみなす */
const roboT=q=>{const m=/^(\d+)\/(\d+)\D+(\d+):(\d+)/.exec(q?.d||'');if(!m)return 0;const n=new Date(),t=y=>new Date(y,m[1]-1,+m[2],+m[3],+m[4]).getTime(),y=n.getFullYear();return t(y)>n.getTime()+864e5?t(y-1):t(y)};

const kaisouRec=(a,b)=>{const g={};for(const r of uni(a,b))if(num(r.s)&&num(r.d))(g[[r.g,r.l,r.m]]??=[]).push(r);return Object.values(g).flatMap(l=>cut(l,20,r=>r.d,(x,m)=>x.m==='rc'?x.r<m.r||x.r===m.r&&x.t<m.t:x.s>m.s)).sort((x,y)=>y.d-x.d)};
const tour=(a,b)=>{a=obj(a);b=obj(b);const x=arr(a.b),y=arr(b.b),ok=r=>r&&num(r.t)&&num(r.l);return{n:big(a.n,b.n)||0,b:Array.from({length:Math.max(x.length,y.length)},(_,i)=>{const p=x[i],q=y[i];return!ok(p)?ok(q)?q:null:ok(q)&&(q.l>p.l||q.l===p.l&&q.t<p.t)?q:p})}};
const hoshi1=(a,b)=>{const op=s=>{s=obj(s);return s.open===4&&!s.v?5:s.open|0||1};return{...obj(b),...obj(a),open:Math.max(op(a),op(b)),v:Math.max(obj(a).v|0,obj(b).v|0)}};
const hoshiRec=(a,b)=>Array.from({length:Math.max(arr(a).length,arr(b).length)},(_,i)=>cut(uni(arr(a)[i],arr(b)[i]).filter(r=>num(r.s)&&num(r.d)),20,r=>r.d,(x,m)=>x.s>m.s));
const robo=(a,b)=>{a=obj(a);b=obj(b);const l=(x,y)=>cut(uni(x,y).filter(r=>num(r.s)),20,roboT,(p,q)=>p.s>q.s);return{...b,...a,m:Object.fromEntries([...new Set([...Object.keys(obj(a.m)),...Object.keys(obj(b.m))])].map(k=>[k,l(obj(a.m)[k],obj(b.m)[k])])),b:both(a.b,b.b,big),ar:l(a.ar,b.ar),ab:big(a.ab,b.ab)||0,op:big(a.op,b.op)||0}};
/* 脳トレ：ゲームの中の合わせ方と同じ。新しいほうを土台に、日ごとの済んだ分は両方から */
const nou=(a,b)=>{if(!a||!b)return a||b;const[n,o]=(a.up||0)>=(b.up||0)?[a,b]:[b,a],r={...n,days:both(n.days,o.days,(x,y)=>both(x,y,(p,q)=>p||q)),mem:both(n.mem,o.mem,(x,y)=>(y?.l||'')>(x?.l||'')?y:x)};r.ri=big(a.ri,b.ri)||0;return r};
const anime=(a,b)=>both(a,b,(x,y)=>x&&typeof x==='object'?{...obj(y),...x,...(x.read||y?.read?{read:true}:{}),...both({seen:x.seen,ok:x.ok},{seen:y?.seen,ok:y?.ok},big)}:x);
const kumi=(a,b)=>{a=obj(a);b=obj(b);return{...b,...a,star:both(a.star,b.star,big),st:both(a.st,b.st,x=>x),win:both(a.win,b.win,x=>x)}};
const mon=(a,b)=>{a=obj(a);b=obj(b);const h=both(a.h,b.h,(x,y)=>uni(x,y,r=>r[0]).sort((p,q)=>p[0]-q[0]));let t=a.t||b.t||null;if(t&&!a.t&&Object.keys(obj(t.a)).every(i=>arr(obj(a.h)[i]).length))t=null;return{...b,...a,h,t,s:both(a.s,b.s,(x,y)=>uni(x,y)),b:big(a.b,b.b)||0}};
const tan=(a,b)=>{a=obj(a);b=obj(b);const x=arr(a.n),y=arr(b.n);return{...b,...a,c:both(a.c,b.c,(o,v)=>v[2]>o[2]||v[2]===o[2]&&(v[0]<o[0]||v[0]===o[0]&&(v[3]||0)>(o[3]||0))?v:o),n:x.length!==3||y[0]>x[0]?y.length===3?y:[0,0,0]:y[0]===x[0]?x.map((k,i)=>big(k,y[i])):x}};
/* 解体屋：タスクは作った時刻で見分ける。片方で壊し終えたものは、もう片方からも片づける。消しただけのものは分からないので戻ることがある */
const kaitai=(a,b)=>{const fresh=!a;b=obj(b);a=fresh?{...b,t:[],log:[],jb:[],sg:[],pt:0,f:null,seq:1}:a;
 const at=l=>arr(l).filter(x=>x&&Number.isInteger(x.id)&&typeof x.x==='string'),A=at(a.t).map(x=>({...x})),B=at(b.t),log=cut(uni(a.log,b.log,l=>l.x+' '+l.at),500,l=>l.at);
 const done=(x,L)=>!x.p&&L.some(l=>l.x===x.x&&l.at>x.at),off=(T,L)=>{const o=new Set(T.filter(x=>done(x,L)).map(x=>x.id));for(let n=0;n<9;n++)for(const x of T)if(o.has(x.p))o.add(x.id);return o};
 const oa=off(A,arr(b.log)),ob=off(B,arr(a.log)),r=A.filter(x=>!oa.has(x.id)),id=new Map();let seq=Math.max(1,a.seq|0,...A.map(x=>x.id+1));
 const add=[];for(const x of B){if(ob.has(x.id))continue;const m=A.find(y=>x.at?y.at===x.at:y.x===x.x&&!y.at);if(m){id.set(x.id,m.id);m.sp=big(m.sp,x.sp)||0;m.ex=big(m.ex,x.ex)||0;m.ok=m.ok||x.ok?1:0}else{id.set(x.id,seq);add.push([x,seq++])}}
 const used=new Set(r.filter(x=>!x.p&&!x.ok).map(x=>x.sl)),slot=()=>{let i=0;while(used.has(i))i++;used.add(i);return i};
 for(const[x,n]of add)r.push({...x,id:n,p:x.p?id.get(x.p)||0:0,sl:x.p&&id.get(x.p)?-1:slot()});
 const sum=l=>arr(l).reduce((s,j)=>s+(num(j?.pt)?j.pt:0),0),jb=cut(uni(a.jb,b.jb,j=>j.x+' '+j.e),1500,j=>j.e),base=Math.max(0,(a.pt||0)-sum(a.jb),(b.pt||0)-sum(b.jb));
 const sg=uni(a.sg,arr(b.sg).map(g=>({...g,i:id.get(g?.i)||0})),g=>g.k+g.s+' '+g.e).sort((x,y)=>x.s-y.s).slice(-3000);
 const f=a.f&&(a.f.k==='b'||r.some(x=>x.id===a.f.id&&!x.ok))?a.f:null;
 return{...b,...a,t:r,log,jb,sg,seq,f,pt:Math.max(a.pt||0,base+sum(jb)),ren:a.ren===0||b.ren===0?0:1,n:a.day===b.day?big(a.n,b.n)||0:a.n||0}};
/* 摩天楼：番号で見分ける。終わったほうが勝ち、ほかは新しく直したほう（付けたラベルは、付けた時刻の新しいほう。ラベルの名前は、直した時刻の新しいほう）。消したものは、もう片方からも消える。こなした日と時間は両方から */
const matenro=(a,b)=>{const fresh=!a;b=obj(b);a=fresh?{...b,t:[],b:[],i:[],g:[],off:[],x:[],y:[],f:null,lb:[]}:a;const x=[...new Set([...arr(a.x),...arr(b.x)])],X=new Set(x),ok=l=>arr(l).filter(q=>q&&Number.isInteger(q.id)&&!X.has(q.id)),two=(p,q,f=(m,n,w)=>w)=>{const m=new Map(ok(p).map(v=>[v.id,v]));for(const v of ok(q)){const o=m.get(v.id);m.set(v.id,o?f(o,v,{...((v.u||0)>(o.u||0)?v:o)}):v)}return[...m.values()]},lab=(o,v,w)=>{const k=(v.lu||0)>(o.lu||0)?v:o;delete w.l;delete w.lu;if(k.l)w.l=k.l;if(k.lu)w.lu=k.lu;return w},lb=two(a.lb,b.lb,(o,v,w)=>(o.u||0)===(v.u||0)&&v.m&&!o.m?v:w);
 const bs=two(a.b,b.b),B=new Set(bs.map(v=>v.id)),ts=two(a.t,b.t,(o,v,w)=>{w.ok=o.ok&&v.ok?Math.min(o.ok,v.ok):o.ok||v.ok||0;return lab(o,v,w)}).filter(t=>B.has(t.b)),is=two(a.i,b.i,(o,v,w)=>{w.hs=[...new Set([...arr(o.hs),...arr(v.hs)])].sort((m,n)=>m-n);w.at=Math.min(o.at||0,v.at||0);const k=w.w??o.w??v.w;if(k!==undefined)w.w=k;return lab(o,v,w)});
 const off=new Map;for(const r of[...arr(a.off),...arr(b.off)])if(Array.isArray(r)&&(!off.has(r[0])||!off.get(r[0])))off.set(r[0],r[1]);
 const g=uni(a.g,b.g,q=>q[0]+' '+q[1]+' '+q[2]+' '+(q[4]?q[3]:'')).sort((m,n)=>m[2]-n[2]),f=a.f&&(a.f.k==='b'||ts.some(t=>t.id===a.f.id&&!t.ok))?a.f:null;
 const r={...b,...a};delete r.lb;if(lb.length)r.lb=lb;return{...r,b:bs,t:ts,i:is,g,off:[...off].sort((m,n)=>m[0]-n[0]),x,y:[...new Set([...arr(a.y),...arr(b.y)])].sort((m,n)=>m-n),f,km:a.km||b.km?1:0,n:a.day===b.day?big(a.n,b.n)||0:a.n||0}};
/* 車を入れ替える前（kuruma が 2 より前）の7台目の記録は、今の7台目とは別の車なので渡さない */
const oldCar=d=>{if((J(d['shuto.kuruma'])||1)>=2)return;for(const k in d){if(/^shuto\..*best\.6$/.test(k))delete d[k];else if(/^shuto\..*win$/.test(k)){const w=J(d[k]);if(w){delete w[6];d[k]=JSON.stringify(w)}}}};

/* [鍵, アプリ, 合わせ方, そのままの文字か]。上から見て、はじめに合ったものを使う */
const RULES=[
[/^matenro$/,'matenro',matenro],
[/^kaitai$/,'kaitai',kaitai],
[/^yuen\.save(\.10)?$/,'yuenchi',(a,b)=>{const v=s=>{const w=obj(obj(s).w);return[w.goal|0,w.mo|0,w.tot|0]},x=v(a),y=v(b);if(!a||!b)return a||b;for(let i=0;i<3;i++)if(x[i]!==y[i])return y[i]>x[i]?b:a;return a}],[/^yuen\.rec\.(3|10|15|50)$/,'yuenchi',big],[/^yuen\.oto$/,'yuenchi',keepA],[/^yuen\.skip$/,'yuenchi',keepA,1],
[/^densha\.rec(\.ts|\.as|\.p\d{1,2}-\d{1,2})?$/,'densha',(a,b)=>both(a,b,big)],[/^densha\.(cfg|cyu)$/,'densha',keepA],[/^densha\.(oto|koe)$/,'densha',keepA,1],
[/^kaisou\.rec3$/,'kaisou',kaisouRec],[/^kaisou\.dex$/,'kaisou',(a,b)=>both(a,b,big)],[/^kaisou\.tour$/,'kaisou',tour],[/^kaisou\.(st|car|lv|md|tp|kyoku)$/,'kaisou',keepA,1],
[/^robo\.rec$/,'robo',robo],[/^robo\.kumi$/,'robo',keepA],
[/^akari\.tsuzuki$/,'akari',(a,b)=>!a?b:b&&(b.s>a.s||b.s===a.s&&b.tot>a.tot)?b:a],
[/^shuto\.(y\.|k\.)?(e\.)?best\.\d+$/,'shuto',(a,b)=>!a||b&&num(b.t)&&b.t<a.t?b:a],[/^shuto\.(y\.|k\.)?(e\.|h\.)?win$/,'shuto',(a,b)=>both(a,b,Math.min)],[/^shuto\.kuruma$/,'shuto',()=>2],[/^shuto\.(course|pick|lv|time|sound|music|siren)$/,'shuto',keepA],
[/^hoshi-1$/,'hoshi',hoshi1],[/^hoshi-rec$/,'hoshi',hoshiRec],[/^hoshi-inv$/,'hoshi',keepA],
[/^inseki-yatta$/,'inseki',days],[/^inseki-seat$/,'inseki',keepA],[/^inseki-\d+-[st]p?$/,'inseki',big],
[/^noutore-1$/,'noutore',nou],[/^noutore-t$/,'noutore',keepA,1],
[/^saa-anime$/,'saa',anime],[/^saa-kumi$/,'saa',kumi],[/^saa-mon$/,'saa',mon],[/^saa-tan$/,'saa',tan],[/^saa-yatta$/,'saa',days],
[/^hamigaki-stamps$/,'hamigaki',(a,b)=>both(a,b,big)],[/^hamigaki-settings$/,'hamigaki',keepA]];
const rule=k=>RULES.find(r=>r[0].test(k)),LS=()=>{try{return localStorage}catch(e){return null}};
const read=()=>{const s=LS(),d={};if(s)for(let i=0;i<s.length;i++){const k=s.key(i);if(rule(k))d[k]=s.getItem(k)}return d};

/* ---------- 呪文 ---------- */
const enc=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'')},dec=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const crc=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
const pipe=async(u,S,f)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S(f))).arrayBuffer());
async function spell(want){const d=read();oldCar(d);for(const k in d)if(!want.has(rule(k)[1]))delete d[k];if(!Object.keys(d).length)return'';
 let u=new TextEncoder().encode(JSON.stringify(d)),z='n';if(window.CompressionStream)try{u=await pipe(u,CompressionStream,'deflate-raw');z='d'}catch(e){}const b=enc(u);return`ゲームの呪文：${z}.${b.length}.${crc(b)}.${b}`}
async function open_(text){const s=String(text).replace(/\s/g,''),m=/ゲームの呪文[：:]([nd])\.(\d+)\.([a-z0-9]+)\.([\w-]*)/.exec(s);
 if(!m)throw Error(/ゲームの呪文/.test(s)?'呪文が途中で切れているみたい。もう一度、全部写して。':/SAAの|単語の呪文/.test(s)?'これはSAA対策だけの呪文。SAA対策の中の「呪文を入れる」に貼ってね。':'呪文ではないみたい。もう一度写して。');
 const b=m[4].slice(0,+m[2]);if(b.length<+m[2]||crc(b)!==m[3])throw Error('呪文が途中で切れているか、字が変わっている。もう一度、全部写して。');
 let u=dec(b);if(m[1]==='d'){if(!window.DecompressionStream)throw Error('このブラウザーは古くて、呪文を読めない。');u=await pipe(u,DecompressionStream,'deflate-raw')}
 const d=J(new TextDecoder().decode(u));if(!d||typeof d!=='object')throw Error('呪文を読めなかった。もう一度写して。');return d}

/* ---------- 合わせる ---------- */
function plan(inc){const mine=read(),w={};inc={...inc};for(const k in inc)if(!rule(k)||typeof inc[k]!=='string')delete inc[k];if(Object.keys(inc).some(k=>/^shuto/.test(k)))inc['shuto.kuruma']??='1';oldCar(inc);const m2={...mine};if(Object.keys(mine).some(k=>/^shuto/.test(k)))oldCar(m2);
 for(const k in inc){const[,app,f,raw]=rule(k);let o;try{
  if(raw){const v=wash(inc[k]).slice(0,40);o=mine[k]??v}
  else{let b=J(inc[k]);if(b===null)continue;if(app!=='kaitai'&&app!=='matenro')b=wash(b);const a=k in m2?J(m2[k]):null;const r=f===keepA?a??b:f(a,b);if(r===null||r===undefined)continue;o=JSON.stringify(r);if(a!==null&&canon(r)===canon(a))o=m2[k];else if(k==='noutore-1'&&a){r.up=Date.now();o=JSON.stringify(r)}}
 }catch(e){continue}if(o!==mine[k])w[k]=o}
 if(Object.keys(inc).some(k=>/^shuto/.test(k)))for(const k in mine)if(/^shuto/.test(k)&&m2[k]!==mine[k]&&!(k in w))w[k]=m2[k]??null;
 return w}
const write=w=>{const s=LS(),old={};if(!s)throw Error('この画面では記録を残せない設定になっている。');for(const k in w)old[k]=s.getItem(k);try{for(const k in w)w[k]===null?s.removeItem(k):s.setItem(k,w[k])}catch(e){for(const k in old)try{old[k]===null?s.removeItem(k):s.setItem(k,old[k])}catch(e){}throw Error('場所が足りなくて入らなかった。記録は元のまま。')}return old};

/* ---------- 画面 ---------- */
const D=document.createElement('dialog');D.id='kiroku';D.setAttribute('aria-labelledby','kh');
D.innerHTML=`<div class="kb"><h2 id="kh">記録の引っ越し</h2><button class="kx" aria-label="閉じる">閉じる</button></div>
<section><h3>渡す</h3><p>この端末の記録を、1つの呪文にする。渡したくないものは外せる。</p><div class="kl"></div><button class="kg" id="kc">呪文を写す</button><p class="km" id="k1" role="status"></p><textarea id="ks" readonly hidden aria-label="できた呪文"></textarea></section>
<section><h3>受け取る</h3><p>ほかの端末で写した呪文を貼る。今ある記録は消さずに、いいほうを残して合わせる。</p><textarea id="kt" aria-label="もらった呪文" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ここに貼る"></textarea><button class="kg" id="ki">合わせる</button><p class="km" id="k2" role="status"></p><button class="ku" id="kr" hidden>今のを取り消す</button></section>`;
document.body.append(D);const $=i=>D.querySelector(i),L=$('.kl');let sp='',back=null,no=new Set(),turn=0;
const name=a=>APPS.find(x=>x[0]===a)[1];
async function make(){const t=++turn;$('#kc').disabled=true;const s=await spell(new Set(APPS.map(a=>a[0]).filter(a=>!no.has(a))));if(t!==turn)return;sp=s;$('#kc').disabled=!s}
function list(){const has=new Set(Object.keys(read()).map(k=>rule(k)[1]));L.replaceChildren(...APPS.filter(a=>has.has(a[0])).map(([a,n,m])=>{const l=document.createElement('label'),c=document.createElement('input'),s=document.createElement('span');c.type='checkbox';c.checked=!no.has(a);c.value=a;c.onchange=()=>{c.checked?no.delete(a):no.add(a);$('#k1').textContent='';$('#ks').hidden=true;make()};s.textContent=n+(m?`（${m}）`:'');l.append(c,s);return l}));if(!has.size)L.textContent='まだ記録が無い。';return make()}
$('#kc').onclick=async()=>{const t=sp;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=$('#ks');a.hidden=false;a.value=t;a.focus();a.select();try{ok=document.execCommand('copy')}catch(e){}}
 $('#k1').textContent=ok?'写した。ほかの端末でこの画面を開いて、「受け取る」に貼ってね。':'写せなかった。下の文を長押しして、全部選んで写してね。';$('#ks').hidden=ok;$('#ks').value=ok?'':t;(ok?$('#k1'):$('#ks')).scrollIntoView({block:'nearest'})};
$('#ki').onclick=async()=>{const m=$('#k2');$('#kr').hidden=true;back=null;try{if(!$('#kt').value.trim())throw Error('先に、呪文を貼ってね。');const w=plan(await open_($('#kt').value)),k=Object.keys(w);if(!k.length){m.textContent='新しい記録は無かった。もう全部入っている。';return}
 back=write(w);const a=new Set(k.map(k=>rule(k)[1]));m.textContent=`合わせた：${APPS.filter(x=>a.has(x[0])).map(x=>x[1]).join('、')}。ほかの画面でゲームを開いたままなら、開き直してね。`;$('#kt').value='';$('#kr').hidden=false;list()}catch(e){m.textContent=/[ぁ-ん]/.test(e.message)?e.message:'呪文を読めなかった。もう一度写して。'}finally{($('#kr').hidden?m:$('#kr')).scrollIntoView({block:'nearest'})}};
$('#kr').onclick=()=>{try{write(back);$('#k2').textContent='取り消した。合わせる前の記録に戻した。';$('#kr').hidden=true;back=null;list()}catch(e){$('#k2').textContent=e.message}};
$('.kx').onclick=()=>D.close();D.onclick=e=>{if(e.target===D)D.close()};
const go=document.getElementById('kiroku-b');go.onclick=()=>{$('#k1').textContent=$('#k2').textContent='';$('#kr').hidden=true;back=null;$('#ks').hidden=true;list();D.showModal()};go.hidden=false;
window.KIROKU={spell,open_,plan,write,read,RULES};
})();
