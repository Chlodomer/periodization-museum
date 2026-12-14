const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
await p.goto(require('url').pathToFileURL(process.cwd()+'/Museum Preview.html').href);await p.waitForSelector('.loaded');await p.click('#skipTour');
await p.click('#guideClose');
await p.fill('#intro','בדיקת שדה הרציונל',{timeout:5000});
await p.evaluate(()=>{if(draft.intro!=='בדיקת שדה הרציונל')throw new Error('Lobby rationale missing');window.print=()=>window.reportDone=true;
Object.assign(draft,{student:'בדיקה',title:'תערוכה',lens:'בדיקה',closing:'סיכום',reflection:'רפלקציה',lobbyImage:'power',lobbyImageReason:'בדיקה',route:[5,0,1,2,3,4,6]});
draft.rooms.forEach(r=>Object.assign(r,{slots:[0,1,2,3],omitted:4,rationale:'בחירה',omission:'השמטה'}));for(let i=1;i<7;i++)draft.links[edge(draft.route[i-1],draft.route[i])]='בדיקה';prepareReport()});
await p.waitForFunction(()=>window.reportDone);if(await p.locator('#report .catalogue-note').count()!==20)throw new Error('Missing catalogue labels');
await p.emulateMedia({media:'print'});console.log(await p.evaluate(()=>[document.querySelectorAll('#report section').length,[...document.querySelectorAll('#report img')].map(i=>i.naturalWidth),document.querySelector('#report').innerText.includes('רפלקציה'),getComputedStyle(document.querySelector('.viewer').parentNode).display]));const pdf=await p.pdf({format:'A4'});console.log('test PDF generated in memory',pdf.length)
}finally{await b.close()}})()
