'use strict';
let VW=384,VH=216,SC=4,DPR=1,CV,C,DK;
function resize(){DPR=Math.min(3,devicePixelRatio||1);const w=innerWidth*DPR,h=innerHeight*DPR,short=Math.min(w,h);SC=Math.max(1,Math.round(short/(innerWidth<innerHeight?205:212)));VW=Math.ceil(w/SC)+2;VH=Math.ceil(h/SC)+2;CV.width=VW;CV.height=VH;CV.style.width=VW*SC/DPR+'px';CV.style.height=VH*SC/DPR+'px';C.imageSmoothingEnabled=false;DK=cv(Math.ceil(VW/2),Math.ceil(VH/2));DK.g.imageSmoothingEnabled=true}
const toWorld=(x,y)=>({x:x*DPR/SC+G.cx,y:y*DPR/SC+G.cy});
const spr=(s,x,y,f)=>{x=Math.round(x);y=Math.round(y);if(f){C.save();C.translate(x+s.width,y);C.scale(-1,1);C.drawImage(s,0,0);C.restore()}else C.drawImage(s,x,y)};
const shadow=(x,y,r)=>{C.fillStyle='rgba(12,6,24,.42)';C.beginPath();C.ellipse(x|0,y|0,r,r*.42,0,0,TAU);C.fill()};
const txt=(t,x,y,c)=>{const s=textS(t.toUpperCase(),c);C.drawImage(s,Math.round(x-s.width/2),Math.round(y)-1)};
function heroDraw(o,sk,down,isMe){const x=o.x-X0,y=o.y-Y0;if(down){shadow(x,y+3,8);spr(hero(sk,0,0,1),x-10,y-19);txt('HELP',x,y-24,'#ff8fa3');return}
  const a=o.aim||0,mv=o.walk>0,f=mv?(o.walk|0)%4:0,c=Math.cos(a),s=Math.sin(a),dir=Math.abs(c)>Math.abs(s)*.9?2:s<0?1:0;shadow(x,y+3,7);
  const gun=()=>{const g=gunS(o.w||0);C.save();C.translate(Math.round(x+c*7),Math.round(y-5+s*4));C.rotate(a);if(c<0)C.scale(1,-1);C.drawImage(g,-3,-4);C.restore()};
  if(s<-.3)gun();if(!(isMe&&me.inv>0&&me.inv<5&&(G.T*16|0)%2&&!me.calm<.5))spr(hero(sk,dir,f,0),x-10,y-21,c<0);if(s>=-.3)gun()}
