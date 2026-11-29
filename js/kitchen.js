// The kitchen: the house you walk into from the front door (kitchen, dining room, living room). Baking happens at the island.
// the layout of the house (game pixels): see the painting below
const KIT={W:320, H:168, FLOOR:58, PIER:{x:150,w:6}, ISLAND:{x:36,y:86,w:64,h:20}, TABLE:{x:168,y:96,w:58,h:16}, SOFA:{x:250,y:96,w:54,h:16},
  TREE:{x:306,y:110}, DOOR:{x:186,w:24}, BAKE_AT:{x:88,y:113}, EXIT_AT:{x:198,y:160}, PARTY_AT:{x:140,y:140}};
const KIT_TRIGGERS=[
  {z:R(76,106,26,10),  label:'Start baking',         act:()=>startBaking()},     // at the island, by the mixing bowl
  {z:R(132,58,18,10),  label:'Check the oven',       act:()=>say1(KITCHEN.oven)},
  {z:R(118,58,14,10),  label:'Read the recipe card', act:()=>readRecipe()},     // it's on the fridge
  {z:R(292,104,26,14), label:'Look at the tree',     act:()=>say1(KITCHEN.tree)},
];
const BAKE_MARK={x:89,y:78,dir:'down',text:'BAKE'};
const say1=t=>showDialog({place:KITCHEN.place,speaker:KITCHEN.speaker,pages:[t],actions:[CLOSE]});
function readRecipe(){
  const lines=ITEMS.map(i=>(have[i.key]?'✓ ':'◻ ')+i.label).join('\n');
  showDialog({place:KITCHEN.place,speaker:KITCHEN.recipeTitle,pages:[lines,KITCHEN.recipeFooter],actions:[CLOSE]});
}
const allIn=()=>ITEMS.every(i=>have[i.key]);
function startBaking(){
  const missing=ITEMS.filter(i=>!have[i.key]).map(i=>i.label);
  if(missing.length) return say1(KITCHEN.missing+' '+missing.join(', ')+'.');
  if(have.baked) return finalNote();
  showDialog({place:KITCHEN.place,speaker:KITCHEN.speaker,pages:KITCHEN.ready,actions:[{label:"Let's bake",fn:()=>{closeDialog(); openBake()}}]});
}
function finalNote(){ openEnding() }   // credits, Joe's stats, the photo album, then Alex's note (ending.js)
function playAgain(){ have={};save();renderBasket();farmReset();fargo.won=false;Object.assign(kit,{party:false,dance:false,alex:null,hugged:false,hugSound:false});stopMusic();closeDialog();goTo('world','start') }

// ---------- everyone came over ----------
// where they stand in the kitchen (feet position). Drawn with each place's own sprite.
// Spread through the house the way people are at a party: round the island, at the dining table, by the fire.
const CROWD=[
  {name:'Keelan',x:126,y:70, draw:(x,y,d)=>drawKeelan({x,y,dir:d||'down',moving:false,step:0})},     // leaning by the fridge
  {name:'Alex',x:108,y:120,  draw:(x,y)=>drawAlex(x,y,kit.party?'happy':'ok')},   // she walks over to hug Joe at the end (kit.alex)
  {name:'Lars',x:46,y:124, draw:(x,y,d)=>drawLars({x,y,dir:d||'right',moving:false,step:0})},        // at the island stools
  {name:'Jack',x:176,y:92, draw:(x,y)=>drawJack(x,y)},                                                // round the dining table
  {name:'Margie',x:204,y:92, draw:(x,y)=>drawMargie(x,y)},
  {name:'John',x:220,y:128, draw:(x,y,d)=>drawJohn({x,y,dir:d||'left',moving:false,step:0})},
  {name:'Lil Q',x:178,y:68, draw:(x,y)=>drawBob(x,y)},                                               // admiring the hutch
  {name:'Trail John',x:272,y:68, draw:(x,y,d)=>drawTrailJohn(x,y,d||'down')},                        // warming up at the fire
  {name:'Brian',x:222,y:66, draw:(x,y)=>drawBrian(x,y,'down')},                                      // looking out at the snow
  {name:'Viking',x:298,y:132, draw:(x,y)=>drawVikingStanding(x,y,'norse')},
  {name:'Football Viking',x:282,y:140, draw:(x,y)=>drawVikingStanding(x,y,'football','21')},
  {name:'Logan',x:254,y:132, draw:(x,y)=>drawLogan(x,y)},
  {name:'Ethan',x:110,y:98, draw:(x,y,d)=>drawEthan(x,y,d||'left')},                                 // at the cooktop end of the island (grill master)
  {name:'Maureen',x:26,y:100, draw:(x,y,d)=>drawMaureen(x,y,d||'right')},                            // checking the island's other end (precise baker)
  {name:'Jackie',x:240,y:104, draw:(x,y,d)=>drawJackie(x,y,d||'down'), needs:'metJackie'},
];
// two kinds of Vikings: the old Norse kind (iron helmet, fur, beard, shield) and the football kind (purple and gold, pads, facemask)
function drawVikingStanding(x,y,kind='norse',num='7'){
  const F=(c,dx,dy,w,h)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x)-6+dx,Math.round(y)-20+dy,w,h)};
  F('rgba(0,0,0,.25)',0,19,13,2);
  if(kind==='football'){
    F('#ffc62f',3,13,3,5); F('#ffc62f',7,13,3,5); F('#4f2683',3,13,1,5); F('#9a86c8',9,13,1,5); F('#4f2683',3,17,3,1); F('#4f2683',7,17,3,1); F('#ffffff',2,18,4,2); F('#ffffff',7,18,4,2);   // gold pants, purple socks, cleats
    F('#4f2683',0,6,13,8); F('#3d1d66',0,6,13,1); F('#ffc62f',0,7,3,2); F('#ffc62f',10,7,3,2); F('#ffffff',0,12,2,1); F('#ffffff',11,12,2,1);   // jersey, huge shoulder pads
    pixText(ctx,num,Math.round(x)-6+5,Math.round(y)-20+8,'#ffffff'); F('#6b4a2f',-1,10,1,4); F('#6b4a2f',13,10,1,4);
    F('#8a5a3a',4,4,5,3);                                                                     // neck
    F('#4f2683',2,-2,9,7); F('#6a3ea8',3,-2,4,1); F('#ffc62f',6,-2,1,7); F('#3d1d66',2,4,9,1);   // helmet with a gold stripe
    F('#8a5a3a',4,1,5,3); F('#2b2b2b',5,2,1,1); F('#2b2b2b',7,2,1,1); F('#1d1d22',4,3,1,1); F('#1d1d22',8,3,1,1);   // face, eye black
    F('#c9ced4',3,2,7,1); F('#c9ced4',3,4,7,1); F('#c9ced4',6,1,1,4);                        // facemask bars
    F('#7a4fc0',3,-1,2,2); F('#3d1d66',1,8,12,1); F('#6a3ea8',1,6,1,6); F('#3d1d66',12,7,1,5); F('#e0a820',3,15,1,2); F('#e0a820',7,15,1,2); F('#ffffff',5,2,1,1); F('#ffffff',7,2,1,1);   // shading: helmet shine, jersey folds, gold-pants shade, eye glints
    return }
  F('#6b4a2f',3,14,3,4); F('#6b4a2f',7,14,3,4); F('#8a6a4a',2,17,4,3); F('#8a6a4a',7,17,4,3); F('#a8875f',2,17,4,1); F('#a8875f',7,17,4,1);   // leather trousers, fur boots
  F('#8a8f9a',1,7,11,8); for(let k=0;k<11;k+=2)for(let j=7;j<15;j+=2)F('#6f7480',1+k+((j/2|0)%2),j,1,1); F('#4a3020',1,13,11,1); F('#c9a24a',6,13,1,1);   // chainmail, belt
  F('#7a5a3a',0,6,13,3); F('#9a7a54',1,6,11,1); F('#5a4028',0,8,13,1);                     // fur cloak over the shoulders
  F('#c8322b',-2,8,4,7); F('#efe2c4',-1,9,2,5); F('#c9a24a',-1,11,2,1);                    // round shield on his arm
  F('#f0c6a0',3,1,7,5); F('#2b2b2b',4,3,1,1); F('#2b2b2b',8,3,1,1);
  F('#c8642a',2,4,9,4); F('#c8642a',3,8,7,2); F('#a8501f',5,10,3,1); F('#e08a4a',4,5,2,1);   // huge red beard, braided
  F('#9aa3b0',2,-2,9,4); F('#c9ced4',3,-2,4,1); F('#6f7686',6,1,1,3); F('#f6f2e4',0,-4,2,4); F('#f6f2e4',11,-4,2,4); F('#e8e2d6',-1,-5,1,2); F('#e8e2d6',13,-5,1,2);   // iron helmet, nose guard, horns
  F('#d9cdb4',1,-2,1,2); F('#d9cdb4',12,-2,1,2); F('#6f7686',2,1,9,1); F('#c9ced4',3,0,1,1); F('#c9ced4',9,0,1,1);   // horn shading, helmet rim and rivets
  F('#ffffff',4,3,1,1); F('#ffffff',8,3,1,1); F('#2b2b2b',5,3,1,1); F('#2b2b2b',9,3,1,1); F('#d9a07a',3,1,1,2);   // eyes with whites, cheek shade
  F('#e89a5a',3,8,1,2); F('#e89a5a',9,8,1,2); F('#f4d35e',3,10,1,1); F('#f4d35e',9,10,1,1); F('#a8501f',6,5,1,4);   // braid highlights with gold beads, beard parting
  F('#5a4028',1,14,11,1); F('#e8dcbf',-1,9,1,1);   // chainmail hem shadow, shield shine
}
const crowdFace=n=>n==='Trail John'?{speaker:'John',face:'Trail John'}:{speaker:n};
function crowdNear(){ if(!(allIn()||have.baked))return null; let best=null,bd=16; for(const c of CROWD){if(c.needs&&!have[c.needs])continue; const d=Math.hypot(P.x-c.x,P.y-c.y); if(d<bd){bd=d;best=c}} return best }
function drawCrown(x,y){ const F=(c,dx,dy,w,h)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x)-5+dx,Math.round(y)+dy,w,h)};
  if(typeof allSecrets==='function'&&allSecrets()){   // every secret found: the Cookie Legend crown, taller, with rainbow gems and a twinkle
    F('#e8b04a',-1,3,12,3); F('#fff3b0',-1,0,2,3); F('#fff3b0',4,-3,2,6); F('#fff3b0',9,0,2,3); F('#ffffff',0,3,10,1);
    ['#e54b4b','#f4a03a','#4fbf73','#3d8ad6','#a05fd6'].forEach((c,i)=>F(c,i*2,4,1,1)); if((time/250|0)%3===0){F('#ffffff',4,-6,1,3); F('#ffffff',3,-5,3,1)} return }
  F('#e8b04a',0,3,10,3); F('#f4d35e',0,0,2,3); F('#f4d35e',4,-1,2,4); F('#f4d35e',8,0,2,3); F('#fff3b0',1,3,8,1); F('#c8322b',4,4,2,1); F('#3d8ad6',1,4,1,1); F('#3d8ad6',8,4,1,1) }

