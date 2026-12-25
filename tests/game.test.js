const fs = require("fs");
const assert = require("assert/strict");
const path = require("path");
const vm = require("vm");
const { createCanvas, Image } = require("@napi-rs/canvas");

const root = path.resolve(__dirname, "..");
const outDir = path.resolve(__dirname, "renders");
fs.mkdirSync(outDir, { recursive: true });

const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const inline = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
const main = inline.reduce((best,src) => src.length > best.length ? src : best, "");
const end = main.lastIndexOf("})();");
if (end < 0) throw new Error("Nie znaleziono końca głównego skryptu gry");

const qaHooks = String.raw`
// Isolated stage fixtures suppress automatic workers; full battles use real starts.
function estateFixture(index){launchEstateSegment(index);if(index!==null)G.estate.runners=[];}
window.__QA = {
  endCrowdedAudit: function(){endTestSession();},
  crowdedBattleAudit: function(era,index){
    launchTestLevel(era,index);G.tutorialMode=true;G.units=[];G.gags=[];G.projs=[];G.p.gold=G.e.gold=9999;
    var keys=G.lv.ul.filter(function(k){return UD[k]&&!UD[k].cannon&&!UD[k].worker&&!UD[k].mason;});
    if(!keys.length)return {ok:false,frames:0};
    for(var side=0;side<2;side++)for(var n=0;n<4;n++){var u=spawnUnit(keys[n%keys.length],side===0,{free:true});u.x=W*.5+(side===0?-1:1)*(18+n*9);u.y=G.GY;u.hp=u.max=10000;u.acd=10;}
    var ok=true,frames=0,sz=getUnitDrawSize();
    for(var f=0;f<90;f++){tick(1/30);if(f%5)continue;var before=JSON.stringify(G.units.map(function(u){return [u.x,u.y,u.hp,u.state,u.vx];})),arr=arrangeUnitPresentation(G.units,sz).filter(function(p){return !p.unit.ud.cannon;});
      if(before!==JSON.stringify(G.units.map(function(u){return [u.x,u.y,u.hp,u.state,u.vx];})))ok=false;
      if(arr.some(function(p){return p.dx!==0||p.dy!==0||p.scale!==1;}))ok=false;
      frames++;
    }
    render();return {ok:ok,frames:frames};
  },
  crowdedEstateAudit: function(stage){
    estateFixture(stage);G.estate.ai=1e8;G.p.gold=G.e.gold=9999;var T=window.CASTLE_ESTATE_TACTICS,deck=T.roster(stage);
    for(var side=0;side<2;side++)for(var i=0;i<4;i++){G.estate.tactics[side===0?'p':'e']=0;T.recruit(G,deck[i%deck.length],side===0);var u=G.estate.units[G.estate.units.length-1];u.x=.5+(side===0?-1:1)*(.028+i*.018);u.hp=u.max=10000;u.cd=10;}
    var ok=true,frames=0,s=T.actorScale(H);
    for(var f=0;f<90;f++){T.tick(G,1/30,function(){});if(f%5)continue;var before=JSON.stringify(G.estate),a=T.layoutEstateActors(G.estate.units,W,s).sort(function(x,y){return x.x-y.x;});
      if(before!==JSON.stringify(G.estate))ok=false;for(var j=1;j<a.length;j++)if(a[j].x-a[j-1].x+1e-6<(a[j].width+a[j-1].width)/2||a[j].offset<0)ok=false;frames++;
    }
    render();return {ok:ok,frames:frames};
  },
  groundRosters: function(){return ERA_ORDER.map(function(era){return {era:era,levels:ERA_LEVELS[era].map(function(l){return Array.from(new Set((l.ul||[]).concat(l.ai||[]))).filter(function(k){return UD[k]&&!UD[k].cannon;});})};});},
  groundSprite: function(era,key,size,phase){
    var oldEra=G.eraId;G.eraId=era;CT.save();CT.setTransform(1,0,0,1,0,0);CT.clearRect(0,0,260,250);
    var u={key:key,ud:UD[key],isP:true,x:130,y:200,vx:20,step:phase,atkPhase:0,state:'march'};
    if(u.ud.boss)drawBossUnit(u,size);else drawFigGame(u,130,200,1,size);var pixels=CT.getImageData(85,196,90,9).data,opaque=0;
    for(var i=3;i<pixels.length;i+=4)if(pixels[i]>200)opaque++;
    CT.restore();G.eraId=oldEra;return opaque;
  },
  estateRobbedNextTrip: function(){launchEstateSegment(0);G.estate.ai=1e6;var r=G.estate.runners[0],gold=G.p.gold;r.cargoCredits=8;r.robbed=true;ESTATE.advanceRunner(G,r,100);ESTATE.finishRunner(G,r);ESTATE.tick(G,.01,castleDmg);return G.p.gold===gold+8&&r.cargoCredits===16&&!r.robbed&&!r.settled&&r.phase==='approach'&&ESTATE.economy(G,true).workers===1;},
  estateTheftAudit: function(food){estateFixture(3);G.estate.ai=1e6;G.estate.p.food=G.estate.e.food=0;ESTATE.buy(G,food?'food':'runner',false);var r=G.estate.runners[0];r.phase='return';r.x=.5;var T=window.CASTLE_ESTATE_TACTICS;T.recruit(G,'thief',true);var u=G.estate.units[0];u.x=.5;var beforeP=G.p.gold,beforeE=G.e.gold;T.pickpocket(G,u,.1,false);var state=JSON.stringify(G);render();var pure=state===JSON.stringify(G);r.phase='done';ESTATE.finishRunner(G,r);ESTATE.finishRunner(G,r);return {pure:pure,player:G.p.gold-beforeP,enemy:G.e.gold-beforeE,foodP:G.estate.p.food,foodE:G.estate.e.food,notice:G.estate.e.notice};},
  estateIncomeScene: function(time){launchEstateSegment(0);G.estate.ai=1e6;ESTATE.buy(G,'runner',true);ESTATE.tick(G,time,castleDmg);G.estate.segmentFlash=0;var before=JSON.stringify(G);render();return before===JSON.stringify(G)&&ESTATE.economy(G,true).workers===2;},
  estateEconomyAudit: function(stage,dt){launchEstateSegment(stage);G.estate.ai=1e6;G.estate.testSegment=stage===null?0:stage;G.p.gold=G.e.gold=0;var start=ESTATE.economy(G,true),earned=G.stats.goldEarned;for(var time=0;time<60-1e-8;time+=dt)ESTATE.tick(G,Math.min(dt,60-time),castleDmg);var before=JSON.stringify(G);render();var pure=before===JSON.stringify(G),bank=G.p.gold,repeat=G.estate.delivered;G.over=true;ESTATE.tick(G,20,castleDmg);return {start:start,end:ESTATE.economy(G,true),gold:bank,enemyGold:G.e.gold,earned:G.stats.goldEarned-earned,deliveries:repeat,count:G.estate.runners.length,pure:pure,frozen:G.p.gold===bank};},
  estateWorkforceAudit: function(){launchEstateSegment(3);G.estate.ai=1e6;G.estate.p.food=0;G.p.gold=100;var one=ESTATE.economy(G,true).workers,bought=ESTATE.buy(G,'runner',true),paid=G.p.gold,limit=!ESTATE.buy(G,'runner',true),food=ESTATE.buy(G,'food',true),duplicate=!ESTATE.buy(G,'food',true);ESTATE.tick(G,40,castleDmg);return {one:one,bought:bought,paid:paid,limit:limit,food:food,duplicate:duplicate,workers:ESTATE.economy(G,true).workers,foodStock:G.estate.p.food,count:G.estate.runners.length};},
  estateDetailScene: function(i){estateFixture(i);G.estate.ai=1e6;G.estate.segmentFlash=0;G.estate.ambient.enabled=false;var before=JSON.stringify(G);render();return before===JSON.stringify(G);},
  estateDeliveryAudit: function(stage,p,cap){estateFixture(stage);G.estate.ai=1e6;var bank=p?G.p:G.e;bank.gold=cap?9995:100;var earned=G.stats.goldEarned;ESTATE.buy(G,'runner',p);var r=G.estate.runners[0],paid=bank.gold;G.estate.segment=stage===10?0:10;ESTATE.finishRunner(G,r);var early=bank.gold===paid;var reward=0;ESTATE.advanceRunner(G,r,100);ESTATE.finishRunner(G,r,function(side,n){reward+=n;});var end=bank.gold;ESTATE.finishRunner(G,r,function(side,n){reward+=n;});return {early:early,paid:paid,end:end,duplicate:bank.gold===end,reward:reward,earned:G.stats.goldEarned-earned,notice:(p?G.estate.p:G.estate.e).deliveryCredit};},
  estateNeighbourScene: function(seed,time){estateFixture(2);G.estate.ambient={start:55,enabled:true,lampSeed:seed,kind:'car'};G.estate.tactics.clock=time;G.estate.segmentFlash=0;var before=JSON.stringify(G);render();return {pure:before===JSON.stringify(G),pose:ESTATE.neighbourhoodPose(G)};},
  estatePigeonScene: function(t){estateFixture(0);G.estate.ambient={start:50,enabled:true,lampSeed:1,kind:'pigeon'};G.estate.tactics.clock=50+t;G.estate.segmentFlash=0;var before=JSON.stringify(G);render();return {pure:before===JSON.stringify(G),pose:ESTATE.pigeonPose(G),car:ESTATE.ambientPose(G).visible};},
  estateStreetGagScene: function(kind,t,enabled){estateFixture(0);G.estate.ambient={start:50,enabled:enabled!==false,lampSeed:2,kind:kind};G.estate.tactics.clock=50+t;G.estate.segmentFlash=0;var before=JSON.stringify(G);render();return {pure:before===JSON.stringify(G),pose:ESTATE.streetGagPose(G),car:ESTATE.ambientPose(G).visible,pigeon:ESTATE.pigeonPose(G).visible};},
  estateEntryScene: function(p,time){estateFixture(0);G.estate.ai=1e6;ESTATE.buy(G,'dres',p);var u=G.estate.units[0];u.x=p?.809:.191;window.CASTLE_ESTATE_TACTICS.tick(G,time,castleDmg);var before=JSON.stringify(G);render();return {pure:before===JSON.stringify(G),inside:u.inside,returning:!!u.returning,hits:u.entryHits};},
  estatePlasterScene: function(){estateFixture(0);G.estate.ai=1e6;G.e.hp=G.e.max*.55;G.estate.bottles.push({isP:true,item:ESTATE.choices[1],t:1,duration:1});ESTATE.tick(G,1/30,castleDmg);var triggered=G.estate.e.plasterT===.7;ESTATE.tick(G,.25,castleDmg);var before=JSON.stringify(G);render();var pure=before===JSON.stringify(G);ESTATE.tick(G,.8,castleDmg);return {triggered:triggered,pure:pure,expired:G.estate.e.plasterT===0};},
  photoReactionScene: function(p,hit){estateFixture(4);var img=document.createElement('canvas');img.width=img.height=320;var cx=img.getContext('2d');cx.fillStyle='#c78e6e';cx.beginPath();cx.ellipse(160,160,115,148,0,0,Math.PI*2);cx.fill();cx.fillStyle='#40342f';cx.fillRect(105,116,27,10);cx.fillRect(191,116,27,10);cx.fillStyle='#823c44';cx.fillRect(142,218,40,8);img.faceRig={version:1,mouth:{x:162/320,y:222/320},method:'manual'};var oldP=PLAYER_CREST,oldE=ENEMY_CREST;if(p)PLAYER_CREST=img;else ENEMY_CREST=img;var st=G.estate[p?'p':'e'];ESTATE.buy(G,'wine',p);st.action.t=.6;st.hitReactT=hit?.36:0;st.hitReactPower=1;var before=JSON.stringify(G.estate);render();var pure=before===JSON.stringify(G.estate);PLAYER_CREST=oldP;ENEMY_CREST=oldE;return pure;},
  estateMobileLayout: function(){estateFixture(7);render();var ground=G.GY;return {ground:ground,creditsBottom:ground+44,hintBottom:ground+55,controlsTop:H-50,roof:ground-ESTATE.baseLayout(G.p,ground).h,height:H};},
  portraitAudit: function(){
    var src=document.createElement('canvas');src.width=400;src.height=800;var ctx=src.getContext('2d');ctx.fillStyle='#193455';ctx.fillRect(0,0,400,800);ctx.fillStyle='#c47e60';ctx.fillRect(130,100,140,200);
    var state={turns:0,zoom:2,x:0,y:320},out=portraitCutout(src,state),p=out.getContext('2d'),tr=portraitTransform(src,1,4,9999,-9999);
    var center=Array.from(p.getImageData(160,160,1,1).data),corner=p.getImageData(0,0,1,1).data[3];
    var before=PLAYER_CREST;confirmPortrait(src,{x:130,y:100,width:140,height:200});var modal=document.getElementById('portraitEditor'),preview=modal.children[0],controls=modal.children[1],slider=controls.children[1];preview.getBoundingClientRect=function(){return {left:0,top:0,width:320,height:320};};
    function pointer(type,id,x,y){preview.dispatchEvent({type:type,pointerId:id,clientX:x,clientY:y,preventDefault:function(){}});}
    var zoomBefore=Number(slider.value);pointer('pointerdown',1,100,160);pointer('pointerdown',2,200,160);pointer('pointermove',2,240,160);var pinched=Number(slider.value)>zoomBefore;pointer('pointercancel',2,240,160);pointer('pointermove',1,120,170);pointer('pointerup',1,120,170);
    slider.value='3';slider.oninput();controls.children[2].onclick();controls.children[5].onclick();pointer('pointerdown',3,170,230);var marked=controls.children[5].getAttribute('aria-pressed')==='false';controls.children[6].onclick();controls.children[4].onclick();
    var old=localStorage.getItem('castleCalamityRigP');localStorage.setItem('castleCalamityRigP',JSON.stringify({version:1,mouth:{x:.55,y:.72},method:'manual'}));var loaded={};restoreFaceRig(loaded,true);var restored=loaded.faceRig.mouth.x===.55;if(old)localStorage.setItem('castleCalamityRigP',old);else localStorage.removeItem('castleCalamityRigP');
    return {center:center,corner:corner,bounded:Math.abs(tr.x)<=1120&&Math.abs(tr.y)<=480,cancelled:PLAYER_CREST===before,pinched:pinched,released:preview.captures.size===0,marked:marked,restored:restored};
  },
  estateTouchAudit: function(){
    buildLevelSelect();var launch=document.getElementById('estateLaunch');
    var point={clientX:40,clientY:40},start={touches:[point]},end={changedTouches:[point],cancelable:true,preventDefault:function(){}};
    launch.dispatchEvent(Object.assign({type:'touchstart'},start));launch.dispatchEvent(Object.assign({type:'touchend'},end));
    var started=ESTATE.active(G);G.p.gold=200;
    var card=document.getElementById('estate_marian');card.dispatchEvent(Object.assign({type:'touchstart'},start));card.dispatchEvent(Object.assign({type:'touchend'},end));
    var purchased=G.estate.units.length===1&&G.p.gold===180;
    card.dispatchEvent({type:'click',detail:1});var once=G.estate.units.length===1;
    var b=document.createElement('button'),calls=0;window.CASTLE_ESTATE_INPUT.bindTap(b,function(){calls++;});
    b.dispatchEvent(Object.assign({type:'touchstart'},start));b.dispatchEvent({type:'touchmove',touches:[{clientX:80,clientY:40}]});b.dispatchEvent(Object.assign({type:'touchend'},end));b.dispatchEvent({type:'click',detail:1});var swipe=calls===0;
    b.dispatchEvent(Object.assign({type:'touchstart'},start));b.dispatchEvent({type:'touchcancel'});b.dispatchEvent(Object.assign({type:'touchend'},end));var cancelled=calls===0;
    b.dispatchEvent({type:'click',detail:0});var keyboard=calls===1;
    b.dispatchEvent(Object.assign({type:'touchstart'},start));b.dispatchEvent(Object.assign({type:'touchend'},end));b.dispatchEvent({type:'click',detail:1});var deduplicated=calls===2;
    b.dispatchEvent({type:'touchstart',touches:[point,point]});b.dispatchEvent(Object.assign({type:'touchend'},end));var multitouch=calls===2;
    b.disabled=true;b.dispatchEvent({type:'click',detail:0});
    return {started:started,purchased:purchased,once:once,swipe:swipe,cancelled:cancelled,keyboard:keyboard,disabled:calls===2,deduplicated:deduplicated,multitouch:multitouch};
  },
  estateMusicScene: function(){estateFixture(7);G.estate.ai=1e6;ESTATE.buy(G,'musician',true);G.estate.tactics.p=0;ESTATE.buy(G,'bat',true);ESTATE.buy(G,'bat',false);G.estate.units.forEach(function(u,i){u.x=[.43,.49,.54][i];u.wind=100;});window.CASTLE_ESTATE_TACTICS.tick(G,.3,castleDmg);const before=JSON.stringify(G.estate);render();return {pure:before===JSON.stringify(G.estate),playing:G.estate.units[0].performing,disrupted:G.estate.units[2].disrupted};},
  estateWearScene: function(ratio,p,night){estateFixture(night?9:3);var c=p?G.p:G.e;c.hp=c.max*ratio;G.estate.segmentFlash=0;var before=JSON.stringify(G);render();return {pure:before===JSON.stringify(G),stage:ESTATE.facadeCondition(c).stage,fatigue:ESTATE.residentFatigue(G,p),collapse:c.collapseT,holes:c.holes.length,fires:c.fires.length,rubble:c.rubble.length};},
  estateDeliveryScene: function(index,q){estateFixture(index);G.estate.ai=1e6;ESTATE.buy(G,"runner",true);var r=G.estate.runners[0];ESTATE.tick(G,r.duration*q,castleDmg);render();return {phase:r.phase,open:ESTATE.doorOpen(G),x:r.x,y:r.y,target:ESTATE.runnerTarget(G,r),door:ESTATE.serviceDoor(G)};},
  estateWeatherAudit: function(){estateFixture(3);var button=document.getElementById('btnEstateRain'),off=!G.estate.rain,visible=button.style.display!=='none',disabled=button.disabled;G.estate.weather={seed:42,phase:'warning',kind:'ice',left:.01};ESTATE.tick(G,.1,castleDmg);updateEstateWeatherUI();var on=G.estate.ice&&!G.estate.rain&&button.textContent.indexOf('GOŁOLEDŹ')>=0;PAUSED=true;var old=JSON.stringify(G.estate.weather);advanceSimulation(.1);var paused=old===JSON.stringify(G.estate.weather);PAUSED=false;G.over=true;ESTATE.tick(G,.1,castleDmg);var ended=old===JSON.stringify(G.estate.weather);G.over=false;launchTestLevel('modern',0);return {off:off,visible:visible,on:on,paused:paused,disabled:disabled,ended:ended,hidden:button.style.display==='none'};},
  estateRainScene: function(ice){estateFixture(3);G.estate.weather=null;G.estate.rain=!ice;G.estate.ice=!!ice;G.estate.ai=1e6;ESTATE.buy(G,'thief',true);var u=G.estate.units[0];u.x=.5;u.lane=1;u.moving=true;window.CASTLE_ESTATE_TACTICS.tick(G,.3,castleDmg);G.estate.time=3;var before=JSON.stringify(G.estate);render();return {pure:before===JSON.stringify(G.estate),slip:u.slip>0};},
  estateAmbientScene: function(time){estateFixture(8);G.estate.ambient={start:50,enabled:true,lampSeed:0};G.estate.tactics.clock=time;G.estate.segmentFlash=0;var before=JSON.stringify(G);render();return before===JSON.stringify(G);},
  estateAmbientAudit: function(){estateFixture(8);G.estate.ambient={start:50,enabled:true,lampSeed:0};function at(t){G.estate.tactics.clock=t;return ESTATE.ambientPose(G);}var off=at(2).light===0,on=at(8).light===1,entry=at(50).approach===0,bump=at(54.1).tilt!==0,back=at(60).approach<at(56).approach,exit=!at(62).visible;return off&&on&&entry&&bump&&back&&exit;},
  pauseTapAudit: function(){launchTestLevel('medieval',0);var veil=document.getElementById('pause');togglePause();var stopped=PAUSED&&veil.style.display==='flex';veil.dispatchEvent({type:'click'});var resumed=!PAUSED&&veil.style.display==='none';veil.dispatchEvent({type:'click'});var tapResult={stopped:stopped,resumed:resumed,stays:!PAUSED};G=null;endTestSession();return tapResult;},
  estateSnackLabel: function(){estateFixture(8);ESTATE.updateCards(document,G,'pl',false);return document.getElementById('estate_name_food').textContent;},
  estateLightingScene: function(time){estateFixture(9);G.estate.time=time;var before=JSON.stringify(G.estate);render();render();return before===JSON.stringify(G.estate);},
  estateNewSquadScene: function(){estateFixture(9);G.estate.ai=1e6;var ids=window.CASTLE_ESTATE_TACTICS.roster(9);ids.forEach(function(id,i){G.estate.tactics.p=0;ESTATE.buy(G,id,true);var u=G.estate.units[G.estate.units.length-1];u.x=.30+i*.13;u.walk=i;u.moving=true;});render();return G.estate.units.map(function(u){return u.kind;});},
  estateRaidScene: function(){estateFixture(4);G.estate.ai=1e6;[true,false].forEach(function(p){ESTATE.buy(G,'bike',p);G.estate.units[G.estate.units.length-1].x=p?.809:.191;});window.CASTLE_ESTATE_TACTICS.tick(G,2.2,castleDmg);render();return G.estate.units.every(function(u){return u.returning&&u.loot===33&&!u.retreat;});},
  estateDeckAudit: function(){estateFixture(0);var results=[];for(var i=0;i<12;i++){ESTATE.setSegment(G,i,true);ESTATE.updateCards(document,G,LANG,false);var row=document.getElementById("cds"),cards=Array.from(row.children);results.push({stage:i,expected:ESTATE.availableChoices(G).map(function(c){return 'estate_'+c.id;}),actual:cards.map(function(c){return c.id;}),keys:cards.map(function(c){return c.dataset.hotkey;})});}return results;},
  estateRouteAudit: function(){
    var aligned=true,finished=true;
    for(var stage=0;stage<12;stage++)for(var p of [true,false]){estateFixture(stage);G.estate.ai=1e6;ESTATE.buy(G,"runner",p);var r=G.estate.runners[0],gold=(p?G.p:G.e).gold;ESTATE.tick(G,r.duration*.44,castleDmg);var d=ESTATE.serviceDoor(G);aligned=aligned&&r.phase==='enter'&&r.x*G.W>=d.x&&r.x*G.W<=d.x+d.w&&Math.abs(r.y*G.GY-d.y)<d.h&&ESTATE.doorOpen(G)>.9;ESTATE.tick(G,r.duration*.57,castleDmg);finished=finished&&G.estate.runners.length===1&&(p?G.p:G.e).gold>gold;}
    estateFixture(null);G.estate.runners=[];G.estate.ai=1e6;ESTATE.setSegment(G,1,false);G.estate.time=27.8;ESTATE.buy(G,"runner",true);var moving=G.estate.runners[0];ESTATE.tick(G,.1,castleDmg);var before=moving.x;ESTATE.tick(G,.2,castleDmg);var reroute=G.estate.segment===2&&moving.routeSegment===2&&Math.abs(moving.x-before)<.035;
    estateFixture(null);G.estate.runners=[];ESTATE.setSegment(G,1,false);G.estate.ai=1e6;ESTATE.buy(G,"runner",true);var crossing=G.estate.runners[0];ESTATE.tick(G,crossing.duration*.44,castleDmg);G.estate.time=27.99;ESTATE.tick(G,.05,castleDmg);var held=G.estate.segment===1&&G.estate.pendingSegment===2;for(var j=0;j<80;j++)ESTATE.tick(G,.05,castleDmg);var resumed=G.estate.segment===2&&crossing.phase==='return';
    return {aligned:aligned,finished:finished,reroute:reroute,held:held,resumed:resumed};
  },
  estateSurrender: function(p,seconds){
    estateFixture(4);G.estate.ai=1e6;ESTATE.buy(G,"dres",true);ESTATE.buy(G,"dres",false);
    var loser=p?G.p:G.e;castleDmg(loser,loser.hp,0,0,{estate:true});
    for(var t=0;t<seconds;t+=.05)tick(.05);
    render();var pose=ESTATE.surrenderPose(G,p),other=ESTATE.surrenderPose(G,!p);
    var result={over:G.over,drop:pose.drop,flag:pose.flag,winnerStanding:other.drop===0&&!other.flag,collapse:loser.collapseT,holes:loser.holes.length,rubble:loser.rubble.length,fires:loser.fires.length,effects:G.smoke.length+G.sparks.length+G.dust.length,shots:G.estate.bottles.length+G.estate.shots.length};
    showEnd(!p);result.message=document.getElementById("em").textContent;result.stats=document.getElementById("stats").innerHTML;return result;
  },
  estateGeometryAudit: function(){
    estateFixture(1);
    var p=ESTATE.baseLayout(G.p,G.GY),e=ESTATE.baseLayout(G.e,G.GY);
    var aim=ESTATE.anchor(G,false,false),faceY=G.GY-e.h*139/260;
    return {gap:e.x-(p.x+p.w),width:W,aimMatchesFace:Math.abs(aim.y-faceY)<.01&&Math.abs(aim.x-e.x-e.w/2)<.01};
  },
  estateCombatScene: function(){
    estateFixture(4);G.estate.ai=1e6;
    var tactics=window.CASTLE_ESTATE_TACTICS;
    [true,false].forEach(function(p){["dres","bike","neighbor"].forEach(function(id,i){G.estate.tactics[p?"p":"e"]=0;ESTATE.buy(G,id,p);var u=G.estate.units[G.estate.units.length-1];u.x=p?.47-i*.064:.53+i*.064;u.walk=i+1;u.moving=true;});});
    ESTATE.tick(G,.35,castleDmg);render();
    return {count:G.estate.units.length,cards:ESTATE.availableChoices(G).length};
  },
  estateTacticsIntegration: function(){
    estateFixture(6);G.estate.ai=1e6;buyEstateItem("bat");var u=G.estate.units[0];u.hp=50;ESTATE.eat(G,true);var pizza=u.hp===75;
    var n=G.estate.units.length;PAUSED=true;var paused=!buyEstateItem("bike")&&G.estate.units.length===n;PAUSED=false;
    ESTATE.setSegment(G,10,true);var reset=G.estate.units.length===0&&G.estate.shots.length===0;
    ESTATE.buy(G,"runner",true);var gold=G.p.gold;ESTATE.tick(G,10,castleDmg);var express=G.p.gold===gold+28;
    estateFixture(null);var t=0;for(;t<240&&!G.over;t+=.1){G.T+=.1;tick(.1);}var idleLoses=G.over&&G.p.hp===0;
    return {pizza:pizza,paused:paused,reset:reset,express:express,idleLoses:idleLoses};
  },
  estateIsolationAudit: function(){
    endTestSession();var before=JSON.stringify(CAMPAIGN_STATE),era=ACTIVE_ERA_ID;
    estateFixture(null);showEnd(true);G=null;endTestSession();
    return before===JSON.stringify(CAMPAIGN_STATE)&&era===ACTIVE_ERA_ID&&LV===ERA_LEVELS[era];
  },
  estatePaletteAudit: function(){
    estateFixture(0);var day=!ESTATE.scenePalette(G).night;
    estateFixture(11);return day&&ESTATE.scenePalette(G).night===true;
  },
  estateAudit: function(){
    estateFixture(0);var special=ESTATE.active(G)&&G.trees.length===0&&G.rocks.length===0;G.estate.ai=1e6;G.p.gold=200;
    var bought=buyEstateItem("wine"),cost=G.p.gold===175,blocked=!buyEstateItem("beer");
    ESTATE.tick(G,.8,castleDmg);var waits=G.estate.bottles.length===0;
    ESTATE.tick(G,.39,castleDmg);var released=G.estate.bottles.length===1;
    var hp=G.e.hp;ESTATE.tick(G,1.5,castleDmg);var damage=G.e.hp===hp-120;
    G.p.gold=100;ESTATE.buy(G,"runner",true);ESTATE.buy(G,"runner",true);var limit=!ESTATE.buy(G,"runner",true);var gold=G.p.gold;
    ESTATE.tick(G,15.01,castleDmg);var delivered=G.p.gold===gold+32&&G.estate.delivered===2&&G.estate.runners.length===2&&G.estate.p.bottles>=4;
    PAUSED=true;var paused=!buyEstateItem("beer");PAUSED=false;G.p.gold=0;var poor=!buyEstateItem("beer");
    G.p.gold=100;var pc=0,ec=0,oldP=PLAYER_CREST,oldE=ENEMY_CREST,oldDraw=drawCrestImageContained;
    PLAYER_CREST={side:"p"};ENEMY_CREST={side:"e"};drawCrestImageContained=function(ctx,img){if(img.side==="p")pc++;else ec++;};render();PLAYER_CREST=oldP;ENEMY_CREST=oldE;drawCrestImageContained=oldDraw;
    ESTATE.setSegment(G,3,true);G.estate.p.food=0;G.estate.p.stamina=10;var foodOrdered=ESTATE.buy(G,"food",true);ESTATE.tick(G,9,castleDmg);var stocked=G.estate.p.food>0,foodEaten=stocked&&ESTATE.buy(G,"food",true),food=foodOrdered&&stocked&&foodEaten&&G.estate.p.stamina>10;
    var noSpells=Object.keys(abilityCooldowns).length===0;castAbility("freeze");noSpells=noSpells&&!G.freezeField;
    G.estate.ai=0;G.e.gold=100;ESTATE.tick(G,.02,castleDmg);var ai=!!G.estate.e.action;
    var isolatedArmy=G.units.length===0&&G.estate.units.some(function(u){return !u.isP;});
    var platform=true;["modern","orbital"].forEach(function(era){launchTestLevel(era,2);G.p.gold=999;var u=spawnUnit(era==="modern"?"fieldgun":"railgun",true);var x=u.x,y=u.y;doCannon(u,.02);platform=platform&&u.x===x&&u.y===y;});
    return {special:special,bought:bought,cost:cost,blocked:blocked,waits:waits,released:released,damage:damage,limit:limit,delivered:delivered,food:food,paused:paused,poor:poor,faces:pc===1&&ec===1,noSpells:noSpells,ai:ai,isolatedArmy:isolatedArmy,platform:platform};
  },
  estateScene: function(){estateFixture(0);G.p.gold=200;G.estate.ai=1e6;buyEstateItem("runner");ESTATE.buy(G,"runner",false);ESTATE.tick(G,7.8,castleDmg);buyEstateItem("wine");ESTATE.buy(G,"vodka",false);ESTATE.tick(G,.6,castleDmg);G.e.hp=790;render();},
  estateExpressionScene: function(kind){estateFixture(0);G.estate.ai=1e6;if(kind==="drink"){G.p.gold=200;buyEstateItem("wine");ESTATE.tick(G,.56,castleDmg);}else{G.estate.e.hitReactT=.36;G.estate.e.hitReactPower=1.35;G.estate.impacts=[{x:G.W-G.e.w*.48,y:G.GY-G.e.h*.50,t:.16,col:"#a9d5db",power:1.35}];}render();return {kind:kind,action:G.estate.p.action&&G.estate.p.action.t,hit:G.estate.e.hitReactT};},
  estateSegmentScene: function(i){estateFixture(i);G.estate.ai=1e6;G.e.hp=G.e.max*.72;if(i>=3){G.estate.p.stamina=48;G.estate.p.food=1;}if(i>=6)G.estate.p.combo=3;render();var seg=ESTATE.segments[i];return {index:i,id:seg.id,prop:seg.prop,food:!!seg.food,brawlers:seg.brawlers,stamina:G.estate.p.stamina,bottles:G.estate.p.bottles};},
  estateStageFlow: function(){
    function press(id){document.getElementById(id).onclick();}
    var out={};
    launchEstateSegment(4);showEnd(false);press('eb1');out.retry=G.estate.testSegment;out.fresh=!G.over&&G.p.hp===G.p.max&&G.e.hp===G.e.max;
    showEnd(true);out.nextLabel=document.getElementById('eb1').textContent;press('eb1');out.next=G.estate.testSegment;
    launchEstateSegment(11);showEnd(true);out.lastLabel=document.getElementById('eb1').textContent;
    launchTestLevel('modern',0);out.left=!G.estate||!ESTATE.active(G);
    launchEstateSegment(null);out.chapter=G.estate.testSegment;G=null;endTestSession();return out;
  },
  estateStageStart: function(i){launchEstateSegment(i);return {pMax:G.p.max,eMax:G.e.max,pHp:G.p.hp,eHp:G.e.hp,pGold:G.p.gold,eGold:G.e.gold,pB:G.estate.p.bottles,eB:G.estate.e.bottles,income:ESTATE.income(G)};},
  estateLeave: function(){G=null;endTestSession();},
  estateBottlesOnly: function(i){
    var old=Math.random,s=7919*(i+3)+13;Math.random=function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296;};
    launchEstateSegment(i);G.tutorialMode=false;var t=0;
    for(;t<300&&!G.over;t+=1/30){tick(1/30);
      if(G.estate.p.stamina<30&&G.estate.p.food>0)ESTATE.eat(G,true);
      ['runner','vodka','wine','beer'].forEach(function(id){if(ESTATE.status(G,id,true).ok&&(id!=='runner'||G.estate.p.bottles<2))buyEstateItem(id);});}
    Math.random=old;var res={over:G.over,won:G.e.hp<=0,seconds:t};G=null;endTestSession();return res;
  },
  estateCardLabel: function(){launchEstateSegment(0);G.p.gold=0;ESTATE.updateCards(document,G,'pl',false);return Array.from(document.getElementById('cds').children).map(function(c){return document.getElementById('estate_state_'+c.id.replace('estate_','')).textContent;});},
  estateSegmentLock: function(i){estateFixture(i);G.estate.ai=1e6;var before=G.estate.segment;ESTATE.tick(G,45,castleDmg);return {before:before,after:G.estate.segment,visual:ESTATE.currentVisual()};},
  estateBattle: function(strategy,limit,rain){estateFixture(null);G.estate.weather=rain?null:window.CASTLE_ESTATE_TACTICS.weatherInit(42);G.estate.rain=rain===true;G.estate.ice=rain==='ice';var t=0;for(;t<(limit||240)&&!G.over;t+=.05){if(ESTATE.status(G,"runner",true).ok&&G.estate.p.bottles<3)buyEstateItem("runner");if(G.estate.segment>=3&&G.estate.p.stamina<52&&ESTATE.status(G,"food",true).ok)buyEstateItem("food");if(G.estate.p.stamina<30&&G.estate.p.food>0)ESTATE.eat(G,true);if(strategy==="mixed"){var own=G.estate.units.filter(function(u){return u.isP&&window.CASTLE_ESTATE_TACTICS.active(u);}),foes=G.estate.units.filter(function(u){return !u.isP&&window.CASTLE_ESTATE_TACTICS.active(u);}),deck=window.CASTLE_ESTATE_TACTICS.roster(G.estate.segment),unit=own.length===0?deck[0]:foes.some(function(u){return window.CASTLE_ESTATE_TACTICS.archetype(u.kind)==="front";})&&deck.includes("neighbor")?"neighbor":deck[1]||deck[0];if(own.length>=2&&deck.includes("musician")&&!own.some(function(u){return u.kind==="musician";}))unit="musician";else if(deck.includes("boxer")&&foes.some(function(u){return window.CASTLE_ESTATE_TACTICS.archetype(u.kind)==="ranged";}))unit="boxer";if(own.length<3&&ESTATE.status(G,unit,true).ok)buyEstateItem(unit);}var id=["vodka","wine","beer"].find(function(k){return ESTATE.status(G,k,true).ok;});if(id)buyEstateItem(id);G.T+=.05;tick(.05);}return {seconds:t,won:G.e.hp===0,over:G.over,finite:isFinite(G.p.hp)&&isFinite(G.e.hp),segment:G.estate.segment,recruited:G.stats.unitsSpawned,kills:G.stats.kills,hp:G.p.hp};},
  crestProductionAudit: function(){
    return {
      heicWithoutMime:isLikelyCrestFile({name:"IMG_2048.HEIC",type:""}),
      jpegWithMime:isLikelyCrestFile({name:"camera-upload",type:"image/jpeg"}),
      rejectsText:!isLikelyCrestFile({name:"notes.txt",type:"text/plain"}),
      maxBytes:CREST_MAX_FILE_SIZE
    };
  },
  nextRulesAudit: function(){
    var coherent=true,total=0;ERA_ORDER.forEach(function(id){total+=ERA_LEVELS[id].length;});
    NEXT.ids.forEach(function(era){ERA_LEVELS[era].forEach(function(l){[l.ul,l.ai].forEach(function(deck){if(deck.length>8)coherent=false;deck.forEach(function(k){if(k!=="drwal"&&k!=="mason"&&UD[k].nextEra!==era)coherent=false;});});});});
    G=null;endTestSession();var before=JSON.stringify(CAMPAIGN_STATE),healing=true,ammo=true,helpers=true,names=true;
    NEXT.ids.forEach(function(era){
      launchTestLevel(era,2);G.units=[];G.p.gold=9999;G.gagShown=true;
      var medic=this.addUnit(era==="modern"?"combatmedic":"biomedic",true,W*.4),ally=this.addUnit(era==="modern"?"assault":"sentinel",true,W*.4+20);ally.hp-=40;var hp=ally.hp;tick(.02);healing=healing&&ally.hp>hp;
      G.projs=[];var gun=this.addUnit(era==="modern"?"fieldgun":"railgun",true);gun.acd=0;var shots=gun.shotsLeft;doCannon(gun,0);ammo=ammo&&gun.shotsLeft===shots-1&&G.projs.length>0;
      ["drwal","mason"].forEach(function(k){helpers=helpers&&!!NEXT.supportName(k,era,"pl");paintIconOn(CT,k,56,56);names=names&&unitDisplayName(k)===NEXT.supportName(k,era,LANG);});render();
    },this);
    G=null;endTestSession();var restored=JSON.stringify(CAMPAIGN_STATE)===before;
    var saved=JSON.stringify(CAMPAIGN_STATE),unlock=true;
    ["electric","modern"].forEach(function(id){ensureCampaignEra(id).completed={};});
    unlock=unlock&&!isEraUnlocked("modern")&&!isEraUnlocked("orbital");
    ERA_LEVELS.electric.forEach(function(l){ensureCampaignEra("electric").completed[String(l.id)]=true;});unlock=unlock&&isEraUnlocked("modern")&&!isEraUnlocked("orbital");
    ERA_LEVELS.modern.forEach(function(l){ensureCampaignEra("modern").completed[String(l.id)]=true;});unlock=unlock&&isEraUnlocked("orbital");
    CAMPAIGN_STATE=JSON.parse(saved);bindCampaignEra(ACTIVE_ERA_ID);
    return {eras:ERA_ORDER.length,total:total,coherent:coherent,healing:healing,ammo:ammo,helpers:helpers,names:names,unlock:unlock,restored:restored,counters:UNIT_COUNTERS.plasma.sentinel>1&&UNIT_COUNTERS.assault.carbine>1};
  },

  eraCrestAudit: function(){
    var oldP=PLAYER_CREST,oldE=ENEMY_CREST,original=drawCrestImageContained,calls=[];
    PLAYER_CREST={test:"player"};ENEMY_CREST={test:"enemy"};
    drawCrestImageContained=function(ctx,img,x,y,w,h){calls.push({side:img.test,w:w,h:h});return true;};
    var results=[];
    try{for(var ei=1;ei<ERA_ORDER.length;ei++){
      launchTestLevel(ERA_ORDER[ei],0);calls=[];render();
      results.push(calls.length===2&&calls[0].side==="player"&&calls[1].side==="enemy"&&calls.every(function(c){return c.w>0&&c.h>0;}));
    }}finally{drawCrestImageContained=original;PLAYER_CREST=oldP;ENEMY_CREST=oldE;G=null;endTestSession();}
    return results.every(Boolean);
  },
  regression71: function(){
    load(11);G.units=[];G.projs=[];
    var u=this.addUnit("warrior",true,W*.4),v=this.addUnit("warrior",false,W*.4+uRange(u)*2);
    u.tgt=v;u.state="fight";u.acd=0;var hp=v.hp;doFight(u,.02);var noRemoteDamage=v.hp===hp;
    var before=JSON.stringify(CAMPAIGN_STATE),era=ACTIVE_ERA_ID;
    launchTestLevel("electric",3);var opened=G.eraId==="electric"&&LI===3;
    var reward=recordCampaignWin(3,1);saveProgress(99);endTestSession();
    return {noRemoteDamage:noRemoteDamage,opened:opened,isolated:reward===0&&JSON.stringify(CAMPAIGN_STATE)===before&&ACTIVE_ERA_ID===era};
  },
  viewport: function(w,h,dpr,safe,offsetLeft,offsetTop){
    window.innerWidth=w; window.innerHeight=h; window.devicePixelRatio=dpr||1;
    window.__CASTLE_SAFE_AREA__=safe||{top:0,right:0,bottom:0,left:0};
    if(window.visualViewport){window.visualViewport.width=w;window.visualViewport.height=h;window.visualViewport.offsetLeft=offsetLeft||0;window.visualViewport.offsetTop=offsetTop||0;}
    document.documentElement.clientWidth=w;document.documentElement.clientHeight=h;
    rsz(true);repositionWorld();
    return {W:W,H:H,canvasLeft:parseFloat(CV.style.left)||0,canvasTop:parseFloat(CV.style.top)||0,canvasWidth:parseFloat(CV.style.width)||0,canvasHeight:parseFloat(CV.style.height)||0,view:VIEWPORT};
  },
  load: function(i){load(i);},
  render: function(){render();},
  intro: function(t){
    INTRO_ACTIVE=true;INTRO_T=t;INTRO_LAST=performance.now()/1000;INTRO_G=null;INTRO_CL=null;
    renderIntro();INTRO_ACTIVE=false;
  },
  state: function(){return {
    W:W,H:H,DPR:DPR,GY:GY,unitSize:getUnitDrawSize(),level:LI+1,
    lang:LANG,tutorialActive:TUTORIAL.active,tutorialStep:TUTORIAL.step,eraId:G&&G.eraId,
    archerRange:UD.archer.r,spearmanRange:UD.spearman.r,wizardRange:UD.wizard.r,
    firstMin:CONTENT.timing.firstMin,firstMax:CONTENT.timing.firstMax,
    nextMin:CONTENT.timing.nextMin,nextMax:CONTENT.timing.nextMax,
    freezeDuration:3.8,arrowRainWaves:3,gags:G&&G.gags?G.gags.length:0,introDuration:INTRO_DURATION
  };},
  faceCutoutAudit: function(){
    var src=document.createElement("canvas");src.width=320;src.height=220;
    var s=src.getContext("2d");s.fillStyle="#17305b";s.fillRect(0,0,320,220);
    s.fillStyle="#2c1711";s.beginPath();s.ellipse(160,76,49,63,0,0,Math.PI*2);s.fill();
    s.fillStyle="rgb(196,126,96)";s.beginPath();s.ellipse(160,91,40,51,0,0,Math.PI*2);s.fill();
    s.fillStyle="#f8f8f2";s.beginPath();s.arc(146,83,5,0,Math.PI*2);s.arc(174,83,5,0,Math.PI*2);s.fill();
    s.fillStyle="#2a1a16";s.beginPath();s.arc(146,83,2,0,Math.PI*2);s.arc(174,83,2,0,Math.PI*2);s.fill();
    var skinBox=detectFaceBySkin(src);
    var out=createFaceCutoutCanvas(src,{x:120,y:40,width:80,height:102}),o=out.getContext("2d");
    var corner=o.getImageData(0,0,1,1).data,edge=o.getImageData(7,96,1,1).data,center=o.getImageData(96,96,1,1).data;
    CT.clearRect(0,0,W,H);CT.fillStyle="#14213a";CT.fillRect(0,0,W,H);drawCrestImageContained(CT,out,W*.5-96,H*.5-96,192,192,0);
    return {width:out.width,height:out.height,cornerAlpha:corner[3],edgeAlpha:edge[3],centerAlpha:center[3],centerRGB:[center[0],center[1],center[2]],skinFound:!!skinBox,skinBox:skinBox};
  },
  fullscreenAudit: function(){
    var oldRequest=APP.requestFullscreen,oldWebkitRequest=APP.webkitRequestFullscreen;
    var oldExit=document.exitFullscreen,oldElement=document.fullscreenElement,oldStandalone=navigator.standalone;
    var oldHelp=showFullscreenHelp,requestCalls=0,exitCalls=0,helpCalls=0;
    navigator.standalone=false;document.fullscreenElement=null;
    APP.requestFullscreen=function(){requestCalls++;};APP.webkitRequestFullscreen=undefined;
    toggleGameFullscreen();
    document.fullscreenElement=APP;updateFullscreenUI();
    var activeLabel=document.getElementById("fullscreenMenuBtn").textContent;
    var activePressed=document.getElementById("btnFullscreen").getAttribute("aria-pressed");
    document.exitFullscreen=function(){exitCalls++;document.fullscreenElement=null;};
    toggleGameFullscreen();
    showFullscreenHelp=function(){helpCalls++;};APP.requestFullscreen=undefined;APP.webkitRequestFullscreen=undefined;
    document.fullscreenElement=null;requestGameFullscreen();
    APP.requestFullscreen=oldRequest;APP.webkitRequestFullscreen=oldWebkitRequest;
    document.exitFullscreen=oldExit;document.fullscreenElement=oldElement;navigator.standalone=oldStandalone;showFullscreenHelp=oldHelp;updateFullscreenUI();
    return {requestCalls:requestCalls,exitCalls:exitCalls,helpCalls:helpCalls,activeLabel:activeLabel,activePressed:activePressed};
  },
  abilityVisibilityAudit: function(){
    var oldEra=ACTIVE_ERA_ID,oldPack=ACTIVE_ERA_PACK,oldLevels=LV,oldLI=LI,oldElement=document.fullscreenElement;
    ACTIVE_ERA_ID="medieval";ACTIVE_ERA_PACK=ERA_REGISTRY.packs.medieval;LV=MEDIEVAL_LEVELS;
    var medieval=[];
    for(var i=0;i<5;i++){document.getElementById("abBar").children=[];load(i);medieval.push({level:i+1,count:document.getElementById("abBar").children.length,display:document.getElementById("abBar").style.display});}
    ACTIVE_ERA_ID="early-modern";ACTIVE_ERA_PACK=ERA_REGISTRY.packs["early-modern"];LV=EARLY_MODERN_LEVELS;document.getElementById("abBar").children=[];load(0);
    var eraTwo={count:document.getElementById("abBar").children.length,level:abilityCampaignLevel(),canCast:isAbilityUnlocked(ABILITIES.freeze)};
    document.fullscreenElement=APP;updateFullscreenUI();
    var fullscreenClass=APP.classList.contains("fullscreenMode");
    document.fullscreenElement=oldElement;ACTIVE_ERA_ID=oldEra;ACTIVE_ERA_PACK=oldPack;LV=oldLevels;LI=oldLI;updateFullscreenUI();
    return {medieval:medieval,eraTwo:eraTwo,fullscreenClass:fullscreenClass};
  },
  cardAvailabilityAudit: function(){
    if(ACTIVE_ERA_ID!=="medieval")switchEra("medieval",false);
    load(0);TUTORIAL.active=false;G.tutorialMode=true;G.p.gold=9999;G.units=[];buildCards();updHUD();
    var card=document.getElementById("cd_drwal"),badge=document.getElementById("cdstate_drwal");
    var initial={blocked:card.classList.contains("unitUnavailable"),aria:card.getAttribute("aria-disabled"),badge:badge.textContent};
    spawnUnit("drwal",true);spawnUnit("drwal",true);updHUD();
    var limited={blocked:card.classList.contains("unitUnavailable"),aria:card.getAttribute("aria-disabled"),badge:badge.textContent,reason:card.dataset.blockReason};
    G.units[0].state="dead";updHUD();
    var released={blocked:card.classList.contains("unitUnavailable"),aria:card.getAttribute("aria-disabled"),badge:badge.textContent};
    var warrior=document.getElementById("cd_warrior"),cost=effStat("warrior","c");
    G.p.gold=cost-.01;updHUD();
    var poor=warrior.classList.contains("unitUnavailable")&&warrior.dataset.blockReason==="funds";
    G.p.gold=cost;updHUD();var affordable=!warrior.classList.contains("unitUnavailable");
    spawnUnit("warrior",true);updHUD();var spent=warrior.classList.contains("unitUnavailable");
    G.p.gold=0;spawnUnit("drwal",true);var funds=unitCardAvailability("drwal",true).reason==="funds";
    return {initial:initial,limited:limited,released:released,poor:poor,affordable:affordable,spent:spent,funds:funds};
  },
  game: function(){return G;},
  clearUnits: function(){G.units=[];G.projs=[];G.gags=[];},
  addUnit: function(key,isP,x){
    var c=isP?G.p:G.e;c.gold=9999;spawnUnit(key,isP);
    var u=G.units[G.units.length-1];if(x!==undefined)u.x=x;u.y=G.GY;u.state="march";return u;
  },
  archerScene: function(){
    G.units=[];G.projs=[];
    var a=this.addUnit("archer",true,W*.43);a.state="fight";a.atkPhase=.72;a.tgt={x:W*.58,y:G.GY};
    var b=this.addUnit("archer",false,W*.57);b.state="fight";b.atkPhase=.72;b.tgt={x:W*.42,y:G.GY};
    refreshArcherAuras();
    render();return G.units.map(function(u){return !!u.archerAura;});
  },
  formationAura: function(){
    G.units=[];G.projs=[];this.addUnit("archer",true,W*.42);this.addUnit("archer",true,W*.46);
    refreshArcherAuras();render();return G.units.map(function(u){return !!u.archerAura;});
  },
  rangedShot: function(key,isP){
    G.units=[];G.projs=[];
    var shooter=this.addUnit(key,!!isP,isP?W*.38:W*.62);
    var target=this.addUnit("warrior",!isP,isP?W*.57:W*.43);
    target.x=shooter.x+(isP?1:-1)*uRange(shooter)*.8;shooter.state="fight";shooter.tgt=target;shooter.acd=0;doFight(shooter,0);
    var p=G.projs[0],ft=p.flightTime;
    return {type:p.type,vx:p.vx,vy:p.vy,grav:p.grav,ft:ft,endX:p.x+p.vx*ft,endY:p.y+p.vy*ft+.5*p.grav*ft*ft,targetX:target.x,targetY:target.y-22};
  },
  spearmanScene: function(isP){
    G.units=[];G.projs=[];
    var shooter=this.addUnit("spearman",!!isP,isP?W*.36:W*.64);
    var target=this.addUnit("warrior",!isP,isP?W*.58:W*.42);
    target.x=shooter.x+(isP?1:-1)*uRange(shooter)*.8;shooter.state="fight";shooter.tgt=target;shooter.acd=0;doFight(shooter,0);
    var p=G.projs[0],dt=.16;p.x+=p.vx*dt;p.y+=p.vy*dt+.5*p.grav*dt*dt;p.vy+=p.grav*dt;p.trail=[{x:p.x-p.vx*.09,y:p.y-p.vy*.09},{x:p.x-p.vx*.04,y:p.y-p.vy*.04}];
    shooter.atkPhase=.82;render();
    return {type:p.type,x:p.x,y:p.y,trail:p.trail.length,released:shooter.atkPhase>.35};
  },
  premiumUnitsScene: function(){
    load(7);G.units=[];G.projs=[];G.gags=[];G.T=7.4;
    var monk=this.addUnit("monk",true,W*.28);monk.vx=22;monk.step=1.1;monk.healPulse=.44;
    var mason=this.addUnit("mason",true,W*.39);mason.state="quarry";mason.vx=0;mason.atkPhase=.72;
    var golem=this.addUnit("golem",true,W*.50);golem.vx=18;golem.step=2.2;golem.atkPhase=.52;
    var wizard=this.addUnit("wizard",true,W*.61);wizard.vx=0;wizard.atkPhase=.64;
    var spear=this.addUnit("spearman",true,W*.72);spear.vx=24;spear.step=3.1;spear.atkPhase=.78;spear.throwRelease=.24;
    render();return {monk:monk.healPulse,mason:mason.atkPhase,golem:golem.atkPhase,wizard:wizard.atkPhase,spear:spear.throwRelease,count:G.units.length};
  },
  abilityScene: function(name){
    load(5);G.units=[];G.projs=[];G.gags=[];G.p.gold=9999;G.T=5.8;
    for(var i=0;i<4;i++){var p=this.addUnit(i%2?"archer":"warrior",true,W*(.28+i*.035));p.rallied=0;}
    for(var j=0;j<5;j++)this.addUnit(j%2?"pikeman":"warrior",false,W*(.61+j*.035));
    castAbility(name);
    if(G.arrowRainFx){
      G.arrowRainFx.life=1.72;
      var rains=G.projs.filter(function(p){return p.rain;});
      for(var r=0;r<rains.length;r++){
        rains[r].x=G.arrowRainFx.x1+(G.arrowRainFx.x2-G.arrowRainFx.x1)*(.08+(r%10)/11);
        rains[r].y=48+(r%10)*43+Math.floor(r/10)*15;
      }
    }
    if(G.freezeBurst)G.freezeBurst.life=.62;
    if(G.rallyFx)G.rallyFx.life=.72;
    render();return {arrow:!!G.arrowRainFx,freeze:!!G.freezeBurst,rally:!!G.rallyFx};
  },
  castleDamageAudit: function(){
    load(8);var c=G.e,stages=[];
    c.hp=c.max*.76;castleDmg(c,c.max*.02,c.x+c.w*.42,G.GY-c.h*.48);stages.push(c.damageStage);
    c.hp=c.max*.51;castleDmg(c,c.max*.02,c.x+c.w*.58,G.GY-c.h*.37);stages.push(c.damageStage);
    c.hp=c.max*.26;castleDmg(c,c.max*.02,c.x+c.w*.31,G.GY-c.h*.55);stages.push(c.damageStage);
    return {stages:stages,pulse:c.damagePulse,holes:c.holes.length};
  },
  castleDamageScene: function(){
    load(8);G.T=8.6;G.units=[];G.projs=[];G.gags=[];
    G.p.hp=G.p.max*.43;G.p.damageStage=2;G.p.damagePulse=.19;G.p.lastHitX=G.p.x+G.p.w*.67;G.p.lastHitY=G.GY-G.p.h*.48;
    G.e.hp=G.e.max*.18;G.e.damageStage=3;G.e.damagePulse=.25;G.e.lastHitX=G.e.x+G.e.w*.34;G.e.lastHitY=G.GY-G.e.h*.55;
    G.p.holes=[{x:G.p.x+G.p.w*.62,y:G.GY-G.p.h*.43,r:8,rot:.3,crackSeed:17}];
    G.e.holes=[{x:G.e.x+G.e.w*.36,y:G.GY-G.e.h*.50,r:11,rot:.7,crackSeed:29},{x:G.e.x+G.e.w*.68,y:G.GY-G.e.h*.30,r:7,rot:.2,crackSeed:41}];
    render();return {player:G.p.damageStage,enemy:G.e.damageStage};
  },
  projectileFxScene: function(){
    load(8);G.T=6.3;G.units=[];G.projs=[];G.gags=[];G.blasts=[];
    var types=["wizard","demonfire","crossbow","spearman","cannon"],kinds=[];
    for(var i=0;i<types.length;i++){
      var x=W*(.28+i*.11),y=G.GY-95-(i%2)*25,type=types[i];
      var p={type:type,x:x,y:y,vx:150,vy:-25,isP:true,spl:type==="cannon"?50:(type==="demonfire"?18:0),trail:[]};
      for(var t=0;t<8;t++)p.trail.push({x:x-55+t*6,y:y+15-t*2});
      G.projs.push(p);projectileImpactFX(p,x,G.GY-18,true);
    }
    for(var b=0;b<G.blasts.length;b++){G.blasts[b].life*=.62;G.blasts[b].r=G.blasts[b].mr*.72;kinds.push(G.blasts[b].impactKind);}
    render();return {kinds:kinds,projectiles:G.projs.length};
  },
  masonCycle: function(){
    load(6);G.p.gold=9999;G.units=[];
    spawnUnit("mason",true);spawnUnit("mason",true);spawnUnit("mason",true);
    var active=G.units.filter(function(u){return u.ud.mason&&u.isP&&u.state!=="dead";}).length;
    G.units=[];
    for(var i=0;i<9;i++)deliverStone(G.p,{state:"stoneReturn",vx:0,atkPhase:0});
    return {active:active,stage:G.p.buildStage,loads:G.p.buildLoads,max:G.p.max,base:G.p.baseMax};
  },
  masonWalkCycle: function(){
    load(6);G.tutorialMode=true;G.gagShown=true;G.p.gold=9999;G.units=[];
    spawnUnit("mason",true);
    for(var i=0;i<1100&&G.p.buildStage<1;i++)tick(.1);
    return {loads:G.p.buildLoads,stage:G.p.buildStage,active:G.units.filter(function(u){return u.ud.mason&&u.state!=="dead";}).length};
  },
  masonImmediateAudit: function(){
    load(6);G.tutorialMode=true;G.gagShown=true;G.p.gold=9999;G.units=[];G.p.hp=G.p.max-240;
    spawnUnit("mason",true);var m=G.units[0],before=G.p.hp;
    m.x=G.p.x+G.p.w+5;m.state="stoneReturn";m.carryStone=true;deliverStone(G.p,m);render();
    return {repair:G.p.hp-before,loads:G.p.buildLoads,trips:m.stoneTrips,state:m.state,pulse:G.p.buildPulse};
  },
  masonScene: function(){
    load(6);G.units=[];G.p.buildStage=3;G.p.buildLoads=0;G.p.max=Math.round(G.p.baseMax*1.225);G.p.hp=G.p.max;
    var m=this.addUnit("mason",true,W*.48);m.state="quarry";m.rockTarget=G.rocks[1];m.x=m.rockTarget.x;m.atkPhase=.9;
    render();return {rocks:G.rocks.length,stage:G.p.buildStage};
  },
  counter: function(attacker,target){return matchupMultiplier({key:attacker,ud:UD[attacker]},{key:target,ud:UD[target]});},
  aiAudit: function(){
    var oldRandom=Math.random;Math.random=function(){return .5;};
    function pick(idx){load(idx);G.e.gold=9999;G.units=[];return {profile:G.aiProfile,key:selectAiUnit()};}
    var result={defensive:pick(4),aggressive:pick(5),siege:pick(7),chaotic:pick(3),profiles:LV.map(function(l){return l.profile;})};
    Math.random=oldRandom;return result;
  },
  stressLevel: function(idx,seconds){
    load(idx);G.tutorialMode=false;G.gagShown=true;
    var roster=G.lv.ul,ri=0,steps=Math.round((seconds||60)*10),peakP=0,peakE=0,peakTotal=0,peakProjectiles=0,peakEffects=0;
    for(var i=0;i<steps&&!G.over;i++){
      if(i%20===0){var recruited=spawnUnit(roster[ri%roster.length],true);if(recruited)ri++;}
      tick(.1);
      peakP=Math.max(peakP,activeCombatCount(true));peakE=Math.max(peakE,activeCombatCount(false));
      peakTotal=Math.max(peakTotal,G.units.filter(function(u){return u.state!=="dead";}).length);
      peakProjectiles=Math.max(peakProjectiles,G.projs.length);
      peakEffects=Math.max(peakEffects,G.dust.length+G.sparks.length+G.smoke.length+G.embers.length+G.blasts.length);
    }
    var finite=isFinite(G.p.hp)&&isFinite(G.e.hp)&&G.units.every(function(u){return isFinite(u.x)&&isFinite(u.y)&&isFinite(u.hp);})&&G.projs.every(function(p){return isFinite(p.x)&&isFinite(p.y)&&isFinite(p.vx)&&isFinite(p.vy);});
    render();return {level:idx+1,finite:finite,units:G.units.length,profile:G.aiProfile,over:G.over,peakP:peakP,peakE:peakE,peakTotal:peakTotal,peakProjectiles:peakProjectiles,peakEffects:peakEffects,seconds:seconds||60};
  },
  armyFreedomAudit: function(){
    G=null;if(ACTIVE_ERA_ID!=="medieval")switchEra("medieval",false);load(11);G.tutorialMode=true;G.gagShown=true;G.units=[];G.projs=[];G.p.gold=99999;G.e.gold=99999;
    for(var i=0;i<14;i++){spawnUnit("warrior",true);spawnUnit("warrior",false);}
    var pCombat=activeCombatCount(true),eCombat=activeCombatCount(false),goldBefore=G.p.gold;
    var extra=spawnUnit("warrior",true),goldAfter=G.p.gold;
    for(var j=0;j<5;j++){spawnUnit("drwal",true);spawnUnit("drwal",false);}
    var pWorkers=G.units.filter(function(u){return u.isP&&u.ud.worker&&u.state!=="dead";}).length;
    var eWorkers=G.units.filter(function(u){return !u.isP&&u.ud.worker&&u.state!=="dead";}).length;
    return {pCombat:pCombat,eCombat:eCombat,pWorkers:pWorkers,eWorkers:eWorkers,extra:!!extra,spent:goldBefore-goldAfter,cost:UD.warrior.c,cardCap:MAX_BATTLE_CARDS};
  },
  balanceAudit: function(){
    function rows(levels){return levels.map(function(l){return {id:l.id,pH:l.pH,eH:l.eH,gm:l.gm,treeCap:l.treeCap,unitCap:l.unitCap,passiveP:l.passiveP,passiveE:l.passiveE};});}
    return {medieval:rows(MEDIEVAL_LEVELS),earlyModern:rows(EARLY_MODERN_LEVELS)};
  },
  humorScaleAudit: function(){
    return {human:humorousHumanScale(),soldier:getUnitDrawSize()/22,types:["policeman","flyingdesk","bathtub","cloudknight","moonjanitor","firemarshal","vacuumdemon","airdrop","runawaybanner","powderclerk"].filter(function(k){return !!GAG_MOTION[k];})};
  },
  introAudit: function(){var labels=[],original=CT.fillText;CT.fillText=function(text){labels.push(text);};try{this.intro(8.56);}finally{CT.fillText=original;}return {duration:INTRO_DURATION,noText:labels.length===0,renderer:renderIntro===renderIntroV44};},
  cannonScene: function(isP){
    G.units=[];G.projs=[];var c=isP?G.p:G.e;c.gold=9999;spawnUnit("cannon",!!isP);
    var u=G.units[G.units.length-1];u.acd=0;doCannon(u,0);
    var p=G.projs[0],t=p.flightTime*.48;
    p.trail=[];
    for(var i=0;i<16;i++){var tt=t*(i/16);p.trail.push({x:p.x+p.vx*tt,y:p.y+p.vy*tt+.5*p.grav*tt*tt});}
    p.x=p.x+p.vx*t;p.y=p.y+p.vy*t+.5*p.grav*t*t;p.vy=p.vy+p.grav*t;
    render();return {x:p.x,y:p.y,vx:p.vx,vy:p.vy,grav:p.grav,flightTime:p.flightTime,arcHeight:p.arcHeight};
  },
  gagScene: function(type,dir){
    G.units=[];G.projs=[];G.gags=[];dir=dir||1;
    var spec=GAG_MOTION[type]||{pad:80,sky:false};var pad=spec.pad;
    var sky=!!spec.sky;
    G.gags.push({type:type,x:W*.5,y:sky?H*.28:G.GY-1,vx:dir*60,dir:dir,life:999,phase:1.7,exitPad:pad,panicAt:.4,panicked:type==="policeman",whistle:type==="policeman"?.55:0});
    render();
  },
  airdropScene: function(){
    load(8);G.units=[];G.projs=[];G.gags=[];G.T=8.2;
    var soldier=this.addUnit("warrior",false,W*.59);soldier.vx=0;
    var g={type:"airdrop",x:W*.48,y:H*.17,vx:98,dir:1,life:999,phase:1.4,exitPad:150};initAirdropGag(g);
    g.dropped=true;g.chuteOpen=true;g.jumpX=W*.52;g.jumpY=G.GY*.48;g.jumpVx=8;g.jumpVy=28;g.lookT=0;
    g.poopDropped=true;g.target=soldier;g.poop={x:g.jumpX+2,y:g.jumpY+10,vx:(soldier.x-g.jumpX)*1.1,vy:45,target:soldier};G.gags=[g];render();
    return {type:g.type,plane:!g.planeOff,chute:g.chuteOpen,poop:!!g.poop};
  },
  airdropAudit: function(){
    load(8);G.units=[];G.projs=[];G.gags=[];G.gagShown=true;
    var soldier=this.addUnit("warrior",false,W*.55);soldier.vx=0;soldier.state="march";
    var g={type:"airdrop",x:W*.30,y:H*.17,vx:100,dir:1,life:999,phase:0,exitPad:150};initAirdropGag(g);
    g.dropped=true;g.chuteOpen=true;g.jumpX=soldier.x-12;g.jumpY=G.GY*.43;g.jumpVx=8;g.jumpVy=27;g.lookT=0;G.gags=[g];
    var landed=false,stained=false,cut=false,startX=g.jumpX;
    for(var i=0;i<900&&G.gags.length;i++){updateAbsurdGags(.05);landed=landed||g.landed;stained=stained||soldier.gagStain>0;cut=cut||(g.landed&&g.cutT<.4);}
    return {landed:landed,stained:stained,cut:cut,escaped:G.gags.length===0,moved:Math.abs(g.jumpX-startX)>60,damaged:soldier.hp<soldier.max};
  },
  policemanScene: function(){
    load(4);G.units=[];G.projs=[];G.gags=[];G.T=7.8;
    var warrior=this.addUnit("warrior",true,W*.60);warrior.vx=18;warrior.step=1.1;
    G.gags.push({type:"policeman",x:W*.42,y:G.GY-1,vx:0,dir:1,life:999,phase:1.35,exitPad:110,panicAt:.4,panicked:false,whistle:.62});
    render();
    var scale=policemanUnitScale(),soldierScale=getUnitDrawSize()/22;
    return {scale:scale,expected:soldierScale,policeHeight:44*scale,soldierHeight:42*soldierScale,unitSize:getUnitDrawSize()};
  },
  fixedStepAudit: function(){
    load(0);G.tutorialMode=true;G.gagShown=true;G.simAcc=0;
    var before=G.T,steps=advanceSimulation(.05);
    return {steps:steps,time:G.T-before,acc:G.simAcc};
  },
  sweptHitAudit: function(){
    load(3);G.tutorialMode=true;G.gagShown=true;G.units=[];G.projs=[];
    var target=this.addUnit("warrior",false,W*.54),before=target.hp;
    target.vx=0;G.over=true;
    G.projs.push({x:target.x-90,y:target.y-22,vx:1800,vy:0,atk:17,atkC:0,isP:true,life:1,spl:0,grav:0,type:"spearman",trail:[]});
    tick(.1);
    return {damage:before-target.hp,remaining:G.projs.length,targetState:target.state};
  },
  levelScene: function(i){load(i);G.T=9.25;render();},
  fishermanScene: function(t){
    G=null;if(ACTIVE_ERA_ID!=="medieval")switchEra("medieval",false);load(0);G.units=[];G.projs=[];G.gags=[];G.T=t;
    var raw=Math.max(0,Math.min(1,(t-10.65)/.8)),duck=raw*raw*(3-2*raw),scale=policemanUnitScale()*.72;
    var donjonH=G.p.h*.45,donjonY=G.GY-G.p.h-donjonH,x=G.p.x+G.p.w*.59,sillY=donjonY+donjonH*.73;
    render();return {visible:duck<.985,scale:scale,soldierScale:policemanUnitScale(),ratio:scale/policemanUnitScale(),x:x,y:sillY,castleTop:G.GY-G.p.h,donjonY:donjonY,ground:G.GY,duck:duck};
  },
  setGag: function(type,dir){
    var spec=GAG_MOTION[type],pad=spec.pad;
    G.gags=[{type:type,x:dir>0?-pad:W+pad,y:spec.sky?H*.28:G.GY-1,vx:dir*60,dir:dir,life:999,phase:0,exitPad:pad,panicAt:.4,panicked:false,whistle:0}];
  },
  updateGags: function(dt){updateAbsurdGags(dt);return G.gags.length;},
  levelGag: function(level){var old=Math.random;Math.random=function(){return 0;};load(level-1);G.gagShown=false;G.gags=[];spawnAbsurdGag();var type=G.gags[0]&&G.gags[0].type;Math.random=old;return type;},
  repeatGag: function(){var before=G.gags.length;G.gags=[];return {before:before,spawned:spawnAbsurdGag(),after:G.gags.length};},
  cast: function(name){G.p.gold=9999;LI=Math.max(LI,5);castAbility(name);return {projs:G.projs.length,queued:G.rainQueue.length,freeze:G.freezeField,arrowFx:!!G.arrowRainFx,freezeBurst:!!G.freezeBurst,rallyFx:!!G.rallyFx};},
  audioAudit: function(){
    SFX_LAST={};AUDIO_VOICES=[];initAudio();SFX.bow();SFX.crossbow();SFX.spear();SFX.musket();SFX.cannon();SFX.arrowRain();SFX.freeze();SFX.rally();SFX.bossIntro("moon");SFX.bossPhase("demon",3);
    return {enabled:SFX_ON,master:AUDIO_SETTINGS.master,motifs:AUDIO_SETTINGS.motifs,keys:["bow","crossbow","spear","musket","cannon","arrowRain","freeze","rally","bossIntro","bossPhase"].filter(function(k){return typeof SFX[k]==="function";}),started:AC&&AC.starts||0};
  },
  levelOneAudit: function(){
    G=null;if(ACTIVE_ERA_ID!=="medieval")switchEra("medieval",false);load(0);
    return {trees:G.trees.length,treeCap:G.lv.treeCap,pH:G.lv.pH,eH:G.lv.eH,goldMul:G.lv.gm,aiDelay:G.lv.ad,unitCap:G.lv.unitCap,passiveP:G.lv.passiveP,treeRespawn:G.lv.treeRespawn};
  },
  castleHealthAudit: function(){
    G=null;if(ACTIVE_ERA_ID!=="medieval")switchEra("medieval",false);load(0);
    var c=G.e,before=castleHealthView(c);castleDmg(c,137,c.x+c.w*.4,G.GY-c.h*.42,{isP:true,key:"warrior",ud:UD.warrior});var after=castleHealthView(c);render();
    return {before:before,after:after,actual:c.hp,max:c.max};
  },
  unlockEraTwo: function(){
    var med=ensureCampaignEra("medieval");for(var i=0;i<MEDIEVAL_LEVELS.length;i++)med.completed[String(MEDIEVAL_LEVELS[i].id)]=true;
    updateEraUnlocked("medieval");G=null;var unlocked=isEraUnlocked("early-modern"),switched=switchEra("early-modern",false);
    return {unlocked:unlocked,switched:switched,era:ACTIVE_ERA_ID,levels:LV.length,max:MAX_UNLOCKED,completed:eraCompletedCount("medieval")};
  },
  earlyModernUnitAudit: function(){
    G=null;if(ACTIVE_ERA_ID!=="early-modern")switchEra("early-modern",false);load(2);G.tutorialMode=true;G.gagShown=true;G.units=[];G.projs=[];G.p.gold=9999;G.e.gold=9999;
    var pike=this.addUnit("pikeguard",true,W*.35),knight=this.addUnit("knight",false,pike.x+30),pikeBefore=knight.hp;pike.state="fight";pike.tgt=knight;pike.acd=0;doFight(pike,0);
    G.units=[];G.projs=[];var musket=this.addUnit("musketeer",true,W*.34),guard=this.addUnit("pikeguard",false,W*.54);musket.state="fight";musket.tgt=guard;musket.acd=0;doFight(musket,0);var musketShot=G.projs[0];
    G.units=[];G.projs=[];var sapper=this.addUnit("sapper",true,W*.40),gun=this.addUnit("mortar",false,W*.40+24),gunBefore=gun.hp;sapper.state="fight";sapper.tgt=gun;sapper.acd=0;doFight(sapper,0);
    G.units=[];G.projs=[];var mortar=this.addUnit("mortar",true);mortar.acd=0;doCannon(mortar,0);var mortarShot=G.projs[0];
    return {pikeDamage:pikeBefore-knight.hp,musketType:musketShot&&musketShot.type,musketSpeed:musketShot&&Math.sqrt(musketShot.vx*musketShot.vx+musketShot.vy*musketShot.vy),sapperDamage:gunBefore-gun.hp,mortarType:mortarShot&&mortarShot.type,mortarArc:mortarShot&&mortarShot.arcHeight,catalog:UK.length};
  },
  earlyModernScene: function(levelIndex){
    G=null;if(ACTIVE_ERA_ID!=="early-modern")switchEra("early-modern",false);load(levelIndex||0);G.T=9.4;G.units=[];G.projs=[];G.gags=[];G.p.gold=9999;
    var keys=["pikeguard","musketeer","sapper","mortar"];for(var i=0;i<keys.length;i++){var u=this.addUnit(keys[i],true,W*(.35+i*.105));if(keys[i]==="musketeer")u.musketFlash=.18;if(keys[i]==="pikeguard"||keys[i]==="sapper")u.atkPhase=.62;}
    render();return {era:G.eraId,level:G.lv.id,units:G.units.map(function(u){return u.key;}),rocks:G.rocks.length,scene:(SC[G.lv.sc]||{}).earlyModern===true,castleStyle:G.eraPack.castleStyle,standalone:typeof ERA_ART.drawBase==="function"};
  },
  earlyModernGagAudit: function(){
    G=null;if(ACTIVE_ERA_ID!=="early-modern")switchEra("early-modern",false);var old=Math.random;Math.random=function(){return 0;};var types=[];
    for(var i=0;i<LV.length;i++){load(i);G.gagShown=false;G.gags=[];spawnAbsurdGag();types.push(G.gags[0]&&G.gags[0].type);}Math.random=old;return types;
  },
  restoreMedieval: function(){G=null;var ok=switchEra("medieval",false);return {ok:ok,era:ACTIVE_ERA_ID,levels:LV.length};},
  campaignAudit: function(){
    delete CAMPAIGN_STATE.completed[String(LV[2].id)];var before=CAMPAIGN_STATE.upgradePoints,reward1=recordCampaignWin(2,125),reward2=recordCampaignWin(2,140);
    initUpgrades();buildLevelSelect();
    return {era:CAMPAIGN_STATE.eraId,points:CAMPAIGN_STATE.upgradePoints,before:before,reward1:reward1,reward2:reward2,done:campaignCompletedCount(),mapPoints:ACTIVE_ERA_PACK.campaign.mapPoints.length,upgPoints:UPTS,stored:!!localStorage.getItem("castleCalamityCampaignV2")};
  }
  ,deckAudit: function(){
    var rows=LV.map(function(lv){return {id:lv.id,player:lv.ul.slice(),enemy:lv.ai.slice(),recommended:(lv.recommended||[]).slice(),briefing:lv.briefing||null};});
    return {max:MAX_BATTLE_CARDS,rows:rows,largest:Math.max.apply(null,rows.map(function(r){return Math.max(r.player.length,r.enemy.length);})),demon:rows[11]};
  }
  ,briefingAudit: function(){
    var continued=false,units=document.getElementById("briefingUnits");
    if(units.children)units.children.length=0; // stub QA nie implementuje setter innerHTML
    showLevelBriefing(11,function(){continued=true;});
    return {display:document.getElementById("briefing").style.display,title:document.getElementById("briefingTitle").textContent,body:document.getElementById("briefingBody").textContent,units:units.children.length,continued:continued};
  }
  ,formationAudit: function(){
    load(6);G.tutorialMode=true;G.gagShown=true;G.units=[];G.p.gold=9999;
    var back=this.addUnit("warrior",true,W*.42),front=this.addUnit("warrior",true,W*.42+4);
    back.state="march";front.state="march";back.vx=34;front.vx=34;back.lane=front.lane=0;
    resolveFriendlyFormation();
    return {gap:front.x-back.x,min:10*combatScale(),backVx:back.vx,frontX:front.x,backX:back.x};
  }
  ,cleanField: function(idx){load(idx);G.tutorialMode=true;G.gagShown=true;G.units=[];G.projs=[];G.p.gold=G.e.gold=0;G.aiT=-1e9;G.aiNextMs=1e12;G.lv.passiveP=G.lv.passiveE=0;}
  ,rainClockAudit: function(){
    this.cleanField(4);LI=Math.max(LI,5);abilityCooldowns.arrowRain=0;castAbility("arrowRain");
    PAUSED=true;for(var i=0;i<30;i++)advanceSimulation(1/60);var paused=G.rainQueue.length;PAUSED=false;
    var fired=0;for(i=0;i<90;i++){tick(1/60);fired=Math.max(fired,G.projs.length);}
    return {paused:paused,left:G.rainQueue.length,fired:fired};
  }
  ,endScreenAudit: function(){
    var old=showEnd,calls=[];showEnd=function(w){calls.push(w);};
    this.cleanField(0);G.e.hp=0;for(var i=0;i<60;i++)tick(1/60);var early=calls.length;
    for(i=0;i<420;i++)tick(1/60);var shown=calls.length,won=calls[0]; // z epilogiem pokaz trwa 5,9 s
    calls=[];this.cleanField(0);G.e.hp=0;for(i=0;i<30;i++)tick(1/60);var quitShown=finishBattle();finishBattle();
    showEnd=old;return {early:early,shown:shown,won:won,quitShown:quitShown?calls.length:0,quitKeepsBattle:!!G};
  }
  ,antiJamAudit: function(){
    var out={},self=this,cs;
    [true,false].forEach(function(isP){
      self.cleanField(6);cs=combatScale();
      var dir=isP?1:-1,at=function(p){return isP?W*p:W*(1-p);};
      // Nieruchomi sojusznicy na wszystkich trzech ścieżkach.
      for(var l=0;l<3;l++){var a=self.addUnit("archer",isP,at(.45));a.lane=l;a.frozen=1e6;}
      var w=self.addUnit("warrior",isP,at(.40));w.state="march";
      for(var i=0;i<60*8&&w.state!=="dead";i++)tick(1/60);
      out[isP?"passesP":"passesE"]=w.state==="dead"||(w.x-at(.45))*dir>30*cs;
    });
    out.siege={};
    [true,false].forEach(function(isP){
      self.cleanField(6);G.e.hp=G.e.max=G.p.hp=G.p.max=1e7;
      for(var i=0;i<24;i++){var u=self.addUnit(["warrior","archer","golem","pikeman","monk","spearman"][i%6],isP,isP?G.e.x-60-i*4:G.p.x+G.p.w+60+i*4);u.state="march";u.qx=u.x;u.still=0;}
      var worst=0;
      for(var t=0;t<60*20;t++){tick(1/60);G.units.forEach(function(u){if(u.state==="dead")return;if(Math.abs(u.x-u.qx)>4){u.qx=u.x;u.still=0;}else{u.still+=1/60;worst=Math.max(worst,u.still);}});}
      out.siege[isP?"p":"e"]=G.units.length?99:worst;
    });
    self.cleanField(6);var ar=self.addUnit("archer",true,G.p.x+G.p.w+4),foe=self.addUnit("warrior",false,G.p.x+G.p.w+14);
    foe.hp=foe.max=ar.hp=ar.max=1e6;ar.state=foe.state="fight";ar.tgt=foe;foe.tgt=ar;out.inside=true;
    for(var i=0;i<600;i++){tick(1/60);if(ar.x<G.p.x+G.p.w||foe.x<G.p.x+G.p.w)out.inside=false;}
    self.cleanField(11);var boss=self.addUnit("demonking",false,G.e.x-10);boss.state="march";boss.x=G.e.x+40;keepOnBattlefield(boss);out.bossInFront=boss.x<G.e.x;
    self.cleanField(6);var g=self.addUnit("warrior",true,G.e.x-5*combatScale()),b=self.addUnit("archer",false,G.e.x-2);g.state="march";b.y=G.GY+90;
    var before=G.e.hp;for(i=0;i<60;i++)tick(1/60);out.gateStrike=G.e.hp<before;
    return out;
  }
  ,physicsAudit: function(){
    this.cleanField(6);var l=this.addUnit("archer",true,W*.4),h=this.addUnit("golem",true,W*.5),e=this.addUnit("archer",false,W*.6);
    dmgUnit(l,20,{isP:false});dmgUnit(h,20,{isP:false});dmgUnit(e,20,{isP:true});
    var out={light:Math.abs(l.kick),heavy:Math.abs(h.kick),symmetric:l.kick<0&&Math.abs(l.kick+e.kick)<1e-9};
    this.cleanField(6);var u=this.addUnit("warrior",true,W*.5);dmgUnit(u,1e5,{isP:false});
    for(var i=0;i<48;i++)tick(1/60);
    out.lies=u.fallRot<-1.3&&u.x<W*.5;out.onGround=Math.abs(u.fallY)<.01;for(i=0;i<40;i++)tick(1/60);out.gone=G.units.indexOf(u)<0;
    this.cleanField(6);var a=this.addUnit("warrior",true,W*.5),t=this.addUnit("warrior",false,W*.5+14);
    a.hp=a.max=t.hp=t.max=1e6;a.state="fight";a.tgt=t;t.frozen=1e6;a.acd=.5;var hits=[],peak=1,hp=t.hp;
    for(i=0;i<60*12;i++){tick(1/60);if(t.hp<hp){hp=t.hp;hits.push(i/60);peak=Math.min(peak,Math.sin(a.atkPhase*Math.PI));}}
    out.peak=peak;out.hits=hits.length;var gaps=hits.slice(1).map(function(v,k){return v-hits[k];}),base=1.5-(a.ud.tier||0)*.15;
    out.gaps=gaps;out.sameTempo=gaps.length>2&&gaps.every(function(v){return v>=base-.03&&v<=base+.45;});
    return out;
  }
  ,battleIntelAudit: function(){
    load(6);G.tutorialMode=true;G.gagShown=true;G.units=[];G.projs=[];G.p.gold=9999;
    var fighter=this.addUnit("warrior",true,W*.43),enemy=this.addUnit("warrior",false,W*.55);
    dmgUnit(enemy,42,fighter);castleDmg(G.e,55,G.e.x+G.e.w*.4,G.GY-G.e.h*.45,fighter);
    var worker=this.addUnit("drwal",true,W*.34);addMetricValue(worker,"gold",36);
    var mason=this.addUnit("mason",true,W*.38);addMetricValue(mason,"stoneLoads",1);
    var enemyMonk=this.addUnit("monk",false,W*.61);addMetricValue(enemyMonk,"healing",999);
    var rows=finalizeBattleIntel(6,false),smart=smartRecommendations(6),report=document.getElementById("unitReport");
    if(report.children)report.children.length=0;renderUnitReport(rows);
    var cards=report.children&&report.children[1]&&report.children[1].children?report.children[1].children.length:0;
    return {top:rows[0]&&rows[0].key,damage:rows[0]&&rows[0].damage,castle:rows[0]&&rows[0].castleDamage,enemySupportIgnored:!G.stats.unitMetrics.monk,smart:smart.slice(),cards:cards,stored:!!localStorage.getItem(BATTLE_INTEL_KEY)};
  }
  ,supportBlockAudit: function(){
    load(9);G.tutorialMode=true;G.gagShown=true;G.units=[];G.projs=[];G.p.gold=9999;G.e.gold=9999;
    var wizard=this.addUnit("wizard",true,W*.37),worker=this.addUnit("drwal",false,W*.49),workerHp=worker.hp;
    wizard.state="fight";wizard.tgt=worker;wizard.acd=0;worker.state="gather";worker.vx=0;worker.ttgt={x:worker.x,w:100};
    doFight(wizard,0);G.over=true;for(var pi=0;pi<80&&G.projs.length;pi++)tick(.025);
    var wizardHit=workerHp-worker.hp,workerDead=worker.state==="dead";

    load(9);G.tutorialMode=true;G.gagShown=true;G.units=[];G.projs=[];G.p.gold=9999;G.e.gold=9999;
    wizard=this.addUnit("wizard",true,W*.36);worker=this.addUnit("drwal",false,W*.42);
    var combat=this.addUnit("warrior",false,W*.48),picked=findFoe(wizard,260*combatScale());

    load(9);G.tutorialMode=true;G.gagShown=true;G.units=[];G.projs=[];G.p.gold=9999;G.e.gold=9999;
    var golem=this.addUnit("golem",true,W*.39),backWizard=this.addUnit("wizard",true,W*.35),backWarrior=this.addUnit("warrior",true,W*.31),blockers=[];
    for(var bi=0;bi<2;bi++){var blocker=this.addUnit("drwal",false,W*(.44+bi*.035));blocker.state="gather";blocker.vx=0;blocker.ttgt={x:blocker.x,w:100};blockers.push(blocker);}
    golem.state="fight";golem.tgt=blockers[0];golem.acd=0;doFight(golem,0);var beforeX=golem.x;
    for(var ti=0;ti<480;ti++)tick(.025);
    var supportAlive=G.units.filter(function(u){return !u.isP&&u.ud.worker&&u.state!=="dead";}).length;
    return {wizardHit:wizardHit,workerDead:workerDead,priority:picked&&picked.key,blockerDead:blockers[0].state==="dead",supportAlive:supportAlive,frontMoved:golem.x>beforeX+30,backCount:[backWizard,backWarrior].filter(function(u){return u.state!=="dead";}).length};
  }
  ,unitRulesAudit: function(){
    var fighters=UK.filter(function(k){return !UD[k].worker&&!UD[k].mason&&!UD[k].cannon;}),attacks={};
    for(var fi=0;fi<fighters.length;fi++){
      load(6);G.tutorialMode=true;G.gagShown=true;G.units=[];G.projs=[];G.p.gold=9999;G.e.gold=9999;
      var key=fighters[fi],a=this.addUnit(key,true,W*.44),target=this.addUnit("warrior",false,W*.44+Math.min(42,Math.max(22,uRange(a)*.72))),before=target.hp;
      a.state="fight";a.tgt=target;a.acd=0;doFight(a,0);attacks[key]={direct:target.hp<before,projectile:G.projs.length>0,finite:isFinite(a.hp)&&isFinite(a.x)};
    }
    load(6);G.units=[];G.projs=[];G.p.gold=9999;spawnUnit("cannon",true);var cannon=G.units[0];cannon.acd=0;doCannon(cannon,0);var cannonProjectile=G.projs.length===1&&G.projs[0].type==="cannon";
    G.units=[];G.projs=[];spawnUnit("mortar",true);var mortar=G.units[0];mortar.acd=0;doCannon(mortar,0);var mortarProjectile=G.projs.length===1&&G.projs[0].type==="mortar";
    var valid=UK.every(function(k){var u=UD[k];return u&&u.c>0&&u.h>0&&isFinite(u.a)&&isFinite(u.ac)&&isFinite(u.s)&&isFinite(u.r);});
    var counterRefs=true;for(var ak in UNIT_COUNTERS)for(var tk in UNIT_COUNTERS[ak])if(!UD[ak]||!UD[tk]||UNIT_COUNTERS[ak][tk]<=1)counterRefs=false;
    return {catalog:UK.length,unique:(new Set(UK)).size,valid:valid,allAttack:fighters.every(function(k){return attacks[k].finite&&(attacks[k].direct||attacks[k].projectile);}),attacks:attacks,cannonProjectile:cannonProjectile,mortarProjectile:mortarProjectile,worker:UD.drwal.worker===true,mason:UD.mason.mason===true&&UD.mason.trips===3,healer:UD.monk.heal===true,counters:counterRefs,bossesOutside:UK.indexOf("moonlord")<0&&UK.indexOf("demonking")<0};
  }
  ,castleSiegeAudit: function(){
    var fighters=UK.filter(function(k){return !UD[k].worker&&!UD[k].mason&&!UD[k].cannon;}),results={};
    for(var fi=0;fi<fighters.length;fi++){
      load(6);G.tutorialMode=true;G.gagShown=true;G.units=[];G.projs=[];G.p.gold=9999;G.e.gold=9999;
      var key=fighters[fi],u=this.addUnit(key,true,G.e.x-20*combatScale()),before=G.e.hp;
      u.state="march";u.acd=0;doMarch(u,.02);
      var entered=u.state==="dead",after=G.e.hp;
      strikeCastleOnce(u);
      results[key]={entered:entered,alive:u.state!=="dead",damage:before-G.e.hp,once:after===G.e.hp};
    }
    load(6);G.units=[];G.p.gold=9999;var wizard=this.addUnit("wizard",true,G.e.x-170*combatScale());doMarch(wizard,.02);
    return {results:results,allPersist:fighters.every(function(k){return results[k].entered&&!results[k].alive&&results[k].damage>0&&results[k].once;}),wizard:results.wizard,count:fighters.length,walksToGate:wizard.state!=="dead"};
  }
  ,futureEra: function(id,idx){
    var pack=ERA_REGISTRY.packs[id],previous=pack.unlockAfter.eraId;
    var locked=!isEraUnlocked(id);
    ERA_LEVELS[previous].forEach(function(l){ensureCampaignEra(previous).completed[String(l.id)]=true;});
    G=null;var switched=switchEra(id,false);load(idx||0);G.gagShown=true;
    return {switched:switched,locked:locked,levels:LV.length,deck:G.lv.ul.length,abilities:Object.keys(ABILITIES).every(function(k){return isAbilityUnlocked(ABILITIES[k]);}),name:G.lv.n,style:pack.castleStyle};
  }
  ,futureScene: function(id,idx){
    this.futureEra(id,idx);G.units=[];G.p.gold=9999;G.e.gold=9999;G.T=12;
    var keys=Object.keys(FUTURE.units).filter(function(k){return NEXT.ids.indexOf(id)>=0?UD[k].nextEra===id:!UD[k].nextEra&&!!UD[k].electric===(id==="electric");});
    for(var i=0;i<keys.length;i++){var u=this.addUnit(keys[i],true,W*(.32+i*.12));u.atkPhase=.85;}
    render();return keys;
  }
  ,futureWeapons: function(){
    this.futureEra("electric",3);G.units=[];G.projs=[];G.p.gold=9999;G.e.gold=9999;G.tutorialMode=true;
    var medic=this.addUnit("fieldmedic",true,W*.4),ally=this.addUnit("voltguard",true,W*.4+20);ally.hp-=50;var hp=ally.hp;tick(.02);var heals=ally.hp>hp;
    var gun=this.addUnit("coilgun",true);gun.acd=0;doCannon(gun,0);var shoots=G.projs.length>0;
    G.projs=[];var pulse=this.addUnit("pulser",true,W*.4);fireRangedShot(pulse,W*.6,G.GY-22,1);
    return {heals:heals,shoots:shoots,electric:G.projs[0].electric===true};
  }
  ,gateQueue: function(){
    G=null;switchEra("medieval",false);load(6);G.units=[];G.p.gold=99999;G.e.gold=99999;G.gagShown=true;
    var all=[];for(var i=0;i<12;i++)all.push(this.addUnit("warrior",true,G.e.x-15*combatScale()));
    for(var j=0;j<all.length;j++)doMarch(all[j],.02);
    var enemy=this.addUnit("wizard",false,G.p.x+G.p.w+15*combatScale()),before=G.p.hp;doMarch(enemy,.02);
    return {cleared:all.every(function(u){return u.state==="dead";}),enemy:enemy.state==="dead"&&G.p.hp<before};
  }
  ,eraTransition: function(id){
    this.futureEra(id,3);for(var i=0;i<LV.length;i++)ensureCampaignEra(id).completed[String(LV[i].id)]=true;
    showEnd(true);var label=document.getElementById("eb1").textContent;
    document.getElementById("eb1").onclick();return {era:ACTIVE_ERA_ID,label:label};
  }
  ,audioBudget: function(){
    initAudio();AUDIO_VOICES=[];var start=AC.starts;
    for(var i=0;i<100;i++)tone(220,.2,"sine",.01);
    var bounded=AC.starts-start===48;AC.currentTime+=1;tone(220,.2,"sine",.01);
    return {bounded:bounded,recovered:AUDIO_VOICES.length===1,compressor:!!AUDIO_LIMITER};
  }
  ,castleEvolutionScene: function(idx){
    load(idx);G.T=8.4;G.units=[];G.projs=[];G.gags=[];render();
    var id=G.lv.id;return {id:id,tier:id>=11?2:(id>=7?1:0),cameo:id===7?"laundry":(id===9?"kettle":(id===11?"sleepyGuard":null))};
  }
  ,performanceAudit: function(){
    PERF.low=false;PERF.adaptive=false;PERF.dprCap=2;PERF.targetFrameMs=0;
    enableLeanMode("qa");window.devicePixelRatio=3;rsz(true);load(4);
    for(var i=0;i<90;i++)G.dust.push({x:W*.5,y:100,vx:0,vy:0,life:1,sz:2});
    tick(.016);
    var n1=getNoiseBuffer(),n2=getNoiseBuffer();
    return {low:PERF.low,adaptive:PERF.adaptive,dpr:DPR,frameMs:PERF.targetFrameMs,clouds:G.clouds.length,dust:G.dust.length,noiseReused:n1===n2,mode:G.performanceMode};
  }
  ,setLang: function(lang){applyLanguage(lang,true);return {lang:LANG,stored:localStorage.getItem("castleCalamityLanguage"),play:document.getElementById("pb").textContent,warrior:UD.warrior.n,level1:LV[0].n};}
  ,tutorialStart: function(){TUTORIAL.forceNext=true;load(0);return {active:TUTORIAL.active,step:TUTORIAL.step,aiFrozen:G.tutorialMode};}
  ,tutorialNext: function(){tutorialAdvance();return {active:TUTORIAL.active,step:TUTORIAL.step};}
  ,tutorialSpawn: function(key){G.p.gold=9999;var before=G.units.length;spawnUnit(key,true);return {active:TUTORIAL.active,step:TUTORIAL.step,spawned:G.units.length-before};}
  ,tutorialInfo: function(){return {text:document.getElementById("tutorialText").textContent,next:document.getElementById("tutorialNext").textContent,skip:document.getElementById("tutorialSkip").textContent};}
  ,tutorialStop: function(){stopTutorial(true);}
  ,endScene: function(won){G.stats.kills=7;G.stats.losses=2;G.stats.goldEarned=123;showEnd(won);return {title:document.getElementById("et").textContent,body:document.getElementById("em").textContent,stats:document.getElementById("stats").innerHTML};}
  ,spawnBossForQA: function(idx){load(idx);G.tutorialMode=true;G.gagShown=true;for(var i=0;i<90&&!G.boss.spawned;i++)tick(.1);return G.boss&&G.boss.unit;}
  ,bossScene: function(idx,phase){
    var u=this.spawnBossForQA(idx);if(!u)return null;
    u.hp=u.max*(phase===1?.82:(phase===2?.50:.20));updateBossEncounter(.02);
    if(u.ud.bossKind==="demon"){G.boss.portalT=0;updateBossEncounter(.05);}
    else if(phase===2){G.boss.cast={type:"charge",t:.42,max:1.05};u.bossCasting="charge";}
    render();return {key:u.key,phase:u.bossPhase,hp:u.hp,max:u.max,portals:G.bossPortals.length,tea:u.bossTea||0};
  }
  ,bossAudit: function(){
    var oldRandom=Math.random;Math.random=function(){return .5;};
    var moon=this.spawnBossForQA(9);moon.hp=moon.max*.2;updateBossEncounter(.02);
    var moonGold=G.p.gold;kill(moon);updateBossEncounter(.02);
    var moonResult={key:moon.key,phase:moon.bossPhase,tea:moon.bossTea>0,bounty:moon.ud.bounty,reward:G.p.gold-moonGold,bossKey:LV[9].bossKey};
    var demon=this.spawnBossForQA(11);demon.hp=demon.max*.2;updateBossEncounter(.02);
    var target=this.addUnit("warrior",true,demon.x-110);demon.state="fight";demon.tgt=target;demon.acd=0;G.projs=[];doFight(demon,0);
    G.boss.portalT=0;updateBossEncounter(.05);
    var before=G.bossPortals.length;updateBossPortals(2);
    var demonShots=G.projs.filter(function(p){return p.type==="demonfire";}).length,summonCount=countBossSummons();
    G.units=[demon];G.projs=[];demon.x=G.p.x+G.p.w+5;demon.state="march";demon.tgt=null;demon.acd=0;var castleHp=G.p.hp;doMarch(demon,.05);for(var ti=0;ti<24&&G.p.hp===castleHp;ti++)tick(.05);
    var demonResult={key:demon.key,phase:demon.bossPhase,shots:demonShots,portalTelegraph:before,summons:summonCount,castleAttack:G.p.hp<castleHp,aliveAtCastle:demon.state!=="dead",bossKey:LV[11].bossKey};
    Math.random=oldRandom;return {moon:moonResult,demon:demonResult};
  }
};
`;
const gameSource = main.slice(0, end) + qaHooks + main.slice(end);

