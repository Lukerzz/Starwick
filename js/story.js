'use strict';
/* The story. Each line is [scene, speaker, text]. Speakers: me, tin (Tinder the ship), k0-k5 (the keepers), b0-b5 (what the dark made of them), '' narrator. */
const KEEP=[['Posy','#c65b8f','#ffc4dc'],['Brann','#b0553c','#ff9d4a'],['Nan Rime','#6f93c4','#bfeaff'],['Captain Marlo','#2f7f95','#8ff5e0'],['Mister Tock','#a07c3a','#ffe27a'],['The First','#77708c','#fff3d0']];
const STORY={
 intro:[
  ['sky','','Every star in the sky is a lamp.'],
  ['keepers','','And every lamp had a keeper, who trimmed the wick and kept it burning.'],
  ['out','','Then one night, something cold crossed the sky. It made no sound at all.'],
  ['hush','','The keepers called it the Hush. One by one, the lights went out.'],
  ['shelf','','It took every lamp it could find. It missed one, at the back of a shelf, too small to notice.'],
  ['shelflit','me','...Hello? Who turned everything off?'],
  ['meet','tin','Oh! You are lit! I am Tinder. I used to fly oil to the lighthouses. Now I mostly bump into things.'],
  ['meet','me','Where is everybody?'],
  ['meet','tin','Gone quiet. Six worlds, six keepers, not one flicker. But a flame can light another flame.'],
  ['meet','me','Then let\'s go light them.']],
 land0:[['fly','tin','That is Verdel. Posy kept this one. She grew flowers that only opened at night, to keep the lamp company.'],['ground','me','It is so dark down here.'],['ground','tin','Relight her beacons. And be kind to the plants. They will not be kind back.']],
 boss0:[['boss','b0','NO LIGHT. LIGHT MAKES THINGS GROW. GROWING HURTS.'],['boss','me','Posy? Is that you in there?'],['boss','b0','GO TO SLEEP, LITTLE LAMP.']],
 free0:[['free','k0','Oh... it is warm. How long was I all thorns?'],['free','me','Long enough. Your flowers missed you.'],['free','k0','The Hush never hurt me. It only whispered that I was tired. And I was.'],['free','k0','Take my thorns. I would rather hold flowers. Brann fell next, on Cinder. Hurry.']],
 land1:[['fly','tin','Cinder. Brann runs the forge here. Every lamp in the sky was made in his fire.'],['ground','me','Even me?'],['ground','tin','Especially you. He always said you came out small because he ran out of glass.']],
 boss1:[['boss','b1','HUNGRY. SO COLD INSIDE. GIVE ME THE FIRE.'],['boss','me','Brann, you made me! Spit out whatever you swallowed!'],['boss','b1','COME CLOSER, SNACK.']],
 free1:[['free','k1','Hah! I know that dent. You are the little one from the back of the shelf.'],['free','me','You forgot me there.'],['free','k1','Forgot you? I hid you. I heard it coming, and I only had time to save one.'],['free','me','...Oh.'],['free','k1','Take my embers. Go and find Nan Rime. She is older than ice, and she knows what the Hush is.']],
 land2:[['fly','tin','Rimefall. Nan Rime told stories up here. You could see her window from three moons away.'],['ground','me','What kind of stories?'],['ground','tin','The kind that end well. Mind the ice.']],
 boss2:[['boss','b2','THE STORY IS OVER. CLOSE THE BOOK.'],['boss','me','You never told me how it ends!'],['boss','b2','IT ENDS QUIET.']],
 free2:[['free','k2','There now. I lost my place. Where was I?'],['free','me','What is the Hush, Nan?'],['first','k2','Before all the stars there was one lamp. The First. It lit every other, until the sky was full.'],['first','k2','Then everyone was busy with their own light, and nobody went back to check on the First.'],['firstout','me','It went out?'],['firstout','k2','All alone. Take my frost, dear. And keep that story close.']],
 land3:[['fly','tin','Nautil. Captain Marlo kept the harbor light. He never lost a single boat.'],['ground','me','There is a friendly glow down there.'],['ground','tin','Marlo is not that friendly.']],
 boss3:[['boss','b3','COME TO THE LIGHT, LITTLE BOAT.'],['boss','me','That is not your light, Captain.'],['boss','b3','NO. BUT IT IS SO WARM. I WILL KEEP IT.']],
 free3:[['free','k3','Steady... steady. Ah. Thank you, sailor.'],['free','k3','I saw it up close. It is not angry. It gathers up the lights and holds them, and they go out anyway.'],['free','me','Why do they go out?'],['free','k3','You cannot hold a flame that tight. Take my tides. Old Tock will know where it went.']],
 land4:[['fly','tin','Cogspire. Mister Tock winds the clocks that tell the stars when to rise.'],['ground','me','The machines are still running.'],['ground','tin','Nobody told them to stop. Nobody told Tock, either.']],
 boss4:[['boss','b4','THE SHIFT IS NOT OVER. THE SHIFT IS NEVER OVER.'],['boss','me','Tock, it is time to rest!'],['boss','b4','REST IS FOR LAMPS THAT HAVE GONE OUT.']],
 free4:[['free','k4','Goodness. What time is it?'],['free','me','Late. Where is the Hush?'],['free','k4','Umbra. The oldest place there is. It is where the First lamp used to hang.'],['free','me','So Nan\'s story...'],['free','k4','Is not finished. Take my spark. And do not be late.']],
 land5:[['fly','tin','This is Umbra. My instruments just say "no".'],['ground','me','Are you scared?'],['ground','tin','I am a ship. I am rattling for other reasons.'],['ground','me','What if I go out in there?'],['ground','tin','Then look behind you. Five worlds are burning because of you.']],
 boss5:[['boss','b5','YOU ARE SMALL. YOU WILL GO OUT. THEY ALL GO OUT.'],['boss','me','You were a lamp once. You were the First.'],['boss','b5','I AM WHAT IS LEFT.']],
 free5:[
  ['cold','','The dark came apart like old cloth. Inside it was a lamp, cracked and cold.'],
  ['cold','k5','I only wanted one of them to stay.'],
  ['cold','me','You lit every star there is. Somebody should have come back for you.'],
  ['cold','k5','I have nothing left to burn.'],
  ['cold','me','That\'s all right. I have some to share.'],
  ['share','','A flame does not get smaller when it lights another.'],
  ['relight','','That night every star came back, and with them one that nobody living had ever seen.'],
  ['home','tin','So. Do we go home now?'],
  ['home','me','Soon. Let\'s check on everyone first.'],
  ['home','','The end. Thank you for playing.']]};