// ---------- the baking card: put the recipe in order ----------
// The steps of the recipe (KITCHEN.recipe in story.js) come shuffled. Tap them first to last to fill the numbered card, then check it:
// the ones in the right spot lock in green, the rest go back to the pile, and Alex gives a hint about the first spot that's still wrong.
// When it's all right, the tray goes in the oven, the timer runs to 10:00, ding, and on to the taste test.
const BAKE={OVEN_MS:2600, TARGET:10};   // how long the oven scene takes (real ms), and what the timer counts up to (minutes)
const bake={open:false, state:'', order:[], slots:[], pile:[], locked:[], t:0, tries:0, shake:-1, shakeT:0};
const kit={party:false, crownT:0, confetti:[]};
const bakeSteps=()=>KITCHEN.recipe.filter(s=>!s.needs||have[s.needs]);   // Brian's sprinkles only if you have them
const shuffled=a=>{ const o=a.slice(); for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0; [o[i],o[j]]=[o[j],o[i]]} return o };
function bakeMsg(t,mood='ok'){ $('bakeMsg').textContent=t; const c=$('bakeFace'); c.width=c.height=40; const g=c.getContext('2d'); g.fillStyle='#e3d6bd'; g.fillRect(0,0,40,40); drawAlexFace(g,mood); hdInPlace(c) }   // Alex says it, with her face
function openBake(){
  const steps=bakeSteps(); let pile; do{ pile=shuffled(steps.map(s=>s.key)) }while(pile.some((k,i)=>k===steps[i].key)&&steps.length>2&&Math.random()<.9);   // (rarely starts with any already in place)
  Object.assign(bake,{open:true, state:'order', order:steps.map(s=>s.key), slots:steps.map(()=>null), pile, locked:steps.map(()=>false), t:0, tries:0, shake:-1});
  $('bakeTitle').textContent=KITCHEN.bakeTitle; $('bakeStep').className='bstep'; $('bake').classList.add('ordering');
  bakeMsg(KITCHEN.orderHint); bakeRender(); paused=true; prompt.hidden=true; $('bake').hidden=false;
  setTimeout(()=>{ const f=document.querySelector('#bakePile button'); (f||$('bakeBtn')).focus({preventScroll:true}) },0);
}
const stepByKey=k=>KITCHEN.recipe.find(s=>s.key===k);
// build the numbered card and the pile of steps (plain buttons, so they work with a finger, a mouse, Tab and Space)
function bakeRender(){
  let box=$('bakeOrder'); if(!box){ box=document.createElement('div'); box.id='bakeOrder'; box.innerHTML='<ol id="bakeSlots"></ol><div id="bakePile"></div>'; $('bakeArt').after(box) }
  box.hidden=bake.state==='oven'||bake.state==='done';
  const K=KITCHEN, ol=$('bakeSlots'), pile=$('bakePile'), had=document.activeElement&&document.activeElement.dataset.k;
  ol.replaceChildren(...bake.slots.map((k,i)=>{ const li=document.createElement('li'), b=document.createElement('button');
    b.className='bslot'+(bake.locked[i]?' ok':'')+(k?'':' empty')+(bake.shake===i?' nope':''); b.type='button'; b.dataset.k=k||''; b.disabled=!k||bake.locked[i];
    b.innerHTML=`<span class="bnum">${i+1}</span><span class="btxt">${k?stepByKey(k).text:(i===bake.slots.indexOf(null)?K.nextSlot:'')}</span>${bake.locked[i]?'<span class="bchk">✓</span>':''}`;
    b.onclick=()=>bakeUnplace(i); li.append(b); return li }));
  pile.replaceChildren(...bake.pile.map(k=>{ const b=document.createElement('button'); b.type='button'; b.className='bcardstep'; b.dataset.k=k; b.textContent=stepByKey(k).text; b.onclick=()=>bakePlace(k); return b }));
  const full=bake.slots.every(Boolean);
  $('bakeStep').textContent=bake.state==='order'?K.orderStep.replace('{n}',bake.locked.filter(Boolean).length).replace('{of}',bake.slots.length):bake.state==='oven'?ovenClock(0):bake.state==='done'?ovenClock(BAKE.TARGET):'';
  $('bakeBtn').textContent=bake.state==='order'?K.check:bake.state==='ready'?K.bakeStart:bake.state==='oven'?K.baking:'🍪 '+K.next;
  $('bakeBtn').disabled=(bake.state==='order'&&!full)||bake.state==='oven'; $('bakeBtn').classList.toggle('ready',bake.state==='order'&&full);
  $('bakeAlt').hidden=bake.state!=='order'||!bake.slots.some((k,i)=>k&&!bake.locked[i]); $('bakeAlt').textContent=K.clear;
  if(had){ const again=[...box.querySelectorAll('button')].find(b=>b.dataset.k===had&&!b.disabled); if(again)again.focus({preventScroll:true}); else { const f=pile.querySelector('button')||$('bakeBtn'); f.focus({preventScroll:true}) } }
}
function bakePlace(k){ if(bake.state!=='order')return; const i=bake.slots.indexOf(null); if(i<0)return;
  bake.slots[i]=k; bake.pile.splice(bake.pile.indexOf(k),1); sfx('click'); bake.shake=-1; bakeRender();
  if(bake.slots.every(Boolean)&&bake.state==='order'){ bakeMsg(KITCHEN.allPlaced); setTimeout(()=>{ if(bake.open&&bake.state==='order')$('bakeBtn').focus({preventScroll:true}) },0) } }
function bakeUnplace(i){ if(bake.state!=='order'||bake.locked[i]||!bake.slots[i])return; const k=bake.slots[i]; bake.slots[i]=null;
  // slide everything after it (that isn't locked) up one, so the card has no gaps
  for(let j=i+1;j<bake.slots.length;j++)if(!bake.locked[j]&&bake.slots[j]){ const to=bake.slots.slice(0,j).findIndex((x,q)=>x===null&&!bake.locked[q]); if(to>=0&&to<j){ bake.slots[to]=bake.slots[j]; bake.slots[j]=null } }
  bake.pile.push(k); sfx('click'); bakeRender() }
function bakeClear(){ bake.slots.forEach((k,i)=>{ if(k&&!bake.locked[i]){ bake.pile.push(k); bake.slots[i]=null } }); sfx('click'); bakeMsg(KITCHEN.orderHint); bakeRender() }
function bakeCheck(){ const K=KITCHEN; if(bake.state!=='order')return;
  if(!bake.slots.every(Boolean))return bakeMsg(K.fillFirst,'frown');
  bake.tries++; let firstWrong=-1;
  bake.slots.forEach((k,i)=>{ if(k===bake.order[i])bake.locked[i]=true; else { if(firstWrong<0)firstWrong=i; bake.pile.push(k); bake.slots[i]=null } });
  if(firstWrong<0){ sfx('good'); bake.state='ready'; bakeMsg(bake.tries===1?K.firstTry:K.allRight,'happy'); bakeRender(); return }
  sfx('bad'); bake.shake=firstWrong; bake.shakeT=500; const n=bake.locked.filter(Boolean).length;
  bakeMsg((n?K.someRight.replace('{n}',n):K.noneRight)+' '+stepByKey(bake.order[firstWrong]).nudge,'frown'); bakeRender() }
