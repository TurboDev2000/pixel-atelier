// Run with node v2/test.cjs from the repository root. No dependencies.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function load(path){
 const html=fs.readFileSync(path,'utf8');
 const shared=['Sans1','Script1','jp','collection'].map(k=>fs.readFileSync(__dirname+'/../'+k+'.js','utf8')).join('\n');
 const script=shared+'\n'+html.match(/<script>([\s\S]*)<\/script>/)[1].replaceAll('safe(()=>importImage(DEMO))();','');
 const els={},empty=()=>[],noop=()=>{};
 function field(id){
  return els[id]??={value:({pen:.4,filter:'all',width:64,pixelSize:2,pageMargin:0,sizeMode:'sheet',previewMode:'svg',bw:296,bh:296,profile:'classic'})[id]??'',
   type:['optimize','frame','fcmFrame','fcmFilterSmall'].includes(id)?'checkbox':'text',
   textContent:'',checked:false,addEventListener:(type,fn)=>{if(type==='keydown')field(id).keyFn=fn},querySelectorAll:empty,querySelector:()=>({insertAdjacentHTML:noop}),
   parentElement:{nextElementSibling:{}},previousElementSibling:{},closest:()=>({}),replaceChildren:noop,append:noop};
 }
 const ctx=vm.createContext({document:{getElementById:field,createElement:()=>({}),querySelectorAll:empty,body:{classList:{toggle:noop}}},
  console,structuredClone,TextEncoder,TextDecoder,Blob,setTimeout,clearTimeout,assert,fs});
 const run=s=>vm.runInContext(s,ctx);
 run(script+'\n;download=(name,data)=>globalThis.saved=data');
 return run;
}
const run=load(__dirname+'/index.html');
const classic=load(__dirname+'/../pixel-atelier.html');
const init=`
W=H=3;ids=[0,0,0,0,1,0,0,0,0];source=DEMO;
colors=['#101010','#ee8822','#0077cc','#ffffff'].map((color,i)=>({color,mode:'hatch',group:'zone',count:ids.filter(x=>x===i).length,angle:45,enabled:true,spacing:1.3,diameter:.55,margin:.08}));
automaticColorRules();buildSVG().svg`;
assert.equal(run(init),classic(init));
run(`
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-9,x+' != '+y);
const parse=d=>fcmPolylines(d)[0].points;
const oldSVG=buildSVG().svg;
assert.equal(lattice.on,false);
$('save').onclick();const old=JSON.parse(saved);delete old.lattice;
startGrid();
for(const [p,n] of [[1.8,1],[2.8,2],[2,1],[2,3],[2.5,4]]){
 lattice.p=p;lattice.n=n;
 const {e,d}=spacing(p,n);
 near(e,p/n);near(d,e/Math.SQRT2);
 const isolated=(mode,x,y)=>syncPaths({...colors[0],mode},[[x,y]],p,n,false).map(parse);
 for(const mode of ['hatch','horizontal','vertical']){
  const a=isolated(mode,0,0),b=isolated(mode,3,7);
  assert.equal(a.length,mode==='hatch'?2*n-1:n);
  a.forEach((pair,i)=>pair.forEach(([x,y],j)=>{
   near(b[i][j][0]-x,p*3);near(b[i][j][1]-y,p*7);
  }));
  const c={...colors[0],mode};
  const cells=[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2],[5,4]];
  const paths=syncPaths(c,cells,p,n,false);
  assert.equal(new Set(paths).size,paths.length);
  const canonical=list=>list.map(parse).map(l=>JSON.stringify(l.sort())).sort().join(';');
  assert.equal(canonical(paths),canonical(syncPaths(c,cells,p,n,true)));
  for(const path of paths){
   const [[x,y],[u,v]]=parse(path);
   assert.ok(Math.hypot(u-x,v-y)>1e-9);
   const k=mode==='hatch'?(y-x)/e:mode==='horizontal'?y/e-.5:x/e-.5;
   near(k,Math.round(k));
   for(let j=1;j<100;j++){
    const a=(x+(u-x)*j/100)/p,b=(y+(v-y)*j/100)/p;
    assert.ok(cells.some(([i,h])=>a>=i-1e-9&&b>=h-1e-9&&a<=i+1+1e-9&&b<=h+1+1e-9));
   }
  }
 }
 for(const [[x]] of isolated('vertical',0,0))for(const [[,y]] of isolated('horizontal',0,0))
  assert.ok(isolated('hatch',0,0).some(([[a,b],[u,v]])=>x>=a&&x<=u&&y>=b&&y<=v&&Math.abs(y-x-b+a)<1e-9));
}
lattice.p=2.8;lattice.n=2;lattice.grid=true;
$('optimize').checked=true;render();
assert.equal($('preview').innerHTML,buildSVG().svg);
assert.ok(!lastSVG.includes('guide'));
$('save').onclick();const project=JSON.parse(saved);
stopGrid();$('optimize').checked=false;assert.equal(buildSVG().svg,oldSVG);
restoreProject(project);assert.equal(JSON.stringify(lattice),JSON.stringify(project.lattice));
assert.equal(colors[3].enabled,false);
ids=[0,1,2,1,0,2,0,1,2];automaticColorRules();
$('previewMode').value='fcm';$('fcmFrame').checked=true;render();
assert.equal($('preview').innerHTML,buildFCMPreview().svg);
for(const i of [0,1,2]){
 const one=buildSVG(i).svg,all=buildSVG('all').svg;
 for(const d of makePaths(i,lattice.p))assert.ok(one.includes(d)&&all.includes(d));
 const {lines}=fcmGeometry(i),bytes=buildFCM(i).content;
 const decoded=readFCM(bytes.buffer,'test.fcm').lines.filter(l=>!l.cut);
 assert.equal(decoded.length,lines.length-1);
 decoded.forEach((l,j)=>l.points.forEach((pt,k)=>pt.forEach((v,a)=>near(v,Math.round(lines[j].points[k][a]*100)/100))));
 for(const line of decoded)assert.ok($('preview').innerHTML.includes(pathD(line)));
}
const beforeFilter=structuredClone(lattice);
lattice.p=1.2;lattice.n=4;
$('fcmFilterSmall').checked=false;
const full=fcmGeometry(0);
$('fcmFilterSmall').checked=true;
const filtered=fcmGeometry(0);
assert.ok(filtered.ignored>0);
assert.equal(full.count,filtered.count+filtered.ignored);
for(const line of filtered.lines)assert.ok(full.lines.some(original=>pathD(original)===pathD(line)));
$('fcmFilterSmall').checked=false;lattice=beforeFilter;
const single={...colors[0],group:'pixel',margin:.08};
for(const d of syncPaths(single,[[0,0]],2,4,true))for(const point of parse(d))
 for(const v of point)assert.ok(v>=.16-1e-10&&v<=1.84+1e-10);
const first=fromEditor('A'),second=fromProject({...project,sizeMode:'custom',lattice:{...project.lattice,p:1.8,n:1}},'B');
assert.equal(lattice.p,2.8);
second.x=150;items=[first,second];
zipFiles=list=>list;boardExport('svg');assert.equal(saved.length,3);
boardExport('fcm');assert.equal(saved.length,3);
restoreProject(old);assert.equal(lattice.on,false);assert.equal(buildSVG().svg,oldSVG);
// Two different inks meeting at a vertical or horizontal pixel boundary.
for(const axis of [0,1])for(const reverse of [false,true])for(const n of [1,2,3,4]){
 W=axis?1:2;H=axis?2:1;ids=reverse?[1,0]:[0,1];
 colors=colors.slice(0,2);colors[1].mode=axis?'vertical':'horizontal';
 lattice={...freshSync(),on:true,p:2.8,n,classic:structuredClone(colors)};
 $('fcmFilterSmall').checked=false;$('previewMode').value='svg';
 render();const baseline=lastSVG,straight=buildSVG(1).svg;
 $('syncPhase').value='jonctions';$('syncPhase').onchange();
 assert.notEqual(lastSVG,baseline);assert.equal(lastSVG,$('preview').innerHTML);
 assert.equal(buildSVG(1).svg,straight);
 const p=lattice.p,e=p/n;
 const boundary=(points,at)=>points.filter(q=>Math.abs(q[axis]-at)<1e-9).map(q=>q[1-axis]).sort((a,b)=>a-b);
 for(const i of [0,1]){
  const paths=makePaths(i,p);
  assert.equal(paths.length,i?n:2*n);
  for(const path of paths){
   assert.ok(buildSVG(i).svg.includes(path));
   const pair=parse(path);assert.equal(pair.length,2);
   if(!i)for(const [x,y] of pair)near((y-x)/e-.5,Math.round((y-x)/e-.5));
  }
  const ends=boundary(paths.flatMap(parse),p);
  assert.equal(ends.length,n);ends.forEach((v,j)=>near(v,(j+.5)*e));
 }
 const layout=drawingLayout(),edge=p+(axis?layout.offsetY:layout.offsetX);
 const fcmEnds=[0,1].map(i=>boundary(readFCM(buildFCM(i).content.buffer,'test.fcm').lines.filter(l=>!l.cut).flatMap(l=>l.points),edge));
 assert.equal(fcmEnds[0].length,n);assert.deepEqual(fcmEnds[0],fcmEnds[1]);
 $('save').onclick();const sample=JSON.parse(saved);restoreProject(sample);
 assert.equal(lattice.phase,'jonctions');delete sample.lattice.phase;restoreProject(sample);
 assert.equal(lattice.phase,'intersections');assert.equal(lastSVG,baseline);
}
console.log('OK: junctions, geometry, clipping, optimization, SVG, FCM round trip, board, classic parity, save/load');
`);
if(process.argv[2])for(const [i,p] of JSON.parse(fs.readFileSync(process.argv[2])).entries()){
 run('restoreProject('+JSON.stringify(p)+');startGrid();lattice.p=2.8;lattice.n=2;render();');
 fs.writeFileSync('proof'+i+'.svg',run('buildSVG().svg'));
}
for(const runner of [classic,run])runner(`
{
const modern=typeof lattice!=='undefined';
W=H=3;ids=[0,1,2,0,1,2,0,1,2];source=DEMO;
colors=['#000000','#ff6600','#0044ee'].map((color,i)=>({color,mode:'outline',group:'zone',count:3,angle:45,enabled:true,spacing:1.3,diameter:.55,margin:.08}));
edition=captionDefaults();if(modern)lattice=freshSync();
$('sizeMode').value='sheet';$('pixelSize').value=2;$('optimize').checked=false;
automaticColorRules();const baseline=buildSVG().svg;$('save').onclick();const legacy=JSON.parse(saved);delete legacy.edition;
for(const k of Object.keys(formats)){
 $('sizeMode').value=k;choosePaper(k);edition.enabled=false;
 const [w,h,p,z,top]=formats[k],l=drawingLayout();
 assert.equal(l.pageWidth,w);assert.equal(l.pageHeight,h);
 assert.equal(l.letters.length,0);assert.equal(l.offsetX,(w-W*l.s)/2);
 if(!p)continue;
 assert.equal(l.s,p);assert.equal(l.offsetY,top+(z-H*p)/2);
 for(const [vertical,y] of [['middle',(h-H*p)/2],['bottom',h-edition.bottom-(z+H*p)/2],['top',l.offsetY]]){
  edition.vertical=vertical;
  assert.equal(drawingLayout().offsetY,fmt(y));
  $('save').onclick();const state=JSON.parse(saved);edition.vertical='top';restoreProject(state);
  assert.equal(drawingLayout().offsetY,fmt(y));
  edition.enabled=true;assert.equal(drawingLayout().offsetY,l.offsetY);edition.enabled=false;
 }
 if(modern){assert.equal(lattice.phase,'jonctions');assert.equal(lattice.n,1)}
 else assert.ok(colors.every(c=>c.spacing===1.3));
 Object.assign(edition,{enabled:true,line0:'025 Pikachu',line1:'ピカチュウ',line2:'Pokémon Crystal',line3:'ポケットモンスター クリスタルバージョン'});
 const a=buildSVG(),g=a.layout;
 assert.equal(g.captionIndex,0);assert.ok(g.letters.length>40);assert.ok(!a.svg.includes('<text'));
 assert.equal(colorExportFiles().length,3);
 for(const d of g.letters)assert.ok(a.svg.includes(d)&&buildSVG(0).svg.includes(d));
 for(let i=0;i<3;i++){
  const svg=buildSVG(i).svg;
  assert.ok(svg.includes('translate('+g.offsetX+' '+g.offsetY+')'));
  for(const d of makePaths(i,l.s))assert.ok(svg.includes(d));
 }
 $('fcmFrame').checked=false;$('fcmFilterSmall').checked=false;
 const fcm=buildFCM(0);assert.equal(fcm.count,makePaths(0,l.s).length+g.letters.length);
 $('fcmFilterSmall').checked=true;const withCaption=buildFCM(0).count;edition.enabled=false;assert.equal(withCaption-buildFCM(0).count,g.letters.length);edition.enabled=true;$('fcmFilterSmall').checked=false;
 $('save').onclick();const example=JSON.parse(saved);restoreProject(example);assert.equal(buildSVG().svg,a.svg);
 assert.equal(fromProject(example,'A').lines.length,fromEditor('A').lines.length);
 edition.line1='';edition.line3='';const two=drawingLayout().letters;
 edition.line1=edition.line2;edition.line2='';edition.size1=edition.size2;
 assert.deepEqual(drawingLayout().letters,two);edition.size1=4;
 edition.line1='あいう日本語';assert.ok(drawingLayout().letters.length);
 edition.line1='😀';assert.throws(()=>drawingLayout(),/sans tracé/);
 edition.line1='';edition.ink='#13c544';assert.equal(drawingLayout().inks.length,4);edition.ink='#000000';
 if(k==='p10'){
  W=H=56;assert.equal(drawingLayout().offsetX,8);assert.equal(drawingLayout().offsetY,10);
  W=57;assert.ok(drawingLayout().notes.some(x=>x.includes('plus grand')));W=H=3;
 }
}
$('sizeMode').value='free';edition.w=123;edition.h=198;assert.equal(drawingLayout().pageHeight,198);
for(const [k,n] of [['p10',4],['p13',2],['p15',2],['p20',1]]){
 $('sizeMode').value=k;choosePaper(k);edition.enabled=true;edition.line0='025 Pikachu';
 $('plan').value=k;$('precut').checked=true;$('packFrames').checked=false;
 $('fcmFrame').checked=true;active=0;items=[fromEditor('test')];const original=structuredClone(items[0]);
 const realRefresh=refresh;refresh=()=>{};packSheet(true);refresh=realRefresh;
 assert.equal(items.length,n);assert.ok(!items.some(outside));assert.equal(bw(),200);assert.equal(bh(),300);
 if(k==='p15'||k==='p13')items[0].lines.forEach((l,i)=>l.points.forEach(([x,y],j)=>{
  const [u,v]=original.lines[i].points[j];assert.equal(x,original.h-v);assert.equal(y,u);
 }));
 $('crop').checked=true;assert.ok(marks().every(l=>l.cut));$('crop').checked=false;
 const z=zipFiles;zipFiles=list=>list;boardExport('fcm');assert.equal(saved.length,3);
 for(const file of saved)assert.ok(!readFCM(file.content.buffer,'a.fcm').lines.some(l=>l.cut));
 if(k==='p10'){
  items[0].cuts=true;$('boardFcm').disabled=false;sheetStats();assert.equal($('boardFcm').disabled,false);
  boardExport('fcm');
  for(const file of saved)assert.equal(readFCM(file.content.buffer,'a.fcm').lines.filter(l=>l.cut).length,2);
  const outsideCut={closed:true,cut:true,points:[[3,0],[4,0],[4,8],[3,8],[3,0]]};
  assert.ok(outOfMat(machineCuts([outsideCut],200,300).lines,200,300));
 }
 items.forEach(t=>t.cuts=true);
 $('boardFcm').disabled=false;sheetStats();assert.equal($('boardFcm').disabled,false);
 boardExport('fcm');
 for(const file of saved){
  const cuts=readFCM(file.content.buffer,'a.fcm').lines.filter(l=>l.cut);
  assert.equal(cuts.length,({p10:2,p15:1,p13:5,p20:0})[k]);
 }
 $('crop').checked=true;
 for(const keep of [false,true]){
  items.forEach(t=>t.cuts=keep);
  $('boardFcm').disabled=true;sheetStats();assert.equal($('boardFcm').disabled,false);
  boardExport('fcm');
  for(const file of saved){
   const decoded=readFCM(file.content.buffer,'a.fcm').lines;
   assert.ok(!outOfMat(decoded,200,298));
   if(k==='p10'&&keep)assert.equal(decoded.filter(l=>l.cut).length,2);
  }
 }
 $('crop').checked=false;
 zipFiles=z;
}
restoreProject(legacy);assert.equal(edition.enabled,false);assert.equal(buildSVG().svg,baseline);
console.log(modern?'V2':'V1','OK photos, cartels, kana, kanji, exports, Canson, rotations, legacy');
}
`);
for(const execute of [classic,run])execute(`
{
 const s=$('species'),grid=$('sprites');
 s.options=[1,3,7];s.selectedIndex=0;
 Object.defineProperty(s,'value',{get(){return String(s.options[s.selectedIndex]||'')}});
 grid.children=[];dex={data:{1:{},3:{},7:{}}};
 showSprites();assert.ok($('prevDex').disabled);
 $('nextDex').onclick();assert.equal(s.value,'3');
 $('dex').keyFn({key:'ArrowRight',target:s,preventDefault:()=>{}});stepDex(1);assert.equal(s.value,'7');assert.ok($('nextDex').disabled);
 $('prevDex').onclick();assert.equal(s.value,'3');
 s.options=[];s.selectedIndex=-1;showSprites();stepDex(1);
 assert.ok($('prevDex').disabled&&$('nextDex').disabled);
}
`);
console.log('V1/V2 OK navigation catalogue filtré, limites et liste vide');
for(const execute of [classic,run])execute(`
{
 $('penOn').checked=true;
 const name='006-01-FF5A00-P.fcm';
 const file={ink:'#ff5a00',penId:4,name};
 const f=orderedFCM([file,{...file,penId:2}]);
 assert.equal(f[0].name,'1-2-Jaune-'+name);
 assert.equal(f[1].name,'2-4-Orange-fonce-'+name);
 for(const n of [f[1].name,'2-Orange-fonce-'+name]){
  assert.equal(passBase(n),'006');assert.equal(fcmPenPrefix(n).pen.id,4);
 }
 $('penOn').checked=false;assert.equal(orderedFCM([file])[0].name,'1_'+name);
}
`);
console.log('V1/V2 OK noms FCM EMOTT, tri et réimport ancien/nouveau');
for(const execute of [classic,run])execute(`
{
 mode='image';edition=captionDefaults();edition.smoothing=false;edition.aspect=.5;
 const modern=typeof lattice!=='undefined';if(modern)lattice=freshSync();
 $('width').value=60;$('sizeMode').value='s15';$('filter').value='all';$('optimize').checked=false;
 $('fcmFrame').checked=false;$('fcmFilterSmall').checked=false;
 colors=[{color:'#101010',enabled:true,mode:'horizontal',spacing:2,angle:45,group:'pixel',diameter:.5,margin:0}];
 imageModeSettings(colors[0]);assert.equal(colors[0].group,'zone');
 for(const n of [96,192,256]){
  W=n;H=n/2;ids=Array(W*H).fill(0);
  const l=drawingLayout();assert.equal(l.width,60);assert.equal(l.height,30);
  const paths=makePaths(0,l.s);assert.equal(paths.length,15);assert.equal(paths[1],'M0 2L60 2');
  assert.equal(buildFCM(0).count,15);
 }
 W=H=3;ids=[0,0,0,0,-1,0,0,0,0];edition.aspect=1;
 assert.deepEqual(makePaths(0,20).filter(d=>d.includes(' 30L')),['M0 30L20 30','M40 30L60 30']);
 ids=[0,-1,0,0,-1,0,0,-1,0];assert.equal(makePaths(0,20).length,60);
 colors[0].mode='outline';assert.equal(makePaths(0,20).length,2);
 edition.smoothing=true;assert.notEqual(makePaths(0,20)[0].slice(0,4),'M0 0');
 if(modern){
  colors[0].mode='horizontal';lattice.on=true;lattice.p=2;lattice.n=1;lattice.classic=structuredClone(colors);
  assert.equal(drawingLayout().width,60);assert.ok(makePaths(0,20).some(d=>d==='M0 31L20 31'));
  colors[0].mode='hatch';const first=makePaths(0,20);lattice.phase='jonctions';assert.notDeepEqual(first,makePaths(0,20));
 }
 const before=buildSVG().svg;$('save').onclick();const project=JSON.parse(saved);
 assert.equal(imageWidth(project),60);assert.ok(fromProject(project,'image').lines.length);
 assert.equal(before,buildSVG().svg);
}
`);
console.log('V1/V2 OK zones Image, résolution, proportions, trous, lissage, FCM et phases');
for(const execute of [classic,run])execute(`
{
 if(typeof lattice!=='undefined')lattice=freshSync();
 $('canvas').getContext=()=>({drawImage(){},getImageData(x,y,w,h){
  const data=new Uint8ClampedArray(w*h*4);
  for(let i=0;i<w*h;i++){data[i*4]=(i%w<w/2)?255:0;data[i*4+3]=255}
  return {data};
 }});
 $('flat').getContext=()=>({fillRect(){}});
 $('levels').value=2;$('detail').value='96';$('width').value=120;
 const im={width:400,height:253};photoPalette(im);
 assert.equal(colors.length,2);assert.ok(colors.every(c=>c.group==='zone'&&c.mode==='hatch'));
 colors[0].spacing=1.77;colors[0].angle=75;
 $('detail').value='192';photoPalette(im,false);
 assert.equal(colors[0].spacing,1.77);assert.equal(colors[0].angle,75);
 assert.ok(Math.abs(drawingLayout().height-75.9)<1e-8);
 assert.equal($('pixelSize').hidden,true);assert.equal($('width').disabled,false);
 $('save').onclick();const savedImage=JSON.parse(saved),expected=buildSVG().svg;
 restoreProject(savedImage);assert.equal(buildSVG().svg,expected);
 $('sizeMode').value='p10';choosePaper('p10');assert.equal(drawingLayout().width,84);
 mode='pixel';render();assert.equal($('pixelSize').hidden,false);
}
`);
console.log('V1/V2 OK import Image, détail, réglages, sauvegarde et retour Pixel');
for(const execute of [classic,run])execute(`
{
 const memory=new Map();globalThis.localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
 const oldRefresh=refresh,oldZip=zipFiles;refresh=()=>{};zipFiles=x=>x;
 $('penOn').checked=false;$('crop').checked=false;
 const stroke=(color,y)=>({color,points:[[10,y],[85,y]],closed:false,cut:false});
 const frame={color:'#aaaaaa',points:[[0,0],[100,0],[100,150],[0,150],[0,0]],closed:true,cut:true};
 const testItem=()=>item('test',[stroke('#112233',40),stroke('#557788',70),structuredClone(frame)],100,150);
 initBoardMat();assert.deepEqual([bw(),bh()],[296,298]);
 items=[testItem()];active=0;items[0].x=16;items[0].y=30;
 const snapshot=JSON.stringify(items);
 $('boardMat').value='long';$('boardMat').onchange();
 assert.equal(JSON.stringify(items),snapshot);assert.deepEqual([bw(),bh()],[296,603]);
 $('boardMat').value='standard';initBoardMat();assert.equal(bh(),603);
 items[0].y=453;sheetStats();assert.equal($('boardFcm').disabled,false);
 boardExport('full');assert.ok(saved.includes('height="603mm"'));
 boardExport('fcm');assert.equal(saved.length,2);
 for(const file of saved){
  const v=new DataView(file.content.buffer),at=16+v.getUint32(12,true);
  assert.equal(v.getUint32(at+8,true),29600);assert.equal(v.getUint32(at+12,true),60300);
  const decoded=readFCM(file.content.buffer,file.name).lines;
  assert.ok(decoded.some(l=>l.cut&&l.points.some(([x,y])=>y===603)));
  assert.ok(decoded.some(l=>!l.cut&&l.points[0][0]===26&&[493,523].includes(l.points[0][1])));
 }
 items[0].y=453.01;sheetStats();assert.equal($('boardFcm').disabled,true);
 items=Array.from({length:6},testItem);$('gridItems').onclick();
 assert.ok(items.every(t=>!outside(t)&&t.w===100&&t.h===150));
 items=[testItem()];$('plan').value='p10';$('packFrames').checked=true;packSheet(true);
 assert.deepEqual([bw(),bh()],[240,320]);sheetStats();assert.equal($('boardFcm').disabled,false);
 boardExport('fcm');assert.equal(saved.length,2);
 const frames=saved.map(f=>readFCM(f.content.buffer,f.name).lines.filter(l=>l.cut).map(l=>l.points));
 assert.deepEqual(frames[0],frames[1]);assert.equal(frames[0].length,6);
 assert.ok(frames[0].some(path=>path[0][1]===10&&path[1][1]===310));
 $('boardSave').onclick();assert.equal(JSON.parse(saved).mat,'long');
 const before=JSON.stringify(items);$('boardMat').value='standard';$('boardMat').onchange();
 assert.equal(JSON.stringify(items),before);sheetStats();assert.equal($('boardFcm').disabled,true);
 selectBoardMat(undefined,false);assert.equal(boardMat().id,'standard');
 refresh=oldRefresh;zipFiles=oldZip;
}
`);
console.log('V1/V2 OK tapis, mémoire, grille, SVG, FCM 603 mm et 4 photos Canson');
