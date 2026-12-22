'use strict';
/* ---------- maths ---------- */
const TAU=Math.PI*2,$=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot;
const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function angDiff(a,b){let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d}
function RNG(s){let a=s>>>0;const f=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  f.i=(a,b)=>a+Math.floor(f()*(b-a+1));f.r=(a,b)=>a+f()*(b-a);f.pick=x=>x[Math.floor(f()*x.length)];
  f.shuffle=x=>{for(let i=x.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};return f}
/* tileable noise texture, sampled everywhere instead of computing noise per pixel */
const NS=256,NOISE=(()=>{const out=new Float32Array(NS*NS),r=RNG(77);let amp=1,tot=0;
  for(const step of[64,32,16,8,4,2]){const n=NS/step,g=new Float32Array(n*n);for(let i=0;i<g.length;i++)g[i]=r();
    for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const gx=x/step,gy=y/step,x0=gx|0,y0=gy|0;let u=gx-x0,v=gy-y0;u=u*u*(3-2*u);v=v*v*(3-2*v);
      const x1=(x0+1)%n,y1=(y0+1)%n;out[y*NS+x]+=amp*lerp(lerp(g[y0*n+x0],g[y0*n+x1],u),lerp(g[y1*n+x0],g[y1*n+x1],u),v)}
    tot+=amp;amp*=.55}
  let lo=9,hi=-9;for(const v of out){if(v<lo)lo=v;if(v>hi)hi=v}for(let i=0;i<out.length;i++)out[i]=(out[i]-lo)/(hi-lo);return out})();
const noise=(x,y)=>NOISE[((y|0)&255)*NS+((x|0)&255)];
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);

/* ---------- input: keyboard, mouse, touch, gamepad ---------- */
const I={mx:0,my:0,ax:0,ay:0,fire:false,mouse:false,mpx:0,mpy:0,dev:matchMedia('(pointer:coarse)').matches?'touch':'key',hit:{},nav:null,keys:{},pad:null,padBtns:[]};
const KEY={Space:'dash',ShiftLeft:'dash',ShiftRight:'dash',KeyQ:'flare',KeyF:'flare',KeyE:'act',Enter:'act',KeyR:'swap',Tab:'map',KeyM:'map',Escape:'pause',KeyP:'pause',KeyC:'level'};
const typing=()=>/INPUT|TEXTAREA/.test(document.activeElement?.tagName);
addEventListener('keydown',e=>{Snd.init();if(typing()){if(e.code==='Escape')document.activeElement.blur();return}
  I.dev='key';if(/^(Arrow|Space|Tab)/.test(e.code))e.preventDefault();
  if(e.repeat&&!UI.open())return;I.keys[e.code]=1;
  if(UI.open()){const n={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Enter:'ok',Space:'ok',Escape:'back',Tab:'down'}[e.code];if(n){e.preventDefault();UI.nav(n)}return}
  if(KEY[e.code])I.hit[KEY[e.code]]=1;if(/^Digit[1-7]$/.test(e.code))I.hit.wpn=+e.code[5]});
addEventListener('keyup',e=>{delete I.keys[e.code]});
addEventListener('blur',()=>{I.keys={};I.mdown=false});
for(const t of['touchend','pointerup','click'])addEventListener(t,()=>Snd.init(),{capture:true,passive:true});
addEventListener('contextmenu',e=>{if(!typing())e.preventDefault()});
const Touch={move:null,aim:null};
function initPointer(cv){
  cv.addEventListener('pointerdown',e=>{Snd.init();
    if(e.pointerType==='mouse'){I.dev='key';I.mpx=e.clientX;I.mpy=e.clientY;if(e.button===2)I.hit.dash=1;else{I.mdown=true;I.mouse=true}UI.canvasTap(e.clientX,e.clientY);return}
    I.dev='touch';e.preventDefault();UI.canvasTap(e.clientX,e.clientY);
    try{cv.setPointerCapture(e.pointerId)}catch{}
    const o={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY};
    if(e.clientX<innerWidth*.5&&!Touch.move)Touch.move=o;else if(!Touch.aim)Touch.aim=o});
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){if(hyp(e.clientX-I.mpx,e.clientY-I.mpy)>1)I.mouse=true;I.mpx=e.clientX;I.mpy=e.clientY;return}
    for(const k of['move','aim']){const o=Touch[k];if(o&&o.id===e.pointerId){o.cx=e.clientX;o.cy=e.clientY;
      const d=hyp(o.cx-o.x,o.cy-o.y);if(d>58){o.x+=(o.cx-o.x)*(1-58/d);o.y+=(o.cy-o.y)*(1-58/d)}}}});
  const up=e=>{if(e.pointerType==='mouse')I.mdown=false;for(const k of['move','aim'])if(Touch[k]?.id===e.pointerId)Touch[k]=null};
  addEventListener('pointerup',up);addEventListener('pointercancel',up)}
