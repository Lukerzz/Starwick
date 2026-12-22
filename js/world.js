'use strict';
const TS=16;
/* liq: 'slow' water, 'hurt' lava/acid/void. spec: slippery ice, pushing currents and belts */
const PL=[
 {name:'Verdel',sub:'The overgrown moon',floor:'#5a9a58',wall:'#3b5f66',face:'#5b4a5e',liq:'#3f86b8',lt:'slow',spec:null,eye:'#ffe27a',amb:[14,20,38],weak:'light',cre:[['#c25b8f','#7fd07a'],['#6b7fc0','#f08bb4'],['#8f6bc0','#ffd76b'],['#7a6a5c','#d9507f']],foes:[0,1,2,3],puz:['beam','trace','kindle'],
  boss:{name:'The Bramble Queen',hp:2100,el:'light',r:30},say:['Air is fine. The flowers are not.','Every lamp here went out the same night.'],desc:'Moss, mushrooms and things with too many petals.'},
 {name:'Cinder',sub:'The furnace world',floor:'#96594a',wall:'#54384a',face:'#3a2333',liq:'#ff7a2a',lt:'hurt',spec:null,eye:'#ffe27a',amb:[30,12,24],weak:'thorn',cre:[['#e0703a','#ffd76b'],['#8a4048','#ffb347'],['#ff8a3a','#ffe27a'],['#a8505c','#ffb347']],foes:[0,9,7,1],puz:['trace','beam','kindle'],
  boss:{name:'Magmaw',hp:2000,el:'thorn',r:30},say:['Do not step in the orange.','Something is chewing under the crust.'],desc:'Lava rivers and fire creatures. Roots can crack hot rock.'},
 {name:'Rimefall',sub:'The silent glacier',floor:'#a9c8dc',wall:'#5f7fb8',face:'#435a94',liq:'#2f64a0',lt:'slow',spec:'slip',eye:'#ff9d5c',amb:[12,20,46],weak:'ember',cre:[['#7fa3d2','#e9fbff'],['#5f7fb8','#d8f4ff'],['#b9d6ee','#7fb0e0'],['#6f93c4','#e9fbff']],foes:[7,8,2,3],puz:['beam','kindle','trace'],
  boss:{name:'Old Rime',hp:2500,el:'ember',r:32},say:['Pale ice is slick. Plan your stops.','The glacier is humming.'],desc:'Slick ice and heavy golems. Fire works wonders.'},
 {name:'Nautil',sub:'The drowned reef',floor:'#4fa09a',wall:'#a14f6e',face:'#5d3358',liq:'#1f4a7a',lt:'slow',spec:'push',eye:'#fff3b0',amb:[8,22,40],weak:'frost',cre:[['#d9607a','#ffd0a0'],['#4fb0a0','#ff9db0'],['#5a8fe0','#8ff5e0'],['#e08a5a','#ffd0a0']],foes:[5,4,9,2],puz:['beam','trace','kindle','beam'],
  boss:{name:'The Gulper',hp:2700,el:'frost',r:32},say:['Your helmet is airtight. Probably.','If you see a friendly light, it is not friendly.'],desc:'Currents push you around. Freeze whatever swims at you.'},
 {name:'Cogspire',sub:'The endless factory',floor:'#8a8298',wall:'#564c70',face:'#3a3050',liq:'#a6e03a',lt:'hurt',spec:'push',plate:1,eye:'#ff5f5f',amb:[20,14,32],weak:'tide',cre:[['#a07c55','#e0b23a'],['#8d6a4a','#b8f04a'],['#6d6684','#e0b23a'],['#a07c55','#6d6684']],foes:[6,3,8,1],puz:['trace','beam','kindle','beam'],
  boss:{name:'The Foreman',hp:2900,el:'tide',r:32},say:['The machines never got the order to stop.','Mind the belts and the green stuff.'],desc:'Conveyor belts, acid and drones. Machines hate water.'},
 {name:'Umbra',sub:'Where the lights went',floor:'#6d5a94',wall:'#362a56',face:'#231a3a',liq:'#c94f9a',lt:'hurt',spec:null,eye:'#ff5f9a',amb:[14,6,26],weak:'light',cre:[['#4a3d6e','#ff6fb0'],['#5a4690','#c9a8ff'],['#6a4fc0','#ff6fb0'],['#3f3260','#c9a8ff']],foes:[9,5,7,8,6],puz:['beam','trace','kindle','trace'],
  boss:{name:'The Hush',hp:4800,el:'light',r:34},say:['This is where every stolen light ends up.','Whatever is in there, it hates your face.'],desc:'The dark at the end of the map. Be ready.'}];

