'use strict';
/* ---------- pixel art, drawn from shaded primitives at real pixel size ---------- */
function hex(h){if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
function toHsl([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d)return[0,0,l];const s=l>.5?d/(2-mx-mn):d/(mx+mn);return[(mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4)*60,s,l]}
function fromHsl(h,s,l){h=(h%360+360)%360;s=clamp(s,0,1);l=clamp(l,0,1);const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return[f(0),f(8),f(4)]}
const css=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;
/* five-step ramp: shadows lean violet, highlights lean warm */
const RC={};function ramp(h){return RC[h]||(RC[h]=(()=>{const[H,S,L]=toHsl(hex(h)),sh=(t,k)=>H+angDiff(H/360*TAU,t/360*TAU)/TAU*360*k;
  return[[sh(265,.3),S*.95,L*.36],[sh(265,.16),S,L*.62],[H,S,L],[sh(55,.12),S*.95,L+(1-L)*.24],[sh(55,.24),S*.9,L+(1-L)*.55]].map(a=>fromHsl(...a))})())}
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;c.g=c.getContext('2d',w<200&&h<200?{willReadFrequently:true}:undefined);c.g.imageSmoothingEnabled=false;return c}
function mk(w,h,fn,out='#140d20'){const c=cv(w,h),g=c.g,im=g.createImageData(w,h),D=im.data;
  const px=(x,y,k)=>{x|=0;y|=0;if(x<0||y<0||x>=w||y>=h)return;if(typeof k==='string')k=hex(k);const i=(y*w+x)*4;if(!k){D[i+3]=0;return}D[i]=k[0];D[i+1]=k[1];D[i+2]=k[2];D[i+3]=255};
  const p={w,h,px,
    r(x,y,a,b,k){if(typeof k==='string')k=hex(k);for(let j=0;j<b;j++)for(let i=0;i<a;i++)px(x+i,y+j,k)},
    o(cx,cy,rx,ry,k){if(typeof k==='string')k=hex(k);for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry;if(a*a+b*b<=1)px(x,y,k)}},
    ball(cx,cy,rx,ry,R){if(typeof R==='string')R=ramp(R);for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry,q=a*a+b*b;if(q>1)continue;
      const l=-a*.5-b*.66+Math.sqrt(1-q)*.56,d=BAYER[((y&3)<<2)|(x&3)]*.16;px(x,y,R[clamp(Math.floor((l+d+.62)*2.9),0,4)])}},
    l(x0,y0,x1,y1,k,t=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)this.r(Math.round(lerp(x0,x1,i/n)-(t-1)/2),Math.round(lerp(y0,y1,i/n)-(t-1)/2),t,t,k)},
    /* faceted spike from base centre to tip */
    spike(x0,y0,x1,y1,wd,R){if(typeof R==='string')R=ramp(R);const n=Math.ceil(hyp(x1-x0,y1-y0)*1.5),nx=-(y1-y0),ny=x1-x0,m=hyp(nx,ny)||1;for(let i=0;i<=n;i++){const t=i/n,W=wd*(1-t);for(let s=-W;s<=W;s+=.5)px(lerp(x0,x1,t)+nx/m*s,lerp(y0,y1,t)+ny/m*s,R[s<-W*.35?3:s<W*.3?2:1])}},
    mir(){for(let y=0;y<h;y++)for(let x=0;x<w>>1;x++){const i=(y*w+x)*4,j=(y*w+w-1-x)*4;for(let k=0;k<4;k++)D[j+k]=D[i+k]}}};
  fn(p);
  if(out){const o=hex(out),A=new Uint8Array(w*h);for(let i=0;i<w*h;i++)A[i]=D[i*4+3]?1:0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!A[y*w+x]&&((x&&A[y*w+x-1])||(x<w-1&&A[y*w+x+1])||(y&&A[(y-1)*w+x])||(y<h-1&&A[(y+1)*w+x])))px(x,y,o)}
  g.putImageData(im,0,0);return c}
function tint(s,f){const c=cv(s.width,s.height);const im=s.g.getImageData(0,0,s.width,s.height),D=im.data;for(let i=0;i<D.length;i+=4)if(D[i+3]){const k=f(D[i],D[i+1],D[i+2]);D[i]=k[0];D[i+1]=k[1];D[i+2]=k[2]}c.g.putImageData(im,0,0);return c}
const deadCol=(r,g,b)=>{const l=(r*.3+g*.55+b*.15);return[l*.52+16,l*.52+15,l*.66+28]};
const flashOf=s=>s.fl||(s.fl=tint(s,()=>[255,250,235])),deadOf=s=>s.dd||(s.dd=tint(s,deadCol));
const memo=f=>{const m=new Map();return(...a)=>{const k=a.join();let v=m.get(k);if(!v)m.set(k,v=f(...a));return v}};