/* Nintendo pads put A on the right and B at the bottom, the reverse of Xbox. Everything goes by position, menus go by letter. */
const Pad={prev:[],rep:0,last:null,nin:true,
  poll(dt){let gp=null;try{for(const g of navigator.getGamepads?.()||[])if(g&&g.connected){const act=g.buttons.some(b=>b.pressed)||g.axes.some(a=>Math.abs(a)>.5&&Math.abs(a)<=1);if(!gp||act)gp=g}}catch{}
    I.pad=gp;if(!gp){this.prev=[];return null}
    this.nin=!/xbox|dualshock|dualsense|054c|045e|playstation/i.test(gp.id);
    let b=gp.buttons.map(x=>x.pressed||x.value>.4);if(Save.d.set.swapAB){[b[0],b[1]]=[b[1],b[0]];[b[2],b[3]]=[b[3],b[2]]}
    I.padBtns=b;const dz=(x,y)=>{const m=hyp(x||0,y||0);return m<.22?[0,0]:[x/m*Math.min(1,(m-.22)/.7),y/m*Math.min(1,(m-.22)/.7)]};
    const L=dz(gp.axes[0],gp.axes[1]);
    /* some browsers list triggers or a D-pad between the sticks; those don't rest at 0, so the right stick is the next pair that does */
    if(this.pid!==gp.id){this.pid=gp.id;this.rs=[2,3];if(gp.mapping!=='standard'&&gp.axes.length>4){const z=[...gp.axes.keys()].filter(i=>i>1&&Math.abs(gp.axes[i])<.3);if(z.length>1)this.rs=z.slice(0,2)}}
    const R=dz(gp.axes[this.rs[0]],gp.axes[this.rs[1]]);
    const edge=i=>b[i]&&!this.prev[i];if(b.some(x=>x)||L[0]||L[1]||R[0]||R[1]){I.dev='pad';I.mouse=false}
    if(b.some((x,i)=>x&&!this.prev[i])){Snd.init();if(!Snd.ok())Snd.padHint()}
    if(UI.open()){const ok=this.nin?1:0,bk=this.nin?0:1;if(edge(ok))UI.nav('ok');else if(edge(bk))UI.nav('back');else if(edge(9))UI.nav('start');
      let d=null;if(b[12]||L[1]<-.5)d='up';else if(b[13]||L[1]>.5)d='down';else if(b[14]||L[0]<-.5)d='left';else if(b[15]||L[0]>.5)d='right';
      if(!d)this.last=null,this.rep=0;else{this.rep-=dt;if(d!==this.last||this.rep<=0){UI.nav(d);this.rep=d!==this.last?.35:.13;this.last=d}}
      this.prev=b;return null}
    const m={0:'dash',1:'act',2:'swap',3:'flare',4:'dash',5:'flare',6:'dash',7:'dash',8:'map',9:'pause',12:'level',14:'prev',15:'swap'};
    for(const k in m)if(edge(+k))I.hit[m[k]]=1;
    this.prev=b;return{L,R}}};
function pollInput(dt){const k=I.keys;I.mx=(k.KeyD?1:0)-(k.KeyA?1:0);I.my=(k.KeyS?1:0)-(k.KeyW?1:0);
  I.ax=(k.ArrowRight||k.KeyL?1:0)-(k.ArrowLeft||k.KeyJ?1:0);I.ay=(k.ArrowDown||k.KeyK?1:0)-(k.ArrowUp||k.KeyI?1:0);I.fire=false;
  if(I.ax||I.ay){I.fire=true;I.mouse=false}else if(I.mdown){I.fire=true;I.mouse=true}
  const stick=o=>{const dx=(o.cx-o.x)/44,dy=(o.cy-o.y)/44,m=hyp(dx,dy);return m<.18?[0,0]:m>1?[dx/m,dy/m]:[dx,dy]};
  if(Touch.move)[I.mx,I.my]=stick(Touch.move);
  if(Touch.aim){[I.ax,I.ay]=stick(Touch.aim);I.fire=true;I.mouse=false}
  const p=Pad.poll(dt);if(p){if(p.L[0]||p.L[1]){I.mx=p.L[0];I.my=p.L[1]}if(hyp(p.R[0],p.R[1])>.3){I.ax=p.R[0];I.ay=p.R[1];I.fire=true}}
  const m=hyp(I.mx,I.my);if(m>1){I.mx/=m;I.my/=m}}