/* light beam puzzle: dirs 0 right 1 down 2 left 3 up; mirror 0 is "/", 1 is "\" */
const DX=[1,0,-1,0],DY=[0,1,0,-1],REFL=[[3,2,1,0],[1,0,3,2]];
function traceBeam(p,st){const seg=[],lit=new Set(),seen=new Set(),q=[[0,p.ey,0]];
  while(q.length){let[x,y,d]=q.pop();const sx=x,sy=y;for(let n=0;n<40;n++){x+=DX[d];y+=DY[d];const k=x+','+y;if(x<0||y<0||x>=p.w||y>=p.h){seg.push([sx,sy,x-DX[d]*.5,y-DY[d]*.5]);break}
      const m=p.mi[k];if(m!==undefined){seg.push([sx,sy,x,y]);const v=k+d;if(!seen.has(v)){seen.add(v);const M=p.mir[m];q.push([x,y,REFL[+st[m]][d]]);if(M.sp)q.push([x,y,d])}break}
      const c=p.ci[k];if(c!==undefined){lit.add(c);seg.push([sx,sy,x,y]);break}
      if(x===0&&y===p.ey){seg.push([sx,sy,x,y]);break}}}
  return{seg,lit}}
function genBeam(r,n,sp){const w=13,h=9;for(let tries=0;tries<4000;tries++){const obj={},path=new Set(),p={w,h,ey:r.i(2,6),mir:[],cry:[],mi:{},ci:{}};obj['0,'+p.ey]=1;const near=(x,y)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(obj[(x+i)+','+(y+j)])return true;return false};
    const sol=[];let left=n,splits=sp,ok=true;const br=[[0,p.ey,0]];
    while(br.length&&ok){const[x,y,d]=br.shift();let done=false;for(let t=0;t<10&&!done;t++){const L=r.i(2,d%2?5:6),tx=x+DX[d]*L,ty=y+DY[d]*L;if(tx<1||ty<0||tx>=w||ty>=h||near(tx,ty)||path.has(tx+','+ty))continue;let free=true;for(let i=1;i<L;i++)if(obj[(x+DX[d]*i)+','+(y+DY[d]*i)])free=false;if(!free)continue;
        for(let i=1;i<L;i++)path.add((x+DX[d]*i)+','+(y+DY[d]*i));obj[tx+','+ty]=1;done=true;
        if(left>0){left--;const s=r()<.5?0:1,split=splits>0&&left>=1&&p.mir.length>0;if(split)splits--;p.mi[tx+','+ty]=p.mir.length;p.mir.push({x:tx,y:ty,sp:split});sol.push(s);br.push([tx,ty,REFL[s][d]]);if(split)br.push([tx,ty,d])}
        else{p.ci[tx+','+ty]=p.cry.length;p.cry.push({x:tx,y:ty})}}
      if(!done)ok=false}
    if(!ok||left>0||splits>0||traceBeam(p,sol).lit.size!==p.cry.length)continue;
    for(let t=0,a=0;t<60&&a<2;t++){const x=r.i(1,w-1),y=r.i(0,h-1);if(near(x,y)||path.has(x+','+y))continue;obj[x+','+y]=1;p.mi[x+','+y]=p.mir.length;p.mir.push({x,y});sol.push(0);a++}
    for(let t=0;t<30;t++){const st=sol.map(s=>r()<.6?1-s:s).join('');if(!traceBeam(p,st).lit.size){p.init=st;p.sol=sol.join('');return p}}}
  return null}
