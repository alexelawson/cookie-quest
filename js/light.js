// Light and shadow, drawn at 2x over each scene.
// 1. Cast shadows: every person, animal, tree and sign throws a soft, flattened shadow up and to the right, as if the sun
//    were low in front of them on the left. (Night and indoor scenes turn this down or off.)
// 2. A grade for the whole scene: the colour of the light (warm prairie gold, grey Vancouver drizzle...) laid over with
//    'soft-light', plus a gentle vignette.
// 3. Glows: lamps, windows, Christmas lights, added with 'lighter' so they really shine. Each scene lists its own.
// Each scene's settings live in LIGHT below; a scene can also add glows on the fly with scene.glows(list).
const LIGHT={
  world:    {shadow:.24, slant:.7, flat:.34, tint:'rgba(255,214,160,.20)', cool:'rgba(60,80,140,.14)', vignette:.22},
  birkie:   {shadow:.18, slant:.5, flat:.30, tint:'rgba(255,246,230,.10)', cool:'rgba(90,130,200,.18)', vignette:.16},
  vancouver:{shadow:.12, slant:.4, flat:.30, tint:'rgba(200,215,235,.16)', cool:'rgba(40,60,90,.18)', vignette:.26},
  city:     {shadow:0,   vignette:.30},
  fargo:    {shadow:.26, slant:.8, flat:.34, tint:'rgba(255,200,120,.24)', cool:'rgba(90,70,140,.10)', vignette:.22},
  scooter:  {shadow:.26, slant:.8, flat:.34, tint:'rgba(255,200,120,.24)', cool:'rgba(90,70,140,.10)', vignette:.18},
  lilqshop: {shadow:.10, slant:.2, flat:.25, tint:'rgba(235,250,235,.10)', cool:'rgba(40,50,70,.12)', vignette:.30},
  golf:     {shadow:.22, slant:.6, flat:.32, tint:'rgba(255,220,150,.16)', cool:'rgba(20,60,50,.20)', vignette:.30, dapple:true},
  kitchen:  {shadow:.12, slant:-.3, flat:.25, tint:'rgba(255,200,140,.20)', cool:'rgba(70,40,40,.10)', vignette:.30},
};
let LIGHT_LITE=false;   // set when frames are slow to draw: no cast shadows
const lightSceneName=()=>{ for(const k in SCENES)if(SCENES[k]===scene)return k; return '' };
const shCv=liveCanvas(document.createElement('canvas')); shCv.width=VW*HD; shCv.height=VH*HD; shCv._hd=true; const shG=shCv.getContext('2d'); shG.imageSmoothingEnabled=false;

// cast shadows for a list of ents (drawn before the ents themselves)
function drawCastShadows(ents,cx,cy){
  const L=LIGHT[lightSceneName()]; if(!L||!L.shadow||LIGHT_LITE)return;
  const main=ctx; shG.setTransform(1,0,0,1,0,0); shG.globalCompositeOperation='source-over'; shG.clearRect(0,0,shCv.width,shCv.height);
  ctx=shG;
  try{ for(const e of ents){ if(e.flat||e.noShadow||e.y>scene.h+40)continue; const F=e.y, k=L.slant, m=L.flat;
      shG.setTransform(HD,0,-k*HD,m*HD,HD*(k*F-cx),HD*(F*(1-m)-cy)); hdDrawEnt(e) } }
  finally{ ctx=main }
  shG.setTransform(1,0,0,1,0,0); shG.globalCompositeOperation='source-in'; shG.fillStyle='#0b0c1c'; shG.fillRect(0,0,shCv.width,shCv.height);
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=L.shadow; ctx.drawImage(shCv,0,0); ctx.restore();
}
// the grade, the glows and the vignette (after everything in the scene, before the screen-space UI)
function drawLighting(cx,cy){
  const n=lightSceneName(), L=LIGHT[n]; if(!L)return;
  const W=VW*HD, H=VH*HD; ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  if(L.dapple){ ctx.globalCompositeOperation='soft-light';   // sun through the leaves, drifting slowly
    for(let i=0;i<14;i++){ const px=((i*97+Math.sin(time/4000+i)*12)%VW+VW)%VW*HD, py=((i*53+Math.cos(time/5000+i*2)*10)%VH+VH)%VH*HD, r=(18+i%5*6)*HD;
      const g=ctx.createRadialGradient(px,py,0,px,py,r); g.addColorStop(0,'rgba(255,240,190,.55)'); g.addColorStop(1,'rgba(255,240,190,0)'); ctx.fillStyle=g; ctx.fillRect(px-r,py-r,r*2,r*2) } }
  if(L.tint){ const g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,L.tint); g.addColorStop(1,L.cool||'rgba(0,0,0,0)');
    ctx.globalCompositeOperation='soft-light'; ctx.fillStyle=g; ctx.fillRect(0,0,W,H) }
  // glows
  const list=[]; scene.glows&&scene.glows(list);
  if(list.length){ ctx.globalCompositeOperation='lighter';
    for(const o of list){ const x=(o.x-cx)*HD, y=(o.y-cy)*HD, r=(o.r||10)*HD; if(x<-r||y<-r||x>W+r||y>H+r)continue;
      const a=o.a==null?.35:o.a, g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(${o.c||'255,210,140'},${a})`); g.addColorStop(.45,`rgba(${o.c||'255,210,140'},${a*.35})`); g.addColorStop(1,`rgba(${o.c||'255,210,140'},0)`);
      ctx.fillStyle=g; ctx.fillRect(x-r,y-r,r*2,r*2) } }
  if(L.vignette){ ctx.globalCompositeOperation='source-over'; const g=ctx.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,H*.95); g.addColorStop(0,'rgba(10,8,20,0)'); g.addColorStop(1,`rgba(10,8,20,${L.vignette})`); ctx.fillStyle=g; ctx.fillRect(0,0,W,H) }
  ctx.restore();
}
