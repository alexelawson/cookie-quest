// HD: the screen is drawn at twice the pixel density (448 x 336) while the game itself still thinks in its
// original 224 x 168 units, so all the positions, collisions and tests stay the same.
// Every drawing call on the screen goes through a 2x transform. Art made the old way (one canvas pixel = one game pixel)
// is smoothed up to 2x the first time it's drawn (an edge-aware pixel-art upscale: diagonals get rounder, flat areas stay crisp).
// New art is painted straight at 2x: hdSprite() gives a canvas you draw on in half-pixel steps.
const HD=2;
cv.width=VW*HD; cv.height=VH*HD; cv._hd=true; ctx.imageSmoothingEnabled=false;

// Scale2x / EPX on a canvas: each pixel becomes four, and a corner takes its neighbours' colour when two of them agree
// (and the other two don't), which rounds off stair-steps without blurring anything.
function upscale2x(src){
  const w=src.width, h=src.height, out=document.createElement('canvas'); out.width=w*2; out.height=h*2; out._s=2;
  if(!w||!h)return out;
  const sg=src.getContext('2d',{willReadFrequently:true}), s=new Uint32Array(sg.getImageData(0,0,w,h).data.buffer);
  const og=out.getContext('2d'), img=og.createImageData(w*2,h*2), d=new Uint32Array(img.data.buffer), W2=w*2;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const P=s[y*w+x], A=y>0?s[(y-1)*w+x]:P, C=x>0?s[y*w+x-1]:P, B=x<w-1?s[y*w+x+1]:P, D=y<h-1?s[(y+1)*w+x]:P;
    let p1=P,p2=P,p3=P,p4=P;
    if(A!==D&&C!==B){ if(C===A)p1=A; if(A===B)p2=B; if(D===C)p3=C; if(B===D)p4=D }
    const o=y*2*W2+x*2; d[o]=p1; d[o+1]=p2; d[o+W2]=p3; d[o+W2+1]=p4;
  }
  if(src._tex)hdTexture(d,s,w,h); else if(!src._flat)hdRim(d,w*2,h*2);
  og.putImageData(img,0,0);
  if(src._paint){ og.imageSmoothingEnabled=false; og.scale(2,2); for(const fn of src._paint){ og.save(); try{fn(og)}catch(e){console.warn('hd paint',e)} og.restore() } }   // hand-drawn 2x detail on top (hdBg)
  return out;
}
// Light on the edges of a sprite: the top-left rim catches the light, the bottom-right rim falls into shade (it gives things volume).
function hdRim(d,W,H){
  const a=i=>(d[i]>>>24)>128, sh=(i,f)=>{ const P=d[i]; d[i]=(P&0xff000000)|(Math.min(255,((P>>>16)&255)*f)<<16)|(Math.min(255,((P>>>8)&255)*f)<<8)|Math.min(255,(P&255)*f) };
  const lit=new Uint8Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){ const i=y*W+x; if(!a(i))continue;
    const up=y>0&&a(i-W), lf=x>0&&a(i-1), dn=y<H-1&&a(i+W), rt=x<W-1&&a(i+1);
    if(!up||!lf)lit[i]=1; else if(!dn||!rt)lit[i]=2 }
  for(let i=0;i<W*H;i++)if(lit[i]===1)sh(i,1.16); else if(lit[i]===2)sh(i,.80);
}
// Fine texture for big flat areas of ground (only inside an area, never on its edges, so shapes and lines stay clean):
// grass gets little upright blades, dirt and gravel get speckles, asphalt a grain, water long ripples, snow the faintest sparkle.
function hdTexture(d,s,w,h){
  const hash=(x,y)=>{ let n=(x*374761393+y*668265263)|0; n=(n^(n>>>13))*1274126177|0; return ((n^(n>>>16))>>>0)/4294967296 };
  const W2=w*2;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const P=s[y*w+x]; if((P>>>24)<255)continue;
    if(s[y*w+x-1]!==P||s[y*w+x+1]!==P||s[(y-1)*w+x]!==P||s[(y+1)*w+x]!==P)continue;   // (only well inside a flat area)
    const r=P&255, g=(P>>>8)&255, b=(P>>>16)&255, mx=Math.max(r,g,b), mn=Math.min(r,g,b), lum=(r*3+g*6+b)/10;
    let kind;
    if(lum>215&&mx-mn<40)kind='snow'; else if(g>r+8&&g>=b)kind='grass'; else if(b>r+20&&b>g)kind='water'; else if(mx-mn<18)kind='grey'; else kind='earth';
    for(let j=0;j<2;j++)for(let i=0;i<2;i++){ const X=x*2+i, Y=y*2+j;
      let n;
      if(kind==='grass')n=(hash(X,Y>>1)-.5)*.16+(hash(X,Y)-.5)*.06;   // (stretched up and down: blades)
      else if(kind==='water')n=(hash(X>>2,Y)-.5)*.10;
      else if(kind==='snow')n=hash(X,Y)>.985?.06:(hash(X>>1,Y>>1)-.5)*.025;
      else if(kind==='grey')n=(hash(X,Y)-.5)*.09;
      else n=hash(X,Y)>.93?-.12:(hash(X,Y)-.5)*.08;
      const f=1+n, o=Y*W2+X;
      d[o]=(255<<24)|(Math.min(255,b*f)<<16)|(Math.min(255,g*f)<<8)|Math.min(255,r*f);
    }
  }
}
// a canvas for new art at 2x: w x h game pixels, drawn with a context that's already scaled (fillRect(x+.5, ...) is half a pixel)
function hdSprite(w,h,draw){ const c=document.createElement('canvas'); c.width=Math.ceil(w*HD); c.height=Math.ceil(h*HD); c._s=HD;
  const g=c.getContext('2d'); g.imageSmoothingEnabled=false; g.scale(HD,HD); draw(g); return c }