/* one-stroke constellation: walk every star once */
function genTrace(r,w,h,len){for(let t=0;t<3000;t++){let x=r.i(0,w-1),y=r.i(0,h-1);const c=[[x,y]],s=new Set([x+','+y]);while(c.length<len){const o=[0,1,2,3].map(d=>[x+DX[d],y+DY[d]]).filter(([a,b])=>a>=0&&b>=0&&a<w&&b<h&&!s.has(a+','+b));if(!o.length)break;[x,y]=r.pick(o);s.add(x+','+y);c.push([x,y])}
    if(c.length===len)return{w,h,cells:c,cs:30}}return null}

function genMap(pl,seed,kind,threat=0){if(kind==='tut')return genTut(pl);const P=PL[pl],r=RNG(seed*7919+pl*131+17),arena=kind!=='planet',W=arena?48:84,H=arena?36:84,t=new Uint8Array(W*H),dir=new Uint8Array(W*H),near=new Uint8Array(W*H);
  const M={w:W,h:H,t,dir,pl,kind,sites:[],props:[],chests:[],shards:[],camps:[],lights:[]};const id=(x,y)=>y*W+x,inb=(x,y)=>x>1&&y>2&&x<W-2&&y<H-2;
  const disc=(cx,cy,R,mark,rough=1.6)=>{for(let y=Math.floor(cy-R-2);y<=cy+R+2;y++)for(let x=Math.floor(cx-R-2);x<=cx+R+2;x++)if(inb(x,y)){const d=hyp(x-cx,y-cy)+(noise(x*9+seed*3,y*9)-.5)*rough*2;if(d<R){t[id(x,y)]=1;if(mark)near[id(x,y)]=1}}};
  const path=(a,b,R)=>{const L=hyp(b.x-a.x,b.y-a.y),nx=-(b.y-a.y)/L,ny=(b.x-a.x)/L,A=r.r(3,6)*(r()<.5?-1:1),out=[];for(let i=0;i<=L;i++){const s=i/L,o=Math.sin(s*Math.PI*r.pick([1]))*A+Math.sin(s*TAU)*1.5,x=lerp(a.x,b.x,s)+nx*o,y=lerp(a.y,b.y,s)+ny*o;disc(x,y,R,0,1);for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)if(inb(x+k|0,y+j|0))near[id(x+k|0,y+j|0)]=1;out.push([x,y])}return out};
  const px=v=>v*TS+8;
  if(arena){disc(24,18,15,0,1);for(let y=6;y<30;y++)for(let x=6;x<42;x++)if(((x-24)/18)**2+((y-18)/12.5)**2<1)t[id(x,y)]=1;
    for(const[x,y]of[[14,12],[20,9],[16,18],[21,14]])for(const[a,b]of[[x,y],[48-x-1,y],[x,36-y-1],[48-x-1,36-y-1]]){t[id(a,b)]=0;t[id(a+1,b)]=0;if(kind==='arena')t[id(a,b+1)]=0}
    M.start={x:px(24),y:px(18)};M.spawns=[[10,18],[37,18],[24,8],[24,27]].map(([x,y])=>({x:px(x),y:px(y)}));M.crates=[[24,17],[15,15],[33,20],[33,15],[15,20]].map(([x,y])=>({x:px(x),y:px(y)}));M.boss={x:px(24),y:px(13),r:170}}
  else{const j=()=>r.i(-2,2),L={x:42+j(),y:74},B={x:42,y:16,r:11},S=[{x:15+j()+1,y:54+j()},{x:68+j(),y:54+j()},{x:42+j(),y:49+j()},{x:r()<.5?15:69,y:25+j()}].slice(0,P.puz.length);
    const order=[0,1,2,3];S.forEach((s,i)=>s.type=P.puz[order[i]]);if(S[2].type!=='kindle'){const k=S.findIndex(s=>s.type==='kindle');if(k>=0){[S[2].type,S[k].type]=[S[k].type,S[2].type]}}
    const camps=[];const run=(a,b,n)=>{const p=path(a,b,2.6);for(let i=1;i<=n;i++){const q=p[Math.floor(p.length*i/(n+1))],R=r.r(4,5.6);disc(q[0],q[1],R,0,2);camps.push({x:q[0],y:q[1],R})}};
    run(L,S[2],1);run(L,S[0],2);run(L,S[1],2);run(S[2],S[0],1);run(S[2],S[1],1);if(S[3])run(S[3].x<42?S[0]:S[1],S[3],1);
    const pock=[];for(let k=0;k<60&&pock.length<9;k++){const q={x:r.i(8,W-9),y:r.i(8,H-9)};if(hyp(q.x-B.x,q.y-B.y)<19||[L,...S,...pock].some(o=>hyp(q.x-o.x,q.y-o.y)<12)||Math.abs(q.x-42)<15&&q.y<38)continue;let best=null,bd=99;for(const o of[L,...S,...camps]){const d=hyp(q.x-o.x,q.y-o.y);if(d<bd){bd=d;best=o}}
      if(bd>26)continue;const mx=(q.x+best.x)/2,my=(q.y+best.y)/2;if(hyp(mx-B.x,my-B.y)<17)continue;pock.push(q);path(best,q,1.8);disc(q.x,q.y,r.r(3.2,4.4),0,1.6)}
    for(const s of S){disc(s.x,s.y,9,1,1);for(let y=-7;y<=6;y++)for(let x=-8;x<=8;x++)if(inb(s.x+x,s.y+y)){t[id(s.x+x,s.y+y)]=1;near[id(s.x+x,s.y+y)]=1}}
    disc(L.x,L.y,5.5,1,1);const gy=B.y+B.r+3;path({x:S[2].x,y:S[2].y-6},{x:42,y:gy+4},2.6);for(let y=gy-1;y<=gy+4;y++)for(let x=34;x<51;x++)if(y<gy+3||Math.abs(x-42)<6)t[id(x,y)]=Math.abs(x-42)<=1?1:(y<gy+3?0:t[id(x,y)]);
    disc(B.x,B.y,B.r,1,1);for(let y=B.y;y<=gy+2;y++)for(let x=41;x<=43;x++){t[id(x,y)]=1;near[id(x,y)]=1}
    M.gate={x:42,y:gy,px:px(42),py:gy*TS+16};M.boss={x:px(B.x),y:px(B.y),r:B.r*TS};
    for(const p of pock)camps.push({x:p.x,y:p.y,R:3,small:1});
    /* liquid and special floor away from the main routes */
    for(let y=3;y<H-3;y++)for(let x=3;x<W-3;x++){const i=id(x,y);if(t[i]!==1||near[i])continue;const n=noise(x*7+seed*11,y*7+90);if(n>.6)t[i]=2;else if(P.spec&&noise(x*6+130,y*6+seed*5)>.55){t[i]=3;dir[i]=((noise((x>>2)*31,(y>>2)*47)*9)|0)&3}}
    if(P.spec==='slip')for(let y=B.y-7;y<B.y+7;y++)for(let x=B.x-9;x<B.x+9;x++)if(t[id(x,y)]===1&&noise(x*8,y*8+40)>.58)t[id(x,y)]=3;
    /* a few standing stones for cover */
    for(const c of camps)if(!c.small)for(let k=0;k<2;k++){const a=r()*TAU,x=Math.round(c.x+Math.cos(a)*3),y=Math.round(c.y+Math.sin(a)*3);if(t[id(x,y)]===1&&!near[id(x,y)]){t[id(x,y)]=0}}
    M.start={x:px(L.x),y:px(L.y)+14};M.pod={x:px(L.x),y:px(L.y)-14};
    S.forEach((s,i)=>{const o={i,type:s.type,x:px(s.x),y:px(s.y),lx:px(s.x),ly:px(s.y-7)+4};
      if(s.type==='beam'){const n=clamp(3+pl+(threat>1?1:0),3,8),sp=pl>=4?2:pl>=2?1:0;let q=null;for(let m=n;m>=3&&!q;m--)q=genBeam(r,m,Math.min(sp,m>4?2:1));o.pz=q||genBeam(r,3,0);o.ox=o.x-6*TS;o.oy=o.y-4*TS}
      if(s.type==='trace'){const w=pl>2?7:pl>0?6:5,h=5;o.pz=genTrace(r,w,h,[12,16,19,22,25,28][pl])||genTrace(r,w,h,12);o.ox=o.x-w*15;o.oy=o.y-h*15+4}
      if(s.type==='kindle')o.ly=o.y;M.sites.push(o)});
    r.shuffle(pock);const spots=[...pock.map(p=>({x:px(p.x),y:px(p.y)})),...camps.filter(c=>!c.small).map(c=>({x:px(c.x)+20,y:px(c.y)-14}))];
    const fix=s=>{for(let R=0;R<5;R++)for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const x=(s.x/TS|0)+i,y=(s.y/TS|0)+j;if(t[id(x,y)]===1)return{x:px(x),y:px(y)}}return s};
    for(let i=0;i<5&&spots.length;i++)M.shards.push(fix(spots.shift()));for(let i=0;i<5&&spots.length;i++)M.chests.push(fix(spots.shift()));
    camps.forEach((c,i)=>{const n=c.small?2+(pl>2):r.i(3,4)+(pl>>1);M.camps.push({x:px(c.x),y:px(c.y),n,R:c.R*TS*.6,kinds:[r.pick(P.foes),r.pick(P.foes)],elite:!c.small&&r()<.22+pl*.05})})}
  /* everything must be reachable, and the arena only through its gate; otherwise roll again */
  if(!arena){const fl=g=>{const s=new Uint8Array(W*H),q=[id(M.start.x/TS|0,M.start.y/TS|0)];s[q[0]]=1;while(q.length){const i=q.pop();for(const d of[1,-1,W,-W]){const j=i+d;if(t[j]&&!s[j]&&!(g&&(j/W|0)===M.gate.y&&Math.abs(j%W-42)<3)){s[j]=1;q.push(j)}}}return o=>s[id(o.x/TS|0,o.y/TS|0)]},R=fl(0);
    if([...M.sites,...M.shards,...M.chests,M.boss].some(o=>!R(o))||fl(1)(M.boss)||M.shards.length<5||M.chests.length<5)return genMap(pl,seed+1009,kind,threat)}
  /* greenery (or whatever this planet has instead) */
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=id(x,y),q=noise(x*37+seed,y*53),fl=(a,b)=>t[id(x+a,y+b)]>0;
    if(!t[i]){const e=fl(0,1)||fl(1,0)||fl(-1,0)||fl(0,-1)||fl(0,2);if(e&&!fl(0,1)&&q>.52&&(x+y*3)%2===0&&!(M.gate&&Math.abs(x-42)<4&&Math.abs(y-M.gate.y)<4))M.props.push({x:px(x)+(q*40%6)-3,y:px(y)+4,v:q>.62?0:1,f:q*100%2<1});else if(e&&fl(0,1)&&q>.6)M.props.push({x:px(x),y:px(y)-2,v:1,f:q*50%2<1})}
    else if(t[i]===1&&!near[i]&&q>(arena?.8:.64))M.props.push({x:px(x)+(q*77%8)-4,y:px(y)+6,v:2,f:q*100%2<1})}
  M.props.sort((a,b)=>a.y-b.y);return M}