const SUITS=[['Ember','#e8743c','#ffb347',0],['Mint','#3fb58f','#9dffcf',0],['Orchid','#c65b9c','#ff9de0',0],['Sky','#4a8fd6','#9be0ff',0],['Lemon','#d9b23a','#fff27a',3],['Bone','#cfc7b8','#ffffff',6],['Moss','#6d8f3a','#d5ff6b',10],['Rust','#a14a35','#ff7a4d',15],['Frost','#8fc7dd','#d8fbff',20],['Royal','#6a4fc0','#c9a8ff',25],['Midnight','#3a3550','#ff5f7a',30]];
/* The hero: a lantern on legs, with a flame for a face */
const hero=memo((s,dir,f,z)=>{const[,su,fl]=SUITS[s]||SUITS[0],F=ramp(fl);return mk(20,25,p=>{
  const a=[0,-2,0,2][f],up=f%2?1:0,M=ramp('#7c7590');
  if(z){p.ball(10,19,7,4,su);p.ball(10,14,6,5,'#4a4560');p.o(10,15,2,2,F[1]);return}
  if(dir===2){p.r(8+a,20,3,4-(f===1?1:0),ramp(su)[1]);p.r(8-a,20,3,4-(f===3?1:0),ramp(su)[0])}
  else{p.r(6,20,3,4-(f===1?2:0),ramp(su)[1]);p.r(11,20,3,4-(f===3?2:0),ramp(su)[1])}
  p.ball(10,17-up,5,4.5,su);p.r(6,18-up,8,1,ramp(su)[0]);
  if(dir===1)p.ball(10,17-up,3.5,3.5,'#8a6a55');if(dir===2)p.ball(5.5,17-up,2.5,3.2,'#8a6a55');
  const y=-up;p.ball(10,8+y,7,6.4,'#3b3f66');
  p.o(10,9+y,4.4,4.4,F[1]);p.o(10,9.6+y,3.6,3.6,F[2]);p.o(10,10.4+y,2.6,2.6,F[4]);p.r(9+(f>>1),3+y,2,3,F[2]);p.px(10-(f>>1),2+y,F[1]);
  if(dir!==1){const[a,b]=dir===2?[9,12]:[7,11];for(const x of[a,b]){p.r(x,8+y,2,3,'#22142e');p.px(x,8+y,'#fff')}}
  p.px(5,5+y,'#cfd6ff');p.px(6,4+y,'#cfd6ff');p.px(5,6+y,'#8f97cc');
  p.r(6,1+y,8,2,M[2]);p.r(6,1+y,8,1,M[3]);p.r(9,0,2,1,M[4]);p.r(5,14+y,10,1,M[3]);p.r(5,15+y,10,1,M[1])})});
const gunS=memo(w=>mk(13,8,p=>{const c=WPN[w].col;p.r(1,3,5,3,'#6d6684');p.r(1,3,5,1,'#a49cc0');p.r(6,2,5,4,ramp(c)[1]);p.r(6,2,5,2,ramp(c)[3]);p.r(11,3,1,2,'#fff')}));

