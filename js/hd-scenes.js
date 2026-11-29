// 2x detail and lights for the places you visit (the main map has its own file, hd-world.js).

// ---------- the Birkie: snowy spruce forest along the trail ----------
hdBg(birkBg,g=>{
  const snowCols=[['#17392a','#1f4a34','#2b5a3a','#3d7048','#5b8a5c'],['#1a3d2c','#23503a','#2f6040','#42784e','#628f60']];
  for(const [x,y,big,v] of BIRK_PINES){ const w=big?16:12, h=big?27:19, c=hdConifer(w,h,{cols:snowCols[v<.5?0:1],snow:true,tiers:big?6:4,seed:v>.5});
    g.drawImage(c,x-w/2+1,y-h+2,w,h) }
});

// ---------- Vancouver ----------
// Stanley Park's canopy from above: the crowns of cedars and firs, each lit on its sunny side, little gaps of shadow between
hdBg(vanBg,g=>{ const {F}=hdTools(g); let s=5; const r=()=>((s=(s*16807)%2147483647)/2147483647);
  const clear=(x,y)=>(x>130&&x<158)||(y>84&&y<105&&x>148)||(y>110&&y<131&&x<142)||(((x-104)/26)**2+((y-146)/15)**2<1)||(x>192&&x<230&&y>70&&y<94)||(x<64&&y>96&&y<146);
  const crown=(x,y,R,c)=>{ for(let yy=-R;yy<=R;yy+=.5)for(let xx=-R;xx<=R;xx+=.5){ const d=(xx*xx+yy*yy)/(R*R); if(d>1)continue; const ang=Math.atan2(yy,xx), spike=.75+.25*Math.cos(ang*7+x); if(d>spike)continue;
      const L=-xx/R*.35-yy/R*.45+(1-d)*.25+(r()-.5)*.25; F(L>.35?c[3]:L>.05?c[2]:L>-.25?c[1]:c[0],x+xx,y+yy,.5,.5) } };
  const C=[['#173622','#22492c','#2f6038','#4a7d48'],['#1a3a26','#265434','#356c40','#558a50'],['#14301f','#1f4429','#2b5a34','#40743f']];
  for(let i=0;i<520;i++){ const x=30+r()*230, y=48+r()*124; if(!vanLand(x,y)||!vanLand(x+6,y)||!vanLand(x-6,y)||!vanLand(x,y+6)||!vanLand(x,y-6)||clear(x,y)||y>170)continue; crown(x,y,2.5+r()*2.5,C[i%3]) }
  // the seawall: cut stone blocks and a rail along the top
  for(let y=44;y<326;y+=1)for(let x=14;x<VCW;x+=1){ if(!vanLand(x,y))continue; if(!vanLand(x-2,y)||!vanLand(x+2,y)||!vanLand(x,y+2)||!vanLand(x,y-2)){ if(((x*3+y*5)%7)===0)F('#6f6a60',x,y,.5,.5); if(((x+y)%4)===0)F('#d6d0c4',x+.5,y,.5,.5) } }
});
// the Brockton Point lighthouse, as it really is: a square white concrete tower on an arch (the seawall walk goes under it),
// one red band, a gallery round a red lantern room
drawVanLight=function(){ const {x,y}=VAN.light, F=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h)};
  F('rgba(0,0,0,.25)',-4,0,10,1.5);
  F('#d8d2c6',-4,-6,10,6); F('#ece8de',-4,-6,10,.5); F('#3b3a40',-2.5,-4.5,5,4.5); F('#55545c',-2.5,-4.5,5,.5); F('#b9b2a6',5.5,-6,.5,6);   // the arch, the walk going through it
  F('#f4f1ea',-3,-17,8,11); F('#ffffff',-3,-17,2,11); F('#d6d0c4',4,-17,1,11); F('#e8e3d8',2,-17,.5,11);
  F('#c8322b',-3,-12.5,8,2.5); F('#e04a3a',-3,-12.5,2,2.5); F('#9a2418',4,-12.5,1,2.5);                                                  // the red band
  F('#3b3a40',-.5,-15.5,2,1.5); F('#a8c4e0',-.5,-15.5,1,.5);                                                                           // a little window
  F('#c8322b',-4,-18.5,10,1.5); F('#2b2b33',-4,-19,10,.5); for(let k=-4;k<6;k+=1)F('#2b2b33',k,-20,.5,1);                                // the gallery and its railing
  const on=Math.floor(time/700)%3; F('#2b2b33',-2,-22.5,6,3.5); F(on?'#ffe9a8':'#fffbe0',-1.5,-22,5,2.5); F('#2b2b33',.5,-22,.5,2.5);
  F('#c8322b',-2.5,-24,7,1.5); F('#c8322b',-1,-25,4,1); F('#e04a3a',-2.5,-24,2,.5); F('#c8322b',.5,-26,1,1);                             // red lantern roof
  if(VAN.lit){ const a=(time-VAN.lit)/700; ctx.save(); ctx.translate(x+1,y-21); ctx.rotate(a); const gr=ctx.createLinearGradient(0,0,60,0); gr.addColorStop(0,'rgba(255,240,180,.55)'); gr.addColorStop(1,'rgba(255,240,180,0)');
    ctx.fillStyle=gr; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(60,-9); ctx.lineTo(60,9); ctx.closePath(); ctx.fill(); ctx.restore() } };
