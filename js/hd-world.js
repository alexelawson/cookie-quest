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
  for(let y=226;y<286;y+=1.5)for(let x=224;x<290;x+=1){ if(r()<.55)F(r()<.5?'#f0d488':'#b8902e',x+(r()<.5?.5:0),y,.5,.5) }
  for(let yy=216;yy<286;yy+=7)for(let xx=322+((yy-216)/7%2)*3;xx<379;xx+=6){ F('#ffe066',xx-1.5,yy,.5,.5); F('#ffe066',xx+3,yy+.5,.5,.5); F('#ffe066',xx+.5,yy-1.5,.5,.5); F('#ffe066',xx+1,yy+3,.5,.5); F('#8a4a1a',xx+.5,yy+.5,.5,.5) }
  for(let x=356.5;x<378;x+=1)F(x%2?'#cfc8ba':'#e3ddd2',x,178,.5,30);
});
// lamps, windows and lights on the main map
SCENES.world.glows=list=>{
  const flick=k=>.3+.05*Math.sin(time/90+k);
  for(const x of [172,180,208,214])list.push({x,y:121,r:12,a:.22,c:'255,200,120'});   // the sunroom windows
  list.push({x:192,y:124,r:8,a:flick(1),c:'255,215,140'});   // light from the front door
  for(const x of [187,205])list.push({x,y:95,r:6,a:.2,c:'255,210,140'});   // upstairs windows
  for(let x=164,i=0;x<221;x+=4,i++)list.push({x:x+.5,y:113.5,r:3,a:.35,c:['255,90,90','255,220,110','110,230,140','110,180,255'][i%4]});   // porch Christmas lights
  list.push({x:34,y:47,r:8,a:flick(3),c:'255,220,150'});                         // the barn light
  for(const x of [345,364])list.push({x,y:114,r:9,a:.28,c:'255,200,120'});      // the warming cabin's windows
  list.push({x:149,y:258,r:10,a:.35+.15*Math.sin(time/500),c:'255,240,190'});    // the lighthouse lantern
  for(const [x,y] of trees)list.push({x,y:y-10,r:12,a:.14+.04*Math.sin(time/300+x),c:'255,220,150'});   // Christmas trees
  for(let y=170;y<266;y+=10){ list.push({x:69,y,r:4,a:.25,c:'255,240,190'}); list.push({x:87,y,r:4,a:.25,c:'255,240,190'}) }   // the bridge's lamps
  if(!drive.on)list.push({x:ROAD.PARK.x,y:ROAD.PARK.y+18,r:12,a:.25,c:'255,240,170'});   // the CR-V's headlights
  list.push({x:SIGN.x+21,y:SIGN.y+34,r:26,a:.16,c:'120,255,230'});               // the FARGO sign's glow
};