/* ---------- creatures: ten bodies, recoloured per planet ---------- */
const BODY=['blob','beetle','moth','totem','crab','jelly','drone','imp','golem','wisp'];
const CRE={
 blob:[22,20,(p,f,a,b,e)=>{const q=f?1:0;p.ball(11,13+q,8+q,6-q,a);p.spike(11,8+q*2,8,2+q*2,1.6,b);p.spike(11,8+q*2,15,3+q*2,1.6,b);p.r(6,11+q,3,3,e);p.r(13,11+q,3,3,e);p.px(7,12+q,'#1a0f22');p.px(14,12+q,'#1a0f22');p.r(9,16,4,1,ramp(a)[0])}],
 beetle:[26,20,(p,f,a,b,e)=>{for(const x of[6,12,18])p.l(x,13,x+(f?1:-1),18,ramp(a)[0]);p.ball(12,10,9,6.5,a);p.r(12,4,1,10,ramp(a)[0]);p.o(8,9,1.6,1.6,ramp(b)[3]);p.o(16,8,1.6,1.6,ramp(b)[3]);p.ball(20,12,4,3.6,b);p.spike(22,10,25,3,1.6,'#e9dcc6');p.r(20,11,2,2,e)}],
 moth:[24,18,(p,f,a,b,e)=>{const y=f?11:5;p.ball(6,y,5.5,f?3:4.5,a);p.ball(18,y,5.5,f?3:4.5,a);p.o(6,y,2,1.7,ramp(b)[3]);p.o(18,y,2,1.7,ramp(b)[3]);p.ball(12,9,3,5.5,b);p.r(10,6,2,2,e);p.r(13,6,2,2,e);p.l(11,4,8,1,ramp(b)[1]);p.l(13,4,16,1,ramp(b)[1])}],
 totem:[20,28,(p,f,a,b,e)=>{p.ball(10,24,7,3.5,a);p.r(5,10,10,14,ramp(a)[2]);p.r(5,10,2,14,ramp(a)[3]);p.r(13,10,2,14,ramp(a)[1]);p.r(5,17,10,1,ramp(a)[0]);p.ball(10,8,6,6,b);p.o(10,8,3,f?3:2.2,e);p.r(9,7,2,2,'#1a0f22');p.r(7,20,2,2,ramp(b)[2]);p.r(11,20,2,2,ramp(b)[2])}],
 crab:[30,20,(p,f,a,b,e)=>{for(const s of[-1,1])for(let i=0;i<3;i++)p.l(15+s*6,13,15+s*(9+i*2),18-(f===i%2?1:0),ramp(a)[1]);p.ball(15,11,9.5,6.5,a);p.ball(4,8+f,3.8,3.6,b);p.ball(26,8+(1-f),3.8,3.6,b);p.r(3,3+f,2,3,null);p.r(25,4-f,2,3,null);p.l(12,6,11,2,ramp(a)[1]);p.l(18,6,19,2,ramp(a)[1]);p.r(10,1,3,3,e);p.r(18,1,3,3,e);p.r(11,14,8,1,ramp(a)[0])}],
 jelly:[22,26,(p,f,a,b,e)=>{for(let i=0;i<5;i++){const x=4+i*3.5;for(let y=0;y<9;y++)p.r(x+Math.sin(y*.8+i+f*2)*1.4,13+y,1.6,1,ramp(b)[y>5?1:2])}p.ball(11,9,9,8-f*.8,a);p.o(11,9,3.6,3.2,ramp(b)[3]);p.r(6,10,2,3,e);p.r(14,10,2,3,e)}],
 drone:[24,20,(p,f,a,b,e)=>{p.r(f?2:5,2,f?20:14,1,'#cfc9dd');p.r(11,3,2,3,'#8d86a0');p.ball(12,11,7.5,6,a);p.r(3,10,3,5,ramp(b)[2]);p.r(18,10,3,5,ramp(b)[2]);p.r(7,9,10,4,'#1a1424');p.r(f?8:12,10,3,2,e);p.r(10,16,4,3,ramp(b)[1])}],
 imp:[20,22,(p,f,a,b,e)=>{p.r(6,17,3,4-f,ramp(a)[1]);p.r(11,17,3,3+f,ramp(a)[1]);p.ball(10,15,4.5,4.5,b);p.ball(10,8,7,6,a);p.spike(5,5,2,0,1.8,'#e9dcc6');p.spike(15,5,18,0,1.8,'#e9dcc6');p.r(6,7,3,3,e);p.r(11,7,3,3,e);p.r(8,12,4,1,'#1a0f22');p.px(8,13,'#fff');p.px(11,13,'#fff')}],
 golem:[34,34,(p,f,a,b,e)=>{p.ball(11,29,4.5,4,a);p.ball(23,29,4.5,4,a);p.ball(17,18,11,10,a);p.ball(5,19+f*2,5,7,b);p.ball(29,19+(1-f)*2,5,7,b);p.ball(17,8,6.5,5.5,b);p.r(12,7,4,2,e);p.r(18,7,4,2,e);p.o(17,19,3,3,e);p.o(17,19,1.6,1.6,'#fff');p.l(12,24,15,27,ramp(a)[0]);p.l(23,13,21,17,ramp(a)[0])}],
 wisp:[18,22,(p,f,a,b,e)=>{p.spike(9,11,f?6:12,1,5,a);p.spike(6,12,f?2:4,5,3,a);p.spike(12,12,f?16:14,5,3,a);p.ball(9,14,6.5,6,a);p.ball(9,15,4.4,4.2,b);p.r(5,12,3,3,'#1a0f22');p.r(10,12,3,3,'#1a0f22');p.px(6,13,e);p.px(11,13,e);p.r(8,17,2,1,'#1a0f22')}]};
const creS=memo((pl,b,f)=>{const P=PL[pl].cre,[w,h,fn]=CRE[BODY[b]],c=P[b%P.length];return mk(w,h,p=>fn(p,f,c[0],c[1],PL[pl].eye))});

