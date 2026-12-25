(function(root){
  'use strict';
  /*
    Gagi v8.28: skecze z początkiem, puentą i wyjściem.
    Wszystko jest scenografią: żadna funkcja nie dotyka HP, złota, celów ani
    wyniku bitwy. Pozycje są funkcją czasu, więc nic nie teleportuje się i nie
    znika w powietrzu.
      skecze   - osiem nowych scenek dla epok III-VI,
      puenty   - jedna śmieszna reakcja w połowie drogi starszych gagów,
      epilogi  - rzadka scenka na gruzach, gdy walka jest już rozstrzygnięta.
  */
  var INK='#263641',SKIN='#d6ae84',PI2=Math.PI*2;
  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  function ease(q){q=clamp(q,0,1);return q*q*(3-2*q);}
  function between(t,a,b){return t>=a&&t<b;}

  /* Pędzel w jednostkach żołnierza: 22 px bazy, stopy w punkcie 0. */
  function pen(ctx,dir){
    var p={ctx:ctx};
    p.shape=function(pts,color,outline){ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();ctx.fillStyle=color;ctx.fill();if(outline!==false){ctx.strokeStyle=INK;ctx.lineWidth=.95;ctx.stroke();}};
    p.line=function(pts,color,w){ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();};
    p.oval=function(x,y,rx,ry,color,outline){ctx.beginPath();ctx.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,PI2);if(color){ctx.fillStyle=color;ctx.fill();}if(outline!==false){ctx.strokeStyle=INK;ctx.lineWidth=.95;ctx.stroke();}};
    p.arc=function(x,y,r,a,b,color,w){ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();};
    /* Napis zostaje czytelny także wtedy, gdy postać idzie w lewo. */
    p.text=function(s,x,y,size,color,flip){ctx.save();ctx.translate(x,y);ctx.scale((dir||1)*(flip===undefined?1:flip),1);ctx.font='bold '+size+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,0,0);ctx.restore();};
    p.shadow=function(x,rx){ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(x,2,rx,3,0,0,PI2);ctx.fill();};
    p.at=function(x,y,r,fn,sx,sy){ctx.save();ctx.translate(x,y);if(r)ctx.rotate(r);if(sx!==undefined)ctx.scale(sx,sy===undefined?sx:sy);fn();ctx.restore();};
    return p;
  }
  function world(ctx,x,y,dir,s,fn){ctx.save();ctx.translate(x,y);ctx.scale(dir*s,s);ctx.lineJoin='round';ctx.lineCap='round';fn(pen(ctx,dir));ctx.restore();}

  function limb(p,pts,color,w){p.line(pts,INK,w+1.8);p.line(pts,color,w);}
  function crown(p){p.shape([[-6,-39],[-7,-47],[-3,-43],[0,-49],[3,-43],[7,-47],[6,-39]],'#e8c04e');p.oval(0,-41.5,1.2,1.2,'#a6323b',false);}
  var HATS={
    cap:function(p,c){p.shape([[-6,-39],[-5,-44],[2,-45],[6,-41],[10,-39],[-6,-38]],c||'#5c5647');},
    top:function(p,c){p.shape([[-5,-41],[-5,-54],[5,-54],[5,-41]],c||'#2f3034');p.line([[-5,-44],[5,-44]],'#a23f45',2);p.shape([[-9,-40],[9,-40],[9,-42],[-9,-42]],c||'#2f3034');},
    helmet:function(p,c){p.shape([[-7,-39],[-6,-44],[-1,-47],[4,-45],[7,-39],[9,-38],[-7,-38]],c||'#e2bd45');},
    peaked:function(p,c){p.shape([[-7,-41],[-8,-46],[6,-47],[8,-42],[6,-40],[-6,-40]],c||'#68744f');p.shape([[1,-40],[6,-40],[10,-37],[4,-38]],'#262d2c');p.oval(1,-43.5,1.4,1.4,'#e0bd55',false);},
    goggles:function(p,c){p.shape([[-6,-34],[-7,-40],[-3,-44],[3,-44],[6,-40],[5,-38],[-2,-38]],c||'#7b5637');p.line([[-6,-39],[6,-39]],INK,1.5);p.oval(3,-39,2.6,2,'#a9d2d7');},
    crown:function(p){crown(p);},
    none:function(p){p.shape([[-6,-35],[-6,-40],[-3,-43],[2,-43],[5,-40],[0,-39]],'#5b4029');}
  };
  /* Jedna postać ludzka dla wszystkich nowych scenek; skala i kontur jak w wojsku. */
  function man(p,o){
    var c=o.coat||'#5d6b78',d=o.shade||'#3c4751',pants=o.pants||'#454c4f',s=o.sit?0:Math.sin(o.step||0)*(o.run?7:4),lift=o.sit?0:Math.max(0,Math.cos(o.step||0))*2;
    p.at(0,(o.sit||0)-(o.hop||0),o.lean||0,function(){
      if(o.sit){limb(p,[[-3,-14],[7,-14],[9,-14+o.sit]],pants,3.6);limb(p,[[2,-14],[11,-13],[14,-13+o.sit]],pants,3.6);}
      else if(o.legs){o.legs.forEach(function(l){limb(p,l,pants,3.6);});}
      else{limb(p,[[-3,-15],[-3-s*.4,-8],[-3-s,-1]],d,3.6);limb(p,[[3,-15],[4+s*.4,-8],[4+s,-1-lift]],pants,3.6);p.shape([[2+s,-3-lift],[6+s,-3-lift],[8+s,0-lift],[1+s,0-lift]],INK);}
      if(o.back)limb(p,o.back,d,3);
      p.shape([[-8,-29],[-3,-32],[5,-31],[8,-26],[7,-13],[-7,-13]],c);
      p.shape([[1,-31],[5,-31],[8,-26],[7,-13],[3,-13]],d,false);
      if(o.robe){p.shape([[-8,-27],[-10,-4],[9,-4],[8,-24]],c);p.line([[0,-29],[1,-5]],'#efe6d2',2.4);p.line([[-8,-16],[8,-16]],'#e2bd55',2);}
      else p.line([[-7,-15],[7,-15]],'#362f28',2.2);
      if(o.belly)o.belly(p);
      p.at(0,0,0,function(){
        p.at(0,-32,o.nod||0,function(){p.ctx.translate(0,32);p.ctx.scale(o.look===-1?-1:1,1);
          p.shape([[-2,-32],[4,-33],[4,-29],[-2,-29]],'#ad7956');
          p.shape([[-5,-39],[-1,-42],[4,-40],[6,-37],[8,-35],[5,-34],[4,-31],[0,-30],[-4,-33]],SKIN);
          p.oval(3.4,-36.6,.9,o.blink?.2:1.1,INK,false);
          if(o.moustache)p.line([[2,-33.4],[7,-33]],'#5a3f28',1.8);
          if(o.mouth)p.oval(4,-32.2,1.1,1.5,'#5d2f26',false);
          if(HATS[o.hat||'none'])HATS[o.hat||'none'](p,o.hatColor);
        });
      });
      if(o.arm){limb(p,o.arm,c,3.2);var h=o.arm[o.arm.length-1];p.oval(h[0],h[1],2,1.8,SKIN);}
    });
  }
  function wheel(p,x,y,r,spin,spokes,color){p.oval(x,y,r,r,null);p.arc(x,y,r-.8,0,PI2,color||'#3d4448',2);for(var i=0;i<spokes;i++){var a=spin+i*Math.PI/spokes;p.line([[x-Math.cos(a)*r*.85,y-Math.sin(a)*r*.85],[x+Math.cos(a)*r*.85,y+Math.sin(a)*r*.85]],'#929a99',.7);}p.oval(x,y,1.8,1.8,'#c8a759');}
  function puff(p,x,y,r,a,color){p.ctx.fillStyle='rgba('+(color||'238,236,218')+','+a+')';p.ctx.beginPath();p.ctx.arc(x,y,Math.max(.01,r),0,PI2);p.ctx.fill();}
  function board(p,x,y,w,h,txt,size,flip,bg,fg){p.at(x,y,0,function(){p.shape([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],bg);p.text(txt,0,.5,size,fg);},flip,1);}

  /* ── SKECZE EPOK III-VI ──
     act: czas na środku sceny; draw(ctx,g,q,env): q.t od wejścia, q.a od
     dojścia na środek (ujemne w drodze), q.x pozycja w pikselach świata. */
  var SKITS={
    strike:{motion:{pad:70,min:58,max:66,ground:true},act:8.6,leave:1.35,draw:function(ctx,g,q,e){
      var a=q.a,sitting=ease((a-3.1)/.45)-ease((a-6.7)/.45),walk=a<0||a>this.act,f1=ease((a-2.3)/.6),f2=ease((a-7.3)/.6);
      var flip=a<4.6?Math.cos(f1*Math.PI):Math.cos(f2*Math.PI),txt=a<2.6?(e.en?'STRIKE!':'STRAJK!'):a<7.6?(e.en?'LUNCH':'PRZERWA'):(e.en?'HOME TIME':'FAJRANT');
      world(ctx,q.x,e.GY-1,g.dir,e.scale,function(p){
        p.shadow(0,16);
        var shake=between(a,0,1.8)?Math.abs(Math.sin(a*7))*6:0,poleY=-24-shake+sitting*8;
        // Pudełko śniadaniowe idzie w ręce, a podczas przerwy zostaje krzesłem.
        var down=ease((a-2.6)/.4)-ease((a-7)/.4),bx=-13+down*8,by=-14+down*13;
        p.shape([[bx-7,by-9],[bx+7,by-9],[bx+7,by],[bx-7,by]],'#8c4b3d');p.line([[bx-3,by-11],[bx+3,by-11]],'#d5b06a',1.6);
        man(p,{step:walk?q.t*9:0,sit:sitting>.5?5*sitting:0,coat:'#77806f',shade:'#4d574c',pants:'#4b5560',hat:'cap',moustache:true,
          mouth:between(a,0,1.8)&&Math.sin(a*14)>0||between(a,3.8,6.5)&&Math.sin(a*11)>.2,look:between(a,1.8,2.3)?-1:1,
          back:[[-5,-26],[-10,-20],[down>.3?-6:-12,down>.3?-17:-16]],arm:[[5,-26],[11,-22],[12,poleY+2]]});
        p.line([[12,poleY+10],[13,poleY-22]],INK,3);p.line([[12,poleY+10],[13,poleY-22]],'#a27a48',1.6);
        board(p,13,poleY-31,44,17,txt,txt.length>8?7:8.2,Math.abs(flip)<.04?.04:Math.abs(flip),a<2.6?'#f1e6c9':a<7.6?'#cfe0c4':'#f0cf82',a<2.6?'#9c2f2b':'#2f4a3a');
        // Kanapka jest jedynym postulatem.
        if(between(a,3.8,6.5)){var bite=Math.abs(Math.sin(a*3.4));p.at(3+bite*3,-23-bite*5,.2,function(){p.shape([[-5,-2],[5,-3],[5,1],[-5,2]],'#e0bf83');p.line([[-5,0],[5,-1]],'#7aa05b',1.2);});}
        // Zegarek z łańcuszkiem ogłasza porę obiadu.
        if(between(a,1.8,2.5)){p.line([[-2,-20],[-12,-26]],'#d8b256',1);p.oval(-13,-28,3.4,3.4,'#efe3b8');p.line([[-13,-28],[-13,-30.4]],INK,.8);}
      });
    }},
    runhat:{motion:{pad:95,min:66,max:78,ground:true},act:4.6,leave:1.35,draw:function(ctx,g,q,e){
      var a=q.a,off=a>=0,fly=clamp(a/1.1,0,1),legs=ease((a-2)/.35),run=Math.max(0,a-2.6),move=a<0||a>this.act,after=Math.max(0,a-this.act);
      world(ctx,q.x,e.GY-1,g.dir,e.scale,function(p){
        p.shadow(0,24);var sp=move?q.t*4:0;
        wheel(p,8,-19,18,sp,5);wheel(p,-19,-7,6.4,sp*2.8,3);
        p.line([[-19,-7],[-8,-34],[8,-40],[8,-19]],INK,3.2);p.line([[-19,-7],[-8,-34],[8,-40],[8,-19]],'#a94c43',1.6);
        p.line([[8,-40],[14,-45]],INK,2);
        var k=move?Math.sin(q.t*8)*5:3;
        p.at(-3,-24,0,function(){
          man(p,{coat:'#3f5267',shade:'#2a3949',pants:'#8a8069',moustache:true,hat:off?'none':'top',look:between(a,.5,2.9)?-1:1,mouth:between(a,1.8,2.9)||after>0,
            legs:[[[-2,-14],[8,-10+k*.4],[9,3+k]],[[2,-14],[11,-10-k*.4],[13,3-k]]],
            arm:after>0||between(a,3.1,4.6)?[[5,-26],[12,-32],[11,-40+Math.sin(q.t*16)*3]]:[[5,-26],[12,-22],[16,-21]]});
        });
      });
      if(!off)return;
      // Cylinder spada, namyśla się, dostaje nóżek i wychodzi przed właściciela.
      var hx=-3-37*fly,hy=-(1-fly)*78-Math.sin(fly*Math.PI)*24;hx+=run*62+after*e.W*.03;
      world(ctx,q.x+g.dir*hx*e.scale,e.GY-1+hy*e.scale,g.dir,e.scale,function(p){
        if(fly>=1)p.shadow(0,9);var bounce=run>0?Math.abs(Math.sin(run*16))*2.4:between(a,1.4,2)?Math.abs(Math.sin(a*22))*1.2:0;
        for(var i=-1;i<=1;i+=2){var st=run>0?Math.sin(run*20+(i>0?Math.PI:0))*4:0;p.line([[i*3,-4*legs],[i*3+st,0]],'#d1874c',legs>0?2:0.01);if(legs>.5)p.line([[i*3+st,0],[i*3+st+3,0]],'#d1874c',1.6);}
        p.at(0,-5*legs-bounce,(1-fly)*-5*fly,function(){p.ctx.translate(0,40);HATS.top(p);
          if(legs>.6){p.oval(1.5,-47.5,1.6,1.9,'#fff');p.oval(5,-47.5,1.4,1.8,'#fff');p.oval(2.1,-47.3,.7,.9,INK,false);p.oval(5.5,-47.3,.7,.9,INK,false);}});
      });
    }},
    bulbmoth:{motion:{pad:80,min:52,max:62,ground:true},act:5.6,up:true,draw:function(ctx,g,q,e){
      var a=q.a,on=a>1.9,up=Math.max(0,a-this.act),rise=up*34+up*up*30,moth=ease((a-2.7)/1.7),grab=a>4.5,tug=between(a,4.5,5.6)?Math.abs(Math.sin(a*9))*4:0;
      world(ctx,q.x,e.GY-1,g.dir,e.scale,function(p){
        if(up<=0)p.shadow(0,13);
        p.ctx.translate(up*14,-rise);
        var knock=between(a,1.1,1.9)?Math.abs(Math.sin(a*18))*3:0,k=Math.sin(up*13)*5;
        // Ćma nadlatuje z tyłu. Od trzech lat czekała na postęp techniczny.
        if(a>2.7){var mx=-62*(1-moth)+3,my=-150+68*moth-tug,w=Math.sin(q.t*(grab?34:22));p.at(mx,my,.08*Math.sin(q.t*3),function(){
          for(var i=-1;i<=1;i+=2)p.at(0,0,i*(.12+.42*w*i*i),function(){p.shape([[0,0],[i*13,-15],[i*28,-11],[i*25,2],[i*10,5]],'#a98f6c');p.shape([[0,2],[i*13,4],[i*18,13],[i*6,10]],'#c5ad83');p.oval(i*18,-7,3,3,'#5e4a37');});
          p.oval(0,1,4.6,8,'#82694c');p.oval(0,-8,5,4.4,'#967b59');p.oval(-2,-8.5,1.7,2,'#fff');p.oval(2.2,-8.5,1.7,2,'#fff');p.oval(-1.6,-7.4,.8,1,INK,false);p.oval(2.4,-7.4,.8,1,INK,false);
          p.line([[-2,-12],[-6,-18]],INK,1);p.line([[2,-12],[6,-18]],INK,1);
          if(grab){p.line([[-3,8],[-5,13]],INK,1.4);p.line([[3,8],[5,13]],INK,1.4);}
        });}
        man(p,{step:a<0?q.t*8:0,coat:'#d18b3e',shade:'#a3652a',pants:'#3d556b',hat:'helmet',mouth:between(a,1.9,3)||a>4.5,nod:a>2.9?-.25:0,
          legs:up>0?[[[-3,-15],[-5-k*.5,-8],[-6-k,-1]],[[3,-15],[5+k*.5,-8],[6+k,-1]]]:null,
          back:[[-5,-27],[-7,-37],[-2,-46-tug]],arm:[[5,-27],[knock?11:9,-37],[knock?11-knock:5,-46-tug]]});
        p.at(2,-61-tug,between(a,.1,1)?Math.sin(a*24)*.18:0,function(){
          if(on){var gl=p.ctx.createRadialGradient(0,0,3,0,0,40);gl.addColorStop(0,'rgba(255,236,150,.62)');gl.addColorStop(1,'rgba(255,226,120,0)');p.ctx.fillStyle=gl;p.ctx.beginPath();p.ctx.arc(0,0,40,0,PI2);p.ctx.fill();}
          p.shape([[-5,10],[5,10],[4,17],[-4,17]],'#8b969a');p.line([[-5,13],[5,13]],INK,.8);
          p.oval(0,-1,12,13,on?'#ffeea0':'#cdd9d6');p.line([[-3,9],[-4,0],[0,4],[4,0],[3,9]],on?'#d8792b':'#77857f',1.3);p.line([[-7,-6],[-4,-9]],'#fff',1.6);
        });
      });
    }},
    shortcable:{motion:{pad:120,min:72,max:86,ground:true},act:3.7,back:true,draw:function(ctx,g,q,e){
      var a=q.a,snap=Math.max(0,a-this.act),pull=between(a,0,1.5)||between(a,2.5,3.7),strain=pull?1:0,edge=g.dir>0?-20:e.W+20;
      var x=q.x+g.dir*(pull?Math.sin(a*40)*1.2+3:0)*e.scale,s=e.scale;
      // Kabel jest za krótki o jedną przecznicę.
      ctx.save();ctx.lineCap='round';var cx=x-g.dir*30*s,cy=e.GY-9*s,mid=(edge+cx)*.5,sag=pull?-2*s:snap>0?Math.sin(snap*22)*14*s-6*s:8*s;
      [[INK,3.4],['#cf6a35',1.8]].forEach(function(l){ctx.strokeStyle=l[0];ctx.lineWidth=l[1]*Math.min(1.4,s);ctx.beginPath();ctx.moveTo(edge,e.GY-4*s);ctx.quadraticCurveTo(mid,e.GY-4*s+sag,cx,cy);ctx.stroke();});ctx.restore();
      world(ctx,x,e.GY-1,g.dir,s,function(p){
        p.shadow(0,33);
        p.at(0,0,-strain*.07+(snap>0?.05:0),function(){
          var spin=(a<0||pull?q.t*13:0)-snap*20;
          p.at(-4,-9,0,function(){man(p,{sit:3,coat:'#8a6248',shade:'#604231',hat:snap>0?'none':'goggles',look:between(a,1.5,2.5)?-1:1,mouth:snap>0||between(a,1.6,2.3),lean:pull?.12:snap>0?-.2:0,arm:[[5,-26],[12,-20],[18,-18]]});});
          p.shape([[-31,-9],[-31,-20],[-14,-22],[-10,-13],[13,-13],[17,-25],[29,-22],[32,-9]],'#4f8296');p.line([[-29,-17],[-15,-18]],'#a7ced2',1.4);p.shape([[19,-22],[27,-20],[28,-13],[18,-13]],'#d9c274');p.line([[14,-24],[11,-31]],INK,1.8);
          p.line([[-31,-9],[-36,-9]],INK,4);p.line([[-34,-12],[-34,-6]],'#e0b957',2.4);
          wheel(p,-20,-6,7,spin,4);wheel(p,21,-6,7,spin,4);
          if(pull)for(var i=0;i<4;i++){var c=(a*3+i*.25)%1;puff(p,-24-c*24,-4-c*10,2+c*4,.5*(1-c));}
        });
      });
      // Czapka reaguje z opóźnieniem, potem wraca do domu tą samą drogą.
      if(snap>0){var hang=Math.min(snap,.45),fall=clamp((snap-.45)/.45,0,1),roll=Math.max(0,snap-1.3),hx=e.stage-g.dir*roll*e.W*.32,hy=e.GY-1-(1-fall*fall)*44*s-Math.abs(Math.sin(roll*9))*9*s*(roll>0?1:0);
        world(ctx,hx,hy,g.dir,s,function(p){p.at(0,0,-roll*8+Math.sin(hang*20)*.05,function(){p.ctx.translate(0,39);HATS.goggles(p);});});g.capX=hx;}
    },done:function(g,q,e){return q.a>this.act+1.4&&(g.capX===undefined||(g.dir>0?g.capX<-40:g.capX>e.W+40));}},
    awizo:{motion:{pad:90,min:82,max:96,sky:true},act:4.6,leave:1.5,hover:true,draw:function(ctx,g,q,e){
      var a=q.a,s=e.scale,come=ease((a+2.6)/2.6),go=ease((a-this.act)/2.4),y=e.GY-(150-52*come+86*go)*s+Math.sin(q.t*3)*3*s;
      var msg=a<1.5?'...':a<2.4?(e.en?'KNOCK KNOCK':'PUK PUK'):(e.en?'NOBODY HOME':'NIE ZASTANO');
      if(between(a,.1,1.5)){ctx.save();var sw=Math.sin(a*4.4)*30*s,gr=ctx.createLinearGradient(0,y,0,e.GY);gr.addColorStop(0,'rgba(240,80,70,.42)');gr.addColorStop(1,'rgba(240,80,70,.10)');ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(q.x,y+22*s);ctx.lineTo(q.x+sw-16*s,e.GY);ctx.lineTo(q.x+sw+16*s,e.GY);ctx.closePath();ctx.fill();ctx.restore();}
      world(ctx,q.x,y,g.dir,s,function(p){p.at(0,0,(a<0||go>0)?.12:0,function(){
        p.line([[-25,-4],[25,-4]],INK,4.4);p.line([[-25,-4],[25,-4]],'#8b979a',2.4);
        for(var i=-1;i<=1;i+=2){p.line([[i*25,-4],[i*25,-10]],INK,2.4);p.ctx.globalAlpha=.55;p.oval(i*25,-11,14*Math.abs(Math.sin(q.t*31+i))+2,1.5,'#d8e1df',false);p.ctx.globalAlpha=1;}
        p.shape([[-13,-9],[13,-9],[16,-2],[10,4],[-10,4],[-16,-2]],'#e6c04a');p.oval(11,-2,3,3,'#33474f');p.oval(12,-2.6,1,1,'#ef5b50',false);
        // Paczka przyleciała i odleci w tym samym, nienaruszonym stanie.
        p.line([[-8,4],[-8,9]],INK,1.2);p.line([[8,4],[8,9]],INK,1.2);p.shape([[-13,9],[13,9],[13,27],[-13,27]],'#b98b57');p.line([[0,9],[0,27]],'#e3c792',3);p.line([[-13,17],[13,17]],'#8b6338',.8);
        if(a>-.2&&a<this.act+3){p.shape([[-31,-32],[31,-32],[31,-18],[-31,-18]],'#20292c');p.text(msg,0,-24.6,7,a<1.5?'#e5c35c':'#ff8d6b');p.line([[0,-18],[0,-10]],INK,1.6);}
      }.bind(this));}.bind(this));
      // Awizo opada mimo obecności dwóch pełnych armii.
      var f=a-3;if(f>0){var land=clamp(f/1.5,0,1),blow=Math.max(0,f-4.2),x0=g.dir*-8*s,sx=q.stage+x0+Math.sin(f*4)*13*s*(1-land)+g.dir*(blow*70+blow*blow*60),sy=e.GY-1-(1-land)*78*s-Math.abs(Math.sin(blow*5))*20*s;g.slipX=sx;
        world(ctx,sx,sy,1,s,function(p){p.at(0,-9,Math.sin(f*4)*.5*(1-land)+(blow?blow*7*g.dir:-.06),function(){p.shape([[-18,-9],[18,-9],[18,9],[-18,9]],'#f7efd4');p.ctx.fillStyle='#c64539';p.ctx.fillRect(-17.4,-8.4,34.8,3.4);p.text(e.en?'SORRY!':'AWIZO',0,.6,8.6,'#263641');p.line([[-12,6],[12,6]],'#9aa09a',.8);});});}
    },done:function(g,q,e){return q.a>this.act+3&&g.slipX!==undefined&&(g.dir>0?g.slipX>e.W+50:g.slipX<-50);}},
    satnav:{motion:{pad:100,min:78,max:92,ground:true},act:8.2,up:true,draw:function(ctx,g,q,e){
      var a=q.a,t1=ease((a-1)/.7),t2=ease((a-3.6)/.7),face=Math.cos((t1+t2)*Math.PI),go=-54*ease((a-1.7)/1.4)+54*ease((a-4.3)/1.5),up=Math.max(0,a-this.act),rise=up*22+up*up*34,rotor=ease((a-6.8)/.9);
      var drive=a<0||between(a,1.7,3.1)||between(a,4.3,5.8),sign=a<0?0:a<4.3?1:a<6?0:2;if(Math.abs(face)<.05)face=face<0?-.05:.05;
      world(ctx,q.x+g.dir*go*e.scale,e.GY-1,g.dir,e.scale,function(p){
        if(up<=0)p.shadow(0,31);p.ctx.translate(0,-rise);
        p.at(0,0,up>0?Math.min(.2,up*.3)+Math.sin(up*5)*.05:0,function(){
          var spin=drive?q.t*12*(face<0?-1:1):0;
          p.at(-7,-12,0,function(){man(p,{sit:4,coat:'#68744f',shade:'#475137',hat:'peaked',moustache:true,mouth:between(a,.2,1)||up>0,look:between(a,5.9,6.8)?-1:1,nod:a>6.2?-.22:0,arm:[[5,-26],[11,-21],[16,-22]]});
            p.shape([[12,-31],[25,-28],[24,-18],[11,-21]],'#ece0bd');p.line([[14,-28],[18,-24],[22,-25]],'#b5493f',1.2);});
          p.shape([[-32,-9],[-32,-22],[-15,-23],[-13,-15],[10,-15],[12,-23],[31,-21],[33,-9]],'#74805a');p.line([[-30,-19],[-16,-20]],'#b8bd93',1.4);p.oval(29,-15,2.8,2.8,'#f0dc92');p.shape([[-8,-13],[5,-13],[5,-7],[-8,-7]],'#d8d0a6');p.text('W-0',-1.5,-9.8,5.4,INK,face<0?-1:1);
          p.line([[12,-22],[8,-35]],INK,2);
          wheel(p,-20,-6,7.6,spin,3);wheel(p,21,-6,7.6,spin,3);
          p.line([[-26,-22],[-26,-88]],INK,3);p.line([[-26,-22],[-26,-88]],'#a3abab',1.4);
          // Nawigacja ma zawsze rację, także w trzecim wymiarze.
          if(rotor>0){p.ctx.globalAlpha=1;p.shape([[-26-34*rotor,-91],[-26+34*rotor,-91],[-26+34*rotor,-88.4],[-26-34*rotor,-88.4]],'#c4cbc6');if(a>7.5){p.ctx.globalAlpha=.4;p.oval(-26,-90,34,3+2*Math.abs(Math.sin(q.t*40)),'#dbe4df',false);p.ctx.globalAlpha=1;}}
        },face,1);
      }.bind(this));
      if(a>-1.2){ // Tablica nawigacji stoi obok wozu w powietrzu, więc obrót auta jej nie odwraca.
        world(ctx,q.x+g.dir*(go-2)*e.scale,e.GY-1-rise*e.scale,1,e.scale,function(p){p.at(-2,-72,0,function(){
          p.shape([[-29,-11],[29,-11],[29,11],[-29,11]],'#20303a');p.oval(25,-7.4,1.4,1.4,Math.sin(q.t*8)>0?'#7ee08a':'#36533d',false);
          if(sign===1){p.arc(-18,-1,4.5,Math.PI,PI2,'#8fe3ee',2);p.line([[-22.5,-1],[-22.5,5]],'#8fe3ee',2);p.shape([[-16.5,-1],[-10.5,-1],[-13.5,4]],'#8fe3ee',false);p.text(e.en?'U-TURN':'ZAWRÓĆ',7.5,1.4,6.6,'#8fe3ee');}
          else if(sign===2){p.line([[-18,6],[-18,-4]],'#ffd36c',2.2);p.shape([[-22,-3],[-14,-3],[-18,-8]],'#ffd36c',false);p.text(e.en?'GO UP':'W GÓRĘ',7.5,1.4,6.6,'#ffd36c');}
          else{p.line([[-18,6],[-18,-4]],'#9fe6a7',2.2);p.shape([[-22,-3],[-14,-3],[-18,-8]],'#9fe6a7',false);p.text(e.en?'AHEAD':'PROSTO',7.5,1.4,6.6,'#9fe6a7');}
        });});}
    }},
    spacedog:{motion:{pad:90,min:44,max:52,ground:true},act:3.6,up:true,draw:function(ctx,g,q,e){
      var a=q.a,up=Math.max(0,a-this.act),jump=up*46+up*up*13,lag=Math.max(0,up-.42),pull=lag*46+lag*lag*15,crouch=ease((a-2.7)/.4)*(up>0?0:1),wag=Math.sin(q.t*(a>1.3?30:9))*.5,walk=a<0;
      world(ctx,q.x,e.GY-1,g.dir,e.scale,function(p){
        var dx=33+up*24,dy=-jump,mx=-8+lag*24,my=-pull,kick=Math.sin(up*9)*5;
        if(up<=0)p.shadow(dx,12);if(lag<=0)p.shadow(mx,12);
        // Smycz napina się pierwsza, instrukcja lotu przychodzi później.
        var hx=mx+11,hy=my-(lag>0?30:20),nx=dx-7,ny=dy-14,slack=up>0?Math.max(0,8-up*22):9;p.ctx.beginPath();p.ctx.moveTo(hx,hy);p.ctx.quadraticCurveTo((hx+nx)/2,(hy+ny)/2+slack,nx,ny);p.ctx.strokeStyle='#d7524b';p.ctx.lineWidth=1.6;p.ctx.stroke();
        p.at(mx,my,lag>0?.42+Math.sin(lag*2)*.18:0,function(){
          man(p,{step:walk?q.t*6:0,coat:'#e4ebe8',shade:'#a9bcc2',pants:'#d2dcda',hat:'none',mouth:up>.2,look:1,
            legs:lag>0?[[[-3,-15],[-7-kick*.4,-9],[-11-kick,-3]],[[3,-15],[1+kick*.4,-8],[-2+kick,-1]]]:null,
            back:[[-5,-26],[-10,-21],[-9,-15]],arm:lag>0?[[5,-27],[9,-33],[12,-37]]:[[5,-26],[9,-21],[11,-20]],belly:function(p){p.shape([[-4,-26],[4,-26],[4,-19],[-4,-19]],'#6f97a5');p.oval(-1.6,-22.5,1,1,'#ef6c58',false);p.oval(1.6,-22.5,1,1,'#90df92',false);}});
          p.ctx.fillStyle='rgba(190,232,240,.24)';p.oval(1,-37,10.5,11,'rgba(190,232,240,.24)');p.line([[-5,-43],[-2,-46]],'#fff',1.4);
        });
        p.at(dx,dy+crouch*4,up>0?-.5+Math.sin(up*2)*.12:between(a,0,1.2)?.12:0,function(){
          var st=walk?Math.sin(q.t*11)*4:up>0?Math.sin(up*16)*4:0;
          for(var i=0;i<4;i++){var lx=[-7,-4,5,8][i],o=(i%2?1:-1)*st;limb(p,[[lx,-9],[lx+o,0-(crouch*4)]],'#c98a4c',2.4);}
          p.at(-10,-14,-.7+wag,function(){limb(p,[[0,0],[-9,-3]],'#c98a4c',2.2);});
          p.oval(0,-12,11.5,6.4,'#dea05c');p.shape([[-6,-17],[4,-18],[5,-9],[-5,-8]],'#e8efec');p.oval(-1,-13,1.4,1.4,'#d7524b',false);
          p.at(11,-19,between(a,0,1.2)?.7:a>1.3?-.45:0,function(){p.oval(0,0,5.6,5,'#dea05c');p.oval(5.4,1.6,3.6,2.5,'#f0d0a0');p.oval(8.6,.8,1.2,1,INK,false);p.oval(1.8,-1.2,.9,1.2,INK,false);p.shape([[-3,-4],[-7,-1],[-5,5],[-1,1]],'#9a6233');if(a>1.3)p.line([[6,4],[7,7]],'#e06a6a',2);p.oval(1.6,0,11,9.6,'rgba(190,232,240,.22)');});
        });
      });
    }},
    cowufo:{motion:{pad:110,min:50,max:58,ground:true},act:6.2,hover:true,draw:function(ctx,g,q,e){
      var a=q.a,s=e.scale,lift=ease((a-.9)/1.5),inside=a>=2.4,down=ease((a-3.7)/1.1),swapped=a>3.55,fly=Math.max(0,a-5.4),come=ease((a+3.2)/3.2),wob=between(a,2.4,3.6)?Math.sin(a*34)*.09:Math.sin(q.t*2)*.03;
      var ux=e.stage+g.dir*((1-come)*e.W*.42+fly*26*s+fly*fly*150),uy=e.GY-(128+(1-come)*70+fly*20+fly*fly*26)*s+Math.sin(q.t*2.4)*3*s;g.ufoX=ux;
      function cow(p,k){var st=k?Math.sin(q.t*6)*3:0;for(var i=0;i<4;i++){var lx=[-10,-6,6,10][i];limb(p,[[lx,-11],[lx+(i%2?1:-1)*st,0]],i%2?'#e9e4d6':'#c9c3b4',3);}
        p.line([[-14,-19],[-19,-12+Math.sin(q.t*5)*3]],INK,1.4);p.oval(0,-16,15,8.4,'#f0ebdd');p.oval(-5,-18,5,3.6,'#4a4240',false);p.oval(5,-13,4,3,'#4a4240',false);p.oval(-3,-7.6,3,2,'#e7a6a0');
        cowHead(p,17,-23,!k&&a>.5);}
      function cowHead(p,x,y,scared){p.at(x,y,0,function(){p.line([[-4,-5],[-7,-9]],'#d8cfae',2);p.line([[2,-6],[4,-10]],'#d8cfae',2);p.oval(0,0,6,6,'#f0ebdd');p.oval(4,3.4,5,3.6,'#e7a6a0');p.oval(6,3,.8,.8,INK,false);p.oval(.6,-1.6,1.2,scared?1.8:1.1,INK,false);p.oval(-3,-2,2.2,3,'#4a4240',false);var chew=Math.sin(q.t*7);p.line([[5,6.4],[10,5+chew]],'#6fa35a',1.6);});}
      function alien(p,st,arms){limb(p,[[-2,-10],[-3-st,0]],'#7fbf78',2);limb(p,[[2,-10],[3+st,0]],'#7fbf78',2);p.shape([[-5,-20],[5,-20],[4,-9],[-4,-9]],'#6d7fa4');if(arms){limb(p,[[4,-18],[11,-25+Math.sin(q.t*18)*3]],'#7fbf78',1.8);limb(p,[[-4,-18],[-9,-13]],'#7fbf78',1.8);}else{limb(p,[[4,-18],[8,-12]],'#7fbf78',1.8);limb(p,[[-4,-18],[-8,-12]],'#7fbf78',1.8);}alienHead(p,0,-26);}
      function alienHead(p,x,y){p.oval(x,y,7,7.4,'#8fce86');p.oval(x-1.6,y,1.8,2.8,INK,false);p.oval(x+3.4,y,1.8,2.8,INK,false);p.line([[x,y-7],[x+1,y-12]],INK,1);p.oval(x+1,y-13,1.4,1.4,'#e9d163');}
      var beam=between(a,.5,2.4)||between(a,3.6,5);
      if(beam){ctx.save();var gr=ctx.createLinearGradient(0,uy,0,e.GY);gr.addColorStop(0,'rgba(190,255,190,.55)');gr.addColorStop(1,'rgba(190,255,190,.10)');ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(ux-12*s,uy+5*s);ctx.lineTo(ux+12*s,uy+5*s);ctx.lineTo(ux+27*s,e.GY);ctx.lineTo(ux-27*s,e.GY);ctx.closePath();ctx.fill();ctx.restore();}
      if(!inside)world(ctx,q.x,e.GY-1-lift*118*s,g.dir,s,function(p){if(lift<=0)p.shadow(0,16);p.at(0,0,Math.sin(lift*7)*.2,function(){cow(p,a<0);},1-.72*lift);});
      // Kosmita wraca na ziemię jako jedyny uczestnik wymiany bez krowy.
      if(swapped){var run=Math.max(0,a-6.2),ax=e.stage+g.dir*(run*92+run*run*30);g.alienX=ax;world(ctx,ax,e.GY-1-(1-down)*112*s,g.dir,s,function(p){if(down>=1)p.shadow(0,9);p.at(0,0,0,function(){alien(p,run>0?Math.sin(run*17)*6:0,a>5.3);},.35+.65*down);});}
      world(ctx,ux,uy,g.dir,s,function(p){p.at(0,0,wob+(fly>0?.16:0),function(){
        p.at(0,-7,0,function(){if(swapped){cowHead(p,-1,-9,false);p.shape([[-7,-15],[-7,-19],[5,-20],[7,-15],[10,-13],[-6,-14]],'#364d6b');p.oval(0,-17,1.3,1.3,'#e9c95d',false);}
          else if(a<2.4)alienHead(p,0,-7);else{alienHead(p,-5+Math.sin(a*30)*2,-7);cowHead(p,5-Math.sin(a*30)*2,-6,true);}},.92);
        p.ctx.beginPath();p.ctx.arc(0,-5,19,Math.PI,PI2);p.ctx.closePath();p.ctx.fillStyle='rgba(180,232,240,.26)';p.ctx.fill();p.ctx.strokeStyle=INK;p.ctx.lineWidth=1;p.ctx.stroke();
        p.oval(0,-1,36,8.4,'#a9b9c3');p.oval(0,-3.6,30,4.6,'#d3dee0',false);p.oval(0,5,14,3.4,'#6d8291');for(var i=-2;i<=2;i++)p.oval(i*13,1.4,2,2,Math.sin(q.t*9+i)>0?'#ffd766':'#e8705c');
      });});
    },done:function(g,q,e){return q.a>this.act+1&&(g.dir>0?g.alienX>e.W+50&&g.ufoX>e.W+90*e.scale:g.alienX<-50&&g.ufoX<-90*e.scale);}}
  };
  var MOTION={};Object.keys(SKITS).forEach(function(k){MOTION[k]=SKITS[k].motion;});

  function startSkit(g){if(g.at!==undefined)return;g.skit=true;g.at=.42+Math.random()*.16;g.t=0;}
  function skitPose(g,env){
    var d=SKITS[g.type],pad=(g.exitPad||d.motion.pad),v=Math.abs(g.vx||60)*Math.max(.85,env.W/1100),stage=g.at*env.W,from=g.dir>0?-pad:env.W+pad,enter=Math.abs(stage-from)/v,a=g.t-enter,x;
    env.stage=stage;
    if(a<0)x=from+g.dir*v*g.t;
    else if(a<=d.act||d.up)x=stage;
    else{var o=a-d.act;x=stage+(d.back?-1:1)*g.dir*(v*(d.leave||1)*o+(d.back?v*3.2*o*o:0));}
    return {t:g.t,a:a,x:x,stage:stage};
  }
  function updateSkit(g,dt,env){
    startSkit(g);g.t+=dt;var d=SKITS[g.type],q=skitPose(g,env),pad=g.exitPad||d.motion.pad;g.x=q.x;
    if(d.done)return !d.done(g,q,env);
    if(d.up)return q.a<d.act+1||(function(o){return (o*22+o*o*13)*env.scale<env.GY+130*env.scale;})(q.a-d.act);
    if(q.a<=d.act)return true;
    return g.dir*(d.back?-1:1)>0?q.x<=env.W+pad:q.x>=-pad;
  }
  function drawSkit(ctx,g,env){startSkit(g);var d=SKITS[g.type],q=skitPose(g,env);d.draw(ctx,g,q,env);}

  /* ── PUENTY STARSZYCH GAGÓW ──
     Zwraca mnożnik prędkości; g.fx opisuje, co rysunek ma zmienić. */
  var BEATS={
    chicken:function(b,g,e){if(b>1.2&&g.eggX===undefined)g.eggX=g.x-g.dir*17;return b<2?0:1.3;},
    bathtub:function(b){return b<.5?1-b*2:b<1.6?0:Math.min(2.7,1+(b-1.6)*2.4);},
    cloudknight:function(b){return b<4.2?.4:1.1;},
    moonjanitor:function(b){return b<2.4?0:1.1;},
    skyfish:function(b){return b<1.4?.35:1.05;},
    duckpatrol:function(b){return b<2.8?0:1.35;},
    flyingdesk:function(b){return b<3?.35:1.15;},
    firemarshal:function(b){return b<3.6?0:1.15;},
    teaballoon:function(b){return b<2.9?0:1.15;},
    snowclerk:function(b){return b<.9?0:b<1.5?1:b<2.3?1.7:b<2.9?0:1.1;},
    vacuumdemon:function(b){return b<3?0:1.1;},
    clockworkduck:function(b){return b<1.2?1-b/1.2:b<2.8?0:2.2;},
    runawaybanner:function(b){return b<3.4?1.5:1;},
    powderclerk:function(b){return b<1.7?0:1.35;}
  };
  function fxOf(type,b){
    var f={};if(b===undefined||b<0)return f;
    if(type==='runawaybanner')f.lift=b<3.4?Math.pow(Math.sin(clamp(b/3.4,0,1)*Math.PI),.8)*46:0;
    if(type==='firemarshal'){f.flame=between(b,.6,2.9)?0:b>=2.9?1.35:1;f.stand=b<3.6;}
    if(type==='snowclerk'){var out=ease(b/1.5)*44-ease((b-1.5)/.8)*33,on=ease((b-2.3)/.45);f.head=b<2.75?{x:out*(1-on),y:21*(1-on)-Math.abs(Math.sin(clamp(b,0,1.5)*7))*9*(b<1.5?1-b/1.5:0)-ease(1-b/.25)*21,r:out*.14*(1-on)}:null;}
    if(type==='vacuumdemon'){f.bag=b<1.8?1+ease(b/1.8)*1.15:1;f.soot=b>=1.8;}
    if(type==='powderclerk'){f.barrel=b<1.7?0:Math.min(96,(b-1.7)*26);f.stamped=b>1;}
    if(type==='skyfish'){f.flip=b<1.4?Math.cos(ease(b/1.4)*Math.PI):b<6.4?-1:b<7.4?-Math.cos(ease(b-6.4)*Math.PI):1;}
    if(type==='cloudknight')f.storm=ease(b/.6)-ease((b-4)/.8);
    if(type==='moonjanitor')f.shine=ease((b-.4)/1.6);
    return f;
  }
  function beat(g,dt,env){
    var fn=BEATS[g.type];if(!fn)return 1;
    if(g.beatAt===undefined)g.beatAt=.40+Math.random()*.14;
    if(g.b===undefined){g.roll=g.phase;var pad=g.exitPad||100,span=Math.max(1,env.W+pad*2),pr=g.dir>0?(g.x+pad)/span:(env.W+pad-g.x)/span;if(pr<g.beatAt)return 1;g.b=0;}
    g.b+=dt;var m=fn(g.b,g,env);g.roll+=dt*m;g.fx=fxOf(g.type,g.b);
    if(g.type==='clockworkduck'&&g.b<2.8)g.phase-=dt*(1-m);
    if(g.type==='chicken'&&g.b>3.9)g.chickX=(g.chickX===undefined?g.eggX:g.chickX)+g.dir*125*Math.max(.85,env.W/1100)*dt;
    return m;
  }
  /* Kurczak ma dziecko, więc gag kończy się dopiero po jego wyjściu. */
  function lingers(g,env){return g.type==='chicken'&&g.eggX!==undefined&&(g.chickX===undefined||(g.dir>0?g.chickX<=env.W+40:g.chickX>=-40));}

  /* Filiżanka wiernie drepcze pod dzbankiem, a gdy się doczeka, ucieka z łupem. */
  function drawCup(ctx,g,env,b){
    if(b===undefined||b<2.9)g.cupX=g.x+g.dir*51;
    var run=b>2.9?b-2.9:0,stop=b>0&&b<2.9,st=stop?0:Math.sin(g.phase*(run?25:12))*3;
    world(ctx,g.cupX+g.dir*run*150,env.GY-1,g.dir,1.15,function(p){p.shadow(0,9);p.line([[-3,-4],[-3-st,0]],INK,1.6);p.line([[3,-4],[3+st,0]],INK,1.6);p.shape([[-9,-14],[9,-14],[6,-4],[-6,-4]],'#eef0ea');p.arc(-10,-10,3.2,Math.PI*.5,Math.PI*1.5,INK,1.6);p.oval(0,-14,9,2,b>.8?'#9a5c2a':'#d5dad4');});
  }
  function overlay(ctx,g,env){
    var b=g.b;if(g.type==='teaballoon')drawCup(ctx,g,env,b);if(b===undefined)return;var s=env.scale,x=g.x,y=g.y;
    if(g.type==='chicken'&&g.eggX!==undefined){
      world(ctx,g.chickX===undefined?g.eggX:g.chickX,y,g.dir,Math.max(1,s*.8),function(p){
        p.shadow(0,6);var shake=between(b,2.8,3.6)?Math.sin(b*50)*.14:0;
        if(b<3.6)p.at(0,-5,shake,function(){p.oval(0,0,4.6,6,'#fff6df');if(b>2.8)p.line([[-3,-1],[-1,1],[1,-2],[3,0]],INK,.9);});
        else{var st=Math.sin(b*30)*2.6;p.line([[-1,-4],[-1-st,0]],'#d8913a',1.3);p.line([[2,-4],[2+st,0]],'#d8913a',1.3);p.oval(0,-7,5,4.6,'#f5d95e');p.oval(3,-12,3.6,3.4,'#f5d95e');p.shape([[6,-13],[10,-11.6],[6,-10.6]],'#e08a35');p.oval(4,-12.6,.7,.8,INK,false);p.shape([[0,-15],[0,-19],[2,-17],[3.4,-20],[5,-17],[6.4,-18.4],[6,-14.6]],'#f2c94c');}
      });
    }else if(g.type==='bathtub'){world(ctx,x,y,g.dir,s,function(p){
      if(b<1.6){var pop=clamp((b-.7)/.5,0,1);if(pop>0){p.line([[-34,-9],[-38-pop*10,-9-Math.sin(pop*Math.PI)*16]],'#8f989b',1);p.oval(-40-pop*10,-9-Math.sin(pop*Math.PI)*16,3,2.4,'#33393c');}}
      else for(var i=0;i<9;i++){var c=(b*2.6+i/9)%1;puff(p,-34-c*58,-9+c*c*11-Math.sin(i*2.4)*5*c,3.4+c*4.5,.72*(1-c*.7),'150,214,238');}
    });}else if(g.type==='cloudknight'){var f=g.fx&&g.fx.storm||0;if(f>0)world(ctx,x,y+Math.sin(g.phase*1.8)*7*s,g.dir,s,function(p){
      p.ctx.globalAlpha=f*.62;[[-24,3,14],[-7,1,17],[14,3,15],[30,7,10]].forEach(function(c){p.oval(c[0],c[1],c[2],c[2]*.82,'#4d5a6b',false);});p.ctx.globalAlpha=f;
      for(var i=0;i<10;i++){var c=(b*1.5+i*.37)%1,rx=-32+i*7;p.line([[rx,20+c*52],[rx-1.5,26+c*52]],'rgba(170,214,240,'+(.75*(1-c))+')',1.3);}
      if(between(b,1.7,2.05)||between(b,2.2,2.4)){p.shape([[2,18],[12,18],[6,32],[13,32],[-3,56],[2,38],[-4,38]],'#ffe57a');}
      // Uderzenie pioruna podgrzało herbatę. Jedyny skutek burzy.
      if(b>2.1)for(var k=0;k<3;k++){var v=(b*.9+k/3)%1;puff(p,14+Math.sin(v*6+k)*3,-32-v*18,1.6+v*2.6,.7*(1-v));}
      p.ctx.globalAlpha=1;
    });}else if(g.type==='moonjanitor'){var sh=g.fx.shine||0;world(ctx,x,y+Math.sin(g.phase*1.35)*5*s,g.dir,s,function(p){
      var gl=p.ctx.createRadialGradient(40,-37,8,40,-37,52);gl.addColorStop(0,'rgba(255,248,190,'+(.6*sh)+')');gl.addColorStop(1,'rgba(255,248,190,0)');p.ctx.fillStyle=gl;p.ctx.beginPath();p.ctx.arc(40,-37,52,0,PI2);p.ctx.fill();
      for(var i=0;i<6;i++){var an=i*Math.PI/3+b*.4;p.line([[40+Math.cos(an)*22,-37+Math.sin(an)*22],[40+Math.cos(an)*(22+9*sh),-37+Math.sin(an)*(22+9*sh)]],'rgba(255,246,180,'+sh+')',1.6);}
      var drop=ease((b-1.4)/.5);if(drop>0)p.at(8,-36-(1-drop)*9,0,function(){p.shape([[-4,-1.6],[4,-1.6],[3.4,1.8],[.6,1.8],[0,0],[-.6,1.8],[-3.4,1.8]],'#1d2226');});
    });}else if(g.type==='duckpatrol'){world(ctx,x,y,g.dir,1,function(p){
      if(b<1.6&&Math.sin(b*16)>-.4){p.line([[28,-20],[34,-24]],'#e9f3ee',1.6);p.line([[29,-17],[37,-17]],'#e9f3ee',1.6);p.line([[28,-14],[34,-10]],'#e9f3ee',1.6);}
      // Mandat za nieprawidłowe parkowanie pachołka, który sama przywiozła.
      var st=ease((b-1.2)/.6);if(st>0)p.at(-32+(1-st)*26,-15-(1-st)*10,-.12,function(){p.shape([[-7,-5],[7,-5],[7,6],[-7,6]],'#fbf4dc');p.ctx.fillStyle='#c83f38';p.ctx.fillRect(-6.4,-4.4,12.8,2.6);p.text(env.en?'FINE':'50 zł',0,2.4,4.4,INK);});
    });}else if(g.type==='flyingdesk'){var a=ease((b-.5)/.18),z=ease((b-2.6)/.4);if(a>0&&z<1)world(ctx,x,y,g.dir,s,function(p){p.at(4,36,-.13*g.dir,function(){
      p.ctx.strokeStyle='#c0322f';p.ctx.lineWidth=2.4;p.ctx.strokeRect(-37,-10,74,20);p.ctx.lineWidth=.9;p.ctx.strokeRect(-34,-7.4,68,14.8);p.text(env.en?'REJECTED':'ODRZUCONO',0,.6,10,'#c0322f');},(1+(1-a)*1.6)*(1-z));});
    }else if(g.type==='firemarshal'){world(ctx,x,y,g.dir,s,function(p){
      if(between(b,.15,1.1))for(var i=0;i<8;i++){var c=(b*2+i/8)%1;puff(p,22+c*13+Math.sin(i)*3,-14-c*3,2.4+c*4,.8*(1-c*.6));}
      if(between(b,1.1,2.1))for(var k=0;k<3;k++){var v=(b*.8+k/3)%1;puff(p,34+Math.sin(v*6)*2,-10-v*20,1.6+v*3,.5*(1-v),'120,120,120');}
      if(between(b,1.9,2.95)){var r=ease((b-1.9)/.7);p.line([[8,-24],[15+r*13,-20+r*6]],INK,4);p.line([[8,-24],[15+r*13,-20+r*6]],'#252d38',2.4);p.line([[15+r*13,-20+r*6],[21+r*12,-22+r*8]],'#c9a267',1.3);p.oval(21+r*12,-23+r*8,1.6,2.4,'#ffb53d',false);}
    });}else if(g.type==='teaballoon'){if(b<3.4){var top=y+Math.sin(g.phase*1.2)*8-7,tx=x+g.dir*51,l=ease(b/.7),end=ease((b-2.6)/.8);ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(154,92,42,.86)';ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(tx,top+(env.GY-12-top)*end*end);ctx.lineTo(tx+Math.sin(b*9)*2,top+(env.GY-12-top)*l*l);ctx.stroke();ctx.restore();
      if(l>=1&&end<1)world(ctx,tx,env.GY-1,1,1,function(p){for(var i=0;i<6;i++){var c=(b*2.2+i/6)%1;puff(p,(i-2.5)*5*c,-8-Math.sin(c*Math.PI)*12,1.5,.8*(1-c),'154,92,42');}});}
    }else if(g.type==='vacuumdemon'){world(ctx,x,y,g.dir,s,function(p){
      if(b<1.8)for(var i=0;i<6;i++){var c=(b*1.9+i/6)%1;puff(p,47+(1-c)*34,-1-Math.sin(i*2.1)*8*(1-c),2.2,.65*c,'214,210,190');}
      if(between(b,1.8,3.2)){var q=(b-1.8)/1.4;for(var k=0;k<11;k++){var an=k*PI2/11;puff(p,24+Math.cos(an)*42*q,-14+Math.sin(an)*26*q-q*10,5+q*8,.7*(1-q),'112,104,100');}}
      if(b>1.9){p.oval(-3,-37,2,2.2,'#fff',false);p.oval(3.4,-37,2,2.2,'#fff',false);p.oval(-2.6,-37,.8,1,'#111',false);p.oval(3.8,-37,.8,1,'#111',false);}
    });}else if(g.type==='clockworkduck'){world(ctx,x,y,g.dir,1,function(p){
      if(between(b,1.3,2.8)){for(var i=0;i<3;i++){var c=clamp((b-1.4-i*.22)*3,0,1);if(c>0)p.oval(16+i*8,-40,2*c,2*c,'#f4eed8');}}
      if(b>=2.8)for(var k=0;k<5;k++){var v=(b*3+k/5)%1;puff(p,-24-v*30,-3-v*8,2+v*4,.55*(1-v));}
    });}else if(g.type==='powderclerk'){world(ctx,x,y,g.dir,s,function(p){
      if(b<1.7){var st=b<1?Math.abs(Math.sin(b*Math.PI*1.5)):0;p.line([[-3,-28],[14,-34+st*10]],INK,5);p.line([[-3,-28],[14,-34+st*10]],'#4b5363',3);p.shape([[10,-33+st*10],[19,-33+st*10],[19,-29+st*10],[10,-29+st*10]],'#8c2a33');}
    });}
  }

  /* ── EPILOGI NA GRUZACH ──
     Pojawiają się czasami, po rozstrzygnięciu bitwy i na własnym miejscu
     zburzonej twierdzy, więc nie zasłaniają walki ani przycisków. */
  var EPILOGUES=['door','flag','tub'],EPILOGUE_TIME=3.6,EPILOGUE_CHANCE=.45,lastEpilogue=null;
  function drawEpilogue(ctx,ep,env){
    var t=ep.t,dir=ep.dir,s=env.scale;if(t<=0)return;
    world(ctx,ep.x,env.GY+1,dir,s,function(p){
      p.shadow(0,30);
      if(ep.kind==='door'){
        // Zamek runął, ale drzwi mają gwarancję. Król wychodzi kulturalnie.
        var open=ease((t-.5)/.45)-ease((t-2)/.35),walk=ease((t-.9)/1.1),drop=ease((t-2.7)/.35),kx=-13+walk*33;
        p.shape([[-13,0],[-13,-52],[13,-52],[13,0],[9,0],[9,-47],[-9,-47],[-9,0]],'#8c8f86');
        if(walk<.5)king(p,kx,between(t,.9,2)?t*9:0,1,false);
        p.at(-9,0,0,function(){p.at(0,0,drop*1.45,function(){p.shape([[0,0],[0,-47],[18,-47],[18,0]],'#6b4526');p.line([[2,-34],[16,-34]],'#c5a35b',1.8);p.line([[2,-12],[16,-12]],'#c5a35b',1.8);p.oval(14,-23,1.5,1.5,'#e0c060');});},1-open*.82,1);
        if(walk>=.5)king(p,kx,between(t,.9,2)?t*9:0,t>2.2?-1:1,t>2.8);
      }else if(ep.kind==='flag'){
        // Kapitulacja w kolorze, który akurat był czysty.
        var up=ease(t/.6),w=Math.sin(t*9)*.22;
        p.at(-2,12,0,function(){p.at(0,-14+20*(1-up),w,function(){p.line([[0,0],[0,-52]],INK,3.4);p.line([[0,0],[0,-52]],'#a57b49',1.8);
          p.shape([[0,-52],[28,-50],[30,-30],[19,-31],[16,-40],[11,-31],[1,-33]],'#f5eedd');p.line([[1,-49],[28,-47]],'#b9403f',2.2);
          [[7,-42],[23,-41],[15,-45]].forEach(function(h){p.oval(h[0]-1.2,h[1],1.5,1.5,'#d3514f',false);p.oval(h[0]+1.2,h[1],1.5,1.5,'#d3514f',false);p.shape([[h[0]-2.6,h[1]+.5],[h[0]+2.6,h[1]+.5],[h[0],h[1]+3.6]],'#d3514f',false);});});});
        var peek=ease((t-1.2)/.5);p.ctx.save();p.ctx.beginPath();p.ctx.rect(-40,-70,34,64);p.ctx.clip();p.at(-19,33-24*peek,0,function(){man(p,{coat:'#7c3447',shade:'#5b2434',robe:true,hat:'crown',moustache:true,look:between(t,1.9,2.6)?-1:1,blink:between(t,2.8,2.95)});});p.ctx.restore();
        [[-32,-3,8],[-20,-4,9],[-8,-3,8],[6,-3,9],[18,-2,7]].forEach(function(r,i){p.shape([[r[0]-r[2],2],[r[0]-r[2]*.7,r[1]-4],[r[0],r[1]-6],[r[0]+r[2]*.8,r[1]-3],[r[0]+r[2],2]],i%2?'#8d9089':'#73776f');});
      }else{
        // Strop spadł, ściany spadły, wanna została. Król czyta dalej.
        var low=between(t,.8,2.2)?ease((t-.8)/.35)-ease((t-1.9)/.3):0;
        p.at(4,-7,0,function(){man(p,{coat:SKIN,shade:'#c1976e',hat:'crown',moustache:true,look:between(t,1.2,1.6)?-1:1,mouth:between(t,1.2,1.9),sit:.01});});
        p.shape([[-32,-24],[-27,-6],[-18,-2],[22,-2],[29,-6],[33,-25]],'#ece8dc');p.line([[-31,-22],[32,-23]],'#b9d9df',2.6);p.oval(-18,0,3,2.4,'#c2a45a');p.oval(20,0,3,2.4,'#c2a45a');
        p.at(12,-27+low*13,-.06,function(){p.shape([[-13,-17],[13,-17],[13,3],[-13,3]],'#efe9d6');p.line([[0,-17],[0,3]],'#a19b8a',.8);p.text(env.en?'ALL FINE':'SPOKÓJ',0,-12,5.2,INK);for(var i=0;i<4;i++){p.line([[-10,-7+i*2.6],[-3,-7+i*2.6]],'#8d8878',.8);p.line([[3,-7+i*2.6],[10,-7+i*2.6]],'#8d8878',.8);}});
        for(var k=0;k<4;k++)p.oval(-22+k*5,-26-Math.abs(Math.sin(t*3+k))*4,2.2,2.2,'rgba(235,248,252,.85)',false);
      }
    });
    function king(p,x,step,look,shrug){p.at(x,0,0,function(){man(p,{step:step,coat:'#7c3447',shade:'#5b2434',robe:true,hat:'crown',moustache:true,look:look,arm:shrug?[[5,-26],[12,-22],[15,-28]]:[[5,-26],[8,-20],[7,-15]]});});}
  }

  /* ── PO BITWIE ──
     Zwycięzcy podskakują, przegrani wracają do domu. Zmieniają się wyłącznie
     pozycja i poza; HP, statystyki i wynik są już zamknięte. */
  function startAftermath(game,loser,random){
    random=random||Math.random;
    game.aftermath={loser:loser,t:0,epilogue:null};
    if(random()<EPILOGUE_CHANCE){
      var pool=EPILOGUES.filter(function(k){return k!==lastEpilogue;}),kind=pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];
      lastEpilogue=kind;game.aftermath.epilogue={kind:kind,t:0,x:loser.x+loser.w*.5,dir:loser.isP?1:-1};
    }
    return game.aftermath;
  }
  function updateAftermath(game,dt,env){
    var am=game.aftermath;if(!am)return;am.t+=dt;var loser=am.loser,home=loser.isP?-1:1;
    if(am.epilogue&&(loser.collapseT||0)>=.62)am.epilogue.t+=dt;
    game.units.forEach(function(u,i){
      if(!u||u.state==='dead'||u.frozen>0||u.bossTea>0)return;
      if(u.cheerSeed===undefined)u.cheerSeed=(i*.618)%1;
      if(u.ud.cannon){
        // Załoga działa zjeżdża razem z murem i dopiero na dole zaczyna uciekać.
        if(u.isP!==loser.isP||(loser.collapseT||0)<.42)return;
        u.fallV=(u.fallV||0)+520*dt;u.y=Math.min(env.GY-8,u.y+u.fallV*dt);return;
      }
      u.state='done';u.tgt=null;
      if(u.isP===loser.isP){
        if(am.t<.35+u.cheerSeed*.5)return;
        u.vx=home*(104+u.cheerSeed*56)*Math.max(.7,env.W/1100)*(u.ud.boss?.7:1);u.x+=u.vx*dt;u.step=(u.step||0)+dt*11;
      }else{u.vx=0;var c=am.t-.5-u.cheerSeed*.7;u.cheer=c>0?Math.abs(Math.sin(c*(6.2+u.cheerSeed*1.6)))*(u.ud.boss?.12:.3):0;}
    });
  }
  root.CASTLE_GAGS={startAftermath:startAftermath,updateAftermath:updateAftermath,SKITS:Object.keys(SKITS),MOTION:MOTION,BEATS:Object.keys(BEATS),EPILOGUES:EPILOGUES,EPILOGUE_TIME:EPILOGUE_TIME,
    isSkit:function(type){return !!SKITS[type];},startSkit:startSkit,updateSkit:updateSkit,drawSkit:drawSkit,skitPose:skitPose,skitAct:function(type){return SKITS[type].act;},
    beat:beat,lingers:lingers,overlay:overlay,fxOf:fxOf,drawEpilogue:drawEpilogue};
})(window);
