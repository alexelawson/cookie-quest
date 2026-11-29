// Hand-made 2x art that stands in for the old 1x sprites. Each old canvas keeps its size and place in the game;
// hdReplace() just hands the screen a sharper picture of it (hd.js draws canvas._up in its place).
// Painted one screen pixel at a time (P(x,y,colour) works in 2x pixels), lit from the top left like everything else.
function hdReplace(c,draw){ const w=c.width*HD, h=c.height*HD, o=document.createElement('canvas'); o.width=w; o.height=h; o._s=HD;
  const g=o.getContext('2d'); const P=(x,y,col)=>{ if(x<0||y<0||x>=w||y>=h)return; g.fillStyle=col; g.fillRect(x,y,1,1) };
  draw(P,g,w,h); c._up=o; return o }
const hash2=(x,y,s=0)=>{ let n=(x*374761393+y*668265263+s*982451653)|0; n=(n^(n>>>13))*1274126177|0; return ((n^(n>>>16))>>>0)/4294967296 };
const mixHex=(a,b,t)=>{ const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), A=p(a), B=p(b); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('') };
const ramp=(cols,t)=>{ t=Math.max(0,Math.min(.9999,t))*(cols.length-1); const i=t|0; return mixHex(cols[i],cols[i+1],t-i) };

// ---------- conifers: a spruce/fir with drooping tiers of boughs, needles catching the light, snow on the tiers if it's snowy ----------
function paintConifer(P,w,h,o){
  const cx=w/2-.5, top=1, base=h-7, tiers=o.tiers||6, sw=o.width||w/2-1;
  const cols=o.cols;   // dark → light
  // trunk and root flare
  for(let y=base-2;y<h-1;y++)for(let x=Math.round(cx)-1;x<=Math.round(cx)+1;x++)P(x,y,x<cx?'#6b4a30':x>cx?'#3f2a1a':'#56391f');
  P(Math.round(cx)-2,h-2,'#4a3020'); P(Math.round(cx)+2,h-2,'#4a3020');
  for(let y=top;y<base;y++){
    const t=(y-top)/(base-top), tier=t*tiers, f=tier%1, k=Math.floor(tier);
    const hw=(1.2+t*sw)*(.62+.38*Math.pow(f,.7))+(f>.85?1:0);   // each tier flares out at its lower edge
    for(let x=Math.floor(cx-hw);x<=Math.ceil(cx+hw);x++){
      const dx=(x-cx)/(hw+.01); if(Math.abs(dx)>1)continue;
      if(Math.abs(dx)>.82&&hash2(x,y,k)<.35)continue;            // ragged bough tips
      let L=.45-dx*.32-(1-f)*.28+(f>.7?.08:0)+(hash2(x,y,7)-.5)*.32;   // light from the left, each tier shadowed under the one above, needle noise
      if(Math.abs(dx)<.15&&f<.5)L-=.15;                          // dark heart of the tree near the trunk
      let col=ramp(cols,L);
      if(o.snow){ const cap=f>.55&&f<.8&&dx<.55&&hash2(x,y,3)<.85; if(cap||(y<top+3))col=dx<-.2?'#ffffff':'#e8f0f7'; else if(f>=.8&&f<.88&&dx<.4)col='#b9cbe0' }
      if(o.moss&&f>.75&&hash2(x>>1,k,11)<.25&&Math.abs(dx)>.5)col=hash2(x,y)<.5?'#7a9a42':'#5f8a3a';
      P(x,y,col) } }
  P(Math.round(cx),top-1,ramp(cols,.6));
}
const PINE_COLS={snow:['#17392a','#1f4a34','#2b5a3a','#3d7048','#5b8a5c'], dark:['#0f2a1a','#173a24','#1f4a2c','#2f6038','#4a7d4a'], cedar:['#122a1a','#1a3a24','#24452c','#36603c','#557d4c'], fargo:['#1d3a22','#264a2a','#2f5a32','#447a42','#68984f']};
hdReplace(snowPine,(P,g,w,h)=>paintConifer(P,w,h,{cols:PINE_COLS.snow,snow:true}));
hdReplace(darkPine,(P,g,w,h)=>paintConifer(P,w,h,{cols:PINE_COLS.dark}));
hdReplace(mossCedar,(P,g,w,h)=>paintConifer(P,w,h,{cols:PINE_COLS.cedar,moss:true,tiers:7}));