// the north tower of the Lions Gate Bridge: two tall green steel legs, art-deco stepped tops, lattice bracing, red aircraft lights
drawVanTower=function(){ const ty=VAN.tower.y, F=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
  for(const tx of [132,153]){ F('#2f7a4a',tx,ty-24,3,28); F('#5aa874',tx,ty-24,.5,28); F('#1f5a36',tx+2.5,ty-24,.5,28); for(let k=ty-22;k<ty+4;k+=4)F('#246640',tx,k,3,.5);
    F('#2f7a4a',tx-.5,ty-26,4,2); F('#2f7a4a',tx,ty-27.5,3,1.5); F('#5aa874',tx,ty-27.5,1,.5); F('#2f7a4a',tx+.5,ty-29,2,1.5) }
  F('#2f7a4a',134,ty-23,20,2); F('#5aa874',134,ty-23,20,.5); F('#2f7a4a',135,ty-11,18,1.5); F('#5aa874',135,ty-11,18,.5);
  for(let k=0;k<=12;k+=.5){ F('#2a6c42',135+k*1.5,ty-21+k,.5,.5); F('#2a6c42',152.5-k*1.5,ty-21+k,.5,.5) }
  if(Math.floor(time/900)%2){ F('#ff3b3b',133,ty-30,1,1); F('#ff3b3b',154,ty-30,1,1) } };
SCENES.vancouver.glows=list=>{
  for(const [x,y] of [[90,228],[154,240],[226,228],[90,290],[208,276],[136,206],[40,276]])list.push({x:x+2,y:y-13,r:7,a:.35,c:'255,225,150'});
  list.push({x:VAN.light.x+1,y:VAN.light.y-21,r:9,a:Math.floor(time/700)%3?.25:.5,c:'255,240,190'});
  list.push({x:VAN.door.x,y:VAN.door.y-24,r:30,a:.22,c:'255,120,200'});   // the pho sign's neon
  for(let y=6;y<44;y+=6){ list.push({x:135,y,r:3,a:.3,c:'255,240,200'}); list.push({x:152,y,r:3,a:.3,c:'255,240,200'}) }
};

