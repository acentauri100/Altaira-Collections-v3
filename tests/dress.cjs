// Run against the standalone HTML in a fresh, offline Chrome profile.
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url');
function inspectGLB(b){
 const i=x=>b.readUInt32LE(x);
 assert.equal(i(0),0x46546c67);assert.equal(i(4),2);assert.equal(i(8),b.length);assert.equal(i(16),0x4e4f534a);
 const g=JSON.parse(b.subarray(20,20+i(12)).toString('utf8')),bin=28+i(12);
 assert.equal(i(bin-4),0x004e4942);assert.equal(i(bin-8),b.length-bin);
 assert.equal(g.buffers[0].byteLength,b.length-bin);assert(g.meshes.length>4);
 for(const v of g.bufferViews){assert.equal(v.byteOffset%4,0);assert(v.byteOffset+v.byteLength<=b.length-bin)}
 function get(k){
  const a=g.accessors[k],v=g.bufferViews[a.bufferView],d={SCALAR:1,VEC2:2,VEC3:3}[a.type],n=a.count*d,buf=b.subarray(bin+v.byteOffset,bin+v.byteOffset+v.byteLength);
  const out=a.componentType===5123?new Uint16Array(buf.buffer,buf.byteOffset,n):new Float32Array(buf.buffer,buf.byteOffset,n);
  assert.equal(out.byteLength,v.byteLength);assert(out.every(Number.isFinite));return out
 }
 for(const mesh of g.meshes){
  for(const p of mesh.primitives){
   const {POSITION,NORMAL,TEXCOORD_0}=p.attributes,v=get(POSITION),n=get(NORMAL);
   assert.equal(n.length,v.length);
   for(let j=0;j<n.length;j+=3)assert(Math.abs(1-Math.hypot(...n.subarray(j,j+3)))<.0001);
   assert(get(p.indices).every(j=>j<v.length/3));
   if(g.materials[p.material].pbrMetallicRoughness.baseColorTexture)assert.equal(get(TEXCOORD_0).length,v.length/3*2)
  }
 }
 const png=bin+g.bufferViews[g.images[0].bufferView].byteOffset;
 assert.equal(b.readUInt32BE(png),0x89504e47);
 console.log('PASS GLB 2.0, embedded texture, triangles, normals, positions and UVs')
}
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',args:['--disable-gpu','--disable-background-networking']});
 const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href,errors=[],out=process.env.ALTAIRA_TEST_OUT||fs.mkdtempSync(path.join(os.tmpdir(),'altaira-5-'));
 let p;
 async function start(){
  p=await b.newPage({offline:true,acceptDownloads:true,viewport:{width:1366,height:768}});
  p.setDefaultTimeout(16000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await p.goto(url)
 }
 const click=s=>p.locator(s).first().click(),sel=(s,v)=>p.selectOption('#dr'+s,v),wait=s=>p.waitForFunction(s);
 const input=async(s,v)=>{await p.fill('#dr'+s,String(v));await p.press('#dr'+s,'Tab')};
 async function save(s,file){
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:120000}),click(s)]);const name=path.join(out,file);await dl.saveAs(name);return fs.readFileSync(name)
 }
 try{
  await start();await p.keyboard.press('j');await wait('!!$("drView")?.dressPick');
  assert.equal(await p.locator('[data-garment]').count(),24);
  assert.equal(await p.locator('#drClose svg path').count(),2);
  const n=await p.evaluate(()=>{
   const hashes=[],texture=dressTexture(dressDefault(),D),c=dressCanvas(1,1);
   for(const [model] of attireList){
    const m=buildDress(model);
    if(!m.pieces.every(p=>p.points.length<65535&&p.points.every(v=>v.every(Number.isFinite))&&p.triangles.every(i=>i<p.points.length)))throw Error('Bad mesh '+model);
    drawDress(c,m,texture,{...dressDefault(),model,backdrop:'transparent'},150,150);
    const data=c.getContext('2d').getImageData(0,0,150,150).data;
    if(data.filter((x,j)=>j%4===3&&x).length<380)throw Error('Blank '+model);
    hashes.push(crc32(data))
   }
   return new Set(hashes).size
  });
  assert.equal(n,24);console.log('PASS 24 different, non-empty offline renders');
  await click('[data-angle="0"]');await p.waitForTimeout(220);
  const box=await p.locator('#drView').boundingBox();
  await p.mouse.click(box.x+box.width*.42,box.y+box.height*.58);assert.equal(await p.inputValue('#drPart'),'front');
  await sel('Part','left');await input('angleN',47);await input('xN',-2.5);await input('scaleN',135);
  await sel('Part','right');assert.equal(await p.inputValue('#drangleN'),'0');
  await sel('Part','left');assert.equal(await p.inputValue('#drangleN'),'47');
  await click('#drPlay');await p.waitForTimeout(380);await click('#drPlay');await click('#drPlus');await click('#drHome');
  await sel('Bg','transparent');
  const png=await save('[data-render=png]','Saturnus.png');assert.equal(png.readUInt32BE(16),2048);assert.equal(png.readUInt32BE(20),2048);
  const jpg=await save('[data-render=jpg]','Saturnus.jpg');assert.equal(jpg.readUInt16BE(0),0xffd8);
  await sel('Bg','studio');
  const glb=await save('[data-render=glb]','Saturnus.glb');inspectGLB(glb);
  const zip=await save('[data-render=zip]','Saturnus.zip');assert.equal(zip.readUInt16LE(zip.length-12),6);
  const proj=await save('#drSave','Saturnus.altaira.json');
  const look=JSON.parse(proj).doc.look;assert.equal(look.parts.left.x,-2.5);assert.equal(look.parts.all.scale,100);
  console.log('PASS interactive selection, overrides, PNG, JPEG, ZIP and project');
  await sel('Source','ex4');await click('[data-garment=pashmina]');await click('#drClose');
  await wait('D.look?.model==="pashmina"');await p.reload();await click('#dressBtn');
  assert.equal(await p.textContent('#drTitle'),'Taman Nebula');await click('#drClose');
  await click('#fabricBtn');await p.selectOption('#cfPreset','5');await p.selectOption('#cfSource','ex0');
  await wait('!$("cfMock").disabled');await click('#cfMock');await click('[data-garment=hijab]');
  assert.equal(await p.inputValue('#drSource'),'fabric');assert.equal(await p.textContent('#drTitle'),'Pendar Andromeda');
  await sel('Part','veil');await input('yN',15);await sel('Part','hem');await sel('Paint','solid');
  await save('#drSave','Hijab.altaira.json');
  await p.close();await start();
  await click('#filemenu');const [picker]=await Promise.all([p.waitForEvent('filechooser'),click('#dropdown [data-a=open]')]);await picker.setFiles(path.join(out,'Hijab.altaira.json'));await click('#modal button[type=submit]');
  await click('#dressBtn');await wait('!!$("drView")?.dressPick');
  assert.equal(await p.textContent('#drCaption'),'Hijab segi empat');assert.equal(await p.inputValue('#drSource'),'fabric');
  await sel('Part','veil');assert.equal(await p.inputValue('#dryN'),'15');
  await sel('Part','hem');assert.equal(await p.inputValue('#drPaint'),'solid');
  const invalid=await p.evaluate(()=>{let test=bundle();test.doc.look.parts.hem.color='injected';try{readBundle(JSON.stringify(test));return false}catch{return true}});
  assert(invalid);assert.deepEqual(errors,[]);
  console.log('PASS stored recipe, fabric, new browser profile, validation and zero HTTP requests')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