let X0=0,Y0=0;const LT=[];
const light=(x,y,r)=>{LT.push([x,y,r])};
function drawWorld(dt){const M=G.M,P=PL[G.pl],S=G.S;
  /* camera leads toward where you are aiming; the sub-pixel part is applied with CSS so motion stays smooth */
  const b=G.E.find(e=>e.boss),lead=I.dev==='key'&&I.mouse?.16:.0;let tx=me.x-VW/2,ty=me.y-8-VH/2;if(lead){tx+=clamp((I.mpx*DPR/SC-VW/2)*lead,-46,46);ty+=clamp((I.mpy*DPR/SC-VH/2)*lead,-32,32)}else{tx+=Math.cos(me.aim)*14;ty+=Math.sin(me.aim)*10}if(b&&G.kind==='planet'){tx=lerp(tx,b.x-VW/2,.25);ty=lerp(ty,b.y-VH/2,.3)-14}
  if(G.kind==='tut'&&I.dev==='touch')ty-=VH*.12;
  const k=1-Math.exp(-dt*7);G.cx+=(tx-G.cx)*k;G.cy+=(ty-G.cy)*k;G.cx=clamp(G.cx,0,Math.max(0,M.w*TS-VW));G.cy=clamp(G.cy,0,Math.max(0,M.h*TS-VH));if(M.w*TS<VW)G.cx=(M.w*TS-VW)/2;if(M.h*TS<VH)G.cy=(M.h*TS-VH)/2;
  const sx=G.shake?rand(-G.shake,G.shake)*.5:0,sy=G.shake?rand(-G.shake,G.shake)*.5:0,fx=G.cx+sx,fy=G.cy+sy;X0=Math.floor(fx);Y0=Math.floor(fy);CV.style.transform=`translate(${-(fx-X0)*SC/DPR}px,${-(fy-Y0)*SC/DPR}px)`;
  LT.length=0;C.fillStyle='#07040f';C.fillRect(0,0,VW,VH);C.drawImage(M.show,-X0,-Y0);const T=G.T,vis=(x,y,m=40)=>x>X0-m&&y>Y0-m&&x<X0+VW+m&&y<Y0+VH+m;
  /* glints on liquid */
  for(let i=0;i<16;i++){const q=(T*.5+i*.37)%1,gx=X0+((i*97+(T*.5+i*.37|0)*53)%VW),gy=Y0+((i*61+(T*.5+i*.37|0)*37)%VH);if(tileAt(gx,gy)===2&&tileAt(gx,gy-8)===2){C.fillStyle=`rgba(255,255,255,${.5*Math.sin(q*Math.PI)})`;C.fillRect((gx-X0)|0,(gy-Y0)|0,3,1)}}
  /* puzzle floors */
  M.sites.forEach((q,i)=>{if(!vis(q.x,q.y,170))return;const on=S.b[i],x=q.ox-X0,y=q.oy-Y0;
    if(q.type==='beam'){C.fillStyle=on?'rgba(255,226,122,.10)':'rgba(20,12,40,.30)';C.fillRect(x-10,y-10,13*TS+4,9*TS+4);C.strokeStyle=on?'#ffd76b':'#7d74a8';C.strokeRect(x-9.5,y-9.5,13*TS+3,9*TS+3);
      C.fillStyle=on?'rgba(255,226,122,.35)':'rgba(170,160,220,.28)';for(let a=0;a<13;a++)for(let c=0;c<9;c++)C.fillRect(x+a*TS,y+c*TS,1,1)}
    if(q.type==='trace'){const z=q.pz,v=S.tr[i],cs=z.cs;z.cells.forEach(([a,c],j)=>{const k=v.indexOf(j),X=x+a*cs+2,Y=y+c*cs+2,s=cs-4,last=v.length&&v[v.length-1]===j;C.fillStyle=on||k>=0?'#8a6a2a':'rgba(28,18,54,.72)';C.fillRect(X,Y,s,s);C.strokeStyle=on||k>=0?'#ffd76b':'#7d74a8';C.lineWidth=1;C.strokeRect(X+.5,Y+.5,s-1,s-1);
        const cx=X+s/2,cy=Y+s/2,lit=on||k>=0,r=lit?5:3+(j===0&&!v.length?Math.sin(T*5)*1.5+1.5:0);C.fillStyle=lit?'#fff3d0':j===0&&!v.length?'#7af0d0':'#9a90c8';C.beginPath();for(let n=0;n<8;n++){const R=n%2?r*.42:r,A=n/8*TAU-Math.PI/2;C.lineTo(cx+Math.cos(A)*R,cy+Math.sin(A)*R)}C.fill();if(last&&!on){C.strokeStyle='#fff';C.strokeRect(X-1.5+.0,Y-1.5,s+3,s+3)}});
      if(!v.length&&!on){const[a,c]=z.cells[0];txt('START',x+a*cs+cs/2,y+c*cs+3+Math.sin(T*4),'#7af0d0')}
      C.strokeStyle='#ffe9a8';C.lineWidth=2;C.beginPath();(on?z.cells.map((_,j)=>j):v).forEach(j=>{const[a,c]=z.cells[j];C.lineTo(x+a*cs+cs/2,y+c*cs+cs/2)});C.stroke();C.lineWidth=1}
    if(q.type==='kindle'){const p=S.k[i],cx=q.lx-X0,cy=q.ly-Y0+4;C.strokeStyle=on?'#ffd76b':'#8f86bd';C.setLineDash(on?[]:[5,4]);C.lineDashOffset=-T*8;C.beginPath();C.ellipse(cx,cy,62,56,0,0,TAU);C.stroke();C.setLineDash([]);if(!on&&p>0){C.strokeStyle='#ffb347';C.lineWidth=3;C.beginPath();C.ellipse(cx,cy,58,52,0,-Math.PI/2,-Math.PI/2+TAU*p);C.stroke();C.lineWidth=1}}});
  if(G.kind==='tut')Tut.draw();
  /* telegraphs */
  for(const z of G.Z){const p=clamp(z.t/z.dl,0,1),on=z.t>=z.dl,x=z.x-X0,y=z.y-Y0;if(z.line){C.save();C.translate(x,y);C.rotate(Math.atan2(z.y2-z.y,z.x2-z.x));const L=hyp(z.x2-z.x,z.y2-z.y),w=Math.max(1,z.w);C.fillStyle=on?'#ffe9c8':`rgba(255,80,100,${.16+.24*p})`;C.fillRect(0,-w,L,w*2);if(!on&&w>2){C.fillStyle='rgba(255,120,120,.5)';C.fillRect(0,-w*p,L,w*2*p)}C.restore()}
    else{C.fillStyle=on?(z.pool?'rgba(255,122,42,.62)':'#ffe9c8'):'rgba(255,80,100,.2)';C.beginPath();C.arc(x,y,z.r,0,TAU);C.fill();if(!on){C.fillStyle='rgba(255,110,110,.36)';C.beginPath();C.arc(x,y,z.r*p,0,TAU);C.fill();C.strokeStyle='#ff6f7f';C.stroke()}else if(z.pool)light(z.x,z.y,z.r*1.5)}}
  if(G.portal){const q=G.portal,x=q.x-X0,y=q.y-Y0,r=Math.min(1,q.t/2)*22+3;for(let i=3;i>0;i--){C.strokeStyle=['#fff','#ffe27a','#ffb347'][i-1];C.beginPath();C.ellipse(x,y+4,Math.max(1,r*i/3+Math.sin(T*3+i)*2),r*i/3*.5,0,0,TAU);C.stroke()}C.fillStyle='rgba(255,233,168,.35)';C.fillRect(x-r*.5,y-90,r,94);light(q.x,q.y,130)}
  if(G.kind==='planet'&&G.gate){const g=M.gate;if(vis(g.px,g.py)){for(let i=-2;i<=2;i++){C.fillStyle=(i+(T*6|0))%2?'#c65b9c':'#ff9de0';C.globalAlpha=.75;C.fillRect(g.px+i*TS-X0-1-8+8,g.py-22-Y0+Math.sin(T*5+i)*2,3,26);C.globalAlpha=1}C.fillStyle='rgba(198,91,156,.35)';C.fillRect(g.px-40-X0,g.py-20-Y0,80,22);light(g.px,g.py,60)}}
  /* everything standing up, sorted by depth */
  const D=[];const add=(y,f)=>D.push([y,f]);const lit=(x,y)=>G.kind==='rift'||G.kind==='arena'||G.S.bs===2||G.rev.some(r=>hyp(x-r.x,y-r.y)<r.r);
  for(const p of M.props)if(vis(p.x,p.y,50)){const s=propS(G.pl,p.v);add(p.v===2?p.y-8:p.y,()=>{const sw=P.plate||p.v===2?0:0;spr(lit(p.x,p.y)?s:deadOf(s),p.x-s.width/2-X0+sw,p.y-s.height+4-Y0,p.f)})}
  M.sites.forEach((q,i)=>{if(!vis(q.x,q.y,190))return;const on=S.b[i];add(q.ly+4,()=>{spr(lampS(on?1:0,(T*5|0)%2),q.lx-20-X0,q.ly-58-Y0)});if(on){light(q.lx,q.ly-30,390)}else light(q.lx,q.ly-30,q.type==='kindle'?70+S.k[i]*90:46);
    if(q.type==='beam'){const z=q.pz;light(q.x,q.y,130);add(q.oy+z.ey*TS+7,()=>spr(emitS(),q.ox-10-X0,q.oy+z.ey*TS-12-Y0));const t=q.ck===S.m[i]?q.cr:(q.ck=S.m[i],q.cr=traceBeam(z,S.m[i]));z.mir.forEach((m,j)=>add(q.oy+m.y*TS+7,()=>{spr(mirrorS(+S.m[i][j],m.sp?1:0),q.ox+m.x*TS-9-X0,q.oy+m.y*TS-12-Y0)}));z.cry.forEach((m,j)=>add(q.oy+m.y*TS+7,()=>spr(recvS(t.lit.has(j)||on?1:0),q.ox+m.x*TS-8-X0,q.oy+m.y*TS-15-Y0)))}
    if(q.type==='trace')light(q.x,q.y,130)});
  if(M.pod&&vis(M.pod.x,M.pod.y,60)){add(M.pod.y+8,()=>{spr(podS(),M.pod.x-23-X0,M.pod.y-42-Y0)});light(M.pod.x,M.pod.y,95)}
  if(M.gate)for(const o of[-3,3])add(M.gate.py,()=>spr(pillarS(),M.gate.px+o*13-9-X0,M.gate.py-30-Y0));
  const sv=Save.d.pl[G.pl],och=isHost()?sv.ch:G.och;M.chests.forEach((q,i)=>{if(vis(q.x,q.y)){const o=och>>i&1;add(q.y+5,()=>{shadow(q.x-X0,q.y+5-Y0,10);spr(chestS(o,0),q.x-10-X0,q.y-11-Y0)});if(!o)light(q.x,q.y,34)}});
  M.shards.forEach((q,i)=>{if(!(sv.sh>>i&1)&&vis(q.x,q.y)){add(q.y+3,()=>{shadow(q.x-X0,q.y+4-Y0,5);spr(shardS((T*6|0)%4),q.x-6-X0,q.y-14-Y0+Math.sin(T*3+i)*2)});light(q.x,q.y,58)}});
  if(M.crates)M.crates.forEach((q,i)=>{const c=S.cr[i];if(c>=0){add(q.y+6,()=>{shadow(q.x-X0,q.y+7-Y0,9);spr(crateS(c),q.x-10-X0,q.y-13-Y0+Math.sin(T*3+i)*1.5)});light(q.x,q.y,40)}});
  for(const e of G.E){if(!vis(e.x,e.y,70)||e.hid){if(e.hid)add(e.y,()=>{C.fillStyle='rgba(20,8,30,.6)';C.beginPath();C.ellipse(e.x-X0,e.y-Y0,26+Math.sin(T*20)*3,12,0,0,TAU);C.fill();if(Math.random()<.6)part(e.x+rand(-20,20),e.y,'#8d6468',1,50,.4)});continue}
    add(e.y+e.r*.6,()=>{const x=e.x-X0,y=e.y-Y0;if(e.lamp){shadow(x,y+8,8);const s=bossLamp();spr(e.fl>0?flashOf(s):s,x-9,y-15);return}
      const f=((e.an*(e.boss?3:5))|0)%2;let s=e.boss?bossS(e.bi,f):creS(e.pl,e.b,f);const base=s,k=e.elite?1.35:1,bw=clamp((T-(e.born??-9))/.5,0,1);let hop=e.name==='blob'&&e.st===2?-7:e.fly&&!e.boss?-6+Math.sin(e.an*4)*2:e.boss?Math.sin(e.an*2)*2:0;shadow(x,y+e.r*.75,e.r*(e.boss?1.15:1));
      if(e.fl>0||(e.st===1&&(T*14|0)%2))s=flashOf(s);const jx=e.st===1?rand(-1,1):0,W=s.width*k,H=s.height*k*bw;C.save();C.translate(Math.round(x+jx),Math.round(y+hop+s.height*k*.42));if(e.fc<0&&!e.boss||e.boss&&e.bi===3&&e.fc>0)C.scale(-1,1);const sq=e.boss?1+Math.sin(e.an*2)*.025:1;C.drawImage(s,Math.round(-W/2*sq),Math.round(-H),Math.round(W*sq),Math.round(H));C.restore();
      if(e.sh){C.strokeStyle='#c9a8ff';C.lineWidth=2;C.beginPath();C.arc(x,y,e.r+14+Math.sin(T*6)*2,0,TAU);C.stroke();C.lineWidth=1;C.fillStyle='rgba(120,80,200,.18)';C.fill()}
      if(e.sn>0)for(let i=0;i<3;i++){const a=T*5+i*2.1;C.fillStyle='#ffe27a';C.fillRect(x+Math.cos(a)*e.r|0,y-s.height*k*.55+Math.sin(a)*3|0,2,2)}
      if(e.bu>0&&Math.random()<.3)part(e.x+rand(-5,5),e.y,EL.ember,1,30,.4);if(e.sl>0&&!e.boss){C.fillStyle='rgba(159,232,255,.7)';C.fillRect(x-4|0,y+e.r*.6|0,8,1)}
      if(!e.boss&&e.hp<e.mhp){const w=e.elite?22:14;C.fillStyle='#140d20';C.fillRect(x-w/2-1|0,y-s.height*k*.62-3|0,w+2,4);C.fillStyle=e.elite?'#ffb347':'#ff6f7f';C.fillRect(x-w/2|0,y-s.height*k*.62-2|0,Math.ceil(w*clamp(e.hp/e.mhp,0,1)),2)}});
    if(e.lamp)light(e.x,e.y,46);else light(e.x,e.y,e.boss?115:e.elite?46:22)}
  for(const p of mates()){add(p.y,()=>{heroDraw(p,p.sk,p.hp<=0);txt(p.n,p.x-X0,p.y-32-Y0,SUITS[p.sk][2])});light(p.x,p.y-6,90)}
  add(me.y,()=>{heroDraw(me,Save.d.suit,me.down&&G.kind!=='x',true);if(me.down&&me.rv>0){C.fillStyle='#7af0d0';C.fillRect(me.x-10-X0,me.y+8-Y0,20*me.rv,2)}});if(!me.down)light(me.x,me.y-6,st().light+Math.sin(T*7)*1.5);
  D.sort((a,b)=>a[0]-b[0]);for(const d of D)d[1]();
  if(perk('wisp')&&!me.down){const x=me.x+Math.cos(me.wa)*18-X0,y=me.y-8+Math.sin(me.wa)*12-Y0,s=orbS(0);spr(s,x-3,y-3)}
  for(const o of G.O){const s=orbS(o.k);spr(s,o.x-s.width/2-X0,o.y-s.height/2-Y0+Math.sin(T*5+o.x)*1)}
  for(const f of G.fx){const s=Math.max(1,f.s*(f.l/f.m)+.5|0);C.fillStyle=f.c;C.globalAlpha=Math.min(1,f.l/f.m*1.6);C.fillRect(f.x-X0-s/2|0,f.y-Y0-s/2|0,s,s)}C.globalAlpha=1;
  /* darkness, with every light punched out of it */
  const g=DK.g,am=P.amb,dark=G.kind==='tut'?.66:G.kind!=='planet'?.5:G.S.bs===2?.12:b&&b.bi===3&&!b.sh?.93:.84;g.globalCompositeOperation='source-over';g.clearRect(0,0,DK.width,DK.height);g.fillStyle=`rgba(${am},${dark})`;g.fillRect(0,0,DK.width,DK.height);g.globalCompositeOperation='destination-out';
  for(const[x,y,r]of LT){const s=lightS(r>200?190:r>70?64:32),R=r/2,px=(x-X0)/2,py=(y-Y0)/2;if(px+R<0||py+R<0||px-R>DK.width||py-R>DK.height)continue;g.globalAlpha=r>200?1:.94;g.drawImage(s,px-R,py-R,R*2,R*2)}
  for(const z of G.B)if(vis(z.x,z.y,20)){g.globalAlpha=.7;g.drawImage(lightS(32),(z.x-X0)/2-11,(z.y-Y0)/2-11,22,22)}g.globalAlpha=1;C.imageSmoothingEnabled=true;C.drawImage(DK,0,0,DK.width*2,DK.height*2);C.imageSmoothingEnabled=false;
  /* additive glow */
  C.globalCompositeOperation='lighter';const gl=(x,y,c,r,a=1)=>{C.globalAlpha=a;C.drawImage(glow(c,r),Math.round(x-r-X0),Math.round(y-r-Y0));C.globalAlpha=1};
  M.sites.forEach((q,i)=>{if(!vis(q.x,q.y,220))return;if(S.b[i])gl(q.lx,q.ly-40,'#ffb347',64,.75+.1*Math.sin(T*6));
    if(q.type==='beam'){const t=q.cr||traceBeam(q.pz,S.m[i]);for(const[c,w]of[['rgba(255,190,90,.28)',7],['rgba(255,226,150,.6)',3],['#fffbe8',1]]){C.strokeStyle=c;C.lineWidth=w;C.beginPath();for(const[a,d,e,f]of t.seg){C.moveTo(q.ox+a*TS-X0,q.oy+d*TS-6-Y0);C.lineTo(q.ox+e*TS-X0,q.oy+f*TS-6-Y0)}C.stroke()}C.lineWidth=1;for(const j of t.lit){const m=q.pz.cry[j];gl(q.ox+m.x*TS,q.oy+m.y*TS-6,'#ffd76b',26)}}});
  gl(me.x,me.y-13,SUITS[Save.d.suit][2],22,me.down?.05:.26);for(const p of mates())gl(p.x,p.y-13,SUITS[p.sk][2],22,.26);
  M.shards.forEach((q,i)=>{if(!(sv.sh>>i&1)&&vis(q.x,q.y))gl(q.x,q.y-6,'#ffd76b',26,.8)});for(const e of G.E)if(!e.hid&&vis(e.x,e.y)&&(e.elite||e.lamp))gl(e.x,e.y,e.lamp?'#ff5f9a':'#ff9d5c',24,.6);
  C.globalCompositeOperation='source-over';
  for(const z of G.B){if(!vis(z.x,z.y,20))continue;const x=z.x-X0,y=z.y-Y0;
    if(!z.own){const r=z.r+1;C.fillStyle='#4a0f2e';C.beginPath();C.arc(x,y,r+1,0,TAU);C.fill();C.fillStyle=z.k===2?'#c96bff':'#ff4f7a';C.beginPath();C.arc(x,y,r,0,TAU);C.fill();C.fillStyle='#fff';C.beginPath();C.arc(x,y,r*.5,0,TAU);C.fill()}
    else{const W=WPN[z.w],v=hyp(z.vx,z.vy),cx=z.vx/v,cy=z.vy/v,L=W.boom||W.bounce?0:W.pierce?12:6;if(L){C.strokeStyle=W.col;C.lineWidth=z.w===6?5:3;C.beginPath();C.moveTo(x-cx*L,y-cy*L);C.lineTo(x+cx*2,y+cy*2);C.stroke();C.strokeStyle='#fff';C.lineWidth=z.w===6?2:1;C.beginPath();C.moveTo(x-cx*L*.5,y-cy*L*.5);C.lineTo(x+cx*2,y+cy*2);C.stroke();C.lineWidth=1}
      else{C.fillStyle=W.col;C.beginPath();C.arc(x,y,z.r,0,TAU);C.fill();if(W.bounce){C.fillStyle='#1f4a7a';C.beginPath();C.arc(x,y,z.r-1.5,0,TAU);C.fill();C.fillStyle='#fff';C.fillRect(x-2|0,y-3|0,2,2)}else{C.fillStyle='#fff';C.fillRect(x-1|0,y-1|0,2,2)}}}}
  C.globalCompositeOperation='lighter';for(const z of G.B)if(vis(z.x,z.y,20))gl(z.x,z.y,z.own?WPN[z.w].col:'#ff4f7a',12,.75);
  for(const b of G.beams){C.strokeStyle=b.c;C.lineWidth=2;C.beginPath();C.moveTo(b.x-X0,b.y-Y0);for(let i=1;i<5;i++)C.lineTo(lerp(b.x,b.x2,i/5)+rand(-5,5)-X0,lerp(b.y,b.y2,i/5)+rand(-5,5)-Y0);C.lineTo(b.x2-X0,b.y2-Y0);C.stroke();C.lineWidth=1}
  for(const l of G.L)if(l.x!==undefined)for(let i=0;i<l.n;i++){const a=l.a+i/l.n*TAU,on=l.t>l.dl;for(const[c,w]of on?[['rgba(255,60,90,.4)',11],['rgba(255,140,150,.8)',5],['#fff',2]]:[['rgba(255,80,110,.5)',1]]){C.strokeStyle=c;C.lineWidth=w;C.beginPath();C.moveTo(l.x-X0,l.y-Y0);C.lineTo(l.x+Math.cos(a)*240-X0,l.y+Math.sin(a)*240-Y0);C.stroke()}C.lineWidth=1}
  for(const r of G.rings){const p=r.t/r.l;C.strokeStyle=r.c;C.globalAlpha=1-p;C.lineWidth=1+3*(1-p);C.beginPath();C.arc(r.x-X0,r.y-Y0,r.R*(1-(1-p)**2.2),0,TAU);C.stroke()}C.globalAlpha=1;C.lineWidth=1;C.globalCompositeOperation='source-over';
  for(const t of G.txt)txt(t.t,t.x-X0,t.y-Y0,t.c);
  if(I.dev==='key'&&I.mouse&&!UI.open()){const x=I.mpx*DPR/SC|0,y=I.mpy*DPR/SC|0;C.fillStyle='#fff';C.fillRect(x-5,y,3,1);C.fillRect(x+3,y,3,1);C.fillRect(x,y-5,1,3);C.fillRect(x,y+3,1,3)}
  if(G.use&&!UI.open()){const u=G.use;C.fillStyle='#ffe27a';const y=u.y-Y0-4+Math.sin(T*6)*1.5|0,x=u.x-X0|0;C.fillRect(x-3,y,7,1);C.fillRect(x-2,y+1,5,1);C.fillRect(x-1,y+2,3,1);C.fillRect(x,y+3,1,1)}
  /* markers at the edge of the screen */
  const mk2=(x,y,c,s)=>{const X=x-X0,Y=y-Y0,ax=VW/2,ay=VH/2;if(X>12&&Y>12&&X<VW-12&&Y<VH-12)return;const a=Math.atan2(Y-ay,X-ax),px=ax+Math.cos(a)*(VW/2-26),py=ay+Math.sin(a)*(VH/2-22);C.fillStyle='#140d20';C.beginPath();C.arc(px,py,8,0,TAU);C.fill();C.strokeStyle=c;C.stroke();C.fillStyle=c;C.beginPath();C.moveTo(px+Math.cos(a)*12,py+Math.sin(a)*12);C.lineTo(px+Math.cos(a+.5)*8,py+Math.sin(a+.5)*8);C.lineTo(px+Math.cos(a-.5)*8,py+Math.sin(a-.5)*8);C.fill();txt(s,px,py-3,c)};
  if(G.kind==='planet'){if(G.portal)mk2(G.portal.x,G.portal.y,'#ffe27a','!');else if(S.bs===0){M.sites.forEach((q,i)=>{if(!S.b[i])mk2(q.lx,q.ly,'#ffb347',String(i+1))});if(!G.gate)mk2(M.gate.px,M.gate.py,'#ff9de0','!')}}
  if(G.kind==='tut'&&Tut.mark)mk2(Tut.mark.x,Tut.mark.y,'#7af0d0','!');
  for(const p of mates())mk2(p.x,p.y,SUITS[p.sk][2],p.n[0]||'?');
  if(G.flash>0){C.fillStyle=`rgba(255,240,205,${Math.min(.75,G.flash)})`;C.fillRect(0,0,VW,VH)}
  const v=C.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.45,VW/2,VH/2,Math.max(VW,VH)*.68);v.addColorStop(0,'rgba(8,4,16,0)');v.addColorStop(1,me.hp<me.mhp*.3&&!me.down?`rgba(120,10,40,${.45+.15*Math.sin(T*6)})`:'rgba(8,4,16,.42)');C.fillStyle=v;C.fillRect(0,0,VW,VH);
  /* fog of the minimap */
  const F=M.fog.g;F.fillStyle='#fff';F.beginPath();F.arc(me.x/TS,me.y/TS,9,0,TAU);F.fill();for(const p of mates()){F.beginPath();F.arc(p.x/TS,p.y/TS,9,0,TAU);F.fill()}M.sites.forEach((q,i)=>{if(S.b[i]){F.beginPath();F.arc(q.lx/TS,q.ly/TS,22,0,TAU);F.fill()}})}