const ovenClock=m=>`${String(Math.floor(m)).padStart(2,'0')}:${String(Math.floor(m%1*60)).padStart(2,'0')}`;
function bakePress(){
  if(!bake.open)return;
  if(bake.state==='order')return bakeCheck();
  if(bake.state==='ready'){ sfx('click'); bake.state='oven'; bake.t=0; bakeMsg(KITCHEN.ovenWait); bakeRender(); return }
  if(bake.state==='done'){ closeBake(); startParty() }
}
function bakeAltPress(){ if(bake.state==='order')bakeClear() }
function closeBake(){ bake.open=false; $('bake').hidden=true; $('bake').classList.remove('ordering'); paused=false }
function bakeTick(dt){
  if(!bake.open)return;
  if(bake.shakeT>0){ bake.shakeT-=dt; if(bake.shakeT<=0){ bake.shake=-1; const el=document.querySelector('#bakeSlots .nope'); if(el)el.classList.remove('nope') } }
  if(bake.state==='oven'){ bake.t+=dt; const m=Math.min(BAKE.TARGET,bake.t/BAKE.OVEN_MS*BAKE.TARGET); $('bakeStep').textContent=ovenClock(m); $('bakeStep').className='bstep timer';
    if(Math.floor((bake.t-dt)/400)!==Math.floor(bake.t/400))sfx('beat');
    if(bake.t>=BAKE.OVEN_MS){ sfx('ding'); bake.state='done'; bakeMsg(KITCHEN.perfect,'happy'); bakeRender(); $('bakeBtn').focus({preventScroll:true}) } }
  drawBakeArt();
}
// the picture over the card: the counter, filling up as the steps lock in (oven glowing, the bowl, eggs, flour, chocolate, the tray), then the oven
function drawBakeArt(){
  const c=$('bakeArt'), g=c.getContext('2d'), F=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}, on=k=>{ const i=bake.order.indexOf(k); return i>=0&&(bake.locked[i]||bake.state!=='order') };
  F('#efe2c4',0,0,96,64); F('#e2d2ae',0,46,96,18); F('#c9975e',0,44,96,3); F('#dcae74',0,44,96,1);
  if(bake.state==='oven'||bake.state==='done'){   // the oven, door glass glowing, the cookies browning
    const k=bake.state==='done'?1:Math.min(1,bake.t/BAKE.OVEN_MS);
    F('#9aa3b0',14,4,68,56); F('#7d8694',14,4,68,6); for(let x=20;x<78;x+=8)F('#2b2f36',x,6,3,2);
    F('#1d2026',22,16,52,30); F(`rgba(255,140,40,${bake.state==='done'?.15:.3+.1*Math.sin(time/120)})`,22,16,52,30);
    const col=k<.4?'#ead6a6':k<.8?'#e3bd78':'#c98a3a';
    F('#8a8f9a',26,38,44,2); for(let n=0;n<4;n++){F(col,28+n*10,32,8,6); F('#5a3220',30+n*10,34,1,1); F('#5a3220',33+n*10,33,1,1); if(have.sprinkles){F('#e54b7a',29+n*10,32,1,1); F('#5fa8e8',32+n*10,35,1,1); F('#f4d35e',34+n*10,32,1,1)}}
    F('#c3c9d2',22,14,52,1); F('#c3c9d2',30,50,36,2);
    if(bake.state==='done'&&Math.floor(time/250)%2){F('#ffffff',20,10,1,3); F('#ffffff',19,11,3,1); F('#ffffff',76,20,1,3); F('#ffffff',75,21,3,1)}
    return }
  // the oven, small, at the back right: its light comes on once it's preheating
  F('#9aa3b0',70,8,24,36); F('#7d8694',70,8,24,3); F('#1d2026',73,16,18,14); if(on('preheat')){F('rgba(255,140,40,.45)',73,16,18,14); F('#ff7a2a',90,10,2,1)} F('#c3c9d2',75,32,14,1);
  // the mixing bowl, and what's in it
  const bx=6, by=26; F('#c9d6e0',bx,by,40,14); F('#a9b8c4',bx+2,by+14,36,3); F('#8a99a6',bx+6,by+17,28,1);
  if(on('cream')){F('#f4e3a1',bx+3,by+8,34,4); F('#fbfbf7',bx+6,by+7,12,1)}
  if(on('eggs')){F('#f4c430',bx+12,by+6,4,2); F('#f4c430',bx+22,by+6,4,2)}
  if(on('flour')){F('#e0bf86',bx+3,by+3,34,9); F('#ead0a0',bx+6,by+4,12,2); F('#cfa86e',bx+20,by+9,12,1)}
  if(on('chips'))for(let n=0;n<9;n++)F('#5a3220',bx+5+(n*7)%30,by+4+(n*3)%7,2,2);
  F('#dfe8ee',bx,by,40,1);
  if(!on('cream')){ F('#f4e3a1',10,16,9,6); F('#e8d48a',10,21,9,1); F('#fbfbf7',24,12,9,10); F('#e6e1d6',24,12,9,2) }   // butter and the sugar bag, waiting
  if(!on('eggs'))for(let n=0;n<2;n++){F('#f6f0e2',37+n*7,15,6,8); F('#ffffff',38+n*7,16,2,3)}
  if(!on('flour')){F('#f3eadb',50,8,12,16); F('#d9cdb4',50,8,12,2); pixText(g,'F',54,14,'#b9a888')}
  // the tray, once the dough's scooped (sprinkles on top if they're in)
  if(on('scoop')){ F('#8a96a6',48,46,44,9); F('#b9c4d0',48,46,44,1); F('#f6efe0',50,47,40,6);
    for(let n=0;n<4;n++){ const x=54+n*10; F('#e0bf86',x-3,48,7,4); F('#ead0a0',x-2,48,3,1); F('#5a3220',x,50,1,1); if(on('sprinkles')){F('#e54b7a',x-2,48,1,1); F('#5fa8e8',x+1,49,1,1); F('#f4d35e',x+2,48,1,1)} } }
}
$('bakeBtn').addEventListener('click',e=>{ e.preventDefault(); bakePress() });
$('bakeAlt').onclick=bakeAltPress;
addEventListener('keydown',e=>{ if(!bake.open)return;
  const inOrder=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#bakeOrder');
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)||KEYMAP[e.code]){   // arrows step through the buttons
    e.preventDefault(); e.stopImmediatePropagation(); const all=[...document.querySelectorAll('#bake button')].filter(b=>!b.disabled&&!b.hidden&&b.offsetParent), i=all.indexOf(document.activeElement), d=['ArrowUp','ArrowLeft'].includes(e.code)||['up','left'].includes(KEYMAP[e.code])?-1:1;
    if(all.length)all[(i+d+all.length)%all.length].focus({preventScroll:true}); return }
  if(['Space','Enter'].includes(e.code)){ e.stopImmediatePropagation(); if(inOrder||document.activeElement===$('bakeAlt')||document.activeElement===$('bakeBtn'))return;   // (a focused button clicks itself)
    e.preventDefault(); if(!e.repeat)bakePress(); return }
  if(e.code!=='Tab'){ e.preventDefault(); e.stopImmediatePropagation() } },true);

// ---------- the party: Alex hugs Joe, everyone talks, the crown, then THE COOKIE DANCE ----------
const PARTY={WALK:1300, HUG:2600, BEAT:420, LOOPS:4};   // the dance is 8 beats a phrase, LOOPS phrases, then the credits roll
// THE COOKIE DANCE: everyone lines up in the middle of the house (Joe and Alex in front), four phrases, each its own move; then the credits
function startCookieDance(){ kit.dance=true; kit.danceAt=time; kit.danceLeft=PARTY.BEAT*8*PARTY.LOOPS; paused=true; prompt.hidden=true; closeDialog();
  P.x=KIT.PARTY_AT.x+8; P.y=KIT.PARTY_AT.y+14; P.dir='down'; kit.alex={x:KIT.PARTY_AT.x-8,y:KIT.PARTY_AT.y+14}; kit.danceFrom={}; kit.notes=[]; kit.claps=[]; playMusic() }