function classList() {
  const values=new Set();
  return {
    add(...names) { names.forEach((name)=>values.add(name)); },
    remove(...names) { names.forEach((name)=>values.delete(name)); },
    toggle(name,force) { if(force===true){values.add(name);return true;}if(force===false){values.delete(name);return false;}if(values.has(name)){values.delete(name);return false;}values.add(name);return true; },
    contains(name) { return values.has(name); }
  };
}

function makeElement(tag = "div") {
  const listeners={};
  const el = {
    tagName: tag.toUpperCase(), style: {}, classList: classList(), dataset: {}, children: [],
    get innerHTML(){return this._innerHTML||"";},set innerHTML(value){this._innerHTML=value;this.children=[];},textContent: "", value: "", files: [], width: 60, height: 60,
    appendChild(ch) { this.children.push(ch); if(ch&&ch.id&&typeof elements!=="undefined")elements.set(ch.id,ch); return ch; },
    removeChild(ch) { this.children = this.children.filter((x) => x !== ch); },
    addEventListener(type,fn) { (listeners[type]||(listeners[type]=[])).push(fn); }, removeEventListener() {}, dispatchEvent(event) { for(const fn of listeners[event.type]||[])fn.call(this,event); }, click() {}, focus() {}, remove() { if(this.id&&typeof elements!=="undefined")elements.delete(this.id); },
    setAttribute(k, v) { this[k] = v; }, getAttribute(k) { return this[k]; },
    querySelector() { return makeElement("div"); }, querySelectorAll() { return []; },
    getBoundingClientRect() { return { width: sandbox.window.innerWidth, height: sandbox.window.innerHeight, left: 0, top: 0 }; }
  };
  return el;
}

