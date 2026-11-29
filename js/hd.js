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
function hdInPlace(c){ if(!c||!c.width)return;
  if(c._hdArt){ const a=c._hdArt; c._hdArt=null; c.width=a.width; c.height=a.height; c.getContext('2d').drawImage(a,0,0); return }   // (a picture that has its own 2x version)
  const t=document.createElement('canvas'); t.width=c.width; t.height=c.height; t.getContext('2d').drawImage(c,0,0);
  const u=upscale2x(t); c.width=t.width*2; c.height=t.height*2; const g=c.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(u,0,0,c.width,c.height) }

// ---------- people at 2x ----------
// A grid sprite (rows of letters, see blit in game.js) is smoothed up like everything else, and then, because the letters say what
// each pixel IS, the faces and hair get proper 2x detail: eyes with a dark pupil, a catchlight and a lash line, lips with a lighter
// lower lip, strands through the hair. Works for everyone whose palette uses the usual letters (S skin, E eyes, W whites, M mouth, H/h/L hair).
function hdChar(rows,pal,flip){
  const w=Math.max(...rows.map(r=>r.length)), h=rows.length, src=document.createElement('canvas'); src.width=w; src.height=h;
  blitRows(src.getContext('2d'),0,0,rows,pal,flip);
  const up=upscale2x(src); if(!pal.S||!pal.E)return up;   // (not a person: just the smoothing)
  const g=up.getContext('2d'), img=g.getImageData(0,0,w*2,h*2), d=new Uint32Array(img.data.buffer), W2=w*2;
  const key=(c,r)=>{ if(r<0||r>=h||c<0||c>=w)return '.'; const row=rows[r]; const cc=flip?row.length-1-c:c; return row[cc]||'.' };
  const rgb=k=>{ const v=pal[k]; if(!v||v[0]!=='#')return null; return [1,3,5].map(i=>parseInt(v.slice(i,i+2),16)) };
  const pack=([r,g,b])=>(255<<24)|(Math.max(0,Math.min(255,b|0))<<16)|(Math.max(0,Math.min(255,g|0))<<8)|Math.max(0,Math.min(255,r|0));
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t), set=(X,Y,c)=>{ if(X>=0&&Y>=0&&X<W2&&Y<h*2)d[Y*W2+X]=pack(c) };
  const E=rgb('E'), Mo=rgb('M'), S=rgb('S'), lash=mix(rgb('h')||rgb('H')||[40,30,40],[20,16,30],.5);
  const hair=new Set(['H','h','L']);
  for(let r=0;r<h;r++)for(let c=0;c<w;c++){ const k=key(c,r), X=c*2, Y=r*2;
    if(k==='E'&&E){ set(X+1,Y+1,mix(E,[10,10,20],.6));                                  // pupil
      if(key(c,r-1)!=='E')set(X,Y,mix(E,[255,255,255],.75));                              // catchlight
      const above=key(c,r-1); if((above==='S'||above==='s')&&key(c-1,r)!=='E'&&key(c+1,r)!=='W'&&key(c-1,r)!=='W'){ set(X,Y-1,lash); set(X+1,Y-1,lash) } }
    else if(k==='M'&&Mo){ set(X,Y,mix(Mo,[60,20,20],.25)); set(X+1,Y,mix(Mo,[60,20,20],.25)); if(S){ set(X,Y+1,mix(Mo,S,.45)); set(X+1,Y+1,mix(Mo,S,.45)) } }
    else if(hair.has(k)){ const base=rgb(k); if(!base)continue;
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){ const XX=X+i, YY=Y+j; if((XX+YY*2)%5===0)set(XX,YY,mix(base,[20,10,10],.18)); else if(k==='L'&&(XX+YY)%4===1)set(XX,YY,mix(base,[255,240,210],.22)) } }
  }
  g.putImageData(img,0,0); return up;
}