// first, the taste test: Ethan (designated grill master) and Maureen (a very precise baker) try one. Everyone holds their breath.
const TASTE={WALK:1200, NERVOUS:2800, SPOT:{Ethan:{x:KIT.PARTY_AT.x-18,y:KIT.PARTY_AT.y-6}, Maureen:{x:KIT.PARTY_AT.x+18,y:KIT.PARTY_AT.y-6}}};
function startParty(){
  have.baked=true; save(); kit.party=false; kit.dance=false; sfx('ding'); P.x=KIT.PARTY_AT.x; P.y=KIT.PARTY_AT.y; P.dir='down';
  const A=CROWD.find(c=>c.name==='Alex'); kit.alex={x:A.x,y:A.y}; kit.hugT=0; kit.hugging=false; paused=true; prompt.hidden=true;
  kit.taste={phase:'walk', t:0}; kit.tasters={};
}
function tasteTick(dt){
  const k=kit.taste; if(!k)return; k.t+=dt; if(dlg.hidden)paused=true;   // nobody wanders off mid-taste-test
  for(const n of ['Ethan','Maureen']){const c=CROWD.find(c=>c.name===n), s=TASTE.SPOT[n], u=Math.min(1,k.t/TASTE.WALK); if(k.phase==='walk')kit.tasters[n]={x:c.x+(s.x-c.x)*u, y:c.y+(s.y-c.y)*u}}
  if(k.phase==='walk'&&k.t>=TASTE.WALK){ k.phase='talk'; say(KITCHEN.tasteBefore,()=>{ k.phase='nervous'; k.t=0 }) }
  if(k.phase==='nervous'){ if(Math.floor((k.t-dt)/180)!==Math.floor(k.t/180))sfx('beat');   // a little drumroll
    if(k.t>=TASTE.NERVOUS){ k.phase='verdict'; sfx('fanfare'); kit.party=true;
      for(let j=0;j<70;j++)kit.confetti.push({x:Math.random()*224,y:-Math.random()*120,v:.02+Math.random()*.04,c:['#e54b4b','#f4d35e','#4fbf73','#5fa8e8','#e54b7a','#ffffff'][j%6]});
      say(have.board?[...KITCHEN.tasteAfter.slice(0,2),...KITCHEN.tasteBoard,...KITCHEN.tasteAfter.slice(2)]:KITCHEN.tasteAfter,()=>{ kit.taste=null; kit.hugT=0; kit.hugging=true; paused=true }) } }
}
// while they chew: everyone else is sweating it
function drawTasteNerves(){
  const k=kit.taste; if(!k||k.phase!=='nervous')return;
  CROWD.forEach((c,i)=>{ if(c.name==='Ethan'||c.name==='Maureen'||(c.needs&&!have[c.needs]))return; const pos=(c.name==='Alex'&&kit.alex)?kit.alex:c, x=Math.round(pos.x)+5, y=Math.round(pos.y)-24+((Math.floor(time/200)+i)%2);
    ctx.fillStyle='#9fd2f0'; ctx.fillRect(x,y,2,3); ctx.fillRect(x+1,y-1,1,1) });                            // sweat drops
  {const x=Math.round(P.x)+6, y=Math.round(P.y)-26; ctx.fillStyle='#9fd2f0'; ctx.fillRect(x,y,2,3)}
}
// the little captions during the finale (the taste test, the hug): the same pop-up as the rest of the game, up top, clear of everything
let captionShown='';
function kitCaption(){
  const k=kit.taste, t=k&&k.phase==='nervous'?KITCHEN.tasteHush:(kit.hugging&&kit.hugT>PARTY.WALK)?KITCHEN.hug:'', el=$('caption');
  if(!t||scene!==SCENES.kitchen){ if(!el.hidden)el.hidden=true; captionShown=''; return }
  if(t!==captionShown){ $('captionWho').textContent=t===KITCHEN.hug?KITCHEN.place:KITCHEN.captionPlace; $('captionText').textContent=t; captionShown=t } el.hidden=false;
}
function partyTick(dt){
  if(!kit.hugging)return; kit.hugT+=dt; const A=CROWD.find(c=>c.name==='Alex'), u=Math.min(1,kit.hugT/PARTY.WALK), tx=KIT.PARTY_AT.x-8, ty=KIT.PARTY_AT.y+1;
  kit.alex={x:A.x+(tx-A.x)*u, y:A.y+(ty-A.y)*u};
  if(kit.hugT>PARTY.WALK&&!kit.hugSound){kit.hugSound=true; sfx('hug')}
  if(kit.hugT>PARTY.WALK+PARTY.HUG){ kit.hugging=false; kit.hugged=true; const lines=KITCHEN.party.map(([sp,t,face])=>[sp,t,face]); if(have.icecream)lines.splice(4,0,['Lars',KITCHEN.icecreamLine]);   // the ice cream Lars found on the roof
    say(lines,()=>{ kit.crownT=1600 }) }
}
// the line-up: two rows of everyone behind Joe and Alex, on the open floor between the island and the front door
function danceSpot(i){ const vis=CROWD.filter(c=>c.name!=='Alex'&&(!c.needs||have[c.needs])), k=vis.indexOf(CROWD[i]), A=KIT.PARTY_AT;
  if(CROWD[i].name==='Alex')return {x:A.x-8,y:A.y+14,row:0,col:3};
  const row=k%2, col=k>>1; return {x:A.x+(col-3)*22+(row?11:0)-(row?0:0), y:A.y-(row?14:0), row:row+1, col} }
// the dance itself, beat by beat. Phrase 1: everyone gathers, step-touch with claps, two hops, cookies up, a spin.
// Phrase 2: the wave, rolling across the rows, then cookies up. Phrase 3: the rows step opposite ways, cookies raised, spin.
// Phrase 4: a hop on every beat with cookies held high, Joe and Alex spinning, and a big finish.
function danceBeat(){ const t=(time-kit.danceAt)/PARTY.BEAT; return {t, phrase:Math.min(PARTY.LOOPS-1,Math.floor(t/8)), beat:Math.floor(t)%8, f:t%1} }
function danceMove(i){
  if(!kit.dance)return {dx:0,dy:kit.party&&!kit.hugging?-Math.abs(Math.sin(time/170+i*.8))*4:0,cookie:false,dir:null};
  const {t,phrase,beat,f}=danceBeat(), hop=-Math.sin(f*Math.PI)*6, sp=i>=0?danceSpot(i):{row:0,col:3.5};
  const spin=['left','up','right','down'][Math.floor(f*4)];
  if(phrase===1){   // the wave
    if(beat<6){ const ph=t%8-sp.col*.7-sp.row*.35; return {dx:0,dy:ph>0&&ph<1?-Math.sin(ph*Math.PI)*7:0,cookie:false,dir:'down'} }
    return {dx:0,dy:-2,cookie:true,dir:beat===7?spin:'down'} }
  if(phrase===2){ const way=sp.row%2?-1:1;   // the rows step opposite ways
    if(beat<4)return {dx:(beat%2?3:-3)*way,dy:0,cookie:beat>=2,dir:(beat%2?way>0?'right':'left':way>0?'left':'right')};
    if(beat<7)return {dx:0,dy:hop*.6,cookie:true,dir:'down'};
    return {dx:0,dy:-2,cookie:true,dir:spin} }
  if(phrase===3){   // the finale
    if(beat<7)return {dx:0,dy:hop,cookie:true,dir:i<0||CROWD[i].name==='Alex'?spin:'down'};
    return {dx:0,dy:-3,cookie:true,dir:'down'} }
  if(beat<2)return {dx:0,dy:0,cookie:false,dir:'down'};   // (walking into place)
  if(beat<4)return {dx:beat===2?-3:3,dy:0,cookie:false,dir:beat===2?'left':'right'};
  if(beat<6)return {dx:0,dy:hop,cookie:false,dir:'down'};
  if(beat===6)return {dx:0,dy:-2,cookie:true,dir:'down'};
  return {dx:0,dy:-2,cookie:true,dir:spin};   // spin!
}
// where someone stands right now: their spot at the party, walking into the line-up over the first two beats of the dance
function crowdPos(c,i){ const base=(c.name==='Alex'&&kit.alex)?kit.alex:(kit.tasters&&kit.tasters[c.name])||c;
  if(!kit.dance)return base; const to=danceSpot(i), from=kit.danceFrom[c.name]||(kit.danceFrom[c.name]={x:base.x,y:base.y}), u=Math.min(1,(time-kit.danceAt)/(PARTY.BEAT*1.6));
  return {x:from.x+(to.x-from.x)*u, y:from.y+(to.y-from.y)*u} }
// the dance's extras: claps that sparkle, music notes drifting up, colored lights sweeping the floor, confetti on every new phrase
function danceExtras(dt){
  if(!kit.dance)return; const {phrase,beat,f}=danceBeat(), key=phrase*8+beat;
  if(key!==kit.lastBeat){ kit.lastBeat=key;
    if(beat===0&&phrase>0||key===2){ const [cx]=kitCam(); for(let j=0;j<40;j++)kit.confetti.push({x:cx+Math.random()*VW,y:-Math.random()*60,v:.03+Math.random()*.04,c:['#e54b4b','#f4d35e','#4fbf73','#5fa8e8','#e54b7a','#ffffff'][j%6]}) }
    if(phrase===0&&(beat===2||beat===3)||phrase===2&&beat<2){ CROWD.forEach((c,i)=>{ if(c.needs&&!have[c.needs])return; const p=crowdPos(c,i); kit.claps.push({x:p.x,y:p.y-14,t:0}) }); kit.claps.push({x:P.x,y:P.y-14,t:0}) }
    if(Math.random()<.8)kit.notes.push({x:KIT.PARTY_AT.x-60+Math.random()*120,y:KIT.PARTY_AT.y+10,t:0,c:['#e54b7a','#5fa8e8','#f4d35e'][key%3]}) }
  for(const n of kit.notes){n.t+=dt; n.y-=dt*.02; n.x+=Math.sin(n.t/200)*.15} kit.notes=kit.notes.filter(n=>n.t<1800);
  for(const c of kit.claps)c.t+=dt; kit.claps=kit.claps.filter(c=>c.t<260);
}
function drawDanceExtras(){ if(!kit.dance)return; const F=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  for(const c of kit.claps){ const k=c.t/260, r=2+k*4; ctx.globalAlpha=1-k; for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])F('#fff6b0',c.x+dx*r,c.y+dy*r,1,1); ctx.globalAlpha=1 }
  for(const n of kit.notes){ ctx.globalAlpha=Math.max(0,1-n.t/1800); F(n.c,n.x,n.y,1.5,1.5); F(n.c,n.x+1,n.y-4,.5,4.5); F(n.c,n.x+1,n.y-4,2,.75); ctx.globalAlpha=1 }
}
function drawCookie(x,y){ const F=(c,dx,dy,w,h)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x)+dx,Math.round(y)+dy,w,h)};
  F('#c98a3a',-3,-2,6,4); F('#c98a3a',-2,-3,4,6); F('#5a3220',-1,-2,1,1); F('#5a3220',1,0,1,1); F('#5a3220',-2,1,1,1); F('#e0a85a',-2,-2,2,1);
  if(have.sprinkles){F('#e54b7a',0,-2,1,1); F('#5fa8e8',-1,0,1,1); F('#f4d35e',2,1,1,1)} }
