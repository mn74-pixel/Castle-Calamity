// v8.28: gagi, koniec bitwy i radca Gafa. Ładuje prawdziwą grę bez przeglądarki.
const fs=require('fs'),path=require('path'),Module=require('module'),assert=require('node:assert/strict');
const file=path.join(__dirname,'game.test.js');
let source=fs.readFileSync(file,'utf8');
source=source.slice(0,source.indexOf('for(const [w,h] of [[667,375]')).replace('const gameSource = main.slice(0, end) + qaHooks','const gameSource = main.slice(0, end) + qaHooks + __EXTRA');
const extra=String.raw`
window.__V828={
  start:function(era,i){launchTestLevel(era,i);stopTutorial(false);G.tutorialMode=false;G.units=[];G.gags=[];G.gagShown=false;G.gagT=99999;},
  eras:function(){return ERA_ORDER.map(function(era){return {era:era,levels:ERA_LEVELS[era].map(function(l,i){
    window.__V828.start(era,i);
    return CONTENT.gags.filter(function(d){return d.enabled!==false&&CROSSING_GAG_TYPES[d.type]&&(!d.eras||!d.eras.length||d.eras.indexOf(era)>=0)&&(!d.levels||!d.levels.length||d.levels.indexOf(l.id)>=0);}).length;})};});},
  skit:function(type,era,i,dir){
    window.__V828.start(era,i);G.lv.ul.forEach(function(k){if(!UD[k].worker&&!UD[k].mason&&G.units.length<3)spawnUnit(k,G.units.length%2===0,{free:true});});
    var saved=CONTENT.gags;CONTENT.gags=[{id:type,type:type,weight:1}];spawnAbsurdGag();CONTENT.gags=saved;var g=G.gags[0];if(!g)return null;
    if(g.dir!==dir){g.dir=dir;g.x=dir>0?-g.exitPad:W+g.exitPad;g.vx=Math.abs(g.vx)*dir;}
    var before=JSON.stringify(G.units.map(function(u){return [u.x,u.hp,u.state];}))+G.p.hp+G.e.hp+G.p.gold+G.e.gold,t=0,jump=0,seen=false,act=false,last=null;
    while(G.gags.length&&t<90){updateAbsurdGags(1/60);t+=1/60;G.T+=1/60;var x=g.x;if(last!==null&&((x>-g.exitPad&&x<W+g.exitPad)||(last>-g.exitPad&&last<W+g.exitPad)))jump=Math.max(jump,Math.abs(x-last));last=x;if(x>0&&x<W)seen=true;if(GAGS.skitPose(g,gagEnv()).a>0)act=true;if(Math.round(t*60)%20===0)render();}
    return {t:t,jump:jump,seen:seen,act:act,gone:!G.gags.length,x:g.x,pure:before===JSON.stringify(G.units.map(function(u){return [u.x,u.hp,u.state];}))+G.p.hp+G.e.hp+G.p.gold+G.e.gold};
  },
  replay:function(era,i){var out=[];for(var n=0;n<6;n++){window.__V828.start(era,i);spawnAbsurdGag();out.push(G.gags[0].type);}return out;},
  fall:function(era,i,side,kind){
    window.__V828.start(era,i);G.lv.ul.forEach(function(k){if(UD[k]&&!UD[k].worker&&!UD[k].mason&&G.units.length<6)[true,false].forEach(function(p){var u=spawnUnit(k,p,{free:true});if(u&&!UD[k].cannon)u.x=W*(p?.4:.6);});});
    var hp=JSON.stringify(G.units.map(function(u){return u.hp;})),t0=G.T;G[side].hp=0;var log=[],shownAt=null,collapsedAt=null;
    for(var t=0;t<8&&shownAt===null;t+=1/60){tick(1/60);if(G.aftermath&&!log.length){log.push(1);G.aftermath.epilogue=kind?{kind:kind,t:0,x:G[side].x+G[side].w*.5,dir:side==='p'?1:-1}:null;}if(G[side].collapseT>=1&&collapsedAt===null)collapsedAt=t;if(G.endShown)shownAt=t;if(Math.round(t*60)%12===0)render();}
    var losers=G.units.filter(function(u){return u.isP===(side==='p')&&!u.ud.cannon&&u.state!=='dead';});
    return {shownAt:shownAt,collapsedAt:collapsedAt,hp:hp===JSON.stringify(G.units.map(function(u){return u.hp;})),fled:losers.every(function(u){return side==='p'?u.x<W*.4:u.x>W*.6;}),other:G[side==='p'?'e':'p'].hp>0,advice:document.getElementById('advisorText').textContent,body:document.getElementById('em').textContent};
  },
  skip:function(){window.__V828.start('medieval',0);G.e.hp=0;for(var i=0;i<20;i++)tick(1/60);var early=skipAftermath();for(i=0;i<60;i++)tick(1/60);return {early:early,late:skipAftermath(),shown:G.endShown,again:skipAftermath()};},
  time:function(){window.__V828.start('medieval',0);G.aiT=1e9;var run=function(n){for(var i=0;i<n;i++)advanceSimulation(1/60);};run(600);var ten=battleSeconds();PAUSED=true;run(600);PAUSED=false;G.stats.startTime=Date.now()-9e6;var paused=battleSeconds();G.e.hp=0;run(120);return {ten:ten,paused:paused,after:battleSeconds()};},
  next:function(era){var o=isEraUnlocked;isEraUnlocked=function(){return true;};window.__V828.start(era,ERA_LEVELS[era].length-1);G.e.hp=0;G.over=true;showEnd(true);isEraUnlocked=o;return document.getElementById('eb1').textContent;},
  estate:function(){launchEstateSegment(0);G.e.hp=0;for(var i=0;i<60;i++)tick(1/60);return {aftermath:!!G.aftermath,collapse:G.e.collapseT};},
  context:function(foe){window.__V828.start('medieval',7);G.lv=Object.assign({},G.lv,{ul:['drwal','pikeman','archer','warrior']});G.stats.foes={};G.stats.foes[foe]=9;var c=adviserContext(false,99,[{key:'warrior',spawned:9}],false);return c;},
  lang:function(l){LANG=l;}
};`;
source='const __EXTRA='+JSON.stringify(extra)+';\n'+source+'\nmodule.exports={qa,sandbox,elements};';
const m=new Module(file,null);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));
const quiet=console.log;console.log=()=>{};m._compile(source,file);console.log=quiet;
const {qa,sandbox}=m.exports,v=sandbox.window.__V828,GAGS=sandbox.window.CASTLE_GAGS,ADV=sandbox.window.CASTLE_ADVISER;
const ok=(c,t)=>{assert.ok(c,t);console.log('OK',t);};
qa.viewport(844,390,1);

