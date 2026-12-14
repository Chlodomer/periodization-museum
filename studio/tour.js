const hall=$('hall');hall.volume=.34;
let music=false,run=0,savedScroll=0,fromButton=false;
function toggleSound(on){
 music=on;
 if(music&&!document.hidden&&!draft.clockPaused)hall.play().catch(()=>toggleSound(false));else hall.pause();
 document.querySelectorAll('.sound').forEach(b=>{b.textContent=music?'צליל פעיל':'צליל כבוי';b.setAttribute('aria-pressed',music)})
}
document.querySelectorAll('.sound').forEach(b=>b.onclick=()=>toggleSound(!music));
document.addEventListener('visibilitychange',()=>toggleSound(music));
new MutationObserver(()=>toggleSound(music)).observe(pauseDialog,{attributes:true,attributeFilter:['open']});
$('studyClose').onclick=()=>$('study').close();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function startIntro(replay=false){
 if(!graphics)return;
 savedScroll=scrollY;fromButton=replay;stopWalk();clearMovement();inTour=true;syncClock();
 document.body.classList.add('arrival');document.querySelectorAll('header,.bar,.motion,.openings,aside,#workspace,.clock,#dpad,#pins').forEach(e=>e.inert=true);
 window.tourCamera={x:-.16,z:10.95,y:1.52,yaw:.113,pitch:.139,fov:innerWidth<650?82:66};
 world.hidden=false;mapCanvas.hidden=true;world.tabIndex=-1;window.scrollTo(0,0);
 resize();drawWorld();$('skipTour').focus({preventScroll:true});
}
function finishIntro(){
 if(!inTour)return;
 ++run;inTour=false;world.style.opacity='';window.tourCamera=null;document.body.classList.remove('arrival','flying');world.tabIndex=0;
 document.querySelectorAll('[inert]').forEach(e=>e.inert=false);setSample(false);syncClock();resize();showView();window.scrollTo(0,savedScroll);
 if(!fromButton){try{if(!localStorage.getItem(guideStorageKey))openGuide();}catch{openGuide()}}
 else $('tour').focus({preventScroll:true});
}
function fly(){
 if(reduced.matches){finishIntro();return}
 if(document.body.classList.contains('flying'))return;document.body.classList.add('flying');$('endTour').focus();setSample(true);
 const token=++run,start=performance.now(),keys=[
 [0,-.16,10.95,1.52,.113,.139,66],[.27,0,7.15,1.9,0,.075,67],[.48,0,4.24,1.78,.44,.079,68],[.66,1.04,3.93,1.67,1.4,.05,69],[.84,3.49,3.93,1.59,1.57,.052,62],[1,5.44,4.01,1.61,1.55,.042,63]];
 function frame(now){
  if(run!==token)return;
  const t=Math.max(0,Math.min(1,(now-start)/11500));let j=1;
  while(keys[j][0]<t)j++;
  const a=keys[j-1],b=keys[j],u=(t-a[0])/(b[0]-a[0]);
  const p=keys[Math.max(0,j-2)],q=keys[Math.min(keys.length-1,j+1)];
  ['x','z','y','yaw','pitch','fov'].forEach((k,i)=>{i++;window.tourCamera[k]=a[i]+u*.5*(b[i]-p[i]+u*(2*p[i]-5*a[i]+4*b[i]-q[i]+u*(3*(a[i]-b[i])+q[i]-p[i])))});
  if(innerWidth<650)window.tourCamera.fov+=16;
  drawWorld();if(t<1)requestAnimationFrame(frame);else {setTimeout(()=>{if(run===token)world.style.opacity='0'},750);setTimeout(()=>{if(run===token)finishIntro()},1260)}
 }requestAnimationFrame(frame)
}
$('tour').onclick=()=>startIntro(true);$('playTour').onclick=fly;
$('skipTour').onclick=$('endTour').onclick=finishIntro;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&inTour)finishIntro()});
const loader=new MutationObserver(()=>{if(document.body.classList.contains('loaded')){loader.disconnect();$('playTour').disabled=false;$('playTour').textContent='סיור פתיחה  ←'}});
loader.observe(document.body,{attributes:true,attributeFilter:['class']});
let seen=false;try{seen=localStorage.getItem(guideStorageKey)==='seen'}catch{}
if(!draft.clockPaused&&!seen){if(graphics)startIntro();else openGuide()}