function decorateCanvas(c) {
  const listeners={};c.captures=new Set();
  c.style = {};
  c.classList = classList();
  c.dataset = {};
  c.children = [];
  c.addEventListener = (type,fn) => { (listeners[type]||(listeners[type]=[])).push(fn); };
  c.dispatchEvent = (event) => { for(const fn of listeners[event.type]||[])fn(event); };
  c.setPointerCapture = id => c.captures.add(id);
  c.hasPointerCapture = id => c.captures.has(id);
  c.releasePointerCapture = id => c.captures.delete(id);
  c.removeEventListener = () => {};
  c.appendChild = (ch) => { c.children.push(ch); return ch; };
  c.getBoundingClientRect = () => ({ width: sandbox.window.innerWidth, height: sandbox.window.innerHeight, left: 0, top: 0 });
  return c;
}

function audioParam(value = 0) {
  return {
    value,
    setValueAtTime(v) { this.value = v; },
    exponentialRampToValueAtTime(v) { this.value = v; },
    cancelScheduledValues() {},
    setTargetAtTime(v) { this.value = v; }
  };
}
function audioNode() { return { connect() { return this; } }; }
function FakeAudioContext() {
  this.currentTime = 0; this.sampleRate = 44100; this.state = "running"; this.destination = audioNode(); this.starts = 0;
}
FakeAudioContext.prototype.createGain = function(){ const n=audioNode();n.gain=audioParam(1);return n; };
FakeAudioContext.prototype.createDynamicsCompressor = function(){ const n=audioNode();for(const k of ["threshold","knee","ratio","attack","release"])n[k]=audioParam(0);return n; };
FakeAudioContext.prototype.createOscillator = function(){ const n=audioNode();n.type="sine";n.frequency=audioParam(440);n.start=()=>{this.starts++;};n.stop=()=>{};return n; };
FakeAudioContext.prototype.createBufferSource = function(){ const n=audioNode();n.playbackRate=audioParam(1);n.start=()=>{this.starts++;};return n; };
FakeAudioContext.prototype.createBiquadFilter = function(){ const n=audioNode();n.frequency=audioParam(1000);return n; };
FakeAudioContext.prototype.createStereoPanner = function(){ const n=audioNode();n.pan=audioParam(0);return n; };
FakeAudioContext.prototype.createBuffer = function(channels,length){ return { getChannelData(){ return new Float32Array(length); } }; };
FakeAudioContext.prototype.decodeAudioData = function(buffer,ok){ if(ok)ok({}); };
FakeAudioContext.prototype.resume = function(){ this.state="running"; };