// the camera (the house is wider than the screen)
function kitCam(){ const cam=(p,size,view)=>size<=view?Math.round((size-view)/2):Math.round(Math.max(0,Math.min(size-view,p-view/2))); return [cam(P.x,KIT.W,VW),cam(P.y,KIT.H,VH)] }
// THE COOKIE DANCE banner across the top of the screen: red with gold edges and bulbs that chase in time with the beat
function drawDanceBanner(){
  const [cx,cy]=kitCam(), t=KITCHEN.danceTitle, w=textW(t)*2+14, x=cx+Math.round((VW-w)/2), y=cy+4+Math.round(Math.sin(time/200)*1.5), F=(c,a,b,ww,hh)=>{ctx.fillStyle=c;ctx.fillRect(a,b,ww,hh)};
  F('rgba(0,0,0,.3)',x+1.5,y+1.5,w,15); F('#d4473c',x,y,w,15); F('#e8604a',x,y+1,w,1); F('#f4d35e',x,y,w,.75); F('#f4d35e',x,y+14.25,w,.75); F('#b0382f',x,y+12.5,w,1.5);
  const step=Math.floor((time-kit.danceAt)/(PARTY.BEAT/2));
  for(let k=0,b=x+1.5;b<x+w-1;b+=3,k++){ const on=(k+step)%3===0; F(on?'#fff6b0':'#a8762a',b,y+.75,1,.75); F(on?'#fff6b0':'#a8762a',b,y+13.5,1,.75) }
  ctx.save(); ctx.translate(x+7,y+3); ctx.scale(2,2); pixText(ctx,t,0,0,'#ffffff'); ctx.restore();
  for(let k=0;k<2;k++)drawCookie(x-8+k*(w+16),y+8+Math.sin(time/150+k)*3);
}
function drawHug(){
  if(!(kit.hugging&&kit.hugT>PARTY.WALK))return; const t=kit.hugT-PARTY.WALK, x=KIT.PARTY_AT.x-4, y=KIT.PARTY_AT.y-30-Math.min(10,t/60), s=1+Math.sin(t/120)*.15;
  const F=(c,dx,dy,w,h)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x+dx*s),Math.round(y+dy*s),Math.ceil(w*s),Math.ceil(h*s))};   // a big pink heart over the hug
  F('#e54b7a',-6,-4,5,4); F('#e54b7a',1,-4,5,4); F('#e54b7a',-7,-2,14,4); F('#e54b7a',-5,2,10,2); F('#e54b7a',-3,4,6,2); F('#e54b7a',-1,6,2,1); F('#ffb3c9',-5,-3,2,2);
  for(let k=0;k<5;k++){const ph=((t/900)+k*.2)%1; ctx.fillStyle=`rgba(229,75,122,${1-ph})`; const hx=x-20+k*10, hy=y+20-ph*30; ctx.fillRect(hx,hy,2,2); ctx.fillRect(hx+3,hy,2,2); ctx.fillRect(hx,hy+1,5,2); ctx.fillRect(hx+1,hy+3,3,1)}

}

