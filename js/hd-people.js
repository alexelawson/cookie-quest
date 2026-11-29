// People drawn at 2x by hand (the rest are smoothed up from their grids: hd.js hdChar).
// Joe's head, hand-drawn at 2x (24 x 16 screen pixels = his old 12 x 8 head). Same letters as JOE_PAL, plus a few more for the detail.
const JOE_HD_PAL={"H": "#a8794c", "L": "#c99a66", "l": "#dcb488", "h": "#83593a", "D": "#6a4528", "S": "#f2c9a3", "s": "#deac88", "n": "#cf9878", "W": "#ffffff", "E": "#3d7fc9", "e": "#285e9e", "P": "#1c2233", "b": "#7a5232", "M": "#9c4a3a", "T": "#ffffff", "t": "#e8e0d8", "k": "#f0a890"};
const JOE_HD_HEAD={
  down:[
    "......hHL...HHL.........",
    ".....hHLLH.hHLLH..h.....",
    "....hHHLlLHHHLlLHHH.....",
    "...hHHLLLHHHHLLHHHHHh...",
    "..hHHHHHHLLHHHHHHHLLHh..",
    "..hHHLLHHHHHLLLHHHHHHHh.",
    "..hHHHLLLHHHHHHLLLHHHHh.",
    "..hHHHHHHHHLLHHHHHHHHHh.",
    "..hHHHsSSSSSSShHHLLHHHh.",
    "..hHsSbbbSSSSSSbbbhHHHh.",
    "..hHSSWEPSSSSSSPEWSSHHh.",
    "..hHSSWEeSSnSSSeEWSSSHh.",
    "..hsSkkSSSSnnSSSSkkSSsh.",
    "...sSSSSMTTTTTTMSSSSSs..",
    "....sSSSSMttttMSSSSSs...",
    "......sssSSSSSSsss......"],
  right:[
    "......hHL...HHL.........",
    ".....hHLLH.hHLLHH.......",
    "....hHHLlLHHHLlLHHH.....",
    "...hHHLLLHHHHLLHHHHHh...",
    "..hHHHHHHLLHHHHHHLLHHh..",
    "..hHHLLHHHHHLLLHHHHHHHh.",
    "..hHHHLLLHHHHHHLLLHHHHh.",
    "..hHHHHHHHHLLHHHHHHHHHh.",
    "..hHHHHHHHHHHHsSSSShHHh.",
    "..hHHHHHHHhsSSSSbbbSSh..",
    "..hHHHHHhsnSSSSSWEPSSs..",
    "..hHHHHhsSnSSSSSWEeSSSS.",
    "..hHHHHhSSsSSSSSSSSSSnS.",
    "...hHHHsSSSSSSSSSSkkSs..",
    "....hhhsSSSSSSSSSMMtS...",
    "......ssSSSSSSSSSSss...."],
  up:[
    "......hHL...HHL.........",
    ".....hHLLH.hHLLH..h.....",
    "....hHHLlLHHHLlLHHH.....",
    "...hHHLLLHHHHLLHHHHHh...",
    "..hHHHHHHLLHHHHHHHLLHh..",
    "..hHHLLHHHHHLLLHHHHHHHh.",
    "..hHHHLLLHHHHHHLLLHHHHh.",
    "..hHHHHHHHHLLHHHHHHHHHh.",
    "..hHHHHLLHHHHHHLLHHHHHh.",
    "..hHHHHHHHLLLHHHHHHHHHh.",
    "..hHHLLHHHHHHHHHLLHHHHh.",
    "..sHHHHHHLLHHHHHHHHHHHs.",
    "..shhHHHHHHHHHHHHHHHhhs.",
    "...shhhHHHHHHHHHHhhhs...",
    "....sshhhhhhhhhhhhss....",
    "......ssSSSSSSSSss......"]};
// a hand-drawn 2x grid (one letter per screen pixel) as a canvas the game draws at half size
const hdGridCache=new Map();
function hdGrid(rows,pal,flip){ const key=(flip?'f':'')+rows.join('|'); let c=hdGridCache.get(key); if(c)return c;
  const w=Math.max(...rows.map(r=>r.length)), h=rows.length, t=document.createElement('canvas'); t.width=w; t.height=h; blitRows(t.getContext('2d'),0,0,rows,pal,flip);
  const g=t.getContext('2d'), img=g.getImageData(0,0,w,h); hdRim(new Uint32Array(img.data.buffer),w,h); g.putImageData(img,0,0);
  t._s=2; hdGridCache.set(key,t); return t }