/* paints the whole planet once, in colour and in its unlit form */
function paintMap(M){const P=PL[M.pl],W=M.w*TS,H=M.h*TS,live=cv(W,H),dead=cv(W,H),A=live.g.createImageData(W,H),B=dead.g.createImageData(W,H),a=A.data,b=B.data;
  const F=ramp(P.floor),T=ramp(P.wall),C=ramp(P.face),L=ramp(P.liq),X=ramp(P.spec==='slip'?'#d8f1fb':P.plate?'#c0a050':'#6fc6c0'),t=M.t,w=M.w;
  const at=(x,y)=>{x+=(noise(y*2+7,x>>1)-.5)*9;y+=(noise(x*2,y>>1)-.5)*9;x=x/TS|0;y=y/TS|0;return x<0||y<0||x>=w||y>=M.h?0:t[y*w+x]};
  const raw=(x,y)=>{x=x/TS|0;y=y/TS|0;return x<0||y<0||x>=w||y>=M.h?0:t[y*w+x]};
  const get=P.plate?raw:at;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,q=get(x,y),n=noise(x*1.3,y*1.3),m=noise(x*.35+60,y*.35),d=BAYER[((y&3)<<2)|(x&3)];let k;
    if(q===0){if(get(x,y+13)>0){const s=((x*3+((noise(x,0)*20)|0))%11)<2;k=s?C[0]:get(x,y+3)>0?C[0]:get(x,y+10)>0?C[1]:C[2]}
      else if(get(x,y+16)>0||get(x-3,y)>0||get(x+3,y)>0||get(x,y-3)>0)k=n+d*.2>.45?T[4]:T[3];
      else{const v=m*.75+n*.35+d*.12;k=v>.62?T[2]:v>.42?T[1]:T[0]}}
    else if(q===2){if(get(x,y-5)!==2)k=C[1];else if(get(x,y-7)!==2)k=L[3];else{const v=noise(x*.8+m*40,y*1.7)+d*.1;k=P.lt==='hurt'?(v>.74?L[4]:v>.56?L[3]:v>.3?L[2]:L[1]):(v>.66?L[3]:v>.4?L[2]:L[1])}}
    else{const v=m*.6+n*.45+d*.14;k=v>.72?F[3]:v>.36?F[2]:F[1];
      if(q===3){if(P.spec==='slip')k=v>.6?X[4]:((x+y*2)%23<1)?X[4]:X[3];else{const D=M.dir[(y/TS|0)*w+(x/TS|0)],u=D===0?x:D===2?-x:D===1?y:-y,s=D%2?Math.abs(x%16-8):Math.abs(y%16-8);k=P.plate?(((u-s+320)%16)<4&&s<7?X[3]:F[0]):(((u-s+320)%16)<2&&s<6?X[3]:F[1])}}
      if(P.plate&&q===1&&((x%32)===0||(y%32)===0))k=F[1];if(P.plate&&q===1&&((x%32)===1||(y%32)===1))k=F[3];if(P.plate&&q===1&&(x%32===4||x%32===28)&&(y%32===4||y%32===28))k=F[0];
      if(!P.plate&&n>.8&&d>.2)k=F[4];
      const sh=get(x,y-4)===0?0:get(x,y-8)===0?1:9;if(sh===0)k=[k[0]*.55,k[1]*.52,k[2]*.68];else if(sh===1&&d>0)k=[k[0]*.68,k[1]*.66,k[2]*.8]}
    a[i]=k[0];a[i+1]=k[1];a[i+2]=k[2];a[i+3]=255;const z=deadCol(k[0],k[1],k[2]),hot=q===2&&P.lt==='hurt'?.55:0;b[i]=lerp(z[0],k[0],hot);b[i+1]=lerp(z[1],k[1],hot);b[i+2]=lerp(z[2],k[2],hot);b[i+3]=255}
  live.g.putImageData(A,0,0);dead.g.putImageData(B,0,0);M.live=live;M.dead=dead;M.show=cv(W,H);M.show.g.drawImage(dead,0,0);
  /* minimap */
  const mm=cv(M.w,M.h);for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const q=t[y*w+x];if(q){mm.g.fillStyle=q===2?css(L[2]):q===3?css(X[3]):css(F[3]);mm.g.fillRect(x,y,1,1)}}M.mm=mm;M.fog=cv(M.w,M.h);return M}
