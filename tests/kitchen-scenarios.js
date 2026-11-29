// Plays the baking finale and the wardrobe. Run: node tests/kitchen-scenarios.js
const {chromium}=require('playwright');const path=require('path');(async()=>{
const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const URL='file://'+path.resolve(__dirname,'../index.html');
const helpers=()=>{window.T={
  btns:()=>[...$('dbtns').querySelectorAll('button')].map(b=>b.textContent),
  click:t=>[...$('dbtns').querySelectorAll('button')].find(b=>b.textContent===t).click(),
  through:()=>{const seen=[]; for(let i=0;i<40&&!dlg.hidden;i++){const bs=T.btns(); if(bs.includes('Play again'))break; seen.push($('dspeaker').textContent+': '+$('dtext').textContent); [...$('dbtns').querySelectorAll('button')][0].click()} return seen},
  run:n=>{for(let i=0;i<n;i++)update(16.7)},
  tick:ms=>{for(let t=0;t<ms;t+=16.7)SCENES.kitchen.ambient(16.7)},
  solve:()=>{ for(const k of bake.order)if(bake.pile.includes(k))bakePlace(k); bakePress() },
}};
const fresh=async(st)=>{await p.goto(URL);await p.evaluate(s=>{localStorage.clear(); if(s)localStorage.setItem('cookie-quest-v1',JSON.stringify(s))},st);await p.reload();await p.click('#startBtn'); await p.evaluate(()=>skipWelcome());await p.evaluate(helpers)};
const R=[];const ok=(n,c,x='')=>R.push((c?'PASS ':'FAIL ')+n+(x?'  ('+x+')':''));
const ALL={farm:1,mill:1,city:1,fargo:1,golf:1};
// A. not everything yet: no crowd, recipe card says what's missing
await fresh({farm:1});
let r=await p.evaluate(()=>{goTo('kitchen','fromDoor'); T.run(40); const crowd=!!crowdNear(); P.x=KIT.BAKE_AT.x;P.y=KIT.BAKE_AT.y; update(16.7); action(); return {crowd,msg:$('dtext').textContent}});
ok('A missing ingredients: the card lists them, nobody is over yet',r.msg.includes('Flour')&&!r.crowd,r.msg);
// B. everything: the whole crew is in the kitchen
await fresh(ALL);
r=await p.evaluate(()=>{goTo('kitchen','fromDoor'); T.run(40); const K=CROWD.find(c=>c.name==='Keelan'); P.x=K.x;P.y=K.y+8; update(16.7); const lbl=prompt.textContent; action(); const sp=$('dspeaker').textContent; T.through(); return {lbl,sp,n:CROWD.length}});
ok('B everyone came over (and you can talk to them)',r.lbl==='Talk to Keelan'&&r.sp==='Keelan'&&r.n>=10,r.lbl);
r=await p.evaluate(()=>{P.x=KIT.BAKE_AT.x;P.y=KIT.BAKE_AT.y; update(16.7); action(); const pages=[]; while(T.btns().includes('Next')){pages.push($('dtext').textContent);T.click('Next')} T.click("Let's bake");
  return {pages,open:!$('bake').hidden,step:$('bakeStep').textContent}});
ok('B Let\'s bake opens the recipe card: nothing placed yet',r.open&&r.step.startsWith('0 of'),r.step);
// the BAKE arrow over the counter shows once everything's in, and goes away while baking
await p.evaluate(()=>{closeBake(); window.marks=[]; const d=drawExitMark; window.drawExitMark=m=>{marks.push(m.text||'EXIT'); d(m)}});
r=await p.evaluate(async()=>{const w=ms=>new Promise(res=>setTimeout(res,ms)); marks.length=0; await w(200); const idle=marks.includes('BAKE'); openBake(); await w(50); marks.length=0; await w(200); const baking=marks.includes('BAKE'); return {idle,baking}});
ok('B a bouncing BAKE arrow points at the counter (and hides while you bake)',r.idle&&!r.baking,JSON.stringify(r));
// C. the recipe in order: shuffled, tap to place, tap to take back, check locks the right ones and hints at the first wrong spot
r=await p.evaluate(()=>{ const out={}; closeBake(); openBake(); out.n=bake.order.length; out.shuffled=bake.pile.join()!==bake.order.join(); out.cards=$('bakePile').children.length;
  out.btnOff=$('bakeBtn').disabled; const first=$('bakePile').children[0]; const k0=first.dataset.k; first.click(); out.placed=bake.slots[0]===k0&&!bake.pile.includes(k0);
  document.querySelector('#bakeSlots .bslot').click(); out.back=bake.slots[0]===null&&bake.pile.includes(k0);
  // put the first two the wrong way round, the rest right
  const o=bake.order; bakePlace(o[1]); bakePlace(o[0]); for(const k of o.slice(2))bakePlace(k); out.full=!$('bakeBtn').disabled; bakePress();
  out.locked=bake.locked.filter(Boolean).length; out.msg=$('bakeMsg').textContent; out.nudge=KITCHEN.recipe[0].nudge; out.allRight=KITCHEN.allRight; out.back2=bake.pile.length===2; out.step=$('bakeStep').textContent;
  bakePlace(o[0]); bakePlace(o[1]); bakePress(); out.ready=bake.state; out.ok=$('bakeMsg').textContent; return out});
ok('C the steps come shuffled as cards; Check waits until every spot is filled',r.n===8&&r.shuffled&&r.cards===8&&r.btnOff&&r.full,JSON.stringify(r));
ok('C tap a card to put it in the next spot, tap it on the card to take it back',r.placed&&r.back);
ok('C checking locks the right ones, sends the wrong ones back, and Alex hints at the first wrong spot',r.locked===6&&r.back2&&r.msg.includes('6 in the right spot')&&r.msg.includes(r.nudge)&&r.step.startsWith('6 of 8'),r.msg);
ok('C all eight in order: into the oven',r.ready==='ready'&&r.ok===r.allRight,r.ok);
// D. the oven: the timer runs up to 10:00 by itself, ding, golden brown
r=await p.evaluate(()=>{ bakePress(); const going=bake.state, btnOff=$('bakeBtn').disabled; T.tick(BAKE.OVEN_MS/2); const mid=$('bakeStep').textContent; T.tick(BAKE.OVEN_MS/2+100); return {going,btnOff,mid,end:$('bakeStep').textContent,state:bake.state,msg:$('bakeMsg').textContent} });
ok('D in the oven the timer runs to 10:00 on its own, then golden brown',r.going==='oven'&&r.btnOff&&r.mid>'04:00'&&r.end==='10:00'&&r.state==='done'&&r.msg.includes('PERFECT'),JSON.stringify(r));
// E. party: everyone talks, Joe gets the crown, the note
r=await p.evaluate(()=>{bakePress(); const closed0=$('bake').hidden, partyEarly=kit.party; T.tick(TASTE.WALK+60); const E=kit.tasters.Ethan, at=Math.hypot(E.x-TASTE.SPOT.Ethan.x,E.y-TASTE.SPOT.Ethan.y);
  const before=T.through(); T.tick(TASTE.NERVOUS/2); draw(); const nervous=kit.taste&&kit.taste.phase, hugEarly=kit.hugging;
  const cap=$('caption'), cr=cap.getBoundingClientRect(), gr=$('game').getBoundingClientRect(), capOk=!cap.hidden&&$('captionText').textContent===KITCHEN.tasteHush&&cr.top>=gr.top-2&&cr.bottom<gr.top+gr.height*.45&&cr.left>=gr.left&&cr.right<=gr.right&&exitsHere().length===0; T.tick(TASTE.NERVOUS/2+60); const after=T.through();
  return {closed0,partyEarly,at,before,nervous,hugEarly,after,capOk,party:kit.party,hugging:kit.hugging}});
ok('E first, Ethan and Maureen step up to taste one (Ethan: designated grill master)',r.closed0&&!r.partyEarly&&r.at<2&&r.before.some(l=>l.startsWith('Ethan:')&&l.includes('grill master'))&&r.before.some(l=>l.startsWith('Maureen:')),r.before[0]);
ok('E the caption while they chew is a pop-up up top, fully on screen, no EXIT arrow under it',r.capOk);
ok('E everyone holds their breath while they chew... then they love them',r.nervous==='nervous'&&!r.hugEarly&&r.after.some(l=>l.startsWith('Maureen:'))&&r.after.some(l=>l.startsWith('Ethan:'))&&r.party&&r.hugging,r.after.join(' / ').slice(0,120));
r=await p.evaluate(()=>{const party=kit.party, closed=$('bake').hidden; const A=CROWD.find(c=>c.name==='Alex'); const start={x:A.x,y:A.y}; T.tick(PARTY.WALK+400); const near=Math.hypot(kit.alex.x-P.x,kit.alex.y-P.y), hugging=kit.hugging, noDlg=dlg.hidden; T.tick(PARTY.HUG+200);
  const lines=T.through(); T.tick(1700); const dance=kit.dance, still=paused&&exitsHere().length===0, endingEarly=!$('ending').hidden; T.tick(PARTY.BEAT*8*PARTY.LOOPS-500); const stillDancing=kit.dance&&$('ending').hidden; T.tick(700);
  return {pa:KIT.PARTY_AT,party,closed,start,near,hugging,noDlg,lines,dance,still,endingEarly,stillDancing,crown:!!have.crown,baked:!!have.baked,ending:!$('ending').hidden,credits:!$('credits').hidden,after:kit.dance}});
ok('E Alex walks over and hugs Joe first',r.hugging&&r.noDlg&&r.near<10&&Math.hypot(r.start.x-r.pa.x,r.start.y-r.pa.y)>30,'gap '+r.near.toFixed(1));
ok('E party: everyone has a line, and they bounce',r.party&&r.closed&&['Alex','Keelan','Lil Q','Lars','John','Margie','Jack'].every(n=>r.lines.some(l=>l.startsWith(n+':'))),r.lines.length+' lines');
ok('E Joe gets a crown, everyone does THE COOKIE DANCE (Joe can\'t wander off, no EXIT), all the way through, THEN the credits roll',r.dance&&r.still&&!r.endingEarly&&r.stillDancing&&r.crown&&r.baked&&r.ending&&r.credits&&!r.after,JSON.stringify({dance:r.dance,still:r.still,endingEarly:r.endingEarly,stillDancing:r.stillDancing,ending:r.ending}));
r=await p.evaluate(()=>{const names=[...document.querySelectorAll('.crow b')].map(b=>b.textContent); $('endSkip').click(); const stats=$('ecard').textContent; $('endNext').click(); const album=$('ecard').querySelector('small').textContent, cv=!!$('ecard').querySelector('.polaroid canvas');
  for(let i=0;i<PHOTO_IDS.length-1;i++)$('ecard').querySelectorAll('.pnav button')[1].click(); const last=$('ecard').querySelector('.polaroid p').textContent; $('endNext').click(); const note=$('ecard').textContent, again=[...$('ecard').querySelectorAll('button')].some(b=>b.textContent==='Play again'), keep=$('endNext').textContent;
  return {names,stats,album,cv,last,note,again,keep,cap:ENDING.photos.kitchen}});
ok('E credits list the whole cast (no Jackie if Joe never met her)',r.names.includes('Joe')&&r.names.includes('Logan')&&r.names.includes('Lil Q')&&!r.names.includes('Jackie'),r.names.length+' names');
ok('E then Joe\'s stats, with secrets found',r.stats.includes('Birkie time')&&r.stats.includes('Secrets found'),r.stats.slice(0,80));
ok('E then the photo album (seven photos), then Alex\'s note with Play again',r.album.includes('album')&&r.cv&&r.last===r.cap&&r.note.includes('Merry Christmas')&&r.again&&r.keep==='Keep exploring',r.last);
r=await p.evaluate(()=>{$('endNext').click(); goTo('world','fromKitchen'); T.run(30); return {crown:!!have.crown,scene:scene===SCENES.world}});
ok('E the crown stays on outside',r.crown&&r.scene);
r=await p.evaluate(()=>{const moves=new Set(); kit.dance=true; for(let k=0;k<16;k++){kit.danceAt=time-k*PARTY.BEAT-1; const m=danceMove(0); moves.add(m.dx+','+(m.dy<-1?'up':'0')+','+m.cookie)} kit.dance=false; return [...moves]});
ok('E the Cookie Dance: step left, step right, hops, cookies up',r.length>=4,r.join(' | '));
// F. the wardrobe before the city
await fresh({});
r=await p.evaluate(()=>{goTo('vancouver','fromBridge'); T.run(40); P.x=181;P.y=279;update(16.7); action(); const open=!$('wardrobe').hidden, n=$('outfits').children.length;
  [...$('outfits').children].find(b=>b.dataset.id==='sweater').click(); const line=$('wardLine').textContent; $('wardGo').click(); T.run(40);
  return {open,n,line,outfit:have.outfit,city:scene===SCENES.city}});
ok('F the elevator opens the wardrobe first; pick an outfit; then the city',r.open&&r.n===8&&r.line.includes('Festive')&&r.outfit==='sweater'&&r.city,r.line);
r=await p.evaluate(()=>{const seen=[]; for(let k=0;k<10&&$('howto').hidden&&dlg.hidden;k++)T.run(1); if(!$('howto').hidden){$('howOk').click(); T.run(3)} for(let i=0;i<20&&!dlg.hidden;i++){seen.push($('dspeaker').textContent+': '+$('dtext').textContent); [...$('dbtns').querySelectorAll('button')][0].click(); if(!$('howto').hidden)$('howOk').click(); T.run(2)} T.run(5); for(let i=0;i<5&&!dlg.hidden;i++){seen.push($('dspeaker').textContent+': '+$('dtext').textContent);[...$('dbtns').querySelectorAll('button')][0].click(); T.run(2)} return seen});
ok('F the crew reacts to the outfit',r.some(l=>l.includes('from space')),r.slice(-2).join(' | '));
// G. the welcome from Alex, and Joe's look
await p.goto(URL); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.click('#startBtn'); await p.evaluate(helpers);
r=await p.evaluate(()=>{const sp=$('dspeaker').textContent, pages=[]; while(T.btns().includes('Next')){pages.push($('dtext').textContent);T.click('Next')} pages.push($('dtext').textContent); T.click("Let's go!");
  const open=!$('wardrobe').hidden, n=$('outfits').children.length, first=$('outfits').children[0].dataset.id, ids=[...$('outfits').children].map(b=>b.dataset.id), title=$('wardTitle').textContent;
  [...$('outfits').children].find(b=>b.dataset.id==='disco').click(); $('wardGo').click(); return {sp,pages,open,n,first,ids,title,look:have.look,welcomed:have.welcomed}});
ok('G Alex welcomes Joe and explains the game',r.sp==='Alex'&&r.pages.join(' ').includes('Merry Christmas')&&r.pages.join(' ').includes('kitchen'),r.pages.length+' pages');
ok('G then Joe picks his look (jeans & a tee first; no jersey, GRP shorts or Vikings; Dave and John are there), and it sticks',r.open&&r.n===8&&r.first==='tee'&&!r.ids.some(i=>['jersey','grp','vikings','cape'].includes(i))&&r.ids.includes('dave')&&r.ids.includes('john')&&r.look==='disco'&&r.welcomed,r.title);
await p.reload(); await p.click('#startBtn'); r=await p.evaluate(()=>({dlg:!dlg.hidden,ward:!$('wardrobe').hidden})); ok('G no welcome the second time',!r.dlg&&!r.ward);
// I. Brian by the pond gives sprinkles; they show up in the basket and add a step to the baking
await fresh({farm:1,mill:1,city:1,fargo:1,golf:1});
r=await p.evaluate(()=>{P.x=96;P.y=48; update(16.7); const lbl=prompt.textContent; action(); const pages=[]; while(T.btns().includes('Next')){pages.push($('dtext').textContent);T.click('Next')} pages.push($('dtext').textContent); T.click('Take the sprinkles');
  const reward=!$('reward').hidden&&$('rewardName').textContent; collectReward(); return {lbl,pages,reward}});
await p.waitForTimeout(900);
r.after=await p.evaluate(()=>({basket:$('basket').textContent, have:!!have.sprinkles}));
ok('I Brian is chill and gives Joe sprinkles',r.lbl==='Talk to Brian'&&r.pages.join(' ').includes('sprinkles')&&r.reward==='Sprinkles'&&r.after.have&&r.after.basket.includes('Sprinkles'),r.pages.slice(-1)[0]);
r=await p.evaluate(()=>{goTo('kitchen','fromDoor'); T.run(40); openBake(); const n=bakeSteps().length, has=bake.order.includes('sprinkles'), at=bake.order.indexOf('sprinkles'); T.solve(); return {n,has,at,state:bake.state,crowd:CROWD.some(c=>c.name==='Brian')}});
ok('I with sprinkles the recipe has a sprinkles step (after scooping, before baking), and Brian comes to the party',r.n===9&&r.has&&r.at===6&&r.state==='ready'&&r.crowd,JSON.stringify(r));
// J. the cupcake unlocks a cupcake costume; Settings > Change outfit works anywhere
await fresh({welcomed:true});
r=await p.evaluate(()=>{const before=WARDROBE.outfits.filter(o=>!o.unlock||have[o.unlock]).map(o=>o.id);
  P.x=CUPCAKE.x; P.y=CUPCAKE.y+4; update(16.7); const pages=[]; while(T.btns().includes('Next')){pages.push($('dtext').textContent);T.click('Next')} pages.push($('dtext').textContent); const ask=T.btns().join(); T.click('Not now'); const lookAfterNo=have.look||null;
  $('settingsBtn').click(); $('setOutfit').click(); const ids=[...$('outfits').children].map(b=>b.dataset.id); const title=$('wardTitle').textContent;
  [...$('outfits').children].find(b=>b.dataset.id==='cupcake').click(); $('wardGo').click(); update(16.7);
  return {before,pages,ask,lookAfterNo,ids,title,look:have.look,paused,avant:ids.includes('avant')}});
ok('J Avant Guard is there; Cupcake is locked until you find the cupcake',r.avant&&!r.before.includes('cupcake')&&r.pages.join(' ').includes('unlocked'),r.pages.slice(-1)[0]);
ok('J a new costume asks: Wear it now / Not now (Not now leaves Joe as he was)',r.ask==='Wear it now,Not now'&&r.lookAfterNo!=='cupcake',r.ask);
ok('J Settings > Change outfit: pick the Cupcake costume any time',r.ids.includes('cupcake')&&r.look==='cupcake'&&!r.paused&&r.title.includes('look'),r.ids.join(','));

// L. background music: each place has its own song; the Cookie Dance has Jingle Bells; Settings can turn music off
r=await p.evaluate(async()=>{const out={}; for(const [s,e] of [['world','start'],['golf','fromRoad'],['birkie','start'],['fargo','fromHighway'],['city','start'],['kitchen','fromDoor']]){goTo(s,e); for(let i=0;i<60;i++)update(16.7); out[s]=song}
  kit.dance=true; sceneMusic(); out.dance=song; kit.dance=false; sceneMusic();
  $('settingsBtn').click(); const box=!!$('musicToggle'); $('musicToggle').checked=false; $('musicToggle').onchange(); const off=song; $('musicToggle').checked=true; $('musicToggle').onchange(); const on=song; $('settingsClose').click();
  goTo('world','start'); for(let i=0;i<60;i++)update(16.7); farmStart(); out.chase=song; farmReset(); out.afterChase=song;
  openEnding(); out.ending=song; closeEnding();
  const bad=Object.entries(SONGS).filter(([k,S])=>{const n=t=>t.trim().split(/\s+/).reduce((a,x)=>a+(+x.split(':')[1]),0); return Math.abs(n(S.lead)-n(S.bass))>1e-6}).map(([k])=>k); out.uneven=bad.join();
  return {...out,box,off,on}});
ok('L each place plays its own song (the map, the hen chase, the ending too; every song\'s melody and bass line up)',r.world==='world'&&r.chase==='chase'&&r.afterChase==='world'&&r.ending==='ending'&&!r.uneven&&r.golf==='golf'&&r.birkie==='birkie'&&r.fargo==='fargo'&&r.city==='heist'&&r.kitchen==='kitchen',JSON.stringify(r));
ok('L the Cookie Dance switches to Jingle Bells; Settings > Music turns it off and on',r.dance==='jingle'&&r.box&&r.off===null&&r.on==='kitchen');
// M. exits: walk into them and you leave, no button; arriving next to one doesn't bounce you straight back out
await fresh(ALL);
r=await p.evaluate(()=>{const out={}; goTo('kitchen','fromDoor'); T.run(40); out.stay=scene===SCENES.kitchen; P.x=KIT.EXIT_AT.x;P.y=KIT.EXIT_AT.y; T.run(40); out.kitchen=scene===SCENES.world;
  goTo('fargo','fromHighway'); T.run(40); try{closeDialog()}catch(e){} paused=false; P.x=3;P.y=180; T.run(40); out.fargo=scene===SCENES.world;
  have.heistBriefed=true; have.heistHowTo=true; goTo('city','fromStreet'); T.run(90); try{closeDialog()}catch(e){} paused=false; T.run(2); P.x=20;P.y=172; T.run(40); out.city=scene===SCENES.vancouver; P.x=144;P.y=5; T.run(40); out.bridge=scene===SCENES.world; P.x=78;P.y=240; update(16.7); action(); T.run(40); out.over=scene===SCENES.vancouver; return out});
ok('M exits: kitchen door and Fargo highway take you out; the rooftop ladder puts you on the street in Vancouver; the bridge goes both ways',r.stay&&r.kitchen&&r.fargo&&r.city&&r.bridge&&r.over,JSON.stringify(r));
// N. gear: find it on the map, Joe wears it, Settings can take it off
await fresh({});
r=await p.evaluate(()=>{const got=[]; for(const k in GEAR){if(GEAR[k].give)continue; P.x=GEAR[k].x;P.y=GEAR[k].y; T.run(1); got.push(k+':'+(have.gear&&have.gear[k])+':'+(!$('itemCard').hidden&&$('itemName').textContent)+':'+$('itemCanvas').getContext('2d').getImageData(0,0,40,30).data.some((v,i)=>i%4===3&&v>0)); $('itemBtn').click()}
  $('settingsBtn').click(); const rows=[...$('gearRows').querySelectorAll('input')]; rows[0].checked=false; rows[0].onchange(); const off=have.gear.headband; $('settingsClose').click(); return {got,rows:rows.length,off}});
ok('N the headband and carbon shoes can be found; each shows a card with its picture; Joe wears them',r.got.every(g=>{const [k,on,name,pic]=g.split(':'); return on==='1'&&name&&name!=='false'&&pic==='true'}),r.got.join(' | '));
ok('N Settings lists the gear and can take it off',r.rows===2&&r.off===0);
// O. the signpost, the Fargo signs, and the ice cream served with the cookies
// O. Logan: talk, help him look, and he gives Joe a lucky clover
r=await p.evaluate(()=>{P.x=LOGAN.x+6;P.y=LOGAN.y+2; T.run(1); const lbl=prompt.textContent; action(); const pages=[]; while(T.btns().includes('Next')){pages.push($('dtext').textContent);T.click('Next')} T.click('Play his game'); const huntOpen=!$('cloverHunt').hidden, n=$('cloverField').querySelectorAll('.halbum').length, song=$('huntSong').textContent; $('cloverField').querySelectorAll('.halbum')[1-hunt.song[1]].click(); const miss=$('cloverMsg').textContent, still=!$('cloverHunt').hidden&&!(have.gear&&have.gear.clover)&&hunt.n===0; hunt.lock=false; huntDeal(); (()=>{for(let k=0;k<8&&hunt.open;k++){$('cloverField').querySelectorAll('.halbum')[hunt.song[1]].click(); hunt.lock=false; if(hunt.open)huntDeal()}})(); const found=$('dspeaker').textContent+': '+$('dtext').textContent; while(T.btns().includes('Next'))T.click('Next'); T.click('OK'); const card=$('itemName').textContent+' / '+$('itemBtn').textContent; $('itemBtn').click(); return {lbl,pages,found,hunt:huntOpen,n,song,miss,still,card,clover:have.gear&&have.gear.clover}});
ok('O Logan is looking for four-leaf clovers and gives Joe one',r.lbl==='Talk to Logan'&&r.pages.join().includes('break from my workout')&&r.found.startsWith('Logan')&&r.clover===1&&r.card==='Lucky clover / Pin it on',r.found+' / '+r.card);
ok('O his game: a song title comes on, pick its album (2 choices); a wrong pick resets the streak; 8 in a row finds the four-leaf',r.hunt&&r.n===2&&r.song.length>2&&r.still&&r.miss.length>5,r.song+' / '+r.miss);
// P. Alex's hint when Joe stands still, gone once he moves
r=await p.evaluate(()=>{goTo('world','start'); T.run(40); closeDialog(); paused=false; P.x=60;P.y=150; T.run(Math.ceil(HINTS.AFTER_MS/16.7)+5); const shown=!$('hint').hidden, text=$('hintText').textContent; dirs.right=true; T.run(3); dirs.right=false; return {shown,text,gone:$('hint').hidden}});
ok('P standing still: Alex says where to go next; moving hides it',r.shown&&r.text.includes('Keelan')&&r.gone,r.text);
// Q. the photo album in Settings shows locked photos as ?
r=await p.evaluate(()=>{$('settingsBtn').click(); $('setAlbum').click(); const locked=!!$('ecard').querySelector('.plocked'), btn=$('endNext').textContent; $('endNext').click(); return {locked,btn,closed:$('ending').hidden,paused}});
ok('Q Settings > Photo album: locked photos until you finish that stop',r.locked&&r.btn==='Close'&&r.closed&&!r.paused);
// (R. Jackie lives in tests/fargo-scenarios.js now: she's in Lil Q's shop)
// P. Grp the rooster: only after the farm (Keelan's keepsake), then he follows Joe everywhere, dressed for each place
await fresh({});
r=await p.evaluate(()=>{const before=!!henEnt(); have.gear={hen:1}; const keep=scene; const out={};
  for(const n of ['world','city','birkie','golf','fargo','kitchen']){scene=SCENES[n]; fargo.onFoot=true; const e=henEnt(); out[n]=!!e; if(e)e.draw()}
  scene=SCENES.fargo; fargo.onFoot=false; out.driving=!!henEnt(); scene=keep;
  const px=(n)=>{scene=SCENES[n]; ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,30,30); drawGrp(15,28,1,n); const d=ctx.getImageData(0,0,30,30).data; let h=0; for(let i=0;i<d.length;i+=4)h=(h*31+d[i]+d[i+1]*7+d[i+2]*13)%1e9; return h};
  const looks=new Set(['world','city','birkie','golf','fargo','kitchen'].map(px)).size; scene=keep;
  return {before,out,looks}});
ok('P no Grp before the farm',!r.before);
ok('P after the farm he follows Joe in every world, and rides along in the car in Fargo',Object.values(r.out).every(v=>v),JSON.stringify(r.out));
ok('P a different outfit in each world',r.looks===6,r.looks+' looks');
// P. the main road: only the two football Vikings jog by (no Lil Q, no Norse Viking), and you can talk to them as they pass
r=await p.evaluate(()=>{goTo('world','start'); T.run(40); if(!dlg.hidden)closeDialog(); const kinds=new Set(); const orig=drawVikingStanding; let bob=0; const ob=drawBob;
  window.drawBob=(...a)=>{bob++; return ob(...a)}; drawVikingStanding=(x,y,k,n)=>{kinds.add(k); return orig(x,y,k,n)};
  time=Math.floor(time/JOG.EVERY)*JOG.EVERY+JOG.EVERY*.3; for(let k=0;k<30;k++)draw(); const x=joggerX(0); P.x=x; P.y=JOG.Y; const t=joggerTrigger(); let said='', who='';
  if(t){t.act(); said=$('dtext').textContent; who=$('dspeaker').textContent; closeDialog()} const t2=joggerTrigger(); if(t2){t2.act(); said+=' / '+$('dtext').textContent; closeDialog()}
  drawVikingStanding=orig; window.drawBob=ob; return {kinds:[...kinds].join(),bob,label:t&&t.label,said,who}});
ok('P only the football Vikings jog the main road',r.kinds==='football'&&r.bob===0,JSON.stringify(r));
ok('P talk to them as they run by: a different line each time',r.label==='Talk to the Vikings'&&r.who==='A football Viking'&&r.said.split(' / ').length===2&&r.said.split(' / ')[0]!==r.said.split(' / ')[1],r.said);
// the pet crab: talk to the crabs on Third Beach, take one, it follows Joe; it can be left at home from Settings like any gear
await fresh(); r=await p.evaluate(()=>{ goTo('vancouver','fromBridge'); T.run(40); P.x=50;P.y=120; update(16.7); const lbl=near&&near.label; action(); const offer=T.btns(); T.click(VANCOUVER.crabs.take); const card=!$('itemCard').hidden&&$('itemName').textContent; $('itemBtn').click();
  T.run(5); const worn=gearWorn('crab'), follows=!!crabEnt(); have.gear.crab=0; const off=!crabEnt(); have.gear.crab=1; P.x=50;P.y=121; update(16.7); action(); const again=T.btns(); closeDialog(); return {lbl,offer,card,worn,follows,off,again} });
ok('P the crabs: talk to them, take the small one, it follows Joe (and can be taken off); they only give one',r.lbl==='Talk to the crabs'&&r.offer.length===2&&r.card&&r.worn&&r.follows&&r.off&&r.again.length===1,JSON.stringify(r));
console.log(R.join('\n')); console.log('page errors:',errs.length?errs:'none'); await b.close()})();
