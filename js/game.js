'use strict';
const G={scene:'title',kind:'planet',mode:'solo',pl:0,threat:0,run:0,seed:1,M:null,S:null,E:[],B:[],Z:[],L:[],O:[],fx:[],rings:[],txt:[],beams:[],rev:[],T:0,clock:0,shake:0,flash:0,stop:0,cx:0,cy:0,nid:1};
const me={x:0,y:0,vx:0,vy:0,hp:100,mhp:100,aim:0,dir:0,walk:0,w:0,inv:0,dash:0,dcd:0,dch:1,fl:0,cd:0,down:0,k:0,calm:0,grit:1,kx:0,ky:0,wa:0,wcd:0};
const isHost=()=>!Net.on||Net.host,inPlay=p=>p.sc==='play'+G.run,mates=()=>[...Net.peers.values()].filter(inPlay),nPl=()=>1+mates().length;
const targets=()=>{const a=me.down?[]:[me];for(const p of mates())if(p.hp>0)a.push(p);return a};
const tier=()=>G.kind==='rift'?Math.max(0,(G.S?.wv||1)-1)/4.2:G.pl;
const hpK=()=>(1+tier()*.72)*(1+G.threat*.85)*(1+.55*(nPl()-1)),dmgK=()=>(1+tier()*.26)*(1+G.threat*.35);
const perk=k=>G.kind==='arena'?0:Save.d.perks[k]||0;
const st=()=>({dmg:1+.12*perk('dmg'),rate:1+.09*perk('rate'),mhp:G.kind==='arena'?100:100+20*perk('hp')+(Save.d.lv-1)*2,spd:94*(1+.07*perk('spd')),dash:1+perk('dash'),crit:.05+.08*perk('crit'),mag:34+26*perk('mag'),light:84+20*perk('glow')});
const solid=(x,y)=>{const M=G.M,tx=x/TS|0,ty=y/TS|0;if(tx<0||ty<0||tx>=M.w||ty>=M.h)return true;const t=M.t[ty*M.w+tx];return t===0||G.gate&&ty===M.gate.y&&Math.abs(tx-42)<=2||M.blk?.has(ty*M.w+tx)};
const tileAt=(x,y)=>{const M=G.M;return M.t[(y/TS|0)*M.w+(x/TS|0)]};
const hitsWall=(x,y,r)=>solid(x-r,y-r)||solid(x+r,y-r)||solid(x-r,y+r)||solid(x+r,y+r);
function step(o,dx,dy,r){let h=false;const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/6)||1;dx/=n;dy/=n;for(let i=0;i<n;i++){if(!hitsWall(o.x+dx,o.y,r))o.x+=dx;else h=true;if(!hitsWall(o.x,o.y+dy,r))o.y+=dy;else h=true}return h}
function los(a,b){const n=Math.ceil(hyp(b.x-a.x,b.y-a.y)/8);for(let i=1;i<n;i++)if(solid(lerp(a.x,b.x,i/n),lerp(a.y,b.y,i/n)))return false;return true}
const near=(o,l)=>{let b=null,d=1e9;for(const e of l){const q=hyp(e.x-o.x,e.y-o.y);if(q<d){d=q;b=e}}return[b,d]};
/* effects */
const part=(x,y,c,n=6,s=60,l=.4,sz=2)=>{if(G.fx.length>420)return;for(let i=0;i<n;i++){const a=rand(TAU),v=rand(s*.3,s);G.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rand(l*.5,l),m:l,c,s:sz})}};
const ringFx=(x,y,R,c,l=.35)=>G.rings.push({x,y,R,c,t:0,l}),say=(x,y,t,c)=>{if(G.txt.length<60)G.txt.push({x:x+rand(-4,4),y,t:String(t),c,l:.8})};
const shake=(v)=>{if(Save.d.set.shake)G.shake=Math.max(G.shake,v)};

/* ---------- enemies ---------- */
const FOE={blob:{hp:24,sp:44,r:8,d:10,xp:4},beetle:{hp:42,sp:36,r:9,d:15,xp:6},moth:{hp:15,sp:72,r:7,d:8,xp:4,fly:1},totem:{hp:46,sp:0,r:8,d:10,xp:7},crab:{hp:64,sp:30,r:10,d:14,xp:8},jelly:{hp:30,sp:26,r:8,d:9,xp:6,fly:1},drone:{hp:30,sp:58,r:8,d:9,xp:6,fly:1},imp:{hp:26,sp:46,r:7,d:9,xp:5},golem:{hp:120,sp:24,r:12,d:20,xp:14},wisp:{hp:18,sp:78,r:7,d:12,xp:5,fly:1}};
const LAMP=220;
function mkFoe(ty,x,y,id){const e={id,ty,x,y,tx:x,ty2:y,vx:0,vy:0,hp:1,mhp:1,st:0,t:rand(1),fl:0,fc:1,born:G.T,an:rand(9),kx:0,ky:0,sl:0,sn:0,bu:0,ang:0};
  if(ty>=LAMP){e.lamp=1;e.r=9;e.d=0;e.xp=0}else if(ty>=200){e.boss=1;e.bi=ty-200;const b=PL[e.bi].boss;e.r=b.r;e.d=20;e.el=b.el;e.xp=0;e.fly=1}
  else{e.pl=ty>>4;e.b=ty&15;const f=FOE[BODY[e.b]];Object.assign(e,{r:f.r,d:f.d,sp:f.sp,fly:f.fly,xp:f.xp,el:PL[e.pl].weak,name:BODY[e.b]})}return e}
function spawn(ty,x,y,o={}){if(G.E.length>=34&&ty<200)return null;const e=mkFoe(ty,x,y,G.nid++);let h=e.lamp?26:e.boss?PL[e.bi].boss.hp*(G.kind==='rift'?.6:1):FOE[e.name].hp;h*=hpK();if(o.elite){e.elite=1;h*=3;e.r*=1.35;e.xp*=3}e.hp=e.mhp=h;Object.assign(e,o);G.E.push(e);bornFx(e);return e}
function bornFx(e){part(e.x,e.y,e.boss?'#ff5f9a':'#8f7fc0',e.boss?40:9,e.boss?160:50,.5,2);if(!e.lamp)Snd.play('no')}
function freeSpot(x,y,R0,R1){for(let i=0;i<30;i++){const a=rand(TAU),r=rand(R0,R1),X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(!hitsWall(X,Y,9)&&tileAt(X,Y)!==2)return{x:X,y:Y}}return{x,y}}
const R=v=>Math.round(v),A100=v=>Math.round(v*100);
function cast(...a){doCast(a);Net.send('c',...a)}
function doCast(a){const[k,x,y]=a,sh=(ang,sp,kd)=>G.B.push({x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,own:0,k:kd|0,r:[3,5,5][kd|0]||3,l:kd===2?6:4.5,d:[9,13,12][kd|0]||9,sp});
  if(k==='b')sh(a[3]/100,a[4],a[5]);
  else if(k==='r'){const n=Math.min(a[3],48);for(let i=0;i<n;i++)sh(a[4]/100+i/n*TAU,a[5],a[6])}
  else if(k==='f'){const n=Math.min(a[3],24);for(let i=0;i<n;i++)sh(a[4]/100+(n>1?(i/(n-1)-.5):0)*a[5]/100,a[6],a[7])}
  else if(k==='z')G.Z.push({x,y,r:a[3],dl:a[4]/100,du:Math.max(.16,a[5]/100),t:0,pool:a[5]>50});
  else if(k==='l'){const g=a[3]/100;G.Z.push({x,y,x2:x+Math.cos(g)*a[4],y2:y+Math.sin(g)*a[4],w:a[5],dl:a[6]/100,du:.16,t:0,line:1})}
  else if(k==='q')G.L.push({id:x,a:y/100,sp:a[3]/100,du:a[4]/100,n:a[5],dl:.9,t:0});
  if(k==='z'||k==='l')Snd.play('warn',.5);else if(k!=='q')Snd.play('s4',.5)}