function drawMini(c,full){const M=G.M,g=c.getContext('2d'),k=full?Math.max(2,Math.floor(Math.min(innerWidth*.8,innerHeight*.66)/M.h)):1;if(full){c.width=M.w*k;c.height=M.h*k}else if(c.width!==60){c.width=60;c.height=60}g.imageSmoothingEnabled=false;g.clearRect(0,0,c.width,c.height);const ox=full?0:clamp(me.x/TS-30,0,Math.max(0,M.w-60))|0,oy=full?0:clamp(me.y/TS-30,0,Math.max(0,M.h-60))|0,t=M.tmp||(M.tmp=cv(M.w,M.h));t.g.globalCompositeOperation='source-over';t.g.clearRect(0,0,M.w,M.h);t.g.drawImage(M.fog,0,0);t.g.globalCompositeOperation='source-in';t.g.drawImage(M.mm,0,0);g.drawImage(t,-ox*k,-oy*k,M.w*k,M.h*k);
  const d=(x,y,col,s)=>{x=Math.round((x/TS-ox)*k);y=Math.round((y/TS-oy)*k);if(!full){x=clamp(x,1,58);y=clamp(y,1,58)}s=full?s*k*.8:s;g.fillStyle='#140d20';g.fillRect(x-s/2-1|0,y-s/2-1|0,s+2|0,s+2|0);g.fillStyle=col;g.fillRect(x-s/2|0,y-s/2|0,s|0||1,s|0||1)};
  M.sites.forEach((q,i)=>d(q.lx,q.ly,G.S.b[i]?'#ffe27a':'#8a7fb8',3));if(M.gate)d(M.boss.x,M.boss.y,G.S.bs===2?'#ffe27a':'#ff5f9a',3);if(M.pod)d(M.pod.x,M.pod.y,'#ff8a5a',2);const sv=Save.d.pl[G.pl];M.shards.forEach((q,i)=>{if(!(sv.sh>>i&1)&&M.fog.g.getImageData(q.x/TS|0,q.y/TS|0,1,1).data[3])d(q.x,q.y,'#fff27a',2)});for(const p of mates())d(p.x,p.y,SUITS[p.sk][2],2);d(me.x,me.y,'#fff',2)}

