// The road to Fargo, on the main map. The CR-V waits in the gravel pull-off beside the highway with Alex already in the passenger
// seat. Talk to her and get in: now Joe IS the car, and the only way to go is along the highway (down to go, up to come back).
// Drive off the bottom of the map and you're in Fargo. Coming home you arrive at the bottom, driving up; park at the top and get out.
// Words live in story.js (FARGO_ROAD).
const ROAD={X:305, PARK:{x:331,y:186}, TOP:184, BOTTOM:281, SPEED:.15};   // the lane, where the car's parked, how far up and down you can drive, how fast
const drive={on:false};
function homeFromFargo(){ drive.on=true; goTo('world','fromFargo') }   // (you come back driving)
function startDrive(){ closeDialog(); drive.on=true; P.x=ROAD.X; P.y=ROAD.TOP; P.dir='down'; P.moving=false; sfx('click'); flashPrompt(FARGO_ROAD.hint,2200) }
function parkCar(){ drive.on=false; P.x=ROAD.PARK.x+15; P.y=ROAD.PARK.y+8; P.dir='down'; sfx('thud') }
const ROAD_GET_IN={label:FARGO_ROAD.talk, btn:'Talk', act:()=>{ const T=FARGO_ROAD;
  showDialog({place:'The road to Fargo',speaker:'Alex',pages:[have.fargo?T.again:T.ask],actions:[{label:T.getIn,fn:startDrive},{label:T.notYet,ghost:true,fn:closeDialog}]}) }};
const ROAD_GET_OUT={label:FARGO_ROAD.getOut, btn:'Park', act:parkCar};
// the big green road sign at the turn: FARGO, an arrow pointing down the highway, and a little plaque underneath
const roadSign=archSprite(52,34,g=>{ const F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}, T=FARGO_ROAD;
  F('#6b4a2f',13,22,2,12); F('#8a6a4a',13,22,1,12); F('#6b4a2f',37,22,2,12); F('#8a6a4a',37,22,1,12);
  F('#ffffff',1,0,50,16); F('#ffffff',0,1,52,14); F('#1f6b3a',1,1,50,14); F('#2a8048',1,1,50,1);
  pixText(g,T.sign,8,5,'#ffffff'); { const ax=40; F('#ffffff',ax,3,2,6); for(let i=0;i<3;i++)F('#ffffff',ax-2+i,9+i,6-i*2,1) }
  const words=T.plaque.split(' '), lines=['']; for(const w of words){ const t=(lines[lines.length-1]+' '+w).trim(); if(textW(t)>44&&lines[lines.length-1])lines.push(w); else lines[lines.length-1]=t }   // (wraps to fit)
  const pw=Math.max(...lines.map(textW))+6, ph=lines.length*6+2; F('#ffffff',26-pw/2|0,16,pw,ph); F('#1d1d22',27-pw/2|0,17,pw-2,ph-2); lines.forEach((l,i)=>pixText(g,l,26-textW(l)/2|0,17+i*6,'#ffffff')) });
// hook into the main map
{ const W=SCENES.world, dyn0=W.dynTrigger, upd0=W.update, ents0=W.ents;
  const leave0=W.leave; W.leave=function(){ drive.on=false; leave0&&leave0.call(this) };   // (any other way off the map, you're on foot again)
  W.steer=(dx,dy)=>drive.on?[0,dy]:[dx,dy];
  W.speed=()=>drive.on?ROAD.SPEED:.07;
  W.drawPlayer=(x,y)=>drive.on?drawCar(x,y-7,P.dir==='up'?'up':'down'):drawPlayer(x,y);
  W.dynTrigger=()=>{ if(drive.on)return P.y<=ROAD.TOP+4?ROAD_GET_OUT:null;
    if(Math.hypot(P.x-ROAD.PARK.x,P.y-(ROAD.PARK.y+6))<17)return ROAD_GET_IN; return dyn0() };
  W.update=function(dt){ upd0.call(this,dt);
    if(!drive.on)return; P.x=ROAD.X; if(P.y<ROAD.TOP)P.y=ROAD.TOP;
    if(P.moving&&Math.random()<dt/90)roadPuffs.push({x:P.x+(Math.random()*4-2),y:P.dir==='up'?P.y+6:P.y-20,a:.7});   // exhaust
    if(P.y>=ROAD.BOTTOM&&!fade.next){ drive.on=false; goTo('fargo','fromHighway') } };
  W.ents=function(list){ ents0.call(this,list);
    list.push({y:196,draw:()=>ctx.drawImage(roadSign,240,166)});
    if(!drive.on){ list.push({y:ROAD.PARK.y+12,draw:()=>drawCar(ROAD.PARK.x,ROAD.PARK.y,'down','alex')});
      if(Math.hypot(P.x-ROAD.PARK.x,P.y-ROAD.PARK.y)<70)list.push({y:999,draw:()=>{ const t=FARGO_ROAD.bubble, w=textW(t)+6, x=ROAD.PARK.x+6, y=ROAD.PARK.y-22+Math.round(Math.sin(time/250)), F=(c,a,b,ww,hh)=>{ctx.fillStyle=c;ctx.fillRect(a,b,ww,hh)};
        F('#1d2130',x-1,y-1,w+2,10); F('#ffffff',x,y,w,8); F('#ffffff',x+1,y+8,2,2); F('#1d2130',x,y+10,1,1); pixText(ctx,t,x+3,y+1,'#c8322b') }}) } };
  const under0=W.under; W.under=function(){ under0.call(this); for(const p of roadPuffs){ctx.fillStyle=`rgba(230,230,235,${Math.max(0,p.a)})`; ctx.fillRect(Math.round(p.x),Math.round(p.y),2,2)} };
  const amb0=W.ambient; W.ambient=function(dt){ amb0.call(this,dt); for(const p of roadPuffs){p.a-=dt/700; p.y+=(P.dir==='up'?1:-1)*dt*.004} while(roadPuffs.length&&roadPuffs[0].a<=0)roadPuffs.shift() };
}
const roadPuffs=[];