/* where damage gets applied: on the host for enemies, on each player's own device for players */
function deal(e,d,el,o={}){if(e.hp<=0||e.hid)return;if(e.sh){say(e.x,e.y-e.r-8,'SHIELD','#a49cc0');return}
  let c='#fff3d0';if(e.el===el){d*=1.6;c=EL[el];e.weak=G.T}if(!o.dot&&Math.random()<st().crit){d*=2;c='#ff9d5c';say(e.x,e.y-e.r-14,'CRIT',c)}
  if(perk('glow')&&hyp(e.x-me.x,e.y-me.y)<st().light)d*=1+.08*perk('glow');if(e.sn>1&&e.boss)d*=1.4;
  e.fl=.09;say(e.x,e.y-e.r-6,R(d),c);Snd.play(e.el===el?'weak':'hit');const sl=o.slow?1:0,bu=o.burn?1:0,sn=o.stun||0,kx=o.kx||0,ky=o.ky||0;if(!o.noFl)me.fl=Math.min(100,me.fl+Math.min(3,d/hpK()*.1)*(1+.2*perk('flare')));
  if(isHost())applyHit(e,d,sl,bu,sn,kx,ky);else Net.send('h',e.id,R(d*10),sl,bu,sn,R(kx),R(ky))}
function applyHit(e,d,sl,bu,sn,kx,ky){if(e.hp<=0||e.sh||e.hid)return;e.hp-=d;e.hunt=1;if(sl)e.sl=1.4;if(bu)e.bu=2.4;if(sn&&!e.boss){e.sn=Math.max(e.sn,sn);e.st=0}if(!e.boss&&!e.lamp&&e.name!=='golem'){e.kx+=kx;e.ky+=ky}
  if(e.hp<=0){Net.send('d',e.id,R(e.x),R(e.y),e.elite?1:0,e.ty);died(e);if(e.elite)cast('r',R(e.x),R(e.y),10,R(rand(600)),70,0);if(e.boss)bossDead(e);G.E=G.E.filter(q=>q!==e)}}
function died(e){const c=e.boss?'#ffd76b':e.lamp?'#ffe9a8':PL[e.pl].cre[e.b%PL[e.pl].cre.length][0];part(e.x,e.y,c,e.boss?90:e.elite?26:13,e.boss?220:95,e.boss?1.3:.55,e.boss?3:2);part(e.x,e.y,'#fff3d0',5,60,.3);ringFx(e.x,e.y,e.boss?160:e.r*2.4,c);Snd.play(e.boss||e.elite?'boom':e.lamp?'rev':'die');shake(e.boss?12:e.elite?5:1.5);if(!e.lamp&&!e.boss)G.stop=e.elite?.05:.018;
  if(e.lamp||G.kind==='arena'||G.kind==='tut')return;const s=Save.d.st;
  if(e.boss){for(let i=0;i<26;i++)orb(e.x,e.y,i%3?0:1,i%3?(8+tier()*5)|0:(4+tier()*2)|0);orb(e.x,e.y,2);return}
  s.kills++;if(s.kills>=100)ach('kill100');if(s.kills>=1000)ach('kill1000');if(G.T-(e.weak||-9)<.3&&++s.weak>=25)ach('weak25');me.fl=Math.min(100,me.fl+3.5*(1+.2*perk('flare')));
  const x=Math.round(e.xp*(1+tier()*.55)*(1+G.threat*.5)),n=clamp(Math.ceil(x/6),1,7);for(let i=0;i<n;i++)orb(e.x,e.y,0,x/n);
  if(Math.random()<.42||e.elite)for(let i=0;i<(e.elite?5:1);i++)orb(e.x,e.y,1,1.5+tier()*.8+G.threat|0);if(Math.random()<.055+.05*perk('leech')+(e.elite?.4:0)+(me.hp<st().mhp*.35?.06:0))orb(e.x,e.y,2)}
const orb=(x,y,k,v=1)=>{const a=rand(TAU),s=rand(40,120);if(G.O.length<160)G.O.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,k,v,t:0})};

const AI={
 blob(e,dt,T,D,sp){if((e.t-=dt)<=0&&!e.hop){e.hop=.42;const a=Math.atan2(T.y-e.y,T.x-e.x)+rand(-.35,.35);e.vx=Math.cos(a)*sp*2.9;e.vy=Math.sin(a)*sp*2.9;e.st=2}if(e.hop){walk(e,e.vx*dt,e.vy*dt);if((e.hop-=dt)<=0){e.hop=0;e.t=rand(.35,.75);e.st=0}}},
 beetle(e,dt,T,D,sp){if(e.st===1){if((e.t-=dt)<=0){e.st=2;e.t=.75}}else if(e.st===2){const h=walk(e,Math.cos(e.ang)*sp*7*dt,Math.sin(e.ang)*sp*7*dt);if((e.t-=dt)<=0||h){e.st=0;e.cd=1.7;if(h)e.sn=.7}}else{e.cd=(e.cd??1)-dt;chase(e,T,sp,dt);if(D<125&&e.cd<=0&&los(e,T)){e.st=1;e.t=.55;e.ang=Math.atan2(T.y-e.y,T.x-e.x);cast('l',R(e.x),R(e.y),A100(e.ang),130,1,55)}}},
 moth(e,dt,T,D,sp){e.t+=dt;const a=Math.atan2(T.y-e.y,T.x-e.x)+Math.sin(e.t*3.2+e.id)*1.15;e.vx=lerp(e.vx,Math.cos(a)*sp,dt*3);e.vy=lerp(e.vy,Math.sin(a)*sp,dt*3);walk(e,e.vx*dt,e.vy*dt)},
 totem(e,dt,T,D){if((e.t-=dt)<=0){if(e.st===0){e.st=1;e.t=.45}else{e.st=0;e.t=1.7;e.n=(e.n||0)+1;if(e.n%3)cast('f',R(e.x),R(e.y-10),3,A100(Math.atan2(T.y-e.y+10,T.x-e.x)),50,88,0);else cast('r',R(e.x),R(e.y-10),10,e.n*31,66,0)}}},
 crab(e,dt,T,D,sp){e.cd=(e.cd??1.4)-dt;if(e.st===1){if((e.t-=dt)<=0){cast('b',R(e.x),R(e.y-4),A100(Math.atan2(T.y-e.y,T.x-e.x)+rand(-.12,.12)),104,0);if(++e.n>=4){e.st=0;e.cd=2}else e.t=.16}}else{const a=Math.atan2(T.y-e.y,T.x-e.x)+(D<90?1.5:.3)*(e.id%2?1:-1);walk(e,Math.cos(a)*sp*dt,Math.sin(a)*sp*dt);if(e.cd<=0&&D<150){e.st=1;e.t=.4;e.n=0}}},
 jelly(e,dt,T,D,sp){e.cd=(e.cd??1.5)-dt;const a=Math.atan2(T.y-e.y,T.x-e.x)+(D<80?Math.PI:0),p=.4+Math.max(0,Math.sin(e.an*2.4))*1.5;walk(e,Math.cos(a)*sp*p*dt,Math.sin(a)*sp*p*dt);if(e.st===1){if((e.t-=dt)<=0){e.st=0;e.cd=2.7;cast('b',R(e.x),R(e.y),A100(Math.atan2(T.y-e.y,T.x-e.x)),52,2)}}else if(e.cd<=0&&D<165){e.st=1;e.t=.5}},
 drone(e,dt,T,D,sp){e.cd=(e.cd??1)-dt;const a=Math.atan2(T.y-e.y,T.x-e.x),o=e.id%2?1:-1,b=a+o*Math.PI/2*(D<75?1.5:D>120?.3:1);walk(e,Math.cos(b)*sp*dt,Math.sin(b)*sp*dt);if(e.st===1){if((e.t-=dt)<=0){cast('b',R(e.x),R(e.y),A100(a+rand(-.1,.1)),118,0);if(++e.n>=3){e.st=0;e.cd=1.7}else e.t=.12}}else if(e.cd<=0&&D<150){e.st=1;e.t=.35;e.n=0}},
 imp(e,dt,T,D,sp){e.cd=(e.cd??1)-dt;if(e.st===1){if((e.t-=dt)<=0){e.st=0;e.cd=1.8;cast('f',R(e.x),R(e.y-3),2+(e.pl>3),A100(Math.atan2(T.y-e.y,T.x-e.x)),24,100,0)}}else{const a=Math.atan2(T.y-e.y,T.x-e.x)+(D<70?2.6:D<115?1.4*(e.id%2?1:-1):0);walk(e,Math.cos(a)*sp*dt,Math.sin(a)*sp*dt);if(e.cd<=0&&D<145&&los(e,T)){e.st=1;e.t=.42}}},
 golem(e,dt,T,D,sp){e.cd=(e.cd??1)-dt;if(e.st===1){if((e.t-=dt)<=0){e.st=0;e.cd=2.4;cast('r',R(e.x),R(e.y),8,R(rand(600)),64,1)}}else{chase(e,T,sp,dt);if(e.cd<=0&&D<62){e.st=1;e.t=.8;cast('z',R(e.x),R(e.y),50,80,0)}}},
 wisp(e,dt,T,D,sp){if(e.st===1){if((e.t-=dt)<=0){cast('z',R(e.x),R(e.y),34,4,0);applyHit(e,1e9,0,0,0,0,0)}}else{chase(e,T,sp*(1+.25*Math.sin(e.an*3)),dt);if(D<26){e.st=1;e.t=.55}}}};
