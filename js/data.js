'use strict';
const EL={light:'#ffe9a8',thorn:'#9be06a',ember:'#ff8a3a',frost:'#9fe8ff',tide:'#5fb8ff',arc:'#d8a8ff'};
const WPN=[
 {name:'Spark Pistol',el:'light',col:'#ffd76b',rate:5.4,dmg:10,sp:250,life:.8,txt:'Quick and dependable.'},
 {name:'Thorn Spreader',el:'thorn',col:'#9be06a',rate:2.5,dmg:7,sp:230,life:.42,n:5,spr:.62,txt:'Five thorns at close range.'},
 {name:'Ember Mortar',el:'ember',col:'#ff8a3a',rate:1.5,dmg:33,sp:165,life:.85,boom:34,r:4,txt:'Explodes. Sets things on fire.'},
 {name:'Frost Lance',el:'frost',col:'#9fe8ff',rate:3.8,dmg:12,sp:330,life:.7,pierce:9,slow:1,txt:'Goes through everything and slows it.'},
 {name:'Tide Bouncer',el:'tide',col:'#5fb8ff',rate:2.9,dmg:17,sp:190,life:2.1,bounce:5,r:4.5,kb:1,txt:'Bubbles that ricochet off walls.'},
 {name:'Arc Coil',el:'arc',col:'#d8a8ff',rate:4,dmg:12,sp:380,life:.45,chain:2,txt:'Lightning that jumps to two more targets.'},
 {name:'Nova Beam',el:'light',col:'#fff3d0',rate:2.6,dmg:30,sp:420,life:.6,pierce:4,r:5,txt:'A small piece of a star. Hits everything in line.'}];
const PERKS={
 dmg:['Brighter Sparks','+12% weapon damage',6],rate:['Quick Trigger','+9% fire rate',5],hp:['Thick Glass','+20 max health',6],spd:['Light Boots','+7% move speed',3],dash:['Extra Dash','+1 dash charge',2],
 crit:['Lucky Flicker','+8% chance for double damage',4],mag:['Moth Magnet','Pick things up from farther away',2],regen:['Slow Burn','Slowly heal when out of danger',3],flare:['Hot Wick','Flare charges 20% faster and hits harder',3],
 pierce:['Needlepoint','Shots go through 1 more enemy',2],twin:['Twin Flame','Fire one extra shot, each a bit weaker',2],wisp:['Pet Wisp','A wisp circles you and zaps enemies',3],blaze:['Scorch Dash','Dashing burns enemies you pass',3],
 leech:['Warm Glow','Enemies drop hearts more often',2],glow:['Big Lantern','See farther. Enemies in your light take +8% damage',3],grit:['Relight','Survive one deadly hit per beacon',1]};
const maxLv=1+Object.values(PERKS).reduce((a,p)=>a+p[2],0);
const xpNeed=l=>Math.round(18+l*13+l*l*.55);
const ACH={
 first:['First Light','Relight your first beacon'],moss:['Gardener','Defeat the Bramble Queen'],cinder:['Heartburn','Defeat Magmaw'],rime:['Thawed Out','Defeat Old Rime'],nautil:['Catch of the Day','Defeat The Gulper'],cog:['Clocked Out','Defeat The Foreman'],umbra:['Let There Be','Defeat The Hush'],
 lv10:['Warming Up','Reach level 10'],lv25:['Blazing','Reach level 25'],lvmax:['Tiny Sun','Reach the level cap'],kill100:['Pest Control','Defeat 100 enemies'],kill1000:['Exterminator','Defeat 1,000 enemies'],
 weak25:['Know Your Enemy','Land 25 weakness finishers'],arsenal:['Full Rack','Own all seven weapons'],maxwpn:['Overclocked','Fully upgrade a weapon'],shard5:['Shiny','Find 5 star shards'],shardall:['Constellation','Find all 30 star shards'],
 beam3:['Optician','Solve 3 beam puzzles'],trace1st:['One Take','Finish a star trail without a mistake'],nohit:['Untouched','Beat a boss without getting hit'],speed:['Lightspeed','Clear a planet in under 7 minutes'],
 rift10:['Rift Runner','Reach wave 10 in the Rift'],rift20:['Rift Lord','Reach wave 20 in the Rift'],coop:['Better Together','Relight a beacon in co-op'],revive:['Got You','Get revived by a friend'],duel:['Duelist','Win a versus match'],threat3:['Supernova','Beat any planet on Threat 3'],flare5:['Fireworks','Hit 6 enemies with one Flare']};
const BOSSACH=['moss','cinder','rime','nautil','cog','umbra'];

/* ---------- saved progress: this browser at once, plus the player's own cloud slot when inside Claude ---------- */
const fresh=()=>({v:1,t:0,xp:0,lv:1,pts:0,scrap:0,wp:[1,0,0,0,0,0,0],cur:0,perks:{},suit:0,name:'Wick',seed:1+Math.random()*99999|0,pl:PL.map(()=>({lit:[],done:-1,sh:0,ch:0,best:0})),ach:{},st:{kills:0,weak:0,beam:0,time:0,deaths:0,flares:0,wins:0,rift:0},set:{sfx:.8,mus:.7,shake:1,swapAB:false},seen:{}});
const Save={d:fresh(),ref:null,ready:false,
  fix(o){const f=fresh();if(!o||o.v!==1)return f;for(const k in f)if(typeof o[k]!==typeof f[k])o[k]=f[k];o.set={...f.set,...o.set};o.st={...f.st,...o.st};while(o.pl.length<PL.length)o.pl.push({lit:[],done:-1,sh:0,ch:0,best:0});return o},
  load(){try{const s=localStorage.getItem('starwick');if(s)this.d=this.fix(JSON.parse(s))}catch{}this.cloud()},
  score(o){return(o.lv||1)*1e5+(o.xp||0)*10+(o.t||0)/1e9},
  async cloud(){try{if(!window.claude?.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const ref=db.doc('data/users/'+id+'/main');const s=await ref.get();
      if(s.exists){const o=this.fix(JSON.parse(s.data().json));if(this.score(o)>this.score(this.d)&&G.scene==='title'){const set=this.d.set;this.d=o;this.d.set=set;Snd.vol();UI.refresh()}}
      this.ref=ref;this.ready=true;this.put()}catch(e){console.warn('cloud save off',e)}},
  busy:false,again:false,
  put(){this.d.t=Date.now();const j=JSON.stringify(this.d);try{localStorage.setItem('starwick',j)}catch{}
    if(!this.ref)return;if(this.busy){this.again=true;return}this.busy=true;this.ref.set({json:j}).catch(()=>{}).then(()=>setTimeout(()=>{this.busy=false;if(this.again){this.again=false;this.put()}},4000))},
  code(){return btoa(unescape(encodeURIComponent(JSON.stringify(this.d))))},
  import(s){try{const o=JSON.parse(decodeURIComponent(escape(atob(s.trim()))));if(o.v!==1||!Array.isArray(o.pl))return false;this.d=this.fix(o);this.put();return true}catch{return false}},
  reset(){const n=this.d.name,s=this.d.set;this.d=fresh();this.d.name=n;this.d.set=s;this.put()}};
const shardCount=()=>Save.d.pl.reduce((a,p)=>a+[0,1,2,3,4].filter(i=>p.sh>>i&1).length,0);
function ach(k){if(Save.d.ach[k])return;Save.d.ach[k]=Date.now();UI.toast(ACH[k][0],ACH[k][1],1);Snd.play('ach');Save.put()}
