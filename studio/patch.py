from pathlib import Path
html=Path('studio/original.html').read_text()
def replace(a,b):
 global html
 assert a in html,a
 html=html.replace(a,b)
def section(a,b,body):
 global html
 html=html[:html.index(a)]+body+html[html.index(b,html.index(a)):]
replace('</head>','<link rel="icon" href="data:,"><link rel="stylesheet" href="museum.css"><script src="gallery.js"></script></head>')
replace('<body><main>','''<body><main>''')
replace('<div class="controls">','''<div class="controls"><button id="tour">סיור פתיחה</button><button class="sound" aria-pressed="false">צליל כבוי</button>''')
replace('<div id="pins"></div>','''<div id="pins"></div>
<div id="tourOverlay" dir="rtl">
<div id="welcome"><div class="kicker">מבוא לימי הביניים המוקדמים</div><h1>מוזיאון המודלים<br>התיקופיים</h1>
<p>חמש גלריות. ארבעה מוצגים בכל גלריה. איך תספרו את סיפור המעבר לימי הביניים?</p>
<div class="row"><button id="playTour" disabled>המודל בטעינה…</button><button id="skipTour">כניסה ישירה</button></div></div>
<div id="during">תצוגה לדוגמה <button id="endTour">דילוג לסיום</button></div>
<button class="sound" aria-pressed="false">צליל כבוי</button></div>''')
replace('<dialog id="pauseDialog"','''<audio id="hall" src="assets/hall.mp3" loop preload="none"></audio>
<dialog id="study" class="help-dialog"><button id="studyClose">סגירה</button><h2 id="studyTitle"></h2><div id="studyBody"></div></dialog>
<dialog id="pauseDialog"''')
section('const materialAtlas=', 'const lobbyArtworkSources','')
section('const artCanvas=', 'function el(', '')
section('const fixtures=', 'function project(','''const fixtures=[],solids=[];
function local(r,h,d){return [r.x+Math.cos(r.a)*h+Math.sin(r.a)*d,r.z+Math.sin(r.a)*h-Math.cos(r.a)*d]}
const roomScale=1.31;
for(const [id,r] of rooms.entries()){
 for(const key of ['x0','x1','z0','z1','x','z'])r[key]*=roomScale;
 r.spawn=r.spawn.map(t=>t*roomScale);
 const sides=Math.abs(r.a)>1;
 const w=(sides?r.z1-r.z0:r.x1-r.x0)/2,l=(sides?r.x1-r.x0:r.z1-r.z0)/2;
 function barrier(h,d,width,depth){
  const [x,z]=local(r,h,d);if(sides)[width,depth]=[depth,width];
  solids.push([x-width/2,x+width/2,z-depth/2,z+depth/2])
 }
 if(id===7){
  for(const s of [-1,1]){
   let last=r.z0;
   for(const j of [2,0]){
    const a=rooms[j].z-.78*roomScale,b=rooms[j].z+.78*roomScale;
    barrier(s*w,r.z-(last+a)/2,.49,a-last);last=b;
   }barrier(s*w,r.z-(last+r.z1)/2,.49,r.z1-last)
  }continue;
 }
 for(const s of [-1,1]){
  barrier(s*w,0,.49,l*2);
  const gap=(s===1?(id===4?.9:id===5?1.15:0):(id<4?.78:id===4?1.12:id===6?.9:0))*roomScale;
  for(const k of [-1,1])barrier(k*(w+gap)/2,s*l,w-gap,.55);
 }
 function target(kind,slot,h,d,y){
  const [x,z]=local(r,h,d);fixtures.push({kind,slot,id,p:[x,y,z],angle:r.a})
 }
 const bx=(id<4?1.25:-1.54)*roomScale,by=(id<4?-.38:id===6?-.74:-1.02)*roomScale;
 barrier(bx,by,1.61,.49);target('bench',null,bx,by,.59);
 if(id===5)target('lobby-picture',null,2.985,2.155,1.912);
 if(id<5)for(const s of [-1,1]){
  const x=s*(id===4?2.38:1.3),d=l-1.374;
  target('wall',s<0?0:2,s*(id===4?2.38:1.15),l-.30,3.173);
  target('plinth',s<0?3:1,x,d-.38,1.01);barrier(x,d,.89,.775)
 }
}
rooms[5].spawn=[0,10.81];
rooms[4].spawn=[0,-4.34];
rooms[6].spawn=[0,-8.91];
const lobbyArtwork=Object.fromEntries(Object.entries(lobbyArtworkSources).map(([id,source])=>{
 const image=new Image();image.src=source;image.addEventListener('load',()=>{if(typeof draft!=='undefined')setSample(false)},{once:true});return [id,image];
}));
''')
section('function thumb(kind)', 'function pickSlot','')
replace('thumb(kind)','thumb(id,index)')
replace("box.append(add);","box.append(add,button('עיון במוצג ובמקור',()=>inspectObject(id,inspected)));")
replace("box.append(el('strong',name),el('p',detail));","box.append(el('strong',name),el('p',detail),el('small','התצוגה כוללת דגמים ותצלומים להשוואה. פרטי הזיהוי מופיעים בעיון במוצג.'));")
replace('const graphics=setupGraphics();','let graphics=setupGraphics();')
replace('const dpr=Math.min(devicePixelRatio||1,2);','const dpr=Math.min(devicePixelRatio||1,1.55,1750/r.width);')
replace("if(!key||mapOpen", "if(document.body.classList.contains('arrival')||!key||mapOpen")
replace('let clockMark=null;', 'let inTour=false;let clockMark=null;')
replace('clockMark=!draft.clockPaused','clockMark=!inTour&&!draft.clockPaused')
replace("try{if(!localStorage.getItem(guideStorageKey))openGuide();}catch{openGuide();}",Path('studio/tour.js').read_text())
replace('if(draft.clockPaused)openPauseDialog();\n</script>','if(draft.clockPaused)openPauseDialog();\n</script>')
replace("contextmenu","contextmenu") if 'contextmenu' in html else None
replace("f.kind==='lobby-picture'?-.89:-.41","f.kind==='lobby-picture'?-.82:f.kind==='wall'?-.29:-.41")
replace("if(!point||point[0]<45","if(!point||point[0]<45")
replace("const label=f.kind==='bench'?", "const label=f.kind==='bench'?")
replace("if(mapOpen) drawPlan();else drawWorld();","if(inTourView())drawWorld();else if(mapOpen) drawPlan();else drawWorld();")
replace("function redraw(){","function inTourView(){return Boolean(window.tourCamera)}\nfunction redraw(){")
replace("const dpr=Math.min(devicePixelRatio||1,1.55,1750/r.width);","const dpr=Math.min(devicePixelRatio||1,1.55,1750/r.width);")
replace("const slot=f.slot;","const slot=f.slot;")
replace("if(f.id!==roomId||f.kind==='name'", "if(f.id!==roomId||f.kind==='name'")
replace("pin(label,...point,()=>f.kind==='bench'?sit(f):pickSlot(slot),f.kind!=='bench'&&selectedSlot===slot);","""if(f.kind==='wall'&&draft.rooms[f.id].slots[slot]!==null){
      pin('＋',...point,()=>pickSlot(slot),selectedSlot===slot);
      const marker=$('pins').lastElementChild;marker.classList.add('wall-pin');marker.title=label;marker.setAttribute('aria-label',label);
    }else pin(label,...point,()=>f.kind==='bench'?sit(f):pickSlot(slot),f.kind!=='bench'&&selectedSlot===slot);""")
replace("selectedSlot,seated,viewSize.w","selectedSlot,draft.rooms[roomId]?.slots.join(','),seated,viewSize.w")
replace("world.hidden=mapOpen;","world.hidden=mapOpen;")
replace("let graphics=setupGraphics();","let graphics=setupGraphics();")

replace("data.slots.forEach((item,slot)=>blockText(visit,slotNames[slot]+' · '+g.objects[item][1],g.objects[item][2]));", """data.slots.forEach((item,slot)=>{
        visit.append(el('h3',slotNames[slot]+' · '+g.objects[item][1]),
          el('p','מתוך קטלוג המוזיאון · '+g.objects[item][2],'catalogue-note'));
      });""")
Path('preview/index.html').write_text(html)
