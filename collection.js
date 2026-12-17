// Common photo composition, in paper millimetres. No browser fonts or text in production SVG.
const formats={
 p10:[100,150,1.5,84,10,10,30,16],p13:[130,180,1.8,108,10,12,35,15],
 p15:[150,200,2,120,15,15,35,15],p20:[200,300,2,180,20,20,40,40],
 s15:[150,150],s20:[200,200],s30:[300,300]
};
const captionDefaults=()=>({aspect:0,smoothing:true,w:100,h:150,zone:84,top:10,gap:10,box:30,bottom:16,enabled:false,
 vertical:'top',guides:false,font:'Sans1',align:'center',ink:'#000000',leading:1.6,shift:0,
 line0:'',line1:'',line2:'',line3:'',size0:4.5,size1:4,size2:3.1,size3:3.2});
let edition=captionDefaults();
function readEdition(data){
 const c=captionDefaults();
 for(const k of Object.keys(c)){
  const v=data?.[k];
  if(typeof v!==typeof c[k])continue;
  if(typeof v==='number'&&(!Number.isFinite(v)||v>(k==='aspect'?20000000:1000)||v<(k==='shift'?-1000:0)))throw Error('Dimension du cartel invalide.');
  if(typeof v==='string'&&v.length>150)throw Error('Ligne trop longue.');
  c[k]=v;
 }
 if(!/^#[a-f0-9]{6}$/i.test(c.ink)||!['Sans1','Script1'].includes(c.font)||!['left','right','center'].includes(c.align))throw Error('Style de cartel invalide.');
 if(!['top','middle','bottom'].includes(c.vertical))c.vertical='top';
 return c;
}
function fixedPaper(k=$('sizeMode').value){return Object.hasOwn(formats,k)||k==='free'}
function photoPaper(k=$('sizeMode').value){return fixedPaper(k)&&(k==='free'||formats[k].length>2)}
function choosePaper(k){
 const f=formats[k];
 if(f?.length>2){
  [edition.w,edition.h,$('pixelSize').value,edition.zone,edition.top,edition.gap,edition.box,edition.bottom]=f;
  edition.shift=0;
  if(mode==='image')$('width').value=fmt(f[3]/Math.max(1,imageRatio()));
  else if(typeof lattice!=='undefined'){
   Object.assign(lattice,{p:f[2],n:1,phase:'jonctions'});
   if(!lattice.on&&colors.length){startGrid();return}
  }
 }
 render();
}
function collectionUI(){
 const slot=$('layoutPanel');
 if(!slot?.querySelectorAll)return;
 $('sizeMode').onchange=()=>choosePaper($('sizeMode').value);
 for(const input of document.querySelectorAll('[data-ed]')){
  const k=input.dataset.ed;
  input.onchange=()=>{
   if(k==='ink'||k==='enabled')$('filter').value='all';
   edition[k]=input.type==='checkbox'?input.checked:input.type==='number'?number(input.id,+input.min,+input.max):input.value;
   if(k==='bottom'){
    const height=photoPaper()?(formats[$('sizeMode').value]?.[1]??edition.h):0;
    if(height)edition.box=Math.max(0,height-edition.top-edition.zone-edition.gap-edition.bottom);
   }
   render();
  };
 }
 $('captionPreset').onchange=()=>{
  const preset=$('captionPreset').value;if(!preset)return;
  const lines=['025 Pikachu','ピカチュウ','Pokémon Crystal','ポケットモンスター クリスタルバージョン'];
  if(preset==='min')lines[1]=lines[3]='';
  if(preset==='jp'){lines[0]='025 ピカチュウ';lines[1]=lines[2]=''}
  lines.forEach((v,i)=>edition['line'+i]=v);
  edition.enabled=true;$('captionPreset').value='';render();
 };
 for(const [id,fill] of [['pack',false],['repeatPack',true]])$(id).onclick=()=>{try{packSheet(fill)}catch(e){$('boardMsg').textContent=e.message}};
 $('crop').onchange=$('boardGuides').onchange=refresh;
}
function layoutControls(){
 const slot=$('layoutPanel');if(!slot)return;
 slot.hidden=!photoPaper();$('freePaper').hidden=$('sizeMode').value!=='free';
 const placement=$('verticalPlacement');
 if(placement)placement.hidden=edition.enabled||!photoPaper()||($('sizeMode').value==='free'&&edition.w===edition.h);
 $('captionBody').hidden=!edition.enabled;
 for(const el of document.querySelectorAll('[data-ed]')){
  const k=el.dataset.ed;el[el.type==='checkbox'?'checked':'value']=edition[k];
 }
 $('pageMargin').disabled=photoPaper();
 $('layoutWarnings').textContent='';
}
function strokeGlyph(ch,font){
 if(/\s/u.test(ch))return [ch==='　'?115:52,[]];
 const latin=font==='Script1'?glyphScript1:glyphSans1;
 if(Object.hasOwn(latin,ch))return latin[ch];
 if(ch==='ー')return [115,[[13,54,94,54]]];
 if(ch==='・')return [75,[[34,52,41,59]]];
 if(ch==='。')return [60,[[12,83,19,77,26,83,19,90,12,83]]];
 if(ch==='、')return [55,[[10,72,29,91]]];
 if(ch==='œ'||ch==='Œ'){
  const [a,b]=ch==='œ'?['o','e']:['O','E'],[w,st]=latin[a],[u,tail]=latin[b];
  return [w+u-16,[...st,...tail.map(line=>line.map((v,i)=>i%2?v:v+w-16))]];
 }
 const [base,mark]=[...ch.normalize('NFD')],jp=glyphjp[base];
 if(!jp)return null;
 // Optical variants of the short strokes for 3.2 mm plotter lettering.
 // Derived from KanjiVG © Ulrich Apel, CC BY-SA 3.0, like jp.js.
 const strokes=base==='ッ'?[[20,42,26,52,29,64],[44,36,51,46,54,58],jp[1][2]]:
  base==='シ'?[[28,14,42,21,51,30],[14,40,28,46,38,55],jp[1][2]]:
  base==='ン'?[[23,23,35,31,43,40],jp[1][1]]:jp[1];
 if(!mark)return [jp[0],strokes];
 const accent=mark==='\u3099'?[[74,13,90,31],[93,2,109,20]]:[[89,12,92,5,100,3,107,9,106,17,99,22,92,20,89,12]];
 return [115,[...strokes.map(s=>s.map((v,i)=>i%2?v:v*.89)),...accent]];
}
function captionGeometry(l,c){
 if(!c.enabled)return [];
 const missing=new Set(),rows=[];
 for(let i=0;i<4;i++){
  const text=c['line'+i].trim().normalize('NFC');if(!text)continue;
  const size=c['size'+i];if(size<=0||size>100)throw Error('Taille de texte invalide.');
  let x=0;const paths=[];
  for(const ch of text){
   const glyph=strokeGlyph(ch,c.font);
   if(!glyph){missing.add(ch);continue}
   const [advance,strokes]=glyph;
   for(const s of strokes){
    const pts=[];for(let j=0;j<s.length;j+=2)pts.push([x+s[j]*size/100,s[j+1]*size/100]);
    paths.push(pts);
   }
   x+=advance*size/100;
  }
  if(!paths.length)continue;
  const points=paths.flat(),xs=points.map(a=>a[0]),ys=points.map(a=>a[1]);
  const left=Math.min(...xs),top=Math.min(...ys);
  rows.push({paths,left,top,w:Math.max(...xs)-left,h:Math.max(...ys)-top});
 }
 if(missing.size)throw Error('Caractères sans tracé : '+[...missing].join(' ')+' — modifie le cartel avant export.');
 if(!rows.length)return [];
 const total=rows.reduce((h,r)=>h+r.h,0)+(rows.length-1)*c.leading;
 const width=l.zone||l.pageWidth-2*l.pad,box=l.textHeight??c.box;
 let y=(l.textY??l.pageHeight-box-c.bottom)+(box-total)/2+c.shift;
 if(y<0||y+total>l.pageHeight||rows.some(r=>r.w>l.pageWidth))throw Error('Le cartel dépasse le papier. Réduis le texte ou décale-le.');
 if(total+2*Math.abs(c.shift)>box||rows.some(r=>r.w>width))l.notes.push('Le cartel dépasse sa zone.');
 if(y<l.offsetY+l.height&&y+total>l.offsetY)l.notes.push('Le cartel chevauche la zone occupée par le dessin.');
 const out=[];let risk=0;
 for(const r of rows){
  const x=(l.pageWidth-width)/2+(width-r.w)*({left:0,center:.5,right:1}[c.align]);
  if(x<0||x+r.w>l.pageWidth)throw Error('Cartel hors papier.');
  for(const pts of r.paths){
   const points=pts.map(([u,v])=>[fmt(x+u-r.left-l.offsetX),fmt(y+v-r.top-l.offsetY)]).filter(([a,b],i,list)=>!i||a!==list[i-1][0]||b!==list[i-1][1]);
   const len=points.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0);
   if(len<.00001)continue;
   if(len<.7)risk++;
   out.push(pathD({points}));
  }
  y+=r.h+c.leading;
 }
 if(risk)l.notes.push(risk+' traits du cartel sous 0,7 mm'+($('fcmFilterSmall').checked?' retirés en FCM.':' à vérifier sur la machine.'));
 return out;
}
function composePaper(l){
 const c=edition,k=$('sizeMode').value,f=formats[k];
 l.notes=[];l.inks=colors;l.letters=[];l.captionIndex=-1;
 if(fixedPaper(k)){
  [l.pageWidth,l.pageHeight]=f||[c.w,c.h];
  if(l.pageWidth<1||l.pageHeight<1)throw Error('Format de papier invalide.');
  if(photoPaper(k)){
   l.zone=c.zone;l.zoneY=c.top;l.textY=c.top+c.zone+c.gap;l.textHeight=c.box;
   if(!c.enabled&&l.pageWidth!==l.pageHeight){
    if(c.vertical==='middle')l.zoneY=(l.pageHeight-c.zone)/2;
    if(c.vertical==='bottom')l.zoneY=l.pageHeight-c.bottom-c.zone;
    if(l.zoneY<0||l.zoneY+c.zone>l.pageHeight||c.zone>l.pageWidth)l.notes.push('La zone de dessin dépasse le papier.');
   }else{
   const surplus=l.pageHeight-l.textY-c.box-c.bottom;
   if(surplus<-.00001||c.zone>l.pageWidth)l.notes.push('Les zones dépassent le format. Vérifie les marges.');
   if(surplus>.00001)l.notes.push(fmt(surplus)+' mm libres sous la marge basse minimale.');
   }
  }else{
   l.zone=Math.min(l.pageWidth,l.pageHeight)-2*l.pad;l.zoneY=l.pad;
  }
  l.offsetX=fmt((l.pageWidth-l.width)/2);l.offsetY=fmt(l.zoneY+(l.zone-l.height)/2);
  if(l.width>l.zone+1e-8||l.height>l.zone+1e-8)l.notes.push('Dessin plus grand que la zone de '+fmt(l.zone)+' mm.'+(mode==='image'?' Largeur conservée.':' Pixel conservé.'));
  if(l.offsetX<0||l.offsetY<0||l.offsetY+l.height>l.pageHeight+.00001)throw Error('Le dessin dépasse le papier. Réduis la taille du dessin ou choisis un autre format.');
 }
 if(c.enabled){
  l.letters=captionGeometry(l,c);
  if(l.letters.length){
   const key=c.ink.toLowerCase(),black=key==='#000000';
   let i=colors.findIndex(t=>t.enabled&&t.color.toLowerCase()===key&&(!penEnabled()||chosenPen(t.color,t.penId).id===chosenPen(key).id));
   if(i<0)i=colors.findIndex(t=>t.enabled&&(penEnabled()?chosenPen(t.color,t.penId).id===chosenPen(key).id:black&&/^#([0-2][0-9a-f]){3}$/i.test(t.color)));
   if(i<0){i=colors.length;l.inks=[...colors,{enabled:true,color:key,count:0}]}
   l.captionIndex=i;
  }
 }
 return l;
}
function artPaths(i,l){
 const original=i<colors.length?makePaths(i,l.s):[];
 const paths=mode!=='image'&&i<colors.length&&$('optimize').checked?optimizePaths(original,i,l.s):original;
 const letters=l.captionIndex===i?l.letters:[];
 return {original:original.concat(letters),paths:paths.concat(letters)};
}
function guideRect(x,y,w,h,color='#008b91'){
 return '<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" stroke="'+color+'" stroke-width=".28" stroke-dasharray="1.5 1" fill="none"/>';
}
function paperInfo(l,fcm){
 if(!l)return;
 const {pageWidth:w,pageHeight:h,zone:z,notes}=l;
 if(w>296||h>296)notes.push('Tapis 12″ · zone utile centrée de 296 mm. Le FCM retranche la demi-différence sur chaque axe dépassant 296 mm.');
 if(w>296||h>296){
  const lines=l.inks.flatMap((c,i)=>c.enabled?fcmGeometry(i,l).lines:[]);
  if(outOfMat(lines,w,h,{w:296,h:296}))notes.push('Hors zone utile. Désactive le cadre FCM si tu découpes le papier à la main.');
 }
 $('layoutWarnings').textContent=notes.join(' ');
 const extra=$('filter').querySelector?.('option[data-caption]');
 if(l.captionIndex===colors.length&&!extra&&typeof Option!=='undefined'){
  const option=new Option('Cartel · '+edition.ink,colors.length);option.dataset.caption='1';$('filter').append(option);
 }else if(extra&&l.captionIndex!==colors.length){extra.remove?.()}
 if(!edition.guides)return;
 let guides=guideRect(0,0,w,h,'#67737a')+guideRect(l.offsetX,l.offsetY,l.width,l.height,'#868686');
 if(z)guides+=guideRect((w-z)/2,l.zoneY,z,z);
 if(edition.enabled)guides+=guideRect((w-(z||w))/2,l.textY??h-edition.box-edition.bottom,z||w,edition.box,'#bd7320');
 if(w>296||h>296)guides+=guideRect(Math.max(0,(w-296)/2),Math.max(0,(h-296)/2),Math.min(w,296),Math.min(h,296),'#c53e3e');
 $('preview').querySelector('svg').insertAdjacentHTML('beforeend','<g pointer-events="none">'+guides+'</g>');
}
// The editable sheet starts at the usable mat origin. Oversize sheets are
// centred along each overflowing axis, with the same offset for every pass.
const boardMats={
 standard:{id:'standard',w:296,h:298,maxW:305,maxH:305},
 long:{id:'long',w:296,h:603,maxW:305,maxH:610}
};
const matKey='pixel-atelier-collage-mat';
function boardMat(){return $('boardMat').value==='long'?boardMats.long:boardMats.standard}
function boardBounds(w=bw(),h=bh(),mat=boardMat()){
 return {dx:Math.max(0,(w-mat.w)/2),dy:Math.max(0,(h-mat.h)/2),
  width:Math.min(w,mat.w),height:Math.min(h,mat.h)};
}
function selectBoardMat(value,reset=true){
 const m=value==='long'?boardMats.long:boardMats.standard;
 $('boardMat').value=m.id;
 $('precut').checked=m.id==='standard';
 if(reset){$('bw').value=m.w;$('bh').value=m.h}
 $('matInfo').textContent='Zone utile '+m.w+' × '+m.h+' mm · '+(m.id==='long'?'La feuille Canson 24 × 32 cm tient entière.':'Pour le Canson entier, sélectionne le tapis long.');
 try{localStorage.setItem(matKey,m.id)}catch{}
}
function initBoardMat(){
 let id='standard';
 try{id=localStorage.getItem(matKey)}catch{}
 selectBoardMat(id);
 $('fullMat').onclick=()=>{selectBoardMat(boardMat().id);refresh()};
 $('boardMat').onchange=()=>{selectBoardMat($('boardMat').value);refresh()};
}
function outOfMat(lines,w,h,mat=boardMat()){
 const {dx,dy}=boardBounds(w,h,mat);
 return lines.some(l=>l.points.some(([x,y])=>x<dx-1e-6||x>w-dx+1e-6||y<dy-1e-6||y>h-dy+1e-6));
}
const sheetPlans={p10:[100,150,2,2],p13:[180,130,1,2],p15:[200,150,1,2],p20:[200,300,1,1]};
function turnSheetItem(t){
 for(const l of t.lines)l.points=l.points.map(([x,y])=>[t.h-y,x]);
 if(t.fcmBase)t.turns=(t.turns+1)%4;
 [t.w,t.h]=[t.h,t.w];
}
function packSheet(fill){
 const k=$('plan').value,[w,h,cols,rows]=sheetPlans[k],capacity=cols*rows;
 if(!items.length)throw Error('Ajoute un projet au collage.');
 if(items.length>capacity)throw Error('Trop de projets pour cette planche.');
 const list=structuredClone(items);
 if(fill)while(list.length<capacity)list.push(structuredClone(current()||items[0]));
 const small=$('precut').checked;
 const W=small?200:240,H=small?300:320;
 list.forEach((t,i)=>{
  if(Math.abs(t.w-h)<.001&&Math.abs(t.h-w)<.001)turnSheetItem(t);
  if(Math.abs(t.w-w)>.001||Math.abs(t.h-h)>.001)throw Error('Format incompatible pour '+t.name+' — aucun redimensionnement appliqué.');
  t.x=(W-cols*w)/2+i%cols*w;t.y=(H-rows*h)/2+Math.floor(i/cols)*h;
  t.cuts=$('packFrames').checked;
 });
 items=list;active=0;$('bw').value=W;$('bh').value=H;refresh();
}
function marks(){
 if(!$('crop').checked)return [];
 const paths=new Map();
 for(const t of items)for(const x of [t.x,t.x+t.w])for(const y of [t.y,t.y+t.h]){
  const sx=x===t.x?-1:1,sy=y===t.y?-1:1;
  for(const [a,b] of [[sx,0],[0,sy]]){
   // Shared seam on a pre-cut sheet: use a short inward cut at the trim line.
   const edgeX=x===0||x===bw(),edgeY=y===0||y===bh();
   let points=[[x,y],[x+a*3,y+b*3]];
   if(a&&edgeX&&!edgeY)points=[[x,y],[x-a*3,y]];
   if(b&&edgeY&&!edgeX)points=[[x,y],[x,y-b*3]];
   const [u,v]=points[1];
   if(u<0||v<0||u>bw()||v>bh())continue;
   if(items.some(r=>u>r.x&&u<r.x+r.w&&v>r.y&&v<r.y+r.h))continue;
   const line={points,registration:true,closed:false,cut:true,color:'#cc4934'};
   paths.set(pathD(line),line);
  }
 }
 return [...paths.values()];
}
function inkKey(l){return penEnabled()?chosenPen(l.color,l.penId).id:l.color.toLowerCase()}
function isTrimFrame(l,t){
 return l.points.every(([x,y])=>(x===0||x===t.w)&&(y===0||y===t.h));
}
function machineCuts(cuts,w,h){
 const {dx,dy}=boardBounds(w,h);
 const result=new Map(),edges=new Map();
 let adjusted=false;
 for(const l of cuts){
  if(l.registration){
   const [[x,y],[u,v]]=l.points,vertical=x===u,pos=vertical?x:y;
   const min=vertical?dy:dx,max=(vertical?h:w)-min,margin=vertical?dx:dy;
   if(pos===0||pos===(vertical?w:h))continue;
   if(pos<margin||pos>(vertical?w:h)-margin||max-min<3){adjusted=true;continue}
   const start=Math.min(vertical?y:x,vertical?v:u);
   const lo=Math.max(min,Math.min(start,max-3)),hi=lo+3;
   if(lo!==start)adjusted=true;
   const key=vertical+':'+pos;
   if(!edges.has(key))edges.set(key,[]);
   edges.get(key).push({vertical,pos,lo,hi,l});
   continue;
  }
  const pts=l.points,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
  // Only adapt rectangular trim frames. Preserve arbitrary imported cutting paths.
  if(!l.trimFrame||!l.closed||pts.length<4||pts.length>5||new Set(pts.slice(0,4).map(String)).size!==4||
   !pts.every(([x,y],i)=>{const [u,v]=pts[(i+1)%pts.length];return (x===a||x===b)&&(y===c||y===d)&&(x===u||y===v)})||
   (!dx&&!dy&&boardMat().id!=='long')){
   result.set(pathD(l),l);continue;
  }
  for(const [vertical,pos,start,end] of [[true,a,c,d],[true,b,c,d],[false,c,a,b],[false,d,a,b]]){
   const limit=vertical?w:h,margin=vertical?dx:dy,low=vertical?dy:dx,high=(vertical?h:w)-low;
   const lo=Math.max(start,low),hi=Math.min(end,high);
   if(pos<margin||pos>limit-margin||hi<=lo||((dx||dy)&&(pos===0||pos===limit))){adjusted=true;continue}
   if(lo!==start||hi!==end)adjusted=true;
   const key=vertical+':'+pos;
   if(!edges.has(key))edges.set(key,[]);
   edges.get(key).push({vertical,pos,lo,hi,l});
  }
 }
 for(const group of edges.values()){
  const merged=[];
  for(const e of group.sort((a,b)=>a.lo-b.lo)){
   const last=merged.at(-1);
   if(last&&last.hi>=e.lo)last.hi=Math.max(last.hi,e.hi);
   else merged.push(e);
  }
  for(const {vertical,pos,lo,hi,l} of merged){
   const line={...l,closed:false,points:vertical?[[pos,lo],[pos,hi]]:[[lo,pos],[hi,pos]]};
   result.set(pathD(line),line);
  }
 }
 return {lines:[...result.values()],adjusted};
}
function sheetStats(){
 const w=bw(),h=bh(),lines=[],cuts=marks(),keys=new Set(),boxes=new Set();let area=0,overlap=false;
 for(const t of items){
  const key=[t.x,t.y,t.w,t.h].join(',');
  if(!boxes.has(key)){
   for(const prev of boxes){
    const [x,y,a,b]=prev.split(',').map(Number);
    if(Math.min(x+a,t.x+t.w)>Math.max(x,t.x)+1e-6&&Math.min(y+b,t.y+t.h)>Math.max(y,t.y)+1e-6)overlap=true;
   }
   boxes.add(key);area+=t.w*t.h;
  }
  for(const l of t.lines){
   if(l.cut&&!t.cuts)continue;
   if(!l.cut)keys.add(inkKey(l));
   (l.cut?cuts:lines).push({...l,trimFrame:l.cut&&isTrimFrame(l,t),points:l.points.map(([x,y])=>[x+t.x,y+t.y])});
  }
 }
 const mat=boardMat(),areaName=mat.w+' × '+mat.h+' mm',tooLarge=w>mat.maxW||h>mat.maxH;
 const trim=machineCuts(cuts,w,h);
 const bad=outOfMat(lines,w,h)||outOfMat(trim.lines,w,h);
 $('sheetStats').textContent=boxes.size+' dessin(s) · '+w+' × '+h+' mm · '+(overlap?'Chevauchement à corriger':fmt(area/100)+' cm² · '+(100*area/(w*h)).toFixed(1)+' % de la planche · '+(100*area/76800).toFixed(1)+' % du Canson')+' · '+keys.size+' stylos · '+Math.max(0,keys.size-1)+' changement(s) minimum.'+(tooLarge?' Papier trop grand pour ce tapis.':'')+(bad?' Tracés hors des '+areaName+' utiles. Vérifie les contours et les repères.':'')+($('crop').checked&&!marks().length?' Aucun espace extérieur pour des repères.':'');
 $('sheetStats').textContent+=' FCM · '+trim.lines.length+' tracé(s) de découpe.'+(trim.adjusted?' Papier prédécoupé requis. Bords de feuille omis, coupes limitées à la zone utile. Finir les extrémités à la main.':'');
 const reason=!items.length?'Ajoute un dessin au collage.':
  tooLarge?(w<=305&&h<=610?'Choisis le tapis long pour cette feuille.':'Feuille trop grande pour le tapis. Vérifie ses dimensions.'):
  items.some(outside)?'Un élément dépasse de la feuille. Repositionne-le.':
  outOfMat(lines,w,h)?'Un dessin dépasse la zone utile de '+areaName+'. Rapproche-le du centre.':
  bad?'Une découpe importée dépasse la zone utile de '+areaName+'. Rapproche son élément du centre.':
  !lines.length&&!trim.lines.length?'Aucun tracé dans la zone utile.':'';
 $('boardFcm').disabled=!!reason;
 $('boardFcm').title=reason;
 const msg=$('fcmReason');
 if(msg)msg.textContent=reason?'FCM indisponible · '+reason:'';
}
function sheetGuides(){
 const w=bw(),h=bh(),svg=$('board').querySelector('svg');
 let html=marks().map(l=>svgLine(l,true)).join('');
 if($('boardGuides').checked){
  html+=items.map(t=>guideRect(t.x,t.y,t.w,t.h)).join('');
  const box=boardBounds();if(box.dx||box.dy)html+=guideRect(box.dx,box.dy,box.width,box.height,'#c53e3e');
 }
 svg.querySelector('[data-sheet-guides]')?.remove();
 if(html)svg.insertAdjacentHTML('beforeend','<g data-sheet-guides="1" pointer-events="none">'+html+'</g>');
}

// Image dimensions are independent of the sampling grid.
function imageRatio(){return edition.aspect>0?edition.aspect:H/W}
function imageModeSettings(c){
 c.group='zone';
 if(!['outline','hatch','horizontal','vertical','fill','cross','dots'].includes(c.mode))c.mode='hatch';
}
function imageWidth(p){
 if(p.atelier==='image'&&!p.edition?.aspect){
  if(p.lattice?.on)return p.W*p.lattice.p;
  if(fixedPaper(p.sizeMode)||p.sizeMode==='sheet')return p.W*(p.pixelSize||2);
 }
 return p.width??128;
}
function imageControls(){
 const photo=mode==='image';
 $('pixelSize').hidden=photo;$('pixelSize').previousElementSibling.hidden=photo;
 if(!photo)return;
 $('width').disabled=false;$('width').parentElement.hidden=false;
 $('imageHeight').value=fmt(Number($('width').value)*imageRatio());
}
function regionPaths(index,s){
 const c=colors[index],dy=W*s*imageRatio()/H;
 const loops=loopsFor(index).map(loop=>{
  if(edition.smoothing)loop=softContour(loop);
  return loop.map(([x,y])=>[x*s,y*dy]);
 });
 const point=([x,y])=>fmt(x)+' '+fmt(y);
 if(c.mode==='outline')return loops.map(loop=>'M'+loop.map(point).join('L')+'Z');
 const sync=typeof lattice!=='undefined'&&syncMode(c);
 const angle=c.mode==='horizontal'?0:c.mode==='vertical'?90:c.angle;
 const paths=[];
 for(const a of c.mode==='cross'?[angle,angle+90]:[angle]){
  const rad=(a%180)*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad);
  const diagonal=sync&&a===45;
  const step=sync?lattice.p/lattice.n/(diagonal?Math.SQRT2:1):c.mode==='fill'?number('pen',.05,3)*.85:c.spacing;
  const phase=sync&&(!diagonal||lattice.phase==='jonctions')?.5:0;
  const rows=new Map();
  // Intersect each edge only with the rows it crosses. Half-open intervals
  // count shared vertices once. Even-odd pairing handles holes and islands.
  for(const loop of loops)for(let i=1;i<loop.length;i++){
   const [x,y]=loop[i-1],[u,v]=loop[i];
   const p=(y*cos-x*sin)/step-phase,q=(v*cos-u*sin)/step-phase;
   if(Math.abs(q-p)<1e-10)continue;
   for(let k=Math.ceil(Math.min(p,q)-1e-9);k<Math.max(p,q)-1e-9;k++){
    const t=(k-p)/(q-p),hit=[x+t*(u-x),y+t*(v-y)];
    if(!rows.has(k))rows.set(k,[]);
    rows.get(k).push({hit,pos:hit[0]*cos+hit[1]*sin,edge:loop[i]});
   }
  }
  let previous=null;
  for(const k of [...rows.keys()].sort((a,b)=>a-b)){
   const hits=rows.get(k).sort((a,b)=>a.pos-b.pos);
   for(let j=1;j<hits.length;j+=2){
    if(paths.length>180000)throw Error("Trop de trajectoires. Augmente le pas.");
    let left=hits[j-1],right=hits[j];
    if(right.pos-left.pos<1e-7)continue;
    if(c.mode==='dots'){
     for(let m=Math.ceil(left.pos/step);m*step<right.pos;m++){
      if(paths.length>180000)throw Error("Trop de points. Augmente le pas.");
      const delta=m*step-left.pos,x=left.hit[0]+delta*cos,y=left.hit[1]+delta*sin;
      const len=Math.min(step*.3,number('pen',.05,3),right.pos-m*step);
      paths.push('M'+point([x,y])+'L'+point([x+len*cos,y+len*sin]));
     }
     continue;
    }
    // A connector may only follow the same straight boundary edge.
    const join=$('optimize').checked&&!sync&&previous&&previous.k===k-1;
    if(join&&previous.edge===right.edge)[left,right]=[right,left];
    if(join&&previous.edge===left.edge&&Math.hypot(previous.x-left.hit[0],previous.y-left.hit[1])<=step*1.6){
     paths[paths.length-1]+='L'+point(left.hit)+'L'+point(right.hit);
    }else paths.push('M'+point(left.hit)+'L'+point(right.hit));
    previous={k,edge:right.edge,x:right.hit[0],y:right.hit[1]};
   }
  }
 }
 return paths;
}
