// Node.js, @napi-rs/canvas and xml-js. Test doubles exercise the offline renderer
// and control contracts. Run only against trusted Altaira source code.
process.chdir(require('node:path').resolve(__dirname,'..'));
const fs=require('fs'),C=require('@napi-rs/canvas'),{xml2js}=require('xml-js'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const $src=(id)=>html.split('id="'+id+'" type="application/json">')[1].split('</script>')[0];
const document={createElement:t=>C.createCanvas(1,1),getElementById:k=>({textContent:['assets','productSheets'].includes(k)?$src(k):''})};
const {Image,ImageData,DOMMatrix,Path2D}=C;
class DOMParser{
 parseFromString(xml){const rec=e=>({localName:e.name,getAttribute:k=>e.attributes?.[k],children:(e.elements||[]).filter(x=>x.type==='element').map(rec)});return{documentElement:rec(xml2js(xml).elements.find(e=>e.name==='svg')),querySelector:()=>null}}
}
const icons=JSON.parse(fs.readFileSync('src/icons.json','utf8')),requestAnimationFrame=f=>setTimeout(f,2),cancelAnimationFrame=clearTimeout,ResizeObserver=class{observe(){} disconnect(){}};
const code=['geometry','svg','main','interface','files','catalog','colors','weave','fabric','production','dress-mesh','dress-render','dress-glb','product-templates','product-render','product-ui'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');

const test=String.raw`
(async()=>{
 D=seedDoc();
 {
const snap=defaultProduct(),t=await productPattern(snap,D),r=await loadProductRaster(snap);
const sheet=renderProduct(dressCanvas(1,1),r,t,snap,512);
function rawPNG(canvas){return canvas.toBuffer('image/png')}
const base=crc32(rawPNG(sheet));
for(const change of [{light:18},{shadow:9},{x:15},{scale:80,angle:-22},{mode:'single'},{mode:'solid'},{accent:'arms'},{accent:'both'},{fold:0}]){
 assert.notEqual(crc32(rawPNG(renderProduct(sheet,r,t,{...snap,...change},512))),base)
}
const trans=await productFileOut({...snap,bg:'transparent'},t,r,'png',2048);
const bytes=new Uint8Array(await trans.arrayBuffer());
const jpg=await productFileOut(snap,t,r,'jpg',1080);
const jpgBytes=new Uint8Array(await jpg.arrayBuffer());assert.equal(jpgBytes[0],255);assert.equal(jpgBytes[1],216);
const im=await C.loadImage(Buffer.from(bytes));assert.equal(im.width,2048);assert.equal(im.height,2048);
const check=dressCanvas(1,1).getContext('2d');check.drawImage(im,0,0);assert.equal(check.getImageData(0,0,1,1).data[3],0);
const pack=await makeZip([['shirt.png',bytes],['sample.jpg',jpgBytes]]);
assert.equal(new DataView(await pack.arrayBuffer()).getUint32(0,true),0x04034b50);
console.log('PASS lighting, placement, accents, clipping, PNG alpha, JPG and ZIP');
const own={...snap,id:'own',custom:{src:sheet.toDataURL('image/png'),mode:'manual',lines:[[1,78,100,120,179,168,260,280],[0,12,121,127]],cm:70,range:171}};
checkProduct(own);
const m=await loadProductRaster(own);mapProduct(m,own);assert(m.count>500);
assert(m.alpha[120*m.w+100]===255&&m.alpha[127*m.w+121]===0);
const custom=renderProduct(sheet,m,t,own,512);
const art={...snap,source:'print',mode:'single',print:custom.toDataURL('image/png')};
checkProduct(art);const motif=await productPattern(art,D);assert.equal(motif.canvas.width,512);
renderProduct(sheet,r,motif,art,410);assert.notEqual(crc32(rawPNG(sheet)),base);
const saved={...bundle(),doc:{...D,product:own}};assert.equal(readBundle(JSON.stringify(saved)).doc.product.custom.lines.length,2);
assert.throws(()=>checkProduct({...snap,id:'unknown'}));assert.throws(()=>checkProduct({...own,custom:{...own.custom,src:'http://fake'}}));
console.log('PASS custom print, add/remove mask strokes, restore, reject invalid images');
const d=readBundle(fs.readFileSync('contoh/mockup/Pendar_Andromeda.altaira.json','utf8')).doc;
let cloth=await productPattern({...snap,source:'fabric'},d);assert.equal(cloth.w,115);assert.equal(cloth.h,115);
renderProduct(sheet,r,cloth,snap,480);console.log('PASS former project and fabric layout at 115 x 115 cm')

  const signatures=new Set();
  for(const item of productList){
    const q={...snap,id:item.id,bg:'transparent'},photo=await loadProductRaster(q);
    renderProduct(sheet,photo,t,q,300);
    assert(photo.count>5000);
    signatures.add(crc32(rawPNG(sheet)));
  }
  assert.equal(signatures.size,24);
  console.log('PASS 24 distinct renders');
 }
 {
// Contract test of the controller, with in-memory controls and simulated file downloads.
const fake=new Map(),members=[],downloads=[];
const button=(name)=>({id:name,hidden:false,dataset:{},value:'',style:{},classList:{toggle(){},remove(){}},options:[],scrollIntoView(){},setPointerCapture(){},getBoundingClientRect(){return {x:0,y:0,width:810,height:810,left:0,top:0}}});
const stub=k=>{
 const el=k==='ppView'||k==='ppTile'?Object.assign(dressCanvas(96,96),button(k)):button(k);fake.set(k,el);return el
};
const get=document.getElementById;
document.getElementById=k=>{if(k.startsWith('pp')){assert(fake.has(k),k);return fake.get(k)}return get(k)};
Object.defineProperty(productBox,'innerHTML',{set(v){
 assert(v.includes('ppSetup'));
 for(const a of v.matchAll(/\bid="(pp\w+)"/g)){assert(!fake.has(a[1]),a[1]);stub(a[1])}
 for(const a of v.matchAll(/data-(plate|packed|ppcard|brush)="([^"]+)"/g))members.push({...button('item'),dataset:{[a[1]]:a[2]}});
 $('ppGroup').value='all';$('ppAccent').options=['none','both','detail','arms'].map(value=>({value}));$('ppSize').value='1080';$('ppBoard').clientHeight=475
}});
Object.assign(productBox,{children:[],showModal(){this.open=true},close(){this.open=false;this.onclose()},replaceChildren(){},querySelectorAll(s){return members.filter(m=>m.dataset[s.slice(6,-1)])},querySelector(s){return s.endsWith('canvas')?dressCanvas(118,118):button('dummy')}});
const later=ms=>new Promise(ok=>setTimeout(ok,ms));
toolUI=autosave=notify=checkpoint=()=>{};download=(name,blob,type)=>downloads.push({name,blob,type});
productStudio();for(let i=0;i<80&&!$('ppTitle').textContent;i++)await later(100);
assert.equal($('ppTitle').textContent,'Cakra Saturnus');
assert.equal($('ppName').textContent,'Kemeja pendek');
$('ppscale').oninput({target:{value:81}});assert.equal($('ppscaleN').value,81);
const shirts=productBox.querySelectorAll('[data-plate]');assert.equal(shirts.length,25);
await shirts[1].onclick();assert.equal($('ppName').textContent,'Kemeja panjang');
await $('ppSource').onchange({target:{value:'ex2'}});assert.equal($('ppTitle').textContent,'Kawung Gerhana');
$('ppSave').onclick();let doc=readBundle(downloads.at(-1).blob).doc;
assert.equal(doc.product.scale,81);assert.equal(doc.product.id,'A1');assert.equal(doc.product.recipe.name,'Kawung Gerhana');
$('ppAll').onclick();assert($('ppZIP').innerHTML.endsWith('ZIP (24)'));$('ppNone').onclick();assert.equal($('ppZIP').disabled,true);
const batch=productBox.querySelectorAll('[data-packed]');
for(const elem of batch.slice(1,3)){elem.checked=true;elem.onchange()}
assert($('ppZIP').innerHTML.endsWith('ZIP (2)'));
await $('ppZIP').onclick();assert.equal(downloads.at(-1).type,'application/zip');
assert((await downloads.at(-1).blob.arrayBuffer()).byteLength>2000);
$('ppClose').onclick();assert.equal(productBox.open,false);
console.log('PASS controller initialization, controls, export, saved state, model switching, ZIP selection and closing');

 }
})()
`;
eval(code+'\n;'+test).catch(e=>{console.error(e);process.exitCode=1})
