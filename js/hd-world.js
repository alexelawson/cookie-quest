// 2x detail for the main map: painted once onto the smoothed-up ground (hdBg), plus the map's lamps and windows (glows).
// Coordinates are game pixels; .5 steps are the new half-pixels.
hdBg(bg,g=>{ const {F,P}=hdTools(g); let s=11; const r=()=>((s=(s*16807)%2147483647)/2147483647);
  const inMeadow=(x,y)=>!(x>=220&&y<150)&&!(y>=166&&(x<166||x>=218))&&!(y>=148&&y<166)&&!(x>=88&&x<152&&y>=56&&y<122)&&!(x>=104&&x<166&&y<52)&&!(x>=160&&x<222&&y>=70&&y<146)&&!(x>=10&&x<82&&y<80);
  // grass: fine blades and clover, darker at the roots
  for(let i=0;i<2600;i++){ const x=r()*384, y=r()*288; if(!inMeadow(x,y))continue; const k=r();
    if(k<.7){ F(k<.35?'#5f9e42':'#83c35e',Math.round(x*2)/2,Math.round(y*2)/2,.5,1) } else if(k<.85){ F('#4f8f3a',Math.round(x*2)/2,Math.round(y*2)/2+.5,.5,.5); F('#8fd06a',Math.round(x*2)/2,Math.round(y*2)/2,.5,.5) } else if(k<.88){ F('#ffffff',Math.round(x*2)/2,Math.round(y*2)/2,.5,.5) } }
  // the dirt roads: two wheel ruts, small stones with a lit top and a shadow, tufts in the crown of the road
  const ruts=(x,y,w,h)=>{ if(w>h){ for(const yy of [y+3.5,y+h-4.5]){ for(let xx=x;xx<x+w;xx+=.5)if(r()<.7)F('#b08852',xx,yy,.5,.5) }
      for(let i=0;i<w*h/22;i++){ const xx=Math.round((x+r()*w)*2)/2, yy=Math.round((y+1+r()*(h-2))*2)/2; F('#8f8a80',xx,yy+.5,1,.5); F('#d8d2c4',xx,yy,.5,.5) }
      for(let xx=x;xx<x+w;xx+=3+r()*6)if(r()<.5)F('#8cbf5e',xx,y+h/2-.5,.5,1) }
    else { for(const xx of [x+3.5,x+w-4.5]){ for(let yy=y;yy<y+h;yy+=.5)if(r()<.7)F('#b08852',xx,yy,.5,.5) }
      for(let i=0;i<w*h/22;i++){ const xx=Math.round((x+1+r()*(w-2))*2)/2, yy=Math.round((y+r()*h)*2)/2; F('#8f8a80',xx,yy+.5,1,.5); F('#d8d2c4',xx,yy,.5,.5) } } };
  ruts(0,150,384,14); ruts(186,164,12,72); ruts(186,272,12,16);
  // the hen yard: loose straw and scratched dirt
  for(let i=0;i<420;i++){ const x=94+r()*52, y=64+r()*52; const c=r()<.5?'#f0d27a':'#c99a50'; if(r()<.6)F(c,Math.round(x*2)/2,Math.round(y*2)/2,1+(r()<.5?.5:0),.5); else F('#8f6a40',Math.round(x*2)/2,Math.round(y*2)/2,.5,.5) }
  // Brian's pond: a wet dark rim, a bright reflection of the sky, ripples
  for(let y=14;y<48;y+=.5){ const t=(y-31)/17, hw=Math.sqrt(Math.max(0,1-t*t))*27+Math.sin(y/3)*1.5; F('#2f6aa0',134-hw,y,.5,.5); F('#2f6aa0',134+hw-.5,y,.5,.5) }
  for(let y=16;y<30;y+=.5){ const hw=Math.sqrt(Math.max(0,1-((y-31)/15)**2))*20; F('rgba(200,230,250,.18)',128-hw*.6,y,hw*.9,.5) }
  for(const [x,y,w] of [[120,26,7],[138,20,5],[130,41,6],[145,33,4]]){ F('rgba(230,245,255,.55)',x,y,w,.5); F('rgba(230,245,255,.3)',x+1,y+.5,w-2,.5) }
  // the farmhouse: standing seams on the roof, battens, thin black mullions and reflections in the windows, door panels, porch boards
  for(let x=165;x<220;x+=2){ const h=x>166&&x<217?9:20; F('#454a56',x,86,.5,h); F('#24272e',x+.5,86,.5,h) } F('#5a606c',164,86,56,.5);
  for(let x=168.5;x<216;x+=1.5)F(x%3?'#ece8dc':'#dcd7ca',x,104,.5,24); F('#c9c3b5',168,127.5,48,.5);
  for(const x of [172,204]){ F('#fff4cc',x+.5,109.5,2,.5); F('#fff4cc',x+.5,110,.5,2); F('#ffe3a0',x+4.5,114,3,4); F('#f7c96a',x+4.5,117,3,1.5); F('#1d1f26',x+3.5,109,.5,10); F('#1d1f26',x,113.5,8,.5); F('rgba(255,255,255,.35)',x+1,111,.5,.5); F('rgba(255,255,255,.35)',x+1.5,110.5,.5,.5) }
  F('#96643a',188,114,3,5); F('#96643a',193,114,3,5); F('#96643a',188,121,3,6); F('#96643a',193,121,3,6); F('#c99a60',188,114,3,.5); F('#c99a60',193,114,3,.5); F('#c99a60',188,121,3,.5); F('#c99a60',193,121,3,.5);
  F('#e3c060',195,120.5,.5,.5);
  for(let x=164;x<220;x+=1.5)F(x%3?'#b08c62':'#9a7650',x,137.5,.5,4);
  // the parking lot: tyre tracks through the packed snow, crisp painted lines
  for(const x of [242,266,278]){ for(let y=105;y<142;y+=.5){ if(r()<.8){F('#4a505a',x-1.5,y,.5,.5); F('#4a505a',x+1.5,y,.5,.5)} } }
  for(let i=0;i<90;i++)F('rgba(255,255,255,.5)',Math.round((231+r()*78)*2)/2,Math.round((87+r()*54)*2)/2,.5,.5);
  // the Birkie snowfield: soft blue shadows in the drifts, fine corduroy on the groomed trail
  for(let i=0;i<70;i++){ const x=222+r()*160, y=r()*140, w=4+r()*10; if(x>=294&&x<=336&&y<78)continue; if(x>=226&&x<314&&y>=80&&y<146)continue; F('rgba(120,150,200,.22)',x,y,w,.5); F('rgba(255,255,255,.7)',x+.5,y-.5,w-1,.5) }
  for(let y=0;y<76;y+=1)F('rgba(190,205,222,.45)',301,y+.5,30,.5);
  // the inlet: long glints on the swell
  for(let i=0;i<260;i++){ const x=r()*164, y=177+r()*88; if(x>60&&x<96)continue; F(r()<.5?'rgba(255,190,210,.35)':'rgba(180,200,255,.30)',Math.round(x*2)/2,Math.round(y*2)/2,1+r()*2,.5) }
  // Brockton Point's lighthouse across the inlet, small: square white tower on its arch, one red band, a red lantern
  F('#2b4a86',146,254,8,14); F('#d8d2c6',147,264,6,3); F('#3b3a40',148.5,265,3,2); F('#f4f1ea',147.5,257.5,5,6.5); F('#ffffff',147.5,257.5,1.5,6.5); F('#d6d0c4',152,257.5,.5,6.5);
  F('#c8322b',147.5,260,5,1.5); F('#c8322b',147,256.5,6,1); F('#2b2b33',148,255,4,1.5); F('#ffe9a8',148.5,255,3,1); F('#c8322b',148,254,4,1); F('#c8322b',149.5,253.5,1,.5);
  // the prairie: wheat heads, sunflower petals, the corrugated grain elevator
  for(let y=206;y<286;y+=1.5)for(let x=224;x<290;x+=1){ if(r()<.55)F(r()<.5?'#f0d488':'#b8902e',x+(r()<.5?.5:0),y,.5,.5) }
  for(let yy=216;yy<286;yy+=7)for(let xx=322+((yy-216)/7%2)*3;xx<379;xx+=6){ F('#ffe066',xx-1.5,yy,.5,.5); F('#ffe066',xx+3,yy+.5,.5,.5); F('#ffe066',xx+.5,yy-1.5,.5,.5); F('#ffe066',xx+1,yy+3,.5,.5); F('#8a4a1a',xx+.5,yy+.5,.5,.5) }
  for(let x=356.5;x<378;x+=1)F(x%2?'#cfc8ba':'#e3ddd2',x,178,.5,30);
});
// lamps, windows and lights on the main map
SCENES.world.glows=list=>{
  const flick=k=>.3+.05*Math.sin(time/90+k);
  for(const x of [176,208])list.push({x,y:114,r:14,a:.22,c:'255,200,120'});   // farmhouse windows
  for(const x of [184,200])list.push({x,y:114,r:6,a:flick(x),c:'255,215,140'});   // porch lanterns
  list.push({x:192,y:88,r:6,a:.2,c:'255,210,140'});                             // attic window
  for(let x=166,i=0;x<219;x+=4,i++)list.push({x:x+.5,y:129.5,r:3,a:.35,c:['255,90,90','255,220,110','110,230,140','110,180,255'][i%4]});   // porch Christmas lights
  list.push({x:34,y:47,r:8,a:flick(3),c:'255,220,150'});                         // the barn light
  for(const x of [345,364])list.push({x,y:114,r:9,a:.28,c:'255,200,120'});      // the warming cabin's windows
  list.push({x:149,y:258,r:10,a:.35+.15*Math.sin(time/500),c:'255,240,190'});    // the lighthouse lantern
  for(const [x,y] of trees)list.push({x,y:y-10,r:12,a:.14+.04*Math.sin(time/300+x),c:'255,220,150'});   // Christmas trees
  for(let y=170;y<266;y+=10){ list.push({x:69,y,r:4,a:.25,c:'255,240,190'}); list.push({x:87,y,r:4,a:.25,c:'255,240,190'}) }   // the bridge's lamps
  if(!drive.on)list.push({x:ROAD.PARK.x,y:ROAD.PARK.y+18,r:12,a:.25,c:'255,240,170'});   // the CR-V's headlights
  list.push({x:SIGN.x+21,y:SIGN.y+34,r:26,a:.16,c:'120,255,230'});               // the FARGO sign's glow
};