function walk(e,dx,dy){if(dx)e.fc=dx>0?1:-1;if(e.fly){const M=G.M;e.x=clamp(e.x+dx,24,M.w*TS-24);e.y=clamp(e.y+dy,24,M.h*TS-24);if(G.gate&&e.y>M.gate.py-6&&e.y<M.gate.py+40&&!e.boss)e.y-=dy;return false}return step(e,dx,dy,Math.min(e.r*.7,7))}
function chase(e,T,sp,dt){let a=Math.atan2(T.y-e.y,T.x-e.x);if(e.stuck>0){a+=e.sd*1.3;e.stuck-=dt}const ox=e.x,oy=e.y;walk(e,Math.cos(a)*sp*dt,Math.sin(a)*sp*dt);if(!e.fly&&hyp(e.x-ox,e.y-oy)<sp*dt*.35&&!(e.stuck>0)){e.stuck=.5;e.sd=Math.random()<.5?1:-1}}
function foes(dt){const ts=targets();for(const e of G.E.slice()){e.an+=dt;e.fl=Math.max(0,e.fl-dt);
    if(!isHost()){const k=Math.min(1,dt*13);if(e.tx-e.x>.5)e.fc=1;else if(e.tx-e.x<-.5)e.fc=-1;e.x+=(e.tx-e.x)*k;e.y+=(e.ty2-e.y)*k;continue}
    if(e.lamp)continue;if(e.bu>0){e.bu-=dt;if((e.bt=(e.bt||0)+dt)>.5){e.bt=0;const d=4*hpK()/ (1+.55*(nPl()-1))*.6;say(e.x,e.y-e.r-6,R(d),EL.ember);applyHit(e,d,0,0,0,0,0);if(e.hp<=0)continue}}
    if(e.kx||e.ky){walk(e,e.kx*dt,e.ky*dt);e.kx*=.86;e.ky*=.86;if(Math.abs(e.kx)+Math.abs(e.ky)<4)e.kx=e.ky=0}
    if(e.sn>0){e.sn-=dt;continue}if(e.sl>0)e.sl-=dt;
    if(e.boss){bossAI(e,dt,ts);continue}if(G.T-e.born<.55)continue;
    const[T,D]=near(e,ts);if(!T||(!e.hunt&&D>200)){e.t+=dt;if(e.sp)walk(e,Math.cos(e.t*.7+e.id)*8*dt,Math.sin(e.t*.9+e.id)*8*dt);continue}if(D<190)e.hunt=1;
    AI[e.name](e,dt*(e.sl>0?.6:1),T,D,e.sp*(e.sl>0?.6:1)*(e.elite?1.12:1));
    for(const o of G.E)if(o!==e&&!o.boss){const dx=e.x-o.x,dy=e.y-o.y,d=hyp(dx,dy),m=(e.r+o.r)*.8;if(d<m&&d>.01)walk(e,dx/d*(m-d)*.25,dy/d*(m-d)*.25)}}}

/* ---------- bosses: each picks from a list of moves; at 2/3 and 1/3 health they hide behind stolen lanterns ---------- */
const at=(t,dt,v)=>t>=v&&t-dt<v,ev=(t,dt,s)=>Math.floor(t/s)!==Math.floor((t-dt)/s);
const MV={
 ring3(e,t,dt){for(let i=0;i<3+e.rage;i++)if(at(t,dt,.4+i*.5))cast('r',R(e.x),R(e.y),14+e.rage*3,i*22,74,0);return t>2.3},
 fan(e,t,dt,T){for(let i=0;i<4;i++)if(at(t,dt,.45+i*.42))cast('f',R(e.x),R(e.y),5+(i%2)+e.rage*2,A100(Math.atan2(T.y-e.y,T.x-e.x)),100,108,0);return t>2.2},
 spiral(e,t,dt){if(t>.5&&ev(t,dt,.12))cast('r',R(e.x),R(e.y),3+e.rage,R(t*135)*(e.id%2?1:-1),82,0);return t>3.4},
 wheel(e,t,dt){if(t>.5&&ev(t,dt,.2)){cast('r',R(e.x),R(e.y),4,R(t*70),76,0);cast('r',R(e.x),R(e.y),4,R(-t*70),58,0)}return t>4},
 vines(e,t,dt,T){for(let i=0;i<3;i++)if(at(t,dt,.2+i*.7)){const a=Math.atan2(T.y-e.y,T.x-e.x);for(let k=-2-e.rage;k<=2+e.rage;k++)cast('l',R(e.x),R(e.y),A100(a+k*.36+i*.12),210,8,72)}return t>2.9},
 slam(e,t,dt,T){for(let i=0;i<5+e.rage*2;i++)if(at(t,dt,.2+i*.34))cast('z',R(T.x+(T.vx||0)*.3),R(T.y+(T.vy||0)*.3),32,72,0);return t>2.8},
 rain(e,t,dt){const b=G.M.boss;if(t<2.4&&ev(t,dt,.13)){const a=rand(TAU),r=Math.sqrt(Math.random())*b.r;cast('z',R(b.x+Math.cos(a)*r),R(b.y+Math.sin(a)*r),24,85,0)}return t>3.2},
 pools(e,t,dt,T){for(let i=0;i<3;i++)if(at(t,dt,.3+i*.5))cast('z',R(T.x+rand(-30,30)),R(T.y+rand(-30,30)),30,80,420);return t>1.9},
 charge(e,t,dt,T){const n=e.rage?3:2,k=t%1.45,i=t/1.45|0;if(i>=n)return true;if(k-dt<=0||t-dt<=0){e.ang=Math.atan2(T.y-e.y,T.x-e.x);cast('l',R(e.x),R(e.y),A100(e.ang),250,e.r*.7,68)}if(k>.7&&k<1.3){e.st=2;const b=G.M.boss,x=e.x+Math.cos(e.ang)*370*dt,y=e.y+Math.sin(e.ang)*370*dt;if(hyp(x-b.x,y-b.y)<b.r-14){e.x=x;e.y=y}else if(!e.bon){e.bon=1;cast('r',R(e.x),R(e.y),12,R(rand(600)),70,0)}}else{e.st=0;e.bon=0}return false},
 burrow(e,t,dt,T){if(t<.4)e.st=1;else if(t<1.9){e.hid=1;e.st=3;const a=Math.atan2(T.y-e.y,T.x-e.x),d=hyp(T.x-e.x,T.y-e.y);if(d>8){e.x+=Math.cos(a)*115*dt;e.y+=Math.sin(a)*115*dt}if(at(t,dt,1.85))cast('z',R(e.x),R(e.y),48,75,0)}else if(t>2.6&&e.hid){e.hid=0;e.st=0;cast('r',R(e.x),R(e.y),18+e.rage*4,0,86,0);cast('r',R(e.x),R(e.y),12,15,60,1)}return t>3},
 bubbles(e,t,dt){if(t<2.6&&ev(t,dt,.32))cast('f',R(e.x),R(e.y),2+e.rage,R(rand(628)),200,56,2);return t>3},
 laser(e,t,dt){if(t-dt<=0)cast('q',e.id,R(rand(628)),(e.id+R(t)&1?1:-1)*(e.rage?62:50),420,e.rage?3:2);if(t>1.4&&ev(t,dt,.9))cast('r',R(e.x),R(e.y),10,R(t*50),60,0);return t>5.2},
 grid(e,t,dt){const b=G.M.boss;for(let i=0;i<3;i++)if(at(t,dt,.2+i*1.05)){const v=i%2,o=i*22;for(let k=-3;k<=3;k++){const s=k*52+o%52;v?cast('l',R(b.x-b.r),R(b.y+s),0,R(b.r*2),9,85):cast('l',R(b.x+s),R(b.y-b.r),157,R(b.r*2),9,85)}}return t>3.4},
 summon(e,t,dt){if(at(t,dt,.6)){const f=PL[e.bi].foes,n=2+e.rage+(nPl()>1);for(let i=0;i<n;i++){const s=freeSpot(e.x,e.y,50,90);spawn(e.bi*16+pick(f.filter(x=>x!==8&&x!==3)),s.x,s.y,{hunt:1})}}return t>1.2}};