// ---------- Fargo ----------
// the Fargo Theatre's blade sign, the real one: tall and teal with cream letters and an art-deco cap, bulbs chasing up both edges
drawTheatreSign=function(){
  const t=THEATRE, F=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}, on=Math.floor(time/160);
  F('#1d2433',t.x+4,t.y+16,t.w-8,8); F('#efe2c0',t.x+4,t.y+15.5,t.w-8,.5); F('#efe2c0',t.x+4,t.y+24,t.w-8,.5);       // the marquee
  for(let x=t.x+4.5,i=0;x<t.x+t.w-4;x+=1,i++){ F((i+on)%3?'#a8762a':'#fff3a8',x,t.y+15,.5,.5); F((i+on+1)%3?'#a8762a':'#fff3a8',x,t.y+24.5,.5,.5) }
  pixText(ctx,FARGO.marquee,t.x+t.w/2-textW(FARGO.marquee)/2|0,t.y+17,'#ffd84d');
  const bx=t.x-10, by=t.y-2, W=10, H=34;
  F('#efe6cf',bx,by+3,W,H-3); F('#1f8a80',bx+.5,by+3.5,W-1,H-4); F('#17685f',bx+1,by+4,W-2,H-5); F('#1f8a80',bx+1.5,by+4.5,W-3,H-6); F('#2fa596',bx+1.5,by+4.5,.5,H-6);
  F('#efe6cf',bx+1,by+1,W-2,2.5); F('#efe6cf',bx+2.5,by,W-5,1); F('#1f8a80',bx+1.5,by+1.5,W-3,2); F('#efe6cf',bx+4,by+1.5,2,2); F('#1f8a80',bx+4.5,by+2,1,1);   // the deco cap and its little emblem
  F('#5a3a22',bx+W,by+8,1.5,1.5); F('#5a3a22',bx+W,by+26,1.5,1.5);   // brackets to the wall
  [...'FARGO'].forEach((ch,i)=>{ const m=BIG[ch]; if(!m)return; const lx=bx+W/2-1.5, ly=by+6+i*5.5;
    m.forEach((row,r)=>[...row].forEach((c,k)=>{ if(c==='#'){ F('#0e463f',lx+k*.5+.5,ly+r*.5+.5,.5,.5) } }));
    m.forEach((row,r)=>[...row].forEach((c,k)=>{ if(c==='#')F('#f6eedb',lx+k*.5,ly+r*.5,.5,.5) })) });
  for(let y=by+4,i=0;y<by+H-1;y+=1.5,i++){ F((i+on)%3?'#c9a64a':'#fff3b0',bx+.5,y,.5,.5); F((i+on+1)%3?'#c9a64a':'#fff3b0',bx+W-1,y,.5,.5) }
};
SCENES.fargo.glows=list=>{ const t=THEATRE;
  list.push({x:t.x+t.w/2,y:t.y+20,r:26,a:.28,c:'255,220,140'}); list.push({x:t.x-5,y:t.y+15,r:16,a:.25,c:'120,255,230'});
  list.push({x:DINER.bld.x+22,y:DINER.bld.y+6,r:18,a:.22,c:'255,120,160'});
  if((time/700|0)%2)list.push({x:TOWER.x,y:TOWER.y-43,r:6,a:.5,c:'255,90,90'});
};
SCENES.scooter.glows=SCENES.fargo.glows;

// ---------- the kitchen: the fire, the oven, the window, the string of lights ----------
SCENES.kitchen.glows=list=>{
  const f=Math.sin(time/80)*.04+Math.sin(time/37)*.03;
  list.push({x:276,y:48,r:40,a:.30+f,c:'255,150,70'}); list.push({x:276,y:50,r:14,a:.45+f,c:'255,200,110'});   // the fire
  list.push({x:141,y:19,r:16,a:.24,c:'255,160,80'});                                                            // the oven light
  for(const [x,y,r] of [[53,22,30],[205,30,30],[222,30,30],[312,30,22]])list.push({x,y,r,a:.16,c:'190,215,255'});   // daylight off the snow outside
  for(const x of [30,96])list.push({x,y:15,r:14,a:.22,c:'255,235,190'});                                      // the pendants
  for(const k of [-12,-6,6,12])list.push({x:197+k,y:66,r:9,a:.22,c:'255,225,170'});                           // the chandelier
  for(let x=4;x<KIT.W;x+=8)list.push({x:x+1,y:6.5,r:4,a:.35,c:['255,90,90','255,220,110','110,170,255','110,230,140'][(x/8|0)%4]});
  if(kit.dance){ const t=(time-kit.danceAt)/PARTY.BEAT, A=KIT.PARTY_AT;   // dance lights sweeping the floor, and the room pulsing on the beat
    list.push({x:A.x+Math.sin(t*.8)*70,y:A.y+Math.cos(t*.6)*12,r:34,a:.30,c:'255,90,170'}); list.push({x:A.x-Math.sin(t*.7)*70,y:A.y-8+Math.sin(t*.9)*10,r:34,a:.30,c:'90,170,255'});
    list.push({x:A.x,y:A.y+10,r:60,a:.18*(1-(t%1)),c:'255,230,160'}) }
};
// ---------- the disc golf woods: no lamps, just sun through the leaves (light.js) ----------
// ---------- Lil Q's: the cooler doors glow, the ATM screen ----------
SCENES.lilqshop.glows=list=>{ for(let x=20;x<170;x+=20)list.push({x,y:12,r:16,a:.16,c:'200,240,255'}); list.push({x:186,y:30,r:8,a:.25,c:'120,255,160'}) };