// ---------- the house: the ground floor of a Vermont farmhouse, kitchen, dining room and living room in a row ----------
// Wider than the screen (it scrolls). Everything is painted at 2x (half-pixel steps) in the style of the real houses Alex sent:
// whitewashed shiplap and timber beams in the kitchen, a butcher-block island on a near-black base with the cooktop in it under a big
// steel-and-glass hood, cream cabinets with a soapstone top, a teal pantry cupboard, open shelves of pottery; then a long weathered
// dining table under an iron chandelier, a walnut hutch; then white walls, a black fireplace with a log niche, a pale sofa, dark
// wide-plank floors right through.
const kitBg=document.createElement('canvas'); kitBg.width=KIT.W; kitBg.height=KIT.H;
{ const g=kitBg.getContext('2d'); g.fillStyle='#ebe6da'; g.fillRect(0,0,KIT.W,KIT.FLOOR); g.fillStyle='#5e3a22'; g.fillRect(0,KIT.FLOOR,KIT.W,KIT.H-KIT.FLOOR) }   // (just a base: the real room is painted at 2x below)
kitBg._flat=true;
hdBg(kitBg,g=>{ const F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}; let sd=7; const r=()=>((sd=(sd*16807)%2147483647)/2147483647);
  const FL=KIT.FLOOR;
  // ---- the floor: wide reclaimed planks, every board its own brown, dark gaps, nail holes, a few worn spots ----
  F('#2e1c10',0,FL,KIT.W,KIT.H-FL);
  for(let y=FL;y<KIT.H;y+=6.5){ let x=-r()*60; while(x<KIT.W){ const L=30+r()*50, c=['#5e3a22','#6b4428','#54331d','#74492b','#4f301b','#66402a'][r()*6|0];
      F(c,x+.5,y+.5,L-.5,6); F('rgba(255,230,190,.07)',x+.5,y+.5,L-.5,.5); for(let k=0;k<4;k++)F('rgba(0,0,0,.12)',x+2+r()*(L-6),y+1.5+r()*4,4+r()*10,.5);
      F('#2a1a0e',x+2,y+3,.5,.5); F('#2a1a0e',x+L-3,y+3,.5,.5); x+=L } }
  // ---- the ceiling beam along the top and the posts ----
  const beam=(x,y,w,h)=>{ F('#6b4c32',x,y,w,h); F('#8a6a48',x,y,w,.5); F('#3f2c1c',x,y+h-.5,w,.5); for(let i=0;i<w*h/10;i++)F(r()<.5?'#5a3e28':'#7a5a3c',x+r()*w,y+r()*h,1+r()*4,.5) };
  // ---- KITCHEN walls: whitewashed horizontal shiplap ----
  F('#ebe6da',0,0,150,FL); for(let y=6;y<FL;y+=3){ F('#cfc8b8',0,y,150,.5); for(let i=0;i<6;i++)F('rgba(160,140,110,.10)',r()*150,y+.5+r()*2,6+r()*14,.5) }
  // ---- DINING + LIVING walls: white plaster, a crown moulding ----
  F('#f3f1ec',156,0,164,FL); for(let i=0;i<60;i++)F(r()<.5?'#ece9e2':'#f8f7f3',156+r()*164,6+r()*50,3+r()*8,.5); F('#e4e0d6',156,5,164,1.5); F('#ffffff',156,5,164,.5);
  F('#e4e0d6',0,FL-2,KIT.W,2); F('#ffffff',0,FL-2,KIT.W,.5);                                                          // baseboard
  beam(0,0,KIT.W,5); for(let x=0;x<KIT.W;x+=2.5)F(['#2f6b36','#3d8443','#2f6b36','#4d9a50'][(x/2.5|0)%4],x,5,2.5,1.5);   // the beam, with a pine garland along it
  beam(KIT.PIER.x,0,KIT.PIER.w,FL); beam(236,0,4,FL);                                                                    // posts between the rooms
  // ---- kitchen: built-in cubbies on the left (mugs, jars) ----
  F('#d9d2c2',4,8,20,48); F('#f3efe4',4,8,20,1); for(const y of [8,20,32,44]){ F('#f3efe4',4,y,20,1.5); F('#b9b1a0',4,y+1.5,20,.5) }
  for(const [x,y,c] of [[6,15,'#f7f5ef'],[10,15,'#f7f5ef'],[15,14,'#8a6a4a'],[19,15,'#f7f5ef'],[6,27,'#7a8a96'],[11,26,'#f7f5ef'],[16,27,'#c9a24a'],[6,39,'#f7f5ef'],[11,39,'#f7f5ef'],[17,38,'#4a5a4a'],[7,51,'#f2d49a']]){ F(c,x,y,3.5,4.5); F('rgba(255,255,255,.4)',x,y,1,4.5); F('rgba(0,0,0,.2)',x+3,y,.5,4.5) }
  // ---- cream cabinets with a soapstone top, the window over the sink ----
  F('#5d6466',26,37,62,4); F('#737b7d',26,37,62,.5); F('#41474a',26,40.5,62,.5);                                          // soapstone
  F('#e8e0cc',26,41,62,15); F('#d6ccb4',26,55,62,1); for(let x=26;x<88;x+=10.25){ F('#d6ccb4',x,41,.5,14); F('#f2ecdc',x+1,42.5,8.5,11); F('#e0d6c0',x+1,42.5,8.5,.5); F('#2b2b2f',x+4.5,44,1.5,.5) }   // shaker doors, black pulls
  F('#2e2620',26,56,62,2);                                                                                               // toe kick
  F('#ffffff',36,8,34,27); F('#cfe1f0',37.5,9.5,31,24); F('#eef4fa',37.5,26,31,7.5); for(let i=0;i<30;i++)F('#ffffff',37.5+r()*31,9.5+r()*16,.5,.5);   // the window: snow outside...
  for(const [tx,th] of [[42,10],[50,14],[58,9],[64,12]]){ F('#3d6a4a',tx,26-th*.6,3,th*.6); F('#2f5a3a',tx+1,26-th,1,th*.4) }   // ...and spruces on the hill
  F('#ffffff',52.75,9.5,.5,24); F('#ffffff',37.5,21,31,.5); F('#f2ead8',36.5,8.5,33,7); for(let y=10;y<15;y+=1.5)F('#e0d6c0',36.5,y,33,.5);   // muntins, a linen roman shade
  F('#9a9488',47,37.5,16,3); F('#7a756a',47.5,38,15,2); F('#c3c9d2',54.5,30,1,7.5); F('#c3c9d2',54.5,30,4,1); F('#e2e6ec',54.5,30,.5,7);   // the sink and a steel gooseneck
  F('#c98a3a',30,33.5,10,3.5); F('#e0a85a',31,33.5,8,1); F('#6a9a4a',32,32,2,2); F('#e8c04a',35,32,2,2); F('#4a7a3a',37,32.5,2,1.5);   // a wooden bowl of squash
  F('#6f6a60',78,29,6,8); F('#8a857a',78,29,2,8); F('#5a554c',79.5,28,3,1);                                               // a stoneware crock
  F('#c96a4a',72,33,3,4); F('#e0d4b4',72,33,3,1);                                                                         // a little clay bottle
  // ---- the pantry nook: open shelves of pottery over a teal cupboard ----
  F('#e3ddce',90,7,28,30); for(const y of [15,23,31]){ F('#f8f5ee',90,y,28,1.5); F('#c9c1ae',90,y+1.5,28,.5) }
  for(const [x,y,w,h,c] of [[92,10,3,5,'#7a3a2a'],[96,11,4,4,'#d6ccb4'],[101,10,3,5,'#c98a3a'],[106,11,3,4,'#8a5a34'],[111,10,4,5,'#b05a3a'],
                            [92,19,6,4,'#e8e2d4'],[99,19,5,4,'#3a4a6a'],[105,20,6,3,'#e8e2d4'],[112,19,4,4,'#8a6a4a'],
                            [92,27,8,4,'#a8763f'],[101,27,5,4,'#c9a66a'],[107,27,4,4,'#e8e2d4'],[112,26.5,4,4.5,'#c8322b']]){ F(c,x,y,w,h); F('rgba(255,255,255,.3)',x,y,.5,h); F('rgba(0,0,0,.2)',x+w-.5,y,.5,h) }
  F('#5d6466',88,37,30,3); F('#737b7d',88,37,30,.5);
  F('#3e7f92',88,40,30,16); F('#2f6878',88,55,30,1); for(const x of [89.5,103.5]){ F('#4a90a3',x,41.5,13,12.5); F('#367587',x,41.5,13,.5); F('#d9d2c2',x+11,46,.5,2) }   // teal doors, a little latch
  F('#2e2620',88,56,30,2);
  // ---- the fridge (the recipe card is on it) and the double wall oven ----
  F('#aeb5bf',120,6,14,50); F('#d2d7de',121,7,12,48); F('#e8ecf0',121,7,.5,48); F('#7d8694',133.5,6,.5,50); F('#9aa3b0',121,30,12,.5); F('#7d8694',122,12,.5,14); F('#7d8694',122,33,.5,14);
  F('#fffdf6',124,14,7,8); for(let y=16;y<21;y+=1.5)F('#d0605a',125,y,5,.5); F('#c8322b',127,13,1.5,1.5);                // the recipe card
  F('#f4d35e',129,24,2,2); F('#3d8ad6',124,37,2,2); F('#e54b7a',129,40,2,2);
  F('#aeb5bf',134,6,15,50); F('#c3c9d2',135,8,13,46); F('#e8ecf0',135,8,.5,46);
  for(const y of [12,32]){ F('#1d2026',136,y,11,14); F('#e2e6ec',136,y-1.5,11,.75); F('#2b2f38',137,y+1,9,12) }       // two oven doors, black glass (it glows when it's on: under())
  F('#7d8694',134,55.5,15,.5);
  // ---- dining room: a walnut hutch with glass doors, a pair of tall windows ----
  F('#6b4426',164,14,26,42); F('#8a5a34',164,14,26,1); F('#4f301b',164,55,26,1); F('#7a5232',163,13,28,1.5);
  F('#2b3a4a',166,17,10,16); F('#2b3a4a',178,17,10,16); F('#6b4426',170.75,17,.5,16); F('#6b4426',182.75,17,.5,16); F('#6b4426',166,24.75,22,.5);
  for(const [x,y] of [[167,19],[173,19],[179,19],[185,19],[167,27],[179,27]])F('#e8e2d4',x,y,2.5,4); F('rgba(255,255,255,.25)',166.5,17.5,2,6);
  F('#8a5a34',165,34,24,1.5); for(const x of [166,177.5]){ F('#7a4e2c',x,36,10.5,8); F('#6b4426',x+1,37,8.5,6); F('#c9a24a',x+4.5,39.5,1.5,.5) } for(const x of [166,177.5]){ F('#7a4e2c',x,45,10.5,9); F('#6b4426',x+1,46,8.5,7); F('#c9a24a',x+4.5,48.5,1.5,.5) }
  const tallWin=(x,y,w,h)=>{ F('#ffffff',x,y,w,h); F('#cfe1f0',x+1,y+1,w-2,h-2); F('#eef4fa',x+1,y+h*.65,w-2,h*.35-1); for(let i=0;i<6;i++)F('#ffffff',x+1+r()*(w-2),y+1+r()*(h-2),.5,.5); F('#ffffff',x+w/2-.25,y+1,.5,h-2); F('#ffffff',x+1,y+h/2,w-2,.5); F('#f2ead8',x,y,w,4); F('#e0d6c0',x,y+4,w,.5); F('rgba(0,0,0,.12)',x,y+h,w,.5) };
  tallWin(198,9,13,44); tallWin(216,9,13,44);
  // ---- living room: the chimney breast in white, a black fireplace, a niche of split logs, a panel of Kuba-style cloth above ----
  F('#f6f5f1',248,0,56,FL); F('#e9e6df',248,0,.5,FL); F('#dcd8cf',303.5,0,.5,FL); F('#ffffff',248.5,5,55,.5);
  F('#1d1d20',258,34,36,22); F('#2b2b30',260,36,32,20); F('#121214',262,38,28,18);                                      // the firebox (the fire itself: under())
  F('#3a2a1c',266,52,20,3); F('#5a3d26',268,51,16,2); F('#2b2b2b',264,55,24,1);                                          // logs on the grate
  F('#1a1a1c',251,26,5,30); for(let yy=27;yy<55;yy+=3)for(let xx=251.5;xx<255;xx+=2.5){ F('#8a6a44',xx,yy,2,2.5); F('#c9a878',xx+.5,yy+.5,1,1.5) }   // the log niche
  F('#2b2622',263,11,26,16); F('#c9b48a',264,12,24,14);
  for(let yy=12;yy<26;yy+=2)for(let xx=264;xx<288;xx+=2){ const k=((xx/2|0)+(yy/2|0)*3)%5; if(k<2)F(k?'#3a2a1c':'#7a4a2a',xx,yy,2,2) }   // geometric pattern in browns
  for(let x=263;x<289;x+=2)F(['#2f6b36','#3d8443'][(x/2|0)%2],x,10,2,1.5);                                             // a bit of garland over it
  F('#bdb7aa',254,56,44,3); F('#d6d1c4',254,56,44,.5);                                                                   // the stone hearth
  tallWin(307,10,10,42); F('#c9a24a',243,18,1,3); F('#fff3d0',242,16,3,2); F('#c9a24a',310,54,0,0);                    // a window, a brass sconce
  // ---- rugs ----
  { const x=30,y=63,w=56,h=9; F('#e8d7a8',x,y,w,h); F('#b8433a',x+1,y+1,w-2,.5); F('#b8433a',x+1,y+h-1.5,w-2,.5); for(let k=x+4;k<x+w-3;k+=6){ F('#b8433a',k,y+3,2,2); F('#d97a5a',k+.5,y+3.5,1,1); F('#5a7a4a',k+2.5,y+4,1.5,.5); F('#5a7a4a',k-1.5,y+4.5,1.5,.5) } }   // a floral runner at the sink
  { const x=158,y=86,w=78,h=40, C=['#d9806a','#e8d7b8','#6a8ab0','#b8433a','#2f3a4a']; F(C[1],x,y,w,h); F(C[0],x+2,y+2,w-4,h-4); F(C[1],x+4,y+4,w-8,h-8);
    for(let yy=y+6;yy<y+h-6;yy+=4)for(let xx=x+6;xx<x+w-6;xx+=4){ const k=((xx-x)/4+(yy-y)/4)%4|0; F(C[[0,2,3,4][k]],xx,yy,2,2) } for(let yy=y+1;yy<y+h;yy+=1.5){ F(C[1],x-1.5,yy,1.5,.5); F(C[1],x+w,yy,1.5,.5) } }   // a kilim under the table
  { const x=244,y=66,w=66,h=56; F('#c9bfae',x,y,w,h); F('#b5aa96',x+2,y+2,w-4,h-4); for(let i=0;i<120;i++)F(r()<.5?'#c9bfae':'#a89c88',x+3+r()*(w-6),y+3+r()*(h-6),1.5,.5) }   // a wool rug in the living room
  // ---- the front wall at the bottom, the door out ----
  F('#3f2c1c',0,KIT.H-6,KIT.W,6); F('#6b4c32',0,KIT.H-6,KIT.W,1); F('#2e1c10',KIT.DOOR.x,KIT.H-6,KIT.DOOR.w,6); F('#b08f5a',KIT.DOOR.x+2,KIT.H-12,KIT.DOOR.w-4,6); for(let x=KIT.DOOR.x+3;x<KIT.DOOR.x+KIT.DOOR.w-3;x+=1.5)F('#9a7a48',x,KIT.H-11,.5,4);   // a coir mat
  F('#5a3a22',8,KIT.H-14,26,6); F('#7a5232',8,KIT.H-14,26,1); for(const [x,c] of [[12,'#3b2a1e'],[18,'#5a4030'],[25,'#2b2b33']]){ F(c,x,KIT.H-19,4,5); F(c,x,KIT.H-15,5,1.5) }   // a bench by the door, boots under it
});
// the island: butcher block on a near-black base, the gas cooktop set into it, a copper kettle, a vase of thistles, the mixing bowl
function drawIsland(){ const {x,y,w,h}=KIT.ISLAND, F=(c,a,b,ww,hh)=>{ctx.fillStyle=c;ctx.fillRect(a,b,ww,hh)};
  F('rgba(0,0,0,.25)',x+1,y+h,w,1.5);
  F('#232a33',x+1,y+9,w-2,h-9); F('#2d3540',x+1,y+9,w-2,.5); for(let k=x+3;k<x+w-3;k+=15){ F('#1b2129',k,y+11,13,7.5); F('#2d3540',k,y+11,13,.5) }   // the base: panelled, nearly black
  F('#c98f55',x,y,w,9.5); for(let k=x;k<x+w;k+=3.5)F(((k-x)/3.5|0)%2?'#bf8449':'#d39a5f',k,y+.5,3.5,8); F('#e0ae74',x,y,w,.5); F('#9a6638',x,y+9,w,.75);   // butcher-block top, the edge in shade
  const cx=x+22; F('#1b1b1f',cx,y+1.5,20,6); for(const k of [cx+1.5,cx+11]){ F('#2e2e34',k,y+2.5,7.5,4); F('#45454c',k+2,y+3.5,3.5,2); F('#6a6a72',k+3,y+4,1.5,1) }   // cooktop, grates
  F('#b8733a',cx+13,y+1,4.5,3.5); F('#d99a5a',cx+13,y+1,2,1.5); F('#8a5522',cx+17,y+2,1.5,1); F('#8a5522',cx+14,y,2.5,.75);   // a copper kettle
  F('#5a4a3e',x+5,y+1,5,6); F('#8a7a6a',x+5,y+2.5,5,1); F('#3a2e24',x+5,y+6,5,1); for(const [dx,dy] of [[6,-3],[8,-4],[5,-2],[9,-2],[7,-1]])F('#7a8aa8',x+dx,y+dy,1,1); F('#5a6a5a',x+7,y-2,.5,3);   // a stoneware vase of blue thistles
  F('#f6f4ee',x+47,y+1,12,6); F('#3a5f9e',x+47,y+3,12,.75); F('#dedad0',x+48,y+6,10,1); F('#d8b46a',x+49,y,8,2); F('#c9975e',x+56,y-1,1,3);   // the mixing bowl of dough, a wooden spoon
  if(have.board){ drawBoard(ctx,x+26,y+11,22,7,have.boardPattern||[0,1,2,1,0],1) }
}
// bentwood stools along the island, like the photo: black hoops
function drawStool(sx){ const y=KIT.ISLAND.y+KIT.ISLAND.h+6, F=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
  F('rgba(0,0,0,.2)',sx-3,y,7,1); F('#1d1d20',sx-2.5,y-7,6,2); F('#2b2b30',sx-2.5,y-7,6,.5); F('#1d1d20',sx-2.5,y-5,.75,5); F('#1d1d20',sx+2.75,y-5,.75,5); F('#1d1d20',sx-1.5,y-2.5,4,.5);
  F('#1d1d20',sx-3,y-12,.75,5.5); F('#1d1d20',sx+3.25,y-12,.75,5.5); F('#1d1d20',sx-3,y-12.5,7,.75) }