/* what Tinder says over the radio once the first beacon on a planet is lit */
const RADIO=['Posy planted all of this by hand, you know.','That was one of Brann\'s own lamps. He would be proud. Loudly.','Nan Rime left her book open. The last page is blank.','Marlo used to wave at every ship. Even me.','Tock\'s clocks have all stopped at the same minute.','That lamp is older than any star I have a name for.'];

/* story characters, drawn larger than in play: k -1 is you */
const actor=memo((k,s,f)=>mk(44,56,p=>{const[su,fl]=k<0?[SUITS[s][1],SUITS[s][2]]:[KEEP[k][1],KEEP[k][2]],S=ramp(su),F=ramp(fl),M=ramp('#7c7590'),G=ramp('#d8a548'),big=k===1||k===3;
  p.r(13,48,6,6,S[0]);p.r(25,48,6,6,S[0]);p.r(12,52,8,3,M[0]);p.r(24,52,8,3,M[0]);
  if(k===2){p.ball(22,44,15,11,su);for(let y=34;y<54;y+=4)for(let x=9;x<36;x+=4)if((x-22)**2/210+(y-44)**2/110<1)p.r(x+(y>>2)%2*2,y,2,1,S[4])}else p.ball(22,42,big?15:12,big?11:10,su);
  p.ball(big?7:9,42+f,3.4,5.4,su);p.ball(big?37:35,42+(1-f),3.4,5.4,su);
  if(k===0){for(const[x,y]of[[16,42],[26,45],[22,38]]){p.o(x,y,2.2,2.2,'#fff0f6');p.px(x,y,'#ffd76b')}}
  if(k===1){p.r(15,36,14,15,'#6b4a3a');p.r(15,36,14,2,'#8d6a4a');p.r(19,42,6,5,'#4a3028');p.r(38,32,3,14,'#8d6a4a');p.r(35,28,9,6,'#b9b2cc')}
  if(k===3){p.r(20,34,4,16,'#1c4a5e');for(const y of[37,42,47])p.px(22,y,'#ffe27a');p.r(12,34,7,2,G[2]);p.r(25,34,7,2,G[2])}
  if(k===4){p.r(16,35,12,14,'#5e4232');p.o(22,42,3,3,G[3]);p.o(22,42,1.6,1.6,'#fff');p.l(24,42,30,40,G[2])}
  p.ball(22,20,14,13,'#3b3f66');const lit=k!==5||s;
  if(lit){p.o(22,22,9.4,9.4,F[1]);p.spike(22,18,22+(f?1:-1),7,5,[F[1],F[1],F[2],F[2],F[3]]);p.o(22,23,7.6,7.6,F[2]);p.o(22,25,5.4,5.4,F[4])}else p.o(22,27,1.6,1.6,'#8a4a4a');
  const e=lit?'#22142e':'#a9a2c4';if(k===2||k===5&&!lit){p.l(15,22,19,22,e,1);p.l(25,22,29,22,e,1);p.px(15,21,e);p.px(29,21,e)}else{p.r(16,19,3,5,e);p.r(25,19,3,5,e);p.px(16,19,'#fff');p.px(25,19,'#fff')}
  p.r(20,27,4,1,e);if(k===1)p.r(16,26,12,2,'#5a2a1c');if(k===3){p.r(15,27,14,3,'#e9e4f4');p.r(18,30,8,2,'#e9e4f4')}
  if(k===4){for(let i=0;i<20;i++){const a=i/20*TAU;p.px(26.5+Math.cos(a)*4.4,21.5+Math.sin(a)*4.4,G[3])}}
  p.l(11,14,14,10,'#cfd6ff',1);p.px(10,17,'#8f97cc');if(k===5){p.l(28,9,25,16,'#cfd6ff');p.l(25,16,30,20,'#cfd6ff')}
  p.r(12,32,20,2,M[3]);p.r(12,34,20,1,M[0]);
  if(k<0||k===5){p.r(14,5,16,4,M[2]);p.r(14,5,16,1,M[4]);p.r(20,1,4,1,M[3]);p.r(19,2,1,3,M[3]);p.r(24,2,1,3,M[3])}
  if(k===0){p.r(12,7,20,3,'#4d9f66');for(let i=0;i<5;i++){p.o(13+i*4.6,7-(i%2)*2,2.6,2.6,i%2?'#ffd76b':'#ff9dc4');p.px(13+i*4.6,7-(i%2)*2,'#fff')}}
  if(k===1){p.r(9,8,26,4,'#5a3a30');p.ball(15,10,4,4,'#8fd0e8');p.ball(29,10,4,4,'#8fd0e8');p.r(18,9,8,2,'#d8a548')}
  if(k===2){p.ball(22,8,12,7,'#d9607a');p.r(10,11,24,3,'#ffe3ea');p.o(22,2,3,2.4,'#ffe3ea')}
  if(k===3){p.r(10,8,24,4,'#16323f');p.ball(22,5,13,5,'#e9e4f4');p.r(20,5,4,4,G[3]);p.r(9,11,26,2,'#0c1c26')}
  if(k===4){p.r(10,9,24,2,'#3a2a22');p.r(14,0,16,9,'#5e4232');p.r(14,6,16,2,G[2]);p.o(27,4,2.6,2.6,G[3])}}));