const canvas = decorateCanvas(createCanvas(1280, 720));
const elements = new Map();
elements.set("cv", canvas);
elements.set("crestPreviewP", decorateCanvas(createCanvas(60, 60)));
elements.set("crestPreviewE", decorateCanvas(createCanvas(60, 60)));

const document = {
  readyState: "complete",
  documentElement: { clientWidth: 1280, clientHeight: 720 },
  body: makeElement("body"),
  getElementById(id) { if (!elements.has(id)) elements.set(id, makeElement("div")); return elements.get(id); },
  createElement(tag) { return tag.toLowerCase() === "canvas" ? decorateCanvas(createCanvas(60, 60)) : makeElement(tag); },
  addEventListener() {}, removeEventListener() {}, querySelectorAll() { return []; }, querySelector() { return null; }
};

let nowMs = 100000;
const sandbox = {
  console, Math, Date, JSON, Number, String, Boolean, Array, Object, RegExp,
  parseInt, parseFloat, isFinite, isNaN, Uint8Array, ArrayBuffer,
  document, Image,
  FileReader: function FileReader() {},
  location: { search: "", href: "http://localhost/" },
  navigator: {},
  performance: { now: () => nowMs },
  requestAnimationFrame: () => 1,
  cancelAnimationFrame: () => {},
  setInterval: () => 1, clearInterval: () => {},
  setTimeout: (fn) => { if (typeof fn === "function") fn(); return 1; }, clearTimeout: () => {},
  ResizeObserver: function ResizeObserver() { this.observe = () => {}; },
  AudioContext: FakeAudioContext,
  webkitAudioContext: FakeAudioContext,
  localStorage: (() => { const data=new Map(); return { getItem(k) { return data.has(k)?data.get(k):null; }, setItem(k,v) { data.set(k,String(v)); }, removeItem(k) { data.delete(k); } }; })(),
  atob: (s) => Buffer.from(s, "base64").toString("binary"),
  btoa: (s) => Buffer.from(s, "binary").toString("base64")
};
sandbox.window = sandbox;
sandbox.window.innerWidth = 1280;
sandbox.window.innerHeight = 720;
sandbox.window.devicePixelRatio = 1;
sandbox.window.visualViewport = { width: 1280, height: 720, addEventListener() {} };
sandbox.window.addEventListener = () => {};
sandbox.window.removeEventListener = () => {};
sandbox.window.CASTLE_CONTENT = undefined;
sandbox.globalThis = sandbox;