const BMOVES=[['ring3','vines','fan','summon','spiral'],['burrow','pools','charge','fan','burrow','spiral'],['slam','ring3','charge','rain','vines'],['bubbles','charge','spiral','summon','slam'],['laser','grid','fan','summon','rain'],['wheel','burrow','laser','grid','bubbles','rain','spiral','charge']];
function bossAI(e,dt,ts){const b=G.M.boss,[T]=near(e,ts);if(!T)return;e.rage=e.hp<e.mhp*.5?1:0;
  if(e.sh){if(!G.E.some(o=>o.lamp)){e.sh=0;e.sn=4;e.mv=null;e.st=0;e.hid=0;Net.send('bk',e.id);broke(e)}}
  else for(let i=0;i<2;i++)if(!(e.ph>i)&&e.hp<e.mhp*[.66,.33][i]&&!e.hid){e.ph=i+1;e.sh=1;const n=3+i;for(let k=0;k<n;k++){const a=k/n*TAU+.6+i;let x=b.x+Math.cos(a)*b.r*.68,y=b.y+Math.sin(a)*b.r*.68;if(hitsWall(x,y,8)){const s=freeSpot(x,y,0,40);x=s.x;y=s.y}spawn(LAMP,x,y)}if(!e.told){e.told=1}break}
  if(e.mv){e.mt+=dt*(e.sh?.8:1);if(MV[e.mv](e,e.mt,dt*(e.sh?.8:1),T)){e.mv=null;e.st=0;e.hid=0;e.cd=(e.rage?.55:.95)+(e.sh?.5:0)}}
  else{const a=G.T*.5+e.id,gx=b.x+Math.cos(a)*b.r*.35,gy=b.y+Math.sin(a*1.3)*b.r*.3;const d=hyp(gx-e.x,gy-e.y);if(d>4){e.x+=(gx-e.x)/d*44*dt;e.y+=(gy-e.y)/d*44*dt;e.fc=T.x>e.x?1:-1}
    if((e.cd=(e.cd??1.6)-dt)<=0){const l=BMOVES[e.bi];e.mi=((e.mi??-1)+1)%l.length;e.mv=Math.random()<.7?l[e.mi]:pick(l);e.mt=0}}}
function broke(e){Snd.play('flare');ringFx(e.x,e.y,120,'#ffe9a8',.6);shake(8);say(e.x,e.y-40,'STUNNED!','#ffe27a');G.flash=.5}
function bossDead(){G.E=G.E.filter(e=>{if(e.boss)return true;died(e);Net.send('d',e.id,R(e.x),R(e.y),0,e.ty);return false});if(G.kind==='rift'){G.S.bs=0;return}G.S.bs=2;onBossDead()}

/* ---------- rounds ---------- */
const Game={
  start(kind,pl,threat,seed,run){Object.assign(G,{scene:'play',kind,pl,threat,seed,run,E:[],B:[],Z:[],L:[],O:[],fx:[],rings:[],txt:[],beams:[],rev:[],T:0,clock:0,shake:0,flash:1,nid:1,gate:false,over:0,portal:null,hurtBoss:0,mist:{},cp:null,paused:false,sayT:4.5,sayI:0,last:0});
    const sv=Save.d.pl[pl];if(isHost()&&kind==='planet'&&sv.th!==threat){sv.lit=[];sv.ch=0;sv.th=threat}if(kind==='planet'&&!isHost())G.och=0;
    const M=G.M=paintMap(genMap(pl,seed,kind,threat));M.blk=new Set();const blk=(x,y)=>M.blk.add((y/TS|0)*M.w+(x/TS|0));
    for(const s of M.sites){blk(s.lx,s.ly);if(s.type==='beam'){for(const m of s.pz.mir)blk(s.ox+m.x*TS,s.oy+m.y*TS);for(const m of s.pz.cry)blk(s.ox+m.x*TS,s.oy+m.y*TS);blk(s.ox,s.oy+s.pz.ey*TS)}}if(M.pod)for(const o of[-12,0,12])blk(M.pod.x+o,M.pod.y);
    G.S={b:M.sites.map(()=>0),m:M.sites.map(s=>s.type==='beam'?s.pz.init:0),tr:M.sites.map(()=>[]),k:M.sites.map(()=>0),bs:0,wv:0,wl:0,cr:M.crates?M.crates.map((_,i)=>[2,3,9,1,4][i]):null};
    G.gate=kind==='planet';G.crT=0;
    if(kind==='planet'&&isHost())sv.lit.forEach(i=>{if(G.S.b[i]===0){G.S.b[i]=1;if(M.sites[i].type==='beam')G.S.m[i]=M.sites[i].pz.sol;this.lit(i,1)}});
    if(kind!=='planet'&&kind!=='tut'){M.show.g.drawImage(M.live,0,0)}this.gate();
    Object.assign(me,{x:M.start.x,y:M.start.y,vx:0,vy:0,down:0,inv:1.5,fl:0,cd:0,dash:0,dch:st().dash,k:0,grit:perk('grit'),w:kind==='arena'||kind==='tut'?0:Save.d.cur,aim:-Math.PI/2,calm:9});me.hp=me.mhp=st().mhp;
    if(kind==='arena'){const s=M.spawns[Net.on?(Net.host?0:1+([...Net.peers.keys(),Net.id].filter(k=>!Net.peers.get(k)?.h).sort().indexOf(Net.id)%3)):0];me.x=s.x;me.y=s.y}
    G.cx=me.x-VW/2;G.cy=me.y-VH/2;Snd.music(kind==='planet'||kind==='tut'?pl:6);Snd.inten=kind==='planet'||kind==='tut'?0:1;UI.startPlay();if(kind==='tut')Tut.start()},
  leave(){Save.put();G.scene='map';G.M=null;G.E=[];Snd.inten=0;Snd.music(7)},
  /* the object sent over the network */
  state(){const o={n:Save.d.name,sk:Save.d.suit,h:Net.host?1:0,sc:G.scene==='play'?'play'+G.run:G.scene,p:[R(me.x),R(me.y),A100(me.aim),me.down?0:Math.max(1,R(me.hp)),me.mhp,me.dash>0?1:0,Save.d.lv,me.k,me.w]};
    if(Net.host){o.g=[G.scene==='play'?1:0,G.kind,G.mode,G.pl,G.threat,G.seed,G.run];if(G.scene==='play')o.w={e:G.E.map(e=>[e.id,e.ty,R(e.x),R(e.y),Math.ceil(e.hp/e.mhp*100),(e.st||0)|(e.elite?8:0)|(e.sh?16:0)|(e.hid?32:0)|(e.sn>0?64:0)|(e.sl>0?128:0)]),s:G.S}}return o},
  fromHost(o){const g=o.g;if(!Array.isArray(g))return;const[on,kind,mode,pl,th,seed,run]=g;if(!['planet','rift','arena'].includes(kind))return;G.mode=mode==='versus'?'versus':'coop';
    if(on&&G.run!==run&&!UI.busy()){this.start(kind,clamp(pl|0,0,5),clamp(th|0,0,3),seed|0,run|0)}
    else if(!on&&G.scene==='play'){this.leave();G.run=0;UI.waiting()}
    if(!on||G.scene!=='play'||G.run!==run||!o.w)return;const seen=new Set();
    for(const a of o.w.e||[]){if(!Array.isArray(a))continue;const[id,ty,x,y,h,f]=a;if(!(ty>=0&&(ty<96&&(ty&15)<10||ty>=200&&ty<206||ty===LAMP)))continue;seen.add(id);let e=G.E.find(q=>q.id===id);if(!e){e=mkFoe(ty,x,y,id);if(f&8){e.elite=1;e.r*=1.35;e.xp*=3}G.E.push(e);bornFx(e)}
      if(hyp(x-e.x,y-e.y)>90){e.x=x;e.y=y}e.tx=x;e.ty2=y;e.hp=h;e.mhp=100;e.st=f&7;e.sh=f&16;e.hid=f&32;e.sn=f&64?2:0;e.sl=f&128?1:0}
    G.E=G.E.filter(e=>seen.has(e.id));
    const s=o.w.s,S=G.S;if(!s||!Array.isArray(s.b)||s.b.length!==S.b.length)return;const ob=S.b,obs=S.bs,ow=S.wv;
    s.m=s.m.map((v,i)=>G.M.sites[i]?.type==='beam'&&/^[01]+$/.test(v)&&v.length===G.M.sites[i].pz.mir.length?v:S.m[i]);G.S=s;
    s.b.forEach((v,i)=>{if(v&&!ob[i])this.lit(i,G.T<1.5)});if(s.bs!==obs){if(s.bs===1)onBossStart();else if(s.bs===2)onBossDead();this.gate()}if(s.wv!==ow&&s.wv)UI.banner('Wave '+(s.wv|0),'')},
  event(e,p){const k=e[1],a=e.slice(2),n=i=>+a[i]||0;if(G.scene!=='play'||!inPlay(p))return;
    if(k==='s'){shots(n(0),n(1),n(2)/100,clamp(n(3)|0,0,6),clamp(n(4)|0,0,2),2,p)}
    else if(k==='c'&&p.h&&!Net.host)doCast(a.map((v,i)=>i?+v||0:v));
    else if(k==='h'&&Net.host){const q=G.E.find(x=>x.id===n(0));if(q){q.fl=.09;applyHit(q,clamp(n(1)/10,0,9999),n(2),n(3),clamp(n(4),0,3),clamp(n(5),-200,200),clamp(n(6),-200,200))}}
    else if(k==='d'&&p.h){const t=n(4);if(!(t<96&&(t&15)<10||t>=200&&t<206||t===LAMP))return;let q=G.E.find(x=>x.id===n(0));if(!q){q=mkFoe(t,0,0,n(0));if(n(3)){q.elite=1;q.xp*=3}}q.x=n(1);q.y=n(2);G.E=G.E.filter(x=>x.id!==q.id);died(q)}
    else if(k==='bk'&&p.h){const q=G.E.find(x=>x.id===n(0));if(q)broke(q)}
    else if(k==='rot'&&Net.host)this.turn(n(0),n(1));
    else if(k==='t'){Snd.play('turn')}
    else if(k==='tk'&&Net.host){if(G.S.cr&&G.S.cr[n(0)]!=null)G.S.cr[n(0)]=-1}
    else if(k==='fl'){flareFx(n(0),n(1));if(G.kind==='arena'&&!me.down&&hyp(n(0)-me.x,n(1)-me.y)<92)hurt(35,p)}
    else if(k==='ko'){if(a[0]===Net.id){me.k++;UI.toast('You got '+p.n+'!','');Snd.play('level');if(me.k>=5){Net.send('win');duelOver(Save.d.name,true)}}}
    else if(k==='win')duelOver(p.n,false)},
  turn(i,j){const s=G.M.sites[i];if(!s||s.type!=='beam'||G.S.b[i]||!(j>=0&&j<s.pz.mir.length))return;const m=[...G.S.m[i]];m[j]=m[j]==='1'?'0':'1';G.S.m[i]=m.join('');Snd.play('turn');Net.send('t');if(traceBeam(s.pz,G.S.m[i]).lit.size===s.pz.cry.length)this.light(i)},
  light(i){if(G.S.b[i])return;G.S.b[i]=1;if(G.kind==='planet'){const sv=Save.d.pl[G.pl];if(!sv.lit.includes(i))sv.lit.push(i)}this.lit(i);this.gate()},
  gate(){if(G.kind==='planet')G.gate=!(G.S.b.every(v=>v))||G.S.bs===1},
  /* a beacon comes on: colour floods back into the world around it */
  lit(i,quiet){const s=G.M.sites[i],Rm=430;G.rev.push({x:s.lx,y:s.ly,r:quiet?Rm-1:4,R:Rm});s.on=G.T;G.cp={x:s.lx,y:s.ly+26};if(quiet)return;
    G.flash=.8;shake(6);Snd.play('lit');ringFx(s.lx,s.ly-16,180,'#ffe9a8',.8);part(s.lx,s.ly-16,'#ffd76b',50,170,1.1,2);me.hp=st().mhp;me.grit=perk('grit');if(me.down)revive();if(G.kind==='tut'){UI.banner('Beacon relit','Color comes back wherever there is light');return}
    gainXp(Math.round((36+G.pl*26)*(1+G.threat*.4)));for(let k=0;k<6;k++)orb(s.lx,s.ly+14,1,2+G.pl);
    ach('first');if(Net.on)ach('coop');if(s.type==='beam'&&++Save.d.st.beam>=3)ach('beam3');if(s.type==='trace'&&!G.mist[i])ach('trace1st');
    const n=G.S.b.filter(v=>v).length,t=G.S.b.length;if(n===1){const run=G.run;setTimeout(()=>{if(G.run===run&&G.scene==='play')UI.radio(RADIO[G.pl])},3400)}UI.banner(n===t?'The gate is open':'Beacon relit',n===t?PL[G.pl].boss.name+' is waiting up north':n+' of '+t);Save.put()}};