const eras=v.eras();
if(process.env.QA_DEBUG)console.log(JSON.stringify(eras));
ok(eras.length===6&&eras.every(e=>e.levels.every((n,i)=>n>=2||(e.era==='medieval'&&i===0&&n===1)||(e.era==='modern'&&i===3))),'każda bitwa poza pierwszą i Osiedlem ma co najmniej dwa możliwe gagi');
const home={strike:['industrial',0],runhat:['industrial',1],bulbmoth:['electric',0],shortcable:['electric',1],awizo:['modern',0],satnav:['modern',1],spacedog:['orbital',0],cowufo:['orbital',1]};
assert.deepEqual([...GAGS.SKITS].sort(),Object.keys(home).sort());
for(const [w,h] of [[844,390],[1280,720]]){qa.viewport(w,h,1);for(const type of Object.keys(home))for(const dir of [1,-1]){
  const r=v.skit(type,...home[type],dir);
  assert.ok(r&&r.seen&&r.act&&r.gone&&r.t<60,`${type} ${w} ${dir}: wejście, puenta, zejście ${JSON.stringify(r)}`);
  assert.ok(r.jump<w*.03,`${type} ${w} ${dir}: bez teleportu (${r.jump})`);
  assert.ok(r.pure,`${type} ${w} ${dir}: nie dotyka wojska, murów ani złota`);
}}
console.log('OK osiem nowych scenek: wchodzą, mają puentę, schodzą, niczego nie zmieniają (2 ekrany, 2 kierunki)');
qa.viewport(844,390,1);
for(const [era,i] of [['industrial',0],['orbital',2],['medieval',4]]){const r=v.replay(era,i);ok(r.every((t,k)=>!k||t!==r[k-1]),`powtórka bitwy pokazuje inny gag: ${era} ${i+1}`);}