function rumble(ms,s=.5){if(I.dev==='pad'&&I.pad?.vibrationActuator)try{I.pad.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:s})?.catch?.(()=>{})}catch{}
  else if(I.dev==='touch')try{navigator.vibrate?.(ms/3)}catch{}}

/* ---------- sound: everything is synthesised ---------- */
const Snd={c:null,t:0,inten:0,trk:null,
  /* iPads and iPhones start silent: sound may only begin from a real screen tap, can be interrupted, and by default obeys silent mode */
  init(){if(this.c){if(this.c.state!=='running')this.c.resume().catch(()=>{});return}
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    try{const C=window.AudioContext||window.webkitAudioContext,c=this.c=new C();
      this.m=c.createGain();const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=14;cp.attack.value=.002;cp.release.value=.16;Snd.out=cp;this.m.connect(cp);cp.connect(c.destination);
      this.sf=c.createGain();this.mu=c.createGain();this.sf.connect(this.m);this.mu.connect(this.m);
      const d=c.createDelay(1);d.delayTime.value=.31;const fb=c.createGain();fb.gain.value=.38;const lp=c.createBiquadFilter();lp.frequency.value=1800;d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(this.mu);this.dl=d;
      const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;this.nb=nb;
      this.vol();setInterval(()=>this.seq(),90)}catch{this.c=null}},
  vol(){if(!this.c)return;this.sf.gain.value=Save.d.set.sfx*3.4;this.mu.gain.value=Save.d.set.mus*2.1},
  ok(){return!!this.c&&this.c.state==='running'},
  padHint(){if(!this.told)setTimeout(()=>{if(!this.ok()&&!this.told){this.told=1;UI.toast('Tap the screen once','That turns the sound on')}},700)},
  tone(type,f0,f1,dur,v,at=0,out){const c=this.c,t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(Math.max(20,f0),t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(out||this.sf);o.start(t);o.stop(t+dur+.02)},
  nz(dur,v,f0,f1,at=0,out,q=.8){const c=this.c,t=c.currentTime+at,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(out||this.sf);s.start(t,Math.random()*.5);s.stop(t+dur+.02)},
  last:{},
  play(n,k=1){if(!this.c||this.c.state!=='running'||!Save.d.set.sfx)return;const now=performance.now();if(now-(this.last[n]||0)<35)return;this.last[n]=now;const T=(...a)=>this.tone(...a),N=(...a)=>this.nz(...a);
    ({s0(){T('square',880,320,.09,.07*k)},s1(){N(.1,.16*k,2600,900);T('triangle',500,200,.08,.1*k)},s2(){T('sine',240,90,.2,.22*k);N(.12,.1*k,700,300)},s3(){T('triangle',1500,700,.12,.09*k);T('sine',2200,1400,.1,.04*k)},s4(){T('sine',300,760,.13,.16*k)},s5(){N(.08,.14*k,4200,1700,0,null,3);T('sawtooth',1300,180,.08,.05*k)},s6(){T('sawtooth',420,120,.2,.1*k);T('sine',1300,500,.16,.1*k)},
      hit(){T('square',300,140,.06,.07);N(.04,.08,2400,1200)},weak(){T('square',620,300,.09,.08);T('square',930,460,.09,.05,.02)},die(){N(.22,.2,1100,160);T('square',340,60,.2,.09)},boom(){N(.5,.5,500,60);T('sine',130,34,.45,.45)},
      hurt(){T('sawtooth',260,70,.22,.2);N(.14,.18,900,200)},dash(){N(.18,.18,600,2800)},flare(){T('sine',200,1500,.4,.25);N(.8,.35,3000,200,.12);T('triangle',90,40,.7,.4,.12)},
      xp(){T('sine',1000+rand(500),1700,.06,.04)},scrap(){T('square',1300,1900,.05,.035)},heart(){T('sine',520,1040,.18,.16)},
      level(){[523,659,784,1047].forEach((f,i)=>T('square',f,f,.2,.08,i*.08))},turn(){T('square',420,560,.05,.08);N(.03,.1,3000,2000)},step(){T('triangle',620+k*48,620+k*48,.14,.14)},fail(){T('square',220,110,.28,.1)},
      lit(){[392,523,659,784,1047,1319].forEach((f,i)=>{T('triangle',f,f,.7,.13,i*.09);T('sine',f*2,f*2,.5,.05,i*.09)});N(1,.16,400,5000)},
      win(){[523,523,523,698,880,784,880,1047].forEach((f,i)=>T('square',f,f,.24,.09,i*.13))},warn(){T('square',880,880,.07,.05);T('square',880,880,.07,.05,.12)},
      ui(){T('square',700,760,.035,.045)},ok(){T('square',620,930,.08,.07)},no(){T('square',240,190,.12,.07)},ach(){[784,988,1319].forEach((f,i)=>T('triangle',f,f,.3,.14,i*.1))},chest(){[440,554,659,880].forEach((f,i)=>T('triangle',f,f,.18,.12,i*.06))},down(){T('sawtooth',400,50,.9,.2)},rev(){T('sine',300,900,.4,.2)}}[n]||(()=>{}))()},
  /* one generative track per place: chord loop + arp + bass; drums join when fighting */
  music(id){if(this.trk===id)return;this.trk=id;this.st=0;this.t=0;const r=RNG(id*991+5);
    const roots=[45,43,50,41,40,38,48,45],sc=[[0,2,3,5,7,8,10],[0,1,4,5,7,8,10],[0,2,4,6,7,9,11],[0,2,3,5,7,9,10],[0,2,3,6,7,8,11],[0,1,3,5,6,8,10],[0,2,4,5,7,9,11],[0,2,4,7,9,11,12]][id%8];
    this.ch=[[0,5,3,4],[0,1,0,6],[0,3,1,4],[0,3,4,3],[0,0,5,1],[0,1,4,0],[0,3,5,4],[0,2,3,4]][id%8];this.root=roots[id%8];this.sc=sc;this.bpm=[96,112,88,92,120,84,80,90][id%8];
    this.arp=Array.from({length:16},()=>r()<.68?r.i(0,6):-1);this.mel=Array.from({length:32},(_,i)=>r()<(i%4?.16:.5)?r.i(4,10):-1)},
  nt(d){const s=this.sc,o=Math.floor(d/7);return 440*2**((this.root+s[((d%7)+7)%7]+12*o-69)/12)},
  seq(){const c=this.c;if(!c||c.state!=='running'||this.trk===null||!Save.d.set.mus)return;const sp=60/this.bpm/4;if(this.t<c.currentTime)this.t=c.currentTime+.05;
    while(this.t<c.currentTime+.25){const at=this.t-c.currentTime,s=this.st,i=s%16,bar=(s>>4)%4,cd=this.ch[bar],hot=this.inten;
      if(i===0)for(const d of[0,2,4])this.pad(this.nt(cd+d+7),at,sp*16);
      if(i%8===0||(hot&&i%4===2)||(hot>1&&i%2===0))this.tone('triangle',this.nt(cd),this.nt(cd)*.995,sp*(hot?1.6:5),.26,at,this.mu);
      const a=this.arp[(i+bar*3)%16];if(a>=0&&(hot||i%2===0)){this.tone('square',this.nt(cd+a+14),this.nt(cd+a+14),sp*1.4,.028,at,this.mu);this.tone('square',this.nt(cd+a+14),this.nt(cd+a+14),sp*1.2,.022,at,this.dl)}
      const m=this.mel[s%32];if(m>=0&&(s>>6)%2)this.tone('triangle',this.nt(m+14),this.nt(m+14),sp*3.2,.06,at,this.dl);
      if(hot){if(i%8===0||(hot>1&&i%8===6))this.tone('sine',150,42,.16,.4,at,this.mu);if(i%8===4)this.nz(.12,.16,1900,1200,at,this.mu);if(i%2===0)this.nz(.03,.05,8000,7000,at,this.mu)}
      this.st++;this.t+=sp}},
  pad(f,at,d){const c=this.c,t=c.currentTime+at,g=c.createGain(),lp=c.createBiquadFilter();lp.frequency.value=700;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.03,t+d*.3);g.gain.linearRampToValueAtTime(.0001,t+d*1.08);
    for(const x of[-5,5]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=x;o.connect(lp);o.start(t);o.stop(t+d*1.1)}lp.connect(g);g.connect(this.mu)}};
