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
// the FARGO sign at the turn: a tall teal marquee sign on a steel lattice tower, like the one on the old Fargo theatre downtown.
// Cream letters stacked top to bottom, an art-deco cap, and chaser bulbs that run around the edge.
const SIGN={x:246,y:150,W:34,H:72};   // where it stands (top-left of the sprite)
const BIG={F:['######','######','##....','#####.','#####.','##....','##....','##....'],
  A:['.####.','######','##..##','##..##','######','######','##..##','##..##'],
  R:['#####.','######','##..##','#####.','####..','##.##.','##..##','##..##'],
  G:['.#####','######','##....','##.###','##.###','##..##','######','.####.'],
  O:['.####.','######','##..##','##..##','##..##','##..##','######','.####.']};
const roadSign=archSprite(SIGN.W,SIGN.H,g=>{ const F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  // the lattice tower behind: two legs leaning in, cross-bracing, a little platform
  const leg=(x0,x1,c)=>{ for(let y=10;y<72;y++){ F(c,Math.round(x0+(x1-x0)*(72-y)/62),y,1,1) } };
  leg(1,6,'#3b3f48'); leg(15,11,'#3b3f48'); leg(2,7,'#5a5f6a');
  for(let y=14;y<70;y+=8){ for(let i=0;i<8;i++){ const t=i/8, xl=1+5*(72-(y+i))/62, xr=15-4*(72-(y+i))/62; F('#4a4e58',Math.round(xl+(xr-xl)*t),y+i,1,1); F('#4a4e58',Math.round(xr-(xr-xl)*t),y+i,1,1) } F('#5a5f6a',Math.round(1+5*(72-y)/62),y,Math.round(14-9*(72-y)/62),1) }
  F('#3b3f48',4,8,10,2); F('#5a5f6a',4,8,10,1);
  // the post and its concrete footing
  F('#5c5f66',19,62,4,8); F('#7a7e86',19,62,1,8); F('#b9b4a8',16,69,10,3); F('#d8d3c6',16,69,10,1);
  // the panel: cream edge, teal face with a darker inset line
  F('#efe6cf',11,8,21,56); F('#1f8a80',12,9,19,54); F('#17685f',13,10,17,52); F('#1f8a80',14,11,15,50); F('#2fa596',14,11,1,50); F('#145a52',30,9,1,54);
  // the art-deco cap: a rounded crown with a little round emblem
  F('#efe6cf',13,3,17,6); F('#efe6cf',15,1,13,2); F('#efe6cf',18,0,7,1);
  F('#1f8a80',14,4,15,5); F('#1f8a80',16,2,11,2); F('#1f8a80',19,1,5,1);
  F('#efe6cf',19,3,5,5); F('#1f8a80',20,4,3,3); F('#efe6cf',21,5,1,1);
  F('#efe6cf',10,20,1,24); F('#efe6cf',32,20,1,24);   // deco fins down the sides
  // the letters, cream with a dark teal drop shadow
  [...FARGO_ROAD.sign].slice(0,5).forEach((ch,i)=>{ const m=BIG[ch]; if(!m)return; const lx=19, ly=13+i*10;
    m.forEach((row,r)=>[...row].forEach((c,k)=>{ if(c==='#')F('#0e463f',lx+k+1,ly+r+1,1,1) }));
    m.forEach((row,r)=>[...row].forEach((c,k)=>{ if(c==='#')F(r<2?'#fffaf0':'#f1e7cf',lx+k,ly+r,1,1) })) });
});
function drawRoadSign(){ ctx.drawImage(roadSign,SIGN.x,SIGN.y);
  // chaser bulbs down both edges of the panel
  const step=Math.floor(time/140);
  for(let y=10;y<62;y+=3){ const on=((y/3|0)+step)%3===0; for(const bx of [12,30]){ ctx.fillStyle=on?'#fff3b0':'#c9a64a'; ctx.fillRect(SIGN.x+bx,SIGN.y+y,1,1); if(on){ctx.fillStyle='rgba(255,236,150,.35)'; ctx.fillRect(SIGN.x+bx-1,SIGN.y+y-1,3,3)} } }
}
// the CR-V, ready to go: driver's door swung open, a Christmas tree tied on the roof, headlights on, Alex waving out the window
function drawReadyCar(){ const x=ROAD.PARK.x, y=ROAD.PARK.y, ox=x-7, oy=y-12, F=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
  ctx.fillStyle='rgba(255,240,170,.16)'; ctx.beginPath(); ctx.moveTo(ox+2,oy+24); ctx.lineTo(ox+12,oy+24); ctx.lineTo(ox+17,oy+36); ctx.lineTo(ox-3,oy+36); ctx.fill();   // headlight glow
  drawCar(x,y,'down','alex');
  // the open driver's door (east side), with its window and the warm light inside
  F('rgba(0,0,0,.18)',ox+14,oy+14,6,2); F('#ffd98a',ox+12,oy+10,2,4); F(CAR_COLOR.body,ox+14,oy+10,5,2); F(CAR_COLOR.light,ox+14,oy+10,5,1); F('#2b3a4f',ox+16,oy+11,2,1);
  // the tree on the roof, tied down with twine
  F('#1f5a36',ox+4,oy+6,6,9); F('#2e7d4a',ox+5,oy+5,4,11); F('#3c9a5c',ox+6,oy+4,2,3); F('#6b4a2f',ox+6,oy+15,2,2);
  F('#e6d6a8',ox+3,oy+8,8,1); F('#e6d6a8',ox+3,oy+12,8,1); F('#d33b2f',ox+5,oy+7,1,1); F('#f4d35e',ox+8,oy+10,1,1); F('#d33b2f',ox+7,oy+13,1,1);
  // Alex's arm out the passenger window, waving
  const up=Math.sin(time/160)>0; F('#f2c9a5',ox-2,oy+(up?8:10),2,1); F('#f2c9a5',ox-3,oy+(up?6:10),1,up?3:1);
}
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
    list.push({y:SIGN.y+SIGN.H-2,draw:drawRoadSign});
    if(!drive.on){ list.push({y:ROAD.PARK.y+12,draw:drawReadyCar});
      if(Math.hypot(P.x-ROAD.PARK.x,P.y-ROAD.PARK.y)<70)list.push({y:999,draw:()=>{ const t=FARGO_ROAD.bubble, w=textW(t)+6, x=ROAD.PARK.x+6, y=ROAD.PARK.y-22+Math.round(Math.sin(time/250)), F=(c,a,b,ww,hh)=>{ctx.fillStyle=c;ctx.fillRect(a,b,ww,hh)};
        F('#1d2130',x-1,y-1,w+2,10); F('#ffffff',x,y,w,8); F('#ffffff',x+1,y+8,2,2); F('#1d2130',x,y+10,1,1); pixText(ctx,t,x+3,y+1,'#c8322b') }}) } };
  const under0=W.under; W.under=function(){ under0.call(this); for(const p of roadPuffs){ctx.fillStyle=`rgba(230,230,235,${Math.max(0,p.a)})`; ctx.fillRect(Math.round(p.x),Math.round(p.y),2,2)} };
  const amb0=W.ambient; W.ambient=function(dt){ amb0.call(this,dt); for(const p of roadPuffs){p.a-=dt/700; p.y+=(P.dir==='up'?1:-1)*dt*.004} while(roadPuffs.length&&roadPuffs[0].a<=0)roadPuffs.shift() };
}
const roadPuffs=[];