/* ---------- bosses ---------- */
const BOSSART=[
 [92,84,(p,f)=>{for(let i=0;i<9;i++){const a=i/9*TAU+.2;p.spike(46+Math.cos(a)*20,50+Math.sin(a)*16,46+Math.cos(a)*(40+f*3),50+Math.sin(a)*(28+f*2),6,'#3d7a4e')}
   for(let i=0;i<10;i++){const a=i/10*TAU+f*.1;p.ball(46+Math.cos(a)*22,40+Math.sin(a)*20,11,10,i%2?'#e0609a':'#f08bb4')}p.ball(46,40,19,18,'#7a3d78');for(let i=0;i<14;i++){const a=i/14*TAU;p.r(46+Math.cos(a)*14,40+Math.sin(a)*13,2,2,'#ffd76b')}
   p.o(38,37,5,6,'#ffe9a8');p.o(54,37,5,6,'#ffe9a8');p.o(39,38+f,2.4,3.4,'#2a0f2e');p.o(53,38+f,2.4,3.4,'#2a0f2e');p.r(37,49,18,4,'#2a0f2e');for(let i=0;i<5;i++)p.spike(39+i*3.6,49,39+i*3.6,52,1,'#fff')
   p.spike(32,22,26,8,4,'#ffd76b');p.spike(46,20,46,3,4,'#ffd76b');p.spike(60,22,66,8,4,'#ffd76b')}],
 [88,80,(p,f)=>{p.ball(44,58,32,20,'#5a2f3a');for(let i=0;i<7;i++)p.spike(16+i*9,46-Math.sin(i/6*Math.PI)*12,12+i*10.5,28-Math.sin(i/6*Math.PI)*20,5,'#7d3b3f');p.ball(44,44,30,24,'#8a4038');
   for(const[x,y,a,b]of[[22,36,34,50],[60,30,54,46],[40,24,46,34],[68,48,60,58]])p.l(x,y,a,b,'#ffb347',2);
   p.o(44,54,22,13+f*2,'#2a0c14');p.o(44,56,17,9+f*2,'#ff7a2a');p.o(44,58,11,6+f,'#ffd76b');for(let i=0;i<7;i++){p.spike(25+i*6.4,45-f,25+i*6.4,54-f,3,'#f1dfc3');p.spike(28+i*6.2,68+f,28+i*6.2,60+f,2.6,'#f1dfc3')}
   p.o(27,32,5,5,'#ffe27a');p.o(61,32,5,5,'#ffe27a');p.o(28,33,2,3.4,'#2a0c14');p.o(60,33,2,3.4,'#2a0c14')}],
 [92,92,(p,f)=>{p.ball(30,80,12,9,'#6f93c4');p.ball(62,80,12,9,'#6f93c4');p.ball(46,54,27,25,'#8fb6dc');p.ball(12,56+f*3,11,17,'#a9cdea');p.ball(80,56+(1-f)*3,11,17,'#a9cdea');for(const[x,y,a,b,w]of[[28,34,16,12,7],[64,34,76,12,7],[38,30,32,8,5],[54,30,60,8,5]])p.spike(x,y,a,b,w,'#d8f4ff');
   p.ball(46,28,15,13,'#7fa3d2');p.r(35,25,9,4,'#fff3b0');p.r(48,25,9,4,'#fff3b0');p.r(38,36,16,3,'#24305a');p.spike(40,36,40,48,3,'#e9fbff');p.spike(46,37,46,54,3.4,'#e9fbff');p.spike(52,36,52,48,3,'#e9fbff');p.o(46,60,8,8,'#3fd0f0');p.o(46,60,5,5,'#dffcff');p.l(26,60,34,70,'#4a6aa4',2);p.l(66,50,58,56,'#4a6aa4',2)}],
 [104,72,(p,f)=>{p.spike(82,40,103,18+f*8,9,'#2c6f86');p.spike(82,44,102,64-f*6,9,'#2c6f86');p.spike(52,22,62,2,8,'#2c6f86');p.ball(54,42,36,23,'#2f8095');p.ball(50,50,28,14,'#8fd0b8');for(let i=0;i<5;i++)p.o(62+i*6,34+(i%2)*6,1.8,1.8,'#8ff5e0');
   p.o(24,48,14,11+f*2,'#0c1c30');for(let i=0;i<6;i++){p.spike(13+i*4.6,40-f,12+i*4.6,48-f,1.8,'#fff8dc');p.spike(14+i*4.4,58+f,14+i*4.4,51+f,1.6,'#fff8dc')}
   p.o(38,30,6,6,'#fff3b0');p.o(36,30,2.6,4,'#0c1c30');p.l(36,20,24,8,'#2c6f86',2);p.l(24,8,12,12,'#2c6f86',2);p.ball(10,15,5,5,'#ffe07a');p.o(10,15,2.5,2.5,'#fff')}],
 [92,88,(p,f)=>{p.r(18,70,14,14,'#4c4460');p.r(60,70,14,14,'#4c4460');p.r(16,80,18,6,'#2f2a40');p.r(58,80,18,6,'#2f2a40');p.ball(46,52,30,26,'#8d6a4a');p.r(18,50,56,4,'#5e4232');for(let i=0;i<7;i++)p.o(22+i*8,52,1.6,1.6,'#f1d08a');
   p.ball(8,52+f*4,8,13,'#6d6684');p.ball(84,52+(1-f)*4,8,13,'#6d6684');p.r(3,64+f*4,3,8,'#b9b2cc');p.r(11,64+f*4,3,8,'#b9b2cc');p.r(79,68-f*4,3,8,'#b9b2cc');p.r(87,68-f*4,3,8,'#b9b2cc');
   p.ball(46,26,18,15,'#a07c55');p.r(30,10,32,6,'#e0b23a');p.ball(46,11,13,8,'#e0b23a');p.o(46,27,9,9,'#1b1626');p.o(46,27,6.5,6.5,'#ff4f4f');p.o(44,25,2.4,2.4,'#ffd0c0');p.r(34,38,24,4,'#1b1626');for(let i=0;i<6;i++)p.r(35+i*4,38,2,4,'#e9dcc6');p.o(46,60,8,8,'#2f2a40');p.o(46,60,5.5,5.5,'#b8f04a');p.r(64,8,5,16,'#5e4232');p.r(63,6,7,3,'#8d6a4a')}],
 [100,96,(p,f)=>{for(let i=0;i<13;i++){const a=i/13*TAU+f*.12;p.spike(50+Math.cos(a)*22,50+Math.sin(a)*22,50+Math.cos(a)*(45-(i%3)*5),50+Math.sin(a)*(44-(i%3)*5),8,'#3b2c5c')}p.ball(50,50,30,30,'#2c2146');p.o(50,50,22,20,'#0d0818');
   for(let i=0;i<6;i++){const a=i/6*TAU+.5+f*.06;p.o(50+Math.cos(a)*26,50+Math.sin(a)*26,3.2,3.2,'#ff5f9a');p.o(50+Math.cos(a)*26,50+Math.sin(a)*26,1.4,1.4,'#fff')}
   p.o(50,50,15,11+f,'#f4ecff');p.o(50,50,8,9,'#8a4fff');p.o(50,50,3,8,'#0d0818');p.r(45,44,3,3,'#fff');p.spike(34,24,22,4,5,'#6a4fa0');p.spike(66,24,78,4,5,'#6a4fa0');p.spike(50,20,50,0,5,'#6a4fa0')}]];