const Cut={on:false,b:0,t:0,st:0,n:0,shown:'',done:null,id:'',
  play(ids,done){const L=(Array.isArray(ids)?ids:[ids]).flatMap(id=>STORY[id].map(l=>[id,...l]));this.L=L;this.done=done;this.on=true;this.b=-1;this.cache={};this.prevI=Snd.inten;Snd.inten=0;document.body.classList.add('cut');
    UI.show('cut',`<button data-a="cutNext" data-foc="1" id="say"><b id="who"></b><span id="line"></span><i>▼</i></button><button data-a="cutSkip" id="skip">Skip</button>`,()=>this.end());this.next(1)},
  next(force){if(!this.on)return;const l=this.L[this.b];if(!force){if(this.t<.25)return;if(this.n<l[3].length){this.n=l[3].length;$('line').textContent=l[3];return}}
    this.b++;if(this.b>=this.L.length)return this.end();const c=this.L[this.b],old=l&&l[0]+l[1],k=c[0]+c[1];if(old!==k)this.st=0;this.t=0;this.n=0;
    const w=c[2],me_=w==='me',i=+w[1];$('who').textContent=!w?'':me_?Save.d.name:w==='tin'?'Tinder':w[0]==='k'?(c[1]==='cold'?'???':KEEP[i][0]):PL[i].boss.name;$('who').hidden=!w;$('who').style.color=me_?SUITS[Save.d.suit][2]:w==='tin'?'#ffb38a':w[0]==='k'?KEEP[i][2]:'#ff8fb8';$('say').className=(UI.foc===$('say')?'foc ':'')+(!w?'nar':w[0]==='b'?'mon':'');$('line').textContent='';
    if(old!==k){const s=c[1];if(s==='out')Snd.play('down');if(s==='hush'||s==='boss'){Snd.play('boom');Snd.music(5)}if(s==='shelflit'||s==='share')Snd.play('lit');if(s==='relight')Snd.play('win');if(s==='meet'||s==='fly')Snd.play('dash');if(/^(sky|fly|free|meet|relight)$/.test(s))Snd.music(7)}},
  /* stop: something else took over the screen, such as the host moving on. end: watched or skipped, so carry on with whatever comes next */
  stop(){if(!this.on)return;this.on=false;document.body.classList.remove('cut');for(const l of this.L)Save.d.seen[l[0]]=1;Save.put()},
  end(){if(!this.on)return;const d=this.done;this.done=null;this.stop();Snd.inten=0;UI.hide();d?.()},
  tick(dt){this.t+=dt;this.st+=dt;const l=this.L[this.b];if(!l)return;const n=Math.min(l[3].length,Math.floor(this.t*44));if(n>this.n){if((n>>2)!==(this.n>>2)&&l[3][n-1]!==' ')this.voice(l[2]);this.n=n;$('line').textContent=l[3].slice(0,n)}$('say').classList.toggle('rdy',this.n>=l[3].length);this.draw(l)},
  voice(w){if(!w||!Snd.c||Snd.c.state!=='running'||!Save.d.set.sfx)return;const f=w==='me'?620:w==='tin'?430:w[0]==='b'?90:[540,190,360,240,480,300][+w[1]];Snd.tone(w[0]==='b'?'sawtooth':w==='tin'?'square':'triangle',f*rand(.92,1.12),f*rand(.85,1),.06,w[0]==='b'?.12:.05)},
  /* ---- pictures ---- */
  glow(x,y,c,r,a=1){C.globalCompositeOperation='lighter';C.globalAlpha=a;C.drawImage(glow(c,r),x-r|0,y-r|0);C.globalAlpha=1;C.globalCompositeOperation='source-over'},
  who(k,x,y,talk,flip,o={}){const t=this.st,s=actor(k,k===5?(o.lit?1:0):k<0?Save.d.suit:0,(t*(talk?6:2)|0)%2),im=o.dead?deadOf(s):s,Z=o.z||(VH<190?1.5:2),w=44*Z,h=56*Z,hop=talk&&this.n<this.L[this.b][3].length?Math.abs(Math.sin(t*11))*3:0;shadow(x,y,17*Z/2);if(!o.dead&&(k!==5||o.lit))this.glow(x,y-36*Z,k<0?SUITS[Save.d.suit][2]:KEEP[k][2],56,.3);C.save();C.translate(x|0,y-hop|0);if(flip)C.scale(-1,1);C.drawImage(im,-w/2,-h+2,w,h);C.restore()},
  ship(x,y,z=1.6){const s=podS();C.save();C.translate(x|0,y|0);C.rotate(Math.sin(this.st*2)*.04);C.drawImage(s,-23*z,-26*z,46*z,52*z);C.restore();const f=6+Math.sin(this.st*30)*3;C.fillStyle='#ff8a3a';C.fillRect(x-4*z|0,y+24*z|0,8*z,f*z);C.fillStyle='#ffe9a8';C.fillRect(x-2*z|0,y+24*z|0,4*z,f*.6*z)},
  lamps(p){/* p: share of the star-lamps still lit, going out from the left */const r=RNG(12),n=30;for(let i=0;i<n;i++){const x=(i+r())/n*VW,y=r()*VH*.6+8,on=x/VW>1-p,c=r.pick(['#ffd76b','#ffb347','#fff3d0','#9fe8ff','#ff9dc4']),s=2+(i%3);if(on){this.glow(x,y,c,12+s*4,.6+.3*Math.sin(this.st*2+i));C.fillStyle='#fff';C.fillRect(x-1|0,y-s|0,2,s*2);C.fillRect(x-s|0,y-1|0,s*2,2)}else{C.fillStyle='#4a4166';C.fillRect(x-1|0,y-1|0,2,2)}}},
  hill(pl,lit){const k='h'+pl+lit+VW;let c=this.cache[k];if(!c){const h=Math.ceil(VH*.5);c=this.cache[k]=cv(VW,h);const im=c.g.createImageData(VW,h),D=im.data,F=ramp(pl<0?'#5a4a7a':PL[pl].floor);for(let x=0;x<VW;x++){const top=6+noise(x*.8+pl*40,9)*12;for(let y=top|0;y<h;y++){const n=noise(x*1.5,y*2.4)+BAYER[((y&3)<<2)|(x&3)]*.2,d=y-top;let q=d<2?F[4]:d<5?F[3]:n>.62?F[2]:n>.38?F[1]:F[0];if(!lit)q=deadCol(...q);const i=(y*VW+x)*4;D[i]=q[0];D[i+1]=q[1];D[i+2]=q[2];D[i+3]=255}}c.g.putImageData(im,0,0)}return c},
  stage(pl,lit){stars(this.st);const y=this.gy;if(pl>=0){C.fillStyle=`rgba(${PL[pl].amb},.45)`;C.fillRect(0,0,VW,VH);const r=RNG(pl+3);for(let i=0;i<7;i++){const s=propS(pl,i%2),x=(i+.5+r()*.3)/7*VW;if(Math.abs(x-VW/2)<VW*.06)continue;const im=lit?s:deadOf(s);C.drawImage(im,x-s.width/2|0,y-s.height+13|0)}}C.drawImage(this.hill(pl,lit),0,y-10|0);C.fillStyle=css(ramp(pl<0?'#5a4a7a':PL[pl].floor).map(c=>lit?c:deadCol(...c))[0]);C.fillRect(0,y-10+Math.ceil(VH*.5),VW,VH)},
  dim(a){C.fillStyle=`rgba(8,4,18,${a})`;C.fillRect(0,0,VW,VH)},
  draw(l){CV.style.transform='';const[id,sc,w]=l,t=this.st,pl=/\d$/.test(id)?+id.slice(-1):-1,pt=VH>VW,y=this.gy=VH*(pt?.52:innerHeight<460?.57:.63)|0,L=VW*(pt?.27:.3),Rr=VW*(pt?.73:.7),me_=w==='me',k=w[0]==='k',e=clamp(t*1.6,0,1),es=1-(1-e)**3;
    ({sky:()=>{stars(t);this.lamps(1)},
      keepers:()=>{stars(t);this.lamps(1);[0,3,4].forEach((q,i)=>{const x=VW*(.2+i*.3),b=y-(i===1?34:10)+Math.sin(t*1.2+i*2)*3;p5(x,b);C.drawImage(lampS(1,(t*5|0)%2),x+(pt?8:20)|0,b-60|0);this.who(q,x-(pt?6:14),b,0,0,{z:pt?1:1.5})})},
      out:()=>{const p=clamp(1-t/3.2,0,1);stars(t);this.lamps(p);const x=VW*(1-p)*1.15-VW*.12;const g=C.createLinearGradient(x-VW*.5,0,x+40,0);g.addColorStop(0,'rgba(8,4,18,.86)');g.addColorStop(.8,'rgba(8,4,18,.8)');g.addColorStop(1,'rgba(8,4,18,0)');C.fillStyle=g;C.fillRect(0,0,x+40,VH)},
      hush:()=>{stars(t);this.dim(.82);const s=bossS(5,(t*3|0)%2),z=(pt?1.7:2)*(1+.04*Math.sin(t*1.5)),W=s.width*z,H=s.height*z;C.globalAlpha=es;C.drawImage(s,VW/2-W/2,VH*.36-H/2+Math.sin(t)*4,W,H);C.globalAlpha=1;this.glow(VW/2,VH*.36,'#8a4fff',110,.7*es)},
      shelf:()=>this.shelf(0),shelflit:()=>this.shelf(clamp(t*1.4,0,1),1),
      meet:()=>{this.stage(-1,true);this.glow(L,y-70,'#ffb347',120,.35);this.ship(lerp(VW+50,Rr,es),y-46+Math.sin(t*2)*3-(1-es)*70);this.who(-1,L,y+4,me_)},
      fly:()=>{stars(t,t*26);const r=pt?64:Math.min(80,VH*.36)|0,x=VW*(pt?.62:.7),gy=VH*.36;this.glow(x,gy,'#6a5782',128,.8);C.drawImage(globe(pl,(t*3|0)%16,r,Save.d.pl[pl].done>=0),x-r|0,gy-r|0);C.save();C.translate(lerp(-40,VW*.27,es),gy+10);C.rotate(1.25);C.translate(-(VW*.27),-(gy+10));this.ship(VW*.27,gy+10,1.3);C.restore()},
      ground:()=>{const on=Save.d.pl[pl].done>=0;this.stage(pl,on);if(!on)this.dim(.3);this.ship(Rr,y-34);this.who(-1,L,y+4,me_);this.glow(L,y-40,'#ffb347',100,.35)},
      boss:()=>{this.stage(pl,false);this.dim(.5);const s=bossS(pl,(t*3|0)%2),talk=w[0]==='b'&&this.n<l[3].length,z=(pt?1.25:1.6)+(talk?Math.sin(t*22)*.03:0),W=s.width*z,H=s.height*z,x=lerp(VW+80,Rr-(pt?0:8),es);shadow(x,y+6,W*.38);C.drawImage(s,x-W/2+(talk?rand(-1,1):0)|0,y+10-H|0,W|0,H|0);this.glow(x,y-H*.4,'#ff5f9a',110,.4);this.who(-1,pt?VW*.2:L*.9,y+6,me_)},
      free:()=>{const first=this.L.findIndex(q=>q[0]===id)===this.b,p=first?clamp((t-.4)/1.3,0,1):1;this.stage(pl,p>.5);if(p<1){const s=bossS(pl,0);C.globalAlpha=1-p;C.drawImage(p>.1?flashOf(s):s,Rr-s.width*.7,y+8-s.height*1.4,s.width*1.4,s.height*1.4);C.globalAlpha=1}if(p>.5)this.who(pl,Rr,y+4,k,1);this.who(-1,L,y+4,me_);if(first&&p>0&&p<1){C.fillStyle=`rgba(255,243,208,${Math.sin(p*Math.PI)*.85})`;C.fillRect(0,0,VW,VH)}if(p>.5)this.motes(Rr,y-50,KEEP[pl][2])},
      first:()=>{stars(t);this.lamps(clamp(t/2.4,0,1));this.glow(VW/2,VH*.34,'#ffd76b',128,.8);const s=actor(5,1,(t*3|0)%2);C.drawImage(s,VW/2-44|0,VH*.34-62|0,88,112)},
      firstout:()=>{stars(t);this.lamps(1);const s=actor(5,0,0);C.fillStyle=`rgba(8,4,18,${.6*es})`;C.beginPath();C.arc(VW/2,VH*.34,74,0,TAU);C.fill();C.drawImage(s,VW/2-44|0,VH*.34-62|0,88,112)},
      cold:()=>{C.fillStyle='#0a0614';C.fillRect(0,0,VW,VH);this.core(0);this.who(5,Rr,y+4,k,1);this.who(-1,L,y+4,me_)},
      share:()=>{C.fillStyle='#0a0614';C.fillRect(0,0,VW,VH);const p=clamp(t/1.6,0,1),q=clamp((t-1.6)/1.2,0,1);this.core(q);this.who(5,Rr,y+4,0,1,{lit:q>0});this.who(-1,L,y+4,0);if(q===0){const x=lerp(L,Rr,p),yy=y-60-Math.sin(p*Math.PI)*46;this.glow(x,yy,'#ffb347',34,1);C.fillStyle='#fff3d0';C.fillRect(x-2|0,yy-3|0,4,6)}if(q>0){this.glow(Rr,y-60,'#ffd76b',128,1);if(q<1){C.fillStyle=`rgba(255,243,208,${(1-q)*.9})`;C.fillRect(0,0,VW,VH)}this.motes(Rr,y-60,'#ffd76b')}},
      relight:()=>{stars(t);this.lamps(clamp(t/3,0,1));for(let i=0;i<6;i++){const a=i/6*TAU+t*.12,x=VW/2+Math.cos(a)*VW*.34,yy=VH*.35+Math.sin(a)*VH*.2,r=pt?15:19,on=t>.5+i*.4;if(on)this.glow(x,yy,'#ffb347',44,.8);C.drawImage(globe(i,(t*4|0)%16,r,on),x-r|0,yy-r|0)}const s=clamp((t-3)/1,0,1);if(s>0){this.glow(VW/2,VH*.35,'#fff3d0',128,s);C.fillStyle='#fff';for(let j=0;j<8;j++){const a=j/8*TAU+t*.3,q=(j%2?9:20)*s;C.fillRect(VW/2+Math.cos(a)*q-1|0,VH*.35+Math.sin(a)*q-1|0,3,3)}C.fillRect(VW/2-4|0,VH*.35-4|0,8,8)}},
      home:()=>{this.stage(-1,true);this.lamps(1);const z=pt?1:VH<190?1:1.25;for(let i=0;i<6;i++){const q=[5,2,0,1,3,4][i],x=VW*(pt?.13+i*.15:.09+i*.105);this.who(q,x,y+(i%2?8:0),0,0,{z,lit:1})}this.ship(VW*(pt?.8:.9),y-(pt?90:42),1.2);this.who(-1,VW*(pt?.5:.73),y+(pt?34:8),me_,0,{z:pt?1.3:1.6});this.glow(VW*.5,y-50,'#ffb347',128,.4)}
    }[sc]||(()=>stars(t)))();
    const f=clamp(1-t*3,0,1);if(f>0&&!/^(out|share)$/.test(sc)){C.fillStyle=`rgba(8,4,18,${f})`;C.fillRect(0,0,VW,VH)}},
  core(q){const y=this.gy,x=VW*(VH>VW?.73:.7);C.fillStyle='#1d1430';C.beginPath();C.ellipse(VW/2,y+6,VW*.46,26,0,0,TAU);C.fill();C.fillStyle='#2c2146';C.beginPath();C.ellipse(VW/2,y+3,VW*.43,21,0,0,TAU);C.fill();const r=RNG(8);for(let i=0;i<26;i++){const u=(this.st*.05+r())%1;C.fillStyle=q?'#ffd76b':'#4a3d6e';C.fillRect(r()*VW|0,y-u*VH*.6|0,2,2)}this.glow(VW*.3,y-40,'#ffb347',110,.4)},
  motes(x,y,c){for(let i=0;i<14;i++){const u=(this.st*.35+i/14)%1;C.globalAlpha=1-u;C.fillStyle=c;C.fillRect(x+Math.sin(i*2.4+this.st)*34*(.4+u)|0,y+30-u*80|0,2,2)}C.globalAlpha=1},
  shelf(p,wake){const t=this.st,y=this.gy,pt=VH>VW;let c=this.cache['w'+VW];if(!c){c=this.cache['w'+VW]=cv(VW,VH);const B=ramp('#4a3a5e');for(let j=0;j*12<VH;j++)for(let i=-1;i*26<VW;i++){const x=i*26+(j%2)*13,k=noise(i*37+j*11,j*53);c.g.fillStyle=css(k>.55?B[2]:B[1]);c.g.fillRect(x,j*12,25,11);c.g.fillStyle=css(B[k>.55?3:2]);c.g.fillRect(x,j*12,25,1)}const W=ramp('#8a5a3c');c.g.fillStyle=css(W[2]);c.g.fillRect(0,y,VW,9);c.g.fillStyle=css(W[3]);c.g.fillRect(0,y,VW,2);c.g.fillStyle=css(W[0]);c.g.fillRect(0,y+9,VW,4);for(let x=20;x<VW;x+=90){c.g.fillStyle=css(W[1]);c.g.fillRect(x,y+13,6,20)}}C.drawImage(c,0,0);
    const wx=VW*(pt?.74:.84)|0,wy=VH*.17|0;C.fillStyle='#d8a548';C.fillRect(wx-25,wy-27,50,60);C.fillStyle='#120b20';C.fillRect(wx-21,wy-23,42,52);C.fillStyle='#4a4166';for(const[a,b]of[[-12,-10],[6,-16],[12,8],[-6,14]])C.fillRect(wx+a,wy+b,2,2);C.fillStyle='#d8a548';C.fillRect(wx-1,wy-23,2,52);C.fillRect(wx-21,wy+2,42,2);
    const m=VW*.5;[-2,-1,1,2].forEach(i=>{const s=deadOf(actor(5,0,0)),z=pt?1.1:1.5;C.drawImage(s,m+i*(pt?38:78)-22*z|0,y+2-56*z|0,44*z,56*z)});const z=pt?1.1:1.3;if(!wake){C.drawImage(deadOf(actor(-1,Save.d.suit,0)),m-22*z|0,y+2-56*z|0,44*z,56*z);C.globalAlpha=.5+.5*Math.sin(t*3);C.fillStyle='#ffb347';C.fillRect(m-1|0,y-34*z|0,2,2);C.globalAlpha=1;this.dim(.42)}else{this.dim(.42*(1-p));this.glow(m,y-40,'#ffb347',128,p);this.who(-1,m,y+2,1,0,{z});this.glow(m,y-40,'#ffd76b',64,p*.5)}}};
