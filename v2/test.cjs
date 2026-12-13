// Run with node v2/test.cjs from the repository root. No dependencies.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function load(path){
 const html=fs.readFileSync(path,'utf8');
 const script=html.match(/<script>([\s\S]*)<\/script>/)[1].replaceAll('safe(()=>importImage(DEMO))();','');
 const els={},empty=()=>[],noop=()=>{};
 function field(id){
  return els[id]??={value:({pen:.4,filter:'all',width:64,pixelSize:2,pageMargin:0,sizeMode:'sheet',previewMode:'svg',bw:296,bh:296,profile:'classic'})[id]??'',
   type:['optimize','frame','fcmFrame','fcmFilterSmall'].includes(id)?'checkbox':'text',
   textContent:'',checked:false,addEventListener:noop,querySelectorAll:empty,querySelector:()=>({insertAdjacentHTML:noop}),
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
