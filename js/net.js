'use strict';
/* Every player publishes one small state object about 15 times a second: where they are, plus their last few events.
   The host's object also carries the world. Lost messages don't matter: the next one replaces them. */
const Net={on:false,host:false,code:'',tr:null,id:'me',peers:new Map(),ev:[],seq:1+Math.random()*1e6|0,acc:0,room:null,roomTried:false,lobby:[],
  /* transports: Claude's own live room, two tabs of one browser, or direct browser-to-browser when hosted elsewhere */
  async claudeRoom(){if(this.room||this.roomTried)return this.room;try{this.room=window.claude?.use?await claude.use('room'):null}catch{}this.roomTried=true;
    if(this.room)this.room.onPeers(c=>{this.lobby=c.peers.filter(p=>!p.sameTab&&p.presence?.open&&typeof p.presence.open.c==='string').map(p=>({c:String(p.presence.open.c).slice(0,4),m:p.presence.open.m==='versus'?'versus':'coop',n:String(p.presence.open.n||'Someone').slice(0,12)}));UI.lobbyChanged()},()=>{this.room=null});return this.room},
  announce(m){try{this.room?.presence({open:m?{c:this.code,m,n:Save.d.name}:null})?.catch?.(()=>{})}catch{}},
  async open(code,host){this.close();const h=(id,o)=>this.recv(id,o),bye=id=>this.gone(id);let tr;
    if(location.hash==='#local')tr=TrLocal(code,h,bye);else if(await this.claudeRoom())tr=await TrClaude(this.room,code,h,bye);else tr=await TrPeer(code,host,h,bye);
    this.tr=tr;this.on=true;this.host=host;this.code=code;this.id=tr.id;this.ev=[];this.peers.clear()},
  close(){if(!this.on)return;this.announce(null);try{this.tr.close()}catch{}this.on=false;this.host=false;this.tr=null;this.peers.clear()},
  gone(id){const p=this.peers.get(id);if(!p)return;this.peers.delete(id);UI.toast(p.n+' left','');if(p.h&&!this.host){this.close();UI.lostHost()}},
  recv(id,o){if(!o||typeof o!=='object'||!Array.isArray(o.p))return;let p=this.peers.get(id);const now=performance.now();
    if(!p){if(this.peers.size>=3)return;p={id,seq:-1,x:+o.p[0]||0,y:+o.p[1]||0,n:'Wick',walk:0};this.peers.set(id,p);Snd.play('rev');p.isNew=1}
    p.t=now;p.n=String(o.n||'Wick').slice(0,12);p.sk=clamp(o.sk|0,0,SUITS.length-1);p.h=!!o.h;const a=o.p.map(v=>+v||0);[p.tx,p.ty,p.aim,p.hp,p.mhp,p.fl,p.lv,p.k,p.w]=a;p.w=clamp(p.w|0,0,6);p.sc=String(o.sc||'');
    if(hyp(p.tx-p.x,p.ty-p.y)>120){p.x=p.tx;p.y=p.ty}
    if(p.isNew){p.isNew=0;UI.toast(p.n+' joined','')}
    if(p.h&&!this.host)Game.fromHost(o,p);
    const ev=Array.isArray(o.v)?o.v:[];if(p.seq<0){p.seq=ev.length?+ev[ev.length-1][0]:0;return}
    for(const e of ev)if(Array.isArray(e)&&e[0]>p.seq){p.seq=e[0];try{Game.event(e,p)}catch(x){console.warn('bad event',x)}}},
  send(...e){if(this.on){this.ev.push([++this.seq,...e]);this.ev[this.ev.length-1].at=performance.now()}},
  tick(dt){if(!this.on)return;this.acc+=dt;if(this.acc<.066)return;this.acc=0;const now=performance.now();this.ev=this.ev.filter(e=>now-e.at<1400).slice(-60);
    const o=Game.state();o.v=this.ev;let n=JSON.stringify(o).length;while(n>3800&&o.v.length>4){o.v=o.v.slice(Math.ceil(o.v.length/4));n=JSON.stringify(o).length}
    while(n>3900&&o.w?.e.length>8){o.w.e=o.w.e.slice(0,-4);n=JSON.stringify(o).length}
    this.tr.send(o);for(const[id,p]of this.peers)if(now-p.t>12000)this.gone(id)}};
async function TrClaude(room,code,h,bye){const r=await room.join('g-'+code.toLowerCase());let id='me'+Math.random();const me=r.peers().find(p=>p.sameTab);if(me)id=me.peer;
  r.onPeers(c=>{for(const p of c.joined.concat(c.updated))if(!p.sameTab&&p.presence.p)h(p.peer,p.presence);for(const p of c.left)bye(p.peer)},()=>Net.on&&UI.lostHost());
  return{id,send(o){r.presence({n:null,g:null,w:null,h:null,...o}).catch(()=>{})},close(){r.leave().catch(()=>{})}}}
function TrLocal(code,h,bye){const b=new BroadcastChannel('starwick-'+code),id='t'+Math.random().toString(36).slice(2,8);b.onmessage=e=>e.data.bye?bye(e.data.id):h(e.data.id,e.data.o);return{id,send(o){b.postMessage({id,o:JSON.parse(JSON.stringify(o))})},close(){b.postMessage({id,bye:1});b.close()}}}
function TrPeer(code,host,h,bye){return new Promise((res,rej)=>{const go=()=>{const pre='starwick-v1-',P=host?new Peer(pre+code):new Peer(),con=new Map();let ok=false;const fail=m=>{if(!ok){ok=true;try{P.destroy()}catch{}rej(new Error(m))}};setTimeout(()=>fail('Could not connect. Check the code and your internet.'),15000);
      const tr={send(o){for(const c of con.values())if(c.open)c.send({id:P.id,o})},close(){P.destroy()}};
      const wire=c=>{c.on('data',d=>{if(!d||typeof d!=='object')return;const id=host?c.peer:d.id;if(d.bye)bye(id);else h(id,d.o);if(host)for(const x of con.values())if(x!==c&&x.open)x.send({id,o:d.o})});c.on('close',()=>{con.delete(c.peer);bye(c.peer);if(host)for(const x of con.values())if(x.open)x.send({id:c.peer,bye:1})})};
      P.on('error',e=>fail(e.type==='unavailable-id'?'That code is taken. Try again.':e.type==='peer-unavailable'?'No game with that code.':'Could not connect.'));
      P.on('open',()=>{tr.id=P.id;if(host){ok=true;res(tr)}else{const c=P.connect(pre+code,{serialization:'json'});c.on('open',()=>{con.set(c.peer,c);wire(c);ok=true;res(tr)})}});
      if(host)P.on('connection',c=>{if(con.size>=3)return c.on('open',()=>c.close());c.on('open',()=>{con.set(c.peer,c);wire(c)})})};
    if(window.Peer)go();else{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';s.onload=go;s.onerror=()=>rej(new Error('Multiplayer is not available here.'));document.head.append(s)}})}