/* ---------- space scenes ---------- */
let SKY=null;function sky(){if(SKY&&SKY.width===VW&&SKY.height===VH)return SKY;SKY=cv(VW,VH);const im=SKY.g.createImageData(VW,VH),D=im.data,r=RNG(5),A=[[18,11,32],[31,17,50],[52,26,68],[82,38,78],[122,58,84]];for(let y=0;y<VH;y++)for(let x=0;x<VW;x++){const n=noise(x*.42,y*.7+30)*.75+noise(x*1.3+90,y*1.3)*.25,b=1-Math.abs((y-VH*.55+(x-VW/2)*.35)/VH)*1.5,v=clamp((n*1.3-.5)*.9+b*.42,0,.99)+BAYER[((y&3)<<2)|(x&3)]*.13,k=A[clamp(v*4.6|0,0,4)],i=(y*VW+x)*4;D[i]=k[0];D[i+1]=k[1];D[i+2]=k[2];D[i+3]=255}SKY.g.putImageData(im,0,0);
  SKY.st=Array.from({length:Math.round(VW*VH/620)},()=>[r()*VW,r()*VH,r(),r.pick(['#fff','#ffe9c8','#cfe0ff','#ffb3a0'])]);return SKY}
function stars(t,dx=0){const s=sky();C.drawImage(s,0,0);for(const[x,y,q,c]of s.st){const a=.35+.65*Math.abs(Math.sin(t*(.4+q)+q*40));C.globalAlpha=a*(.3+q*.7);C.fillStyle=c;const X=(((x-dx*(.3+q))%VW)+VW)%VW|0;C.fillRect(X,y|0,1,1);if(q>.93){C.globalAlpha=a*.5;C.fillRect(X-1,y|0,3,1);C.fillRect(X,(y|0)-1,1,3)}}C.globalAlpha=1}
let HILL=null;
function drawTitle(t){CV.style.transform='';stars(t,t*2);const pt=VH>VW,R=pt?62:Math.min(84,VH*.38)|0,px=pt?VW*.5:VW*.74,py=pt?VH*.42:VH*.40;
  C.globalCompositeOperation='lighter';C.drawImage(glow('#ffb347',128),px-R*1.7,py-R*1.7,R*3.4,R*3.4);C.globalCompositeOperation='source-over';const i=(t/9|0)%6,lit=(t%9)>2.4,f=(t*5|0)%16,r=Math.min(1,Math.max(0,((t%9)-2.4)/1.4));C.drawImage(globe(i,f,R,false),px-R|0,py-R|0);if(lit){C.save();C.beginPath();C.arc(px-R*.4,py+R*.5,R*2.4*r,0,TAU);C.clip();C.drawImage(globe(i,f,R,true),px-R|0,py-R|0);C.restore()}
  /* foreground hill with a lamp and our hero on it */
  if(!HILL||HILL.width!==VW){const h=64;HILL=cv(VW,h);const im=HILL.g.createImageData(VW,h),D=im.data,F=ramp('#5a4a7a');for(let x=0;x<VW;x++){const top=10+Math.pow(Math.abs((x-VW*(pt?.5:.74))/VW),1.5)*66+noise(x*2,9)*7;for(let y=top|0;y<h;y++){const n=noise(x*1.6,y*2.2)+BAYER[((y&3)<<2)|(x&3)]*.2,d=y-top,k=d<2?F[4]:d<5?F[3]:n>.62?F[2]:n>.4?F[1]:F[0],i=(y*VW+x)*4;D[i]=k[0];D[i+1]=k[1];D[i+2]=k[2];D[i+3]=255}}HILL.g.putImageData(im,0,0)}
  const hy=pt?py+R+16|0:VH-62,cx=px|0;C.drawImage(HILL,0,hy);if(pt){C.fillStyle=css(ramp('#5a4a7a')[0]);C.fillRect(0,hy+64,VW,VH)}
  const L=lampS(lit?1:0,(t*5|0)%2);C.drawImage(L,cx+16,hy-46);if(lit){C.globalCompositeOperation='lighter';C.drawImage(glow('#ffb347',64),cx+36-64,hy-28-64);C.globalCompositeOperation='source-over'}
  const h=hero(Save.d.suit,2,0,0);C.drawImage(h,0,0,20,25,cx-34,hy-34,40,50);C.globalCompositeOperation='lighter';C.globalAlpha=.3;C.drawImage(glow(SUITS[Save.d.suit][2],48),cx-14-48,hy-16-48);C.globalAlpha=1;C.globalCompositeOperation='source-over';
  for(let k=0;k<8;k++){const q=(t*.22+k*.125)%1;C.globalAlpha=(1-q)*.9;C.fillStyle=k%2?'#ffd76b':'#ff9d5c';C.fillRect(cx+36+Math.sin(t+k*2)*14*q|0,hy-26-q*60|0,lit?1:0,lit?1:0)}C.globalAlpha=1}