// ---------- the sugar maple: a round canopy built from leaf clumps, each lit on its top-left, dark gaps between ----------
hdReplace(treeSprite,(P,g,w,h)=>{
  const cols=['#173a22','#1f4a2a','#2a5f32','#3a7a3e','#4f964a','#72b25c','#9ccc72'];
  for(let y=24;y<h-2;y++)for(let x=11;x<=20;x++){ const flare=y>h-6?(h-6-y):0; if(x<12+flare*.5||x>19-flare*.5)continue; P(x,y,x<14?'#7a5232':x>17?'#3f2a1a':'#5a3d26') }
  for(let x=10;x<=21;x++)P(x,h-2,'#4a3020');
  // clumps: overlapping blobs, drawn back to front
  const clumps=[[16,15,10],[9,14,6],[23,14,6],[12,9,6],[20,8,6],[16,5,5],[7,19,5],[25,19,5],[16,20,7],[11,21,5],[21,21,5]];
  const z=new Float32Array(w*h).fill(-1);
  for(const [cx,cy,r] of clumps)for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){ const dx=(x-cx)/r, dy=(y-cy)/r, d=dx*dx+dy*dy; if(d>1||x<0||y<0||x>=w||y>=h)continue;
    if(d>.8&&hash2(x,y,5)<.4)continue;
    const L=.5-dx*.3-dy*.38-d*.15+(hash2(x,y,9)-.5)*.28; z[y*w+x]=L }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){ const L=z[y*w+x]; if(L<-.9)continue; P(x,y,ramp(cols,L)) }
});
// the street trees in Fargo: a smaller round-crowned elm/ash (prairie towns plant broadleaf trees, not spruce)
hdReplace(pineSprite,(P,g,w,h)=>{
  const cols=['#1d3a1f','#284d26','#356530','#4a7f3c','#679a4c','#8fb862'];
  for(let y=20;y<h-1;y++)for(let x=w/2-1.5|0;x<=w/2+.5;x++)P(x,y,x<w/2-.5?'#7a5a3a':'#4a3420');
  const clumps=[[w/2,12,10],[w/2-7,15,6],[w/2+7,15,6],[w/2-4,7,6],[w/2+4,7,6],[w/2,19,6.5]];
  const z=new Float32Array(w*h).fill(-1);
  for(const [cx,cy,r] of clumps)for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){ const dx=(x-cx)/r, dy=(y-cy)/r, d=dx*dx+dy*dy; if(d>1||x<0||y<0||x>=w||y>=h)continue; if(d>.8&&hash2(x,y,3)<.4)continue;
    z[y*w+x]=.5-dx*.3-dy*.38-d*.15+(hash2(x,y,8)-.5)*.28 }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){ const L=z[y*w+x]; if(L>-.9)P(x,y,ramp(cols,L)) }
});
// ---------- the paper birch: chalk-white trunk with black lenticels, fine bare twigs ----------
hdReplace(birchSprite,(P,g,w,h)=>{
  for(let y=6;y<h-1;y++)for(let x=10;x<=13;x++){ let col=x===10?'#ffffff':x===13?'#c9c3b6':'#efebe2'; if(hash2(x>>1,y,4)<.12)col='#2b2b2b'; if(hash2(x,y>>1,6)<.06)col='#4a4a4a'; P(x,y,col) }
  for(let x=9;x<=14;x++)P(x,h-1,'#3a3a3a');
  const twig=(x,y,dx,dy,n,col)=>{ for(let i=0;i<n;i++){ P(Math.round(x),Math.round(y),col); x+=dx; y+=dy } };
  const tw='#8a8478', tw2='#a8a296';
  twig(11,10,-1,-.6,7,tw); twig(6,6,-.6,-1,3,tw2); twig(12,14,1,-.7,8,tw); twig(17,9,.5,-1,4,tw2); twig(11,18,-1,-.5,6,tw); twig(12,6,.4,-1,6,tw); twig(11,6,-.3,-1,6,tw2); twig(14,4,.8,-.8,4,tw2); twig(8,3,-.6,-.8,3,tw2);
});
// a conifer of any size as its own 2x canvas (cached), for painting forests straight onto a scene's ground
const hdConiferCache=new Map();
function hdConifer(w,h,o){ const key=w+'x'+h+JSON.stringify(o); let c=hdConiferCache.get(key); if(c)return c;
  c=document.createElement('canvas'); c.width=w; c.height=h; hdReplace(c,(P,g,W,H)=>paintConifer(P,W,H,o)); c=c._up; hdConiferCache.set(key,c); return c }