function p5(x,y){const s=memoRock();C.drawImage(s,x-34|0,y-8|0)}
const memoRock=memo(()=>mk(70,30,p=>{p.ball(35,9,33,8,'#6a5a8a');p.spike(35,10,33,29,22,'#4a3d6e');p.ball(35,7,32,5,'#7d6fa0')}));

/* ---- when scenes play. In co-op the game never pauses, so only the rescue scene plays there. ---- */
const Story={
  before(id,go){if(!Net.on&&!Save.d.seen[id])Cut.play(id,go);else go()},
  land(pl,th){this.before('land'+pl,()=>launch('planet',pl,th))},
  boss(){const id='boss'+G.pl;if(Net.on||Save.d.seen[id])return false;const n=PL[G.pl].boss;Cut.play(id,()=>{Snd.music(G.pl);Snd.inten=2;me.inv=Math.max(me.inv,1.5);UI.banner(n.name,'Weak to '+n.el)});return true},
  freed(first,w){const run=G.run,id='free'+G.pl,pl=G.pl;setTimeout(()=>{if(G.scene!=='play'||G.run!==run)return;const then=()=>{Snd.music(pl);if(first)UI.reward(w)};if(Save.d.seen[id])return then();if(UI.cur)UI.hide();Cut.play(id,then)},2700)},
  has(c){const s=Save.d.seen,d=Save.d.pl;return c==='intro'?['intro']:['land','boss','free'].map(k=>k+c).filter((k,i)=>s[k]||(i<2?d[c].done>=0||(i<1&&d[c].lit.length):d[c].done>=0))}};
const storyScreen=()=>{const row=(c,t,s)=>{const h=Story.has(c);return`<button data-a="tale:${c}" ${h.length?'':'disabled'}><b>${h.length?t:'???'}</b><span>${h.length?s:'Not reached yet'}</span></button>`};UI.show('story',`<div class="panel wide"><h2>Story</h2><p>Watch the scenes you have reached again.</p><div class="tales">${row('intro','The last lamp','How it began')}${PL.map((p,i)=>row(i,p.name,i===5?'Where it ends':KEEP[i][0]+'\'s world')).join('')}</div>${btn('later','Back')}</div>`,()=>ACT.later())};