// ---------- the slice of cherry pie (the hidden treat behind the barn, and its picture in the basket) ----------
// Seen from the side, like a slice on a plate: the point toward the left, a woven lattice top going back to a fluted edge of crust,
// the cut side packed with whole glossy cherries, a golden bottom crust, a cherry spilled by the point, on a lavender plate.
// Painted pixel by pixel at any size (w x h canvas pixels) so it works big and small.
function pieSlice(w,h){
  const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d');
  const U=36/w, V=24/h;   // the drawing lives in a 36 x 24 box
  const T=[2,12.5], C=[27,10], B=[33,5.5], A=[19,2], D=[27,17.5], E=[4,18.5], G=[33,12];
  const side=(p,a,b)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
  const inPoly=(p,ps)=>{ let s=0; for(let i=0;i<ps.length;i++){ const v=side(p,ps[i],ps[(i+1)%ps.length]); if(v!==0){ if(s===0)s=Math.sign(v); else if(Math.sign(v)!==s)return false } } return true };
  const hash=(x,y)=>{ let n=(x*374761393+y*668265263)|0; n=(n^(n>>>13))*1274126177|0; return ((n^(n>>>16))>>>0)/4294967296 };
  const top=[T,A,B,C], cut=[T,C,D,E], end=[C,B,G,D];
  const cherries=[[6,15.5,1.6],[9.5,14,1.9],[13.5,15,2],[17.5,13.5,1.9],[21,15,2],[24.5,13,1.8],[11,17,1.5],[19,17,1.5],[24,16.5,1.4],[15.5,12.5,1.4],[8,13,1.2],[4.5,14,1.1]];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){ const p=[(x+.5)*U,(y+.5)*V]; let col=null;
    // the plate (an ellipse), its rim, and its shadow
    const ex=(p[0]-17.5)/18, ey=(p[1]-18.5)/5.2, ed=ex*ex+ey*ey;
    if(ed<=1){ col=ed>.82?(ey>0?'#9a8fc0':'#c9c0e2'):ey>.2&&ed>.5?'#c3b9de':'#e2dcf0'; if(ed>.82&&ey<-.3)col='#efeaf8' }
    if(inPoly(p,end)){ const k=(p[1]-C[1]+ (p[0]-C[0])*.6)/8; col=k<.25?'#f0c47a':k>.85?'#a8702a':'#d99a48'; if(hash(x,y)<.12)col='#b8803a' }
    if(inPoly(p,cut)){ const fromTop=(p[1]-(T[1]+(C[1]-T[1])*(p[0]-T[0])/(C[0]-T[0])));   // how far below the top edge
      const bottom=E[1]+(D[1]-E[1])*(p[0]-E[0])/(D[0]-E[0])-p[1];
      if(fromTop<1.1)col='#e8b45a'; else if(bottom<1.6)col=bottom<.6?'#a8702a':'#dba052';
      else { col='#9e1020'; for(const [cx,cy,r] of cherries){ const dx=p[0]-cx, dy=p[1]-cy, d=(dx*dx+dy*dy)/(r*r); if(d<=1){ col=d<.25&&dx<0&&dy<0?'#ff9aa0':d>.75?'#7a0c16':dx+dy<-.4?'#e8404a':'#c8202e'; break } } } }
    if(inPoly(p,top)){ // the lattice: strips running two ways across the top, the filling showing in the gaps
      const s1=(p[0]*.45+p[1]*1.0)/3.2, s2=(p[0]*.95-p[1]*.55)/3.6, f1=s1-Math.floor(s1), f2=s2-Math.floor(s2);
      const on1=f1<.42, on2=f2<.38;
      col=on1||on2?((on1&&on2)?(Math.floor(s1)+Math.floor(s2))%2?'#f2c678':'#e3ab58':on1?(f1<.12?'#fbe0a4':f1>.34?'#c98a3a':'#ebb965'):(f2<.1?'#fbe0a4':f2>.32?'#c98a3a':'#e6b25e')):(hash(x,y)<.3?'#e8404a':'#b8182a');
      // the fluted crust edge along the back
      const back=Math.abs(side(p,A,B))/Math.hypot(B[0]-A[0],B[1]-A[1]); if(back<2.6){ const t=((p[0]-A[0])*.85+(p[1]-A[1])*.5)/2.2, sc=Math.abs(Math.sin(t*Math.PI)); if(back<1.2+sc*1.4)col=back<.7?'#fbe0a4':back>1.6?'#c98a3a':'#e8b45a' }
      if(Math.abs(side(p,T,C))/Math.hypot(C[0]-T[0],C[1]-T[1])<.8)col='#f6d48e';   // a light rim where the top meets the cut
    }
    // a cherry and a little juice spilled by the point
    { const dx=p[0]-3, dy=p[1]-20, d=dx*dx/4.4+dy*dy/1.6; if(d<1)col=d<.2&&dx<0?'#ff9aa0':'#c8202e'; const j=((p[0]-7)/3.2)**2+((p[1]-20.6)/.8)**2; if(j<1&&!col?.startsWith('#c82'))col='#b01828' }
    if(col){ g.fillStyle=col; g.fillRect(x,y,1,1) } }
  return c }
