'use strict';
/* The practice world: four rooms in a row, one skill at a time. Nothing here can kill you or change your save. */
function genTut(pl){const W=100,H=32,t=new Uint8Array(W*H),px=v=>v*TS+8,set=(x,y)=>{if(x>1&&y>2&&x<W-2&&y<H-2)t[y*W+x]=1};
  const disc=(cx,cy,R)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(hyp(x-cx,y-cy)+(noise(x*9,y*9)-.5)*2<R)set(x,y)};
  disc(14,16,8);disc(36,16,10);disc(60,16,11);disc(84,16,10);for(let x=14;x<84;x++)for(let y=14;y<=18;y++)set(x,y);for(const c of[60,84])for(let y=-8;y<=6;y++)for(let x=-8;x<=8;x++)set(c+x,16+y);
  const M={w:W,h:H,t,dir:new Uint8Array(W*H),pl,kind:'tut',sites:[],props:[],chests:[],shards:[],camps:[],lights:[],start:{x:px(14),y:px(17)}};
  const site=(i,type,x,pz)=>{const o={i,type,x:px(x),y:px(16),lx:px(x),ly:px(9)+4,pz};if(type==='beam'){o.ox=o.x-6*TS;o.oy=o.y-4*TS}else{o.ox=o.x-pz.w*15;o.oy=o.y-pz.h*15+4}M.sites.push(o)};
  site(0,'beam',60,{w:13,h:9,ey:4,mir:[{x:4,y:4},{x:4,y:1}],cry:[{x:10,y:1}],mi:{'4,4':0,'4,1':1},ci:{'10,1':0},init:'11',sol:'00'});
  site(1,'trace',84,{w:3,h:3,cs:30,cells:[[0,2],[0,1],[0,0],[1,0],[2,0],[2,1],[2,2]]});
  const fl=(x,y)=>t[y*W+x]>0;for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const q=noise(x*37+y*91,y*53+x*17);if(!fl(x,y)&&(fl(x+1,y)||fl(x-1,y)||fl(x,y-1))&&!fl(x,y+1)&&q>.5&&(x+y)%2===0)M.props.push({x:px(x),y:px(y)+4,v:q>.62?0:1,f:q*100%2<1});else if(fl(x,y)&&q>.72&&Math.abs(x-60)>9&&Math.abs(x-84)>9)M.props.push({x:px(x),y:px(y)+6,v:2,f:q*100%2<1})}
  M.props.sort((a,b)=>a.y-b.y);return M}