vm.createContext(sandbox);
vm.runInContext(inline[0], sandbox, { filename: "audio-vars.js" });
vm.runInContext(fs.readFileSync(path.join(root, "content", "gags.js"), "utf8"), sandbox, { filename: "gags.js" });
vm.runInContext(fs.readFileSync(path.join(root, "content", "gagi-v828.js"), "utf8"), sandbox, { filename: "gagi-v828.js" });
vm.runInContext(fs.readFileSync(path.join(root, "content", "doradca-v828.js"), "utf8"), sandbox, { filename: "doradca-v828.js" });
vm.runInContext(fs.readFileSync(path.join(root, "content", "i18n.js"), "utf8"), sandbox, { filename: "i18n.js" });
vm.runInContext(fs.readFileSync(path.join(root, "content", "eras.js"), "utf8"), sandbox, { filename: "eras.js" });
vm.runInContext(fs.readFileSync(path.join(root, "content", "future-eras-v73.js"), "utf8"), sandbox, { filename: "future-eras-v73.js" });
vm.runInContext(fs.readFileSync(path.join(root, "content", "era-art-v73.js"), "utf8"), sandbox, { filename: "era-art-v73.js" });
vm.runInContext(fs.readFileSync(path.join(root, "content", "next-eras-v74.js"), "utf8"), sandbox, { filename: "next-eras-v74.js" });
vm.runInContext(fs.readFileSync(path.join(root,"content","estate-tactics.js"),"utf8"),sandbox,{filename:"estate-tactics.js"});
vm.runInContext(fs.readFileSync(path.join(root,"content","osiedle-v75.js"),"utf8"),sandbox,{filename:"osiedle-v75.js"});
vm.runInContext(fs.readFileSync(path.join(root,"content","face-rig.js"),"utf8"),sandbox,{filename:"face-rig.js"});
vm.runInContext(gameSource, sandbox, { filename: "game.js" });

const qa = sandbox.window.__QA;
function save(name) { fs.writeFileSync(path.join(outDir, name), canvas.toBuffer("image/png")); }
function check(ok, msg) { if (!ok) throw new Error(msg); console.log("OK", msg); }
function approx(a, b, eps = 0.001) { return Math.abs(a - b) <= eps; }

for(const [w,h] of [[667,375],[1280,720]]){
  qa.viewport(w,h,1);qa.load(4);
  for(const era of qa.groundRosters())for(let level=0;level<era.levels.length;level++){
    const r=qa.crowdedBattleAudit(era.era,level);check(r.ok&&r.frames===18,`Rozstawienie ${era.era} poziom ${level+1} ${w}×${h}`);
    if(era.era==='medieval'&&level===2)save(`formation-battle-${w}.png`);
  }
  for(let stage=0;stage<12;stage++){const r=qa.crowdedEstateAudit(stage);check(r.ok&&r.frames===18,`Rozstawienie Osiedle ${stage+1} ${w}×${h}`);if(stage===4)save(`formation-estate-${w}.png`);}
}
qa.endCrowdedAudit();
qa.viewport(1280, 720, 1); qa.load(4);
// Render every ground-unit roster used by every campaign level at both sizes
// and multiple gait phases. Faint shadows alone do not count as foot contact.
for(const era of qa.groundRosters()) for(const [level, roster] of era.levels.entries()) for(const key of roster)
  for(const size of [24,46]) for(const phase of [0, .8, 1.57, 2.4, 3.14, 4.7])
    check(qa.groundSprite(era.era,key,size,phase)>0,`Podłoże ${era.era} poziom ${level+1}: ${key} size ${size} phase ${phase}`);
for(const key of ['moonlord','demonking']) for(const size of [24,46])
  check(qa.groundSprite('medieval',key,size,0)>0,`Podłoże: boss ${key} size ${size}`);