function onBossStart(){G.hurtBoss=0;const b=PL[G.pl].boss,B=G.M.boss;if(hyp(me.x-B.x,me.y-B.y)>B.r){me.x=B.x+rand(-20,20);me.y=B.y+B.r-34;if(me.down)revive()}me.inv=1.5;Snd.inten=2;shake(8);Snd.play('boom');if(!Story.boss())UI.banner(b.name,'Weak to '+b.el)}
function onBossDead(){const s=Save.d.pl[G.pl],w=G.pl+1,first=!Save.d.wp[w];s.done=Math.max(s.done,G.threat);s.lit=[];s.ch=0;s.best=s.best?Math.min(s.best,G.clock):G.clock;if(first)Save.d.wp[w]=1;Save.d.st.wins++;
  G.Z=[];G.L=[];G.B=G.B.filter(b=>b.own);G.flash=1;G.stop=.12;G.portal={x:G.M.boss.x,y:G.M.boss.y,t:0};G.rev.push({x:G.M.boss.x,y:G.M.boss.y,r:4,R:1300});Snd.inten=0;if(me.down)revive();me.inv=3;
  setTimeout(()=>{Snd.play('win');UI.banner(PL[G.pl].name+' shines again',G.pl===5?'The Hush is quiet at last':'Step into the light to leave')},900);Story.freed(first,w);
  ach(BOSSACH[G.pl]);if(!G.hurtBoss)ach('nohit');if(G.clock<420)ach('speed');if(G.threat>=3)ach('threat3');if(Save.d.wp.every(v=>v))ach('arsenal');Game.gate();Save.put()}
function duelOver(n,win){if(G.over)return;G.over=1;if(win){ach('duel');Snd.play('win')}UI.results(win?'You win!':n+' wins',[['Your knockouts',me.k],...mates().map(p=>[p.n,p.k])],true)}

function gainXp(v){const d=Save.d;if(G.kind==='arena'||G.kind==='tut'||d.lv>=maxLv)return;d.xp+=v;while(d.xp>=xpNeed(d.lv)&&d.lv<maxLv){d.xp-=xpNeed(d.lv);d.lv++;d.pts++;Snd.play('level');ringFx(me.x,me.y,60,'#ffd76b',.5);say(me.x,me.y-24,'LEVEL UP','#ffd76b');me.mhp=st().mhp;me.hp=Math.min(me.mhp,me.hp+me.mhp*.3);if(d.lv>=10)ach('lv10');if(d.lv>=25)ach('lv25');if(d.lv>=maxLv)ach('lvmax');UI.levelReady()}}
function revive(){me.down=0;me.hp=st().mhp*.5;me.inv=2;Snd.play('rev');ringFx(me.x,me.y,50,'#7af0d0')}
function hurt(d,from){if(me.down||me.inv>0||me.dash>0||G.over)return;me.hp-=d;if(G.kind==='tut')me.hp=Math.max(25,me.hp);me.calm=0;G.hurtBoss=1;Snd.play('hurt');shake(5);rumble(120);part(me.x,me.y-6,'#ff5f7a',8,80);say(me.x,me.y-22,R(d),'#ff5f7a');UI.hurt();me.inv=from?.08:.65;
  if(me.hp<=0){if(me.grit&&!from){me.grit=0;me.hp=st().mhp*.3;me.inv=2;say(me.x,me.y-26,'RELIGHT!','#ffd76b');flareFx(me.x,me.y);return}
    me.hp=0;me.down=.001;me.rv=0;Snd.play('down');part(me.x,me.y-6,SUITS[Save.d.suit][2],30,120,.9);Save.d.st.deaths++;if(from)Net.send('ko',from.id)}}
