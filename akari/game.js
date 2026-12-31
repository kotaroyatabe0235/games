window.ZUJ={"bg1a": [0, 0, 1536, 640], "e11": [47, 52, 424, 398], "bg1b": [0, 0, 1536, 640], "hime": [102, 35, 331, 635], "mid1a": [28, 47, 458, 694], "mid1b": [15, 138, 481, 492], "g_shroom": [64, 91, 382, 331], "gnd1": [0, 0, 1536, 900], "cap1": [0, 0, 130, 900], "pl1": [27, 82, 716, 234], "b1": [69, 29, 626, 711], "b1x": [81, 29, 613, 689], "e12": [35, 24, 456, 443], "e13": [28, 84, 453, 349], "e14": [27, 88, 455, 343], "e15": [75, 65, 387, 388], "g_flower": [157, 44, 199, 424], "g_leaf": [46, 67, 418, 383], "title": [0, 0, 1536, 704], "bg2a": [0, 0, 1536, 640], "bg2b": [0, 0, 1536, 640], "mid2a": [101, 104, 294, 576], "g_shell": [69, 92, 373, 327], "g_urchin": [22, 26, 467, 466], "gnd2": [0, 0, 1536, 900], "cap2": [0, 0, 130, 900], "mid2b": [81, 7, 352, 719], "pl2": [44, 102, 681, 179], "e21": [135, 58, 295, 375], "e22": [14, 66, 463, 326], "e23": [40, 117, 437, 286], "e24": [53, 34, 406, 441], "e25": [39, 140, 473, 304], "b2": [78, 40, 627, 669], "b2x": [46, 117, 688, 583], "bg3a": [0, 0, 1536, 640], "k_arm1": [124, 46, 139, 603], "k_body1": [106, 40, 283, 574], "k_head1": [64, 41, 334, 439], "k_leg1": [144, 32, 214, 641], "k_sword1": [43, 86, 684, 114], "b3": [88, 0, 667, 739], "b3x": [22, 0, 728, 731], "bg3b": [0, 0, 1536, 640], "bg4a": [0, 0, 1536, 640], "bg4b": [0, 0, 1536, 640], "e31": [28, 21, 475, 438], "e32": [86, 58, 371, 398], "e33": [77, 37, 364, 438], "e34": [67, 46, 364, 389], "e35": [15, 48, 456, 435], "e41": [83, 71, 359, 363], "e42": [42, 63, 456, 383], "e43": [55, 53, 426, 398], "e44": [35, 41, 448, 442], "e45": [89, 69, 329, 400], "g_bell": [100, 0, 307, 468], "g_cloud": [50, 131, 412, 249], "g_crumble": [51, 124, 414, 270], "g_floe": [15, 194, 481, 176], "g_icicle": [211, 27, 80, 449], "g_wall": [148, 38, 215, 432], "gnd3": [0, 0, 1536, 470], "cap3": [0, 0, 130, 470], "gnd4": [0, 0, 1536, 900], "cap4": [0, 0, 130, 900], "mid3a": [30, 89, 452, 605], "mid3b": [70, 30, 372, 696], "mid4a": [54, 44, 425, 665], "mid4b": [50, 41, 416, 672], "pl3": [55, 113, 662, 186], "pl4": [58, 101, 669, 268], "b4": [208, 58, 438, 650], "b4x": [83, 5, 578, 712], "bg5a": [0, 0, 1536, 640], "bg5b": [0, 0, 1536, 640], "e51": [150, 36, 256, 446], "g_blade": [144, 23, 207, 463], "g_gear": [62, 71, 387, 376], "g_glass": [45, 170, 425, 181], "gnd5": [0, 0, 1536, 900], "cap5": [0, 0, 130, 900], "mid5a": [155, 27, 320, 710], "mid5b": [97, 20, 312, 707], "pl5": [32, 111, 708, 204], "e52": [50, 24, 422, 440], "b5": [2, 35, 735, 693], "b5x": [90, 25, 648, 700], "e53": [130, 30, 288, 451], "e54": [51, 53, 388, 387], "e55": [53, 53, 405, 414], "owari": [0, 0, 1536, 704]};
'use strict';
/* 描画の土台：絵をまとめて貼る・水や床の映り込み・光のにじみ・光の筋・色の仕上げ（WebGL2） */
const $=q=>document.querySelector(q),TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rng=s=>{s=(s*2654435761)>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const TOUCH=matchMedia("(pointer:coarse)").matches;let VW=800,VH=450;
const cv=$('#cv'),gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});
const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}`;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error('shader '+gl.getShaderInfoLog(o)+s.slice(0,80));gl.attachShader(p,o)}
 gl.bindAttribLocation(p,0,'p');gl.bindAttribLocation(p,1,'t');gl.bindAttribLocation(p,2,'c');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
const VQ=`in vec2 p,t;in vec4 c;uniform vec2 v;out vec2 q,w;out vec4 k;void main(){q=t;k=c;w=p;gl_Position=vec4(p*v+vec2(-1,1),0,1);}`,VF=`out vec2 q;void main(){vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;q=a;gl_Position=vec4(a*2.-1.,0,1);}`;
const P1=prog(VQ,`in vec2 q;in vec4 k;uniform sampler2D s;out vec4 o;void main(){o=texture(s,q)*k;}`);
/* 映り込み：t.x=0..1 横、t.y=面からの深さ。c.rgb=色、c.a=映りの強さ */
const PR=prog(VQ,`in vec2 q,w;in vec4 k;uniform sampler2D s;uniform vec2 v2;uniform float t,rip,surf,fade,body;out vec4 o;${NOISE}
void main(){float d=w.y-surf;float r=(sin(d*.42-t*2.2+vn(vec2(w.x*.03,d*.12-t*.6))*7.)*.6+vn(vec2(w.x*.05+t*.4,d*.35-t*.9))-.5)*rip*(1.+d*.05);
vec2 m=vec2(w.x+r,surf-d*1.15-abs(r)*.4);vec3 c=texture(s,clamp(vec2(m.x*v2.x,1.-m.y*v2.y),.002,.998)).rgb;
float f=exp(-d/fade);float gl=smoothstep(.72,.95,vn(vec2(w.x*.045+r*.1,d*.4-t*.5)))*exp(-d/38.)*rip*.12;float e=smoothstep(3.5,0.,d);
float a=clamp(body+k.a*f,0.,1.);vec3 col=mix(k.rgb*(.35+.65*exp(-d/160.)),c,k.a*f/max(a,.001)*(1.-body*.35))+gl*(c+.35)+e*(k.rgb*.8+.25)*step(.01,rip);
a*=smoothstep(0.,30.,min(q.x,q.y));o=vec4(col*a,a);}`);
const PSKY=(body)=>prog(VF,`in vec2 q;uniform sampler2D s;uniform float t,asp,k;uniform vec2 cam;uniform vec4 r;out vec4 o;${NOISE}
void main(){vec2 uv=q,p=vec2((q.x-.5)*asp,q.y);vec2 b=vec2(r.x+q.x*r.z,r.y+(1.-q.y)*r.w);${body}}`);
const PBR=prog(VF,`in vec2 q;uniform sampler2D s;uniform vec2 px;uniform float th;out vec4 o;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){c+=texture(s,q+px*vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)).rgb;}c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(th,th+.3,l),1);}`);
const PBL=prog(VF,`in vec2 q;uniform sampler2D s;uniform vec2 d;out vec4 o;void main(){vec3 c=texture(s,q).rgb*.196;c+=(texture(s,q+d*1.41).rgb+texture(s,q-d*1.41).rgb)*.297;c+=(texture(s,q+d*3.29).rgb+texture(s,q-d*3.29).rgb)*.094;c+=(texture(s,q+d*5.2).rgb+texture(s,q-d*5.2).rgb)*.011;o=vec4(c,1);}`);
const PRAY=prog(VF,`in vec2 q;uniform sampler2D s;uniform vec2 l;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 d=(l-q)/26.;vec2 p=q+d*h(gl_FragCoord.xy);vec3 c=vec3(0);float w=1.,z=0.;for(int i=0;i<24;i++){c+=texture(s,clamp(p,0.,1.)).rgb*w;z+=w;w*=.955;p+=d;}o=vec4(c/z,1);}`);
const PF=prog(VF,`in vec2 q;uniform sampler2D s,b1,b2,ry;uniform float t,wob,bl,rs,vig,fade,sat,hurt;uniform vec3 lift,gain,fc,rc;uniform vec2 res;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 u=q;if(wob>0.)u+=vec2(sin(q.y*22.+t*1.3)+sin(q.y*9.-t*.9),cos(q.x*17.+t*1.1))*wob;vec2 e=(q-.5)*hurt*.012;vec3 c=hurt>.01?vec3(texture(s,u+e).r,texture(s,u).g,texture(s,u-e).b):texture(s,u).rgb;
c+=texture(b1,u).rgb*bl*.55+texture(b2,u).rgb*bl*.8;c+=texture(ry,u).rgb*rs*rc;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=c*gain+lift*(1.-l);c=c/(1.+max(c-.8,0.)*.9);
vec2 g=q-.5;c*=1.-dot(g,g)*vig;c+=(h(q*res+fract(t)*91.)-.5)*.022;c=mix(c,vec3(.8,.05,.1),hurt*.16*dot(g,g)*4.);c=mix(c,fc,fade);o=vec4(c,1);}`);
/* ---- まとめ貼り ---- */
const MQ=5000,AB=new ArrayBuffer(MQ*80),F=new Float32Array(AB),U=new Uint32Array(AB);const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer(),nov=gl.createVertexArray();
gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,AB.byteLength,gl.DYNAMIC_DRAW);{const x=new Uint16Array(MQ*6);for(let i=0;i<MQ;i++)x.set([0,1,2,0,2,3].map(n=>n+i*4),i*6);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,x,gl.STATIC_DRAW)}
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,8);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,20,16);
let nq=0,ct=null,calls=0;
const flush=()=>{if(!nq)return;gl.useProgram(P1.p);gl.uniform2f(P1.u.v,2/VW,-2/VH);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ct);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,AB.byteLength,gl.DYNAMIC_DRAW);gl.bufferSubData(gl.ARRAY_BUFFER,0,F,0,nq*20);gl.drawElements(gl.TRIANGLES,nq*6,gl.UNSIGNED_SHORT,0);nq=0;calls++};
/* 色：r g b a は0〜1、add=1 で光として足す */
const C=(r,g,b,a=1,add=0)=>{const f=v=>v<=0?0:v>=1?255:v*255|0;return(f(a*(1-add))<<24|f(b*a)<<16|f(g*a)<<8|f(r*a))>>>0},WH=C(1,1,1);
const quad=(T,x0,y0,x1,y1,x2,y2,x3,y3,u0,v0,u1,v1,c,c2=c,c3=c,c4=c)=>{if(T!==ct||nq>=MQ){flush();ct=T}const o=nq++*20;F[o]=x0;F[o+1]=y0;F[o+2]=u0;F[o+3]=v0;U[o+4]=c;F[o+5]=x1;F[o+6]=y1;F[o+7]=u1;F[o+8]=v0;U[o+9]=c2;F[o+10]=x2;F[o+11]=y2;F[o+12]=u1;F[o+13]=v1;U[o+14]=c3;F[o+15]=x3;F[o+16]=y3;F[o+17]=u0;F[o+18]=v1;U[o+19]=c4};
const rect=(T,x,y,w,h,c=WH,u0=0,v0=0,u1=1,v1=1)=>quad(T,x,y,x+w,y,x+w,y+h,x,y+h,u0,v0,u1,v1,c);
/* s={t,u:[u0,v0,u1,v1]}。中心で置いて回す */
const spr=(s,x,y,w,h,c=WH,r=0,fx=1,sh=0)=>{const a=w/2*fx,b=h/2,k=Math.cos(r),n=Math.sin(r),P=(i,j)=>[x+i*k-j*n,y+i*n+j*k],p=P(-a+sh,-b),q=P(a+sh,-b),m=P(a,b),z=P(-a,b),u=s.u;quad(s.t,p[0],p[1],q[0],q[1],m[0],m[1],z[0],z[1],u[0],u[1],u[2],u[3],c)};
/* 絵をやわらかく曲げて貼る。f(a,b)→[a,b]：a は左-1〜右1（絵の向きのまま）、b は上0〜下1 */
const warp=(s,x,y,w,h,c,r,fx,f,n=6)=>{const k=Math.cos(r),z=Math.sin(r),u=s.u,G=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const[a,b]=f(i/n*2-1,j/n),X=a*w/2*fx,Y=(b-1)*h;G.push(x+X*k-Y*z,y+X*z+Y*k)}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=(j*(n+1)+i)*2,b=a+2,d=a+(n+1)*2,e=d+2,U0=lerp(u[0],u[2],i/n),U1=lerp(u[0],u[2],(i+1)/n),V0=lerp(u[1],u[3],j/n),V1=lerp(u[1],u[3],(j+1)/n);quad(s.t,G[a],G[a+1],G[b],G[b+1],G[e],G[e+1],G[d],G[d+1],U0,V0,U1,V1,c)}};
/* 帯：点の列に沿って幅と色を変える */
const ribbon=(s,P,wf,cf)=>{const n=P.length;let a,b,cc;for(let i=0;i<n;i++){const p=P[Math.max(0,i-1)],q=P[Math.min(n-1,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,w=wf(i/(n-1)),nx=-dy/l*w,ny=dx/l*w,A=[P[i][0]+nx,P[i][1]+ny],B=[P[i][0]-nx,P[i][1]-ny],c=cf(i/(n-1));if(i)quad(s.t,a[0],a[1],A[0],A[1],B[0],B[1],b[0],b[1],(s.u[0]+s.u[2])/2,s.u[1],(s.u[0]+s.u[2])/2,s.u[3],cc,c,c,cc);a=A;b=B;cc=c}};
const tex=(src,o={})=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);const w=o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(o.mip!==0){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t};
const FULL=[0,0,1,1],asS=(t,w=1,h=1)=>({t,u:FULL,w,h});
/* ---- 画面の外の絵 ---- */
let RW=0,RH=0,FB={};const mkfb=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
let qual=1;
const resize=()=>{const r=cv.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,3);let w=r.width*dpr,h=r.height*dpr;const k=Math.min(1,(TOUCH?900:1080)/h,2200/w)*qual;w=Math.max(64,w*k|0);h=Math.max(64,h*k|0);const ar=r.width/Math.max(1,r.height);if(ar>=1.25){VH=450;VW=VH*ar}else{VW=540;VH=clamp(VW/ar,430,760);VW=VH*ar}if(w===RW&&h===RH)return;RW=cv.width=w;RH=cv.height=h;for(const k in FB){gl.deleteTexture(FB[k].t);gl.deleteFramebuffer(FB[k].f)}
 const q=Math.max(16,w>>2),z=Math.max(16,h>>2);FB={sc:mkfb(w,h),cp:mkfb(w>>1,h>>1),sky:mkfb(w,h),b:mkfb(q,z),b1:mkfb(q,z),b2:mkfb(q>>2,z>>2),b3:mkfb(q>>2,z>>2),ry:mkfb(q,z)}};
const to=f=>{flush();gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.f:null);gl.viewport(0,0,f?f.w:RW,f?f.h:RH)};
const full=(P,set,...ts)=>{gl.useProgram(P.p);gl.bindVertexArray(nov);ts.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});set(P.u);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0)};
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
/* ここまで描いた絵を写し取り、面の下に逆さに映す */
const reflect=(L,t)=>{if(!L.length)return;flush();gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.sc.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.cp.f);gl.blitFramebuffer(0,0,RW,RH,0,0,FB.cp.w,FB.cp.h,gl.COLOR_BUFFER_BIT,gl.LINEAR);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.sc.f);
 for(const r of L){const o=0;F[o]=r.x;F[o+1]=r.y;F[o+2]=0;F[o+3]=0;U[o+4]=0;const c=(clamp(r.a,0,1)*255<<24|r.c[2]*255<<16|r.c[1]*255<<8|r.c[0]*255)>>>0,X=[r.x,r.x+r.w,r.x+r.w,r.x],Y=[r.y,r.y,r.y+r.h,r.y+r.h];for(let i=0;i<4;i++){F[i*5]=X[i];F[i*5+1]=Y[i];F[i*5+2]=r.sf?X[i]-r.x+r.el:99;F[i*5+3]=r.sf?r.x+r.w-X[i]+r.er:99;U[i*5+4]=c}
  gl.useProgram(PR.p);gl.uniform2f(PR.u.v,2/VW,-2/VH);gl.uniform2f(PR.u.v2,1/VW,1/VH);gl.uniform1f(PR.u.t,t);gl.uniform1f(PR.u.rip,r.rip);gl.uniform1f(PR.u.surf,r.y);gl.uniform1f(PR.u.fade,r.fade);gl.uniform1f(PR.u.body,r.body);gl.bindTexture(gl.TEXTURE_2D,FB.cp.t);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,F,0,20);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0)}ct=null};
/* 仕上げ */
const finish=(g,t,fx)=>{flush();gl.disable(gl.BLEND);to(FB.b);full(PBR,u=>{gl.uniform2f(u.px,1/RW,1/RH);gl.uniform1f(u.th,g.th)},FB.sc.t);
 if(g.rays>0){to(FB.ry);full(PRAY,u=>gl.uniform2f(u.l,g.lx,g.ly),FB.b.t)}
 const bl=(a,b,x,y)=>{to(b);full(PBL,u=>gl.uniform2f(u.d,x/a.w,y/a.h),a.t)};bl(FB.b,FB.b1,1,0);bl(FB.b1,FB.b,0,1);to(FB.b2);full(PBL,u=>gl.uniform2f(u.d,1/FB.b.w,1/FB.b.h),FB.b.t);bl(FB.b2,FB.b3,1.6,0);bl(FB.b3,FB.b2,0,1.6);
 to(null);full(PF,u=>{['s','b1','b2','ry'].forEach((n,i)=>gl.uniform1i(u[n],i));gl.uniform1f(u.t,t%1000);gl.uniform1f(u.wob,g.wob||0);gl.uniform1f(u.bl,g.bloom);gl.uniform1f(u.rs,g.rays);gl.uniform1f(u.vig,g.vig);gl.uniform1f(u.fade,fx.fade);gl.uniform3fv(u.fc,fx.fc);gl.uniform1f(u.sat,g.sat);gl.uniform1f(u.hurt,fx.hurt);gl.uniform3fv(u.lift,g.lift);gl.uniform3fv(u.gain,g.gain);gl.uniform3fv(u.rc,g.rc);gl.uniform2f(u.res,RW,RH)},FB.sc.t,FB.b.t,FB.b2.t,FB.ry.t);gl.enable(gl.BLEND)};

/* 剣士の動き・足場・しかけ。画面に触らない（試験では、ここだけを速く回す） */
const DT=1/60,RUN=268,GR=1750,JV=640,JV2=565;
const newP=(x,y,hp=5)=>({x,y,vx:0,vy:0,f:1,gr:0,on:null,coy:0,buf:0,jn:1,da:0,dc:0,dok:1,at:0,an:0,aw:0,ab:0,dn:0,inv:0,hurt:0,hp,sx:x,sy:y,swc:0,hid:0,run:0,land:0,dead:0});
const PW=12,PH=54;
const ev=(w,k,x,y,o)=>w.ev&&w.ev.push({k,x,y,o});
const near=(L,x,m=700)=>L.sol.filter(s=>s.x<x+m&&s.x+s.w>x-m);
/* しかけを1コマ進める */
function stepG(w,g){const P=w.P,t=w.t;const mv=(p,x,y)=>{p.dx=x-p.x;p.dy=y-p.y;p.x=x;p.y=y};
 switch(g.t){
 case'leaf':{const p=g.pf[0],r=P.on===p;g.d=clamp(g.d+(r?(g.v||30):-45)*DT,0,46);mv(p,g.x,g.y+g.d+Math.sin(t*1.6+g.x)*2);p.on=g.d<44?1:0;break}
 case'floe':{const p=g.pf[0],r=P.on===p;g.d+=((r?9:0)-g.d)*DT*4;mv(p,g.x+Math.sin(t*(g.sp||.6)+(g.ph||0))*(g.ax||0),g.y+g.d+Math.sin(t*1.7+g.x)*3);break}
 case'cloud':case'lift':{const a=t*(g.sp||.8)+(g.ph||0);mv(g.pf[0],g.x+Math.sin(a)*(g.ax||0),g.y+Math.sin(a)*(g.ay||0));break}
 case'crumble':{const p=g.pf[0];if(P.on===p&&!g.c&&p.on){g.c=.001;ev(w,'crack',p.x,p.y)}if(g.c){g.c+=DT;if(g.c>.6&&p.on){p.on=0;ev(w,'fallrock',p.x,p.y)}if(g.c>3.2){g.c=0;p.on=1}}mv(p,g.x,g.y);break}
 case'mill':case'gear':g.pf.forEach((p,i)=>{const a=t*g.sp+i*TAU/g.pf.length+(g.ph||0);mv(p,g.x+Math.cos(a)*g.r,g.y+Math.sin(a)*g.r)});break;
 case'flower':g.on=Math.max(0,g.on-DT);g.pf.forEach((p,i)=>{p.on=g.on>0&&7.5-g.on>i*.12?1:0;p.dx=p.dy=0});break;
 case'glass':{const u=(t/g.per+g.ph)%1;g.u=u;const p=g.pf[0];p.on=u<.62?1:0;p.dx=p.dy=0;break}
 case'icicle':if(g.st===0){if(Math.abs(P.x-g.x)<62&&P.y>g.y&&!P.hid){g.st=1;g.c=.42;ev(w,'crack',g.x,g.y)}}else if(g.st===1){g.c-=DT;if(g.c<=0){g.st=2;g.vy=0}}else if(g.st===2){g.vy+=1500*DT;g.d+=g.vy*DT;if(g.d>g.fl){g.st=3;g.c=3;ev(w,'shatter',g.x,g.y+g.d)}}else{g.c-=DT;if(g.c<=0){g.st=0;g.d=0}}break;
 case'blade':{g.a=Math.sin(t*g.sp+(g.ph||0))*g.am;g.hx=g.x+Math.sin(g.a)*g.len;g.hy=g.y+Math.cos(g.a)*g.len;break}
 case'urchin':g.hx=g.x+Math.sin(t*g.sp+(g.ph||0))*(g.ax||0);g.hy=g.y+Math.cos(t*g.sp+(g.ph||0))*(g.ay||0);break;
 case'wind':g.on=g.per?sm(.0,.12,(t/g.per+(g.ph||0))%1)*(1-sm(.55,.67,(t/g.per+(g.ph||0))%1)):1;break}
 if(g.sq)g.sq=Math.max(0,g.sq-DT*2.2)}
function hurt(w,d,fx){const P=w.P;if(P.inv>0||P.dead||w.god)return false;P.hp-=d;P.inv=1.5;P.hurt=.32;P.vx=(P.x<fx?-1:1)*230;P.vy=w.L.water?-120:-300;P.at=0;P.dn=0;P.da=0;ev(w,'hurt',P.x,P.y-30);if(P.hp<=0){P.dead=.001;ev(w,'dead',P.x,P.y-30)}return true}
function fall(w){const P=w.P;ev(w,'fall',P.x,P.y);w.falls=(w.falls||0)+1;if(!w.god){P.hp--;if(P.hp<=0){P.dead=.001;ev(w,'dead',P.x,P.y-30);return}}P.x=P.sx;P.y=P.sy-2;P.vx=P.vy=0;P.inv=1.7;P.at=P.dn=P.da=0;P.on=null}
/* 剣の届く四角 */
const reach=P=>P.dn?{x:P.x-24,y:P.y-22,w:48,h:46}:{x:P.f>0?P.x-14:P.x-(P.an===3?96:84)+14,y:P.y-78-(P.an===2?18:0),w:(P.an===3?96:84),h:88+(P.an===2?14:0)};
const atOn=P=>P.dn===2||P.at>0&&P.ab>.045&&P.ab<.17;
function stepP(w,I){const P=w.P,L=w.L,wt=L.water;if(P.dead){P.dead+=DT;P.vy+=GR*.5*DT;return}
 P.inv=Math.max(0,P.inv-DT);P.hurt=Math.max(0,P.hurt-DT);P.dc=Math.max(0,P.dc-DT);P.coy=Math.max(0,P.coy-DT);P.buf=I.jump?.13:Math.max(0,P.buf-DT);P.aw=Math.max(0,P.aw-DT);P.swc=Math.max(0,P.swc-DT);P.land=Math.max(0,P.land-DT*4);
 const free=P.hurt<=0;let mx=free?I.x:0;if(Math.abs(mx)<.18)mx=0;
 if(P.on){P.x+=P.on.dx;P.y+=P.on.dy;if(!P.on.on)P.on=null}
 /* 斬る */
 if(I.atk)P.aq=.2;P.aq=Math.max(0,(P.aq||0)-DT);
 if(P.aq>0&&free&&!P.dn&&P.at<=.09){P.aq=0;if(I.down&&!P.gr&&!wt){P.dn=1;P.ab=0;P.vy=Math.min(P.vy,-60);ev(w,'swing',P.x,P.y,4)}else{P.an=P.aw>0&&P.an<3?P.an+1:1;P.at=P.an===3?.36:.27;P.ab=0;P.aw=.55;if(mx)P.f=mx>0?1:-1;if(P.gr)P.vx=P.f*(P.an===3?300:170);ev(w,'swing',P.x,P.y,P.an)}w.hit=new Set}
 if(P.at>0){P.at-=DT;P.ab+=DT}else P.ab=0;
 if(P.dn){P.dn=2;P.vy=Math.min(P.vy+GR*1.1*DT,720)}
 /* 駆ける */
 if(I.dash&&P.dc<=0&&P.dok&&free){P.da=.19;P.dc=.62;P.dok=P.gr?1:0;if(mx)P.f=mx>0?1:-1;P.at=0;P.dn=0;P.vy=0;P.inv=Math.max(P.inv,.24);ev(w,'dash',P.x,P.y-28)}
 if(P.da>0){P.da-=DT;P.vx=P.f*(wt?470:590);P.vy=0}
 else{const top=wt?205:RUN,ac=P.gr?(L.ice&&!P.on?760:2600):wt?900:1900;const tv=mx*top*(P.at>0&&P.gr?.35:1);const d=clamp(tv-P.vx,-ac*DT,ac*DT);if(free)P.vx+=(mx===0&&P.gr&&L.ice&&!P.on)?clamp(-P.vx,-330*DT,330*DT):d;if(mx&&P.at<=0&&free)P.f=mx>0?1:-1;
  if(wt){P.vy+=430*DT;P.vy=Math.min(P.vy,I.down?300:165);if(P.vy<-330)P.vy+=900*DT;if(P.buf>0&&P.swc<=0&&free){P.vy=-292;P.buf=0;P.swc=.24;P.gr=0;P.on=null;ev(w,'swim',P.x,P.y-20)}}
  else{P.vy+=GR*(P.vy<0&&!I.jh&&!P.bn?1.9:P.vy>0?1.08:1)*DT;P.vy=Math.min(P.vy,720);if(P.vy>0)P.bn=0;
   if(P.buf>0&&free){if(P.gr||P.coy>0){P.vy=-JV;P.gr=0;P.coy=0;P.buf=0;P.on=null;P.jn=1;ev(w,'jump',P.x,P.y)}else if(P.jn>0){P.vy=-JV2;P.jn--;P.buf=0;P.dn=0;ev(w,'jump2',P.x,P.y)}}}}
 for(const g of w.G){if(g.t==='cur'||g.t==='wind'){const k=g.t==='wind'?g.on:1;if(k>.02&&P.x>g.x&&P.x<g.x+g.w&&P.y-25>g.y&&P.y-25<g.y+g.h){P.vx+=(g.fx||0)*k*DT;P.vy+=(g.fy||0)*k*DT;if(g.t==='cur'){P.vy=Math.max(P.vy,-430);P.vx=clamp(P.vx,-430,430)}else{P.vy=Math.max(P.vy,-460);if(g.fy)P.bn=1}if(g.fy<0&&P.gr){P.gr=0;P.on=null}}}}
 const S=w.near&&Math.abs(w.nx-P.x)<200?w.near:(w.nx=P.x,w.near=near(L,P.x));const walls=w.G.filter(g=>g.t==='wall'&&g.hp>0);
 const X=S.concat(walls);
 let nx=P.x+P.vx*DT;const lo=w.lk?w.lk[0]+PW:PW+4,hi=w.lk?w.lk[1]-PW:L.W-PW;nx=clamp(nx,lo,hi);
 for(const s of X)if(nx+PW>s.x&&nx-PW<s.x+s.w&&P.y>s.y+3&&P.y-PH<s.y+s.h){if(P.gr&&P.y-s.y<14&&!s.ceil){P.y=s.y;continue}if(P.x<=s.x+s.w/2)nx=s.x-PW;else nx=s.x+s.w+PW;P.vx=0;P.da=0}
 P.x=nx;const oy=P.y;let ny=P.y+P.vy*DT,gr=0,on=null;
 for(const s of X)if(P.x+PW>s.x&&P.x-PW<s.x+s.w){if(P.vy>=0&&oy<=s.y+3&&ny>=s.y){ny=s.y;gr=1;on=null}else if(P.vy<0&&oy-PH>=s.y+s.h-3&&ny-PH<s.y+s.h){ny=s.y+s.h+PH;P.vy=0}}
 const plat=(p,m)=>{if(!p.on)return;const hw=p.w/2;if(P.vy>=0&&P.x+PW*.7>p.x-hw&&P.x-PW*.7<p.x+hw&&oy<=p.y+4+Math.max(0,p.dy||0)&&ny>=p.y-(P.on===p?6:0)&&(!gr||p.y<ny)){if(I.down&&I.jump&&!m)return;ny=p.y;gr=1;on=m?p:null}};
 for(const p of L.one)if(Math.abs(p.x-P.x)<400)plat(p,0);for(const g of w.G)if(g.pf)for(const p of g.pf)plat(p,1);
 for(const g of w.G){if((g.t==='shroom'||g.t==='shell')&&P.vy>=0&&Math.abs(P.x-g.x)<g.w/2+6&&oy<=g.y-g.h+10&&ny>=g.y-g.h){P.vy=-(g.v||1010);ny=g.y-g.h;P.jn=1;P.dok=1;P.bn=1;P.dn=0;g.sq=1;gr=0;on=null;w.bn=1;ev(w,'bounce',g.x,g.y-g.h)}}
 if(gr&&P.vy>=0){if(!P.gr){if(P.vy>250)P.land=1;ev(w,'land',P.x,ny,P.vy)}P.vy=0;P.jn=1;P.dok=1;P.coy=.09;P.dn=0;P.bn=0;if(!on){const s=S.find(s=>!s.ceil&&Math.abs(s.y-ny)<2&&P.x>s.x+34&&P.x<s.x+s.w-34);if(s&&!L.spk.some(k=>P.x>k.x-50&&P.x<k.x+k.w+50)){P.sx=P.x;P.sy=s.y}}}
 P.y=ny;P.gr=gr;P.on=on;P.run+=Math.abs(P.vx)*DT;
 /* 剣が当たるもの（しかけ） */
 if(atOn(P)){const r=reach(P);for(const g of w.G){if(!(g.t==='flower'||g.t==='wall'||g.t==='bell'||g.t==='icicle')||w.hit.has(g))continue;const gx=g.t==='wall'?g.x+g.w/2:g.x,gy=g.t==='wall'?clamp(P.y-30,g.y,g.y+g.h):g.t==='bell'?g.y+40:g.t==='icicle'?g.y+g.d+30:g.y-55,gw=g.t==='wall'?g.w/2:26;if(gx+gw>r.x&&gx-gw<r.x+r.w&&gy+22>r.y&&gy-22<r.y+r.h){w.hit.add(g);if(g.t==='flower'){g.on=7.5;g.sq=1;ev(w,'flower',g.x,g.y-60)}else if(g.t==='wall'&&g.hp>0){g.hp--;g.sq=.5;ev(w,g.hp?'clang':'shatter',gx,gy)}else if(g.t==='bell'){if(!g.sq){g.sq=1;w.stun=2.6;ev(w,'bell',g.x,g.y+30)}}else if(g.t==='icicle'&&g.st<3){g.st=3;g.c=4;ev(w,'shatter',g.x,g.y+g.d)}}}}
 /* 危ないもの */
 const cx=P.x,cy=P.y-26,hz=(x,y,r)=>Math.hypot(Math.max(0,Math.abs(cx-x)-8),Math.max(0,Math.abs(cy-y)-22))<r;
 for(const g of w.G){if(g.t==='urchin'&&hz(g.hx,g.hy,g.r)||g.t==='blade'&&hz(g.hx,g.hy,34)||g.t==='icicle'&&g.st===2&&hz(g.x,g.y+g.d+34,17))hurt(w,1,g.hx||g.x)}
 for(const k of L.spk)if(P.x+8>k.x&&P.x-8<k.x+k.w&&P.y>k.y-13&&P.y<k.y+20){if(P.dn){P.vy=-560;P.dn=0;P.jn=1;P.dok=1;ev(w,'clang',P.x,P.y)}else if(hurt(w,1,P.x+P.f*5))P.vy=-430}
 const pit=L.wat.find(p=>P.x>p.x&&P.x<p.x+p.w);if(P.y>(pit?pit.y+(L.float?160:52):L.H+80))fall(w)}
function step(w,I){w.t+=DT;for(const g of w.G)if(Math.abs((g.x||0)-w.P.x)<1500)stepG(w,g);stepP(w,I);if(w.stun)w.stun=Math.max(0,w.stun-DT)}

/* 5つの世界のつくり。g=地面 pit=落ちる所 pl=足場 e=敵 k=しかけ */
function build(s){const L={s,sol:[],one:[],G:[],E:[],it:[],pr:[],spk:[],wat:[],bg2:0};let x=0,y=540,sx=0;const pf=(x,y,w)=>({x,y,w,on:1,dx:0,dy:0});
 const o={L,g(w,dy=0,f={}){y+=dy;sx=x;const l=L.sol[L.sol.length-1];if(l&&!dy&&!l.ceil&&l.x+l.w===x&&l.y===y)l.w+=w;else L.sol.push({x,y,w,h:L.float?(f.h||150):900,...f});x+=w;return o},
 pit(w){sx=x;L.wat.push({x,y:y+34,w});x+=w;return o},
 to(dy){y+=dy;return o},pl(dx,dy,w=120){L.one.push({x:sx+dx,y:y+dy,w,on:1,dy:0});return o},
 e(t,dx,dy=0,q={}){L.E.push({t:s*10+t,x:sx+dx,y:y+dy,...q});return o},
 gem(dx,dy,n=1,st=30,arc=0){for(let i=0;i<n;i++)L.it.push({k:'g',x:sx+dx+i*st,y:y+dy-(arc?Math.sin((i+.5)/n*Math.PI)*arc:0)});return o},heart(dx,dy){L.it.push({k:'h',x:sx+dx,y:y+dy});return o},
 k(t,dx,dy=0,q={}){const g={t,x:sx+dx,y:y+dy,d:0,sq:0,...q};if(t==='leaf')g.pf=[pf(g.x,g.y,q.w||92)];if(t==='floe')g.pf=[pf(g.x,g.y,q.w||120)];if(t==='cloud'||t==='lift')g.pf=[pf(g.x,g.y,q.w||116)];if(t==='crumble')g.pf=[pf(g.x,g.y,q.w||92)];if(t==='mill'||t==='gear')g.pf=Array.from({length:q.n||4},()=>pf(g.x,g.y,q.w||88));if(t==='glass')g.pf=[pf(g.x,g.y,q.w||104)];if(t==='flower'){g.on=0;g.pf=q.p.map(([a,b,c])=>({...pf(g.x+a,g.y+b,c||84),on:0}))}if(t==='shroom'){g.w=g.w||96;g.h=52}if(t==='shell'){g.w=100;g.h=34;g.v=g.v||560}if(t==='wall'){g.hp=3;g.w=54;g.h=g.h||190;g.x-=27;g.y-=g.h}if(t==='icicle'){g.st=0;g.fl=q.fl||400}if(t==='gear'||t==='mill')g.sp=g.sp||.7;L.G.push(g);return o},
 sp(dx,w){L.spk.push({x:sx+dx,y,w});return o},pr(i,dx,q={}){L.pr.push({i,x:sx+dx,y,...q});return o},
 ce(dx,w,h){L.sol.push({x:sx+dx,y:-400,w,h:400+h,ceil:1});return o},half(){L.bg2=x;return o},
 boss(w=1040){sx=x;L.ar=[x,x+w];L.sol.push({x,y,w:w+500,h:L.float?170:900});L.ay=y;x+=w;L.W=x;L.H=680;return L}};
 [,s1,s2,s3,s4,s5][s](o);L.E.sort((a,b)=>a.x-b.x);return L}
function s1(o){o.g(640).pr(1,430).e(1,520).gem(300,-40,4);
 o.pit(150).gem(30,-70,4,30,50);o.g(430).pr(0,120).e(1,180).e(3,330).gem(120,-40,3).heart(400,-40);
 o.g(300,-70).e(5,220).pl(80,-105,130).gem(50,-140,3);o.pit(440).k('leaf',80,16).k('leaf',220,16).k('leaf',360,16).gem(60,-60,6,64,20);
 o.g(520,20).pr(0,380).e(2,220,-140).e(4,390,-250).heart(80,-40);o.k('shroom',450).pl(560,-250,120);
 o.g(380,-230).pr(1,150).e(5,300).e(2,200,-130).gem(60,-40,4);
 o.g(170).k('flower',90,0,{p:[[170,-6],[275,-34],[380,-60],[485,-34],[590,-6]]});o.pit(560).gem(110,-90,8,50,30);
 o.half().g(420,150).pr(0,250).e(3,160).e(3,350).e(4,250,-260);o.sp(395,0);
 o.pit(190).k('shroom',95,20,{w:80,v:1080}).gem(80,-190,2,30);o.g(260,-190).e(5,200).heart(60,-40);
 o.pit(300).k('leaf',90,-20,{v:55}).k('leaf',210,-20,{v:55}).e(2,150,-160);o.g(360,60).pr(1,190).e(1,200).e(4,290,-260).gem(80,-40,5).heart(330,-40);
 o.pit(640).pl(100,-30,100).k('leaf',240,10,{v:50}).k('shroom',370,30,{w:74,v:1000}).pl(500,-170,120).e(2,300,-200).gem(470,-210,3).k('leaf',590,-20,{v:60});
 o.g(420,40).pr(0,300).e(3,200).e(5,340).e(2,300,-150).heart(380,-40);return o.g(160).boss()}
function s2(o){o.L.water=1;const R=(w,dy,c,dx=0,cw=w)=>{o.g(w,dy);if(c!==undefined)o.ce(dx,cw,c);return o};
 R(620,0,90).e(1,330,-150).e(3,500).gem(260,-90,5,34,40);R(300,-110,150).e(4,170,-90).pr(0,80);
 R(170,-60,60);R(360,200,110).e(2,200,-120).e(3,120).pr(1,280).gem(60,-60,4);
 R(120,-250,60).e(5,8,120,{d:-1});R(460,300,-40).k('cur',300,-420,{w:120,h:420,fy:-1100}).e(1,120,-200).e(1,220,-110).gem(345,-330,5,0).pr(0,90);
 R(260,-330,-200).e(3,130).heart(130,-40);R(420,300,60).k('urchin',100,-150,{ax:0,ay:90,sp:1.5,r:24}).k('urchin',210,-150,{ay:90,sp:1.5,ph:2,r:24}).k('urchin',320,-150,{ay:90,sp:1.5,ph:4,r:24}).gem(100,-150,3,110);
 o.half();R(320,-40,120).e(4,200,-130).e(5,319,-60,{d:1}).pr(1,100);R(130,-190,40);R(520,230,130).k('cur',40,-190,{w:440,h:170,fx:-560}).e(2,430,-120).e(1,260,-110).k('shell',470,0,{v:700}).gem(120,-100,5,60);
 R(140,-240,20).heart(70,-40);R(480,290,-60).pr(0,240).pl(160,-150,130).e(4,240,-260).e(2,120,-90).e(3,380).k('urchin',330,-230,{ax:80,ay:80,sp:1.3,r:26}).gem(110,-190,4);
 R(110,-130,140).e(5,109,-60,{d:1});R(560,120,100).k('urchin',140,-150,{ax:70,sp:1.8,r:24}).k('cur',240,-330,{w:110,h:330,fy:900}).k('urchin',430,-120,{ay:100,sp:2,r:24}).e(1,360,-190).e(2,500,-170).gem(200,-60,8,40);
 R(320,-60,80).e(4,120,-120).e(3,230).heart(280,-40);R(160,60);return o.boss()}
function s3(o){o.L.float=1;o.g(560).pr(1,320).e(4,430).gem(200,-40,5);
 o.pit(230).k('cloud',115,-20,{ax:50,sp:1}).gem(60,-80,4,34,20);o.g(330,-40).pr(0,180).e(1,220,-150).e(5,260);
 o.pit(420).k('crumble',80,-10).k('crumble',200,-50).k('crumble',320,-10).gem(80,-60,3,120);o.g(280).e(3,170).k('bell',90,-150);
 o.pit(520).k('wind',60,-340,{w:400,h:420,fy:-2300,per:0}).gem(120,-230,7,45,30).e(1,300,-300);o.g(360,-170).pr(1,230).e(2,150,-90).e(4,300).heart(330,-40);
 o.pit(560).k('mill',280,20,{r:125,n:4,sp:.62,w:92}).gem(200,-150,5,40,20);o.g(300,60).pr(0,80).e(5,120).e(1,220,-160);
 o.half().g(140);o.pit(480).k('cloud',90,-40,{ay:60,sp:1.2}).k('cloud',240,-90,{ay:70,sp:1.2,ph:2}).k('cloud',390,-40,{ay:60,sp:1.2,ph:4}).e(2,240,-230);
 o.g(420,-60).pr(1,300).e(3,140).e(5,330).e(1,260,-170).gem(60,-40,6);o.pit(620).k('wind',0,-300,{w:620,h:330,fx:-820,per:4}).k('crumble',90,-10).pl(200,-20,90).k('crumble',310,-50).pl(420,-30,90).k('crumble',530,-10);
 o.g(300,70).e(4,120).e(2,220,-100).heart(60,-40).k('bell',250,-160);o.pit(700).k('mill',190,-20,{r:105,n:3,sp:-.75,w:90}).k('mill',500,-60,{r:115,n:4,sp:.7,w:86}).e(1,350,-260).gem(330,-170,4,30);
 o.g(420,-40).pr(0,200).e(5,170).e(3,300).e(4,380).heart(400,-40);o.pit(180);return o.g(140,30).boss()}
function s4(o){o.L.ice=1;o.g(600).pr(1,350).e(2,470).gem(250,-40,5);
 o.g(320).k('icicle',90,-300,{fl:290}).k('icicle',190,-300,{fl:290}).k('icicle',280,-300,{fl:290}).ce(40,300,225);o.pit(420).k('floe',90,10,{ax:30}).k('floe',230,10,{ax:40,ph:2}).k('floe',350,10,{ax:25,ph:3}).e(1,220,-150).gem(60,-70,7,50,20);
 o.g(420,-30).pr(0,120).e(3,250).e(2,370);o.g(200,-85).e(5,120);o.g(200,-85).k('wall',150).gem(30,-40,3);o.g(280).e(4,170).heart(250,-40);
 o.pit(300).pl(90,20,110).pl(220,-30,110).e(1,160,-130);o.g(380,120).pr(0,250).e(3,120).e(3,300).sp(180,70);
 o.half().g(360).k('icicle',60,-330,{fl:320}).k('icicle',130,-330,{fl:320}).k('icicle',200,-330,{fl:320}).k('icicle',270,-330,{fl:320}).ce(10,330,205).e(2,320);
 o.pit(660).k('floe',90,0,{ax:40,w:110}).k('floe',260,-40,{ax:60,ph:1.5,w:100,sp:.9}).pl(400,-90,90).k('floe',540,-20,{ax:60,ph:3,w:100,sp:.9}).e(5,400,-150).e(1,180,-190).gem(90,-90,8,60,40);
 o.g(360,-60).pr(1,90).e(4,230).e(5,320).heart(60,-40);o.g(160,-110);o.g(160,-110).sp(60,50).pl(80,-110,90).gem(50,-150,3);o.g(300).k('wall',200,0,{h:230}).e(2,120).e(1,260,-140);
 o.pit(480).k('floe',90,140,{ax:30}).pl(230,70,100).k('floe',380,40,{ax:50}).k('icicle',230,-270,{fl:330}).e(5,300,-100);
 o.g(480,190).pr(0,100).e(3,150).e(4,300).e(3,420).k('icicle',220,-330,{fl:320}).k('icicle',360,-330,{fl:320}).ce(150,280,185).heart(450,-40);o.pit(140);return o.g(160).boss()}
function s5(o){o.g(600).pr(0,200).pr(1,440).e(1,480).gem(250,-40,5);
 o.pit(420).k('glass',80,-10,{per:3.2,ph:0}).k('glass',210,-50,{per:3.2,ph:.5}).k('glass',340,-10,{per:3.2,ph:0}).gem(80,-60,3,130);o.g(400).pr(0,300).k('blade',130,-330,{len:270,am:.95,sp:2}).k('blade',290,-330,{len:270,am:.95,sp:2,ph:1.6}).e(3,350,-90);
 o.g(200,-90).e(4,120);o.g(200,-90).e(2,150,-160).gem(40,-40,4);o.pit(560).k('gear',280,30,{r:130,n:4,sp:.6,w:84}).gem(210,-150,5,35,20).e(5,280,-210);
 o.g(320,60).pr(1,60).e(1,200).heart(290,-40);o.sp(110,60);o.pit(240).k('lift',120,-80,{ay:110,sp:1.1});o.g(380,-170).pr(0,120).e(3,150,-100).e(4,240).e(4,330);
 o.half();o.pit(640).k('glass',80,0,{per:2.8,ph:0}).k('glass',200,20,{per:2.8,ph:.34}).pl(320,0,80).k('glass',440,-30,{per:2.8,ph:0}).k('glass',560,0,{per:2.8,ph:.5}).k('blade',320,-330,{len:275,am:.8,sp:2.2}).e(5,200,-170);
 o.g(420,150).pr(0,330).e(1,160).e(1,340).e(2,250,-220);o.g(240,-100).k('blade',120,-320,{len:255,am:1,sp:2.3}).e(4,200);o.pit(700).k('gear',180,0,{r:115,n:4,sp:-.72,w:80}).k('gear',500,-60,{r:125,n:4,sp:.72,w:80}).e(5,340,-220).e(3,520,-250).gem(300,-160,4,30);
 o.g(320,-40).pr(1,250).e(5,140,-110).e(1,220).heart(40,-40);o.pit(380).k('lift',90,-20,{ay:80,sp:1.5}).k('lift',280,20,{ay:90,sp:1.5,ph:3.14}).k('blade',185,-340,{len:300,am:.7,sp:1.9});
 o.g(460,100).pr(0,60).e(4,160).e(2,260,-200).e(1,330).e(3,400,-100).heart(430,-40);return o.g(200).boss(1100)}

/* 敵25種とボス5体の動き。1つずつ、別の動きをする */
function*W(s){for(let t=0;t<s;t+=DT)yield}
const dxP=(e,w)=>w.P.x-e.x,dyP=(e,w)=>w.P.y-26-(e.y-e.h/2),face=(e,w)=>{e.f=w.P.x<e.x?-1:1},dist=(e,w)=>Math.hypot(dxP(e,w),dyP(e,w));
const shoot=(w,x,y,vx,vy,k,q={})=>w.sh.push({x,y,vx,vy,k,r:9,g:0,life:5,t:0,...q});
const aim=(e,w,v,x=e.x,y=e.y-e.h/2)=>{const a=Math.atan2(w.P.y-28-y,w.P.x-x);return[Math.cos(a)*v,Math.sin(a)*v,a]};
/* 歩く敵の足もと：重さ・壁・がけ */
function ground(e,w,g=GR){e.vy=Math.min(e.vy+g*DT,700);const S=w.L.sol,hw=e.w/2;let nx=e.x+e.vx*DT;e.wall=0;for(const s of S)if(nx+hw>s.x&&nx-hw<s.x+s.w&&e.y>s.y+3&&e.y-e.h<s.y+s.h){nx=e.x;e.wall=1}for(const g of w.G)if(g.t==='wall'&&g.hp>0&&nx+hw>g.x&&nx-hw<g.x+g.w&&e.y>g.y+3&&e.y-e.h<g.y+g.h){nx=e.x;e.wall=1}
 const gr=S.some(s=>!s.ceil&&nx>s.x+hw*.6&&nx<s.x+s.w-hw*.6&&Math.abs(s.y-e.y)<4);e.edge=0;if(e.gr&&!gr&&!e.jump){nx=e.x;e.edge=1}e.x=nx;let ny=e.y+e.vy*DT;e.gr=0;for(const s of S)if(!s.ceil&&e.x+hw*.6>s.x&&e.x-hw*.6<s.x+s.w&&e.y<=s.y+4&&ny>=s.y){ny=s.y;e.vy=0;e.gr=1;e.jump=0}e.y=ny}
function*tele(e,w,s,kind){e.st='tele';e.tt=0;ev(w,'tele',e.x,e.y-e.h/2,kind);for(let t=0;t<s;t+=DT){e.tt=t/s;yield}e.st=''}
const patrol=(e,v)=>{if(e.wall||e.edge)e.f*=-1;e.vx=e.f*v};
const wave=(w,x,y,f,v=250,k='wave')=>shoot(w,x,y-13,f*v,0,k,{r:15,life:1.5,gnd:y,solid:1});
const ED={
11:{hp:2,w:44,h:46,dw:74,gr:1,*ai(e,w){while(1){for(let t=0;t<1.6;t+=DT){patrol(e,42);yield}if(Math.abs(dxP(e,w))<260){face(e,w);e.vx=0;yield*tele(e,w,.42);e.vy=-520;e.jump=1;e.vx=clamp(dxP(e,w)*1.3,-170,170);yield*W(.1);while(!e.gr)yield;e.sq=1;for(const a of[-1,0,1])shoot(w,e.x,e.y-20,a*80,-190-Math.abs(a)*-50,'spore',{g:240,life:2.2});e.vx=0;yield*W(.7)}}}},
12:{hp:2,w:46,h:38,dw:92,fly:1,flap:1,*ai(e,w){const hx=e.x,hy=e.y;while(1){for(let t=0;t<1.3||dist(e,w)>330;t+=DT){e.x+=((hx+Math.sin(e.t*.9)*70)-e.x)*DT*2;e.y+=((hy+Math.sin(e.t*2.3)*26)-e.y)*DT*2;face(e,w);yield}yield*tele(e,w,.5);const tx=w.P.x,ty=w.P.y-8,x0=e.x,y0=e.y;for(let t=0;t<1;t+=DT*1.25){const k=t;e.x=lerp(x0,x0+(tx-x0)*2,k);e.y=y0+(ty-y0)*Math.sin(k*Math.PI);if((t*14|0)%3===0&&!w.bot&&Math.random()<.2)ev(w,'dust',e.x,e.y-20);yield}yield*W(.4)}}},
13:{hp:3,w:62,h:46,dw:112,gr:1,*ai(e,w){while(1){patrol(e,60);if(Math.abs(dxP(e,w))<330&&Math.abs(dyP(e,w))<90){face(e,w);e.vx=0;yield*tele(e,w,.5);for(let t=0;t<.85&&!e.wall&&!e.edge;t+=DT){e.vx=e.f*430;e.st='run';yield}e.st='';for(let t=0;t<.75;t+=DT){e.vx*=.9;yield}}yield}}},
14:{hp:3,w:52,h:50,dw:104,fly:1,thread:1,*ai(e,w){const y0=e.y,fl=w.L.sol.reduce((a,s)=>!s.ceil&&e.x>s.x&&e.x<s.x+s.w?Math.min(a,s.y):a,900);e.y0=y0;while(1){e.y+=(y0+Math.sin(e.t*1.4)*10-e.y)*DT*2;if(Math.abs(dxP(e,w))<78&&w.P.y>e.y){yield*tele(e,w,.34);let v=0;while(e.y<fl-6){v+=1500*DT;e.y+=v*DT;yield}e.y=fl-6;e.sq=1;ev(w,'thud',e.x,e.y);yield*W(.8);while(e.y>y0+4){e.y-=110*DT;yield}}yield}}},
15:{hp:3,w:44,h:58,dw:84,gr:1,*ai(e,w){while(1){yield*W(1.2);if(dist(e,w)<430){face(e,w);yield*tele(e,w,.5);const T=.95,d=dxP(e,w);shoot(w,e.x+e.f*20,e.y-50,clamp(d/T,-380,380),clamp((w.P.y-20-(e.y-50))/T,-300,200)-.5*820*T,'seed',{g:820,r:10});e.sq=.7;yield*W(.5)}}}},
21:{hp:2,w:42,h:54,dw:80,fly:1,*ai(e,w){const x0=e.x,y0=e.y;let n=0;while(1){for(let t=0;t<2.1;t+=DT){e.y=y0+Math.sin(e.t*1.1)*55;e.x=x0+Math.sin(e.t*.5)*26;yield}if(dist(e,w)<420){yield*tele(e,w,.55,'zap');e.zap=1;ev(w,'zap',e.x,e.y-28);yield*W(.75);e.zap=0}}}},
22:{hp:4,w:64,h:52,dw:110,fly:1,*ai(e,w){while(1){const d=dist(e,w);if(d<380){face(e,w);const a=aim(e,w,72);e.vx+=(a[0]-e.vx)*DT*2;e.vy+=(a[1]-e.vy)*DT*2;fly(e,w);if(d<190){yield*tele(e,w,.5);const b=aim(e,w,430);for(let t=0;t<.55;t+=DT){e.vx=b[0]*(1-t);e.vy=b[1]*(1-t);fly(e,w);e.st='bite';yield}e.st='';for(let t=0;t<1;t+=DT){e.vx*=.94;e.vy*=.94;fly(e,w);yield}}}else e.y+=Math.sin(e.t*2)*.3;yield}}},
23:{hp:3,w:66,h:44,dw:100,gr:1,guard:1,*ai(e,w){while(1){for(let t=0;t<.9;t+=DT){if(Math.abs(dxP(e,w))<300)face(e,w);if(e.edge||e.wall)e.vx=0;else e.vx=Math.abs(dxP(e,w))<40?0:e.f*48;yield}if(Math.abs(dxP(e,w))<150&&Math.abs(dyP(e,w))<110){e.vx=0;e.guard=0;yield*tele(e,w,.5);e.st='bite';for(let t=0;t<.28;t+=DT){e.vx=e.f*380;yield}e.vx=0;e.st='';yield*W(.8);e.guard=1}}}},
24:{hp:2,w:36,h:60,dw:78,fly:1,*ai(e,w){const y0=e.y,x0=e.x;while(1){for(let t=0;t<1.5;t+=DT){face(e,w);const tx=clamp(w.P.x-e.f*210,x0-160,x0+160);e.x+=(tx-e.x)*DT*.9;e.y+=(y0+Math.sin(e.t*1.8)*36-e.y)*DT*2;yield}if(dist(e,w)<430){yield*tele(e,w,.35);for(let i=0;i<3;i++){const a=aim(e,w,185,e.x+e.f*26,e.y-48);shoot(w,e.x+e.f*26,e.y-48,a[0],a[1],'bubble',{r:11});e.sq=.5;yield*W(.2)}}}}},
25:{hp:4,w:60,h:34,dw:150,fly:1,eel:1,*ai(e,w){const x0=e.x;e.f=e.d||-1;e.out=0;while(1){e.hide=1;while(!((w.P.x-x0)*e.f>-30&&(w.P.x-x0)*e.f<230&&Math.abs(w.P.y-26-e.y)<110))yield;ev(w,'tele',e.x,e.y);for(let t=0;t<.45;t+=DT){e.out=8+Math.sin(t*50)*3;e.st='tele';e.x=x0+e.f*e.out;yield}e.st='bite';e.hide=0;for(let t=0;t<.2;t+=DT){e.out=lerp(10,125,t/.2);e.x=x0+e.f*e.out;yield}yield*W(.5);e.st='';while(e.out>2){e.out-=130*DT;e.x=x0+e.f*e.out;yield}yield*W(.9)}}},
31:{hp:2,w:46,h:46,dw:96,fly:1,flap:1,*ai(e,w){const x0=e.x,y0=e.y;while(1){for(let t=0;t<1.4||dist(e,w)>400;t+=DT){e.x+=(x0+Math.cos(e.t*1.3)*90-e.x)*DT*3;e.y+=(y0+Math.sin(e.t*2.6)*22-e.y)*DT*3;face(e,w);yield}yield*tele(e,w,.4);for(let k=0;k<2;k++){const a=e.x,b=e.y,tx=w.P.x+(w.P.x-a)*.9,ty=w.P.y-6;e.f=tx>a?1:-1;for(let t=0;t<1;t+=DT*1.15){e.x=lerp(a,tx,t);e.y=b+(ty-b)*Math.sin(Math.PI*t);yield}yield*W(.12)}for(let t=0;t<.9;t+=DT){e.x+=(x0-e.x)*DT*2;e.y+=(y0-e.y)*DT*2;yield}}}},
32:{hp:2,w:46,h:44,dw:82,fly:1,*ai(e,w){const y0=e.y;while(1){for(let t=0;t<1.3;t+=DT){face(e,w);e.y=y0+Math.sin(e.t*2)*20;yield}if(dist(e,w)<380){yield*tele(e,w,.5);e.st='blow';ev(w,'gust',e.x,e.y);for(let t=0;t<1.25;t+=DT){const d=dxP(e,w)*e.f;if(d>0&&d<340&&Math.abs(dyP(e,w))<120)w.P.vx+=e.f*1500*DT*(1-d/420);if(t%.42<DT)shoot(w,e.x+e.f*24,e.y-20,e.f*230,(t-.6)*90,'gale',{r:12,life:1.7});yield}e.st=''}}}},
33:{hp:3,w:42,h:62,dw:86,gr:1,*ai(e,w){while(1){while(Math.abs(dxP(e,w))>380){if(e.gr){e.vy=-260;e.jump=1;e.vx=0}yield}for(let i=0;i<2;i++){face(e,w);e.vy=-330;e.jump=1;e.vx=e.f*95;yield;while(!e.gr)yield;e.vx=0;e.sq=.8;yield*W(.22)}yield*tele(e,w,.35);face(e,w);e.vy=-760;e.jump=1;yield;while(e.vy<0){e.vx=clamp(dxP(e,w)*1.8,-210,210);yield}e.st='open';while(!e.gr){e.vy=Math.min(e.vy,Math.abs(dxP(e,w))<26?520:85);e.vx=clamp(dxP(e,w)*2,-130,130);yield}e.st='';e.vx=0;e.sq=1;yield*W(.6)}}},
34:{hp:3,w:54,h:54,dw:88,gr:1,spin:1,*ai(e,w){while(1){const see=Math.abs(dxP(e,w))<300&&Math.abs(dyP(e,w))<80;const v=see?290:130;if(e.wall||e.edge){e.f*=-1;e.vx=0;ev(w,'dust',e.x,e.y);yield*W(.3)}e.vx+=(e.f*v-e.vx)*DT*3;if(Math.random()<.04)shoot(w,e.x-e.f*22,e.y-14,-e.f*30,-90,'fire',{g:300,life:.7,r:8});yield}}},
35:{hp:4,w:46,h:62,dw:124,gr:1,*ai(e,w){while(1){const d=Math.abs(dxP(e,w));if(d<360&&Math.abs(dyP(e,w))<100){face(e,w);if(d>120){e.vx=e.edge?0:e.f*105;yield;continue}e.vx=0;yield*tele(e,w,.38);e.st='thrust';ev(w,'swing',e.x,e.y,5);for(let t=0;t<.24;t+=DT){e.vx=e.f*300;yield}e.vx=0;yield*W(.2);e.st='';if(Math.random()<.5){e.vx=-e.f*260;e.vy=-250;e.jump=1;yield*W(.45);e.vx=0}yield*W(.55)}else patrol(e,45);yield}}},
41:{hp:2,w:40,h:42,dw:76,fly:1,*ai(e,w){const x0=e.x,y0=e.y;let a=0;while(1){for(let t=0;t<2;t+=DT){a+=DT*1.7;e.x=x0+Math.cos(a)*74;e.y=y0+Math.sin(a)*48;face(e,w);yield}if(dist(e,w)<400){yield*tele(e,w,.5);for(let i=0;i<6;i++){const b=i*TAU/6+a;shoot(w,e.x,e.y-20,Math.cos(b)*165,Math.sin(b)*165,'snow',{life:2.4,r:8})}e.sq=1;yield*W(.3)}}}},
42:{hp:3,w:58,h:40,dw:92,gr:1,spiky:1,*ai(e,w){while(1){for(let t=0;t<1.2;t+=DT){patrol(e,52);yield}if(Math.abs(dxP(e,w))<300){e.vx=0;yield*tele(e,w,.55);for(let i=-2;i<=2;i++)shoot(w,e.x+i*8,e.y-34,i*105,-430+Math.abs(i)*40,'spike',{g:760,life:2.4,r:8});e.sq=1;e.spiky=0;yield*W(1.3);e.spiky=1}}}},
43:{hp:3,w:50,h:48,dw:98,gr:1,*ai(e,w){while(1){while(Math.abs(dxP(e,w))>420)yield;face(e,w);yield*tele(e,w,.3);const far=Math.abs(dxP(e,w))>150;e.vy=far?-560:-760;e.jump=1;e.vx=clamp(dxP(e,w)*(far?1.5:1.05),-330,330);yield;while(!e.gr){if(e.wall)e.vx=0;yield}e.vx=0;e.sq=1;ev(w,'thud',e.x,e.y);if(!far)for(const f of[-1,1])wave(w,e.x+f*20,e.y,f,170,'ice');yield*W(.55)}}},
44:{hp:7,w:70,h:78,dw:126,gr:1,heavy:1,*ai(e,w){while(1){const d=Math.abs(dxP(e,w));if(d<340&&Math.abs(dyP(e,w))<130){face(e,w);e.vx=e.edge||d<70?0:e.f*46;if(d<130||Math.random()<.006){e.vx=0;yield*tele(e,w,.72);e.sq=1;e.st='slam';ev(w,'slam',e.x+e.f*40,e.y);for(const f of[-1,1])wave(w,e.x+f*44,e.y,f,270,'ice');yield*W(.9);e.st=''}}else e.vx=0;yield}}},
45:{hp:3,w:40,h:68,dw:92,fly:1,*ai(e,w){const x0=e.x,y0=e.y;while(1){for(let t=0;t<.9;t+=DT){face(e,w);e.y+=Math.sin(e.t*2)*.3;yield}if(dist(e,w)<460){yield*tele(e,w,.45);const a=aim(e,w,1)[2];for(const b of[-.28,0,.28])shoot(w,e.x+e.f*18,e.y-44,Math.cos(a+b)*250,Math.sin(a+b)*250,'ice',{r:9,life:2.6});yield*W(.45);for(let t=0;t<.3;t+=DT){e.al=1-t/.3;yield}e.gone=1;yield*W(.45);e.x=clamp(w.P.x+(Math.random()<.5?-1:1)*(150+Math.random()*60),x0-260,x0+260);e.y=clamp(w.P.y-30-Math.random()*60,y0-90,y0+90);e.gone=0;ev(w,'warp',e.x,e.y-34);for(let t=0;t<.3;t+=DT){e.al=t/.3;yield}e.al=1}}}},
51:{hp:4,w:48,h:70,dw:116,gr:1,guard:1,*ai(e,w){while(1){const d=Math.abs(dxP(e,w));if(d<330&&Math.abs(dyP(e,w))<110){face(e,w);if(d>88){e.vx=e.edge?0:e.f*72;yield;continue}e.vx=0;e.guard=0;for(let i=0;i<2;i++){yield*tele(e,w,i?.26:.45);e.st='thrust';ev(w,'swing',e.x,e.y,5);for(let t=0;t<.22;t+=DT){e.vx=e.f*230;yield}e.vx=0;e.st='';yield*W(.1)}yield*W(.75);e.guard=1}else patrol(e,34);yield}}},
52:{hp:3,w:54,h:50,dw:112,fly:1,*ai(e,w){e.stone=1;while(dist(e,w)>250)yield;yield*tele(e,w,.5);e.stone=0;e.flapOn=1;ev(w,'shatter',e.x,e.y-20);while(1){const s=w.P.x<e.x?-1:1;for(let t=0;t<1.1;t+=DT){face(e,w);const tx=w.P.x-s*170,ty=w.P.y-150;e.x+=(tx-e.x)*DT*2.2;e.y+=(ty-e.y)*DT*2.2;yield}yield*tele(e,w,.32);const a=aim(e,w,460);for(let t=0;t<.62;t+=DT){e.x+=a[0]*DT;e.y+=a[1]*DT;yield}for(let t=0;t<.5;t+=DT){e.y-=130*DT;yield}}}},
53:{hp:3,w:44,h:58,dw:86,fly:1,*ai(e,w){const y0=e.y,x0=e.x;while(1){for(let t=0;t<1.7;t+=DT){face(e,w);e.x+=clamp(dxP(e,w),-1,1)*24*DT*(Math.abs(e.x-x0)<150?1:-1);e.y=y0+Math.sin(e.t*1.5)*16;yield}if(dist(e,w)<430){yield*tele(e,w,.5);const a=aim(e,w,130,e.x,e.y-54);shoot(w,e.x,e.y-54,a[0],a[1],'soul',{r:12,hom:1.7,life:3.6});e.sq=.7}}}},
54:{hp:2,w:42,h:46,dw:76,gr:1,*ai(e,w){while(1){if(Math.abs(dxP(e,w))<290&&Math.abs(dyP(e,w))<120){face(e,w);e.st='fuse';ev(w,'fuse',e.x,e.y);for(let t=0;t<1.7;t+=DT){e.tt=t/1.7;if(e.gr&&!e.kick)e.vx=e.edge||e.wall?0:e.f*150;if(!e.kick&&Math.abs(dxP(e,w))>12)face(e,w);if(Math.abs(dxP(e,w))<34&&Math.abs(dyP(e,w))<40&&!e.kick)break;yield}ev(w,'boom',e.x,e.y-22);w.booms.push({x:e.x,y:e.y-22,r:92,t:0});e.hp=0;e.self=1;return}patrol(e,30);yield}}},
55:{hp:3,w:52,h:44,dw:88,fly:1,*ai(e,w){const y0=e.y,x0=e.x;while(1){for(let t=0;t<1.1;t+=DT){face(e,w);e.x+=(x0+Math.sin(e.t*.8)*60-e.x)*DT*2;e.y+=(y0+Math.sin(e.t*2.2)*24-e.y)*DT*2;yield}if(dist(e,w)<400){yield*tele(e,w,.4);const a=aim(e,w,1)[2];for(let i=0;i<4;i++){shoot(w,e.x+e.f*14,e.y-22,Math.cos(a+(i-1.5)*.2)*215,Math.sin(a+(i-1.5)*.2)*215,'rune',{r:9,life:2.4});yield*W(.09)}yield*W(.5);if(dist(e,w)<330){yield*tele(e,w,.35);const b=aim(e,w,400);e.st='bite';for(let t=0;t<.5;t+=DT){e.x+=b[0]*DT;e.y+=b[1]*DT;yield}e.st='';yield*W(.4)}}}}}};
function fly(e,w){const nx=e.x+e.vx*DT,ny=e.y+e.vy*DT,hw=e.w/2,hit=(x,y)=>w.L.sol.some(s=>x+hw>s.x&&x-hw<s.x+s.w&&y>s.y&&y-e.h<s.y+s.h);if(!hit(nx,e.y))e.x=nx;else e.vx*=-.5;if(!hit(e.x,ny))e.y=ny;else e.vy*=-.5}
/* ---- ボス ---- */
const A0=(e,w)=>w.L.ar[0]+70,A1=(e,w)=>w.lk[1]-70,FY=w=>w.L.ay;
function*go(e,x,y,s){const a=e.x,b=e.y;for(let t=0;t<s;t+=DT){const k=sm(0,s,t);e.x=lerp(a,x,k);e.y=lerp(b,y,k);yield}e.x=x;e.y=y}
const pick=(e,L)=>{let r;do r=L[Math.random()*L.length|0];while(r===e.last&&L.length>1);return e.last=r};
const BD={
1:{n:'月角の大鹿',hp:28,w:110,h:120,dw:240,gr:1,*ai(e,w){yield*W(.8);while(1){const m=e.hp<12,c=pick(e,[1,2,3]);face(e,w);
 if(c===1)for(let i=0;i<(m?3:2);i++){face(e,w);yield*tele(e,w,m?.68:.88);e.st='run';ev(w,'roar',e.x,e.y);const to=e.f>0?A1(e,w):A0(e,w);while((to-e.x)*e.f>0){e.vx=e.f*(m?480:410);if(Math.random()<.2)ev(w,'dust',e.x,e.y);yield}e.vx=0;e.st='';e.sq=.6;ev(w,'slam',e.x+e.f*40,e.y);yield*W(.8)}
 else if(c===2){yield*tele(e,w,.78);e.st='x';e.vy=-860;e.jump=1;e.vx=clamp(dxP(e,w)*.8,-340,340);yield;while(!e.gr)yield;e.vx=0;e.st='';e.sq=1;ev(w,'slam',e.x,e.y);for(const f of[-1,1]){wave(w,e.x+f*50,e.y,f,235,'root');if(m)wave(w,e.x+f*20,e.y,f,190,'root')}yield*W(.9)}
 else{e.st='x';yield*tele(e,w,.7);e.st='x';const n=m?9:7,o=Math.random()*40;for(let i=0;i<n;i++){const x=A0(e,w)-30+o+i*(A1(e,w)-A0(e,w)+40)/n;w.col.push({x,t:0,d:1+i%2*.5,k:'moon'})}yield*W(2.4);e.st=''}yield*W(m?.75:1.05)}}},
2:{n:'沈み都の竜',hp:38,w:92,h:74,dw:0,fly:1,snake:1,*ai(e,w){e.tr=[];const Y=FY(w);while(1){const m=e.hp<19,c=pick(e,[1,2,3]);const fr=(k)=>{const p=[A0(e,w)-160,A1(e,w)+160];return p[k]};
 if(c===1){const s=e.x<(A0(e,w)+A1(e,w))/2?1:-1;e.f=s;const y=w.P.y-10;yield*glide(e,s>0?fr(0):fr(1),y-60,1.1);yield*tele(e,w,.45);const x0=e.x;const v=m?560:470;for(let t=0;Math.abs(e.x-x0)<fr(1)-fr(0);t+=DT){e.x+=s*v*DT;e.y=y+Math.sin(t*4.4)*(m?95:70);yield}}
 else if(c===2){yield*glide(e,w.P.x<(A0(e,w)+A1(e,w))/2?A1(e,w)-60:A0(e,w)+60,Y-190,1.2);face(e,w);yield*tele(e,w,.7);e.st='x';const a=aim(e,w,1)[2];for(let i=0;i<(m?16:11);i++){const b=a+Math.sin(i*.9)*.55;shoot(w,e.x+e.f*50,e.y-30,Math.cos(b)*(210+i%3*40),Math.sin(b)*(210+i%3*40),'bubble',{r:12,life:4});ev(w,'zap',e.x,e.y);yield*W(.11)}e.st='';yield*W(.5)}
 else{for(let i=0;i<(m?3:2);i++){const x=w.P.x;yield*glide(e,x,Y-420,.8);w.col.push({x,t:0,d:.5,k:'dive',q:1});yield*W(.45);e.st='x';e.dir=1;while(e.y<Y-6){e.y+=760*DT;yield}ev(w,'slam',e.x,Y);for(const f of[-1,1])wave(w,e.x+f*30,Y,f,240,'wave');e.st='';yield*W(.45);e.dir=0}}
 yield*glide(e,lerp(A0(e,w),A1(e,w),.2+Math.random()*.6),Y-130-Math.random()*90,m?.8:1.15);yield*W(m?.3:.65)}}},
3:{n:'風の大天狗',hp:38,w:74,h:112,dw:230,fly:1,flapB:1,*ai(e,w){const Y=FY(w);while(1){const m=e.hp<19,c=pick(e,[1,2,3]);face(e,w);
 if(c===1){yield*go(e,clamp(w.P.x-e.f*300,A0(e,w),A1(e,w)),Y-150,.8);face(e,w);for(let k=0;k<(m?3:2);k++){yield*tele(e,w,.45);e.st='x';const a=aim(e,w,1)[2],n=m?6:5;for(let i=0;i<n;i++)shoot(w,e.x+e.f*50,e.y-60,Math.cos(a+(i-(n-1)/2)*.19)*330,Math.sin(a+(i-(n-1)/2)*.19)*330,'feather',{r:9,life:3});ev(w,'swing',e.x,e.y,3);yield*W(.38);e.st=''}}
 else if(c===2){yield*go(e,e.x<w.P.x?A0(e,w)+20:A1(e,w)-20,Y-20,.7);face(e,w);yield*tele(e,w,.6);e.st='x';ev(w,'gust',e.x,e.y);for(let i=0;i<(m?3:2);i++){shoot(w,e.x+e.f*40,Y-46,e.f*(190+i*45),0,'tornado',{r:26,life:5,solid:1,tall:1});yield*W(.62)}e.st='';yield*W(.4)}
 else for(let i=0;i<(m?3:2);i++){yield*go(e,clamp(w.P.x+(Math.random()<.5?-1:1)*230,A0(e,w),A1(e,w)),Y-250,.55);face(e,w);yield*tele(e,w,.56);const a=aim(e,w,600);e.st='dive';let t=0;while(e.y<Y-2&&t<.8){t+=DT;e.x=clamp(e.x+a[0]*DT,A0(e,w)-20,A1(e,w)+20);e.y=Math.min(Y-2,e.y+Math.max(a[1],260)*DT);yield}ev(w,'slam',e.x,Y);if(m)for(const f of[-1,1])wave(w,e.x,Y,f,260,'gale');e.st='';yield*W(.62)}
 yield*W(m?.3:.6)}}},
4:{n:'氷の女王',hp:40,w:66,h:122,dw:230,fly:1,*ai(e,w){const Y=FY(w);const warp=function*(x,y){for(let t=0;t<.25;t+=DT){e.al=1-t/.25;yield}e.gone=1;ev(w,'warp',e.x,e.y-60);yield*W(.25);e.x=clamp(x,A0(e,w),A1(e,w));e.y=y;e.gone=0;face(e,w);ev(w,'warp',e.x,e.y-60);for(let t=0;t<.25;t+=DT){e.al=t/.25;yield}e.al=1};while(1){const m=e.hp<20,c=pick(e,[1,2,3,4]);
 if(c===1){yield*warp((A0(e,w)+A1(e,w))/2,Y-150);yield*tele(e,w,.55);e.st='x';const n=9,gap=1+Math.random()*7|0;for(let r=0;r<(m?2:1);r++){const g=(gap+r*4)%n;for(let i=0;i<n;i++)if(i!==g&&i!==g+1)w.col.push({x:lerp(A0(e,w)-30,A1(e,w)+30,i/(n-1)),t:0,d:.85,k:'ice'});ev(w,'crack',e.x,e.y);yield*W(1.35)}e.st=''}
 else if(c===2){yield*warp(w.P.x-w.P.f*240,Y-90);for(let i=0;i<(m?5:3);i++){yield*tele(e,w,.3);const a=aim(e,w,470,e.x+e.f*36,e.y-90);shoot(w,e.x+e.f*36,e.y-90,a[0],a[1],'lance',{r:11,life:2.5});ev(w,'swing',e.x,e.y,2);face(e,w);yield*W(.16)}}
 else if(c===3){yield*warp(w.P.x<(A0(e,w)+A1(e,w))/2?A1(e,w):A0(e,w),Y-8);yield*tele(e,w,.6);e.st='x';ev(w,'slam',e.x,Y);for(let i=1;i<14;i++){const x=e.x+e.f*i*72;if(x>A0(e,w)-50&&x<A1(e,w)+50)w.col.push({x,t:0,d:.4,k:'spire',y:Y});yield*W(m?.085:.115)}e.st=''}
 else{yield*warp(w.P.x+(Math.random()<.5?-190:190),Y-130);yield*tele(e,w,.6);for(let r=0;r<(m?3:2);r++){const o=Math.random()*3;for(let i=0;i<10;i++){const b=i*TAU/10+o;shoot(w,e.x,e.y-60,Math.cos(b)*190,Math.sin(b)*190,'snow',{r:9,life:3.2})}ev(w,'zap',e.x,e.y);yield*W(.55)}}
 yield*W(m?.35:.75)}}},
5:{n:'影の王',hp:44,w:72,h:124,dw:260,gr:1,*ai(e,w){const Y=FY(w);const slash=function*(t0,v,reach){face(e,w);yield*tele(e,w,t0);e.st='x';e.slash=.24;e.rc=reach;ev(w,'swing',e.x,e.y,3);for(let t=0;t<.24;t+=DT){e.vx=e.f*v;yield}e.vx=0;yield*W(.12);e.st=''};
 while(1){const m=e.hp<22,c=pick(e,m?[1,2,3,4,5]:[1,2,3]);if(m&&!e.ph2){e.ph2=1;e.inv=1.6;ev(w,'roar',e.x,e.y);e.st='x';yield*W(1.3);e.st=''}
 if(c===1){for(let t=0;t<1.2&&Math.abs(dxP(e,w))>150;t+=DT){face(e,w);e.vx=e.f*150;yield}e.vx=0;yield*slash(.68,380,126);yield*slash(.52,370,126);if(m)yield*slash(.58,480,132)}
 else if(c===2){face(e,w);yield*tele(e,w,.6);for(let i=0;i<(m?3:2);i++){e.st='x';e.sq=.7;ev(w,'slam',e.x+e.f*60,Y);wave(w,e.x+e.f*70,Y,e.f,i%2?240:330,'shadow');yield*W(.5);e.st='';yield*W(.12)}}
 else if(c===3){for(let t=0;t<.3;t+=DT){e.al=1-t/.3;yield}e.gone=1;yield*W(.4);e.x=clamp(w.P.x-w.P.f*110,A0(e,w),A1(e,w));e.gone=0;face(e,w);ev(w,'warp',e.x,e.y-60);for(let t=0;t<.2;t+=DT){e.al=t/.2;yield}e.al=1;yield*slash(.62,260,126)}
 else if(c===4){yield*tele(e,w,.6);const n=7;for(let r=0;r<2;r++){for(let i=0;i<n;i++)w.col.push({x:lerp(A0(e,w),A1(e,w),(i+r*.5)/(n-.5)),t:0,d:.8,k:'light'});yield*W(1.05)}}
 else{yield*tele(e,w,.5);for(let i=0;i<8;i++){const b=-Math.PI*(i+.5)/8;shoot(w,e.x,e.y-70,Math.cos(b)*160,Math.sin(b)*160,'soul',{r:12,hom:1.25,life:3.4});yield*W(.07)}yield*W(.6)}
 yield*W(m?.38:.72)}}}};
function*glide(e,x,y,s){const a=e.x,b=e.y,d=x-a;if(Math.abs(d)>20)e.f=d>0?1:-1;for(let t=0;t<s;t+=DT){const k=sm(0,s,t);e.x=lerp(a,x,k);e.y=lerp(b,y,k)+Math.sin(k*Math.PI*2)*34;yield}}
const newE=(o,w,boss)=>{const d=boss?BD[o.t]:ED[o.t],e={T:o.t,x:o.x,y:o.y,x0:o.x,vx:0,vy:0,f:-1,hp:d.hp,mhp:d.hp,w:d.w,h:d.h,d:o.d,D:d,t:Math.random()*5,inv:0,fl:0,st:'',sq:0,rot:0,al:1,boss,guard:d.guard,spiky:d.spiky,gr:d.gr,kb:0};e.g=d.ai(e,w);return e};
function hitE(w,e,d,dir,down){if(e.inv>0||e.gone||e.dead)return 0;if(e.stone||e.guard&&!down&&dir===-e.f){ev(w,'clang',e.x-dir*-1*e.w/2,e.y-e.h*.6);e.inv=.18;w.P.vx=-dir*170;return 1}
 if(down&&e.spiky){hurt(w,1,e.x);return 0}
 e.hp-=d;e.inv=e.boss?.12:.16;e.fl=1;ev(w,'hit',e.x-dir*e.w*.25,e.y-e.h*.55,d);if(!e.boss&&!e.D.heavy){e.kb=dir*(e.D.gr?150:110)}if(e.T===54&&e.st==='fuse'){e.vx=dir*520;e.vy=-260;e.jump=1;e.kick=1;e.hp=Math.max(1,e.hp)}
 if(e.hp<=0){e.dead=1;ev(w,e.boss?'bossdown':'kill',e.x,e.y-e.h/2,e)}return 1}
function stepE(w){const P=w.P,L=w.L;for(const e of w.E){if(e.dead)continue;e.t+=DT;e.inv=Math.max(0,e.inv-DT);e.fl=Math.max(0,e.fl-DT*7);if(e.sq)e.sq=Math.max(0,e.sq-DT*3);if(!e.boss&&Math.abs(e.x-P.x)>900)continue;const stun=w.stun>0&&!e.boss;
  const ox=e.x;if(!stun){e.g.next();if(e.self){e.dead=1;ev(w,'kill',e.x,e.y-e.h/2,e);continue}}else e.vx=0;if(e.kb){const k=e.kb*DT;if(!L.sol.some(s=>e.x+k+e.w/2>s.x&&e.x+k-e.w/2<s.x+s.w&&e.y>s.y+4&&e.y-e.h<s.y+s.h)&&!(e.D.gr&&!L.sol.some(s=>e.x+k>s.x&&e.x+k<s.x+s.w&&Math.abs(s.y-e.y)<60)))e.x+=k;e.kb*=.86;if(Math.abs(e.kb)<8)e.kb=0}
  if(e.D.gr)ground(e,w,e.T===33&&e.st==='open'?500:GR);if(e.boss&&w.lk)e.x=clamp(e.x,w.lk[0]-260,w.lk[1]+260);
  if(e.D.snake){e.tr.unshift([e.x,e.y-37]);if(e.tr.length>120)e.tr.pop()}
  if(e.gone||P.dead)continue;
  /* 剣 */
  if(atOn(P)&&!w.hit.has(e)){const r=reach(P);if(e.x+e.w/2>r.x&&e.x-e.w/2<r.x+r.w&&e.y>r.y&&e.y-e.h<r.y+r.h){w.hit.add(e);const dn=P.dn===2,ok=hitE(w,e,P.an===3&&!dn?2:1,dn?0:P.f,dn);if(dn){P.vy=-590;P.dn=0;P.jn=1;P.dok=1;P.inv=Math.max(P.inv,.18);w.hit=new Set}else if(ok&&!P.gr&&!L.water)P.vy=Math.min(P.vy,-60)}}
  /* ふれたら痛い */
  if(stun||e.hide||e.stone||e.al<.6||e.dead||e.boss&&(!e.st||e.st==='tele'))continue;const g=e.boss?.72:.8;let hw=e.w/2*g,hh=e.h*g,x=e.x;if(e.zap){hw+=30;hh+=40}if(e.st==='thrust'){x+=e.f*38;hw+=30}if(e.slash>0){e.slash-=DT;x+=e.f*70;hw=e.rc/2+20}
  if(Math.abs(P.x-x)<hw+9&&P.y>e.y-hh&&P.y-PH*.85<e.y)hurt(w,1,e.x)}
 w.E=w.E.filter(e=>!e.dead);
 for(const s of w.sh){s.t+=DT;s.vy+=s.g*DT;if(s.hom){const a=Math.atan2(P.y-28-s.y,P.x-s.x),v=Math.hypot(s.vx,s.vy)||1,b=Math.atan2(s.vy,s.vx);let d=a-b;d=Math.atan2(Math.sin(d),Math.cos(d));const c=b+clamp(d,-s.hom*DT,s.hom*DT);s.vx=Math.cos(c)*v;s.vy=Math.sin(c)*v}s.x+=s.vx*DT;s.y+=s.vy*DT;if(s.t>s.life)s.dead=1;
  if(s.gnd){if(!L.sol.some(q=>!q.ceil&&s.x>q.x&&s.x<q.x+q.w&&Math.abs(q.y-s.gnd)<3))s.dead=1}else if(s.t>.08&&!s.tall&&L.sol.some(q=>s.x>q.x&&s.x<q.x+q.w&&s.y>q.y+3&&s.y<q.y+q.h)){s.dead=1;ev(w,'puff',s.x,s.y,s.k)}
  if(!s.solid&&!s.dead&&atOn(P)){const r=reach(P);if(s.x+s.r>r.x&&s.x-s.r<r.x+r.w&&s.y+s.r>r.y&&s.y-s.r<r.y+r.h){s.dead=1;ev(w,'cut',s.x,s.y,s.k)}}
  if(!s.dead&&!P.dead&&Math.hypot(Math.max(0,Math.abs(s.x-P.x)-7),Math.max(0,Math.abs(s.y-(P.y-27))-(s.tall?46:20)))<s.r*.85)if(hurt(w,1,s.x)&&!s.solid)s.dead=1}
 w.sh=w.sh.filter(s=>!s.dead);
 for(const c of w.col){c.t+=DT;if(!c.f&&c.t>=c.d){c.f=1;ev(w,c.k==='ice'?'shatter':'zap',c.x,FY(w))}if(!c.q&&c.t>c.d&&c.t<c.d+.3&&Math.abs(P.x-c.x)<(c.k==='spire'?26:24)&&(c.k!=='spire'||P.y>FY(w)-86))hurt(w,1,c.x)}w.col=w.col.filter(c=>c.t<c.d+.55);
 for(const b of w.booms){if(b.t===0&&Math.hypot(P.x-b.x,P.y-27-b.y)<b.r)hurt(w,2,b.x);if(b.t===0)for(const e of w.E)if(!e.dead&&Math.hypot(e.x-b.x,e.y-e.h/2-b.y)<b.r+10)hitE(w,e,3,e.x<b.x?-1:1,1);b.t+=DT}w.booms=w.booms.filter(b=>b.t<.5)}
/* 1面ぶんの世界 */
function world(s,hp){const L=build(s),w={L,s,t:0,G:L.G,P:newP(90,538,hp),E:[],sh:[],col:[],booms:[],ev:[],hit:new Set,stun:0,lk:null,gems:0};w.E=L.E.map(o=>newE(o,w));return w}
function tick(w,I){step(w,I);stepE(w);const P=w.P,L=w.L;for(const i of L.it)if(!i.got&&Math.abs(i.x-P.x)<26&&Math.abs(i.y-(P.y-27))<40){i.got=1;if(i.k==='h'){P.hp=Math.min(w.mh||5,P.hp+1);ev(w,'heart',i.x,i.y)}else{w.gems++;ev(w,'gem',i.x,i.y)}}
 if(!w.lk&&!w.done&&P.x>L.ar[0]+150){w.lk=[...L.ar];L.it.push({k:'h',x:P.x+60,y:P.gr?P.y-34:L.ay-40});const b=newE({t:w.s,x:L.ar[1]-170,y:L.ay-(BD[w.s].fly?150:0)},w,1);w.B=b;w.E=w.E.filter(e=>e.x>L.ar[0]-100);w.E.push(b);w.sh=[];ev(w,'boss',b.x,b.y,b)}
 const DQ=w.s===5?[.7,.4]:[.5];if(w.B&&!w.B.dead&&(w.dr|0)<DQ.length&&w.B.hp<=w.B.mhp*DQ[w.dr|0]){w.dr=(w.dr|0)+1;L.it.push({k:'h',x:(L.ar[0]+L.ar[1])/2,y:L.ay-(BD[w.s].fly?70:46)});ev(w,'drop',(L.ar[0]+L.ar[1])/2,L.ay-50)}
 if(w.B&&w.B.dead&&!w.done){w.done=.001;w.sh=[];w.col=[]}if(w.done)w.done+=DT}

/* 見た目：背景・地面・しかけ・人と敵・光の粒 */
const IM={};let ZU={};
/* 光の粒の絵は計算で作る（うすい所がざらつかないように） */
const FX=(()=>{const N=512,S=128,d=new Uint8Array(N*N*4),h=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)},fb=(x,y)=>n(x,y)*.5+n(x*2,y*2)*.27+n(x*4,y*4)*.15+n(x*8,y*8)*.08;
const f=[(x,y,r)=>Math.pow(Math.max(0,1-r),2.4),(x,y,r)=>sm(.95,.8,r),(x,y,r)=>Math.exp(-Math.pow((r-.8)*16,2))+Math.exp(-Math.pow((r-.74)*7,2))*.3,(x,y,r)=>Math.max(0,1-r)*(.012/(Math.abs(x)*Math.abs(y)*3+.012))*Math.pow(1-Math.min(1,r),.6),
 (x,y,r)=>sm(1,.0,Math.abs(y)*1.02)*sm(1,.3,Math.abs(x)),(x,y,r)=>sm(1,.15,r)*fb(x*3+9,y*3+4)*1.5,(x,y)=>{const a=Math.abs(y)/(.52*(1-x*x)+.001);return sm(1,.86,a)*(Math.abs(y)<.03?.7:1)},(x,y)=>{const w=.42*(1-x*x)*(1.1+x*.5),a=Math.abs(y+.1*x)/(w+.001);return sm(1,.8,a)*(.75+.25*x)},
 (x,y,r)=>{const a=Math.atan2(y,x);let v=0;for(let i=0;i<3;i++){const b=a-i*Math.PI/3,px=Math.abs(Math.cos(b)*r),py=Math.abs(Math.sin(b)*r);v=Math.max(v,sm(.07,.02,py)*(px<.9?1:0),sm(.06,.02,Math.abs(py-Math.abs(px-.5)*.8))*(px>.5&&px<.78?1:0))}return v},(x,y,r)=>Math.exp(-Math.pow((r-.82)*14,2))*.9+sm(.9,.2,r)*.13+Math.exp(-(Math.pow(x+.35,2)+Math.pow(y+.4,2))*40),
 (x,y)=>{const c=y+.12*x*x,a=Math.abs(c)/(.3*Math.sqrt(Math.max(0,1-x*x))+.001);return sm(1,.85,a)*(Math.abs(c)<.03?1:.62+.25*Math.sin((x-Math.abs(c))*46))},(x,y)=>{const a=Math.abs(x)*1.7+Math.abs(y)*.9;return sm(.9,.82,a)*(.55+.45*(x>0?1:.4))},(x,y)=>Math.pow(sm(1,0,Math.abs(y)),1.5),(x,y)=>fb(x*2.6+20,y*2.6+7)*sm(1,.4,Math.max(Math.abs(x),Math.abs(y))),(x,y)=>sm(-1,1,y),(x,y)=>1];
for(let c=0;c<16;c++)for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=(i+.5)/S*2-1,y=(j+.5)/S*2-1,v=clamp(f[c](x*1.04,y*1.04,Math.hypot(x,y)*1.04)*(c>13?1:sm(1,.96,Math.max(Math.abs(x),Math.abs(y)))),0,1)*255,o=(((c>>2)*S+j)*N+(c&3)*S+i)*4;d[o]=d[o+1]=d[o+2]=d[o+3]=v}
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 return Array.from({length:16},(_,c)=>{const x=(c&3)/4,y=(c>>2)/4,e=1.5/N;return{t,u:[x+e,y+e,x+.25-e,y+.25-e]}})})();
const[GLOW,DISC,RING,STAR,STREAK,SMOKE,LEAF,PETAL,SNOW,BUB,FEA,SHARD,BEAM,FOG,GRAD,SOLID]=FX;
const lit=(x,y,r,c,a=1)=>spr(GLOW,x,y,r*2,r*2,C(c[0],c[1],c[2],a,1));
/* 背景の生きた光：ステージごとに別の式 */
const BGH='vec2 z=(b-.5)*asp2+.5;';
const mkbg=(warp,add)=>prog(VF,`in vec2 q;uniform sampler2D sa,sb;uniform float t,asp,k;uniform vec4 r;uniform vec2 cam;out vec4 o;${NOISE}
void main(){vec2 u=vec2(q.x,1.-q.y),p=vec2((u.x-.5)*asp,u.y),b=r.xy+u*r.zw;${warp}vec3 c=mix(texture(sa,b).rgb,texture(sb,b).rgb,k);float l=dot(c,vec3(.3,.6,.1));${add}o=vec4(c,1);}`);
const BG=[0,mkbg(`b.x+=sin(b.y*9.+t*.7)*.0012*(1.-u.y);`,`float m=fbm(vec2(p.x*1.6+cam.x*.0006-t*.025,p.y*3.5+t*.01));c+=vec3(.16,.42,.42)*smoothstep(.38,.85,m)*smoothstep(.25,1.,u.y)*.55;c+=vec3(.5,.9,.85)*l*l*(.12+.1*sin(t*.5+b.x*9.));c*=mix(vec3(1.),vec3(.60,.78,.80),smoothstep(.55,.98,l));`),
mkbg(`b+=vec2(sin(b.y*24.+t*.9),cos(b.x*19.+t*.7))*.0016;`,`float a=(p.x-.15)+u.y*.32;float s=0.;for(int i=0;i<3;i++){float f=float(i);s+=smoothstep(.52,.92,vn(vec2(a*(3.+f*2.3)+f*7.+cam.x*.0004,t*.13+f*3.)));}c+=vec3(.35,.85,.85)*s*.17*pow(1.-u.y,1.1);vec2 w=vec2(p.x+cam.x*.001,p.y*1.8)*7.;float q1=abs(sin(w.x+sin(w.y+t*.8)*1.7)+sin(w.y*1.3-t*.6+sin(w.x*.7)*1.6))*.5;c+=vec3(.3,.8,.75)*pow(1.-q1,7.)*.16*(1.-u.y*.6);c*=mix(vec3(.86),vec3(.40,.60,.70),smoothstep(.3,.9,l));`),
mkbg(`b.x+=sin(t*.05)*.002;`,`vec2 f=vec2(p.x*1.2-t*.03+cam.x*.0007,p.y*2.6);float d=fbm(f+fbm(f*1.7+t*.02));float e=fbm(f+vec2(.12,-.16)+fbm(f*1.7+t*.02));float m=smoothstep(.5,.85,d+(u.y-.62)*.95);c=mix(c,vec3(1.,.66,.5)*(.72+max(d-e,-.2)*2.4),m*.62*smoothstep(.35,.9,u.y));c+=vec3(1.,.6,.25)*l*l*.1;`),
mkbg(``,`float g=0.;vec3 a=vec3(0);for(int i=0;i<3;i++){float f=float(i),x=p.x*1.1+cam.x*.0002+f*.7,y=.20+f*.055+(vn(vec2(x*1.4+t*.06,f*9.))-.5)*.26,h=y-u.y;float v=smoothstep(-.012,.02,h)*exp(-h*(7.-f*1.4))*(.45+.55*vn(vec2(x*26.+t*.5,t*.2+f*5.)));a+=v*mix(vec3(.15,1.,.6),vec3(.55,.3,1.),clamp(h*3.6+f*.12,0.,1.));}c+=a*.42*(1.-k*.75);c+=vec3(.5,.85,1.)*step(.9975,h1(floor(b*vec2(420.,190.))))*(.5+.5*sin(t*2.+b.x*400.))*(1.-u.y)*.7;c+=vec3(.25,.5,.75)*smoothstep(.45,.9,fbm(vec2(p.x*2.-t*.09+cam.x*.001,p.y*5.)))*smoothstep(.45,1.,u.y)*.35;`),
mkbg(``,`float s=0.;float a=p.x*.9+u.y*.55+cam.x*.0009;float w=vn(vec2(a*4.2,3.));vec3 h=.55+.45*cos(6.283*(vec3(0.,.33,.62)+a*1.1));s=smoothstep(.55,.9,w)*smoothstep(1.05,.2,u.y);c+=h*s*.2*(.85+.15*sin(t*.6+a*5.));c+=vec3(1.,.55,.2)*l*l*(.1+.07*vn(vec2(t*5.,b.x*8.)));c+=vec3(.45,.3,.6)*smoothstep(.45,.9,fbm(vec2(p.x*1.6+t*.02+cam.x*.0008,p.y*3.)))*smoothstep(.5,1.,u.y)*.25;`)];
/* ステージの色あい。rim=ふちの光 */
const TH=[0,
{n:'月守の森',sub:'一の灯',line:'姫を連れ去った影は、森の奥へ消えた。',amb:[.8,1,1.02],mid:[.30,.52,.58],fog:[.10,.30,.32],deep:[.02,.06,.09],lamp:[.45,1,.85],wat:{c:[.03,.13,.17],a:.8,rip:3.2,fade:70,body:.5},g:{th:.62,bloom:.62,rays:.42,lx:.55,ly:.8,rc:[.6,1,.95],vig:.75,sat:1.12,lift:[0,.012,.022],gain:[.98,1.04,1.06]},fx:'fire'},
{n:'沈み都',sub:'二の灯',line:'鐘の音だけが、海の底から聞こえてくる。',amb:[.72,.95,1.02],mid:[.15,.38,.50],fog:[.03,.17,.25],deep:[.02,.10,.17],lamp:[.4,.95,1],g:{th:.72,bloom:.5,rays:.34,lx:.62,ly:1.12,rc:[.5,1,1],vig:.7,sat:1.12,lift:[0,.02,.04],gain:[.94,1.03,1.07],wob:.0011},fx:'bub'},
{n:'夕雲の社',sub:'三の灯',line:'雲の上の社に、風の主が待っている。',amb:[1.04,.95,.9],mid:[.80,.52,.52],fog:[.34,.16,.12],deep:[.16,.08,.10],lamp:[1,.72,.35],g:{th:.9,bloom:.36,rays:.2,lx:.6,ly:.5,rc:[1,.7,.45],vig:.6,sat:1.14,lift:[.008,0,.012],gain:[.97,.93,.92]},fx:'leaf'},
{n:'極光の氷原',sub:'四の灯',line:'吐く息まで凍る夜。空だけが、燃えている。',amb:[.86,.96,1.08],mid:[.42,.56,.78],fog:[.10,.20,.30],deep:[.03,.08,.18],lamp:[.55,.85,1],wat:{c:[.05,.16,.27],a:.95,rip:.7,fade:130,body:.42},g:{th:.95,bloom:.26,rays:.07,lx:.5,ly:1.05,rc:[.5,1,.85],vig:.75,sat:1.16,lift:[0,0,.008],gain:[.9,.9,.96]},fx:'snow'},
{n:'影の城',sub:'五の灯',line:'いちばん奥の窓に、灯りがひとつ残っている。',amb:[.95,.88,1],mid:[.52,.42,.60],fog:[.18,.10,.22],deep:[.05,.03,.08],lamp:[1,.72,.38],g:{th:.9,bloom:.36,rays:.14,lx:.5,ly:.95,rc:[1,.75,.8],vig:.8,sat:1.16,lift:[0,0,.004],gain:[1,.96,.99]},fx:'dust'}];
/* ---- 粒 ---- */
let PT=[];const part=(o)=>{if(PT.length<700)PT.push({vx:0,vy:0,g:0,t:0,life:.6,s:6,e:0,c:[1,1,1],a:1,add:1,r:0,vr:0,d:0,f:GLOW,...o})},rnd=(a,b)=>a+Math.random()*(b-a);
const burst=(x,y,n,v,o)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,k=v*(.3+Math.random()*.9);part({x,y,vx:Math.cos(a)*k,vy:Math.sin(a)*k,d:3,...o,s:(o.s||6)*rnd(.5,1.3),life:(o.life||.6)*rnd(.6,1.2),r:Math.random()*TAU,vr:rnd(-6,6)})}};
const stepPt=dt=>{for(const p of PT){p.t+=dt;p.vy+=p.g*dt;const k=Math.exp(-p.d*dt);p.vx*=k;p.vy*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt}PT=PT.filter(p=>p.t<p.life)};
const drawPt=(cx,cy)=>{for(const p of PT){const u=p.t/p.life,a=p.a*(1-u)*Math.min(1,u*12+.3),s=p.s+p.e*u;if(p.st){const l=Math.hypot(p.vx,p.vy);spr(STREAK,p.x-cx,p.y-cy,s*2+l*.05,s*.7,C(p.c[0],p.c[1],p.c[2],a,p.add),Math.atan2(p.vy,p.vx))}else spr(p.f,p.x-cx,p.y-cy,s*2,s*2,C(p.c[0],p.c[1],p.c[2],a,p.add),p.r)}};
/* 空気に漂うもの */
const AIR=Array.from({length:86},(_,i)=>({x:Math.random(),y:Math.random(),z:.35+Math.random()*1.1,p:Math.random()*TAU,s:Math.random()}));
const air=(k,t,cx,cy,z0,z1,wind)=>{for(const a of AIR){if(a.z<z0||a.z>=z1)continue;const W=VW+160,H=VH+120;let X,Y,s;const px=cx*a.z*.8,py=cy*a.z*.6,w=(x,m)=>((x%m)+m)%m;
 if(k==='fire'){X=w(a.x*W+Math.sin(t*.4+a.p)*40-px,W)-80;Y=w(a.y*H+Math.sin(t*.63+a.p*2)*30-py,H)-60;const b=Math.pow(.5+.5*Math.sin(t*(.8+a.s)+a.p),2);lit(X,Y,(5+a.s*7)*a.z,a.s>.5?[1,.85,.4]:[.4,1,.8],b*.85);lit(X,Y,2.2*a.z,[1,1,.85],b)}
 else if(k==='bub'){if(a.s>.45){X=w(a.x*W+Math.sin(t*1.1+a.p)*10-px,W)-80;Y=w(a.y*H-t*34*a.z-py,H)-60;s=(3+a.s*6)*a.z;spr(BUB,X,Y,s*2,s*2,C(.7,1,1,.5,1))}else{X=w(a.x*W+t*6-px,W)-80;Y=w(a.y*H+Math.sin(t*.4+a.p)*14-py,H)-60;lit(X,Y,3*a.z,[.6,1,.9],.5)}}
 else if(k==='leaf'){X=w(a.x*W-t*(46+a.s*50)*a.z*wind-px+Math.sin(t+a.p)*20,W)-80;Y=w(a.y*H+t*26*a.z+Math.sin(t*1.7+a.p)*16-py,H)-60;s=(4.5+a.s*4)*a.z;const c=a.s>.6?[.98,.62,.2]:[.86,.2,.16];spr(LEAF,X,Y,s*2,s*2*Math.abs(Math.cos(t*2.2+a.p))+2,C(c[0],c[1],c[2],.92),t*1.4+a.p)}
 else if(k==='snow'){X=w(a.x*W-t*(20+a.s*26)*a.z+Math.sin(t*.8+a.p)*22-px,W)-80;Y=w(a.y*H+t*(26+a.s*22)*a.z-py,H)-60;s=(2.4+a.s*4)*a.z;a.s>.72?spr(SNOW,X,Y,s*2.8,s*2.8,C(.8,.93,1,.8,1),t*.5+a.p):lit(X,Y,s*1.3,[.8,.92,1],.8)}
 else{X=w(a.x*W+t*7+Math.sin(t*.5+a.p)*24-px,W)-80;Y=w(a.y*H-t*(a.s>.7?22:4)*a.z-py,H)-60;a.s>.7?(lit(X,Y,6*a.z,[1,.45,.15],.55),lit(X,Y,1.8*a.z,[1,.85,.5],.9)):lit(X,Y,2.4*a.z,[1,.85,.75],.4+.3*Math.sin(t+a.p))}}};
/* 主人公は e_hero.js */
let slashT=[];
/* 剣の光：三日月の帯 */
function drawSlash(cx,cy){for(const s of slashT){const u=s.t/s.life,f=s.f,x=s.x-cx,y=s.y-cy,N=16,pts=[],e=sm(0,.45,u),a0=lerp(s.a0,s.a1,Math.max(0,e*1.25-.85)),a1=lerp(s.a0,s.a1,Math.min(1,e*1.1));for(let i=0;i<=N;i++){const a=lerp(a0,a1,i/N),r=s.r*(1+u*.06);pts.push([x+Math.sin(a)*r*f,y+Math.cos(a)*r*(s.sq||1)])}const al=Math.pow(1-u,1.3);const c=s.c;
 ribbon(STREAK,pts,k=>s.w*Math.pow(k,.7)*1.5+1,k=>C(c[0]*.5,c[1]*.7,c[2],al*k*.8,1));ribbon(STREAK,pts,k=>s.w*.55*k+.5,k=>C(1,1,1,al*k*k,1));const p=pts[N];if(u<.4)spr(STAR,p[0],p[1],64,64,C(.8,.95,1,al,1),u*3)}}
const addSlash=(P,n)=>{const d={1:{a0:3.7,a1:.75,r:74,w:25,sq:.72},2:{a0:.1,a1:3.1,r:78,w:25},3:{a0:4.5,a1:.45,r:92,w:34},4:{a0:-.9,a1:.9,r:46,w:18}}[n];if(d)slashT.push({x:P.x+P.f*8,y:P.y-34,f:P.f,t:0,life:n===3?.34:.26,c:[.55,.9,1],who:P,...d})};
/* ---- 敵 ---- */
const S1=(a,b)=>[a,b];
const EW={11:(e,t)=>{const s=Math.sin(e.t*9)*(Math.abs(e.vx)>5?1:.25);return(a,b)=>[a+(1-b)*s*.07,1-(1-b)*(1+Math.abs(s)*.05)]},21:(e,t)=>{const p=Math.sin(e.t*3.2);return(a,b)=>b<.45?[a*(1+p*.09),b*(1-p*.05)]:[a*(1+p*.09*(1-b))+Math.sin(e.t*3-b*6)*.13*(b-.45)*2,b+p*.02]},25:(e,t)=>{const k=Math.min(1,(e.out+48)/98);return(a,b)=>[a>0?a*k:a,b-(a+1)*.2+Math.sin(e.t*7+a*4)*.05]},41:(e)=>{const p=Math.sin(e.t*4);return(a,b)=>[a*(1+p*.05),b*(1-p*.04)]},45:(e)=>(a,b)=>[a+Math.sin(e.t*2.4-b*4)*.07*b,b],53:(e)=>(a,b)=>[a+Math.sin(e.t*3-b*5)*.09*b,b],24:(e)=>(a,b)=>[a+Math.sin(e.t*3+b*3)*.06*b,b],22:(e)=>(a,b)=>[a,b+Math.sin(e.t*6+a*2.4)*.03*(a+1)],32:(e)=>{const p=e.st==='blow'?.14:Math.sin(e.t*3)*.04;return(a,b)=>[a*(1+p),b*(1-p*.4)]}};
const walkW=e=>{const s=Math.sin(e.t*8)*clamp(Math.abs(e.vx)/60,0,1),r=e.st==='run'?Math.sin(e.t*24):0;return(a,b)=>[a+(1-b)*s*.035+(e.st==='run'?(1-b)*-.06:0),1-(1-b)*(1+Math.sin(e.t*2.6)*.012+Math.abs(s)*.02)+r*a*.05]};
const flapW=(e,amp,sp)=>{const s=Math.sin(e.t*sp);return(a,b)=>{const q=Math.pow(Math.abs(a),1.6);return[a*(1-q*.12*Math.abs(s)),b-q*s*amp]}};
function drawE(w,e,cx,cy,t){if(e.gone)return;const x=e.x-cx,y=e.y-cy;if(x<-220||x>VW+220)return;const n=e.boss?'b'+e.T+(e.st==='x'||e.st==='dive'?'x':''):'e'+e.T,z=ZU[n],D=e.D;if(!z)return;const am=TH[w.s].amb;let W=D.dw||310,H=W*z[3]/z[2];if(!e.boss&&H>W*1.25){H=W*1.25;W=H*z[2]/z[3]}if(e.boss){H=e.T===2?(n==='b2x'?262:200):e.T===1?205:e.T===4?210:e.T===3?205:200;W=H*z[2]/z[3]}
 if(e.D.eel){const d=e.f,X=x-d*82;W=196;H=W*z[3]/z[2];warp(IM[n],X+d*20,y+86,W,H,C(am[0],am[1],am[2],e.out>1?1:0),0,-d,EW[25](e));if(e.fl>0)warp(IM[n],X+d*20,y+86,W,H,C(1,1,1,e.fl*.8,1),0,-d,EW[25](e));return}
 let f=e.boss?(e.D.flapB?flapW(e,.05,5):e.T===2?(a,b)=>[a+Math.sin(e.t*2+b*4)*.02,b+Math.sin(e.t*2.6+a*3.4)*.035]:e.T===4?(a,b)=>[a+Math.sin(e.t*1.8-b*3)*.035*b,b]:walkW(e)):EW[e.T]?EW[e.T](e):D.flap||e.flapOn?flapW(e,.17,e.T===12?13:10):walkW(e);
 let r=0;if(D.spin){r=(e.rot=(e.rot||0)+e.vx/27*DT);}if(e.st==='dive')r=.35*e.f;if(e.T===2&&e.dir)r=1.25*e.f;
 if(e.st==='tele'){const j=Math.sin(t*46)*1.6*e.tt;e.jx=j}else e.jx=0;const g=f,q=e.sq?e.sq*.16:0,tl=e.st==='tele'?Math.sin(e.tt*Math.PI)*.07:0;f=(a,b)=>{const p=g(a,b);return[p[0]*(1+q+tl),1-(1-p[1])*(1-q-tl)]};
 const col=e.stone?C(.42,.42,.5,1):C(am[0],am[1],am[2],e.al),X=x+(e.jx||0),off=D.fly?(e.boss?26:H*.1):4;
 if(D.gr&&!e.jump)spr(GLOW,x,y,W*.85,15,C(0,0,0,.5));if(D.thread){const a=e.y0-420-cy;spr(BEAM,x,(a+y-H*.8)/2,2.2,Math.max(0,y-H*.8-a),C(.8,.95,.9,.4,1))}
 if(e.zap){lit(x,y-H/2,78+Math.sin(t*60)*8,[.6,.9,1],.8);spr(RING,x,y-H/2,130+Math.sin(t*50)*10,130,C(.7,1,1,.9,1),t*9)}
 if(e.T===54&&e.st==='fuse'){const b=.5+.5*Math.sin(e.tt*e.tt*70);lit(x,y-H/2,60,[1,.35,.1],b*.8)}
 if(e.T===34)lit(x,y-H/2,70,[1,.5,.15],.45);if(e.boss){lit(x,y-H*.5,H*.75,TH[w.s].lamp,.2);if(e.ph2)for(let i=0;i<5;i++)spr(SMOKE,x+Math.sin(t*1.3+i*2)*50,y-60-((t*50+i*40)%150),110,110,C(.32,.08,.55,.45,1),t+i)}
 let yy=D.spin?y-H/2:y+off,X0=X;if(e.T===2&&r){const hx=.36*W*e.f,hy=-.72*H,k=Math.cos(r),q=Math.sin(r);X0=X-(hx*k-hy*q);yy=y-37-(hx*q+hy*k)}   // 急降下：頭が当たる場所に来るように置く
 const dr=c=>D.spin?spr(IM[n],X,yy,W,H,c,r,-e.f):warp(IM[n],X0,yy,W,H,c,r,-e.f,f,e.boss?9:6);dr(col);dr(C(.1,.1,.12,e.al,1));if(e.fl>0){dr(C(1,1,1,e.fl*.85,1));dr(C(1,1,1,e.fl*.6,1))}
 if(e.st==='tele'){const p=e.tt,s=(1-p)*90+14;spr(RING,X,y-H*.5,s*1.6,s*1.6,C(1,.55,.25,p*.85,1));spr(STAR,X-(-e.f)*-W*.22,y-H*.66,60*Math.sin(p*Math.PI)+8,60*Math.sin(p*Math.PI)+8,C(1,.8,.5,1,1),t*2)}
 if(w.stun>0&&!e.boss)for(let i=0;i<3;i++){const a=t*4+i*TAU/3;spr(STAR,x+Math.cos(a)*22,y-H-4+Math.sin(a)*6,18,18,C(1,.9,.5,.9,1))}}
const SC={spore:[.4,1,.75],seed:[1,.8,.3],bubble:[.45,.9,1],gale:[.95,.95,1],fire:[1,.5,.12],snow:[.7,.9,1],spike:[.6,.85,1],ice:[.5,.85,1],soul:[.45,.55,1],rune:[.85,.4,1],feather:[1,.8,.4],lance:[.6,.95,1],tornado:[1,.88,.65],wave:[.4,.9,1],root:[.5,1,.7],shadow:[.7,.25,1]};
function drawShot(s,cx,cy,t){const x=s.x-cx,y=s.y-cy,c=SC[s.k]||[1,1,1],a=Math.min(1,s.t*12)*Math.min(1,(s.life-s.t)*5),r=Math.atan2(s.vy,s.vx);
 if(s.gnd){const f=Math.sign(s.vx),h=54+Math.sin(t*30+s.x*.1)*7;for(let i=0;i<4;i++){const q=1-i*.22;spr(PETAL,x-f*i*13,y+12-h*q/2,h*q*1.1,30*q,C(c[0],c[1],c[2],a*(.85-i*.18),1),-Math.PI/2+f*.35);}lit(x,y,44,c,a*.55);spr(PETAL,x+f*3,y+10-h*.34,h*.7,14,C(1,1,1,a*.8,1),-Math.PI/2+f*.35);return}
 if(s.tall){for(let i=0;i<9;i++){const q=i/8,w=20+q*62,X=x+Math.sin(t*9+i*.9)*(5+q*9);spr(RING,X,y+46-q*120,w*1.5,w*.5,C(c[0],c[1],c[2],a*.75,1),Math.sin(t*5+i)*.12);spr(SMOKE,X,y+46-q*120,w*1.3,w*.8,C(1,.8,.6,a*.3,1),t*6+i)}return}
 lit(x,y,s.r*2.7,c,a*.6);if(s.k==='bubble'){spr(BUB,x,y,s.r*2.7,s.r*2.7,C(.8,1,1,a,1));return}if(s.k==='snow'){spr(SNOW,x,y,s.r*3,s.r*3,C(1,1,1,a,1),t*3);return}
 if(s.k==='feather'){spr(FEA,x,y,42,16,C(1,.88,.6,a),r);return}if(s.k==='lance'||s.k==='ice'||s.k==='spike'){spr(PETAL,x,y,s.k==='lance'?92:40,s.k==='lance'?16:13,C(.82,.96,1,a),r);spr(PETAL,x,y,s.k==='lance'?92:40,8,C(1,1,1,a,1),r);return}
 if(s.k==='rune'){spr(STAR,x,y,s.r*4,s.r*4,C(1,.7,1,a,1),t*5);spr(RING,x,y,s.r*2.4,s.r*2.4,C(.9,.5,1,a,1));return}
 if(s.k==='soul'||s.k==='fire')for(let i=1;i<5;i++)lit(x-s.vx*.022*i,y-s.vy*.022*i-(s.k==='fire'?i*2:0),s.r*(1.5-i*.24),c,a*.6);if(s.k==='gale')spr(RING,x,y,s.r*2.6,s.r*2.6,C(1,1,1,a*.8,1),t*12);lit(x,y,s.r*1.2,[1,1,1],a)}
function drawCol(w,c,cx,cy,t){const x=c.x-cx,Y=w.L.ay-cy,p=clamp(c.t/c.d,0,1),u=c.t-c.d;const K={moon:[.6,1,.85],ice:[.6,.9,1],light:[1,.45,.9],spire:[.6,.9,1],dive:[.4,.9,1]}[c.k];if(u<0){spr(BEAM,x,Y-300,26*(1.2-p*.4),620,C(K[0],K[1],K[2],.12+p*.2,1),0);spr(RING,x,Y-2,70*(1.25-p*.35),16,C(K[0],K[1],K[2],.4+p*.6,1));return}
 const a=1-u/.55;if(c.k==='ice'){const z=ZU.g_icicle,h=150,y=Y-Math.max(0,1-u*7)*420;if(z)spr(IM.g_icicle,x,y-h*.4+(u>.14?0:0),h*z[2]/z[3],h,C(1,1,1,a));lit(x,Y-10,60,K,a)}
 else if(c.k==='spire'){const z=ZU.mid4a,h=130*Math.min(1,u*12);if(z)rect(IM.mid4a.t,x-34,Y-h+6,68,h,C(.85,.97,1,Math.min(1,a*2)));lit(x,Y-30,70,K,a*.8)}
 else if(!c.q){spr(BEAM,x,Y-300,74*a,640,C(K[0],K[1],K[2],a,1));spr(BEAM,x,Y-300,28*a,640,C(1,1,1,a,1));lit(x,Y,95,K,a);spr(RING,x,Y-2,150*u*3+30,34,C(K[0],K[1],K[2],a,1))}}
/* ---- 地面 ---- */
const GU=560,GD=328,GO=14.6;
function drawGround(w,s,cx,cy){const x0=s.x-cx,x1=x0+s.w;if(x1<-60||x0>VW+60)return;const n='gnd'+w.s,T=IM[n],K=IM['cap'+w.s];if(!T)return;const am=TH[w.s].amb,dp=TH[w.s].deep,ce=s.ceil,y=(ce?s.y+s.h:s.y-[0,11,8,8,8,6][w.s])-cy,m=ce?-1:1,k=ce?.62:1,c=C(am[0]*k,am[1]*k,am[2]*k),H=w.L.float?T.h*GU/1536:GD;const Y0=y-GO*m,Y1=Y0+H*m;
 const L=w.L.sol,open=(X)=>!L.some(o=>o!==s&&!!o.ceil===!!ce&&Math.abs((X===s.x?o.x+o.w:o.x)-X)<3&&(ce?o.h>=s.h:o.y<=s.y));if(s.oL===undefined){s.oL=open(s.x);s.oR=open(s.x+s.w)}
 const a=s.oL?20:(ce?0:-24),b=s.oR?20:(ce?0:-24);let u=Math.max(x0+a,-80),E=Math.min(x1-b,VW+80);
 if(!w.L.float){const Z=m>0?Math.min(Y1-2,VH+40):0;if(m>0?Y1<VH+20:Y1>-20){const U=s.oL?Math.max(x0+2,-80):u,V=s.oR?Math.min(x1-2,VW+80):E;rect(SOLID.t,U,m>0?Y1-1:-20,V-U,m>0?VH+40-Y1:Y1+21,C(dp[0],dp[1],dp[2]),.8,.8,.9,.9)}}
 while(u<E-.01){const g=((u+cx)%(GU*2)+GU*2)%(GU*2),mir=g>=GU,o=g%GU,ww=Math.min(GU-o,E-u),q0=o/GU,q1=(o+ww)/GU;quad(T.t,u,Y0,u+ww,Y0,u+ww,Y1,u,Y1,mir?1-q0:q0,0,mir?1-q1:q1,1,c);u+=ww}
 if(K){const cw=47;if(s.oL)quad(K.t,x0-6,Y0,x0-6+cw,Y0,x0-6+cw,Y1,x0-6,Y1,0,0,1,1,c);if(s.oR)quad(K.t,x1+6-cw,Y0,x1+6,Y0,x1+6,Y1,x1+6-cw,Y1,1,0,0,1,c)}}
const img=(n,x,y,h,c=WH,r=0,fx=1,f)=>{const z=ZU[n];if(!z)return;const w=h*z[2]/z[3];f?warp(IM[n],x,y,w,h,c,r,fx,f,5):spr(IM[n],x,y-h/2,w,h,c,r,fx)};
const plat=(w,x,y,ww,a=1,r=0)=>{const n='pl'+w.s,z=ZU[n];if(!z)return;const W=ww+24,H=Math.min(W*z[3]/z[2],62),am=TH[w.s].amb;const o=PLT[w.s]*H;rect(IM[n].t,x-W/2,y-o,W,H,C(am[0],am[1],am[2],a))};
const PLT=[0,.2,.2,.2,.2,.2];
function drawG(w,g,cx,cy,t){const x=g.x-cx,y=g.y-cy;if(x<-900||x>VW+500)return;const am=TH[w.s].amb,A=C(am[0],am[1],am[2]),p=g.pf&&g.pf[0],q=Math.sin(g.sq*14)*g.sq;
 switch(g.t){
 case'shroom':lit(x,y-44,80,[.3,1,.85],.35+g.sq*.5);img('g_shroom',x,y+8,86,A,0,1,(a,b)=>[a*(1+q*.2),1-(1-b)*(1-q*.32+Math.sin(t*2)*.012)]);break;
 case'shell':lit(x,y-24,90,[.7,.95,1],.4+.12*Math.sin(t*2)+g.sq*.5);img('g_shell',x,y+8,84,A,0,1,(a,b)=>[a*(1+q*.1),1-(1-b)*(1-q*.2)]);break;
 case'leaf':{const z=ZU.g_leaf,W=p.w+34;if(z){const H=W*z[3]/z[2];lit(p.x-cx,p.y-cy-6,70,[1,.55,.8],.22);warp(IM.g_leaf,p.x-cx,p.y-cy+H*.42,W,H,C(am[0],am[1],am[2],1),Math.sin(t*1.3+g.x)*.02,1,S1,3)}break}
 case'floe':{const z=ZU.g_floe,W=p.w+26;if(z){const H=Math.min(80,W*z[3]/z[2]);warp(IM.g_floe,p.x-cx,p.y-cy+H*.78,W,H,A,Math.sin(t*1.1+g.x)*.025,1,S1,3)}break}
 case'cloud':{const z=ZU.g_cloud,W=p.w+44;if(z){const H=W*z[3]/z[2];lit(p.x-cx,p.y-cy,90,[1,.7,.5],.18);warp(IM.g_cloud,p.x-cx,p.y-cy+H*.68,W,H,C(1,1,1,.97),0,1,(a,b)=>[a+Math.sin(t*1.5+b*4)*.015,b+Math.sin(t*2+a*3)*.02],5)}break}
 case'lift':{for(const d of[-1,1])spr(BEAM,p.x-cx+d*(p.w/2-8),p.y-cy-400,3,800,C(.75,.6,.35,.7));plat(w,p.x-cx,p.y-cy,p.w);break}
 case'crumble':{const j=g.c&&p.on?Math.sin(t*70)*2.4:0,d=p.on?0:Math.min(500,(g.c-.6)*(g.c-.6)*900),z=ZU.g_crumble,W=p.w+18,al=p.on?(g.c?1:1):Math.max(0,1-(g.c-.6)*1.3);if(z){const H=Math.min(66,W*z[3]/z[2]);spr(IM.g_crumble,x+j,y-cy*0+H*.5-H*.2+d,W,H,C(am[0],am[1],am[2],al),d*.0012)}break}
 case'mill':{for(let i=0;i<g.pf.length;i++){const o=g.pf[i],X=o.x-cx,Y=o.y-cy;ribbon(BEAM,[[x,y],[X,Y+6]],()=>2.6,()=>C(.45,.12,.1,1))}lit(x,y,70,[1,.75,.3],.5);spr(RING,x,y,g.r*2.05,g.r*2.05,C(1,.75,.4,.28,1),t);img('g_bell',x,y+30,60,A);for(const o of g.pf)plat(w,o.x-cx,o.y-cy,o.w);break}
 case'gear':{const z=ZU.g_gear;lit(x,y,g.r*1.3,[1,.6,.25],.3);if(z){spr(IM.g_gear,x+g.r*.72,y+g.r*.7,g.r*1.2,g.r*1.2,C(.32,.27,.36),-t*g.sp*1.6);spr(IM.g_gear,x,y,g.r*2.02,g.r*2.02,C(.86,.78,.8),t*g.sp)}for(const o of g.pf)plat(w,o.x-cx,o.y-cy,o.w);break}
 case'flower':lit(x,y-60,95+g.on*4,[1,.8,.35],g.on>0?.85:.4+.14*Math.sin(t*3));img('g_flower',x,y+6,104,A,0,1,(a,b)=>[a+Math.sin(t*1.4)*.05*(1-b)+q*.2*(1-b),1-(1-b)*(1+q*.1)]);g.pf.forEach((o,i)=>{const X=o.x-cx,Y=o.y-cy,k=o.on?Math.min(1,g.on*.9)*(g.on<1.6?.55+.45*Math.sin(t*22):1):.0;if(k>0){for(let j=-3;j<=3;j++)spr(PETAL,X+j*o.w/7.4,Y+5+Math.sin(t*3+j)*1.5,36,17,C(1,.8,.42,k*.95),.12*j+(j%2?.3:-.3));lit(X,Y+4,o.w*.75,[1,.75,.3],k*.55)}else if(i===0||1)lit(X,Y+4,7,[1,.8,.4],.28+.2*Math.sin(t*2+i))});break;
 case'glass':{const on=p.on,wn=g.u>.44&&on?.45+.55*Math.abs(Math.sin(t*16)):1,al=on?wn:0,z=ZU.g_glass,W=p.w+10;if(on&&z){rect(IM.g_glass.t,x-W/2,y-4,W,26,C(1,1,1,al));lit(x,y+8,80,[1,.5,.6],al*.45)}spr(RING,x,y+8,W*1.08,34,C(1,.7,.6,on?0:.2+(g.u>.88?.6:0),1));break}
 case'icicle':{const z=ZU.g_icicle;if(g.st<3&&z){const j=g.st===1?Math.sin(t*70)*2:0;spr(IM.g_icicle,x+j,y+g.d+24,96*z[2]/z[3],96,A);if(g.st===1)spr(RING,x,y+20,50,50,C(.7,.95,1,.7,1))}else if(g.c<.6&&z)spr(IM.g_icicle,x,y+4,40*z[2]/z[3],50*(1-g.c),A);break}
 case'wall':{if(g.hp<=0)break;const z=ZU.g_wall;lit(x+g.w/2,y+g.h/2,120,[.5,.85,1],.25+g.sq*.6);if(z)rect(IM.g_wall.t,x-12+Math.sin(t*60)*g.sq*5,y-10,g.w+24,g.h+18,C(1,1,1,.6+g.hp*.13));break}
 case'bell':{const a=Math.sin(t*9)*g.sq*.35;spr(BEAM,x,y-200,3,400,C(.35,.1,.1));lit(x,y+30,80+g.sq*90,[1,.8,.4],.25+g.sq*.6);const z=ZU.g_bell;if(z)spr(IM.g_bell,x+Math.sin(a)*-34,y+36,84*z[2]/z[3],84,A,a);if(g.sq)spr(RING,x,y+36,(1-g.sq)*1400+60,(1-g.sq)*1400+60,C(1,.85,.5,g.sq*.8,1));break}
 case'blade':{const X=g.hx-cx,Y=g.hy-cy;ribbon(BEAM,[[x,y],[X,Y-14]],()=>3.4,()=>C(.62,.5,.36,1));const z=ZU.g_blade;lit(X,Y,54,[.8,.5,1],.3);if(z)spr(IM.g_blade,X,Y,104,104*z[3]/z[2],A,-g.a);break}
 case'urchin':{const X=g.hx-cx,Y=g.hy-cy;spr(SMOKE,X,Y,104,104,C(.03,.05,.16,.75));lit(X,Y,48,[1,.25,.75],.55+.2*Math.sin(t*3+g.x));img('g_urchin',X,Y+34,68,A,Math.sin(t+g.x)*.4);break}
 case'cur':{const n=16;for(let i=0;i<n;i++){const s=(i*.618)%1,v=((t*.55+i*.37)%1);if(Math.abs(g.fy||0)>Math.abs(g.fx||0)){const up=g.fy<0;const Y=up?y+g.h*(1-v):y+g.h*v,X=x+g.w*s+Math.sin(t*3+i)*7;spr(BUB,X,Y,9+s*11,9+s*11,C(.75,1,1,Math.sin(v*Math.PI)*.85,1))}else{const X=g.fx<0?x+g.w*(1-v):x+g.w*v;spr(STREAK,X,y+g.h*s,130,5,C(.6,1,1,Math.sin(v*Math.PI)*.5,1))}}if(g.fy)spr(BEAM,x+g.w/2,y+g.h/2,g.w*1.2,g.h,C(.25,.7,.75,.2,1));break}
 case'wind':{const k=g.on;for(let i=0;i<16;i++){const s=(i*.618)%1,v=(t*(.55+s*.3)+i*.37)%1,al=Math.sin(v*Math.PI)*k;if(g.fy){spr(STREAK,x+g.w*s,y+g.h*(1-v),150,4,C(1,.92,.75,al*.55,1),Math.PI/2);if(i%3===0)spr(LEAF,x+g.w*((s+.2)%1)+Math.sin(t*4+i)*12,y+g.h*(1-v),13,9,C(.95,.4,.2,al),t*5+i)}else{const X=g.fx<0?x+g.w*(1-v):x+g.w*v;spr(STREAK,X,y+g.h*s,190,4,C(1,.94,.8,al*.6,1),Math.sin(t+i)*.03);if(i%3===0)spr(LEAF,X,y+g.h*((s+.3)%1),13,9,C(.95,.4,.2,al),t*5+i)}}break}}}
const spikes=(w,k,cx,cy,t)=>{const x=k.x-cx,y=k.y-cy,n=Math.max(2,k.w/15|0),c=[0,[.2,.5,.42],0,0,[.72,.92,1],[.62,.52,.7]][w.s]||[.8,.9,1];for(let i=0;i<n;i++){const X=x+(i+.5)*k.w/n,h=24+((i*7)%5)*3;spr(PETAL,X,y-h*.32,h*1.5,11,C(c[0]*.45,c[1]*.45,c[2]*.5),-Math.PI/2+((i*13)%7-3)*.07);spr(PETAL,X-1,y-h*.32,h*1.4,5,C(c[0],c[1],c[2],.95),-Math.PI/2+((i*13)%7-3)*.07)}lit(x+k.w/2,y-6,k.w*.7,[1,.3,.3],.13+.06*Math.sin(t*3))};
/* 置き物（木・柱など） */
function props(w,cx,cy,t){for(const p of w.L.pr){const x=p.x-cx;if(x<-300||x>VW+300)continue;const n='mid'+w.s+'ab'[p.i],h=p.i&&w.s===1?170:w.s===2?190:w.s===5&&p.i?150:w.s===5?330:w.s===3&&p.i?300:w.s===4&&!p.i?150:240,am=TH[w.s].amb,s=(w.s===1&&!p.i||w.s===3&&!p.i||w.s===4&&p.i)?.018:w.s===2?.05:0;img(n,x,p.y-cy+9,h,C(am[0]*.8,am[1]*.8,am[2]*.84),0,p.x%2?1:-1,s?(a,b)=>[a+Math.sin(t*1.1+p.x+b*2)*s*(1-b)*(1-b)*2,b]:0);if(w.s===5&&p.i)for(let i=0;i<3;i++)lit(x+(i-1)*28,p.y-cy-h+16,40,[1,.65,.25],.4+.12*Math.sin(t*11+i*4+p.x));if(w.s===1&&p.i)lit(x+30,p.y-cy-60,70,[1,.85,.5],.35)}}
/* 遠くと手前の層 */
function layer(w,t,cx,cy,par,h,y0,c,seed,gap){const n0=Math.floor((cx*par-400)/gap),n1=Math.ceil((cx*par+VW+400)/gap);for(let i=n0;i<=n1;i++){const R=rng(seed+i*31),x=i*gap+R()*gap*.55-cx*par,k=.8+R()*.45,m='mid'+w.s+(R()<.55||w.s===5?'a':'b'),z=ZU[m];if(!z)continue;const H=h*k;img(m,x,y0-cy*par*.5+R()*30,H,c,0,R()<.5?1:-1,w.s!==5?(a,b)=>[a+Math.sin(t*.8+i*3+b*2)*(w.s===2?.05:.012)*(1-b),b]:0)}}
const fogq=(t,cx,y,h,c,a,sp,par)=>{for(let i=0;i<4;i++){const W=620,x=(((i*330-cx*par+t*sp)%1320)+1320)%1320-360;for(const o of VW>900?[0,1320]:[0])spr(FOG,x+o,y,W,h,C(c[0],c[1],c[2],a,1))}};

/* ---- 主人公：部品を関節でつなぐ ---- 角度は度。0＝まっすぐ下、＋＝前。もとの絵は右向き */
const RG={leg:{n:'k_leg1',cx:216,y0:60,js:[348,585],end:652,K:.0635,bl:52,rows:13},arm:{n:'k_arm1',cx:192,y0:92,js:[272,505],end:642,K:.0515,bl:40,rows:11},body:{n:'k_body1',cx:266,y0:338,js:[352],end:606,K:.0735,bl:26,rows:11},head:{n:'k_head1',cx:262,y0:368,js:[],end:474,K:.054,bl:1,rows:2}},SW={n:'k_sword1',gx:150,gy:141,K:.072};
const HERO=[...Object.values(RG).map(r=>r.n),SW.n],D2=Math.PI/180;
/* 中心の線を曲げながら、帯にして貼る。返すのは、絵の高さ→場所 */
const limb=(r,x,y,A,f,c,wf)=>{const z=ZU[r.n],s=IM[r.n];if(!z||!s)return()=>[x,y,0];const t=z[1],b=z[1]+z[3],Y=[],K=r.K,xl=(z[0]-r.cx)*K,xr=(z[0]+z[2]-r.cx)*K;for(let i=0;i<=r.rows;i++)Y.push(lerp(t,b,i/r.rows));
 const an=v=>{let a=A[0];r.js.forEach((j,i)=>{if(A[i+1]!==undefined)a+=(A[i+1]-A[i])*sm(j-r.bl,j+r.bl,v)});return a*D2},go=v=>{const n=Math.max(1,Math.ceil(Math.abs(v-r.y0)/24)),d=(v-r.y0)/n;let X=x,W=y;for(let i=0;i<n;i++){const a=an(r.y0+d*(i+.5));X+=Math.sin(a)*d*K*f;W+=Math.cos(a)*d*K}return[X,W,an(v)]};
 if(c){let p=null;for(let i=0;i<Y.length;i++){const[X,W,a]=go(Y[i]),k=wf?wf((Y[i]-r.y0)/(r.end-r.y0)):[1,1],C0=Math.cos(a),S0=Math.sin(a),q=[X+C0*xl*k[0]*f,W-S0*xl*k[0],X,W,X+C0*xr*k[1]*f,W-S0*xr*k[1]];
  if(p){const v0=lerp(s.u[1],s.u[3],(i-1)/r.rows),v1=lerp(s.u[1],s.u[3],i/r.rows),m=lerp(s.u[0],s.u[2],(r.cx-z[0])/z[2]);quad(s.t,p[0],p[1],p[2],p[3],q[2],q[3],q[0],q[1],s.u[0],v0,m,v1,c);quad(s.t,p[2],p[3],p[4],p[5],q[4],q[5],q[2],q[3],m,v0,s.u[2],v1,c)}p=q}}return go};
/* なめらかにくり返す曲線 */
const cyc=(K,u)=>{const n=K.length,x=((u%1)+1)%1*n,i=x|0,t=x-i,a=K[(i+n-1)%n],b=K[i],c=K[(i+1)%n],d=K[(i+2)%n];return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))};
/* 足：地面についた足はその場に残し、腰のほうが動く。もも18.3・すね15、足首から底4.3・つま先8・かかと2 */
const IK=(x,y,H)=>{const a=18.3,b=15.05,dy=H-y,d=clamp(Math.hypot(x,dy),9,33.2),h=Math.atan2(x,dy)+Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),k=Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1));return[h/D2,k/D2]};
const FOOT=(a,up,th,H)=>{const c=Math.cos(th*D2),s=Math.sin(th*D2),x=th<0?a+8-(8*c+4.3*s):a-2+2*c-4.3*s,y=4.3*c+(th<0?-8:2)*s+up,[h,k]=IK(x,y,H);return[h,k,th-h+k]};
const STEP=sp=>34+.34*sp;   // 2歩で進む長さ。足の運びと同じ値なので、すべらない
/* 1歩：かかとから着き、つま先で蹴り、ひざから振り出す。r＝0 歩き、1 走り */
const STRIDE=(p,r,S)=>{p=((p%1)+1)%1;const D=lerp(.62,.36,r),w=S*D,xf=w*lerp(.42,.34,r),xb=xf-w,hs=lerp(16,5,r),to=lerp(-34,-48,r);if(p<D){const q=p/D;return[xf-w*q,0,hs*(1-sm(0,.22,q))+to*sm(.55,1,q)]}
 const q=(p-D)/(1-D),m=-S*(1-D)*.6,q2=q*q,q3=q2*q;return[(2*q3-3*q2+1)*xb+(q3-2*q2+q)*m+(3*q2-2*q3)*xf+(q3-q2)*m,lerp(4,16,r)*Math.sin(Math.PI*Math.pow(q,.72)),to*(1-sm(0,.75,q))-r*46*Math.sin(Math.PI*q)*(1-q)+hs*sm(.7,1,q)]};
/* 姿勢：胴 頭 手前の足(もも・ひざ・足首) 奥の足 手前の腕(肩・ひじ) 奥の腕 剣 腰の高さ 地面に合わせる 全身の回転 */
const POSE=(P,t,v)=>{const wt=v.wt,sp=Math.abs(P.vx),q=(...a)=>a;
 if(P.dead)return q(-16,-22,18,24,0,-14,30,-10,-50,20,70,30,-40,-34,0,-82*sm(0,.45,P.dead));
 if(P.hurt>0)return q(-20,-16,38,34,10,-6,46,-20,60,30,96,24,128,-37,P.gr?.6:0,0);
 if(P.dn)return q(6,10,58,104,-30,34,96,-30,20,-14,60,50,2,-42,0,0);
 if(P.da>0)return q(50,-28,-46,22,-46,46,98,-30,-66,12,58,82,-78,-31,0,0);
 if(P.at>0&&P.ab<.24||P.at>0&&P.an===3){const n=P.an,u=clamp(P.ab/(n===3?.34:.26),0,1),e=sm(0,.45,u),A=n===1?[212,43]:n===2?[6,178]:[258,26],a=lerp(A[0],A[1],Math.min(1,e*1.12)),k=n===2?1-e:e,L=P.gr?q(lerp(6,-46,e),lerp(26,10,e),lerp(0,-30,e),lerp(18,60,e),lerp(24,54,e),0):q(lerp(20,-20,e),50,-30,54,72,-10);
  return q(lerp(-10,n===3?30:22,k),lerp(4,-14,k),...L,a-lerp(34,12,e),lerp(28,6,e),lerp(70,-46,k),44,a,-37-(n===3?Math.sin(u*Math.PI)*7:0),P.gr?1:0,0)}
 const mix=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));if(!P.gr){if(wt){const m=sm(30,110,sp),s=Math.sin(t*8),r=Math.sin(t*3.6);return q(lerp(12,64,m),lerp(-4,-40,m),lerp(26,-52,m)+s*20,34-s*16,-40,lerp(-8,-52,m)-s*20,34+s*16,-40,lerp(-30,-40,m)+r*14,24,lerp(80,120,m)+r*46,24-r*18,lerp(-50,-92,m)+r*8,-34,0,0)}
  /* 跳ぶ：地面を蹴った足が残る → 体を縮める → 下を見て、足をのばして着地に備える */
  const fl=Math.sin(t*13),up=[10,-10,60,88,-18,-22,30,-34,-42,26,118,36,-62,-37,0,0],go=[15,-14,80,98,-14,-36,5,-50,-30,30,138,30,-56,-37,0,0],ap=[3,3,42,66,-16,-4,46,-28,-62,24,106,22,-84,-37,0,0],dn=[7,13,27,22,4,-8,24,-14,-78+fl*3,28,98+fl*4,16-fl*3,-104+fl*3,-37,0,0];
  return mix(mix(mix(up,ap,sm(-300,60,P.vy)),dn,sm(80,460,P.vy)),go,P.vy<0&&!v.fl?1-sm(.05,.2,v.air):0)}
 const hp=v.hp;
 if(sp>34){const u=v.ph,r=sm(105,200,sp),S=STEP(sp),H=lerp(35+.9*Math.cos((u-.31)*TAU*2),33.2-1.7*Math.cos((u-.2)*TAU*2),r)+hp*.6,A=STRIDE(u,r,S),B=STRIDE(u+.5,r,S),a=Math.cos(u*TAU),a2=Math.cos(u*TAU-.7),tw=Math.cos((u-.1)*TAU*2);
  return q(lerp(3,14,r)+tw*lerp(.8,2.2,r)+v.w*5,lerp(0,-7,r)-tw*lerp(.6,1.6,r),...FOOT(...A,H),...FOOT(...B,H),-lerp(8,30,r)-a*lerp(12,22,r),lerp(24,44,r)-a2*lerp(5,14,r),lerp(4,10,r)+a*lerp(20,46,r),lerp(20,82,r)+a2*lerp(7,16,r),lerp(34,-56,r)-a2*lerp(6,12,r),-37,1,0,Math.min(A[1],B[1]))}
 /* 立つ：息をする、体重を左右の足に移しかえる。敵が近いと構え、疲れると肩で息をし、しばらくすると気をゆるめる */
 const b=Math.sin(v.bp),e=.7+v.ex*1.7+v.w*1.1,g=v.g,w=v.w,o=(1-g)*(1-v.ex*.6),sh=Math.sin(t*.62)*o,H=36.5-g*3.2-w*1.4-Math.abs(sh)*.35+b*e*.22+hp,hx=sh*1.9+g*Math.sin(t*1.7)*.8+v.le*.12;
 let A=q(2+b*e*1.2+g*6+w*9+sh*1.2-hp*1.9,-1-b*e*.9-g*3+w*7+hp*.7,...FOOT(lerp(-8,-14,g)-hx,0,0,H),...FOOT(lerp(5,12,g)-hx,0,0,H),lerp(-14-b*e*1.6,6+b*2,g)+hp*1.6,lerp(38+b*e*1.6,64,g)-hp,lerp(12+b*e*1.8+w*10,34+b*3,g)-hp*3,lerp(30-w*6,66,g)-hp*2,lerp(41+b*e*1.4,98+b*3+Math.sin(t*1.1)*3,g)+hp*2,-37,1,0,0,0,hx);
 if(v.st>5){const n=((v.st-5)/6.5|0)%3,k=(v.st-5)%6.5,z=sm(0,.7,k)*(1-sm(2.6,3.4,k)),B=A.slice();if(n===1){B[1]+=9;B[8]=26;B[9]=74+Math.sin(k*2.4)*5;B[12]=148+Math.sin(k*2.4)*12}else if(n===2){B[0]-=7;B[1]-=11;B[10]=142;B[11]=58+Math.sin(k*3)*9;B[8]-=12}else B[0]-=3;A=mix(A,B,z)}
 return A};
/* マフラーの尾：前の節についていき、風の向きへ流れる（はね返らない） */
const TL=9,mkTail=(x,y,l)=>({l,p:Array.from({length:TL},(_,i)=>[x-i*l,y])});
const stepTail=(q,x,y,f,dt,wx,wy)=>{const n=Math.max(1,Math.ceil(dt*120)),h=dt/n,p=q.p,x0=p[0][0],y0=p[0][1];for(let k=1;k<=n&&dt;k++){p[0][0]=lerp(x0,x,k/n);p[0][1]=lerp(y0,y,k/n);for(let i=1;i<TL;i++){const a=p[i-1],o=p[i];let dx=o[0]-a[0]-f*wx*h,dy=o[1]-a[1]+wy*h;if(i>1){dx+=(a[0]-p[i-2][0])*h*7;dy+=(a[1]-p[i-2][1])*h*7}const e=Math.hypot(dx,dy)||1;o[0]=a[0]+dx/e*q.l;o[1]=a[1]+dy/e*q.l}}};
/* 尾のはためき：先へ行くほど大きい波 */
const flut=(p,t,w,am)=>p.map((o,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(TL-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,k=Math.sin(t*(7+am*2)-i*.95+w)*am*(i/TL);return[o[0]-dy/l*k,o[1]+dx/l*k]});
/* 点の間を丸くつなぐ・ふちをぼかした帯 */
const curve=p=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let k=0;k<3;k++){const t=k/3,g=n=>b[n]+.5*t*(c[n]-a[n]+t*(2*a[n]-5*b[n]+4*c[n]-d[n]+t*(3*(b[n]-c[n])+d[n]-a[n])));o.push([g(0),g(1)])}}o.push(p[p.length-1]);return o};
const band=(r,P,wf,c)=>{const n=P.length,u=(r.u[0]+r.u[2])/2,v=(r.u[1]+r.u[3])/2;let A=null;for(let i=0;i<n;i++){const p=P[Math.max(0,i-1)],q=P[Math.min(n-1,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,w=wf(i/(n-1)),nx=-dy/l,ny=dx/l,B=[w+.7,w,-w,-w-.7].map(k=>[P[i][0]+nx*k,P[i][1]+ny*k]);if(A)for(let k=0;k<3;k++){const a=k?c:0,b=k<2?c:0;quad(r.t,A[k][0],A[k][1],B[k][0],B[k][1],B[k+1][0],B[k+1][1],A[k+1][0],A[k+1][1],u,v,u,v,a,a,b,b)}A=B}};
/* 体の芯から先へ、少しずつ遅れて動く（胴・頭・ひじ・剣） */
const LAG={0:.85,1:.5,8:.85,9:.62,10:.85,11:.62};
const HV={a:null,v:null,f:1,ph:0,sk:0,sv:0,fl:0,jn:1,lt:0,lx:0,T:null,hf:1,hp:0,hv:0,le:0,lv:0,bp:0,ex:0,w:0,g:0,ga:0,st:0,air:0,gt:0,vx:0,vy:0,gr:1,lk:0};
const RED=()=>{const s=IM[RG.head.n],z=ZU[RG.head.n];if(!s||!z)return null;const U=v=>lerp(s.u[0],s.u[2],(v-z[0])/z[2]),V=v=>lerp(s.u[1],s.u[3],(v-z[1])/z[3]);return{t:s.t,u:[U(236),V(392),U(262),V(408)]}};
/* 体を描く。mode=0 ふつう、1＝影（青い残像） */
function body(x,y,f,A,sk,c,dk,tails,red,hf){const lk=A[14],rot=A[15]*D2*f,L=RG.leg,sink=(h,k,an)=>limb(L,0,0,[h,h-k,h-k+an],1,0)(L.end)[1]+Math.max(2*Math.sin((h-k+an)*D2),-8*Math.sin((h-k+an)*D2));
 const low=Math.max(sink(A[2],A[3],A[4]),sink(A[5],A[6],A[7])),hy=lerp(A[13],-low-(A[16]||0),lk);
 const piv=[x,y-(A[17]||0)*34],R=(X,Y)=>{if(!rot)return[X,Y];const k=Math.cos(rot),n=Math.sin(rot),dx=X-piv[0],dy=Y-piv[1];return[piv[0]+dx*k-dy*n,piv[1]+dx*n+dy*k]},ra=rot/D2*f;
 const ag=a=>a-ra,at=(ox,oy)=>R(x+ox*f,y+hy+oy),ln=A[0]*D2,up=(px,py)=>{const dx=(px-RG.body.cx)*RG.body.K,dy=(py-RG.body.y0)*RG.body.K;return[dx*Math.cos(ln)-dy*Math.sin(ln),dx*Math.sin(ln)+dy*Math.cos(ln)]};
 const leg=(n,ox,col)=>{const p=at(ox,-1),h=A[n];limb(L,p[0],p[1],[ag(h),ag(h-A[n+1]),ag(h-A[n+1]+A[n+2])],f,col)};
 const arm=(px,py,n,col)=>{const o=up(px,py),p=at(o[0],o[1]);return limb(RG.arm,p[0],p[1],[ag(A[n]),ag(A[n]+A[n+1]),ag(A[n]+A[n+1]+4)],f,col)(585)};
 arm(278,142,10,dk);leg(5,1.6,dk);if(tails&&red)tails(red,0);leg(2,-1.4,c);
 const sp=clamp(Math.abs(A[2]-A[5])/110,0,1),b=at(0,0),kF=Math.max(A[2],A[5]),kB=Math.min(A[2],A[5]);limb(RG.body,b[0],b[1],[ag(-A[0]),ag(sk)],f,c,v=>v<=.06?[1,1]:[1+(v-.06)*(.1+clamp(-kB-8,0,60)/60*.75),1+(v-.06)*(.1+clamp(kF-10,0,70)/70*.95)]);
 const n=up(264,104),h=at(n[0],n[1]);if(tails&&red)tails(red,1);{const F=hf||f;limb(RG.head,h[0],h[1],[-A[0]*.45*Math.sign(f*F)-A[1]-ra*Math.sign(f*F)],F,c)}
 const o=up(224,146),p=at(o[0],o[1]),H=limb(RG.arm,p[0],p[1],[ag(A[8]),ag(A[8]+A[9]),0],f,0),g=limb({...RG.arm,js:[272]},p[0],p[1],[ag(A[8]),ag(A[8]+A[9])],f,0)(588);
 const z=ZU[SW.n],s=IM[SW.n];if(z&&s){const a=ag(A[12])*D2,ux=Math.sin(a)*f,uy=Math.cos(a),vx=uy*f,vy=-ux*f,q=(X,Y)=>{const i=(X-SW.gx)*SW.K,j=(Y-SW.gy)*SW.K;return[g[0]+ux*i-vx*j*f,g[1]+uy*i-vy*j*f]},a0=q(z[0],z[1]),a1=q(z[0]+z[2],z[1]),a2=q(z[0]+z[2],z[1]+z[3]),a3=q(z[0],z[1]+z[3]);quad(s.t,a0[0],a0[1],a1[0],a1[1],a2[0],a2[1],a3[0],a3[1],s.u[0],s.u[1],s.u[2],s.u[3],c)}
 limb({...RG.arm,js:[272]},p[0],p[1],[ag(A[8]),ag(A[8]+A[9])],f,c);return{h,g,low}}
function drawHero(w,cx,cy,t){const P=w.P,x=P.x-cx,y=P.y-cy+1;if(P.hid){HV.a=null;return}const V=HV,wt=!!w.L.water,dt=clamp(t-V.lt,0,.05);V.lt=t;V.wt=wt;const dx=Math.abs(P.x-V.lx);V.lx=P.x;
 const vx=Math.abs(P.vx),run=P.gr&&vx>34;if(P.gr&&dx<60&&P.at<=0)V.ph+=vx*dt/STEP(vx);
 if(dt>0){/* 着地で腰が沈む・止まると体が前へ残る（ばね） */if(P.gr&&!V.gr&&!wt&&V.vy>120)V.hv-=Math.min(V.vy,820)*(run?.4:.56);V.air=P.gr?0:V.air+dt;V.gt=run&&P.at<=0&&P.da<=0?V.gt+dt:0;const n=Math.ceil(dt*240),h=dt/n,ac=dx>200||P.hurt>0?0:clamp((P.vx-V.vx)/dt,-2600,2600)*P.f*.0075;for(let i=0;i<n;i++){V.hv+=(-V.hp*560-V.hv*29)*h;V.hp=clamp(V.hp+V.hv*h,-13,1.5);V.lv+=((ac-V.le)*190-V.lv*12)*h;V.le+=V.lv*h}V.vx=P.vx;V.vy=P.vy;V.gr=P.gr;
  /* 息：走る・斬るで上がり、休むと落ちつく。いのちが少ないと、ずっと荒い */const lo=P.hp<=2&&!P.dead?1:0;V.ex=clamp(V.ex+(run&&vx>180||P.at>0||P.da>0?dt/7:-dt/6),0,1);V.w+=clamp(lo-V.w,-dt*2,dt*2);V.bp+=dt*(1.9+V.ex*3.4+V.w*1.8);
  /* いちばん近い敵を見る。近ければ構える */let E=null,ed=1e9;for(const e of w.E){if(e.dead||e.gone||e.hp<=0)continue;const d=Math.hypot(e.x-P.x,(e.y-(e.h||40)/2)-(P.y-46));if(d<ed){ed=d;E=e}}if(ed>300)E=null;V.ga=P.at>0?1.3:Math.max(0,V.ga-dt);const G1=(E&&ed<230||V.ga>0)&&!wt?1:0;V.g+=(G1-V.g)*(1-Math.exp(-dt*(G1?9:4)));V.st=P.gr&&vx<10&&P.at<=0&&!G1&&!P.dead&&P.hurt<=0?V.st+dt:0;
  const bk=E?(E.x-P.x)*P.f<-20&&!run:V.st>5&&((V.st-5)/6.5|0)%3===0&&(V.st-5)%6.5>.35&&(V.st-5)%6.5<2.8;const free=P.at<=0&&P.da<=0&&!P.dn&&!P.dead&&P.hurt<=0;V.hf+=clamp((bk&&free?-P.f:P.f)-V.hf,-dt*28,dt*28);const tl=E&&free?clamp(Math.atan2(E.y-(E.h||40)*.6-(P.y-52),Math.max(40,Math.abs(E.x-P.x)))/D2*.6,-24,20):0;V.lk+=(tl-V.lk)*(1-Math.exp(-dt*8))}
 if(P.jn<V.jn&&!P.gr&&!wt)V.fl=1;V.jn=P.jn;if(P.gr||P.at>0||P.dn||P.da>0)V.fl=0;V.fl=Math.max(0,V.fl-dt/.36);
 const G=POSE(P,t,V);if(!V.a||dx>200)V.a=G.slice();const sw=P.at>0&&(P.ab<.24||P.an===3),k=P.dead?14:sw?(P.ab<.05?34:70):P.da>0?46:P.hurt>0?34:P.gr&&Math.abs(P.vx)>34?26:P.gr?17:20,e=1-Math.exp(-k*dt);if(sw&&P.an!==V.an)for(const i of[8,9,12])V.a[i]=G[i];V.an=sw?P.an:0;for(let i=0;i<19;i++){let d=(G[i]||0)-(V.a[i]||0);const a0=V.a[i]||0;V.a[i]=a0+d*(run&&!sw&&(i>1&&i<8||i===14||i===16)?1-Math.exp(-lerp(20,300,sm(0,.22,V.gt))*dt):!sw&&LAG[i]?1-Math.exp(-k*LAG[i]*dt):i===15?1-Math.exp(-14*dt):i===12&&!sw?1-Math.exp(-Math.min(k,18)*dt):e);if(run&&!sw&&i>1&&i<8)V.a[i]=a0+clamp(V.a[i]-a0,-2700*dt,2700*dt)}
 const fr=P.at>0||P.da>0?34:15;V.f+=clamp(P.f-V.f,-dt*fr,dt*fr);const hf=Math.abs(V.hf)<.45?.45*Math.sign(V.hf||1):V.hf,f=Math.abs(V.f)<.4?.4*P.f:V.f;
 const tv=clamp(-P.f*P.vx*(wt?.16:.13),-52,20)*(P.f*P.vx>0?1:-.6)+(P.gr?0:clamp(P.vy*.03,-10,12));V.sv+=((tv-V.sk)*170-V.sv*15)*dt;V.sk+=V.sv*dt;const sk=clamp(V.sk+Math.sin(t*(Math.abs(P.vx)>40?13:2.1))*(Math.abs(P.vx)>40?3.4:1.2),-62,34);
 const A=V.a.slice();A[17]=0;{const l=clamp(V.le,-15,15);A[0]+=l;A[1]+=V.lk-l*.5;A[8]-=l*.9;A[10]-=l*1.3;A[12]-=l*.7}if(V.fl>0){A[15]+=360*(1-sm(0,1,V.fl));A[17]=1;const u=Math.sin(V.fl*Math.PI);A[2]+=30*u;A[3]+=30*u;A[5]+=70*u;A[6]+=70*u;A[0]+=20*u}
 const bl=P.inv>0&&P.hurt<=0&&P.da<=0&&!P.dead&&(t*14|0)%2?.42:1,am=TH[w.s].amb,m=(k,a)=>C(Math.min(1,am[0]*1.05)*k,Math.min(1,am[1]*1.05)*k,Math.min(1,am[2]*1.05)*k,a);
 if(P.gr)spr(GLOW,x,y,66,13,C(0,0,0,.5));lit(x,y-34,72,TH[w.s].lamp,.13);
 if(P.da>0)for(let i=3;i>0;i--){const c=C(.35,.65,1,.26-i*.055,1);body(x-P.f*i*17,y,P.f,A,sk,c,c)}
 const tails=(r,j)=>{if(!V.T)return;const q=V.T[j],c0=C(.95*am[0],.9*am[1],.9*am[2],bl),c1=C(.62*am[0],.55*am[1],.62*am[2],bl);band(r,curve(flut(q.p,t,j*1.9,wt?2.2:lerp(1.3,4.2,sm(20,250,Math.abs(P.vx)))).map(o=>[o[0]-cx,o[1]-cy])),k=>1.5+2*Math.sin(Math.min(1,k*1.1+.1)*Math.PI*.55),j?c0:c1)};
 const X=x+(A[18]||0)*f,Y=y-(P.dead?10*sm(0,.45,P.dead):0),o=body(X,Y,f,A,sk,m(1,bl),m(.66,bl),tails,RED(),hf);if(bl===1)body(X,Y,f,A,sk,C(.13,.14,.17,1,1),C(.05,.06,.09,1,1),0,0,hf);
 const nx=o.h[0]+cx-P.f*5.5,ny=o.h[1]+cy+1;if(!V.T||dx>200)V.T=[mkTail(nx,ny,4.3),mkTail(nx,ny,5)];V.T.forEach((q,j)=>stepTail(q,nx,ny+j*1.6,P.f,dt,wt?14:lerp(17,46,sm(20,240,Math.abs(P.vx)))-j*3,wt?1:lerp(24,13,sm(20,240,Math.abs(P.vx)))+j*5));P.pose=P.at>0?'s'+P.an:P.gr?(Math.abs(P.vx)>34?'run':'idle'):'air'}

/* 音：曲も効果音も、その場で作る */
const SND=(()=>{let ac,out,mus,rev,on=1,cur=0,boss=0,next=0,bt=0,nb;const mt=m=>440*Math.pow(2,(m-69)/12);
const init=()=>{if(ac){if(ac.state!=='running')ac.resume();return}try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ac=new(window.AudioContext||webkitAudioContext)();const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;out=ac.createGain();out.gain.value=.85;out.connect(cp);cp.connect(ac.destination);mus=ac.createGain();mus.gain.value=.5;mus.connect(out);
 const n=ac.sampleRate*2.6|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.8)}rev=ac.createConvolver();rev.buffer=b;const rg=ac.createGain();rg.gain.value=.34;rev.connect(rg);rg.connect(out);
 nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;ac.resume();next=ac.currentTime+.1;setInterval(sched,60)};
const env=(t,a,d,v,to=out,wet=0)=>{const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0004,t+a+d);g.connect(to);if(wet){const w=ac.createGain();w.gain.value=wet;g.connect(w);w.connect(rev)}return g};
const osc=(ty,f,t,a,d,v,o={})=>{const s=ac.createOscillator();s.type=ty;s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+a+d*(o.k||.8));if(o.det)s.detune.value=o.det;const g=env(t,a,d,v,o.bus,o.wet);if(o.lp){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;s.connect(l);l.connect(g)}else s.connect(g);s.start(t);s.stop(t+a+d+.05)};
const noi=(t,a,d,v,f0,f1,q=1,o={})=>{const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const l=ac.createBiquadFilter();l.type=o.ty||'bandpass';l.Q.value=q;l.frequency.setValueAtTime(f0,t);l.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+a+d);s.connect(l);l.connect(env(t,a,d,v,o.bus,o.wet));s.start(t,Math.random()*.9);s.stop(t+a+d+.05)};
/* 曲：和音の並び・速さ・音色を面ごとに変える */
const SG=[{bpm:74,ch:[[50,57,62,65,69],[46,53,58,62,65],[53,57,60,65,69],[48,55,60,64,67]],arp:[0,2,3,4,3,2,1,2],w:'triangle',oct:12,mel:[77,0,76,74,0,72,74,0,69,0,72,74,0,0,0,0]},
{bpm:84,ch:[[45,52,57,60,64],[41,48,57,60,65],[43,50,55,59,62],[40,47,55,59,64]],arp:[0,3,2,4,1,3,2,4],w:'sine',oct:24,mel:[76,0,0,72,74,0,71,0,69,0,0,0,71,72,0,0]},
{bpm:66,ch:[[49,56,61,64,68],[45,52,61,64,69],[47,54,59,63,66],[44,51,59,63,68]],arp:[0,2,4,3,1,4,2,3],w:'sine',oct:12,mel:[80,0,0,0,78,0,76,0,75,0,0,0,73,0,0,0]},
{bpm:96,ch:[[50,57,62,64,69],[48,55,60,62,67],[45,52,57,60,64],[43,50,57,59,62]],arp:[0,2,3,4,2,3,1,4],w:'triangle',oct:12,mel:[74,76,79,0,81,0,79,76,74,0,72,0,69,0,72,74]},
{bpm:72,ch:[[52,59,64,66,71],[48,55,64,67,71],[45,52,60,64,69],[47,54,59,64,66]],arp:[4,2,3,1,4,3,2,0],w:'sine',oct:24,mel:[83,0,0,79,0,0,78,0,76,0,0,0,74,0,0,0]},
{bpm:88,ch:[[43,50,55,58,62],[39,46,55,58,63],[36,48,55,60,63],[38,50,54,57,60]],arp:[0,2,4,2,3,2,4,2],w:'sawtooth',oct:12,mel:[74,0,75,74,70,0,67,0,72,0,70,69,0,0,0,0]}];
const sched=()=>{if(!ac||!on||ac.state!=='running')return;if(next<ac.currentTime-.5)next=ac.currentTime+.05;const g=SG[cur],sp=60/(g.bpm*(boss?1.32:1))/2;while(next<ac.currentTime+.22){const i=bt%8,bar=bt/8|0,c=g.ch[bar%4],t=next,b={bus:mus,wet:.7};
 if(i===0){for(const[k,n]of c.slice(1,4).entries()){osc('sawtooth',mt(n),t,.5,sp*8.5,.032,{...b,lp:680,det:k*5-5});osc('triangle',mt(n+12),t,.9,sp*8,.022,{...b,det:4})}osc('sine',mt(c[0]-12),t,.03,sp*7,.17,{bus:mus})}
 const n=c[g.arp[i]%c.length]+g.oct;osc(g.w,mt(n),t,.006,g.w==='sawtooth'?.22:.75,g.w==='sawtooth'?.03:.062,{...b,lp:g.w==='sawtooth'?1500:5200});if(cur===4||cur===2)osc('sine',mt(n+12),t,.004,1.2,.016,b);
 const m=g.mel[(bt)%16];if(m&&(bar%8)>1&&!boss){osc('triangle',mt(m),t,.03,sp*3.2,.075,b);osc('sine',mt(m),t,.05,sp*3.5,.05,{...b,det:7})}
 if(boss||cur===3||cur===5){const k=boss?1:.5;if(i%4===0)osc('sine',130,t,.003,.24,.38*k,{to:42,bus:mus});if(i===(boss?2:4)||boss&&i===6)noi(t,.002,.13,.13*k,1900,900,.8,{bus:mus,wet:.3});noi(t,.001,.035,.035*k,8500,7000,1.5,{bus:mus})}
 if(boss){osc('sawtooth',mt(c[0]-12+(i%4===3?12:0)),t,.004,.15,.11,{bus:mus,lp:620});if(i%2===0)osc('square',mt(c[(bt*3)%5]+12),t,.004,.12,.02,{...b,lp:2200})}
 bt++;next+=sp}};
let lt={};const fx=(k,o)=>{if(!ac||!on||ac.state!=='running')return;const t=ac.currentTime;if(lt[k]&&t-lt[k]<.035)return;lt[k]=t;const R=.94+Math.random()*.12;switch(k){
 case'swing':noi(t,.012,o===3?.24:.13,o===3?.5:.34,(o===2?1300:3400)*R,(o===2?4600:700)*R,1.1,{wet:.1});osc('sine',1900*R,t,.004,.14,.03,{to:900});break;
 case'hit':noi(t,.001,.09,.55,2600*R,500,.7);osc('triangle',210*R,t,.001,.13,.5,{to:62});osc('square',900*R,t,.001,.03,.09);if(o>1)osc('sine',110,t,.001,.28,.55,{to:38});break;
 case'clang':osc('triangle',1870*R,t,.001,.28,.15,{wet:.3});osc('sine',2790*R,t,.001,.4,.1,{wet:.3});noi(t,.001,.04,.2,5200,3000);break;
 case'kill':osc('triangle',420*R,t,.002,.3,.24,{to:1250,wet:.5});noi(t,.004,.35,.3,1500,5200,.7,{wet:.4});break;
 case'jump':noi(t,.006,.09,.12,700,1700);osc('sine',290*R,t,.004,.11,.12,{to:540});break;case'jump2':noi(t,.006,.13,.15,1100,3100,1,{wet:.2});osc('sine',440*R,t,.004,.15,.13,{to:910,wet:.2});break;
 case'swim':noi(t,.03,.2,.2,420,900,1.2);break;case'dash':noi(t,.01,.24,.42,900,4300,.8,{wet:.2});break;case'land':noi(t,.002,.09,.2,420,140,.8,{ty:'lowpass'});break;
 case'hurt':osc('sawtooth',330,t,.003,.28,.26,{to:85,lp:1500});noi(t,.002,.2,.42,1300,220);break;case'dead':osc('sine',440,t,.01,1.6,.32,{to:55,wet:.8});break;
 case'gem':{const n=[76,79,81,84,86,88][(lt.g=(lt.g||0)+1)%6];osc('sine',mt(n),t,.003,.35,.12,{wet:.5});osc('sine',mt(n+12),t+.045,.003,.4,.07,{wet:.5});break}
 case'heart':[72,76,79,84].forEach((n,i)=>osc('triangle',mt(n),t+i*.07,.004,.6,.15,{wet:.6}));break;case'bounce':osc('sine',170,t,.004,.34,.4,{to:660,wet:.3});break;
 case'flower':[69,74,76,81,86].forEach((n,i)=>osc('sine',mt(n),t+i*.06,.004,1.1,.11,{wet:.9}));break;case'bell':[196,392.8,523,784,1180].forEach((f,i)=>osc('sine',f,t,.003,3.2-i*.4,.2/(i*.6+1),{wet:.8}));break;
 case'shatter':noi(t,.001,.3,.3,5200,1700,1,{wet:.3});for(let i=0;i<4;i++)osc('sine',1900+Math.random()*2400,t+i*.025,.001,.2,.05,{wet:.4});break;case'crack':noi(t,.001,.07,.26,1500,700);break;
 case'tele':osc('sine',880*R,t,.01,.14,.055,{to:1330});break;case'zap':case'warp':osc('sawtooth',560,t,.005,.26,.07,{to:k==='zap'?120:1500,lp:2600,wet:.4});noi(t,.004,.2,.1,3000,1500);break;
 case'roar':osc('sawtooth',98,t,.05,.9,.34,{to:46,lp:560,wet:.5});noi(t,.05,.8,.34,520,150,.7,{wet:.4});break;case'slam':case'thud':{const v=k==='slam'?1:.5;osc('sine',95,t,.002,.45,.75*v,{to:28});noi(t,.002,.35,.42*v,480,80,.7,{ty:'lowpass'});break}
 case'boom':osc('sine',120,t,.002,.7,.9,{to:26});noi(t,.002,.6,.75,1700,90,.6,{ty:'lowpass',wet:.3});break;case'gust':noi(t,.25,.9,.3,500,1300,.8,{wet:.3});break;case'cut':osc('triangle',1300*R,t,.002,.1,.12,{to:2400,wet:.3});break;case'fuse':noi(t,.1,1.3,.09,6000,7500,2);break;case'fall':osc('sine',620,t,.01,.55,.17,{to:85});break;case'ui':osc('sine',660,t,.004,.2,.12,{to:990,wet:.4});break;
 case'bossdown':for(let i=0;i<5;i++)noi(t+i*.14,.003,.4,.32,1400+i*300,240,.7,{wet:.6});osc('sine',88,t,.004,1.6,.7,{to:26});[62,69,74,78,81,86].forEach((n,i)=>osc('triangle',mt(n),t+.8+i*.11,.01,2,.12,{wet:.9}));break;
 case'clear':[62,66,69,74,78,81].forEach((n,i)=>osc('triangle',mt(n),t+i*.12,.01,1.8,.13,{wet:.8}));break}};
return{init,fx,song:(s,b=0)=>{if(cur!==s||boss!==b){cur=s;boss=b;bt=0;if(ac)next=Math.max(next,ac.currentTime+.35)}},toggle:()=>{on=on?0:1;if(out)out.gain.value=on?.85:0;return on},wake:()=>{if(ac&&ac.state!=='running')ac.resume()},sleep:()=>ac&&ac.suspend(),get ac(){return ac}}})();

/* 進行・操作・画面をまとめる */
let W0=null,mode='title',stg=1,hp=6,acc=0,last=0,T=0,cam={x:0,y:230},shake=0,stop=0,slow=1,fade=1,fadeTo=0,fcol=[.02,.02,.04],hurtF=0,bgk=0,tot=0,hits=0,gems=0,endT=0,lam=0,titleT=0;const MH=6,LAST=window.LAST||5;   // LAST：遊べる最後の面。小さくすると、その面のあと「旅はつづく」で終わる

const I={x:0,jump:0,jh:0,down:0,dash:0,atk:0},keys={},ptr=new Map;
/* 操作：左の親指で動く。右のボタンで、斬る・跳ぶ・駆ける */
let UZ=1;const uz=()=>{UZ=clamp(Math.min(innerWidth,innerHeight)/430,1,1.75);document.documentElement.style.setProperty('--z',UZ.toFixed(3));sx.style.left=sx.style.top=''};
const sx=$('#stick'),nub=$('#nub');let st=null,ho={};
const BT={ba:'atk',bj:'jump',bd:'dash'};const press=(k)=>{if(k==='jump'){I.jump=1;I.jh=1}else I[k]=1};
for(const id in BT){const e=$('#'+id),k=BT[id];e.addEventListener('pointerdown',v=>{v.preventDefault();try{e.setPointerCapture(v.pointerId)}catch(_){}e.classList.add('on');press(k)});for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,()=>{e.classList.remove('on');if(k==='jump')I.jh=0})}
/* 指を離した合図が届かないことがある（通知・画面の切りかえ・はしのスワイプ）。古い指は覚え続けず、新しい指をいつも優先する */
const offS=()=>{st=null;nub.style.transform='';sx.classList.remove('on')},offAll=()=>{offS();for(const k in keys)keys[k]=0;I.x=I.down=I.jh=I.jump=I.atk=I.dash=0;for(const id in BT)$('#'+id).classList.remove('on')};
$('#left').addEventListener('pointerdown',v=>{v.preventDefault();offS();const r=$('#left').getBoundingClientRect();st={id:v.pointerId,x:v.clientX,y:v.clientY};try{$('#left').setPointerCapture(v.pointerId)}catch(_){}sx.style.left=v.clientX-r.left+'px';sx.style.top=v.clientY-r.top+'px';sx.classList.add('on')});
$('#left').addEventListener('pointermove',v=>{if(!st||v.pointerId!==st.id)return;let dx=v.clientX-st.x,dy=v.clientY-st.y;const l=Math.hypot(dx,dy);if(l>46*UZ){const m=46*UZ/l;st.x+=dx*(1-m);st.y+=dy*(1-m);dx*=m;dy*=m}nub.style.transform=`translate(${dx}px,${dy}px)`;st.dx=Math.abs(dx)<9*UZ?0:clamp(dx/26/UZ,-1,1);st.dn=dy>22*UZ&&dy>Math.abs(dx)*.75?1:0});
for(const n of['pointerup','pointercancel','lostpointercapture'])addEventListener(n,v=>{if(st&&v.pointerId===st.id)offS()},true);
for(const n of['touchstart','touchend','touchcancel'])addEventListener(n,e=>{const l=[...e.touches].map(t=>t.target);if(st&&st.tc&&!l.some(t=>$('#left').contains(t)))offS();if(n==='touchstart'&&st&&l.some(t=>$('#left').contains(t)))st.tc=1;if(!l.some(t=>$('#bj').contains(t)))I.jh=keys.jump||0;for(const id in BT)if(!l.some(t=>$('#'+id).contains(t)))$('#'+id).classList.remove('on')},{capture:true,passive:true});
addEventListener('blur',offAll);addEventListener('pagehide',offAll);
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowDown:'d',KeyS:'d',ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyZ:'jump',KeyK:'jump',KeyX:'atk',KeyJ:'atk',Enter:'atk',KeyC:'dash',KeyL:'dash',ShiftLeft:'dash',ShiftRight:'dash'};
addEventListener('keydown',e=>{const k=KM[e.code];if(e.code==='Escape'||e.code==='KeyP'){pause();return}if(!k)return;if(document.activeElement&&document.activeElement.tagName==='BUTTON'&&mode!=='play'&&(e.code==='Enter'||e.code==='Space'))return;e.preventDefault();if(e.repeat)return;keys[k]=1;if(k==='jump'||k==='atk'||k==='dash')press(k)});addEventListener('keyup',e=>{const k=KM[e.code];if(k){keys[k]=0;if(k==='jump')I.jh=0}});
const readI=()=>{I.x=(keys.r?1:0)-(keys.l?1:0)||(st&&st.dx)||0;I.down=keys.d||(st&&st.dn)||0;if(window.BOT)BOT(I,W0)};
/* 画面の文字 */
const lampS=(on)=>`<svg viewBox="0 0 24 30" class="${on?'':'off'}"><path d="M12 1.500C15 7 20.500 10.500 20.500 18a8.500 9 0 0 1-17 0C3.500 13 8 10 12 1.500z"/><path class="i" d="M12 13c2 3 4 4.500 4 7.500a4 4.500 0 0 1-8 0C8 17.500 10.500 16 12 13z"/></svg>`;
let lastHud='';const hud=()=>{const P=W0&&W0.P;if(!P)return;const k=Math.max(0,P.hp)+'|'+stg+'|'+(gems+W0.gems);if(k!==lastHud){lastHud=k;$('#life').innerHTML=Array.from({length:MH},(_,i)=>lampS(i<P.hp)).join('');$('#life').setAttribute('aria-label','いのち '+Math.max(0,P.hp));$('#gem').textContent='かけら '+(gems+W0.gems)}const B=W0.B;$('#boss').hidden=!B||mode!=='play'||B.dead;if(B)$('#bbar').style.transform=`scaleX(${Math.max(0,B.hp/B.mhp)})`};
const show=(id)=>{offAll();if(id==='title')titleB();for(const n of['title','card','over','end','pausep'])$('#'+n).hidden=n!==id;$('#ui').classList.toggle('play',mode==='play'||mode==='pause');};
const need=s=>['bg'+s+'a','bg'+s+'b','mid'+s+'a','mid'+s+'b','gnd'+s,'cap'+s,'pl'+s,'b'+s,'b'+s+'x',...[1,2,3,4,5].map(i=>'e'+s+i),...[[],['g_shroom','g_leaf','g_flower'],['g_shell','g_urchin'],['g_cloud','g_crumble','g_bell'],['g_icicle','g_floe','g_wall'],['g_gear','g_blade','g_glass']][s]];
const loaded=new Map;const load=(n,left)=>{if(!loaded.has(n))loaded.set(n,new Promise(r=>{const i=new Image;i.onload=()=>{IM[n]=asS(tex(i),i.naturalWidth,i.naturalHeight);r()};i.onerror=()=>{console.error('絵が読めない '+n);r()};i.src='e/'+n+'.webp'}));return loaded.get(n)};

const drop=s=>{for(const n of need(s))if(IM[n]){gl.deleteTexture(IM[n].t);delete IM[n];loaded.delete(n)}};
async function enter(s,h){mode='card';stg=s;hp=h;fadeTo=1;const th=TH[s];$('#cs').textContent=['','一','二','三','四','五'][s]+'の地';$('#cn').textContent=th.n;$('#cl').textContent=th.line;show('card');$('#card').classList.remove('go');void $('#card').offsetWidth;$('#card').classList.add('go');
 const t0=performance.now();for(let i=1;i<6;i++)if(i!==s&&!(i===1&&s===0))drop(i);await Promise.all([...need(s),...HERO,...(s===5?['hime']:[])].map(n=>load(n)));const wd=Math.max(0,(window.FAST?0:2300)-(performance.now()-t0));await new Promise(r=>setTimeout(r,wd));if(mode!=='card')return;
 W0=world(s,h);W0.mh=MH;cam.x=0;cam.y=camY();bgk=0;PT=[];slashT=[];acc=0;stop=0;slow=1;lam=0;hurtF=0;for(const k of['jump','atk','dash'])I[k]=0;mode='play';save();fade=1;fadeTo=0;SND.song(s);show('');hud()}
/* つづきから：新しい面に入るたびに、その面の頭を覚える。灯が尽きたら消えて、はじめから（難しさは変えない） */
const SK='akari.tsuzuki',save=()=>{try{stg>1?localStorage.setItem(SK,JSON.stringify({s:stg,tot,hits,gems})):0}catch(_){}},wipe=()=>{try{localStorage.removeItem(SK)}catch(_){}},saved=()=>{try{const a=JSON.parse(localStorage.getItem(SK)),n=v=>Number.isFinite(v)&&v>=0?v:0;return a&&Number.isInteger(a.s)&&a.s>1&&a.s<=LAST?{s:a.s,tot:n(a.tot),hits:n(a.hits),gems:n(a.gems)}:null}catch(_){return null}};
const titleB=()=>{const a=saved();$('#tz').hidden=!a;$('#go').classList.toggle('k',!!a);$('#go').textContent=a?'はじめから':'旅に出る';if(a)$('#tz').textContent='つづきから　'+TH[a.s].n};$('#tz').onclick=()=>{const a=saved();if(!a)return start();SND.init();SND.fx('ui');tot=a.tot;hits=a.hits;gems=a.gems;enter(a.s,MH)};
const start=()=>{SND.init();SND.fx('ui');tot=0;hits=0;gems=0;enter(window.STG||1,MH)};
const pause=()=>{if(mode==='play'){mode='pause';show('pausep');SND.sleep()}else if(mode==='pause'){mode='play';show('');SND.wake();last=performance.now()}};
$('#go').onclick=start;$('#again').onclick=()=>{SND.init();enter(1,MH);tot=0;hits=0;gems=0};$('#fin').onclick=()=>{mode='title';fade=1;fadeTo=0;show('title');SND.song(0)};$('#pb').onclick=pause;$('#cont').onclick=pause;$('#quit').onclick=()=>{SND.wake();mode='title';W0=null;fade=1;fadeTo=0;show('title');SND.song(0);load('title')};$('#snd').onclick=e=>{e.target.textContent=SND.toggle()?'音を消す':'音を出す'};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')pause();else SND.sleep()}else if(mode!=='pause')SND.wake()});addEventListener('pointerdown',()=>{if(mode!=='pause')SND.wake()},true);
const camY=()=>{const L=W0.L,P=W0.P;return clamp(P.y-VH*.68,-430,Math.max(-430,(L.float?760:680)-VH))};
/* 起きたことを、音と光にする */
const jolt=(n)=>{shake=Math.max(shake,n)};
function events(w){const P=w.P;for(const e of w.ev){const{k,x,y,o}=e,c=TH[w.s].lamp;if(!['dust','puff','bossdown'].includes(k)||k==='bossdown')SND.fx(k,o);switch(k){
 case'swing':if(o<5)addSlash(P,o);break;
 case'hit':{const dir=P.x<x?1:-1;stop=Math.max(stop,o>1?.075:.045);jolt(o>1?5:2.5);part({x,y,s:20,e:46,life:.16,f:STAR,c:[1,.95,.8],r:Math.random()});part({x,y,s:16,e:44,life:.24,f:RING,c:[1,.8,.5],a:.8});for(let i=0;i<9;i++){const a=(dir>0?0:Math.PI)+rnd(-.9,.9),v=rnd(130,460);part({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,d:3,g:400,s:rnd(3,7),life:rnd(.2,.5),st:1,c:[1,.85,.5]})}break}
 case'clang':jolt(2);burst(x,y,9,260,{st:1,s:5,life:.3,c:[1,.95,.7],g:500});part({x,y,s:10,e:36,life:.2,f:STAR,c:[1,1,.9]});break;
 case'kill':case'bossdown':{const b=k==='bossdown';jolt(b?14:4);stop=Math.max(stop,b?.25:.06);burst(x,y,b?70:20,b?420:210,{s:b?11:8,life:b?1.5:.8,c,g:-60});burst(x,y,b?40:12,b?300:170,{f:SMOKE,s:b?42:21,e:26,life:b?1.3:.6,c:c.map(v=>v*.5),a:.55});part({x,y,s:20,e:b?330:95,life:b?.9:.35,f:RING,c});for(let i=0;i<(b?26:5);i++)part({x:x+rnd(-20,20),y:y+rnd(-20,20),vx:rnd(-40,40),vy:rnd(-150,-40),s:rnd(2,4),life:rnd(1,2.2),c:[1,1,.9]});break}
 case'hurt':hurtF=1;jolt(8);stop=.1;hits++;burst(x,y,15,280,{st:1,s:6,life:.45,c:[1,.4,.35]});break;case'dead':slow=.35;fcol=[.02,.01,.03];break;
 case'jump2':part({x,y:y-3,s:12,e:34,life:.3,f:RING,c,a:.8});burst(x,y,8,120,{s:5,life:.45,c});break;case'jump':case'land':for(let i=0;i<(k==='land'?7:4);i++)part({x:x+rnd(-10,10),y:y-3,vx:rnd(-85,85),vy:rnd(-45,-8),s:rnd(6,12),e:9,life:.42,f:SMOKE,c:TH[w.s].mid,a:.42,d:3});break;
 case'swim':case'zap':burst(x,y,k==='swim'?6:4,90,{f:k==='swim'?BUB:GLOW,s:5,life:.7,c:[.7,1,1],g:-120});break;case'dash':jolt(2);for(let i=0;i<10;i++)part({x:x-P.f*rnd(0,30),y:y+rnd(-24,24),vx:-P.f*rnd(80,300),s:rnd(4,9),life:.35,st:1,c:[.6,.85,1]});break;
 case'gem':burst(x,y,7,120,{s:5,life:.5,c:[1,.9,.55]});break;case'heart':burst(x,y,18,170,{s:7,life:.8,c:[1,.6,.4],g:-80});break;case'bounce':burst(x,y,14,220,{s:6,life:.6,c});part({x,y,s:20,e:55,life:.35,f:RING,c});break;
 case'flower':burst(x,y,26,240,{s:7,life:1.1,c:[1,.8,.4],g:-40});break;case'shatter':burst(x,y,17,280,{f:SHARD,s:6,life:.8,c:w.s===5?[.7,.62,.8]:[.75,.95,1],g:900,add:.4});jolt(3);break;case'crack':case'fallrock':burst(x,y,6,90,{f:SHARD,s:4,life:.6,c:[.7,.6,.55],g:900,add:0});break;
 case'slam':case'thud':jolt(k==='slam'?9:3);for(let i=0;i<14;i++)part({x:x+rnd(-24,24),y:y-4,vx:rnd(-260,260),vy:rnd(-110,-10),s:rnd(9,20),e:16,life:.6,f:SMOKE,c:TH[w.s].mid,a:.5,d:3});break;case'boom':jolt(12);burst(x,y,30,420,{s:13,life:.6,c:[1,.55,.15]});burst(x,y,16,220,{f:SMOKE,s:36,e:30,life:.9,c:[.5,.25,.15],a:.7});part({x,y,s:30,e:110,life:.3,f:RING,c:[1,.8,.5]});break;
 case'cut':case'puff':burst(x,y,7,150,{s:5,life:.35,c:SC[o]||[1,1,1]});break;case'dust':part({x,y,vx:rnd(-20,20),vy:rnd(-40,0),s:6,life:.6,c,a:.6});break;case'warp':part({x,y,s:20,e:70,life:.4,f:RING,c});burst(x,y,14,160,{f:SNOW,s:6,life:.7,c:[.8,.95,1]});break;
 case'boss':SND.song(w.s,1);$('#bname').textContent=o.D.n;SND.fx('roar');jolt(6);break;case'fall':hits++;fade=1;hurtF=.7;break}}w.ev.length=0}
/* 動きは毎秒60回きざみ。画面のコマがその間に来たら、前と今の間の場所に描く（描いたら元に戻す） */
let SN=[],SB=[];const snap=w=>{SN=[];const a=o=>o&&SN.push([o,o.x,o.y,o.hx,o.hy]);a(w.P);for(const e of w.E)a(e);for(const q of w.sh)a(q);if(w.B&&!w.E.includes(w.B))a(w.B);for(const g of w.G)if(Math.abs((g.x||0)-w.P.x)<1500){if(g.hx!==undefined)a(g);if(g.pf)for(const p of g.pf)a(p)}};
const tween=k=>{k=clamp(k,0,1);SB=[];for(const[o,x,y,hx,hy]of SN){SB.push([o,o.x,o.y,o.hx,o.hy]);if(Math.abs(o.x-x)<40&&Math.abs(o.y-y)<40){o.x=lerp(x,o.x,k);o.y=lerp(y,o.y,k)}if(hx!==undefined&&Math.abs(o.hx-hx)<40){o.hx=lerp(hx,o.hx,k);o.hy=lerp(hy,o.hy,k)}}},untween=()=>{for(const[o,x,y,hx,hy]of SB){o.x=x;o.y=y;if(hx!==undefined){o.hx=hx;o.hy=hy}}SB=[]};
/* 1コマ */
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000||0);last=now;if(!RW)resize();T+=mode==='pause'?0:dt;const w=W0;perf(dt);
 if(mode==='play'&&w){if(stop>0)stop-=dt;else{acc+=dt*slow;let n=0;while(acc>=DT&&n++<4){acc-=DT;if(acc<DT)snap(w);readI();if(w.done&&!window.BOT)I.atk=I.dash=0;tick(w,I);I.jump=I.atk=I.dash=0;events(w);after(w)}}tot+=dt;stepPt(dt*(stop>0?.2:slow));tween(acc/DT);for(const s of slashT){s.t+=dt;s.x=s.who.x+s.f*8;s.y=s.who.y-34}slashT=slashT.filter(s=>s.t<s.life);
  const P=w.P,vx=P.x+P.f*VW*.07-VW*.45+clamp(P.vx*.12,-40,40);let x=vx;const hi=w.L.W-VW;x=clamp(x,0,hi);if(w.lk){const a=w.lk[0],b=w.lk[1];x=VW>b-a?(a+b-VW)/2:clamp(x,a,b-VW)}cam.x+=(x-cam.x)*Math.min(1,dt*(w.lk?3.2:5.5));cam.y+=(camY()-cam.y)*Math.min(1,dt*4.2);bgk+=((P.x>w.L.bg2?1:0)-bgk)*dt*.8;hud()}
 shake*=Math.exp(-dt*9);hurtF=Math.max(0,hurtF-dt*2.4);fade+=(fadeTo-fade)*Math.min(1,dt*(fadeTo?5:2.6));if(!gl.isContextLost())render(w);untween()}
function after(w){const P=w.P;if(w.done){if(w.done<.7)slow=.3;else slow=1;if(w.done<2.2&&Math.random()<.12&&w.B)burst(w.B.x+rnd(-60,60),w.B.y-60+rnd(-50,50),12,200,{s:9,life:.9,c:TH[w.s].lamp});if(w.done>1.6&&!w.lamp){w.lamp={x:clamp(w.B.x,w.lk[0]+120,w.lk[1]-120),y:w.L.ay-90};SND.song(w.s,0);SND.fx('clear')}
  if(w.lamp&&!w.took&&Math.hypot(P.x-w.lamp.x,P.y-30-w.lamp.y-60)<62){w.took=1;w.tk=0;lam=stg;burst(w.lamp.x,w.lamp.y+50,60,330,{s:10,life:1.5,c:TH[w.s].lamp});SND.fx('flower')}
  if(w.took){w.tk+=DT;if(w.s<5&&w.s!==LAST){if(w.tk>1.3){fcol=[.85,.95,1];fadeTo=1}if(w.tk>2.1&&mode==='play'){gems+=w.gems;fcol=[.02,.02,.04];enter(w.s+1,MH)}}else if(w.s<5){if(!w.fin&&w.tk>1.2){w.fin=1;endT=0;SND.song(0)}}else if(!w.hime)w.hime={x:clamp(P.x+(P.x<(w.lk[0]+w.lk[1])/2?190:-190),w.lk[0]+80,w.lk[1]-80),t:0}}
  if(w.hime){w.hime.t+=DT;if(w.hime.t>1.2&&Math.abs(P.x-w.hime.x)<74&&!w.fin){w.fin=1;endT=0;SND.song(0)}}if(w.fin){endT+=DT;I.x=0;if(endT>1.6){fcol=[1,.95,.85];fadeTo=1}if(endT>3&&mode==='play'){gems+=w.gems;mode='end';wipe();fade=1;fadeTo=0;const al=w.s===5;$('#eh').textContent=al?'夜が明ける':'旅はつづく';$('#el').innerHTML=al?'五つの灯がそろい、城の影は消えた。<br>「迎えに来てくれると、知っていました」':'灯は'+['','ひとつ','ふたつ','みっつ','よっつ'][w.s]+'ともった。残りの地は、いま作っている。';$('#et').textContent=`かかった時間 ${Math.floor(tot/60)}分${Math.floor(tot%60)}秒　傷ついた数 ${hits}　かけら ${gems}`;show('end')}}}
 if(P.dead&&mode==='play')wipe();if(P.dead>1.5&&mode==='play'){mode='over';fadeTo=0;slow=1;$('#ot').textContent=TH[w.s].n+'で、灯が尽きた。';show('over');SND.song(0)}}
/* ---- 1枚を描く ---- */
function render(w){ct=null;const t=T,th=w?TH[w.s]:TH[1],s=w?w.s:0,cx=(w?cam.x:0)+(Math.random()-.5)*shake,cy=(w?cam.y:0)+(Math.random()-.5)*shake;
 if(!w||mode==='title'||mode==='card'||mode==='end'){titleR(t);return}
 to(FB.sc);const a=IM['bg'+s+'a'],b=IM['bg'+s+'b'];if(a&&b){const pr=clamp(cx/Math.max(1,w.L.W-VW),0,1),bh=VH*1.12,bw=bh*a.w/a.h,ox=(pr*Math.max(0,bw-VW))/bw,vy=clamp((cy+430)/(660),0,1)*.08/1.12;const P=BG[s];gl.disable(gl.BLEND);full(P,u=>{gl.uniform1i(u.sa,0);gl.uniform1i(u.sb,1);gl.uniform1f(u.t,t);gl.uniform1f(u.asp,VW/VH);gl.uniform1f(u.k,sm(0,1,bgk));gl.uniform4f(u.r,ox,vy,Math.min(1,VW/bw),1/1.12*(1));gl.uniform2f(u.cam,cx,cy)},a.t,b.t);gl.enable(gl.BLEND);ct=null}
 const m=th.mid,f=th.fog;layer(w,t,cx,cy,.32,330,VH+34+110*.2,C(m[0],m[1],m[2],.8),s*100,430);fogq(t,cx,VH*.72,VH*.75,f,.5,9,.36);layer(w,t,cx,cy,.58,430,VH+90,C(m[0]*.62,m[1]*.62,m[2]*.66,.96),s*100+50,640);fogq(t+50,cx,VH*.86,VH*.6,f,.42,-14,.6);air(th.fx,t,cx,cy,0,.75,1);
 props(w,cx,cy,t);for(const e of w.E)if(e.D.eel)drawE(w,e,cx,cy,t);
 if(s===5)for(const p of w.L.wat){const y=p.y-cy-50;if(y<VH)rect(GRAD.t,p.x-cx-4,y,p.w+8,VH-y+12,C(.05,.02,.09,1),...GRAD.u)}   // 城の穴は、底へいくほど暗い
 for(const o of w.L.sol)if(o.ceil)drawGround(w,o,cx,cy);for(const o of w.L.sol)if(!o.ceil)drawGround(w,o,cx,cy);
 if(!th.wat&&s!==5)for(const p of w.L.wat)if(!w.L.float)rect(GRAD.t,p.x-cx-30,p.y-cy-70,p.w+60,150,C(f[0]*1.6,f[1]*1.2,f[2]*2.2,.9,1),...[GRAD.u[0],GRAD.u[1],GRAD.u[2],GRAD.u[3]]);
 for(const k of w.L.spk)spikes(w,k,cx,cy,t);for(const p of w.L.one)plat(w,p.x-cx,p.y-cy,p.w);for(const g of w.G)if(g.t!=='cur'&&g.t!=='wind')drawG(w,g,cx,cy,t);
 for(const i of w.L.it){if(i.got)continue;const x=i.x-cx,y=i.y-cy+Math.sin(t*2.4+i.x*.05)*4;if(x<-30||x>VW+30)continue;if(i.k==='h'){lit(x,y,52,[1,.5,.3],.6);spr(PETAL,x,y-3,30,24,C(1,.55,.3),-Math.PI/2);spr(PETAL,x,y,18,13,C(1,.95,.7,1,1),-Math.PI/2)}else{lit(x,y,17,[1,.8,.4],.5+.2*Math.sin(t*4+i.x));spr(SHARD,x,y,13*Math.abs(Math.cos(t*2+i.x*.03))+3,17,C(1,.88,.5));spr(STAR,x,y,26,26,C(1,.95,.8,.35+.35*Math.sin(t*3+i.x),1),t*.4)}}
 for(const e of w.E)if(!e.D.eel)drawE(w,e,cx,cy,t);if(w.hime){const u=sm(0,1.1,w.hime.t),x=w.hime.x-cx,y=w.L.ay-cy;lit(x,y-60,150,[1,.9,.6],u*.8);spr(BEAM,x,y-260,100*u,560,C(1,.9,.6,u*.4,1));img('hime',x,y+4,92,C(1,1,1,u),0,P2(w)?1:-1,(a,b)=>[a+Math.sin(t*1.5+b*3)*.02*b,b])}
 if(w.lamp&&!w.took){const x=w.lamp.x-cx,y=w.lamp.y-cy+50+Math.sin(t*2)*6,c=th.lamp;lit(x,y,120+Math.sin(t*3)*10,c,.75);lit(x,y,34,[1,1,1],1);spr(STAR,x,y,130,130,C(c[0],c[1],c[2],.8,1),t*.5);spr(RING,x,y,64+Math.sin(t*2)*6,64,C(c[0],c[1],c[2],.7,1),t)}
 for(const c of w.col)drawCol(w,c,cx,cy,t);drawHero(w,cx,cy,t);drawSlash(cx,cy);for(const q of w.sh)drawShot(q,cx,cy,t);drawPt(cx,cy);for(const g of w.G)if(g.t==='cur'||g.t==='wind')drawG(w,g,cx,cy,t);
 const R=[];if(th.wat)for(const p of w.L.wat){const x=p.x-cx,y=p.y-cy;if(x<VW&&x+p.w>0&&y<VH){const l=Math.max(-10,x-26),e=Math.min(VW+10,x+p.w+26);R.push({x:l,y,w:e-l,h:VH-y+10,sf:1,el:l-(x-26),er:x+p.w+26-e,...th.wat})}}if(s===5)for(const o of w.L.sol){const x=o.x-cx,y=o.y-cy;if(!o.ceil&&x<VW&&x+o.w>0&&y<VH&&y>-20)R.push({x:Math.max(0,x),y:y-1,w:Math.min(VW,x+o.w)-Math.max(0,x),h:30,c:[0,0,0],a:.34,rip:0,fade:15,body:0})}reflect(R,t);
 air(th.fx,t,cx,cy,.75,2,1);fogq(t+90,cx,VH*1.0,VH*.42,f,.4,20,1.25);
 finish(th.g,t,{fade,fc:fcol,hurt:hurtF})}
const P2=w=>w.P.x<w.hime.x;
function titleR(t){to(FB.sc);const a=IM[mode==='end'?'owari':'title']||IM.title;gl.clearColor(.03,.03,.06,1);gl.clear(gl.COLOR_BUFFER_BIT);if(a&&mode!=='card'){const k=Math.max(VW/a.w,VH/a.h)*1.05,W=a.w*k,H=a.h*k,X=(VW-W)*(VW<VH*1.2?.27:.5)+Math.sin(t*.12)*VW*.012,Y=(VH-H)/2+Math.sin(t*.17)*4;rect(a.t,X,Y,W,H);const c=[[.45,1,.85],[.35,.75,1],[1,.65,.3],[.75,.5,1],[1,.85,.45]];c.forEach((q,i)=>{const x=VW*(.16+i*.17)+Math.sin(t*.5+i*2)*16,y=VH*(.5+.1*Math.sin(i*2.3))+Math.sin(t*.8+i)*10;lit(x,y,34,q,.6+.2*Math.sin(t*2+i));lit(x,y,8,[1,1,1],.95)})}else if(mode==='card')fogq(t,0,VH*.6,VH,TH[stg].fog,.9,16,0);air(mode==='card'?TH[stg].fx:'leaf',t,t*20,0,0,2,1);finish({...TH[mode==='card'?stg:3].g,rays:.12,wob:0},t,{fade:mode==='card'?0:fade,fc:fcol,hurt:0})}
/* 重いときは、画面の細かさを下げる */
let pf=0,pn=0;const perf=dt=>{if(document.hidden||window.FAST)return;pf+=dt;pn++;if(pf>2.5){const f=pn/pf;if(f<46&&qual>.5){qual=Math.max(.5,qual-.12);resize()}pf=pn=0}};
uz();addEventListener('resize',()=>{uz();resize()});new ResizeObserver(resize).observe(cv);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(mode==='play')pause()});cv.addEventListener('webglcontextrestored',()=>location.reload());
for(const n of['gesturestart','dblclick','contextmenu','selectstart'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
ZU=window.ZUJ;resize();fadeTo=0;show('title');load('title').then(()=>{HERO.forEach(n=>load(n));LAST===5&&load('owari')});requestAnimationFrame(frame);