// the long dining table: weathered grey-brown boards, carved dark chairs round it
function drawDiningChair(cx,cy,back){ const F=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
  F('rgba(0,0,0,.2)',cx-3,cy,7,1); F('#3f2a1c',cx-3,cy-6,7,2.5); F('#5a3d28',cx-3,cy-6,7,.5); F('#3f2a1c',cx-3,cy-3.5,1,3.5); F('#3f2a1c',cx+3,cy-3.5,1,3.5);
  if(back){ F('#3f2a1c',cx-3,cy-13,1,7); F('#3f2a1c',cx+3,cy-13,1,7); F('#4a3424',cx-3.5,cy-13.5,8,2.5); F('#6b4c34',cx-3.5,cy-13.5,8,.5); F('#4a3424',cx-1.5,cy-10,4,1) } }
function drawDiningTable(){ const {x,y,w,h}=KIT.TABLE, F=(c,a,b,ww,hh)=>{ctx.fillStyle=c;ctx.fillRect(a,b,ww,hh)};
  F('rgba(0,0,0,.22)',x+2,y+h+1,w-2,1.5);
  F('#5a4a3c',x+3,y+h-4,2.5,6); F('#5a4a3c',x+w-5.5,y+h-4,2.5,6);
  F('#8f8170',x,y,w,h-3); for(let k=y;k<y+h-3;k+=3.25)F(((k-y)/3.25|0)%2?'#857766':'#998b78',x,k,w,3); F('#aa9c88',x,y,w,.5); F('#6a5c4c',x,y+h-3,w,1.5);   // the top: long boards, weathered
  for(let i=0;i<10;i++)F('rgba(60,45,30,.2)',x+((i*37)%w),y+1+((i*11)%(h-5)),3,.5);
  if(!have.baked){ F('#fffdf6',x+24,y+4,10,5); F('#e8e2d6',x+24,y+8.5,10,.5); F('#c98a5a',x+26,y+5,2,2); F('#c98a5a',x+30,y+6,2,2) }   // a plate of (empty) promise
  else for(const [cx,cy] of [[x+22,y+3],[x+27,y+3],[x+24,y+6],[x+30,y+6],[x+34,y+4],[x+26,y+8]]){ F('#c98a3a',cx,cy,3.5,2.5); F('#e0a85a',cx,cy,2,.75); F('#5a3220',cx+2,cy+1,.75,.75); if(have.sprinkles)F('#e54b7a',cx+1,cy+1.5,.75,.75) }   // a pile of the real thing
  F('#e8e2d4',x+6,y+3,4,4); F('#f8f5ee',x+6.5,y+3.5,3,3); F('#e8e2d4',x+w-10,y+3,4,4); F('#f8f5ee',x+w-9.5,y+3.5,3,3);   // two place settings
  F('#d9c9a8',x+42,y+2,5,7); F('#7a3a6a',x+43,y-1,1.5,3); F('#c95a8a',x+44.5,y-2,1.5,3); F('#4a7a3a',x+43.5,y+1,1,2);    // a vase of flowers
  if(have.icecream){ F('#f7f2e6',x+12,y+2,4,5); F('#9a5a2a',x+12,y+4,4,1.5); F('#3f7a45',x+13.5,y+1,1,1.5) }          // the Maple Rosemary pint
}
// the living room: the back of a pale sofa (it faces the fire), a long wood console behind it, a coffee table in front of the fire
function drawSofa(){ const {x,y,w,h}=KIT.SOFA, F=(c,a,b,ww,hh)=>{ctx.fillStyle=c;ctx.fillRect(a,b,ww,hh)};
  F('rgba(0,0,0,.2)',x+1,y+h+6,w,1.5);
  F('#c9c9c3',x,y,w,8); for(let k=x+1;k<x+w-1;k+=13)F('#d8d8d2',k,y+1,12,6); F('#e4e4de',x,y,w,.5);                   // seat cushions, seen from above
  F('#bdbdb6',x-3,y-1,4,h-1); F('#bdbdb6',x+w-1,y-1,4,h-1); F('#d0d0ca',x-3,y-1,4,.5); F('#d0d0ca',x+w-1,y-1,4,.5);     // the arms
  F('#d2d2cc',x,y+8,w,h-8); F('#b8b8b2',x,y+h-1,w,1); F('#e0e0da',x,y+8,w,.5);                                          // its back, toward you
  F('#efe8d8',x+w-14,y+8.5,10,3); F('#e0d6c0',x+w-14,y+11,10,.5);                                                       // a knit throw over the back
  F('#a07a52',x+6,y+h+1,w-12,5); F('#b88e62',x+6,y+h+1,w-12,.75); F('#7a5a3a',x+6,y+h+5.5,w-12,.5); for(let k=x+8;k<x+w-8;k+=10.5)F('#8a6a44',k,y+h+2,.5,3.5);   // the console
  F('#f3f1ec',x+12,y+h-1,4,2.5); F('#2b2b2f',x+20,y+h-.5,6,1.5); F('#c84a3a',x+20,y+h-1.5,6,1);                         // a white vase, books
}
function drawCoffeeTable(){ const F=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)}, x=262, y=74;
  F('rgba(0,0,0,.2)',x+1,y+8,28,1); F('#6b4c34',x,y,28,7); F('#8a6a48',x,y,28,.75); F('#4f3624',x,y+6.5,28,.75); F('#2b2b2f',x+4,y+2,8,3); F('#f3f1ec',x+18,y+1.5,3,3); F('#c9a24a',x+23,y+2.5,2,2) }
// a fiddle-leaf fig in a basket
function drawFig(){ const F=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)}, x=243, y=84;
  F('rgba(0,0,0,.2)',x-4,y,9,1); F('#b8955a',x-3.5,y-5,7,5); for(let k=x-3;k<x+3.5;k+=1.5)F('#9a7a48',k,y-5,.5,5); F('#6b4a2f',x-.25,y-12,.5,7);
  for(const [dx,dy,c] of [[-5,-14,'#3d7a3a'],[1,-16,'#4f8f45'],[-3,-19,'#4f8f45'],[2,-21,'#3d7a3a'],[-4,-23,'#5fa050'],[0,-25,'#4f8f45'],[3,-13,'#5fa050'],[-6,-18,'#3d7a3a']]){ F(c,x+dx,y+dy,4,3); F('rgba(255,255,255,.18)',x+dx,y+dy,2,1); F('rgba(0,0,0,.2)',x+dx+1,y+dy+2.5,3,.5) } }
// the Christmas tree in the corner of the living room
function drawHouseTree(){ const {x,y}=KIT.TREE, F=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
  F('rgba(0,0,0,.22)',x-9,y,18,1.5);
  const t=hdConifer(18,34,{cols:['#0f2a1a','#173a24','#1f4a2c','#2f6038','#4a7d4a'],tiers:6}); ctx.drawImage(t,x-9,y-34,18,34);
  for(let i=0;i<5;i++)F('#e9e3d0',x-6+i*1.5,y-26+i*5,10-i*2+i*1.5,.5);
  const tw=(time/350|0);
  [[-3,-24,'#e54b4b'],[3,-21,'#3d8ad6'],[-5,-16,'#f4d35e'],[4,-13,'#e54b7a'],[-1,-10,'#ffffff'],[-6,-8,'#3d8ad6'],[5,-7,'#f4d35e'],[0,-18,'#e54b4b'],[2,-28,'#f4d35e']].forEach(([dx,dy,c],i)=>{ F((tw+i)%4?c:'#fff6c8',x+dx,y+dy,1.5,1.5) });
  F('#f4d35e',x-1,y-36,2.5,2.5); F('#fff3a8',x-.5,y-35.5,1,1);
  F('#c8322b',x-11,y-4,7,5); F('#f4d35e',x-8,y-4,1,5); F('#3d6fb0',x+3,y-3,7,4.5); F('#efe2c4',x+6,y-3,1,4.5); F('#4fbf73',x-3,y-2,5,3); F('#ffffff',x-1,y-2,1,3) }