// ---------- the heist rooftops: wet tar roofs, gravel, rain puddles that catch the light ----------
hdBg(cityBg,g=>{ const {F}=hdTools(g); let s=3; const r=()=>((s=(s*16807)%2147483647)/2147483647);
  for(const R0 of [ROOF_A,ROOF_B,ROOF_C]){
    for(let y=R0.y+6;y<R0.y+R0.h-4;y+=9)F('rgba(0,0,0,.18)',R0.x+3,y,R0.w-6,.5);                           // seams in the roofing
    for(let i=0;i<R0.w*R0.h/18;i++)F(r()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.14)',R0.x+3+Math.round(r()*(R0.w-6)*2)/2,R0.y+3+Math.round(r()*(R0.h-6)*2)/2,.5,.5);   // gravel
    for(let i=0;i<5;i++){ const x=R0.x+8+r()*(R0.w-30), y=R0.y+10+r()*(R0.h-24), w=8+r()*14, h=2+r()*3;   // puddles, with a streak of reflected sky
      for(let yy=0;yy<h;yy+=.5){ const k=1-Math.abs(yy-h/2)/(h/2); F('rgba(20,26,44,.55)',x+(1-k)*w*.3,y+yy,w*(.4+.6*k),.5) } F('rgba(150,170,220,.28)',x+w*.3,y+h*.4,w*.35,.5) }
  }
});

