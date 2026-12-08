const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('pixel-atelier.html','utf8');const js=html.match(/<script>([\s\S]*)<\/script>/)[1].replace('safe(()=>importImage(DEMO))();','');const els={};const context=vm.createContext({console,document:{getElementById(id){return els[id]??={value:({width:128,pen:.3,filter:'all'})[id]??'',checked:false,addEventListener(){}}}}});vm.runInContext(js,context);const run=s=>vm.runInContext(s,context);
assert.equal(run('detectPalette([{c:[0,0,0],n:5},{c:[12,11,7],n:1},{c:[255,255,255],n:3}],35).count'),2);
assert.equal(run('detectPalette([{c:[0,0,0],n:5},{c:[12,11,7],n:1},{c:[255,255,255],n:3}],0).count'),3);
assert.equal(run('detectPalette(Array.from({length:40},(_,i)=>({c:[i*5,0,0],n:1})),0).capped'),true);
run(`W=3;H=3;ids=Array(9).fill(0);colors=[{color:'#000000',enabled:true,group:'zone',mode:'outline',spacing:1,angle:45,diameter:.5,margin:0}];`);
assert.equal(run('loopsFor(0).length'),1);run('ids[4]=-1');assert.equal(run('loopsFor(0).length'),2);
for(const mode of run('Object.keys(modes)')){run(`colors[0].mode='${mode}'`);assert.ok(run('makePaths(0,4).length')>0);assert.ok(!/NaN|Infinity/.test(run('buildSVG().svg')));}
run("colors[0].mode='horizontal'");assert.equal(run('makePaths(0,4).length'),16);
run("colors[0].mode='vertical'");assert.equal(run('makePaths(0,4).length'),16);
for(const mode of ['square','diamond','plus','xmark','spiral']){run(`colors[0].mode='${mode}'`);assert.equal(run('makePaths(0,4).length'),8)}
console.log('PASS: 14 motifs, trous, hachures fusionnées, détection exacte / tolérante et limite de palette.');