function flareFx(x,y){Snd.play('flare');ringFx(x,y,95,'#ffe9a8',.45);ringFx(x,y,70,'#fff',.3);part(x,y,'#ffd76b',34,190,.6,2);G.flash=Math.max(G.flash,.45);shake(6);G.B=G.B.filter(b=>b.own||hyp(b.x-x,b.y-y)>110||(part(b.x,b.y,'#ff9db0',2,30,.3),false))}
/* fire weapon w; own: 1 mine, 2 someone else's */
function shots(x,y,a,w,tw,own,p){const W=WPN[w],lv=G.kind==='arena'?1:Save.d.wp[w]||1,s=st(),n=(W.n||1)+tw,base=W.dmg*(1+.2*(lv-1))*s.dmg*(tw?1-.12*tw:1);Snd.play('s'+w,own===1?1:.4);
  for(let i=0;i<n;i++){const g=a+(n>1?(i/(n-1)-.5)*(W.spr||0+tw*.13):0)+(own===1&&w===0?0:0);G.B.push({x:x+Math.cos(g)*8,y:y+Math.sin(g)*8,vx:Math.cos(g)*W.sp,vy:Math.sin(g)*W.sp,own,w,p,r:W.r||3,l:W.life,d:own===1?base:W.dmg*1.15,pr:(W.pierce||0)+(own===1?perk('pierce'):0),bo:W.bounce||0,hit:null})}
  part(x+Math.cos(a)*9,y+Math.sin(a)*9,W.col,2,40,.15)}
function boom(b){const W=WPN[b.w];part(b.x,b.y,W.col,16,110,.4,2);part(b.x,b.y,'#fff3d0',6,60,.25,3);ringFx(b.x,b.y,W.boom,W.col,.25);Snd.play('boom',.5);shake(2);if(b.own===1)for(const e of G.E.slice())if(hyp(e.x-b.x,e.y-b.y)<W.boom+e.r)deal(e,b.d,W.el,{burn:1,kx:(e.x-b.x)*3,ky:(e.y-b.y)*3});if(b.own===2&&G.kind==='arena'&&hyp(me.x-b.x,me.y-b.y)<W.boom)hurt(b.d,b.p)}
function bullets(dt){for(const b of G.B){b.l-=dt;if(!b.own&&b.k===2){const[T]=near(b,targets());if(T){const a=Math.atan2(b.vy,b.vx),g=a+clamp(angDiff(a,Math.atan2(T.y-b.y,T.x-b.x)),-.9*dt,.9*dt);b.vx=Math.cos(g)*b.sp;b.vy=Math.sin(g)*b.sp}}
    const W=b.own?WPN[b.w]:null;if(b.bo>0){if(solid(b.x+b.vx*dt,b.y)){b.vx*=-1;b.bo--;Snd.play('hit')}if(solid(b.x,b.y+b.vy*dt)){b.vy*=-1;b.bo--}b.x+=b.vx*dt;b.y+=b.vy*dt}
    else{b.x+=b.vx*dt;b.y+=b.vy*dt;if(solid(b.x,b.y+3)){b.l=0;b.wl=1}}
    if(b.own===1){for(const e of G.E){if(e.hid||e.hp<=0||b.hit?.has(e.id)||hyp(e.x-b.x,e.y-e.r*.3-b.y)>e.r+b.r+(e.boss?6:2))continue;
        if(W.boom){b.l=0;b.wl=1;break}const v=hyp(b.vx,b.vy),k=W.kb?150:50;deal(e,b.d,W.el,{slow:W.slow,kx:b.vx/v*k,ky:b.vy/v*k});part(b.x,b.y,W.col,3,60,.2);
        if(W.chain){const h=new Set([e.id]);let f=e;for(let i=0;i<W.chain;i++){const[q,d]=near(f,G.E.filter(o=>!h.has(o.id)&&!o.hid));if(!q||d>85)break;h.add(q.id);G.beams.push({x:f.x,y:f.y,x2:q.x,y2:q.y,c:W.col,t:.14,z:1});deal(q,b.d*.65,W.el,{});f=q}}
        (b.hit||=new Set()).add(e.id);if(b.pr-->0)continue;b.l=0;break}}
    else if(b.own===2){for(const e of G.E)if(!e.hid&&hyp(e.x-b.x,e.y-b.y)<e.r+b.r&&!W.pierce){b.l=0;if(W.boom)b.wl=1;break}if(G.kind==='arena'&&!me.down&&hyp(me.x-b.x,me.y-6-b.y)<8+b.r){if(!W.boom)hurt(b.d,b.p);else b.wl=1;b.l=0}}
    else if(!me.down&&hyp(me.x-b.x,me.y-5-b.y)<4.5+b.r&&me.dash<=0){hurt(b.d*dmgK());b.l=0;part(b.x,b.y,'#ff5f7a',4,60,.2)}
    if(b.l<=0&&W?.boom)boom(b);else if(b.l<=0&&b.wl)part(b.x,b.y,W?W.col:'#ff5f7a',3,40,.2)}
  G.B=G.B.filter(b=>b.l>0)}
const segD=(px,py,x,y,x2,y2)=>{const dx=x2-x,dy=y2-y,t=clamp(((px-x)*dx+(py-y)*dy)/(dx*dx+dy*dy||1),0,1);return hyp(px-x-dx*t,py-y-dy*t)};
function zones(dt){for(const z of G.Z){const was=z.t;z.t+=dt;if(z.t>=z.dl){if(was<z.dl){Snd.play('boom',.5);if(!z.line||z.w>2){shake(2);if(z.line)for(let i=0;i<=8;i++)part(lerp(z.x,z.x2,i/8),lerp(z.y,z.y2,i/8),'#ff7a5c',2,50,.4);else part(z.x,z.y,'#ff7a5c',14,z.r*3,.4)}}
      if(!me.down&&(!z.line||z.w>2)&&(z.line?segD(me.x,me.y,z.x,z.y,z.x2,z.y2)<z.w+3:hyp(me.x-z.x,me.y-z.y)<z.r))hurt((z.pool&&z.t>z.dl+.3?9:15)*dmgK())}}
  G.Z=G.Z.filter(z=>z.t<z.dl+z.du);
  for(const l of G.L){l.t+=dt;const e=G.E.find(q=>q.id===l.id);if(!e||e.sn>0){l.t=99;continue}l.x=e.x;l.y=e.y;if(l.t>l.dl){l.a+=l.sp*dt;if(!me.down)for(let i=0;i<l.n;i++){const g=l.a+i/l.n*TAU;if(segD(me.x,me.y,e.x,e.y,e.x+Math.cos(g)*240,e.y+Math.sin(g)*240)<7)hurt(15*dmgK())}}}
  G.L=G.L.filter(l=>l.t<l.dl+l.du)}