// things hanging from the ceiling: drawn over everyone (the steel-and-glass hood over the island, white pendants, the dining chandelier)
function drawKitchenCeiling(){ const F=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
  const hx=KIT.ISLAND.x+18, hy=KIT.ISLAND.y-13;
  F('#1d1d20',hx+3,0,.75,hy); F('#1d1d20',hx+24,0,.75,hy);
  F('rgba(200,215,225,.55)',hx+2,hy,24,6); F('#1d1d20',hx+1,hy,26,.75); for(const k of [hx+1,hx+9,hx+18,hx+26.25])F('#1d1d20',k,hy,.75,6);   // glass panels in a black iron frame
  F('#aeb5bf',hx,hy+6,28,4); F('#e2e6ec',hx,hy+6,28,.75); F('#7d8694',hx,hy+9.5,28,.5); F('#1d1d20',hx-.5,hy+5.5,1,5); F('#1d1d20',hx+27.5,hy+5.5,1,5);   // the steel hood
  for(const px of [30,96]){ F('#2b2b2f',px,0,.5,11); F('#f6f6f2',px-3,11,6.5,3); F('#ffffff',px-3,11,6.5,.75); F('#d8d8d2',px-3,13.5,6.5,.5); F('#fff3c8',px-1.5,14,3.5,.75) }   // white enamel pendants
  const cx=197, cy=70; F('#1d1d20',cx,0,.5,cy-4); F('#1d1d20',cx-12,cy,24,.75);
  for(const k of [-12,-6,6,12]){ F('#1d1d20',cx+k-.25,cy-3,.5,3); F('#f6f6f2',cx+k-1.5,cy-5.5,3,2.5); F('#fff3c8',cx+k-1,cy-3.5,2,.5) } F('#1d1d20',cx-6,cy-4,12,.5);   // the iron chandelier
}
SCENES.kitchen={ place:KITCHEN.place, music:()=>kit.dance?'jingle':'kitchen',
  w:KIT.W, h:KIT.H, bounds:R(4,62,312,99), bg:kitBg, triggers:KIT_TRIGGERS,
  dynTrigger(){ const c=crowdNear(); if(!c)return null; const f=crowdFace(c.name); return {label:'Talk to '+f.speaker, btn:'Talk', act:()=>showDialog({place:KITCHEN.place,speaker:f.speaker,face:f.face,pages:[KITCHEN.crowd[c.name]],actions:[CLOSE]})} },
  ambient(dt){ bakeTick(dt); tasteTick(dt); partyTick(dt); danceExtras(dt);
    for(const p of kit.confetti){p.y+=p.v*dt; p.x+=Math.sin((time+p.y*30)/400)*.2; if(p.y>KIT.H+4){ if(kit.party&&kit.confetti.length<140){p.y=-4; p.x=kitCam()[0]+Math.random()*VW} else p.dead=true }}
    kit.confetti=kit.confetti.filter(p=>!p.dead);
    if(kit.crownT>0){ paused=true; prompt.hidden=true; kit.crownT-=dt; if(kit.crownT<=0){ have.crown=true; save(); sfx('crown'); startCookieDance() } }
    if(kit.dance&&kit.danceLeft>0){ paused=true; prompt.hidden=true; kit.danceLeft-=dt; if(kit.danceLeft<=0){ kit.dance=false; stopMusic(); finalNote() } } },   // the dance plays out (nobody can wander off), THEN the credits
  drawPlayer(x,y){ const m=danceMove(-1); if(kit.dance&&m.dir)P.dir=m.dir; const X=x+m.dx, Y=y+m.dy; drawPlayer(X,Y);
    if(kit.crownT>0){const t=Math.min(1,(1-kit.crownT/1600)*1.4); drawCrown(X,Y-25-(1-t)*60)} else if(have.crown)drawCrown(X,Y-25);
    if(m.cookie)drawCookie(X+7,Y-20) },
  solids:[R(KIT.ISLAND.x,KIT.ISLAND.y+6,KIT.ISLAND.w,KIT.ISLAND.h-6), R(4,58,114,6), R(118,58,32,4), R(KIT.PIER.x,58,KIT.PIER.w,18),   // the island, the counters, the fridge and oven, the wall between the rooms
    R(KIT.TABLE.x,KIT.TABLE.y+4,KIT.TABLE.w,KIT.TABLE.h-2), R(164,58,26,4), R(250,58,52,6),                                             // the dining table, the hutch, the hearth
    R(KIT.SOFA.x-3,KIT.SOFA.y+2,KIT.SOFA.w+6,KIT.SOFA.h+5), R(262,76,28,6), R(239,80,8,5), R(KIT.TREE.x-8,KIT.TREE.y-6,16,6), R(8,KIT.H-16,26,6)],   // the sofa and console, the coffee table, the fig, the tree, the bench
  entries:{start:{x:198,y:146,dir:'up'}, fromDoor:{x:198,y:146,dir:'up'}},
  leave(){ stopMusic(); $('caption').hidden=true },
  enter(){ kit.party=!!have.baked; kit.dance=false; kit.danceLeft=0; if(have.baked)kit.alex={x:KIT.PARTY_AT.x-8,y:KIT.PARTY_AT.y+1} },   // (the dance only happens once, right before the credits)
  ents(list){
    list.push({y:KIT.ISLAND.y+KIT.ISLAND.h,draw:drawIsland});
    for(const sx of [44,56,68])list.push({y:KIT.ISLAND.y+KIT.ISLAND.h+6,draw:()=>drawStool(sx)});
    for(const cx of [176,190,204,218])list.push({y:KIT.TABLE.y+1,draw:()=>drawDiningChair(cx,KIT.TABLE.y+1,true)},{y:KIT.TABLE.y+KIT.TABLE.h+5,draw:()=>drawDiningChair(cx,KIT.TABLE.y+KIT.TABLE.h+5,true)});
    list.push({y:KIT.TABLE.y+KIT.TABLE.h,draw:drawDiningTable},{y:KIT.SOFA.y+KIT.SOFA.h+6,draw:drawSofa},{y:82,draw:drawCoffeeTable},{y:84,draw:drawFig},{y:KIT.TREE.y,draw:drawHouseTree});
    list.push({y:76,draw:()=>{ const F=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)}, x=KIT.PIER.x;   // the stub of wall between kitchen and dining room
      F('#ebe6da',x,58,KIT.PIER.w,18); F('#f8f5ee',x,58,KIT.PIER.w,1.5); F('#d6cfbf',x+KIT.PIER.w-1,59.5,1,16.5); F('#e4e0d6',x,74,KIT.PIER.w,2) }});
    if(allIn()||have.baked)CROWD.forEach((c,i)=>{ if(c.needs&&!have[c.needs])return; const pos=crowdPos(c,i);
      if(kit.taste&&kit.tasters&&kit.tasters[c.name]&&kit.taste.phase!=='walk'){const chew=kit.taste.phase==='nervous'&&Math.floor(time/160)%2; list.push({y:pos.y,draw:()=>{c.draw(pos.x,pos.y,'down'); if(c.name==='Ethan')drawEthan(pos.x,pos.y,'down',chew); else drawMaureen(pos.x,pos.y,'down',chew); drawCookie(pos.x+6,pos.y-12)}}); return}
      list.push({y:pos.y,draw:()=>{const m=danceMove(i); c.draw(pos.x+m.dx,pos.y+m.dy,m.dir); if(m.cookie)drawCookie(pos.x+m.dx+7,pos.y+m.dy-21)}}) })},
  under(){ const F=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    // the wall oven: on, a warm glow behind the black glass
    const f=.45+.15*Math.sin(time/300)+.06*Math.sin(time/77); F(`rgba(255,140,40,${f})`,137,13,9,12); F(`rgba(255,200,90,${f*.6})`,138,16,7,6); F('#3a3226',138,21,7,1.5);
    // the fire: flickering tongues in the black firebox, embers
    const t=time/110; for(let k=0;k<12;k++){const h=5+3*Math.abs(Math.sin(t*.7+k*1.9))+2*Math.sin(t*1.3+k), x=265+k*1.75;
      F('#e8642a',x,52-h,1.75,h); F('#f4a03a',x,52-h+2,1.75,Math.max(0,h-2)); if(h>6)F('#ffe08a',x+.5,49,.75,2)}
    F(Math.floor(time/200)%2?'#ff8a3a':'#c8322b',268,53.5,1,.75); F('#ff8a3a',279,53,1,.75);
  },
  over(){ drawKitchenCeiling();
    for(const p of kit.confetti){ctx.fillStyle=p.c; ctx.fillRect(p.x,p.y,1.5,1.5)}
    if(allIn()&&!have.baked&&!bake.open&&!kit.taste&&!paused)drawExitMark(BAKE_MARK);   // a bouncing BAKE arrow over the mixing bowl once everything's in
    drawHug(); drawTasteNerves(); drawDanceExtras(); kitCaption(); if(kit.dance)drawDanceBanner() },
};