// ---------- Main Street, Hayward: brick courses, cornices with snow on them, shop signs, windows with muntins and warm light ----------
hdBg(birkBg,g=>{ const {F}=hdTools(g), Y=BRIDGE.y1+24, L=BIRK.L;
  for(let k=0;k*30<L-Y;k++)for(const sd of [0,1]){ const x=sd?186:0, y=Y+k*30;
    for(let yy=y+2.5,row=0;yy<y+26;yy+=1.5,row++){ F('rgba(0,0,0,.10)',x,yy,38,.5); for(let xx=x+(row%2?1.5:0);xx<x+38;xx+=3)F('rgba(0,0,0,.08)',xx,yy-1,.5,1) }   // brick courses and joints
    F('rgba(255,255,255,.35)',x,y+2,38,.5); F('#ffffff',x,y-1.5,38,1); F('#e6eef5',x,y-.5,38,.5);                       // a cornice with snow along it
    F('#1d2433',x+3,y+13.5,32,3); for(let i=0;i<9;i++)F(['#ffd84d','#ffffff','#f2a7c8'][i%3],x+5+i*3.3,y+14.5,2,1);      // a shop sign
    for(let w=0;w<3;w++){ const wx=x+5+w*11, wy=y+6; F('#ffe3a0',wx,wy+2.5,5,2.5); F('#2b3a4f',wx+2.25,wy,.5,5); F('#2b3a4f',wx,wy+2.25,5,.5); F('rgba(255,255,255,.45)',wx+.5,wy+.5,1,.5) }
    F('#3a2a22',x+15,y+18,8,8); F('#ffd98a',x+16,y+19,2.5,6.5); F('#ffd98a',x+19.5,y+19,2.5,6.5); F('#c9a24a',x+18.5,y+22,.5,1) }   // the shop door
});
// ---------- the barn: board-and-batten grain, a shingled roof, weathered paint ----------
hdBg(barnSprite,g=>{ g.translate(-16,-2); const {F}=hdTools(g); let s=9; const r=()=>((s=(s*16807)%2147483647)/2147483647);
  const half=y=>y<26?5+(y-18)*1.6:y<40?18+(y-26)*.72:28;
  const keep=(x,y)=>(x>=24&&x<35&&y>=44&&y<54)||(x>=62&&x<73&&y>=44&&y<54)||(x>=35&&x<61&&y>=49)||(x>=41&&x<55&&y>=20&&y<40)||Math.abs(y-40.5)<1;
  for(let y=18;y<72;y+=.5){ const hw=Math.round(half(y))-1.5; for(let x=48-hw;x<48+hw;x+=.5){ if(!keep(x,y)&&r()<.025)F(r()<.5?'#c0483a':'#94301f',x,y,.5,r()<.5?.5:1) } }   // weathered red boards
  for(const x of [25,63]){ F('#f4efe2',x,45,9,8); F('#2b3a4f',x+1,46,7,6); F('#f4efe2',x+4.25,46,.5,6); F('#f4efe2',x+1,48.75,7,.5); F('#7f9fb8',x+1.5,46.5,2,1); F('#7f9fb8',x+1.5,47.5,1,.5); F('#5f7f98',x+5,49.5,2,1) }   // four-pane windows, a little sky in the glass
  for(let y=18.5;y<40;y+=1){ const hw=Math.round(half(y)); F('#2f333b',48-hw-2,y,3,.5); F('#2f333b',48+hw-1,y,3,.5) }   // shingle courses along the roof edges
  F('rgba(255,255,255,.25)',20,41,56,.5);
  for(const x of [38,49]){ F('#7a2218',x,53,10,21); for(let k=0;k<10;k+=.5){ const t=k/10; F('#f4efe2',x+k,53+t*20,1,1); F('#f4efe2',x+9.5-k,53+t*20,1,1) } for(let y=54;y<73;y+=1.5)F('rgba(0,0,0,.12)',x,y,10,.5); F('#f4efe2',x,62.75,10,.75) }   // the sliding doors: finer X braces
  F('#1d1d22',47,62,1,3); F('#1d1d22',49,62,1,3);
});

// ---------- Wylee Woods: the wall of trees round each hole, as real crowns of maple, beech and spruce ----------
golfBgs.forEach((c,i)=>hdBg(c,g=>{ const {F}=hdTools(g); let s=17+i; const r=()=>((s=(s*16807)%2147483647)/2147483647);
  const crown=(x,y,R,col)=>{ for(let yy=-R;yy<=R;yy+=.5)for(let xx=-R;xx<=R;xx+=.5){ const d=(xx*xx+yy*yy)/(R*R); if(d>1)continue; const bump=.8+.2*Math.cos(Math.atan2(yy,xx)*6+x); if(d>bump)continue;
      const L=-xx/R*.35-yy/R*.45+(1-d)*.2+(r()-.5)*.3; F(L>.35?col[3]:L>.05?col[2]:L>-.25?col[1]:col[0],x+xx,y+yy,.5,.5) } };
  const C=[['#173a22','#22492c','#2f6038','#4a7d48'],['#1f3f22','#2c5530','#3d703c','#5f8f4c'],['#3a2a14','#6b3a1a','#a8501f','#d9822a']];   // (the odd one has turned orange)
  const edge=17;
  for(let k=0;k<GW*2+GH*2;k+=1.6){ let x,y; if(k<GW){x=k;y=r()*edge} else if(k<GW*2){x=k-GW;y=GH-r()*edge} else if(k<GW*2+GH){x=r()*edge;y=k-GW*2} else {x=GW-r()*edge;y=k-GW*2-GH}
    crown(x,y,3+r()*2.5,C[r()<.05?2:(r()<.5?0:1)]) }
}));
