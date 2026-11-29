// A one-pixel dark outline around the people, animals and things in a scene (the "ents" in draw()).
// They're drawn onto their own see-through layer first; every empty pixel touching a solid one becomes outline;
// then the outline and the layer go onto the screen. Faint things (shadows under feet, glows) don't count as solid,
// so they don't get outlined.
const OUTLINE={COLOR:[20,16,30], ALPHA:235, SOLID:170, ON:true, W:2};   // ...and how thick, in screen pixels (2 = one game pixel)   // outline color + opacity; how opaque a pixel must be to get an outline
const olCv=document.createElement('canvas'); olCv.width=VW*HD; olCv.height=VH*HD; olCv._hd=true; olCv._live=true; const olG=olCv.getContext('2d',{willReadFrequently:true}); olG.imageSmoothingEnabled=false;
const olOut=document.createElement('canvas'); olOut.width=VW*HD; olOut.height=VH*HD; olOut._live=true; const olOutG=olOut.getContext('2d'); const olImg=olOutG.createImageData(VW*HD,VH*HD), olOut32=new Uint32Array(olImg.data.buffer), olM0=new Uint8Array(VW*HD*VH*HD), olM1=new Uint8Array(VW*HD*VH*HD), olM2=new Uint8Array(VW*HD*VH*HD);
function drawOutlined(drawAll,cx,cy){
  if(!OUTLINE.ON){ drawAll(); return }
  const main=ctx; olG.setTransform(1,0,0,1,0,0); olG.clearRect(0,0,VW*HD,VH*HD); olG.setTransform(HD,0,0,HD,-cx*HD,-cy*HD);
  ctx=olG; try{ drawAll() } finally { ctx=main }
  const SW=VW*HD, SH=VH*HD, N=SW*SH, src=olG.getImageData(0,0,SW,SH).data, [r,g,b]=OUTLINE.COLOR, S=OUTLINE.SOLID;
  // solid pixels, then grown outwards one step at a time (a plus-shaped step; two steps make a little diamond)
  const m0=olM0, m1=olM1; for(let i=0,j=3;i<N;i++,j+=4)m0[i]=src[j]>=S?1:0;
  let from=m0, to=m1;
  for(let k=0;k<OUTLINE.W;k++){ for(let y=0,i=0;y<SH;y++)for(let x=0;x<SW;x++,i++)to[i]=from[i]|(x>0?from[i-1]:0)|(x<SW-1?from[i+1]:0)|(y>0?from[i-SW]:0)|(y<SH-1?from[i+SW]:0);
    if(k===0){from=to; to=olM2} else { const t=from; from=to; to=t } }
  const out=olOut32, col=(OUTLINE.ALPHA<<24)|(b<<16)|(g<<8)|r;
  for(let i=0;i<N;i++)out[i]=from[i]&&!m0[i]?col:0;
  olOutG.putImageData(olImg,0,0);
  main.save(); main.setTransform(1,0,0,1,0,0); main.drawImage(olOut,0,0); main.drawImage(olCv,0,0); main.restore();
}