let st = qa.state();
const iphoneCases=[
  {name:"iphone-se",w:667,h:375,safe:{top:0,right:0,bottom:21,left:44},offsetTop:0},
  {name:"iphone-14",w:844,h:390,safe:{top:0,right:47,bottom:21,left:47},offsetTop:0},
  {name:"iphone-15-pro-max",w:932,h:430,safe:{top:0,right:59,bottom:21,left:59},offsetTop:0},
  {name:"iphone-safari-toolbar",w:852,h:286,safe:{top:0,right:59,bottom:21,left:59},offsetTop:44}
];
for(const phone of iphoneCases){
  const vp=qa.viewport(phone.w,phone.h,3,phone.safe,0,phone.offsetTop);
  check(vp.W===phone.w-phone.safe.left-phone.safe.right&&vp.H===phone.h-phone.safe.top-phone.safe.bottom,`${phone.name}: canvas mieści się w widocznym bezpiecznym obszarze`);
  check(vp.canvasLeft===phone.safe.left&&vp.canvasTop===phone.safe.top&&vp.view.top===phone.offsetTop,`${phone.name}: notch, pasek Safari i offset viewportu nie obcinają pola gry`);
  qa.load(0);qa.render();save(`viewport-${phone.name}.png`);
}
qa.viewport(1280,720,1);qa.load(4);st=qa.state();
const levelOne=qa.levelOneAudit();
check(levelOne.trees===3&&levelOne.treeCap===3,"poziom 1 startuje i odrasta z najwyżej trzema drzewami");
check(levelOne.pH===950&&levelOne.eH===950&&levelOne.goldMul===1&&levelOne.aiDelay===9000&&levelOne.unitCap===8&&levelOne.passiveP===1.05&&levelOne.treeRespawn===28,"poziom 1 ma krótsze mury, najwyżej 8 kart talii i spokojniejszą ekonomię");
const fishermanDesktop=qa.fishermanScene(9.25);save("fisherman-castle-desktop.png");
check(fishermanDesktop.visible&&approx(fishermanDesktop.ratio,.72,.0001)&&fishermanDesktop.y<fishermanDesktop.castleTop,"wędkarz jest małą półpostacią osadzoną w centralnej wieży zamiast stać przed murem");
const fishermanDuck=qa.fishermanScene(11.05);save("fisherman-duck-desktop.png");
check(fishermanDuck.duck>0&&fishermanDuck.duck<1,"wędkarz ma pośrednią klatkę pionowego chowania się w wieży");
const fishermanGone=qa.fishermanScene(11.6);
check(!fishermanGone.visible&&fishermanGone.duck===1,"wędkarz podciąga but i całkowicie chowa się w wieży bez zanikania");
check(main.includes('CT.rect(openingL+1,openingT+1,openingW-2,openingH-1);CT.clip()')&&!main.includes('fishLeave'),"wnęka przycina dolną połowę postaci, a stary boczny odjazd został usunięty");
check(main.includes('cc&&cc.textContent!==costText')&&!main.includes('classList.toggle("off"')&&html.includes('.cd.unitUnavailable canvas{opacity:.38;}'),"HUD zachowuje stałą geometrię kart i używa spokojnej nakładki bez filtrów Safari");
const cardAvailability=qa.cardAvailabilityAudit();
check(!cardAvailability.initial.blocked&&cardAvailability.initial.aria==="false"&&!cardAvailability.initial.badge,"kafelek Drwala jest dostępny przed osiągnięciem limitu");
check(cardAvailability.limited.blocked&&cardAvailability.limited.aria==="true"&&cardAvailability.limited.reason==="workerLimit"&&cardAvailability.limited.badge.indexOf("2/2")>=0,"po dwóch Drwalach kafelek pokazuje stabilną blokadę 2/2");
check(!cardAvailability.released.blocked&&cardAvailability.released.aria==="false"&&!cardAvailability.released.badge,"po utracie Drwala kafelek automatycznie wraca do stanu dostępnego");
check(!/\.cd:hover\s*\{[^}]*transform/.test(html)&&!/\.cd:active\s*\{[^}]*scale/.test(html),"karty jednostek nie przesuwają się ani nie skalują podczas dotyku i hover");
check(!/\.cd\.off\{/.test(html)&&!/\.cd\{[^}]*transition:opacity/.test(html),"brak zasobów nie przygasza ani nie animuje całego kafelka jednostki");
const faceCutout=qa.faceCutoutAudit();save("face-cutout-local.png");
check(faceCutout.width===192&&faceCutout.height===192&&faceCutout.cornerAlpha===0&&faceCutout.centerAlpha===255,"lokalne wyszparowanie zapisuje twarz jako przezroczysty PNG 192×192");
check(faceCutout.edgeAlpha<faceCutout.centerAlpha&&faceCutout.skinFound,"miękka maska usuwa tło, a tryb zapasowy lokalizuje obszar twarzy bez usługi sieciowej");
check(faceCutout.centerRGB.join(",")==="196,126,96","środek twarzy zachowuje dokładne kolory źródłowego zdjęcia");
check(main.includes('typeof FaceDetector!=="function"')&&main.includes('toDataURL("image/png")')&&main.includes('globalCompositeOperation="destination-in"'),"wykrywanie twarzy ma natywną ścieżkę i przezroczystą lokalną maskę");
check(!main.includes('Math.round(channel / 44)')&&!main.includes('toDataURL("image/jpeg", 0.85)'),"zdjęcie twarzy nie dostaje filtra cartoon ani spłaszczającego tło JPEG");
check((main.match(/drawCrestImageContained\(CT/g)||[]).length>=3,"twarz zachowuje proporcje na tarczy, bannerze i chorągwi");
const fullscreenAudit=qa.fullscreenAudit();
check(fullscreenAudit.requestCalls===1&&fullscreenAudit.exitCalls===1,"przycisk przełącza wejście i wyjście z pełnego ekranu przez natywne API");
check(fullscreenAudit.helpCalls===1&&fullscreenAudit.activePressed==="true"&&/PEŁNY EKRAN/.test(fullscreenAudit.activeLabel),"iPhone bez Fullscreen API dostaje instrukcję uruchomienia PWA zamiast martwego przycisku");
check(html.includes("#appViewport:fullscreen")&&html.includes('id="btnFullscreen"')&&html.includes('id="fullscreenMenuBtn"'),"pełny ekran zachowuje osobny przycisk w menu i podczas bitwy");
const abilityVisibility=qa.abilityVisibilityAudit();
check(abilityVisibility.medieval.map(function(r){return r.count;}).join(",")==="0,0,1,2,3","zdolności pojawiają się kolejno na poziomach 3, 4 i 5 bez przedwczesnego odblokowania");
check(abilityVisibility.eraTwo.count===3&&abilityVisibility.eraTwo.level>12&&abilityVisibility.eraTwo.canCast,"Deszcz Strzał, Zew Bitwy i Mróz pozostają dostępne od pierwszej bitwy Epoki II");
check(abilityVisibility.fullscreenClass&&html.includes("#appViewport.fullscreenMode #abBar"),"pełny ekran telefonu włącza bezpieczny dok zdolności nad dolną strefą systemową");
check(html.includes('bottom:calc(max(6px,env(safe-area-inset-bottom)) + 28px)'),"dok zdolności jest obniżony o 18 px i nadal uwzględnia bezpieczną strefę iPhone’a");
const balanceAudit=qa.balanceAudit();
const allBalanceRows=balanceAudit.medieval.concat(balanceAudit.earlyModern);
check(allBalanceRows.every(function(r){return r.treeCap<=4;}),"wszystkie poziomy zachowują najwyżej 4 drzewa, a limit 8 dotyczy kart talii, nie żywej armii");
check(Math.max.apply(null,balanceAudit.medieval.map(function(r){return r.eH;}))===3000&&Math.max.apply(null,balanceAudit.medieval.map(function(r){return r.gm;}))===1.42,"mury i nagrody drzew kampanii są obniżone, aby późne bitwy nie puchły");
const healthAudit=qa.castleHealthAudit();
check(healthAudit.before.text==="950 / 950"&&healthAudit.after.text==="813 / 950"&&healthAudit.after.current===Math.floor(healthAudit.actual),"liczba HP pod zamkiem zmienia się razem z rzeczywistym stanem");
check(approx(healthAudit.after.pct,813/950,.00001),"pasek i wartość liczbowa HP korzystają z tego samego odczytu");
check(st.archerRange === 170, "zasięg łucznika = 170");
check(st.spearmanRange === 175 && st.spearmanRange >= st.archerRange, "zasięg oszczepnika = 175 i nie jest mniejszy od łucznika");
check(st.wizardRange === 180, "zasięg czarownika = 180");
check(st.unitSize === 46, "skala postaci desktop = 46 px");
check(st.nextMin === 55 && st.nextMax === 105, "rzadkie gagi: 55–105 s");
const airdropDef=sandbox.window.CASTLE_CONTENT.gags.find(function(g){return g.type==="airdrop";});
check(airdropDef&&airdropDef.weight===.22&&airdropDef.levels.join(",")==="7,8,9,10,11,12","samolot jest rzadkim wariantem wyłącznie późnej połowy kampanii");
check(st.eraId==="medieval", "poziomy korzystają z aktywnego pakietu średniowiecznego");
const deckAudit=qa.deckAudit();
check(deckAudit.max===8&&deckAudit.largest<=8,"każda talia gracza i AI ma najwyżej 8 różnych jednostek");
check(deckAudit.rows.every(function(r){return new Set(r.player).size===r.player.length&&new Set(r.enemy).size===r.enemy.length;}),"talie poziomów nie marnują miejsc na duplikaty");
check(["spearman","monk","wizard","golem"].every(function(k){return deckAudit.demon.recommended.indexOf(k)>=0&&deckAudit.demon.player.indexOf(k)>=0;})&&deckAudit.demon.briefing==="briefing.demonBody","poziom 12 dobiera właściwe kontry i ma raport przed bossem");
const formationAudit=qa.formationAudit();
check(formationAudit.gap>=formationAudit.min-.001&&formationAudit.backVx<34,"maszerujące jednostki zachowują miękki odstęp zamiast nakładać sylwetki");
const battleIntelAudit=qa.battleIntelAudit();
check(battleIntelAudit.top==="warrior"&&battleIntelAudit.damage===42&&battleIntelAudit.castle===55&&battleIntelAudit.enemySupportIgnored,"raport przypisuje wyniki wyłącznie jednostkom gracza, także przy trafieniu zamku");
check(battleIntelAudit.smart[0]==="warrior"&&battleIntelAudit.cards===3&&battleIntelAudit.stored,"przegrana zapisuje wyniki i podpowiada sprawdzoną jednostkę bez zmiany trudności");
const supportBlockAudit=qa.supportBlockAudit();
check(supportBlockAudit.wizardHit>0&&supportBlockAudit.workerDead,"Czarownik trafia i usuwa Drwala zamiast utrzymywać wieczny cel");
check(supportBlockAudit.priority==="warrior","jednostka bojowa ma pierwszeństwo przed bliższym Drwalem");
check(supportBlockAudit.blockerDead&&supportBlockAudit.supportAlive===0&&supportBlockAudit.frontMoved&&supportBlockAudit.backCount===2,"Golem i Czarownik usuwają serię Drwali, a szyk rusza dalej bez trwałego korka");
const armyFreedomAudit=qa.armyFreedomAudit();
check(armyFreedomAudit.pCombat===14&&armyFreedomAudit.eCombat===14&&armyFreedomAudit.extra&&armyFreedomAudit.spent===armyFreedomAudit.cost,"liczba żołnierzy nie ma twardego limitu; kolejny zakup działa i zużywa zasób");
check(armyFreedomAudit.cardCap===8,"limit ośmiu pozostaje wyłącznie limitem rodzajów jednostek w talii");
check(armyFreedomAudit.pWorkers===2&&armyFreedomAudit.eWorkers===2,"Drwale zachowują osobny limit dwóch na stronę, aby nie blokować drzew i szyku");
const unitRulesAudit=qa.unitRulesAudit();
check(unitRulesAudit.catalog===34&&unitRulesAudit.unique===34&&unitRulesAudit.valid&&unitRulesAudit.bossesOutside,"katalog ma 34 jednostki sześciu epok, bossowie poza talią");
check(unitRulesAudit.allAttack&&unitRulesAudit.cannonProjectile&&unitRulesAudit.mortarProjectile&&unitRulesAudit.counters,"każdy z 26 bojowników atakuje, artyleria strzela, a wszystkie odwołania kontr są poprawne");
check(unitRulesAudit.worker&&unitRulesAudit.mason&&unitRulesAudit.healer,"Drwal, Kamieniarz i Mnich zachowują odrębne role wsparcia");
const castleSiegeAudit=qa.castleSiegeAudit();
check(castleSiegeAudit.count===26&&castleSiegeAudit.allPersist,"wszyscy 26 mobilni bojownicy uderzają dokładnie raz i giną przy bramie");
check(castleSiegeAudit.walksToGate&&!castleSiegeAudit.wizard.alive&&castleSiegeAudit.wizard.damage>0,"Czarownik przechodzi od swojego zasięgu do bramy przed ostatnim ciosem");

let lang=qa.setLang("en");
check(lang.lang==="en"&&lang.stored==="en"&&lang.play==="TO BATTLE"&&lang.warrior==="Warrior"&&lang.level1==="Green Fields", "lokalizacja angielska zmienia interfejs, dane i zapisuje wybór");
const briefingEn=qa.briefingAudit();check(briefingEn.body.indexOf("three fireballs")>=0&&briefingEn.units===4,"angielski raport Króla Demonów korzysta ze słownika");
qa.tutorialStart();let tutInfo=qa.tutorialInfo();check(tutInfo.text.indexOf("enemy castle")>=0&&tutInfo.next==="NEXT"&&tutInfo.skip==="SKIP", "angielski samouczek korzysta ze słownika");qa.tutorialStop();
qa.load(1);let endEn=qa.endScene(false);check(endEn.title==="Defeat!"&&/^[A-Z][^ąćęłńóśźż{}]+\.\nTry again!$/.test(endEn.body)&&endEn.stats.indexOf("Battle time")>=0, "angielski ekran końca bitwy jest przetłumaczony");
lang=qa.setLang("pl");
check(lang.lang==="pl"&&lang.play==="DO BOJU"&&lang.warrior==="Wojownik", "powrót do lokalizacji polskiej");
const briefingAudit=qa.briefingAudit();
check(briefingAudit.display==="flex"&&briefingAudit.title==="KRÓL DEMONÓW"&&briefingAudit.body.indexOf("trzy kule")>=0&&briefingAudit.units===4,"raport poziomu 12 pokazuje zagrożenie i cztery polecane jednostki");

let tut=qa.tutorialStart();
check(tut.active&&tut.step===0&&tut.aiFrozen, "samouczek startuje w poziomie 1 i zatrzymuje AI");
tut=qa.tutorialNext();check(tut.step===1, "samouczek prowadzi do Drwala");
tut=qa.tutorialSpawn("warrior");check(tut.step===1&&tut.spawned===0, "samouczek chroni przed przypadkowym zakupem złej jednostki");
tut=qa.tutorialSpawn("drwal");check(tut.step===2, "zakup Drwala przechodzi do Wojownika");
tut=qa.tutorialSpawn("warrior");check(tut.step===3, "zakup Wojownika przechodzi do podsumowania");
tut=qa.tutorialNext();check(!tut.active&&!qa.game().tutorialMode, "ukończenie samouczka uruchamia normalną bitwę");
qa.load(0);check(!qa.state().tutorialActive, "ukończony samouczek nie uruchamia się ponownie automatycznie");

const cannonDesktop = qa.cannonScene(true); save("cannon-desktop.png");
check(cannonDesktop.y > 10 && cannonDesktop.y < st.GY, "kula armatnia widoczna na desktopie");
check(Math.abs(cannonDesktop.vx) > 180, "armata przemieszcza kulę wyraźnie w stronę celu");
check(cannonDesktop.arcHeight >= 88, "armata ma wysoką, czytelną parabolę");

const auraScene=qa.archerScene(); save("archer-profile.png");
check(!auraScene[0]&&!auraScene[1],"aura nie łączy łuczników przeciwnych drużyn");
const formation=qa.formationAura();save("archer-formation.png");check(formation[0]&&formation[1],"dwóch sojuszniczych łuczników aktywuje aurę formacji");
for (const type of ["cloudknight", "moonjanitor", "duckpatrol", "flyingdesk", "firemarshal", "teaballoon", "snowclerk", "vacuumdemon", "runawaybanner", "powderclerk"]) { qa.gagScene(type, 1); save(`gag-${type}.png`); }

qa.load(3);
const arrowShot=qa.rangedShot("archer",true);
check(arrowShot.vy<0&&arrowShot.grav>0&&approx(arrowShot.endX,arrowShot.targetX,1)&&approx(arrowShot.endY,arrowShot.targetY,1), "łucznik trafia kontrolowaną parabolą zamiast strzelać w dół");
const spearShot=qa.rangedShot("spearman",false);
check(spearShot.vx<0&&spearShot.vy<0&&spearShot.grav>0&&approx(spearShot.endX,spearShot.targetX,1)&&approx(spearShot.endY,spearShot.targetY,1), "oszczepnik czerwonych celuje w lewo i trafia parabolą");
const spearScene=qa.spearmanScene(true);save("spearman-release.png");
check(spearScene.type==="spearman"&&spearScene.trail===2&&spearScene.released,"oszczep opuszcza dłoń i jest widoczny podczas lotu");
const fixedStep=qa.fixedStepAudit();
check(fixedStep.steps===3&&approx(fixedStep.time,.05,.00001)&&fixedStep.acc<.00001,"symulacja wykonuje stałe kroki 60 Hz niezależnie od tempa renderowania");
const sweptHit=qa.sweptHitAudit();
check(sweptHit.damage===17&&sweptHit.remaining===0,"szybki oszczep trafia na całej drodze i nie przeskakuje przez cel");

const masonry=qa.masonCycle();
check(masonry.active===2,"jednocześnie pracuje najwyżej 2 kamieniarzy");
check(masonry.stage===3&&masonry.loads===0&&masonry.max===Math.round(masonry.base*1.225),"9 dostaw daje 3 etapy i 22,5% maksymalnego HP zamku");
const masonryImmediate=qa.masonImmediateAudit();
save("mason-first-delivery.png");
check(masonryImmediate.repair>0&&masonryImmediate.loads===1&&masonryImmediate.trips===2&&masonryImmediate.state==="toRock"&&masonryImmediate.pulse>0,"pierwsza dostawa Kamieniarza od razu naprawia mur, pokazuje postęp i rozpoczyna kolejny kurs");
const masonryWalk=qa.masonWalkCycle();
check(masonryWalk.stage===1&&masonryWalk.loads===0&&masonryWalk.active===0,"jeden Kamieniarz wykonuje trzy kursy i kończy pierwszy etap rozbudowy");
const masonScene=qa.masonScene();save("mason-castle-stage3.png");
check(masonScene.rocks===3&&masonScene.stage===3,"poziom 7 pokazuje kamieniołomy, kamieniarza i rozbudowany zamek");
check(!main.includes("g.phase*12%(18)"),"kartki latającego biurka nie używają skokowej pętli modulo");

const counters={pikeKnight:qa.counter("pikeman","knight"),knightArcher:qa.counter("knight","archer"),wizardGolem:qa.counter("wizard","golem")};
check(counters.pikeKnight>1.2&&counters.knightArcher>1.3&&counters.wizardGolem>1.25,"kontry są umiarkowane, ale wyraźnie silniejsze od neutralnego starcia");
const aiAudit=qa.aiAudit();
check(aiAudit.defensive.profile==="defensive"&&aiAudit.defensive.key==="monk","AI defensywne preferuje wsparcie");
check(aiAudit.aggressive.profile==="aggressive"&&aiAudit.aggressive.key==="knight","AI agresywne preferuje szybkie natarcie");
check(aiAudit.siege.profile==="siege"&&aiAudit.siege.key==="golem","AI oblężnicze preferuje jednostkę oblężniczą");
check(aiAudit.chaotic.profile==="chaotic"&&aiAudit.profiles.length===12,"każdy poziom ma przypisaną doktrynę AI");
const bossAudit=qa.bossAudit();
check(bossAudit.moon.bossKey==="moonlord"&&bossAudit.moon.phase===3&&bossAudit.moon.tea&&bossAudit.moon.bounty===150&&bossAudit.moon.reward===150,"poziom 10 ma Władcę Łuny, trzy fazy, przerwę na herbatę i jednorazową nagrodę");
check(bossAudit.demon.bossKey==="demonking"&&bossAudit.demon.phase===3&&bossAudit.demon.shots===3,"poziom 12 ma Króla Demonów i trzy czytelne pociski w fazie finałowej");
check(bossAudit.demon.portalTelegraph===1&&bossAudit.demon.summons===1,"portal Króla Demonów ostrzega przed jednym kontrolowanym przywołaniem");
check(bossAudit.demon.castleAttack&&bossAudit.demon.aliveAtCastle,"boss atakuje zamek cyklicznie i nie znika po pierwszym trafieniu");
for(const stressIdx of [0,6,9]){const sr=qa.stressLevel(stressIdx);check(sr.finite&&sr.peakTotal<=36,`60 s symulacji poziomu ${sr.level} pozostaje płynna przy armii ograniczanej ekonomią (${JSON.stringify(sr)})`);}
const level12Stress=qa.stressLevel(11,180);
check(level12Stress.finite&&level12Stress.peakTotal<=42,"wydłużona symulacja poziomu 12 pozostaje stabilna bez sztucznego limitu żołnierzy");
check(level12Stress.peakProjectiles<=28&&level12Stress.peakEffects<=128,`poziom 12 utrzymuje kontrolowany budżet pocisków i cząstek (${JSON.stringify(level12Stress)})`);

qa.viewport(1280,720,1);const bossMoonDesktop=qa.bossScene(9,2);save("boss-moon-phase2-desktop.png");
const bossDemonDesktop=qa.bossScene(11,3);save("boss-demon-phase3-desktop.png");
check(bossMoonDesktop&&bossMoonDesktop.key==="moonlord"&&bossMoonDesktop.phase===2,"render Władcy Łuny w fazie 2 na desktopie");
check(bossDemonDesktop&&bossDemonDesktop.key==="demonking"&&bossDemonDesktop.phase===3&&bossDemonDesktop.portals===1,"render Króla Demonów i zapowiedzianego portalu na desktopie");
const policeDesktop=qa.policemanScene();save("policeman-scale-desktop.png");
check(approx(policeDesktop.scale,policeDesktop.expected,.0001)&&policeDesktop.policeHeight>=policeDesktop.soldierHeight*.95,"policjant ma wysokość porównywalną z żołnierzem na desktopie");
const humorDesktop=qa.humorScaleAudit();
check(approx(humorDesktop.human,humorDesktop.soldier,.0001)&&humorDesktop.types.length===10,"wszystkie humorystyczne postacie ludzkie korzystają ze skali wojska");
const premiumDesktop=qa.premiumUnitsScene();save("premium-units-desktop.png");
check(premiumDesktop.count===5&&premiumDesktop.monk>0&&premiumDesktop.mason>0&&premiumDesktop.golem>0&&premiumDesktop.wizard>0&&premiumDesktop.spear>0,"mnich, Kamieniarz, Golem, Czarownik i Oszczepnik mają osobne animowane sylwetki na desktopie");
const airdropScene=qa.airdropScene();save("gag-airdrop.png");
check(airdropScene.type==="airdrop"&&airdropScene.plane&&airdropScene.chute&&airdropScene.poop,"gag pokazuje jednocześnie samolot, spadochroniarza i kreskówkowy spadający element");
const rainVisual=qa.abilityScene("arrowRain");save("ability-arrow-rain.png");
const freezeVisual=qa.abilityScene("freeze");save("ability-freeze.png");
const rallyVisual=qa.abilityScene("rally");save("ability-rally.png");
check(rainVisual.arrow&&freezeVisual.freeze&&rallyVisual.rally,"trzy umiejętności mają osobne globalne efekty wizualne");
check(!main.includes("CT.transform(1,0,-.12,1,0,0)"),"Deszcz Strzał wrócił do lekkiej oprawy v4.5 bez szerokich pasów cienia");
const castleDamage=qa.castleDamageAudit();
check(castleDamage.stages.join(",")==="1,2,3"&&castleDamage.pulse>0&&castleDamage.holes===3,"zamek przechodzi przez trzy czytelne progi uszkodzeń");
const castleDamageDesktop=qa.castleDamageScene();save("castle-damage-desktop.png");
check(castleDamageDesktop.player===2&&castleDamageDesktop.enemy===3,"render pokazuje średnie i krytyczne uszkodzenia zamków");
const projectileFx=qa.projectileFxScene();save("projectile-fx-desktop.png");
check(projectileFx.projectiles===5&&["magic","demon","bolt","spear","cannon"].every(function(k){return projectileFx.kinds.indexOf(k)>=0;}),"magia, demon, bełt, oszczep i armata mają różne efekty trafień");
const castleLaundry=qa.castleEvolutionScene(6);save("castle-evolution-laundry-desktop.png");
const castleKettle=qa.castleEvolutionScene(8);save("castle-evolution-kettle-desktop.png");
const castleGuard=qa.castleEvolutionScene(10);save("castle-evolution-guard-desktop.png");
check(castleLaundry.tier===1&&castleLaundry.cameo==="laundry"&&castleKettle.cameo==="kettle"&&castleGuard.tier===2&&castleGuard.cameo==="sleepyGuard","zamek ewoluuje po 6 poziomach, a trzy gagi scenograficzne nie powtarzają się na każdym zamku");
for(const bg of [{i:0,n:"day"},{i:4,n:"night"},{i:10,n:"snow"},{i:11,n:"bloodmoon"}]){qa.levelScene(bg.i);save(`background-${bg.n}.png`);}

qa.viewport(844, 390, 1); qa.load(4); st = qa.state();
check(st.unitSize === 25, "skala postaci telefon = 25 px");
const policePhone=qa.policemanScene();save("policeman-scale-phone.png");
check(approx(policePhone.scale,policePhone.expected,.0001)&&policePhone.policeHeight>=policePhone.soldierHeight*.95,"policjant zachowuje skalę żołnierza na telefonie");
const humorPhone=qa.humorScaleAudit();check(approx(humorPhone.human,humorPhone.soldier,.0001),"postacie humorystyczne zachowują skalę wojska także na telefonie");
const fishermanPhone=qa.fishermanScene(9.25);save("fisherman-castle-phone.png");
check(fishermanPhone.visible&&approx(fishermanPhone.ratio,.72,.0001)&&fishermanPhone.y<fishermanPhone.castleTop,"półpostać wędkarza pozostaje osadzona w wieży także na telefonie");
const cannonPhone = qa.cannonScene(true); save("cannon-phone.png");
check(cannonPhone.y > 8 && cannonPhone.y < st.GY, "kula armatnia widoczna na telefonie");
const bossMoonPhone=qa.bossScene(9,3);save("boss-moon-phase3-phone.png");
const bossDemonPhone=qa.bossScene(11,2);save("boss-demon-phase2-phone.png");
check(bossMoonPhone&&bossMoonPhone.tea>0,"filiżanka Władcy Łuny pozostaje czytelna na telefonie");
check(bossDemonPhone&&bossDemonPhone.key==="demonking","Król Demonów renderuje się na telefonie");
const premiumPhone=qa.premiumUnitsScene();save("premium-units-phone.png");
check(premiumPhone.count===5,"pięć dopracowanych sylwetek zachowuje skalę na telefonie");
const castleDamagePhone=qa.castleDamageScene();save("castle-damage-phone.png");
check(castleDamagePhone.enemy===3,"krytyczne uszkodzenia zamku pozostają czytelne na telefonie");

const introAudit=qa.introAudit();check(introAudit.renderer&&introAudit.noText&&introAudit.duration<14,"intro jest krótsze niż 14 s i nie rysuje napisów");
qa.intro(3.32);save("intro-arrow-phone.png");qa.intro(6.72);save("intro-cone-phone.png");qa.intro(8.56);save("intro-ticket-phone.png");qa.intro(10.72);save("intro-chase-phone.png");
qa.viewport(1280,720,1);qa.intro(3.32);save("intro-arrow-desktop.png");qa.intro(8.56);save("intro-ticket-desktop.png");qa.intro(10.72);save("intro-chase-desktop.png");

qa.viewport(640, 360, 1);
for (let i = 0; i < 12; i++) { qa.levelScene(i); save(`level-${String(i + 1).padStart(2, "0")}.png`); }

qa.load(4);
for (const type of ["chicken", "bathtub", "policeman", "cloudknight", "moonjanitor", "skyfish", "duckpatrol", "flyingdesk", "firemarshal", "teaballoon", "snowclerk", "vacuumdemon", "runawaybanner", "powderclerk"]) {
  qa.setGag(type, 1);
  check(qa.updateGags(1) === 1, `${type}: nie znika po wejściu na ekran`);
  check(qa.updateGags(4) === 1, `${type}: pozostaje widoczny w połowie drogi`);
  check(qa.updateGags(60) === 0, `${type}: znika dopiero za przeciwną krawędzią`);
}
const airdropAudit=qa.airdropAudit();
check(airdropAudit.landed&&airdropAudit.stained&&airdropAudit.cut&&airdropAudit.moved&&airdropAudit.escaped&&!airdropAudit.damaged,"spadochroniarz brudzi żołnierza bez obrażeń, ląduje, odcina czaszę i ucieka poza ekran");
const expectedGags=["chicken","bathtub","policeman","cloudknight","moonjanitor","skyfish","duckpatrol","flyingdesk","firemarshal","teaballoon","snowclerk","vacuumdemon"];
for(let gi=0;gi<expectedGags.length;gi++)check(qa.levelGag(gi+1)===expectedGags[gi],`poziom ${gi+1} ma własny gag: ${expectedGags[gi]}`);
const repeat=qa.repeatGag();check(repeat.before===1&&!repeat.spawned&&repeat.after===0,"gag pojawia się najwyżej raz w bitwie");
const gagDefs=sandbox.window.CASTLE_CONTENT.gags;
check(gagDefs.some(function(g){return g.type==="runawaybanner";})&&gagDefs.some(function(g){return g.type==="powderclerk";}),"dwa nowe abstrakcyjne warianty zwiększają różnorodność bez zwiększania częstotliwości gagów");

const eraTwo=qa.unlockEraTwo();
check(eraTwo.unlocked&&eraTwo.switched&&eraTwo.era==="early-modern"&&eraTwo.levels===6&&eraTwo.completed===12,"Epoka II odblokowuje się po ukończeniu 12 bitew średniowiecza");
const eraTwoDeck=qa.deckAudit();
check(eraTwoDeck.rows.length===6&&eraTwoDeck.largest<=8&&eraTwoDeck.rows.every(function(r){return new Set(r.player).size===r.player.length&&new Set(r.enemy).size===r.enemy.length;}),"sześć poziomów Epoki II zachowuje talie do 8 jednostek");
const eraTwoUnits=qa.earlyModernUnitAudit();
check(eraTwoUnits.catalog===34&&eraTwoUnits.pikeDamage>0&&eraTwoUnits.sapperDamage>0,"Pikinier i Saper mają działające role bojowe oraz kontry");
check(eraTwoUnits.musketType==="musket"&&eraTwoUnits.musketSpeed>500&&eraTwoUnits.mortarType==="mortar"&&eraTwoUnits.mortarArc>=112,"Muszkieter i Moździerz korzystają z odmiennych pocisków i fizyki");
for(const eraIdx of [0,1,2,3,4,5]){const sr=qa.stressLevel(eraIdx);check(sr.finite&&sr.peakTotal<=36,`60 s symulacji Epoki II, poziom ${sr.level}, stabilna armia regulowana zasobami`);}
const eraTwoGags=qa.earlyModernGagAudit();
check(eraTwoGags.length===6&&eraTwoGags.every(function(type){return type==="clockworkduck";}),"mechaniczna kaczka jest rzadkim gagiem wyłącznie Epoki II");
qa.viewport(1280,720,1);qa.earlyModernScene(4);save("era2-canal-desktop.png");
qa.viewport(844,390,1,{top:0,right:47,bottom:21,left:47});qa.earlyModernScene(5);save("era2-foundry-iphone.png");
qa.viewport(1280,720,1);const eraTwoDesktop=qa.earlyModernScene(3);save("era2-units-castle-desktop.png");
check(eraTwoDesktop.scene&&eraTwoDesktop.units.join(",")==="pikeguard,musketeer,sapper,mortar"&&eraTwoDesktop.rocks===3&&eraTwoDesktop.castleStyle==="brick-bastion"&&eraTwoDesktop.standalone,"Epoka II ma własne sylwetki, tło i samodzielny ceglany fort zamiast nakładki na zamek");
qa.viewport(844,390,1,{top:0,right:47,bottom:21,left:47});const eraTwoPhone=qa.earlyModernScene(2);save("era2-units-castle-iphone.png");
check(eraTwoPhone.scene&&eraTwoPhone.units.length===4,"nowe jednostki i bastion mieszczą się na iPhonie z bezpiecznymi marginesami");
qa.gagScene("clockworkduck",1);save("gag-clockwork-duck.png");
const restoredEra=qa.restoreMedieval();check(restoredEra.ok&&restoredEra.era==="medieval"&&restoredEra.levels===12,"powrót z Epoki II zachowuje kampanię średniowieczną");
for(const era of ["industrial","electric","modern","orbital"]){
  const f=qa.futureEra(era,0);check(f.switched&&f.levels===4&&f.abilities,"nowa epoka "+era+" ma cztery bitwy i zachowuje zdolności");
  check(qa.deckAudit().largest<=8,"nowa epoka "+era+" zachowuje limit ośmiu kart");
  for(let i=0;i<4;i++){const r=qa.stressLevel(i,90);check(r.finite&&r.peakTotal<=40,era+" bitwa "+(i+1)+": 90 s stabilnej symulacji");}
  qa.viewport(1280,720,1);qa.futureScene(era,era==="modern"?2:3);save(era+"-desktop.png");
  qa.viewport(844,390,1,{top:0,right:47,bottom:21,left:47});qa.futureScene(era,era==="modern"?2:3);save(era+"-iphone.png");
  qa.setLang("en");check(!qa.futureEra(era,0).name.includes(".level."),era+" ma angielską nazwę poziomu");qa.setLang("pl");
}
qa.viewport(1280,720,1);qa.futureScene("modern",3);save("modern-level-4-restored.png");
check(qa.eraTransition("electric").era==="modern","finał IV otwiera epokę Silniki i Radio");
check(qa.eraTransition("modern").era==="orbital","finał V otwiera Wyprawę Orbitalną");
const modernLevelFour=sandbox.window.CASTLE_FUTURE.levels.modern[3];
check(modernLevelFour.n==="Fort Nieodebranych Meldunków"&&!modernLevelFour.special&&modernLevelFour.eH===1820&&modernLevelFour.ai.includes("fieldgun")&&modernLevelFour.ul.includes("combatmedic"),"Silniki i Radio 4: przywrócono pełny poziom epoki zamiast Osiedla");
const estateAudit=qa.estateAudit();
for(const [key,ok] of Object.entries(qa.estateRouteAudit()))check(ok,"Osiedle dostawy: "+key);
for(const deck of qa.estateDeckAudit()){
  check(deck.actual.join(',')===deck.expected.join(',')&&deck.actual.length<=8,"Osiedle: wyłącznie aktualne karty etapu "+deck.stage);
  check(deck.keys.join(',')===deck.keys.map((_,i)=>String(i+1)).join(','),"Osiedle: skróty zgodne z widoczną talią "+deck.stage);
}
check(html.includes('ESTATE.availableChoices(G)[Number(e.key)-1]'),"Osiedle: klawiatura korzysta z widocznej talii");
for(const [key,ok] of Object.entries(estateAudit))check(ok,"Osiedle: "+key);
for(const [key,ok] of Object.entries(qa.estateTacticsIntegration()))check(ok,"Osiedle taktyka: "+key);
qa.viewport(1280,720,1);
for(const p of [true,false]){
  const early=qa.estateSurrender(p,.3);save("estate-surrender-early-"+p+".png");
  const late=qa.estateSurrender(p,1.8);save("estate-surrender-late-"+p+".png");
  console.log("ESTATE SURRENDER",{collapse:late.collapse,effects:late.effects,rubble:late.rubble,flag:late.flag});
  check(early.drop>0&&early.drop<late.drop&&late.flag&&late.winnerStanding,"Osiedle: tylko przegrany gospodarz osuwa się za parapet i poddaje");
  check(late.over&&late.collapse===0&&late.holes===0&&late.rubble===0&&late.fires===0&&late.effects===0&&late.shots===0,"Osiedle: brak wyburzenia, pęknięć, iskier i walki po poddaniu");
  check(!late.message.includes("remont")&&late.stats.includes("Nasi wycofani"),"Osiedle: finał opisuje poddanie, nie zabijanie ani remont");
}
check(sandbox.window.CASTLE_ESTATE.styleVersion==="8.25.0"&&["hero-loggia","recessed-window-reveals","side-wall-perspective","balcony-cast-shadows"].every(k=>sandbox.window.CASTLE_ESTATE.baseGrammar.includes(k)),"Osiedle v8.8: loggia, wnęki, boczne płaszczyzny i cienie balkonów");
const roomLight=sandbox.window.CASTLE_ESTATE.roomLight;
check(qa.estateSnackLabel()==='Zagrycha','Osiedle: stały podpis Zagrycha bez dopisywania potrawy');
for(const [key,value] of Object.entries(qa.estateWeatherAudit()))check(value,'Pogoda: automatyczny cykl '+key);
for(const viewport of [[1280,720],[667,375]]){qa.viewport(viewport[0],viewport[1],1);const rain=qa.estateRainScene();check(rain.pure&&rain.slip,'Deszcz: widoczny poślizg i brak mutacji podczas renderu '+viewport);save('estate-rain-'+viewport.join('x')+'.png');}qa.viewport(1280,720,1);
const backgroundRoom=sandbox.window.CASTLE_ESTATE.backgroundRoom;
let darkFloors=0,occupied=0,periodic=true;const hues=new Set();
for(let b=0;b<8;b++)for(let floor=0;floor<12;floor++){let lit=0;for(let flat=0;flat<16;flat++){const r=backgroundRoom(b,floor,flat,true);if(r.level){lit++;occupied++;hues.add(r.tone);}if((r.level>0)!==(backgroundRoom(b,floor+1,flat+1,true).level>0))periodic=false;}if(!lit)darkFloors++;}
check(darkFloors>5&&occupied>100&&occupied<700&&hues.size===5&&!periodic,'Tło: ciemne piętra, różne temperatury i brak ukośnego wzoru świateł');
const roomSeeds=Array.from({length:96},(_,i)=>113+i*67);
const rooms=roomSeeds.map(seed=>roomLight(seed,0,true));
check(new Set(rooms.map(r=>r.tone)).size===5&&rooms.some(r=>r.level===0)&&rooms.some(r=>r.level>.5),"Okna: pięć temperatur światła i niezależne ciemne mieszkania");
check(rooms.every(r=>r.period>=43&&r.period<=114)&&new Set(rooms.map(r=>r.period)).size>90,"Okna: długie, niesynchronizowane rytmy mieszkań");
check(roomSeeds.some(seed=>roomLight(seed,0,true).level!==roomLight(seed,150,true).level),"Okna: oświetlenie zmienia się wraz z czasem gry");
check(roomSeeds.some(seed=>roomLight(seed,80,true).level!==roomLight(seed+606,80,true).level),"Okna: przeciwne bloki nie są lustrzanym wzorem");
check(roomSeeds.reduce((s,seed)=>s+roomLight(seed,80,true).level,0)>roomSeeds.reduce((s,seed)=>s+roomLight(seed,80,false).level,0),"Okna: nocą więcej światła niż za dnia");
let bounded=true,smooth=true,reproducible=true;
for(const seed of roomSeeds.slice(0,24)){for(let t=0;t<240;t+=.1){const a=roomLight(seed,t,true),b=roomLight(seed,t+1/120,true);bounded=bounded&&a.level>=0&&a.level<=.9;smooth=smooth&&Math.abs(a.level-b.level)<.01;reproducible=reproducible&&JSON.stringify(a)===JSON.stringify(roomLight(seed,t,true));}}
check(bounded&&smooth&&reproducible,"Okna: płynne, ograniczone przejścia niezależne od liczby renderowanych klatek");
for(const time of [0,75,150]){check(qa.estateLightingScene(time),"Okna: render nie zmienia stanu bitwy przy t="+time);save("estate-lighting-"+time+".png");}
const estateBattle=qa.estateBattle("mixed");
const wetBattle=qa.estateBattle("mixed",240,true);console.log('ESTATE WET BATTLE',JSON.stringify(wetBattle));check(wetBattle.over&&wetBattle.finite&&wetBattle.recruited>3,'Deszcz: pełna bitwa kończy się i zachowuje działające oddziały');
const iceBattle=qa.estateBattle('mixed',240,'ice');console.log('ESTATE ICE BATTLE',JSON.stringify(iceBattle));check(iceBattle.over&&iceBattle.finite&&iceBattle.recruited>3,'Gołoledź: pełna bitwa kończy się, bez trwałego korka');
console.log("ESTATE MIXED BATTLE",JSON.stringify(estateBattle));
check(estateBattle.recruited>3&&estateBattle.kills>0,"Osiedle: pełna bitwa używa prawdziwych jednostek");
const estateBottles=qa.estateBattle("bottles");
console.log("ESTATE BOTTLES BATTLE",JSON.stringify(estateBottles));
const mixedMinute=qa.estateBattle("mixed",60),bottlesMinute=qa.estateBattle("bottles",60);
console.log("ESTATE SAME-TIME DEFENCE",JSON.stringify({mixed:mixedMinute.hp,bottles:bottlesMinute.hp}));
check(mixedMinute.hp>bottlesMinute.hp,"Osiedle: ekipa osłania gospodarza w pierwszej minucie");
check(estateBattle.won&&estateBattle.over&&estateBattle.finite&&estateBattle.seconds<240,"Osiedle: pełna bitwa kończy się zwycięstwem i zachowuje działające dostawy");
for(const viewport of [[1280,720],[1950,1100],[844,390],[667,375]]){
  qa.viewport(viewport[0],viewport[1],1);
  const geometry=qa.estateGeometryAudit();
  const adultScale=sandbox.window.CASTLE_ESTATE_TACTICS.actorScale(viewport[1]);
  for(let stage=0;stage<12;stage++){
    const d=sandbox.window.CASTLE_ESTATE.serviceDoor({W:viewport[0],H:viewport[1],GY:viewport[1]*.82,estate:{segment:stage}});
    check(d.h>=64*adultScale&&d.w>=20*adultScale,"Osiedle: drzwi mieszczą dorosłego dostawcę, etap "+stage+", "+viewport.join("×"));
  }
  qa.estateNewSquadScene();save("estate-new-squad-"+viewport.join("x")+".png");
  check(qa.estateRaidScene(),"Osiedle: obie strony wracają z kredytami, bez białej flagi");save("estate-raid-"+viewport.join("x")+".png");
  for(const pair of [[1,.44],[4,.51],[10,.58],[11,.44]]){qa.estateDeliveryScene(pair[0],pair[1]);save("estate-door-"+viewport.join("x")+"-"+pair[0]+".png");}
  const combat=qa.estateCombatScene();save("estate-combat-"+viewport.join("x")+".png");
  qa.estateSurrender(false,1.5);save("estate-peace-"+viewport.join("x")+".png");
  check(combat.count===6&&combat.cards===8,"Osiedle: trzy sylwetki obu stron i osiem kart przy "+viewport.join("×"));
  check(geometry.gap>geometry.width*.34&&geometry.aimMatchesFace,"Osiedle: wolny środek i trafienie w widoczną twarz przy "+viewport.join("×"));
  for(const segment of [0,1,4,7,11]){
    qa.estateSegmentScene(segment);
    save("estate-"+viewport.join("x")+"-"+segment+".png");
  }
}
const estateActors=sandbox.window.CASTLE_ESTATE_TACTICS;
check(qa.estateRobbedNextTrip(),'Robbed trader delivers only the remainder, stays employed and starts a full new cargo without duplicate pay');
for(const viewport of [[1280,720],[667,375]]){qa.viewport(...viewport,1);for(const food of [false,true]){const r=qa.estateTheftAudit(food);check(r.pure&&(food?r.foodP===1&&r.foodE===0&&r.player===0&&r.enemy===0&&r.notice==='robbed':r.player===8&&r.enemy===8),'Stolen cargo settles once with conserved credits or meal '+food+' '+viewport);save('estate-theft-'+viewport[0]+'-'+food+'.png');}}qa.viewport(1280,720,1);
for(const size of [[1280,720],[667,375]]){qa.viewport(...size,1);for(const time of [0,8,14]){check(qa.estateIncomeScene(time),'Income HUD and automatic traders render without mutating state '+size+' '+time);save('estate-income-'+size[0]+'-'+time+'.png');}}qa.viewport(1280,720,1);
for(const stage of [null,0,5,10,11]){
  const results=[1/30,1/120,.25].map(dt=>qa.estateEconomyAudit(stage,dt));
  for(const r of results)check(r.start.workers===1&&r.end.workers===1&&r.gold>0&&r.gold===r.enemyGold&&r.gold===r.earned&&r.deliveries>=4&&r.count===2&&r.pure&&r.frozen,'Automatic traders recover from zero credits, repeat, freeze at end and remain bounded '+stage);
  assert.deepEqual(results.map(r=>r.gold),[results[0].gold,results[0].gold,results[0].gold],'Income must not depend on FPS');
}
const workforce=qa.estateWorkforceAudit();check(workforce.one===1&&workforce.bought&&workforce.paid===76&&workforce.limit&&workforce.food&&workforce.duplicate&&workforce.workers===2&&workforce.foodStock===1&&workforce.count===3,'Second trader is a one-time investment; food has a separate bounded delivery slot');
for(const stage of [0,10])for(const side of [true,false])for(const cap of [false,true]){
  const r=qa.estateDeliveryAudit(stage,side,cap),gain=Math.min(stage===10?28:16,9999-r.paid);
  check(r.early&&r.duplicate&&r.end===r.paid+gain&&r.reward===gain&&r.notice===gain&&r.earned===(side?gain:0),'Supply is paid exactly once on return, contract survives stage changes and respects cap '+stage+' '+side+' '+cap);
}
for(const size of [[1280,720],[667,375]]){qa.viewport(...size,1);for(const seed of [0,1])for(const time of [16,20,21,24,31]){const r=qa.estateNeighbourScene(seed,time);check(r.pure,'Background pedestrians never mutate combat');save('estate-neighbours-'+size[0]+'-'+seed+'-'+time+'.png');}}
const neighbourArt=sandbox.window.CASTLE_ESTATE;
for(const seed of [0,1,8,996])for(const start of [48,70,93])for(let clock=0;clock<210;clock+=.25){
  const g={estate:{ambient:{enabled:true,start,lampSeed:seed},tactics:{clock}}},p=neighbourArt.neighbourhoodPose(g);
  if(p.visible){assert(!(clock>=start&&clock<start+12),'Civilian cameo overlaps the main gag');assert(Number.isFinite(p.x)&&p.x>=-.1&&p.x<=1.1);}
  g.over=true;assert(!neighbourArt.neighbourhoodPose(g).visible);
}
qa.viewport(1280,720,1);
const detailFrames=[];
for(const segment of sandbox.window.CASTLE_ESTATE.segments){
  const tile=createCanvas(300,180),cx=tile.getContext('2d'),before=JSON.stringify(segment);
  sandbox.window.CASTLE_ESTATE.landmarkDetails(cx,segment,150,168);
  assert.equal(JSON.stringify(segment),before,'landmark details cannot mutate stage data');
  assert(cx.getImageData(0,0,300,180).data.some((v,i)=>i%4===3&&v>0),'empty stage details '+segment.id);
  detailFrames.push(tile.toBuffer('image/png').toString('base64'));
}
check(new Set(detailFrames).size===12,'Every estate stage has distinct non-empty detail artwork');
for(const size of [[1280,720],[667,375]]){
  qa.viewport(size[0],size[1],1);
  const contact=createCanvas(1280,540),cc=contact.getContext('2d');
  for(let stage=0;stage<12;stage++){
    check(qa.estateDetailScene(stage),'Stage detail render is pure '+stage+' '+size);
    save('estate-detail-'+size[0]+'-'+stage+'.png');
    // Snapshot the reused gameplay canvas: native drawing may defer reading it.
    const snapshot=createCanvas(canvas.width,canvas.height);
    snapshot.getContext('2d').putImageData(canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height),0,0);
    cc.drawImage(snapshot,stage%4*320,Math.floor(stage/4)*180,320,180);
  }
  fs.writeFileSync(path.join(__dirname,'renders/estate-all-details-'+size[0]+'.png'),contact.toBuffer('image/png'));
}
qa.viewport(1280,720,1);
for(const size of [[1280,720],[667,375]]){
  qa.viewport(size[0],size[1],1);
  for(const t of [-1,0,2,3.4,5,6.8,8,11.9,12,100]){const gag=qa.estatePigeonScene(t);check(gag.pure&&!gag.car&&gag.pose.visible===(t>=0&&t<12),'Pigeon gag: pure, bounded and mutually exclusive '+size+' '+t);if(gag.pose.visible){for(const value of Object.values(gag.pose))if(typeof value==='number')assert(Number.isFinite(value));save('estate-pigeon-'+size[0]+'-'+t+'.png');}}
}
qa.viewport(1280,720,1);
for(const viewport of [[1280,720],[667,375]]){
  qa.viewport(viewport[0],viewport[1],1);
  for(const p of [true,false])for(const time of [.3,1,3]){const entry=qa.estateEntryScene(p,time);check(entry.pure&&entry.inside&&!entry.returning,'Block entry is visible, read-only and not a returning raider '+viewport+' '+p+' '+time);save('estate-entry-'+viewport.join('x')+'-'+p+'-'+time+'.png');}
  const plaster=qa.estatePlasterScene();check(plaster.triggered&&plaster.pure&&plaster.expired,'Bottle plaster chips are triggered, pure and expire '+viewport);save('estate-plaster-'+viewport.join('x')+'.png');
}
qa.viewport(1280,720,1);
const estateMaterials=sandbox.window.CASTLE_ESTATE.periodMaterials;
const estateArt=sandbox.window.CASTLE_ESTATE;
check(new Set(Array.from({length:997},(_,seed)=>estateArt.ambientKind(seed))).size===4,'Four deterministic background gag variants, no extra random draws');
for(const size of [[1280,720],[667,375]]){
  qa.viewport(size[0],size[1],1);
  for(const kind of ['cat','umbrella']){
    const frames=[];
    for(const t of [-1,0,2,3,4,5,5.5,6,8,11.99,12,100000]){
      const result=qa.estateStreetGagScene(kind,t);
      check(result.pure&&!result.car&&!result.pigeon&&result.pose.visible===(t>=0&&t<12),'Exclusive bounded street gag '+kind+' '+t+' '+size);
      if(result.pose.visible){for(const value of Object.values(result.pose))if(typeof value==='number')assert(Number.isFinite(value));frames.push(canvas.toBuffer('image/png').toString('base64'));save('estate-gag-'+kind+'-'+size[0]+'-'+t+'.png');}
    }
    assert(new Set(frames).size>=7,'Gag must have visibly different animation phases');
    assert(!qa.estateStreetGagScene(kind,4,false).pose.visible,'Disabled gags stay disabled');
    assert(qa.estateStreetGagScene(kind,0).pose.x<-.05&&qa.estateStreetGagScene(kind,11.99).pose.x>1.05,'Gag enters and leaves beyond the viewport');
    const before=qa.estateStreetGagScene(kind,5.999).pose,after=qa.estateStreetGagScene(kind,6.001).pose;
    assert(Math.abs(before.x-after.x)<.001&&Math.abs(before.lift-after.lift)<.01,'No teleport at the exit transition');
  }
}
qa.viewport(1280,720,1);
function swatchValue(hex){const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16));return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;}
for(const period of ['1988','1997'])for(const night of [false,true]){
  const m=estateMaterials(period,night);
  check(swatchValue(m.facade)-swatchValue(m.side)>25,'Facade separates from shaded side '+period+' '+night);
  check(swatchValue(m.far)>swatchValue(m.near)+8,'Depth planes remain separated '+period+' '+night);
  check(swatchValue(m.facade)<170&&swatchValue(m.enemyFacade)<175,'Estate concrete avoids the old pale pastel values '+period+' '+night);
}
check(estateMaterials('1988',false).booth==='#183e2a'&&estateMaterials('1988',false).phone==='#e5b832','Dark green cabin contains a yellow payphone');
check(estateMaterials('1988',false).boothType==='glazed-green'&&estateMaterials('1997',false).boothType==='open-blue','Historical props: green glazed cabin and later blue open phone shell');
check(estateMaterials('1988',false).facade!==estateMaterials('1997',false).facade,'Historical facade materials distinguish the two periods');
for(const period of ['1988','1997']){
  const day=estateMaterials(period,false),night=estateMaterials(period,true);
  check(day.facade!==night.facade&&day.far!==night.far,'Historical materials preserve night shading '+period);
  check(day.player!==day.enemy&&night.player!==night.enemy,'Historical palette retains team contrast '+period);
  check(day.facade!==day.enemyFacade&&night.facade!==night.enemyFacade,'Whole facades differ, not just narrow team stripes '+period);
}
const contactSheet=createCanvas(720,330),contactCtx=contactSheet.getContext('2d');
contactCtx.fillStyle='#33434c';contactCtx.fillRect(0,0,720,330);
for(const [row,kind] of ['dres','heavy','boxer'].entries()){
  for(const [col,hurt] of [.24,.20,.15,.10,.04,0].entries()){
    const u={kind,isP:row!==1,hp:80,max:150,hurt,hitPower:row===1?1.4:.7},before=JSON.stringify(u);
    estateActors.figure(contactCtx,u,col*120+55,row*110+100,1.3);
    assert.equal(JSON.stringify(u),before,'contact graphics must not change combat');
  }
}
fs.writeFileSync(path.join(__dirname,'renders/estate-contact-reactions.png'),contactSheet.toBuffer('image/png'));
for(const surface of ['water','ice']){
  const sheet=createCanvas(960,estateActors.cards.length*110),cx=sheet.getContext('2d');
  cx.fillStyle='#ded5bc';cx.fillRect(0,0,sheet.width,sheet.height);
  for(const [row,card] of estateActors.cards.entries()){
    const frames=[];
    for(const [col,q] of [0,.14,.3,.43,.58,.76,.9,1].entries()){
      const duration=surface==='ice'?1.1:.8,u={kind:card.id,isP:row%2===0,hp:card.hp,max:card.hp,slip:duration*(1-q),slipDuration:duration,slipSurface:surface,walk:0,animTime:0};
      const tile=createCanvas(120,110),tc=tile.getContext('2d'),before=JSON.stringify(u);
      estateActors.figure(tc,u,55,98,1.25);assert.equal(JSON.stringify(u),before);
      frames.push(tile.toBuffer('image/png').toString('base64'));cx.drawImage(tile,col*120,row*110);
      cx.fillStyle='#233238';cx.font='10px sans-serif';cx.fillText(card.id+' '+q,col*120+3,row*110+12);
    }
    check(new Set(frames).size>=7,'Articulated '+surface+' fall: '+card.id);
  }
  fs.writeFileSync(path.join(__dirname,'renders/estate-slip-'+surface+'.png'),sheet.toBuffer('image/png'));
}
const settlingSheet=createCanvas(660,270),settlingCtx=settlingSheet.getContext('2d');settlingCtx.fillStyle='#ded5bc';settlingCtx.fillRect(0,0,660,270);
for(const [row,kind] of ['dres','heavy','cart'].entries()){const frames=[],u={kind,isP:true,walk:.7,animTime:1,moving:false,locomotion:1};for(let frame=0;frame<6;frame++){if(frame)estateActors.updateLocomotion(u,1/30,false);const tile=createCanvas(110,90),cx=tile.getContext('2d'),before=JSON.stringify(u);estateActors.figure(cx,u,35,80,1.1);assert.equal(JSON.stringify(u),before);frames.push(tile.toBuffer('image/png').toString('base64'));settlingCtx.drawImage(tile,frame*110,row*90);}check(new Set(frames).size>=5,'Animacja: stopniowe osiadanie po zatrzymaniu — '+kind);}
fs.writeFileSync(path.join(__dirname,'renders/estate-stopping-poses.png'),settlingSheet.toBuffer('image/png'));
const poseKinds=[...estateActors.cards.map(c=>c.id),'courier'];
const poseSheet=createCanvas(800,poseKinds.length*84),poseContext=poseSheet.getContext('2d');
poseContext.fillStyle='#ded5bc';poseContext.fillRect(0,0,800,poseKinds.length*84);
for(const [row,kind] of poseKinds.entries()){
  const frames=[];
  for(let frame=0;frame<6;frame++){
    const u={kind,isP:true,moving:frame<3,walk:frame*Math.PI/2,animTime:frame*.25,wind:frame===3?.11:0,follow:frame===4?.2:0,hurt:frame===5?.2:0,cargo:kind==='courier'};
    const before=JSON.stringify(u),tile=createCanvas(100,80),cx=tile.getContext('2d');
    estateActors.figure(cx,u,45,76,1.1);assert.equal(JSON.stringify(u),before,'drawing cannot advance animation or combat');
    frames.push(tile.toBuffer('image/png').toString('base64'));poseContext.drawImage(tile,frame*125+45,row*84);
  }
  check(new Set(frames).size===6,'Osiedle: odrębne klatki ruchu, zamachu, uderzenia i reakcji — '+kind);
}
fs.writeFileSync(path.join(__dirname,'renders/estate-animation-poses.png'),poseSheet.toBuffer('image/png'));
const portraits=[];
for(const viewport of [[1280,720],[667,375]]){qa.viewport(viewport[0],viewport[1],1);const music=qa.estateMusicScene();check(music.pure&&music.playing&&music.disrupted,'Muzyka: widoczny efekt na przeciwniku bez mutowania stanu przy renderze '+viewport);save('estate-music-'+viewport.join('x')+'.png');}qa.viewport(1280,720,1);
for(const unit of estateActors.cards){const tile=createCanvas(64,64),cx=tile.getContext('2d');cx.translate(25,15);cx.scale(2.5,2.5);estateActors.portrait(cx,{kind:unit.id},0,'#528caa');portraits.push(tile.toBuffer('image/png').toString('base64'));}
check(new Set(portraits).size===estateActors.cards.length,'Osiedle: trzynaście odrębnych twarzy i nakryć głowy, bez identycznych portretów');
for(const isP of [true,false]){
  const tile=createCanvas(120,100),cx=tile.getContext('2d');estateActors.figure(cx,{kind:'heavy',isP},60,90,1);
  function silhouetteWidth(y){const pixels=cx.getImageData(0,y,120,1).data;let first=120,last=-1;for(let x=0;x<120;x++)if(pixels[x*4+3]>64){first=Math.min(first,x);last=x;}return last-first+1;}
  check(silhouetteWidth(66)>silhouetteWidth(42)*1.3,'Heniek: brzuch jest wyraźnie szerszy od ramion, strona '+isP);
  const transform=cx.getTransform();assert.deepEqual([transform.a,transform.b,transform.c,transform.d,transform.e,transform.f],[1,0,0,1,0,0]);
  const card=createCanvas(56,56),cc=card.getContext('2d');estateActors.figure(cc,{kind:'heavy',isP},26,54,.8);
  check(!Array.from(cc.getImageData(0,0,1,56).data).some((v,i)=>i%4===3&&v)&&!Array.from(cc.getImageData(55,0,1,56).data).some((v,i)=>i%4===3&&v),'Heniek: okrągła sylwetka mieści się na karcie, strona '+isP);
}
qa.viewport(1280,720,1);
for(const segment of [2,3,5,6,8,9,10]){qa.estateSegmentScene(segment);save("estate-1280x720-"+segment+".png");}
qa.estateExpressionScene("drink");save("estate-expression-drink.png");
qa.estateExpressionScene("hit");save("estate-expression-hit.png");
const stageFlow=qa.estateStageFlow();
check(stageFlow.retry===4&&stageFlow.fresh,"Osiedle: powtórka po przegranej zostaje na tym samym etapie i zaczyna go od nowa");
check(stageFlow.next===5&&/6\/12/.test(stageFlow.nextLabel),"Osiedle: wygrany etap prowadzi do następnego");
check(/LISTA ETAPÓW|STAGE LIST/.test(stageFlow.lastLabel),"Osiedle: po ostatnim etapie wraca się do listy");
check(stageFlow.left&&stageFlow.chapter===null,"Osiedle: wybrany etap nie przecieka do innych bitew ani do rozdziału");
let previousMorale=0;
for(let i=0;i<12;i++){const start=qa.estateStageStart(i);check(start.pMax===start.eMax&&start.pHp===start.pMax&&start.eHp===start.eMax&&start.pGold===start.eGold&&start.pB===start.eB,"Osiedle: etap "+(i+1)+" daje obu stronom ten sam start");check(start.pMax>previousMorale,"Osiedle: morale rośnie w etapie "+(i+1));previousMorale=start.pMax;}
for(const i of [0,4,10]){const only=qa.estateBottlesOnly(i);check(only.over&&!only.won,"Osiedle: same butelki bez ekipy nie wygrywają etapu "+(i+1));}
const shortLabels=qa.estateCardLabel();
check(shortLabels.some(function(l){return /^BRAK\n\d+$/.test(l);})&&shortLabels.every(function(l){return l.split("\n").every(function(row){return row.length<=6;});}),"Osiedle: karta mówi krótko, ilu kredytów brakuje");
qa.estateLeave();
const lateMedieval=balanceAudit.medieval.filter(function(r){return r.id===11||r.id===12;});
check(lateMedieval.every(function(r){return r.eH<r.pH;})&&deckAudit.rows.filter(function(r){return r.id===11||r.id===12;}).every(function(r){return r.enemy.indexOf("mason")<0;}),"poziomy 11 i 12: zamek wroga nie jest wieloma minutami skubania muru");
for(let i=0;i<12;i++){const lock=qa.estateSegmentLock(i);check(lock.before===i&&lock.after===i,"Osiedle: test etapu "+i+" pozostaje w wybranej scenie");}
check(qa.estateIsolationAudit(),"Osiedle: ukończenie i wyjście zachowują zapis oraz poprzednią epokę");
check(qa.estatePaletteAudit(),"Osiedle: finał ma nocne niebo, a pierwszy etap paletę dzienną");
const occlusionCanvas=createCanvas(1280,590),occlusionCtx=occlusionCanvas.getContext("2d");
function estateWallPixel(sky){
  occlusionCtx.fillStyle=sky;occlusionCtx.fillRect(0,0,1280,590);
  sandbox.window.CASTLE_ERA_ART.backdrop(occlusionCtx,1280,590,"modern","estate");
  return Array.from(occlusionCtx.getImageData(690,300,1,1).data).join(",");
}
check(estateWallPixel("#ff0000")===estateWallPixel("#0000ff"),"Osiedle: nieprzezroczysty blok zasłania światło nieba");
const intactCanvas=createCanvas(1280,590),intactCtx=intactCanvas.getContext("2d");
const intactBase={x:0,w:180,h:260,isP:true,max:2200,hp:2200,collapseT:0};
function estateBasePixels(){intactCtx.clearRect(0,0,1280,590);sandbox.window.CASTLE_ERA_ART.drawBase(intactCtx,intactBase,590,"modern","estate",0);return intactCanvas.toBuffer("image/png");}
const healthyBase=estateBasePixels();intactBase.hp=0;intactBase.collapseT=1;
check(healthyBase.equals(estateBasePixels()),"Osiedle: konstrukcja w cache pozostaje identyczna; ślady awantury są osobną warstwą");
for(const night of [false,true])for(const p of [true,false]){const frames=[];for(const ratio of [1,.75,.5,.25,0]){const audit=qa.estateWearScene(ratio,p,night);check(audit.pure&&audit.collapse===0&&audit.holes===0&&audit.fires===0&&audit.rubble===0,'Gradacja: czysty render bez burzenia '+[night,p,ratio]);frames.push(canvas.toBuffer('image/png').toString('base64'));if(p&&night)save('estate-wear-'+Math.round(ratio*100)+'.png');}check(new Set(frames).size===5,'Gradacja: pięć rozróżnialnych stanów gospodarza i elewacji '+[night,p]);}
for(const c of estateActors.cards){const frames=[];for(const ratio of [1,.75,.5,.25]){const tile=createCanvas(100,90),cx=tile.getContext('2d'),u={kind:c.id,isP:true,hp:c.hp*ratio,max:c.hp,walk:0,animTime:0};const before=JSON.stringify(u);estateActors.figure(cx,u,35,80,1.2);assert.equal(JSON.stringify(u),before);frames.push(tile.toBuffer('image/png').toString('base64'));}check(new Set(frames).size===4,'Postacie: stopnie zmęczenia bez zmiany statystyk — '+c.id);}
qa.viewport(667,375,1);qa.estateWearScene(.25,true,true);save('estate-wear-phone.png');qa.viewport(1280,720,1);
check(sandbox.window.CASTLE_ESTATE.artCache()<=4&&sandbox.window.CASTLE_ESTATE.baseCache()<=4,"Osiedle: przejście przez sceny i rozmiary ekranu nie powiększa cache bez końca");
check(html.includes("CREST_MAX_FILE_SIZE=30*1024*1024")&&html.includes("createImageBitmap(file,{imageOrientation:\"from-image\"})")&&html.includes("URL.createObjectURL")&&html.includes("isLikelyCrestFile"),"produkcyjny uploader obsługuje duże zdjęcia, orientację aparatu, HEIC i Safari fallback");
check(html.includes('for="crestFileP"')&&html.includes('for="crestFileE"')&&html.includes('id="crestStatus"'),"natywne etykiety otwierają selektor pliku i pokazują wynik operacji");
const crestProduction=qa.crestProductionAudit();
check(crestProduction.heicWithoutMime&&crestProduction.jpegWithMime&&crestProduction.rejectsText&&crestProduction.maxBytes===30*1024*1024,"test uruchamia reguły faktycznie używanego produkcyjnego importu twarzy");
const nr=qa.nextRulesAudit();
check(nr.total===34&&nr.eras===6&&nr.coherent,"34 bitwy w sześciu epokach; nowe talie obu stron zawierają wyłącznie wojska swojej epoki");
check(nr.healing&&nr.ammo&&nr.helpers&&nr.names&&nr.counters,"nowi medycy leczą, działa zużywają amunicję, pomocnicy mają kostiumy i poprawne nazwy, kontry działają");
check(nr.unlock&&nr.restored,"odblokowanie V/VI wymaga poprzedniego rozdziału, tryb testowy nie zmienia zapisu");
const fw=qa.futureWeapons();check(fw.heals&&fw.shoots&&fw.electric,"Sanitariusz leczy, działo strzela, impuls ma własny efekt");
const eq=qa.gateQueue();check(eq.cleared&&eq.enemy,"12 żołnierzy opuszcza bramę po ciosie, reguła działa także dla przeciwnika");
check(qa.eraTransition("industrial").era==="electric","przycisk po finale Epoki III rzeczywiście otwiera Epokę IV");
const ab=qa.audioBudget();check(ab.bounded&&ab.recovered&&ab.compressor,"audio ogranicza głosy, odzyskuje budżet i ma kompresor sumy");
qa.restoreMedieval();
qa.viewport(640,360,1);