/* ---------- the player ---------- */
function player(dt){const s=st();me.mhp=s.mhp;me.inv-=dt;me.cd-=dt;me.calm+=dt;const H=I.hit;
  if(me.down){me.down+=dt;if(G.kind==='arena'){if(me.down>2.4&&!G.over){const sp=G.M.spawns.map(q=>[q,near(q,mates())[1]]).sort((a,b)=>b[1]-a[1])[0][0];me.x=sp.x;me.y=sp.y;me.down=0;me.hp=s.mhp;me.inv=2;me.w=0}return}
    const al=mates().filter(p=>p.hp>0);if(al.length){const[,d]=near(me,al);if(d<30){me.rv=(me.rv||0)+dt/2.2;if(me.rv>=1){revive();ach('revive')}}else me.rv=Math.max(0,(me.rv||0)-dt)}
    else if(me.down>2.2&&G.kind==='planet'){if(!mates().some(p=>p.hp>0)){const c=G.cp||G.M.start,lost=Math.floor(Save.d.scrap*.1);Save.d.scrap-=lost;me.x=c.x;me.y=c.y;revive();me.hp=s.mhp;me.down=0;G.B=[];G.Z=[];G.L=[];if(lost)UI.toast('You dropped '+lost+' scrap','');if(isHost()&&G.S.bs===1)G.resetB=1}}
    else if(me.down>2.2&&G.kind==='rift'&&!G.over){G.over=1;const w=G.S.wv;Save.d.st.rift=Math.max(Save.d.st.rift,w);Save.put();UI.results('The Rift closed',[['Wave reached',w],['Best wave',Save.d.st.rift]],true)}
    return}
  if(perk('regen')&&me.calm>4)me.hp=Math.min(s.mhp,me.hp+dt*s.mhp*.012*perk('regen'));
  /* movement; ice keeps your momentum, belts and currents carry you */
  const T=tileAt(me.x,me.y),sp=PL[G.pl].spec;let v=s.spd*(T===2&&PL[G.pl].lt==='slow'?.55:1);const ice=T===3&&sp==='slip',k=ice?1.6:16;
  if(me.dash>0){me.dash-=dt;step(me,Math.cos(me.da)*330*dt,Math.sin(me.da)*330*dt,5);G.fx.push({x:me.x,y:me.y-7,vx:0,vy:0,l:.22,m:.22,c:SUITS[Save.d.suit][2],s:6});if(perk('blaze'))for(const e of G.E)if(hyp(e.x-me.x,e.y-me.y)<e.r+16&&!(e.bz>G.T)){e.bz=G.T+.5;deal(e,14*perk('blaze')*s.dmg,'ember',{burn:1})}}
  else{me.vx+=(I.mx*v-me.vx)*Math.min(1,dt*k);me.vy+=(I.my*v-me.vy)*Math.min(1,dt*k);let ex=0,ey=0;if(T===3&&sp==='push'){const d=G.M.dir[(me.y/TS|0)*G.M.w+(me.x/TS|0)];ex=DX[d]*46;ey=DY[d]*46}step(me,(me.vx+ex)*dt,(me.vy+ey)*dt,5)}
  if(T===2&&PL[G.pl].lt==='hurt'&&me.dash<=0){hurt(9*dmgK());if(Math.random()<.3)part(me.x,me.y,css(ramp(PL[G.pl].liq)[3]),2,40,.4)}
  if(me.dch<s.dash){me.dcd-=dt;if(me.dcd<=0){me.dch++;me.dcd=1.15}}
  if(H.dash&&me.dch>0&&me.dash<=0){if(me.dch===s.dash)me.dcd=1.15;me.dch--;me.dash=.17;me.da=I.mx||I.my?Math.atan2(I.my,I.mx):me.aim;Snd.play('dash');part(me.x,me.y,'#cfc9dd',8,60,.3)}
  const mv=hyp(I.mx,I.my);if(mv>.1)me.walk+=dt*9*mv;else me.walk=0;
  /* aim: mouse, stick, or the nearest thing you can see */
  const foe=G.kind==='arena'?mates().filter(p=>p.hp>0):G.E.filter(e=>!e.hid&&!e.sh);let auto=false;
  if(I.mouse&&I.dev==='key'){const w=toWorld(I.mpx,I.mpy);me.aim=Math.atan2(w.y-me.y+6,w.x-me.x)}
  else{const m=hyp(I.ax,I.ay);if(m>.3){me.aim=Math.atan2(I.ay,I.ax);let b=I.dev==='pad'?.09:.24,g=null;for(const e of foe){const d=hyp(e.x-me.x,e.y-me.y);if(d>190)continue;const a=Math.abs(angDiff(me.aim,Math.atan2(e.y-me.y+6,e.x-me.x)));if(a<b){b=a;g=e}}if(g)me.aim=Math.atan2(g.y-me.y+6,g.x-me.x)}
    else if(I.fire){const c=foe.filter(e=>hyp(e.x-me.x,e.y-me.y)<200&&los(me,e)),[e]=near(me,c);if(e)me.aim=Math.atan2(e.y-me.y+4,e.x-me.x);else if(mv>.2)me.aim=Math.atan2(I.my,I.mx)}
    else if(mv>.2)me.aim+=angDiff(me.aim,Math.atan2(I.my,I.mx))*Math.min(1,dt*12)}
  if(I.fire&&me.cd<=0&&!G.over){const W=WPN[me.w],tw=perk('twin');me.cd=1/(W.rate*s.rate*(G.kind==='arena'?1:1+.04*(Save.d.wp[me.w]-1)));shots(me.x,me.y-6,me.aim,me.w,tw,1);Net.send('s',R(me.x),R(me.y-6),A100(me.aim),me.w,tw)}
  if(G.kind!=='arena'&&G.kind!=='tut'){const own=[0,1,2,3,4,5,6].filter(i=>Save.d.wp[i]);let w=me.w;if(H.wpn&&Save.d.wp[H.wpn-1])w=H.wpn-1;if(H.swap)w=own[(own.indexOf(me.w)+1)%own.length];if(H.prev)w=own[(own.indexOf(me.w)+own.length-1)%own.length];if(w!==me.w){me.w=Save.d.cur=w;me.cd=.12;Snd.play('ui');say(me.x,me.y-26,WPN[w].name.toUpperCase(),WPN[w].col)}}
  if(H.flare){if(me.fl>=100){me.fl=0;Save.d.st.flares++;flareFx(me.x,me.y);Net.send('fl',R(me.x),R(me.y));let n=0;for(const e of G.E.slice())if(hyp(e.x-me.x,e.y-me.y)<95+e.r){n++;deal(e,60*s.dmg*(1+.25*perk('flare'))*(1+tier()*.25),'light',{stun:1.6,noFl:1,kx:(e.x-me.x)*2,ky:(e.y-me.y)*2})}if(n>=6&&G.kind!=='tut')ach('flare5')}else Snd.play('no')}
  /* pet wisps */
  const pw=perk('wisp');if(pw){me.wa+=dt*2.6;me.wcd-=dt;if(me.wcd<=0){const[e,d]=near(me,G.E.filter(q=>!q.hid&&!q.sh));if(e&&d<100){me.wcd=1.1/pw;G.beams.push({x:me.x+Math.cos(me.wa)*18,y:me.y-8+Math.sin(me.wa)*12,x2:e.x,y2:e.y,c:'#7af0d0',t:.12,z:1});deal(e,(7+tier()*3)*s.dmg,'arc',{})}}}
  for(const e of G.E)if(!e.lamp&&!e.hid&&G.T-e.born>.5&&!(e.sn>0)&&hyp(e.x-me.x,e.y-me.y)<e.r+5){hurt(e.d*dmgK()*(e.elite?1.3:1));const a=Math.atan2(me.y-e.y,me.x-e.x);step(me,Math.cos(a)*3,Math.sin(a)*3,5)}
  /* pick-ups */
  for(const o of G.O){o.t+=dt;const d=hyp(me.x-o.x,me.y-4-o.y);if(o.t>.35&&(d<s.mag||o.go||G.portal)&&!(o.k===2&&me.hp>=s.mhp&&!o.go)){o.go=1;const v=130+o.t*120;o.x+=(me.x-o.x)/d*v*dt;o.y+=(me.y-4-o.y)/d*v*dt;if(d<9){o.dead=1;if(o.k===0){gainXp(o.v);Snd.play('xp')}else if(o.k===1){Save.d.scrap+=Math.max(1,o.v|0);Snd.play('scrap')}else{me.hp=Math.min(s.mhp,me.hp+s.mhp*.22);Snd.play('heart');say(me.x,me.y-22,'+'+R(s.mhp*.22),'#7af0a0')}}}
    else{o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=.9;o.vy*=.9}}G.O=G.O.filter(o=>!o.dead&&o.t<40);
  const sv=Save.d.pl[G.pl];
  if(G.kind==='planet'){G.M.shards.forEach((q,i)=>{if(!(sv.sh>>i&1)&&hyp(q.x-me.x,q.y-me.y)<15){sv.sh|=1<<i;part(q.x,q.y,'#ffe27a',30,120,.8);Snd.play('chest');const n=shardCount();UI.toast('Star shard '+n+' of 30',SUITS.some(u=>u[3]===n)?'New suit unlocked: '+SUITS.find(u=>u[3]===n)[0]:'');gainXp(20+G.pl*12);if(n>=5)ach('shard5');if(n>=30)ach('shardall');Save.put()}});
    const ch=isHost()?sv.ch:G.och;G.M.chests.forEach((q,i)=>{if(!(ch>>i&1)&&hyp(q.x-me.x,q.y-me.y)<17){if(isHost())sv.ch|=1<<i;else G.och|=1<<i;Snd.play('chest');part(q.x,q.y-6,'#ffd76b',22,100,.7);for(let k=0;k<7;k++)orb(q.x,q.y-4,1,3+G.pl*1.5+G.threat*2|0);for(let k=0;k<4;k++)orb(q.x,q.y-4,0,5+G.pl*3);orb(q.x,q.y-4,2)}})}
  if(G.S.cr)G.M.crates.forEach((q,i)=>{const c=G.S.cr[i];if(c>=0&&!(G.crT>G.T)&&hyp(q.x-me.x,q.y-me.y)<15){if(c===9)me.hp=Math.min(s.mhp,me.hp+50);else me.w=c;G.crT=G.T+.4;Snd.play('chest');say(me.x,me.y-24,c===9?'+50':WPN[c].name.toUpperCase(),c===9?'#7af0a0':WPN[c].col);if(isHost())G.S.cr[i]=-1;else Net.send('tk',i)}});
  /* things to use */
  G.use=null;if(G.kind==='planet'||G.kind==='tut'){G.M.sites.forEach((q,i)=>{if(q.type==='beam'&&!G.S.b[i]){let b=null,bd=30;q.pz.mir.forEach((m,j)=>{const d=hyp(q.ox+m.x*TS-me.x,q.oy+m.y*TS-me.y);if(d<bd){bd=d;b=j}});if(b!==null){const m=q.pz.mir[b];G.use={t:'Turn mirror',x:q.ox+m.x*TS,y:q.oy+m.y*TS-14,f:()=>isHost()?Game.turn(i,b):Net.send('rot',i,b)}}}});
    if(!G.use&&G.M.pod&&hyp(G.M.pod.x-me.x,G.M.pod.y+8-me.y)<36)G.use={t:'Board ship',x:G.M.pod.x,y:G.M.pod.y-34,f:()=>UI.pause()};
    if(G.portal&&G.portal.t>2.5&&hyp(G.portal.x-me.x,G.portal.y-me.y)<26)G.use={t:'Leave planet',x:G.portal.x,y:G.portal.y-20,f:()=>UI.finish()}}
  if(H.act&&G.use){G.use.f();Snd.play('ui')}}