for(const [era,i,side,kind] of [['medieval',2,'e','door'],['electric',0,'p','flag'],['orbital',0,'e','tub'],['industrial',1,'p',null]]){
  const r=v.fall(era,i,side,kind);
  ok(r.collapsedAt!==null&&r.shownAt>r.collapsedAt,`${era}: mury opadają do końca przed planszą wyniku`);
  ok(kind?r.shownAt>5.5&&r.shownAt<6.3:r.shownAt>3.4&&r.shownAt<4,`${era}: pokaz po bitwie ma stały, krótki czas`);
  ok(r.hp&&r.other&&r.fled,`${era}: pokaz nie zmienia HP ani wyniku, przegrani uciekają do siebie`);
  ok(r.advice.length>20&&!/[{}]|undefined|null|NaN/.test(r.advice+r.body),`${era}: radca mówi pełnym zdaniem`);
}
const skip=v.skip();ok(skip.early===false&&skip.late===true&&skip.shown&&skip.again===false,'dotknięcie skraca pokaz, ale nie przypadkiem i tylko raz');
const time=v.time();ok(time.ten===10&&time.paused===10&&time.after===10,'czas bitwy nie liczy pauzy, zegara ściennego ani pokazu');
assert.deepEqual(['medieval','early-modern','industrial','electric','modern'].map(e=>v.next(e).split(' ').pop()),['II','III','IV','V','VI']);console.log('OK przycisk wskazuje właściwą następną epokę');
const estate=v.estate();ok(!estate.aftermath&&!estate.collapse,'Osiedle nadal się nie zawala i nie ma pokazu zamkowego');

const c=v.context('knight');ok(c.counter&&c.bonus>=10&&c.workers===0&&c.fighters===9,'radca liczy prawdziwą kontrę z talii gracza');
ok(v.context('knight').counter!==c.foe,'kontra to inna karta niż karta wroga');
const base={time:120,losses:9,gold:10,hp:.7,enemyHp:.6,abilitiesUsed:1,abilitiesReady:1,workers:2,workerName:'Drwal',fighters:9,kinds:3,deck:5,best:null,foe:null,counter:null,record:false,boss:false,estate:false};
const ask=o=>{const s=new Set();for(let i=0;i<40;i++)s.add(ADV.advise(Object.assign({},base,o)).rule);return s;};
for(const [rule,o] of [['workers',{workers:0}],['gold',{gold:200}],['ability',{abilitiesUsed:0}],['mono',{kinds:1}],['close',{enemyHp:.1}],['early',{time:30}],['counter',{foe:'A',counter:'B',bonus:40}]])ok(ask(Object.assign({won:false},o)).has(rule)&&!ask({won:false}).has(rule),`rada po porażce „${rule}” pojawia się tylko, gdy pasuje`);
for(const [rule,o] of [['clean',{losses:0}],['record',{record:true}],['close',{hp:.1}],['fast',{time:40}],['heavy',{losses:30}],['best',{best:'Rycerz'}]])ok(ask(Object.assign({won:true},o)).has(rule)&&!ask({won:true}).has(rule),`żart po wygranej „${rule}” pojawia się tylko, gdy pasuje`);
for(const list of Object.values(ADV.RULES))for(const r of list){assert.equal(r[3].length,r[4].length,r[0]+': PL i EN');for(const t of r[3].concat(r[4]))assert.ok(t.length<=175,'za długie: '+t);}
assert.equal(ADV.DEFEAT.pl.length,ADV.DEFEAT.en.length);assert.equal(ADV.VICTORY.pl.length,ADV.VICTORY.en.length);
let previous='';for(let i=0;i<30;i++){const q=ADV.quip(false,false);assert.notEqual(q,previous);previous=q;}
console.log('OK teksty PL/EN mają pary, mieszczą się na planszy i nie powtarzają się pod rząd');
v.lang('en');ok(/ERA II$/.test(v.next('medieval'))&&!/[ąćęłńóśźż]/i.test(v.fall('industrial',0,'p',null).advice),'wersja angielska bez polskich wstawek');
console.log('V8.28 COMPLETE');