const bossS=memo((i,f)=>mk(BOSSART[i][0],BOSSART[i][1],p=>BOSSART[i][2](p,f)));

/* ---------- things in the world ---------- */
const propS=memo((pl,v)=>[
 ()=>v===0?mk(38,46,p=>{p.r(17,28,5,17,'#6b4a52');p.r(17,28,2,17,'#8d6468');p.ball(19,18,17,13,'#3f8f5e');p.ball(12,15,9,8,'#57a868');p.ball(26,13,9,8,'#4d9f66');for(const[x,y]of[[10,20],[20,9],[28,19],[17,24]])p.o(x,y,2,2,'#f59cc0')}):v===1?mk(26,26,p=>{p.r(11,14,5,11,'#e6d6c4');p.ball(13,10,12,8,'#d9507f');for(const[x,y]of[[8,8],[15,5],[19,10]])p.o(x,y,2,1.7,'#ffe3ea')}):mk(16,12,p=>{for(let i=0;i<5;i++)p.spike(3+i*2.6,11,1+i*3.6,2+(i%2)*3,1.4,'#5fb56a');p.o(8,3,1.6,1.6,'#ffd76b')}),
 ()=>v===0?mk(34,48,p=>{p.spike(17,46,14,3,12,'#5b3946');p.spike(9,46,5,20,7,'#6d4450');p.spike(26,46,29,24,7,'#4e303e');p.l(16,40,14,18,'#ff8a3a',1);p.l(17,44,20,30,'#ffb347',1)}):v===1?mk(24,20,p=>{p.ball(12,13,11,7,'#6d4450');p.o(12,10,5,2.6,'#ff7a2a');p.o(12,10,3,1.5,'#ffd76b')}):mk(14,10,p=>{p.ball(5,6,4,3,'#7d4d52');p.ball(10,7,3,2.4,'#5b3946')}),
 ()=>v===0?mk(34,50,p=>{p.r(15,38,4,11,'#5b5a7c');for(let i=0;i<4;i++)p.spike(17,42-i*9,17,20-i*7,14-i*2.5,'#8fc3e0');p.spike(17,14,17,1,5,'#e9fbff')}):v===1?mk(26,34,p=>{p.spike(13,33,11,2,6,'#a7e4f7');p.spike(7,33,2,14,4,'#7fc4ea');p.spike(19,33,24,12,4,'#c9f3ff')}):mk(16,9,p=>{p.ball(8,6,7,3,'#e4f3fb')}),
 ()=>v===0?mk(34,44,p=>{for(const[x,y,a,b]of[[17,43,17,20],[17,30,6,14],[17,26,28,10],[17,22,14,4],[8,18,3,6],[27,14,32,3]])p.l(x,y,a,b,ramp('#d9607a')[2],4),p.l(x-1,y,a-1,b,ramp('#d9607a')[3],1);for(const[x,y]of[[6,13],[28,9],[14,4],[3,6],[31,4]])p.ball(x,y,3,3,'#ff9db0')}):v===1?mk(22,30,p=>{for(let i=0;i<4;i++)for(let y=0;y<26;y++)p.r(4+i*4+Math.sin(y*.35+i)*2,3+y+i%2*3,3,1,ramp('#4fa07a')[(y+i)%5<2?3:2])}):mk(16,12,p=>{p.ball(8,8,7,4,'#e9c9a0');for(let i=0;i<4;i++)p.l(8,11,3+i*3.4,4,'#b98f6a')}),
 ()=>v===0?mk(32,48,p=>{for(const[x,y,w]of[[4,14,8],[13,4,8],[22,20,7]]){p.r(x,y,w,48-y,ramp('#6d6684')[2]);p.r(x,y,2,48-y,ramp('#6d6684')[4]);p.r(x+w-2,y,2,48-y,ramp('#6d6684')[1]);p.r(x-1,y,w+2,3,'#e0b23a');p.r(x-1,y+16,w+2,2,ramp('#6d6684')[0])}}):v===1?mk(26,26,p=>{for(let i=0;i<8;i++){const a=i/8*TAU;p.r(11+Math.cos(a)*10,11+Math.sin(a)*10,4,4,'#a07c55')}p.ball(13,13,10,10,'#a07c55');p.o(13,13,4,4,'#2f2a40')}):mk(16,11,p=>{p.r(1,5,8,5,'#8d86a0');p.r(1,5,8,1,'#cfc9dd');p.r(9,3,5,7,'#6d6684');p.r(9,3,5,1,'#b9b2cc')}),
 ()=>v===0?mk(26,52,p=>{p.r(6,14,14,37,ramp('#4a3d6e')[2]);p.r(6,14,4,37,ramp('#4a3d6e')[3]);p.r(17,14,3,37,ramp('#4a3d6e')[1]);p.spike(13,14,13,1,7,'#4a3d6e');for(const y of[20,28,36])p.r(11,y,4,4,'#ff6fb0'),p.r(12,y+1,2,2,'#fff')}):v===1?mk(24,30,p=>{p.spike(12,29,16,2,7,'#7a5fc0');p.spike(6,29,3,14,4,'#5a4690')}):mk(14,10,p=>{p.ball(7,7,6,3,'#5a4a80');p.r(5,4,2,2,'#c9a8ff')})
 ][pl]());