const Tut={i:0,t:0,n:0,mark:null,over:0,
  by(key,touch,nin,xb){return I.dev==='touch'?touch:I.dev==='pad'?(Pad.nin?nin:xb||nin):key},
  room:x=>({x:x*TS+8,y:16*TS+8}),
  steps:[
   {h:'Move',max:2,text:()=>Tut.by('Walk to the light with W A S D.','Slide your left thumb to walk to the light.','Walk to the light with the left stick.'),
    init(){},tick(){const s=G.M.start,q=[{x:s.x+72,y:s.y-46},{x:s.x-66,y:s.y+34}][Tut.n];if(q){Tut.mark=q;if(hyp(q.x-me.x,q.y-me.y)<18){Tut.n++;Snd.play('rev');part(q.x,q.y,'#7af0d0',16,90,.5)}}return Tut.n>=2}},
   {h:'Aim and shoot',max:3,text:()=>Tut.by('Shoot the dark lanterns. Aim with the mouse and hold click, or hold I J K L or the arrow keys.','Shoot the dark lanterns. Hold your right thumb down and slide it to aim.','Shoot the dark lanterns. Push the right stick toward them.'),
    init(){const s=G.M.start;for(const[a,b]of[[78,-20],[-78,-30],[34,58]])spawn(LAMP,s.x+a,s.y+b)},tick(){Tut.n=3-G.E.filter(e=>e.lamp).length;return Tut.n>=3}},
   {h:'Dash',max:2,tip:'bd',text:()=>Tut.by('Press Space while moving. Nothing can hurt you during a dash.','Tap Dash while moving. Nothing can hurt you during a dash.','Press B, ZL or ZR while moving. Nothing can hurt you during a dash.','Press A, LT or RT while moving. Nothing can hurt you during a dash.'),
    init(){Tut.was=0},tick(){const d=me.dash>0;if(d&&!Tut.was)Tut.n++;Tut.was=d;return Tut.n>=2&&!d}},
   {h:'Fight',max:0,text:()=>Tut.go?'Beat them all. Pink bullets hurt, so keep moving.':'Follow the arrow to the next room.',
    init(){Tut.go=0},tick(){const c=Tut.room(36);if(!Tut.go){Tut.mark=c;if(hyp(c.x-me.x,c.y-me.y)<90){Tut.go=1;for(const k of[0,0,2,3]){const s=freeSpot(c.x+30,c.y,40,100);spawn(k,s.x,s.y,{hunt:1})}}return false}return!G.E.length}},
   {h:'Flare',max:0,tip:'bf',text:()=>Tut.go?'Boom. Finish off anything left.':Tut.by('You are surrounded! Press Q.','You are surrounded! Tap Flare.','You are surrounded! Press X or R.','You are surrounded! Press Y or RB.')+' It fills up as you fight.',
    init(){Tut.go=0;Tut.f=Save.d.st.flares;Tut.w=0},tick(dt){if(!Tut.go){me.fl=100;if(!G.E.length&&(Tut.w-=dt)<=0){Tut.w=1;for(let k=0;k<6;k++){const s=freeSpot(me.x,me.y,60,85);spawn(0,s.x,s.y,{hunt:1})}}if(Save.d.st.flares>Tut.f){Tut.go=1;Tut.f=Save.d.st.flares}return false}return!G.E.length}},
   {h:'Mirrors',max:0,text:()=>hyp(G.M.sites[0].x-me.x,G.M.sites[0].y-me.y)>130?'Follow the arrow. Beacons are how you bring a planet back to life.':'Stand next to a mirror and '+Tut.by('press E','tap Turn mirror','press A','press B')+' to turn it. Guide the beam into the crystal.',
    init(){},tick(){Tut.mark=G.M.sites[0];return G.S.b[0]}},
   {h:'Star trail',max:7,text:()=>hyp(G.M.sites[1].x-me.x,G.M.sites[1].y-me.y)>120?'One more beacon. Follow the arrow.':'Start on the green star and step on every star once. If you go back, it resets.',
    init(){},tick(){Tut.mark=G.M.sites[1];Tut.n=G.S.b[1]?7:G.S.tr[1].length;return G.S.b[1]}}],
  start(){this.i=0;this.over=0;this.wait=0;this.enter()},
  enter(){this.t=0;this.n=0;this.mark=null;this.steps[this.i].init()},
  tick(dt){this.t+=dt;if(this.over){if(this.over>0&&(this.over-=dt)<=0){this.over=-1;UI.tutDone()}return}
    if(this.wait>0){if((this.wait-=dt)<=0){this.i++;if(this.i>=this.steps.length){this.over=1.6;this.mark=null}else this.enter()}return}
    if(this.steps[this.i].tick(dt)){this.wait=.8;this.mark=null;Snd.play('level')}},
  hud(){const s=this.steps[Math.min(this.i,this.steps.length-1)],ok=this.wait>0||this.over,tx=ok?'Nice!':s.text();document.body.dataset.tip=ok?'':s.tip||'';
    UI.set('tut',this.i+tx+this.n,()=>{$('tut').innerHTML=`<small>Step ${Math.min(this.i+1,this.steps.length)} of ${this.steps.length}</small><b>${s.h}</b><span>${tx}</span>${s.max?pips(this.n,s.max):''}`})},
  draw(){const m=this.mark;if(!m||m.type)return;const x=m.x-X0|0,y=m.y-Y0|0,p=Math.sin(G.T*5)*2;C.strokeStyle='#7af0d0';C.beginPath();C.ellipse(x,y,14+p,8+p*.6,0,0,TAU);C.stroke();C.fillStyle='rgba(122,240,208,.3)';C.fillRect(x-7,y-46,14,46);light(m.x,m.y,60)}};
