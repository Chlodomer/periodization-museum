const {chromium}=require("playwright");
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
try{
const page=await browser.newPage({viewport:{width:1280,height:800}});
page.on('console',msg=>{if(['error','warning'].includes(msg.type()))console.log(msg.text().slice(0,480))});page.on("pageerror",e=>console.log(e.message,e.stack?.slice(0,270)));
await page.goto('http://127.0.0.1:8742/');
await page.waitForTimeout(1250);console.log(await page.evaluate(()=>[document.body.className,typeof graphics,typeof redraw,typeof mapOpen]));
const shot=async(name)=>{await page.waitForTimeout(180);await page.screenshot({path:'review/'+name+'.jpg',type:'jpeg',quality:90})};
await shot('entrance');
if(!await page.locator(".loaded").count())return;
await page.evaluate(()=>{finishIntro();guideDialog.close();jump(0);setSample(true)});await shot('gallery');
await page.evaluate(()=>{jump(7);setSample(true)});await shot('hall');
await page.evaluate(()=>{jump(5);setSample(false)});await shot('lobby');
await page.evaluate(()=>{jump(4);setSample(true)});await shot('monks');
await page.evaluate(()=>{jump(1);setSample(true);camera.x=-5.2;redraw()});await shot('chalice');
await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{startIntro(true)});await shot('phone');await page.evaluate(()=>{finishIntro();jump(0)});await shot('small');
}finally{await browser.close()}
})().catch(e=>{console.log(e);process.exit(1)})