/* ---------- host-side world rules ---------- */
function rules(dt){const S=G.S,M=G.M,ts=targets(),all=[me,...mates()];
  if(G.kind==='planet'||G.kind==='tut'){
    for(const c of M.camps)if(!c.done&&ts.some(p=>hyp(p.x-c.x,p.y-c.y)<150)){c.done=1;for(let i=0;i<c.n;i++){const s=freeSpot(c.x,c.y,6,c.R+14);spawn(G.pl*16+(i?pick(c.kinds):c.kinds[0]),s.x,s.y,{elite:c.elite&&i===0?1:0})}}
    M.sites.forEach((q,i)=>{if(S.b[i])return;
      if(q.type==='trace'){const z=q.pz,cs=z.cs,v=S.tr[i];if(!v.length)q.who=null;const list=q.who?[q.who]:ts;for(const p of list){const gx=(p.x-q.ox)/cs,gy=(p.y-q.oy)/cs,cx=Math.floor(gx),cy=Math.floor(gy);
            if(q.who&&(gx<-.8||gy<-.8||gx>z.w+.8||gy>z.h+.8||p.hp<=0||me.down&&p===me)){S.tr[i]=[];break}if(Math.abs(gx-cx-.5)>.38||Math.abs(gy-cy-.5)>.38)continue;
            const j=z.cells.findIndex(c=>c[0]===cx&&c[1]===cy);if(j<0)continue;if(!v.length){if(j===0){v.push(0);q.who=p}continue}
            const l=v[v.length-1];if(j===l)continue;const a=z.cells[l];if(v.includes(j)||Math.abs(a[0]-cx)+Math.abs(a[1]-cy)!==1){S.tr[i]=[];G.mist[i]=1;Snd.play('fail');break}
            v.push(j);if(v.length===z.cells.length){Game.light(i);break}}}
      if(q.type==='kindle'){const inn=ts.some(p=>hyp(p.x-q.lx,p.y-q.ly)<62);if(inn&&S.k[i]===0)Snd.play('warn');S.k[i]=clamp(S.k[i]+(inn?dt/(24+G.pl*2):-dt/60),0,1);
        if(inn){Snd.want=1;q.w=(q.w??.5)-dt;if(q.w<=0&&G.E.length<9+G.pl+nPl()*3){q.w=3.1;const n=2+(G.pl>1)+(nPl()>1);for(let k=0;k<n;k++){const s=freeSpot(q.lx,q.ly,95,150);spawn(G.pl*16+pick(PL[G.pl].foes.filter(b=>b!==3)),s.x,s.y,{hunt:1})}}}
        if(S.k[i]>=1){for(const e of G.E.slice())if(hyp(e.x-q.lx,e.y-q.ly)<240)applyHit(e,1e9,0,0,0,0,0);Game.light(i)}}});
    if(M.gate&&S.bs===0&&!G.gate&&ts.some(p=>p.y<M.gate.py-26&&hyp(p.x-M.boss.x,p.y-M.boss.y)<M.boss.r+14)){S.bs=1;for(const e of G.E)e.hp=0;G.E=[];Game.gate();spawn(200+G.pl,M.boss.x,M.boss.y-30,{cd:2.2});onBossStart()}
    if(G.resetB){G.resetB=0;S.bs=0;G.E=G.E.filter(e=>!e.boss&&!e.lamp);Snd.inten=0;Game.gate()}}
  else if(G.kind==='rift'&&!G.over){if(!G.E.length){G.wt=(G.wt??1.5)-dt;if(G.wt<=0){G.wt=2.4;S.wv++;UI.banner('Wave '+S.wv,S.wv%5?'':'Something big is coming');if(S.wv>1)gainXp(12+S.wv*5);if(S.wv>=10)ach('rift10');if(S.wv>=20)ach('rift20');
          if(S.wv%5===0)spawn(200+((S.wv/5-1)%6),M.boss.x,M.boss.y,{cd:1.5});else G.wq=4+S.wv+nPl()*2;G.hurtBoss=0}}
      if(G.wq>0&&G.E.length<12+nPl()*2&&(G.ws=(G.ws||0)-dt)<=0){G.ws=.28;G.wq--;const pl=S.wv<4?0:rand(Math.min(6,1+S.wv/3))|0,s=freeSpot(M.start.x,M.start.y,90,200);spawn(pl*16+pick(PL[pl].foes),s.x,s.y,{hunt:1,elite:Math.random()<S.wv*.008?1:0})}}
  else if(G.kind==='arena'){S.cr.forEach((c,i)=>{if(c<0){S.cr[i]-=dt;if(S.cr[i]<-7)S.cr[i]=pick([1,2,3,4,5,6,9,9])}})}}

function update(dt){if(G.stop>0){G.stop-=dt;return}G.T+=dt;if(!G.over)G.clock+=dt;Save.d.st.time+=dt;
  for(const p of mates()){const k=Math.min(1,dt*14),dx=p.tx-p.x,dy=p.ty-p.y;p.x+=dx*k;p.y+=dy*k;p.vx=dx*8;p.vy=dy*8;if(hyp(dx,dy)>1.5)p.walk+=dt*9;else p.walk=0}
  Snd.want=0;player(dt);if(isHost())rules(dt);if(G.kind==='tut')Tut.tick(dt);foes(dt);bullets(dt);zones(dt);
  const hot=G.E.some(e=>e.boss)?2:G.kind==='rift'||G.kind==='arena'||Snd.want||G.E.some(e=>hyp(e.x-me.x,e.y-me.y)<170)?1:0;if(hot>Snd.inten){Snd.inten=hot;G.cool=4}else if(hot<Snd.inten&&(G.cool-=dt)<0){Snd.inten=hot;G.cool=2}
  for(const f of G.fx){f.l-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.94;f.vy*=.94}G.fx=G.fx.filter(f=>f.l>0);for(const r of G.rings)r.t+=dt;G.rings=G.rings.filter(r=>r.t<r.l);for(const t of G.txt){t.l-=dt;t.y-=dt*22}G.txt=G.txt.filter(t=>t.l>0);for(const b of G.beams)b.t-=dt;G.beams=G.beams.filter(b=>b.t>0);
  G.shake=Math.max(0,G.shake-dt*26);G.flash=Math.max(0,G.flash-dt*1.6);if(G.portal)G.portal.t+=dt;
  if(G.rev.length)for(const r of G.rev){if(r.r>=r.R)continue;r.r=Math.min(r.R,r.r+dt*(160+r.r*1.3));const g=G.M.show.g,x=Math.max(0,r.x-r.r|0),y=Math.max(0,r.y-r.r|0),w=Math.min(G.M.live.width-x,r.r*2|0),h=Math.min(G.M.live.height-y,r.r*2|0);g.save();g.beginPath();g.arc(r.x,r.y,r.r,0,TAU);g.clip();g.drawImage(G.M.live,x,y,w,h,x,y,w,h);g.restore()}
  /* planet chatter */
  if(G.kind==='planet'&&G.sayI<PL[G.pl].say.length&&!G.S.b.some(v=>v)&&(G.sayT-=dt)<0){UI.radio(PL[G.pl].say[G.sayI++]);G.sayT=9}}