// ---------- your kitchen, from outside: a white Vermont farmhouse like the real ones up the valley ----------
// A two-storey gable-front house in white clapboard under a dark standing-seam roof, a brick chimney, a one-storey wraparound
// sunroom/porch with its own hipped metal roof, a red board-and-batten barn with a cupola attached on the left,
// fall-coloured shrubs along the foundation and a gravel drive up to the steps.
hdBg(bg,g=>{ const {F}=hdTools(g); let s=29; const r=()=>((s=(s*16807)%2147483647)/2147483647);
  // clear the old house away: meadow (Jack C's cabin site is just behind, so the house keeps below y 70)
  { const X0=163*2, Y0=72*2, W=58*2, H=72*2, im=g.getImageData(X0,Y0,W,H), d=new Uint32Array(im.data.buffer);
    const hash=(x,y)=>{ let n=(x*374761393+y*668265263)|0; n=(n^(n>>>13))*1274126177|0; return ((n^(n>>>16))>>>0)/4294967296 };
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){ const X=X0+x, Y=Y0+y, f=1+(hash(X,Y>>1)-.5)*.16+(hash(X,Y)-.5)*.06; d[y*W+x]=(255<<24)|(Math.min(255,0x4d*f)<<16)|(Math.min(255,0xae*f)<<8)|Math.min(255,0x6f*f) }   // (the same fine grass as hd.js)
    g.putImageData(im,X0,Y0) }
  const tri=(x0,y0,x1,y1,x2,y2,c)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.lineTo(x2,y2); g.closePath(); g.fill() };
  const poly=(pts,c)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(...pts[0]); for(const p of pts.slice(1))g.lineTo(...p); g.closePath(); g.fill() };
  const clap=(x,y,w,h)=>{ F('#f7f5ee',x,y,w,h); for(let yy=y+1.5;yy<y+h;yy+=1.5)F('#dedad0',x,yy,w,.5); F('#ffffff',x,y,.5,h) };
  const win=(x,y,w,h,lit)=>{ F('#ffffff',x-.5,y-.5,w+1,h+1); F(lit?'#ffe3a0':'#3a4658',x,y,w,h); if(!lit){F('#5f7086',x,y,w*.45,h*.4)} F('#ffffff',x+w/2-.25,y,.5,h); F('#ffffff',x,y+h/2-.25,w,.5); F('rgba(0,0,0,.25)',x-.5,y+h+.5,w+1,.5) };
  const roofSeams=(x0,x1,y0,y1)=>{ for(let x=x0;x<x1;x+=1.5)F('rgba(255,255,255,.07)',x,y0,.5,y1-y0) };
  // --- the attached barn on the left (big house, little house, back house, barn): red board-and-batten, a cupola ---
  F('rgba(0,0,0,.18)',163,104,20,2);
  poly([[162,90],[166,78],[182,78],[182,90]],'#3b3f47'); poly([[164,89],[167.5,79.5],[182,79.5],[182,89]],'#474c56'); roofSeams(166,182,80,89);
  F('#a8322a',164,90,18,14); for(let x=164.5;x<182;x+=1.5)F('#8f2820',x,90,.5,14); F('#c0453a',164,90,.5,14);
  for(let k=0;k<3;k++)win(166+k*5.5,92.5,3,4,false);
  F('#a8322a',171,73,5,5); F('#f7f5ee',171.5,74,4,2.5); F('#3a4658',172,74.5,1,1.5); F('#3a4658',174,74.5,1,1.5); poly([[170.5,73],[173.5,70.5],[176.5,73]],'#3b3f47'); F('#c9a24a',173.25,68.5,.5,2);   // cupola and weathervane
  // --- the main house: the roof going back, the chimney, then the white gable end ---
  poly([[178,88],[186,72],[206,72],[214,88]],'#3b3f47'); poly([[180,87],[187,73.5],[205,73.5],[212,87]],'#474c56'); roofSeams(182,211,74,87);
  F('#a85a3e',185,66,4.5,8); for(let y=67;y<74;y+=1.5){F('#8a4430',185,y,4.5,.5); F('#8a4430',185+((y-67)/1.5%2?1.5:3),y-1,.5,1.5)} F('#5a3a2a',184.5,65.5,5.5,1); F('#2b2b2b',186,65.5,2.5,.5);   // brick chimney
  tri(180,88,196,74,212,88,'#2b2e36'); tri(181.5,88,196,75.5,210.5,88,'#f7f5ee');
  for(let yy=77;yy<88;yy+=1.5){ const hw=(yy-75.5)*(14.5/12.5); F('#dedad0',196-hw,yy,hw*2,.5) }
  F('#f7f5ee',181.5,88,29,16); for(let yy=89.5;yy<104;yy+=1.5)F('#dedad0',181.5,yy,29,.5); F('#ffffff',181.5,88,.5,16); F('#dedad0',210,88,.5,16);
  F('#f7f5ee',194,79.5,4,3.5); for(let k=0;k<3;k++)F('#c9c4b8',194.5,80+k*1.1,3,.5);                                // the attic louver
  win(185,92,4.5,6,true); win(202.5,92,4.5,6,true);                                                                   // six-over-six upstairs
  // --- the wraparound sunroom / porch with its hipped metal roof ---
  poly([[162,112],[166,102],[218,102],[222,112]],'#3b3f47'); poly([[164,111],[167,103.5],[217,103.5],[220,111]],'#474c56'); roofSeams(166,219,104,111);
  F('#2b2e36',162,112,60,1.5);                                                                                     // fascia
  clap(164,113.5,56,20.5);
  for(let k=0;k<4;k++)win(166+k*4.5,116,3.5,9,true);                                                               // the sunroom: tall windows all along
  for(let k=0;k<3;k++)win(204+k*4.5,116,3.5,9,true);
  F('#ffffff',184,113.5,.5,20.5); F('#ffffff',200,113.5,.5,20.5);
  F('#2b2e36',186.5,114.5,11,19.5); F('#8a5a34',187.5,115.5,9,18); F('#a8733f',187.5,115.5,4.25,18); F('#7a4a28',192,115.5,.5,18); F('#c9a24a',195.5,124.5,.5,1);   // the front door, double, natural wood
  for(let a=0;a<16;a++){ const t=a/16*Math.PI*2; F(a%3?'#2f6b36':'#3d8443',192+Math.cos(t)*2.5-.5,119+Math.sin(t)*2.5-.5,1,1) } F('#c8322b',191.5,121,1,1);   // a wreath
  F('#5a3a22',170,105,44,5.5); F('#f2e6c8',170.5,105.5,43,4.5); pixText(g,'THE KITCHEN',172,105.5,'#8a2a22');      // the sign on the porch roof
  for(let x=163,i=0;x<221;x+=2,i++)F(['#ff6b6b','#ffd95e','#6fe08a','#7fbfff'][i%4],x,113.5,.5,.5);              // Christmas lights along the eave
  // steps, foundation, shrubs in fall colour, the gravel drive
  F('#9a958a',164,134,56,1.5); F('#bdb7aa',186,134,12,2); F('#a8a296',186,136,12,2); F('#bdb7aa',186,136,12,.5);
  const bush=(x,y,R,cols)=>{ for(let yy=-R;yy<=R;yy+=.5)for(let xx=-R*1.3;xx<=R*1.3;xx+=.5){ const d=(xx/(R*1.3))**2+(yy/R)**2; if(d>1)continue; if(d>.75&&r()<.4)continue; const L=-xx/R*.3-yy/R*.45+(r()-.5)*.4; F(L>.3?cols[2]:L>-.1?cols[1]:cols[0],x+xx,y+yy,.5,.5) } };
  const FALL=[['#8a3a1a','#c8642a','#e8a04a'],['#7a2420','#b8433a','#e0604a'],['#8a6a1a','#c9a23a','#ecd060'],['#2f5a2c','#4f8a45','#7ab85a']];
  for(const [x,y,k] of [[166,136,0],[171,137,1],[176,136,3],[181,137,2],[203,137,2],[208,136,0],[213,137,1],[218,136,3],[161,128,1],[223,128,0],[160,118,2]])bush(x,y,2.6,FALL[k]);
  for(let y=138;y<150;y+=.5)for(let x=184;x<200;x+=.5){ if(y<140&&(x<186||x>198))continue; F(r()<.5?'#a9a49a':r()<.5?'#8f8a80':'#c2bdb2',x,y,.5,.5) }   // gravel
  for(let i=0;i<14;i++)F(['#e8a04a','#ecd060','#c8642a'][i%3],184+r()*16,140+r()*10,.5,.5);                       // a few fallen leaves on it
});