// Joe's head at 2x: blinking closes the eyes to a soft lid line
function joeHdHead(dir,blink){ let rows=dir==='left'?JOE_HD_HEAD.right:(JOE_HD_HEAD[dir]||JOE_HD_HEAD.down);
  if(blink&&dir!=='up')rows=rows.map((r,i)=>i===10?r.replace(/[WEeP]/g,'n'):i===11?r.replace(/[WEeP]/g,'S'):r);
  return hdGrid(rows,JOE_HD_PAL,dir==='left') }

// Alex's head at 2x: her usual smile, a big happy one, and the cross face (24 x 16 screen pixels = rows 0-7 of ALEX_SPR)
const ALEX_HD_PAL={"H": "#3b2416", "h": "#2a170f", "L": "#4e3020", "l": "#6a4430", "S": "#f2c9a5", "s": "#e3b08c", "n": "#d9a080", "W": "#ffffff", "E": "#5a3a22", "P": "#1c120c", "K": "#24140c", "k": "#f2a7a0", "M": "#c06a60", "m": "#a84f48"};
const ALEX_HD_HEAD={
  ok:[
    "....hhHHHHHHHHHHHHhh....",
    "...hHHHLLLLhhLLLLHHHh...",
    "..hHHLLllLLhhLLllLLHHh..",
    "..hHHLLLLHHhhHHLLLLHHh..",
    "..hHHHLSSSSSSSSSSLHHHh..",
    "..hHHSSSSSSSSSSSSSSHHh..",
    "..hHSSKKKKSSSSKKKKSSHh..",
    "..hHSSEEEWSSSSEEEWSSHh..",
    "..hHSSEPPESSSSEPPESSHh..",
    "..hHSSsEEsSSSSsEEsSSHh..",
    "..hHSkkSSSSnnSSSSkkSHh..",
    "..hHSSSSSSSSSSSSSSSSHh..",
    "..hHHSSSSSmSSmSSSSSHHh..",
    "..hHHHSSSSSMMSSSSSHHHh..",
    "..hHHHHsSSSSSSSSsHHHHh..",
    "..hHHHHHHsSSSSsHHHHHHh.."],
  happy:[
    "....hhHHHHHHHHHHHHhh....",
    "...hHHHLLLLhhLLLLHHHh...",
    "..hHHLLllLLhhLLllLLHHh..",
    "..hHHLLLLHHhhHHLLLLHHh..",
    "..hHHHLSSSSSSSSSSLHHHh..",
    "..hHHSSSSSSSSSSSSSSHHh..",
    "..hHSSKKKKSSSSKKKKSSHh..",
    "..hHSSEEEWSSSSEEEWSSHh..",
    "..hHSSEPPESSSSEPPESSHh..",
    "..hHSSsEEsSSSSsEEsSSHh..",
    "..hHSkkkSSSnnSSSkkkSHh..",
    "..hHSSSSSSSSSSSSSSSSHh..",
    "..hHHSSSSmSSSSmSSSSHHh..",
    "..hHHHSSSSmMMmSSSSHHHh..",
    "..hHHHHsSSSSSSSSsHHHHh..",
    "..hHHHHHHsSSSSsHHHHHHh.."],
  frown:[
    "....hhHHHHHHHHHHHHhh....",
    "...hHHHLLLLhhLLLLHHHh...",
    "..hHHLLllLLhhLLllLLHHh..",
    "..hHHLLLLHHhhHHLLLLHHh..",
    "..hHHHLSSSSSSSSSSLHHHh..",
    "..hHHSKKSSSSSSSSKKSHHh..",
    "..hHSSSKKKSSSSKKKSSSHh..",
    "..hHSSEEEWSSSSEEEWSSHh..",
    "..hHSSEPPESSSSEPPESSHh..",
    "..hHSSsEEsSSSSsEEsSSHh..",
    "..hHSkkSSSSnnSSSSkkSHh..",
    "..hHSSSSSSSSSSSSSSSSHh..",
    "..hHHSSSSSSmmSSSSSSHHh..",
    "..hHHHSSSSmSSmSSSSHHHh..",
    "..hHHHHsSSSSSSSSsHHHHh..",
    "..hHHHHHHsSSSSsHHHHHHh.."]};
function alexHdHead(mood,blink){ let rows=ALEX_HD_HEAD[mood]||ALEX_HD_HEAD.ok;
  if(blink)rows=rows.map((r,i)=>i>=7&&i<=9?r.replace(/[EPW]/g,i===8?'K':'S').replace(/s(?=[EPK])/g,'S'):r);
  return hdGrid(rows,ALEX_HD_PAL,false) }