{ const di=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(img,...a){
    if(this.canvas._hd&&img instanceof HTMLCanvasElement&&!img._s&&!img._live)img=img._up||(img._up=upscale2x(img));   // (old 1x art: smoothed once, then cached)
    const s=img._s;
    if(s>1){ if(a.length===2)return di.call(this,img,a[0],a[1],img.width/s,img.height/s);
      if(a.length===8)return di.call(this,img,a[0]*s,a[1]*s,a[2]*s,a[3]*s,a[4],a[5],a[6],a[7]) }
    return di.call(this,img,...a);
  };
}
// add hand-drawn 2x detail to an old 1x canvas (a scene's ground, a building): fn(g) draws in game pixels, in half-pixel steps if it likes.
// It runs once, on the smoothed-up copy. (Call it at load time, before the canvas is first drawn.)
function hdBg(c,fn){ (c._paint||(c._paint=[])).push(fn); c._up=null }
// a little pixel-art helper for 2x painting: F(colour,x,y,w,h) in game pixels; P(colour,x,y) is one half-pixel dot
const hdTools=g=>({ F:(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}, P:(c,x,y)=>{g.fillStyle=c;g.fillRect(x,y,.5,.5)} });
// a canvas that gets redrawn (so must never be cached as an upscale)
const liveCanvas=c=>(c._live=true,c);

// a picture in a pop-up (a portrait, a reward, a found item) that was just drawn at 1x: smooth it up to 2x in place.
// (Its size on the page is set by CSS, so it shows the same size, just sharper.)
function hdInPlace(c){ if(!c||!c.width)return; const t=document.createElement('canvas'); t.width=c.width; t.height=c.height; t.getContext('2d').drawImage(c,0,0);
  const u=upscale2x(t); c.width=t.width*2; c.height=t.height*2; const g=c.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(u,0,0,c.width,c.height) }