const SM={sel:0,pos:[],ship:{x:0,y:0}};
function drawStarmap(t){CV.style.transform='';stars(t,0);const pt=VH>VW,aw=pt?VW:VW*.58,ah=pt?VH*.44:VH-14,ox=6,oy=pt?30:22;SM.pos=[];for(let i=0;i<7;i++){const u=i/6;SM.pos.push(i<6?{x:ox+aw*(.1+u*.84),y:oy+(ah-oy)*(.5+(i%2?-.25:.25)*(1-u*.2)+Math.sin(i*1.7)*.05)}:{x:ox+aw*(pt?.88:.95),y:oy+(ah-oy)*.86})}
  const d=Save.d;for(let i=0;i<5;i++){const a=SM.pos[i],b=SM.pos[i+1],on=d.pl[i].done>=0,n=Math.floor(hyp(b.x-a.x,b.y-a.y)/6);for(let k=2;k<n-1;k++){C.fillStyle=on?((k+(t*4|0))%4?'#ffb347':'#fff3d0'):'#5b4a70';C.fillRect(lerp(a.x,b.x,k/n)|0,lerp(a.y,b.y,k/n)|0,on?2:1,on?2:1)}}
  SM.pos.forEach((p,i)=>{const s=SM.sel===i;if(i===6){const on=d.pl[0].done>=0;for(let k=0;k<26;k++){const a=k*.5+t*(on?1.6:.2),r=k*.62;C.fillStyle=on?['#c9a8ff','#ff9de0','#7af0d0'][k%3]:'#5b4a70';C.fillRect(p.x+Math.cos(a)*r|0,p.y+Math.sin(a)*r*.7|0,2,2)}}
    else{const open=i===0||d.pl[i-1].done>=0,lit=d.pl[i].done>=0,r=s?21:14;if(lit){C.globalCompositeOperation='lighter';C.drawImage(glow('#ffb347',40),p.x-40|0,p.y-40|0);C.globalCompositeOperation='source-over'}C.drawImage(globe(i,s?(t*4|0)%16:0,r,lit),p.x-r|0,p.y-r|0);
      if(!open){C.fillStyle='rgba(18,11,32,.72)';C.beginPath();C.arc(p.x,p.y,r+1,0,TAU);C.fill();txt('?',p.x,p.y-3,'#8a7fb8')}
      else if(!lit){const n=PL[i].puz.length;for(let k=0;k<n;k++){C.fillStyle=d.pl[i].lit.includes(k)?'#ffd76b':'#6b5a88';C.fillRect(p.x-n*3+k*6+1|0,p.y+r+5|0,3,3)}}else for(let k=0;k<=d.pl[i].done;k++){C.fillStyle='#ffd76b';C.fillRect(p.x-(d.pl[i].done+1)*3+k*6+1|0,p.y+r+5|0,3,3)}}
    if(s){const r=(i===6?20:27)+Math.sin(t*4)*1.5;C.strokeStyle='#ffe27a';for(let k=0;k<4;k++){C.beginPath();C.arc(p.x,p.y,r,k*Math.PI/2+.4+t*.6,k*Math.PI/2+1.2+t*.6);C.stroke()}}});
  const q=SM.pos[SM.sel],sh=SM.ship,gx=q.x-24,gy=q.y-30;if(!sh.x){sh.x=gx;sh.y=gy}sh.x+=(gx-sh.x)*.08;sh.y+=(gy-sh.y)*.08;const s=podS();C.drawImage(s,sh.x-8|0,sh.y-8+Math.sin(t*2)*2|0,20,23);C.fillStyle=(t*12|0)%2?'#ffd76b':'#ff7a5c';C.fillRect(sh.x|0,sh.y+15+Math.sin(t*2)*2|0,4,4+(t*20|0)%3)}