qa.load(4); const rain = qa.cast("arrowRain");
check(rain.queued === 30 && rain.arrowFx, "Deszcz Strzał: 3 fale / 30 strzał");
const pauseTap=qa.pauseTapAudit();
check(pauseTap.stopped&&pauseTap.resumed&&pauseTap.stays,"Dotknięcie ekranu pauzy wznawia bitwę także bez klawiatury");
const rainClock=qa.rainClockAudit();
check(rainClock.paused===30&&rainClock.left===0&&rainClock.fired>=10,"Deszcz Strzał czeka razem z pauzą i spada według czasu bitwy");
const endOnce=qa.endScreenAudit();
check(endOnce.early===0&&endOnce.shown===1&&endOnce.won===true&&endOnce.quitShown===1&&endOnce.quitKeepsBattle,"plansza końca pojawia się raz, a wyjście przed nią nie gubi wygranej");
const jam=qa.antiJamAudit();
check(jam.passesP&&jam.passesE,"wojownik mija stojących sojuszników i dochodzi do walki po obu stronach");
check(jam.inside,"cofający się i odrzuceni żołnierze nie wchodzą w zamek ani za ekran");
check(jam.bossInFront,"boss pozostaje przed własnym zamkiem, gdzie można go trafić");
check(jam.gateStrike,"żołnierz przy samej bramie uderza w mur zamiast czekać");
check(jam.siege.p<=2.5&&jam.siege.e<=2.5,"tłum 24 żołnierzy przy bramie nie stoi dłużej niż 2,5 s");
const physics=qa.physicsAudit();if(process.env.QA_DEBUG)console.log(JSON.stringify(physics));
check(physics.light>physics.heavy*2&&physics.symmetric,"odrzut zależy od masy i działa tak samo po obu stronach");
check(physics.lies&&physics.onGround&&physics.gone,"trafiony żołnierz pada w stronę uderzenia, leży na ziemi i znika");
check(physics.peak>.85&&physics.sameTempo,"cios trafia w szczycie zamachu bez zmiany tempa ataku");
qa.load(4); const frost = qa.cast("freeze");
check(approx(frost.freeze, 3.8)&&frost.freezeBurst, "Mróz trwa 3,8 s i ma osobną falę lodu");
qa.load(4); const rallyCast=qa.cast("rally");
check(rallyCast.rallyFx,"Zew Bitwy ma osobny globalny sygnał wizualny");

