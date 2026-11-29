// People, animals and things drawn the old way (rectangle by rectangle, at 1x) get the same 2x smoothing as the sprites:
// each one is drawn first onto a small 1x scratch canvas (keeping track of where it drew), that patch is smoothed up
// (hd.js upscale2x) and put on the screen. The smoothed patches are cached by their pixels, so a walk cycle is only
// smoothed once. Anything that draws 2x art itself, or draws with paths or text, is simply drawn straight to the screen.
const hdEnt={cam:[0,0], cache:new Map(), frame:new Map(), on:true};
const entCv=liveCanvas(document.createElement('canvas')); entCv.width=VW+64; entCv.height=VH+64;   // (a margin all round, for things half off the screen)
const entG=entCv.getContext('2d',{willReadFrequently:true}); entG.imageSmoothingEnabled=false;
{ const box={x0:0,y0:0,x1:0,y1:0,bad:false}; entG._box=box;
  const grow=(x,y,w,h)=>{ const m=entG.getTransform(); if(m.b||m.c){box.bad=true;return}
    if(!(isFinite(x)&&isFinite(y)&&isFinite(w)&&isFinite(h))||x%1||y%1||w%1||h%1){box.bad=true;return}   // (half-pixel art is already 2x: it goes straight to the screen)
    const X0=m.a*x+m.e, Y0=m.d*y+m.f, X1=m.a*(x+w)+m.e, Y1=m.d*(y+h)+m.f;
    box.x0=Math.min(box.x0,X0,X1); box.y0=Math.min(box.y0,Y0,Y1); box.x1=Math.max(box.x1,X0,X1); box.y1=Math.max(box.y1,Y0,Y1) };
  const fr=entG.fillRect; entG.fillRect=function(x,y,w,h){ grow(x,y,w,h); fr.call(this,x,y,w,h) };
  const di=entG.drawImage; entG.drawImage=function(img,...a){ if(img._s||img._up||img._paint){box.bad=true;return}
    if(a.length===2)grow(a[0],a[1],img.width,img.height); else if(a.length===4)grow(a[0],a[1],a[2],a[3]); else if(a.length===8)grow(a[4],a[5],a[6],a[7]); else box.bad=true;
    di.call(this,img,...a) };
  for(const k of ['fill','stroke','fillText','strokeText','putImageData','strokeRect'])entG[k]=function(){ box.bad=true };
}
// draw one ent (from game.js's list) onto the current ctx, which is a 2x context with the camera already applied
function hdDrawEnt(e){
  if(!hdEnt.on||e.hdDirect){ e.draw(); return }
  let r=hdEnt.frame.get(e);
  if(r===undefined){ r=hdRender(e); hdEnt.frame.set(e,r) }
  if(!r){ e.draw(); return }
  if(r.img)ctx.drawImage(r.img,r.x,r.y);
}
function hdRender(e){
  const box=entG._box, [cx,cy]=hdEnt.cam, M=32;
  box.x0=1e9; box.y0=1e9; box.x1=-1e9; box.y1=-1e9; box.bad=false;
  entG.setTransform(1,0,0,1,0,0); entG.globalAlpha=1; entG.globalCompositeOperation='source-over'; entG.clearRect(0,0,entCv.width,entCv.height);
  entG.setTransform(1,0,0,1,M-cx,M-cy);
  const main=ctx; ctx=entG; try{ e.draw() }catch(err){ box.bad=true } finally{ ctx=main; entG.setTransform(1,0,0,1,0,0); entG.globalAlpha=1; entG.globalCompositeOperation='source-over' }
  if(box.bad||!isFinite(box.x0+box.x1+box.y0+box.y1))return null;
  if(box.x1<=box.x0)return {img:null};
  const x0=Math.max(0,Math.floor(box.x0)), y0=Math.max(0,Math.floor(box.y0)), x1=Math.min(entCv.width,Math.ceil(box.x1)), y1=Math.min(entCv.height,Math.ceil(box.y1));
  const w=x1-x0, h=y1-y0; if(w<=0||h<=0)return {img:null};
  const px=entG.getImageData(x0,y0,w,h), u=new Uint32Array(px.data.buffer);
  let hsh=2166136261^w^(h<<16); for(let i=0;i<u.length;i++){ hsh=Math.imul(hsh^u[i],16777619) }
  const key=hsh+':'+w+'x'+h; let img=hdEnt.cache.get(key);
  if(!img){ const t=document.createElement('canvas'); t.width=w; t.height=h; t.getContext('2d').putImageData(px,0,0); img=upscale2x(t);
    hdEnt.cache.set(key,img); if(hdEnt.cache.size>1500)hdEnt.cache.delete(hdEnt.cache.keys().next().value) }
  return {img, x:x0-M+cx, y:y0-M+cy};
}
