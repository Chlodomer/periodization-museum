import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import mounts from '../preview/assets/mounts.json';
import records from '../preview/assets/records.json';
const assetURL=name=>window.museumAssets?.[name]||'assets/'+name;
const src=i=>assetURL(i+'.jpg');
const catalogue=[
 [108314,248055,'legio','imperium','fort',153768],
 [144274,'credo','pax','church','chalice',126030],
 ['hall','pit','amphora','grave','germania',248050],
 ['franks','gold','gregory','seal','jar','apse'],
 ['regula','vita','cloister','work',132036,'memoria']
];
const related={chalice:466141,jar:465076,grave:99398,franks:'bees',imperium:252533,pax:256773,amphora:99483,memoria:256773,legio:248751};
const captions={108314:'ראש בתבליט של הקיסר בלבינוס. תצלום השוואתי המראה את הראש בלבד.',248055:'מטבע של אורליאנוס, 270–275 לספירה.',153768:'פסיפס נמרה וגורים מן המאה הרביעית. דוגמה מאוחרת להשוואה.',144274:'בוצר וטווס, פסיפס מן המאה החמישית. ייתכן שמקורו בכנסייה בצפון סוריה.',126030:'חזית מזבח מן המאה השישית להשוואה צורנית עם תבליטי קבורה.',248050:'דנר של קרקלה. התצלום מדגים טיפוס מטבע בלבד, ללא זיהוי של מקום המציאה.',132036:'נר מן המאה הרביעית. מקום השימוש אינו ידוע.',chalice:'דגם חופשי בהשראת גביע מאוצר אתארותי שבסוריה.',jar:'דגם סכמטי. להשוואה מובא כלי פרנקי משלהי המאה הרביעית או מראשית המאה החמישית.',gold:'מטבע של תאודברט הראשון, מלך הפרנקים בשנים 534–548.',grave:'פריט לבוש מימי המרובינגים להמחשת ההקשר החומרי בלבד.',franks:'הקשר הקבורה בלבד. איור של עיטורי הזהב מקבר כילדריך בטורנה, שפרסם ז׳אן ז׳אק שיפלה בשנת 1655.',legio:'דיוקן ברונזה בן התקופה להקשר חזותי בלבד. זהותו ומעמדו של האיש אינם ידועים.',imperium:'דוגמה מוקדמת לכתב על אבן מרומא, מן המאה הראשונה.',pax:'דוגמה לצורת כתובת קבורה רומית. אין כאן זיהוי של הנקבר כנוצרי.',memoria:'כתובת רומית להשוואה צורנית בלבד. אין מדובר במייסדת מנזר.',seal:'דימוי מהופך של טבעת החותם של כילדריך הראשון. הכיתוב מוצג בכיוון הקריאה.',gregory:'עמוד הפתיחה של ההיסטוריות של גרגוריוס מטור, בכתב יד מסוף המאה השביעית. פריז, הספרייה הלאומית של צרפת, לטיני 17655, דף 2.',amphora:'דגם כללי של אמפורה. בתצלום ההשוואה נראה כלי קטן יותר מן המאה הראשונה.'};
const manuscripts={credo:['CREDO','SYMBOLUM'],germania:['GERMANIA','C. CORNELIVS TACITVS'],regula:['REGVLA','BENEDICTI'],vita:['VITA MARTINI','SVLPICIVS SEVERVS']};
const vertexShader=`
varying vec3 P,N;
void main(){vec4 world=modelMatrix*vec4(position,1.);P=world.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*world;}`;
const fragmentShader=`
varying vec3 P,N;
uniform vec3 base;
uniform float kind;
uniform vec4 zone;
uniform vec2 orient;
float hash(vec2 v){vec3 p=fract(v.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 i=floor(p);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float sq(float x){return x*x;}
void main(){
 vec3 V=normalize(cameraPosition-P); vec3 n=normalize(N);if(dot(n,V)<0.)n=-n;
 vec3 ref=reflect(-V,n);
 vec2 q=mat2(orient.x,orient.y,orient.y,-orient.x)*(P.xz-zone.xy);
 float x=q.x,d=q.y,y=P.y;vec2 dist=zone.zw-abs(q);
 vec2 uv=vec2(P.x+P.z,y);if(abs(n.y)>.65)uv=P.xz;
 float grain=noise(uv*145.);
 float stone=noise(uv*3.8)*.5+noise(uv*15.)*.26+noise(uv*39.)*.14+grain*.10;
 float edge=min(dist.x,dist.y);
 float wall=1.-smoothstep(.08,.85,edge);
 float illum=.46+.24*n.y+.18*max(0.,dot(n,normalize(vec3(.4,.45,.7))));
 float arch=1.-smoothstep(3.38,4.85,y);
 float throwX=mod(x+1.12,2.24)-1.12;
 float sideLight=mod(d+1.1,2.2)-1.1;
 float cone=mix(throwX,sideLight,step(dist.x,dist.y));
 float spots=exp(-sq(cone/(.22+max(0.,3.65-y)*.34))-sq((y-2.12)*.88));
 illum+=wall*(.11+.65*spots);
 illum+=.22*exp(-sq(x*.65))+.34*smoothstep(3.7,4.9,y);
 illum*=.66+.34*smoothstep(.0,.67,y);
 illum*=.62+.38*smoothstep(.00,.72,max(dist.x,dist.y));
 vec3 rgb=base*(.8+.33*stone+.08*grain)*illum*vec3(1.05,.994,.928);
 rgb=min(rgb,vec3(.96,.92,.83));float alpha=1.;
 if(kind==1.){
   float hot=pow(max(0.,ref.y),8.)+.75*pow(abs(ref.x),16.)+.54*pow(abs(ref.z),11.);
   rgb=base*(.47+.08*grain+hot*1.12)+.16*hot;
 }else if(kind==2.){
   rgb*=.8+.26*noise(uv*vec2(51.,1.6)+stone)+.19*grain;
 }else if(kind==3.){
   rgb=vec3(1.,.937,.775);
 }else if(kind==4.){
   float strip=pow(.5+.5*sin(ref.x*22.+ref.z*13.),28.);
   alpha=.045+pow(1.-abs(dot(n,V)),3.)*.42+.08*strip;
   rgb=vec3(.81,.92,.96);
 }else if(kind==5.){
   vec2 tile=P.xz/.83;vec2 corner=abs(fract(tile)-.5);
   float seam=1.-smoothstep(.485,.499,max(corner.x,corner.y));
   float vein=abs(sin(uv.x*2.34+uv.y*4.+4.5*stone));
   rgb=base*(.50+.13*hash(floor(tile))+.36*stone-.08*exp(-vein*23.));
   rgb*=.59+.41*seam;
   if(corner.x+corner.y>.883)rgb=vec3(.155,.201,.19)*(.8+.4*grain);
   rgb*=.46+.54*smoothstep(0.,1.2,edge);
   rgb*=.86+.19*exp(-sq(x/1.3));
   if(zone.w>3.3&&zone.z>2.2||abs(zone.w-2.129)<.02){
    float vx=zone.w>3.3?1.30:2.38;
    vec2 g=abs(vec2(abs(x)-vx,zone.w-d-1.374))-vec2(.39,.32);
    rgb*=.34+.66*smoothstep(.0,.55,length(max(g,vec2(0))));
   }
   float bx=zone.w>3.3?1.6375:-2.0174;
   if(zone.z>2.1)rgb*=1.-.65*exp(-sq(max(abs(x-bx)-.6,0.)/.41)-sq((d+(zone.w>3.3?.498:1.336))/.4));
 }else if(kind==6.){
   vec2 tile=vec2(uv.x+.44*floor(uv.y/.42),uv.y/.42);
   rgb*=.91+.15*hash(floor(tile));rgb*=1.-.13*step(.991,max(fract(tile.x),fract(tile.y)));
 }else if(kind==7.){rgb=base*(.78+.49*max(0.,dot(n,normalize(vec3(-.3,.8,.52))))+.14*grain);}
 rgb=mix(rgb,vec3(.59,.58,.52),smoothstep(4.,26.,distance(P,cameraPosition))*.27);
 gl_FragColor=vec4(rgb,alpha);
}`;
const kind=name=>({Oak:2,Glow:3,Glass:4,Floor:5,Stone:6,Ashlar:6,Brass:1,Gilt:1,Silver:1}[name]||0);
const studies={},pictures={},cards=new Map(),signs=[];
let updatePending=false,scene,eye,render,mirror,ready=false,signHash='',sample=false;
const planeGeo=new T.PlaneGeometry();
function loadImage(id){
 if(!pictures[id]){
 const img=pictures[id]=new Image();img.onload=()=>{cards.clear();signHash='';if(!updatePending){updatePending=true;requestAnimationFrame(()=>{updatePending=false;redraw()})}};img.src=src(id)
 }return pictures[id];
}
function sheet(w=768,h=768){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function text(c,s,x,y,size,max,color='#e8d3a6',font='Georgia'){
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px '+font;c.fillText(s,x,y,max)
}
function photo(c,img,W,H,cover=false,cy=H/2,cx=W/2){
 if(!img?.naturalWidth)return;
 const s=(cover?Math.max:Math.min)(W/img.naturalWidth,H/img.naturalHeight);
 const w=img.naturalWidth*s,h=img.naturalHeight*s;
 c.save();c.beginPath();c.rect(cx-W/2,cy-H/2,W,H);c.clip();c.drawImage(img,cx-w/2,cy-h/2,w,h);c.restore();
}
function folio(c,id){
 const [a,b]=manuscripts[id];c.save();c.translate(120,29);
 const paper=c.createLinearGradient(0,0,540,500);paper.addColorStop(0,'#ac8248');paper.addColorStop(.15,'#f0d7a4');paper.addColorStop(.76,'#ddc08e');paper.addColorStop(1,'#b48655');c.fillStyle=paper;c.fillRect(0,0,530,710);
 c.strokeStyle='#a98558';c.lineWidth=1;for(let i=0;i<18;i++){c.beginPath();c.moveTo(58,188+25*i);c.lineTo(468,188+25*i);c.stroke()}
 text(c,b,265,72,21,435,'#763b26');text(c,a,265,128,45,435,'#3e2815');
 text(c,a[0],95,208,86,72,'#913323');for(let i=0;i<18;i++){
 let x=i<3?139:60;for(let j=0;x<462;j++){let w=3+Math.abs(Math.sin(32*j+i*1.71))*20;c.fillStyle=(i%7==0&&j<3)?'#9b431e':'#51402b';c.fillRect(x,177+i*25,w,3);c.fillRect(x+1,171+i*25,2,11);c.fillRect(x+w-2,175+i*25,2,8);x+=w+5;}
 }c.restore()
}
function card(key){
 if(cards.has(key))return cards.get(key);
 const out=sheet(),c=out.getContext('2d');c.fillStyle='#232725';c.fillRect(0,0,768,768);
 const asset=related[key]||key;
 if(manuscripts[key])folio(c,key);
 else if(records[asset]){
  const img=loadImage(asset);
  if([248055,248050,'gold','seal'].includes(key)){
   const r=key===248055?.151:key===248050?.139:key==='seal'?.30:.467;
   const aspect=key==='seal'?1.21:1;
   c.save();c.beginPath();c.ellipse(384,384,343/aspect,343,0,0,Math.PI*2);c.clip();
   if(img.naturalWidth){const w=img.naturalWidth,h=img.naturalHeight;c.drawImage(img,w*(key===248055?.51:.5)-w*r,h*(key===248055?.52:.50)-w*r*aspect,2*w*r,2*w*r*aspect,384-343/aspect,41,686/aspect,686)}
   c.restore()
  }else photo(c,img,768,768,false);
  if(['legio','grave','franks','pax','memoria','imperium'].includes(key)){
   c.fillStyle='#172925';c.fillRect(0,660,768,108);text(c,'דימוי להשוואה בלבד',384,710,42,700,'#e7c484','Arial')
  }
 }
 else{
  const plan={hall:[12,4],pit:[3,2],cloister:[5,5],fort:[4,4],apse:[9,3],church:[7,3]}[key];
  c.fillStyle='#d6bc8c';c.fillRect(15,15,738,738);
  if(plan){
   c.lineWidth=13;c.strokeStyle='#644e38';c.strokeRect(92,216,580,327);
   for(let i=0;i<plan[0];i++)for(let j=0;j<plan[1];j++){c.beginPath();c.arc(102+i*556/(plan[0]-1),226+j*305/(plan[1]-1),10,0,Math.PI*2);c.fillStyle='#734626';c.fill()}
   if(['church','apse'].includes(key)){c.beginPath();c.arc(662,379,72,-Math.PI/2,Math.PI/2);c.stroke()}
   text(c,'תרשים להמחשה',384,637,38,610,'#523622')
  }else{
   c.strokeStyle='#745331';c.lineWidth=23;
   for(let i=0;i<13;i++){c.beginPath();c.moveTo(275+i*19,192);c.lineTo(289+i*16,385);c.stroke()}
   c.fillStyle='#664b32';c.fillRect(266,379,260,39);c.fillRect(364,409,60,304);
  }
 }
 cards.set(key,out);return out;
}
function thumb(id,index){
 const key=catalogue[id][index],canvas=sheet(144,144),c=canvas.getContext('2d');canvas.setAttribute('aria-hidden','true');
 function update(){c.drawImage(card(key),0,0,144,144)}
 update();const image=pictures[related[key]||key];if(image&&!image.complete)image.addEventListener('load',update,{once:true});return canvas
}
function inspect(id,index){
 const key=catalogue[id][index],asset=related[key]||key,record=records[asset];
 const dialog=$('study'),area=$('studyBody');area.replaceChildren();$('studyTitle').textContent=galleries[id].objects[index][1];
 const img=record?el('img'):card(key);if(record){img.src=src(asset);img.alt=record[0]}
 area.append(img,el('p',captions[key]||(manuscripts[key]?'המחשת עימוד בלבד. הדף אינו תצלום כתב יד ואינו מיועד לקריאה.':'דגם סכמטי להמחשה בלבד. המידות והפרטים משוערים.')));
 if(record){const a=el('a',record[0]+' · '+record[1]+' · '+record[3]);a.dir='ltr';a.href=record[2];a.target='_blank';a.rel='noopener noreferrer';area.append(a)}
 dialog.showModal()
}
function material(o,r,study){
 const name=o.name,b=o.color.clone().convertLinearToSRGB(),a=r.a;
 const W=(Math.abs(a)>1?r.z1-r.z0:r.x1-r.x0)/2,L=(Math.abs(a)>1?r.x1-r.x0:r.z1-r.z0)/2;
 const glass=name==='Glass';
 return new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{kind:{value:study&&kind(name)!==1?7:kind(name)},base:{value:b},zone:{value:new T.Vector4(r.x,r.z,W,L)},orient:{value:new T.Vector2(Math.cos(a),Math.sin(a))}},transparent:glass,depthWrite:!glass,side:T.DoubleSide})
}
function plane(pic,w,h,x,y,z,a){
 const map=new T.CanvasTexture(pic);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const o=new T.Mesh(planeGeo,new T.MeshBasicMaterial({map,side:T.FrontSide}));
 o.position.set(x,y,z);o.rotation.y=-a;o.scale.set(w,h,1);scene.add(o);signs.push(o);return o
}
function label(title,sub,w=1024,h=280){
 const o=sheet(w,h),c=o.getContext('2d');c.fillStyle='#172e2b';c.fillRect(0,0,w,h);c.strokeStyle='#c1a066';c.lineWidth=3;c.strokeRect(12,12,w-24,h-24);c.direction='rtl';
 text(c,title,w/2,h*(sub?.36:.5),h*.31,w*.91,'#faedd0');if(sub)text(c,sub,w/2,h*.73,h*.174,w*.9,'#ddbc7c','Arial');return o
}
function exhibitionText(title,desc){
 const o=sheet(800,860),c=o.getContext('2d');c.fillStyle='#172e2b';c.fillRect(0,0,800,860);c.direction='rtl';
 text(c,title,400,196,65,703,'#fff1d2');c.fillStyle='#b49161';c.fillRect(286,274,228,4);
 let row='',y=366;for(const word of desc.split(/\s+/)){
  if((row+word).length>32){text(c,row,400,y,34,705,'#eddcb8','Arial');y+=57;row=''}
  row+=word+' ';if(y>758)break;
 }text(c,row,400,y,34,705,'#eddcb8','Arial');return o
}
const sampleSlots=[[0,1,5,4],[0,4,5,3],[4,2,5,0],[2,4,3,1],[0,2,1,4]];
function sync(){
 const key=JSON.stringify([draft.rooms.map(r=>[r.slots,r.title]),draft.title,draft.intro,draft.lobbyImage,draft.closing,sample,!!window.tourCamera]);
 if(key===signHash)return;signHash=key;
 for(const o of signs){scene.remove(o);if(o.userData.disc)o.geometry.dispose();if(o.geometry===planeGeo||o.userData.disc){o.material.map.dispose();o.material.dispose()}}
 signs.length=0;
 for(const [id,s,j,x,y,z,w] of mounts){
  const k=[[98708,248751,252533,248050,98708,248751],[141651,132036,466141,141651,144274,132036],[248050,99483,99398,99400,465543,99396],[165167,99439,465543,99396,465543,99400],[132036,141651,144274,126030],[108314,144274,165167,141651],[153768,126030]][id][j+(s>0?(id<4?3:id===6?1:2):0)];
  const img=loadImage(k),p=sheet(650,760),c=p.getContext('2d');c.fillStyle='#242420';c.fillRect(0,0,650,760);
  if(j===1&&id<4&&s<0){
   const roman=['I','II','III','IV'][id];
   c.fillStyle=['#612e25','#193749','#293420','#4c2434'][id];c.fillRect(0,0,650,760);c.fillStyle='#c6a96a';c.fillRect(260,388,130,4);
   text(c,roman,325,247,175,535);text(c,galleries[id].name,325,480,53,560,'#faf1e2');
   text(c,galleryTitle(id),325,569,32,554,'#e3c18b','Arial')
  }else if(k===248050) c.drawImage(card(k),5,60,640,640);
  else photo(c,img,650,760,[153768,144274,126030,98708].includes(k));
  plane(p,w,1.835,x,z,-y,rooms[id].a+s*Math.PI/2)
 }
 const here=(id,x,d,z,art,w,h)=>{const r=rooms[id],[xx,zz]=local(r,x,d);return plane(art,w,h,xx,z,zz,r.a)};
 for(const s of [-1,1]){
  const p=sheet(),c=p.getContext('2d');photo(c,loadImage(s>0?108314:165167),768,768,true);
  plane(p,1.28,1.73,s*1.631,1.926,rooms[7].z,s*Math.PI/2)
 }
 for(let j=0;j<3;j++)plane(card([144274,108314,165167][j]),1.94,2.21,(1-j)*2.82,1.97,rooms[5].z1-.282,Math.PI);
 for(let i=0;i<5;i++){
  const r=rooms[i],front=i<4?3.635:2.129;
  const slots=sample?sampleSlots[i]:draft.rooms[i].slots;
  here(i,0,i<4?front-.317:front-.44,i<4?3.381:3.965,label(galleries[i].name,galleryTitle(i)),i<4?3.15:2.44,i<4?.435:.45);
  for(const s of [-1,1]){
   const x=s*(i<4?1.15:2.38),num=s<0?0:2,idx=slots[num];
   const art=idx==null?label('＋','',700,700):card(catalogue[i][idx]);
   here(i,x,front-.301,2.088,art,i<4?1.61:1.46,1.785);
   if(idx!=null)here(i,x,front-.312,1.326,label(galleries[i].objects[idx][1],''),1.32,.214);
   const xi=s*(i<4?1.30:2.38),di=front-1.374,place=s<0?3:1,k=slots[place],item=catalogue[i][k];
   here(i,xi,di-.382,.591,label(k==null?slotNames[place]:galleries[i].objects[k][1],''),.511,.149);
   if(k==null)continue;
   const [xx,zz]=local(r,xi,di);
   const studyKey=({132036:'lamp',work:'broom',248055:'coin',248050:'coin',gold:'coin',gregory:'folio'})[item]||(manuscripts[item]?'folio':item);
   const attach=(name)=>{const mount=studies[name].clone();mount.position.set(xx,.962,zz);mount.rotation.y=-r.a;scene.add(mount);signs.push(mount)};
   if(studyKey==='coin'||studyKey==='seal'){
    attach(studyKey);const seal=studyKey==='seal';
    const map=new T.CanvasTexture(card(item));map.colorSpace=T.SRGBColorSpace;
    const geo=new T.CircleGeometry(1,64),uv=geo.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,.5+(uv.getX(j)-.5)*.89/(seal?1.21:1),.5+(uv.getY(j)-.5)*.89);
    const disc=new T.Mesh(geo,new T.MeshBasicMaterial({map}));const [dx,dz]=local(r,xi,di-(seal?.071:.020));
    disc.position.set(dx,.962+(seal?.361:.394),dz);disc.scale.set(seal?.205:.263,seal?.248:.263,1);disc.rotation.y=-r.a;disc.userData.disc=true;scene.add(disc);signs.push(disc)
   }else if(studyKey==='folio'){
    attach(studyKey);here(i,xi,di-.072,1.33,card(item),.505,.681)
   }else if(studies[studyKey]){
    const copy=studies[studyKey].clone();copy.position.set(xx,.962,zz);copy.rotation.y=-r.a;scene.add(copy);signs.push(copy)
   }else{
    attach('stand');here(i,xi,di-.018,1.391,card(item),.642,.607);
    here(i,xi,di+.018,1.391,card(item),.642,.607).rotation.y+=Math.PI;
   }
  }
  if(i<4){
   for(const s of [-1,1])here(i,s*1.81,-front+.294,1.94,card([108314,144274,99483,165167][i]),.965,1.60).rotation.y+=Math.PI
  }
 }
 const pic=sheet(800,860),c=pic.getContext('2d'),op=lobbyChoice(draft.lobbyImage);
 c.fillStyle='#172e2b';c.fillRect(0,0,800,860);
 photo(c,op?lobbyArtwork[op.id]:loadImage(144274),800,687,true,344,400);
 if(op)text(c,op.title,400,772,53,735);
 here(5,2.985,2.155,1.921,pic,1.891,2.004);
 here(5,-2.985,2.155,1.921,(draft.title||draft.intro?exhibitionText(draft.title||'שם התערוכה',draft.intro):card(108314)),1.891,2.004);
 if(!window.tourCamera)here(5,0,1.989,4.265,label('מוזיאון המודלים התיקופיים',''),3.24,.41);
 here(6,0,1.299,1.90,exhibitionText('שלט היציאה',draft.closing),3.094,1.97)
}
function setupGraphics(){
 try{
  render=new T.WebGLRenderer({canvas:world,antialias:true,alpha:false,preserveDrawingBuffer:true});
  scene=new T.Scene();scene.background=new T.Color('#192827');eye=new T.PerspectiveCamera(67,1,.03,52);
  new GLTFLoader().load(assetURL('museum.glb'),g=>{
   for(const node of [...g.scene.children]){
    const isStudy=node.name.startsWith('Study_'),id=parseInt(node.name)-1;
    node.traverse(m=>{if(m.isMesh)m.material=material(m.material,rooms[id]||rooms[0],isStudy)});
    if(isStudy)studies[node.name.slice(6)]=node;else scene.add(node)
   }
   mirror=new Reflector(new T.PlaneGeometry(21,25),{textureWidth:320,textureHeight:224,multisample:0,clipBias:.002});
   mirror.rotation.x=-Math.PI/2;mirror.position.y=.006;mirror.material.transparent=true;mirror.material.depthWrite=false;
   mirror.material.fragmentShader=mirror.material.fragmentShader.replace('vec4( blendOverlay( base.rgb, color ), 1.0 )','vec4(base.rgb,0.165)');
   scene.add(mirror);ready=true;document.body.classList.add('loaded');redraw()
  },undefined,()=>{graphics=false;mapOpen=true;finishIntro();showView();status('המודל לא נטען. אפשר להמשיך דרך המפה.');});
  return true
 }catch(e){console.error(e);return false}
}
function drawWorld(){
 if(!ready||!viewSize.w)return;sync();
 const cam=window.tourCamera||camera;
 eye.position.set(cam.x,cam.y,cam.z);eye.rotation.set(cam.pitch,-cam.yaw,0,'YXZ');
 eye.aspect=viewSize.w/viewSize.h;eye.fov=cam.fov||75.137;eye.updateProjectionMatrix();
 if(render.domElement.width!==world.width||render.domElement.height!==world.height)render.setSize(world.width,world.height,false);
 render.setViewport(0,0,world.width,world.height);mirror.visible=viewSize.w>660;
 render.render(scene,eye);if(!window.tourCamera)paintHotspots()
}
Object.assign(window,{setupGraphics,drawWorld,thumb,inspectObject:inspect,setSample(value){sample=value;signHash='';redraw()},catalogue,records});