const audioAudit=qa.audioAudit();
check(audioAudit.keys.length===10&&audioAudit.master>0&&audioAudit.motifs>0&&audioAudit.started>=20,"dziesięć rodzin dźwięku ma osobne procedury, warstwy i niezależny poziom motywów");
const campaignAudit=qa.campaignAudit();
check(campaignAudit.era==="medieval"&&campaignAudit.mapPoints===12,"mapa kampanii korzysta z 12 punktów aktywnego pakietu epoki");
check(campaignAudit.reward1===3&&campaignAudit.reward2===0&&campaignAudit.points===campaignAudit.before+3,"pieczęcie są przyznawane tylko za pierwsze ukończenie poziomu");
check(campaignAudit.stored&&campaignAudit.upgPoints===campaignAudit.points,"postęp i punkty ulepszeń wracają z trwałego zapisu kampanii");

const performanceAudit=qa.performanceAudit();
check(performanceAudit.low&&performanceAudit.adaptive&&performanceAudit.mode==="adaptive","tryb oszczędny może zostać włączony automatycznie bez zmiany zasad gry");
check(performanceAudit.dpr===1.25&&performanceAudit.frameMs===30,"słabszy telefon ogranicza bufor Retina i renderuje w budżecie około 30 kl./s");
check(performanceAudit.clouds===7&&performanceAudit.dust<=36,"tryb oszczędny ogranicza warstwy chmur i cząstki");
check(performanceAudit.noiseReused,"odgłosy szumu współdzielą jeden AudioBuffer zamiast alokować go przy każdym trafieniu");

console.log("QA V7.0 COMPLETE", JSON.stringify({ desktop: cannonDesktop, phone: cannonPhone, iphoneCases, levelOne, fishermanDesktop, fishermanDuck, fishermanPhone, fishermanGone, faceCutout, fullscreenAudit, abilityVisibility, cardAvailability, balanceAudit, healthAudit, arrowShot, spearShot, spearScene, fixedStep, sweptHit, policeDesktop, policePhone, humorDesktop, humorPhone, premiumDesktop, premiumPhone, castleDamage, projectileFx, masonry, masonryImmediate, masonryWalk, counters, aiAudit, bossAudit, deckAudit, formationAudit, battleIntelAudit, supportBlockAudit, armyFreedomAudit, unitRulesAudit, castleSiegeAudit, airdropAudit, briefingAudit, castleLaundry, castleKettle, castleGuard, eraTwo, eraTwoUnits, eraTwoGags, eraTwoDesktop, eraTwoPhone, introAudit, audioAudit, campaignAudit, performanceAudit }));


const regression71=qa.regression71();check(regression71.noRemoteDamage&&regression71.opened&&regression71.isolated,"v7.1: zasięg ataku, dowolny poziom testowy i zachowanie kampanii");

check(cardAvailability.poor&&cardAvailability.affordable&&cardAvailability.spent&&cardAvailability.funds,"karty blokują brak środków, odblokowują dokładny koszt i wracają do blokady po zakupie");

check(qa.eraCrestAudit(),"zdjęcia obu stron renderują się w każdej późniejszej epoce");
check(qa.estateAmbientAudit(),'Latarnia gaśnie i wraca; samochód wjeżdża, uderza, cofa i wyjeżdża');
for(const [w,h] of [[1280,720],[667,375]]){qa.viewport(w,h,1);const ice=qa.estateRainScene(true);check(ice.pure&&ice.slip,'Gołoledź: czytelne lodowe plamy i poślizg');save(`estate-ice-${w}.png`);for(const t of [2,50,53,54.15,56,61.5,62]){check(qa.estateAmbientScene(t),'Samochód i latarnia nie zmieniają stanu gry');save(`estate-ambient-${w}-${t}.png`);}}
const portraitAudit=qa.portraitAudit();check(portraitAudit.center.join(',')==='196,126,96,255'&&portraitAudit.corner===0&&portraitAudit.bounded&&portraitAudit.cancelled&&portraitAudit.pinched&&portraitAudit.released&&portraitAudit.marked&&portraitAudit.restored,'ręczny kadr: źródłowe kolory, wycięcie głowy, pinch, wskazanie ust i zapis punktu, anulowanie bez zmiany twarzy');
for(const [w,h] of [[1280,720],[667,375]]){qa.viewport(w,h,1);for(const side of [true,false])for(const hit of [false,true]){check(qa.photoReactionScene(side,hit),`zdjęcie: picie/trafienie renderuje bez zmiany stanu ${w}/${side}/${hit}`);save(`photo-reaction-${w}-${side}-${hit}.png`);}}
for(const [w,h] of [[667,375],[844,390],[932,430],[740,300]]){qa.viewport(w,h,1);const layout=qa.estateMobileLayout();check(layout.creditsBottom<layout.controlsTop&&layout.hintBottom<layout.controlsTop&&layout.roof>=69,`Osiedle ${w}×${h}: kredyty i opis ponad przyciskami, dach poniżej kart`);save(`estate-safe-hud-${w}.png`);}
for(const [w,h] of [[667,375],[932,430]]){qa.viewport(w,h,1);const touchAudit=qa.estateTouchAudit();check(Object.values(touchAudit).every(Boolean),`Osiedle ${w}×${h}: dotyk uruchamia i kupuje raz; swipe/cancel/multitouch nie aktywuje; klawiatura działa`);}
