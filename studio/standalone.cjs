const {chromium}=require('playwright');const assert=require('assert');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const page=await b.newPage({viewport:{width:1366,height:820}});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,240))});
 await page.goto(require('url').pathToFileURL(process.cwd()+'/Museum Preview.html').href);await page.waitForSelector('body.loaded');
 const snap=async n=>page.screenshot({path:'review/'+n+'.jpg',type:'jpeg',quality:91});
 await page.click('#tourOverlay .sound');await page.waitForFunction(()=>hall.currentTime>0);console.log('Audio playing');await page.click('#tourOverlay .sound');
 await page.click('#playTour');await page.waitForTimeout(5200);await snap('turn');await page.waitForTimeout(5000);await snap('end');
 await page.waitForSelector('#guideDialog[open]');await page.click('#guideClose');
 console.log('No demo selections',await page.evaluate(()=>[draft.decisions.length,draft.rooms.flatMap(x=>x.slots).every(i=>i===null),hall.paused]));
 console.log('Walking',await page.evaluate(()=>connections.flatMap((ids,s)=>ids.map(e=>[s,e,!!walkPath(rooms[s].spawn,rooms[e].spawn)]))));
 await page.click('#map');await page.waitForTimeout(200);await snap('map');await page.click('#map');
 await page.evaluate(()=>jump(3));await page.click('#object-2');await page.click('.inspection .primary');await page.click('#object-1');await page.click('.inspection .primary');await page.click('#object-3');await page.click('.inspection .primary');await page.click('#object-4');await page.click('.inspection .primary');await page.waitForTimeout(500);await snap('franks');
 await page.click('.inspection button:nth-of-type(2)');await page.waitForTimeout(200);await snap('object');await page.click('#studyClose');
 await page.reload();await page.waitForSelector('body.loaded');console.log('saved',await page.evaluate(()=>draft.rooms[3].slots));await page.evaluate(()=>jump(3));await page.click('#tour');await page.click('#skipTour');console.log('restored',await page.evaluate(()=>[roomId,draft.rooms[3].slots]));
 console.log('all items',await page.evaluate(async()=>{let tested=0;for(let id=0;id<5;id++){jump(id);for(let i=0;i<6;i++){
 draft.rooms[id].slots=[i,(i+1)%6,(i+2)%6,(i+3)%6];redraw();inspectObject(id,i);$('study').close();tested++
 }}return tested}));
 await page.evaluate(()=>{for(let id=0;id<8;id++){jump(id);if(id<7){sit(fixtures.find(f=>f.kind==='bench'&&f.id===id));stand()}}});
 console.log('errors',errors);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