const lampS=memo((on,f)=>mk(40,66,p=>{const M=ramp('#6f6a88'),G=ramp('#d8a548');p.ball(20,60,15,5.5,'#6f6a88');p.r(9,54,22,5,M[1]);p.r(9,54,22,1,M[3]);p.r(17,30,6,25,M[2]);p.r(17,30,2,25,M[4]);p.r(22,30,1,25,M[0]);p.r(14,44,12,2,G[2]);p.r(12,28,16,3,G[2]);p.r(12,28,16,1,G[4]);
  p.ball(20,18,10,10.5,on?'#ffd27a':'#33304e');if(on){p.o(20,19,7,8,'#ffe9a8');p.o(20,21,4.5,5.5,'#fff');p.spike(20,16,20+(f?1:-1),7,3,'#ffe9a8')}else{p.o(20,23,2,1.4,'#6b4a5a');p.r(14,12,2,5,'#6d6a94')}
  for(const x of[10,29])p.r(x,10,1,18,G[1]);p.r(11,7,18,3,G[2]);p.r(11,7,18,1,G[4]);p.spike(20,7,20,0,6,'#d8a548')}));
const podS=memo(()=>mk(46,52,p=>{p.spike(9,34,2,50,5,'#b0553c');p.spike(37,34,44,50,5,'#b0553c');p.ball(23,28,15,21,'#e6dcc8');p.r(9,38,28,3,'#d9643c');p.r(10,41,26,2,'#a8452e');p.ball(23,22,7,7,'#3f7fa8');p.o(20,19,2,2,'#dff6ff');p.spike(23,8,23,0,5,'#d9643c');p.r(17,46,12,4,'#5b5470')}));
const chestS=memo((o,k)=>mk(20,18,p=>{const c=k?'#8a63d0':'#b0793f';p.r(2,8,16,9,ramp(c)[2]);p.r(2,8,16,1,ramp(c)[4]);p.r(2,15,16,2,ramp(c)[0]);if(o){p.r(3,1,14,5,ramp(c)[1]);p.r(3,8,14,3,'#1a0f22');p.r(5,8,10,2,'#ffe9a8')}else{p.r(1,3,18,6,ramp(c)[2]);p.r(2,3,16,2,ramp(c)[3]);p.r(1,8,18,1,ramp(c)[0]);p.r(8,7,4,5,'#ffd76b')}}));
const shardS=memo(f=>mk(13,17,p=>{const w=[5,3.4,1.6,3.4][f];p.spike(6.5,8,6.5,0,w,'#ffe27a');p.spike(6.5,8,6.5,16,w,'#ffc24a');p.r(6,4,1,8,'#fff')}));
const orbS=memo(k=>k===0?mk(6,6,p=>p.ball(3,3,2.4,2.4,'#7af0d0'),null):k===1?mk(8,8,p=>{p.r(1,3,6,3,'#c9c0d8');p.r(3,1,3,6,'#c9c0d8');p.r(3,3,2,2,'#5b5470')}):mk(11,10,p=>{p.o(3.5,3.5,3,3,'#ff5f7a');p.o(7.5,3.5,3,3,'#ff5f7a');for(let i=0;i<5;i++)p.r(1+i,4+i,9-i*2,1,'#ff5f7a');p.r(3,2,1,2,'#ffd0d8')}));
const mirrorS=memo((s,sp)=>mk(18,20,p=>{p.ball(9,16,7,3.4,'#5b5470');p.r(8,11,2,5,'#a49cc0');const c=sp?'#ff9de0':'#a7e4f7';if(s===0){p.l(3,13,14,2,ramp(c)[1],3);p.l(3,12,14,1,'#fff',1)}else{p.l(3,2,14,13,ramp(c)[1],3);p.l(3,1,14,12,'#fff',1)}}));
const emitS=memo(()=>mk(20,20,p=>{p.ball(9,14,8,5,'#6f6a88');p.ball(9,9,7,7,'#8d6a4a');p.o(13,9,4,4,'#ffe9a8');p.o(14,9,2,2,'#fff')}));
const recvS=memo(on=>mk(16,22,p=>{p.ball(8,19,6.5,2.8,'#5b5470');p.spike(8,14,8,1,5,on?'#ffe27a':'#5a5682');p.spike(8,12,8,18,5,on?'#ffb347':'#48446c')}));
const pillarS=memo(()=>mk(18,34,p=>{p.r(2,28,14,5,'#5b5470');p.r(4,8,10,20,'#7c7590');p.r(4,8,3,20,'#a49cc0');p.r(2,5,14,4,'#d8a548');p.ball(9,4,4,4,'#c65b9c')}));
const bossLamp=memo(()=>mk(18,24,p=>{p.r(7,10,4,12,'#7c7590');p.ball(9,21,6,2.6,'#5b5470');p.ball(9,7,6,6,'#3b2c5c');p.o(9,7,2.6,2.6,'#ff5f9a')}));
const crateS=memo(k=>mk(20,20,p=>{const c=k===9?'#ff5f7a':WPN[k].col;p.r(2,4,16,14,ramp(c)[1]);p.r(2,4,16,2,ramp(c)[3]);p.r(4,8,12,8,'#1a1424');if(k===9){p.r(8,9,4,6,'#ff8fa3');p.r(7,10,6,4,'#ff8fa3')}else{p.r(6,10,6,3,ramp(c)[3]);p.r(12,11,2,1,'#fff')}}));
/* glow stamps for additive light */
const glow=memo((c,r)=>{const s=cv(r*2,r*2),g=s.g.createRadialGradient(r,r,0,r,r,r),k=hex(c);g.addColorStop(0,`rgba(${k},.62)`);g.addColorStop(.35,`rgba(${k},.24)`);g.addColorStop(1,`rgba(${k},0)`);s.g.fillStyle=g;s.g.fillRect(0,0,r*2,r*2);return s});
const lightS=memo(r=>{const s=cv(r*2,r*2),g=s.g.createRadialGradient(r,r,0,r,r,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.45,'rgba(0,0,0,.86)');g.addColorStop(.75,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');s.g.fillStyle=g;s.g.fillRect(0,0,r*2,r*2);return s});
/* 3x5 font for numbers and tags inside the world */
const FONT={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'75557',1:'26227',2:'61247',3:'61216',4:'55711',5:'74616',6:'34757',7:'71122',8:'75757',9:'75711','!':'22202','+':'02720','-':'00700','.':'00002','/':'11244','?':'61202'};
/* numbers get a roomier 5x7 shape: each digit is seven rows of five bits */
const NUM={0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],3:[14,17,1,6,1,17,14],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12],'+':[0,4,4,31,4,4,0]};
const textS=memo((t,c)=>{const ch=[...t],w=ch.reduce((a,k)=>a+(NUM[k]?6:4),1);return mk(w,9,p=>{let x=1;for(const k of ch){const n=NUM[k],g=FONT[k];if(n)for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(n[j]&(16>>i))p.px(x+i,1+j,c);if(!n&&g)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(+g[j]&(4>>i))p.px(x+i,2+j,c);x+=n?6:4}})});
/* small icons for perks and weapons */
const iconS=memo(k=>mk(16,16,p=>{const y='#ffd76b',c='#ff7a5c',m='#7af0d0',w='#f4ecff',v='#c9a8ff';({
  dmg(){p.spike(4,12,13,2,3,c);p.r(2,11,4,3,y)},rate(){for(let i=0;i<3;i++)p.spike(3+i*4,12-i,6+i*4,3-i*.5,1.6,y)},hp(){p.o(5.5,6,3.5,3.5,c);p.o(10.5,6,3.5,3.5,c);for(let i=0;i<6;i++)p.r(2+i,7+i,12-i*2,1,c)},spd(){p.r(3,9,9,4,m);p.r(3,4,4,6,m);p.r(1,6,2,1,w);p.r(1,9,2,1,w)},dash(){p.spike(6,8,14,8,5,m);p.r(1,5,4,1,w);p.r(2,8,4,1,w);p.r(1,11,4,1,w)},crit(){for(let i=0;i<4;i++){const a=i*Math.PI/2;p.spike(8,8,8+Math.cos(a)*7,8+Math.sin(a)*7,2,y)}},mag(){p.r(3,3,3,8,c);p.r(10,3,3,8,c);p.r(4,10,8,3,c);p.r(3,3,3,2,w);p.r(10,3,3,2,w)},regen(){p.r(6,2,4,12,m);p.r(2,6,12,4,m)},flare(){for(let i=0;i<8;i++){const a=i/8*TAU;p.l(8,8,8+Math.cos(a)*6,8+Math.sin(a)*6,y)}p.o(8,8,3,3,w)},pierce(){p.spike(2,8,14,8,2.4,w);p.r(6,2,2,12,v)},twin(){p.r(2,4,9,2,y);p.r(2,10,9,2,y);p.r(11,4,3,2,w);p.r(11,10,3,2,w)},wisp(){p.spike(8,8,8,1,3,m);p.ball(8,10,4,4,m);p.r(6,9,1,2,'#1a0f22');p.r(9,9,1,2,'#1a0f22')},blaze(){p.spike(8,10,6,1,4,c);p.ball(8,11,5,4,c);p.o(8,12,2.4,2.4,y)},leech(){p.o(8,10,4.5,4.5,c);p.spike(8,8,8,1,3.4,c);p.r(6,9,1,3,w)},glow(){p.o(8,8,6,6,'#8a6a2a');p.o(8,8,4,4,y);p.o(8,8,2,2,w)},grit(){p.r(3,3,10,6,v);p.spike(8,8,8,15,5,v);p.r(7,4,2,7,w)}
  }[k]||(()=>{const W=WPN[+k];p.r(1,7,6,4,'#6d6684');p.r(2,11,3,3,'#6d6684');p.r(7,5,6,6,ramp(W.col)[2]);p.r(7,5,6,2,ramp(W.col)[4]);p.r(13,7,2,2,'#fff')}))()}));
const icon=k=>{const s=iconS(k);return`<img class="ic" alt="" src="${s.u||(s.u=s.toDataURL())}">`};
const imgOf=s=>s.u||(s.u=s.toDataURL());
/* spinning planet globes for the star map */
const globe=memo((i,fr,r,lit)=>{const P=PL[i],c=cv(r*2+2,r*2+2),im=c.g.createImageData(c.width,c.width),D=im.data,A=ramp(P.floor),B=ramp(P.liq),W=ramp(P.wall);
  for(let y=0;y<c.width;y++)for(let x=0;x<c.width;x++){const a=(x-r)/r,b=(y-r)/r,q=a*a+b*b;if(q>1)continue;const z=Math.sqrt(1-q),u=Math.atan2(a,z)/TAU*256+fr*16,v=Math.asin(clamp(b,-1,1))/Math.PI*150+i*90;
    const n=noise(u,v)*.7+noise(u*2+50,v*2)*.3,R=n>.6?W:n>.44?A:B;const l=-a*.55-b*.45+z*.6+BAYER[((y&3)<<2)|(x&3)]*.22+(n-.5)*.3;let k=R[clamp(Math.floor((l+.42)*3.1),0,4)];if(!lit)k=deadCol(...k);const j=(y*c.width+x)*4;D[j]=k[0];D[j+1]=k[1];D[j+2]=k[2];D[j+3]=255}
  c.g.putImageData(im,0,0);return c});
