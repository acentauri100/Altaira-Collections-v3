// Test a local release in a disposable Chrome profile without network access.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),os=require('os'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--disable-gpu','--disable-background-networking']});
 const output=process.env.ALTAIRA_TEST_OUT||fs.mkdtempSync(path.join(os.tmpdir(),'altaira-4-')),errors=[];
 const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
 let p;
 async function start(){
  p=await b.newPage({offline:true,acceptDownloads:true,viewport:{width:1366,height:768}});
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>{errors.push(e.message);console.log('Page error',e.message)});
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});await p.goto(url)
 }
 const click=s=>p.locator(s).first().click(),ev=s=>p.evaluate(s),wait=s=>p.waitForFunction(s);
 const ready=()=>wait('!$("cfExport").disabled && $("cfBusy").hidden');
 const check=async(s,n)=>{assert(await ev(s),n);console.log('PASS',n)};
 const save=async(s,name)=>{
  await ready();const file=path.join(output,name);
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:90000}),click(s)]);await dl.saveAs(file);
  assert(fs.statSync(file).size>1024);return fs.readFileSync(file)
 };
 const fill=async(s,v)=>{await p.fill(s,v);await ready()};
 const format=async(kind,name)=>{await p.selectOption('#cfFormat',kind);return save('#cfExport',name)};
 const upload=async file=>{await click('#filemenu');let [picker]=await Promise.all([p.waitForEvent('filechooser'),click('#dropdown [data-a=open]')]);await picker.setFiles(file);await click('#modal button[type=submit]')};
 try{
  await start();await p.keyboard.press('k');await ready();
  await check('$("cfCount").textContent==="6 × 12 = 72" && $("cfPrintSize").textContent==="120 × 240 cm"','72 tiles on cloth');
  await check('$("cfBand").options.length===21&&$("cfPreset").options.length===13','all presets, borders, custom size and plain edge');
  await check(()=>{
   let src=fabricSource(fabricDefault(),D);
   for(let i=0;i<clothSizes.length;i++){
    const f=fabricDefault();fabricPreset(f,i);
    const s=fabricScene(f,src);
    if(s.W!==clothSizes[i][1]*10||s.H!==clothSizes[i][2]*10)return false
   }
   for(let m of trimMotifs){
    const f=fabricDefault();fabricPreset(f,5);f.band=m.code;
    const s=fabricScene(f,src);if(!s.forms.B?.ps.length||s.repeats.some(i=>!i))return false
   }
   return true
  },'12 layout sizes and 20 vector borders');
  await save('[data-job=zip]','batik-production.zip');
  await save('#cfSave','batik.altaira.json');
  await click('#cfGrid');await click('#cfGuides');await click('#cfPlus');
  await check('$("cfFit").textContent==="2×"&&!$("cfLegend").hidden','zoom, grid and cut guides');await click('#cfFit');
  const svg=await format('svg','batik.svg');
  assert(!svg.includes('stroke-dasharray')&&svg.includes('id="mainCloth"')&&!svg.includes('<image')&&svg.includes('width="1200mm" height="2400mm"'));
  console.log('PASS guides excluded from SVG');
  await p.selectOption('#cfPreset','5');await p.selectOption('#cfSource','ex0');await ready();
  await check('$("cfCount").textContent==="5 × 5 = 25"&&$("cfArea").textContent==="100 × 100 cm"&&$("cfWidth").value==="7.5"','25 tiles plus 7.5 cm border on scarf');
  await save('[data-job=zip]','hijab-production.zip');await save('#cfSave','hijab.altaira.json');
  await p.selectOption('#cfBand','M299');await p.selectOption('#cfCorner','M105');
  await click('#cfSide1');await click('#cfSide3');
  await check('$("cfArea").textContent==="115 × 100 cm"&&$("cfCorner").disabled','two opposite borders');
  await click('#cfNone');await p.selectOption('#cfPreset','11');
  await fill('#cfW','32');await fill('#cfH','31');await fill('#cfHem','8');await fill('#cfBleed','3');
  await check('$("cfPrintSize").textContent==="34.2 × 33.2 cm"','hem and bleed in millimetres');
  await p.selectOption('#cfMode','wide');await check('$("cfActual").textContent.includes("16 × 16")','proportional fit across width');
  await p.selectOption('#cfAngle','90');await fill('#cfX','2.5');await fill('#cfY','-0.9');
  await click('#cfAll');await fill('#cfWidth','2.8');await click('#cfTone');await p.fill('#cfInk','#531e3b');await ready();
  await p.selectOption('#cfDpi','150');await click('#cfCheck');await check('$("modal").innerText.includes("33.6 × 32.6 cm")','cut size and quality checks');
  await click('#modal button[type=submit]');
  const custom=await format('svg','fabric-custom.svg');
  await format('pdf','fabric-custom.pdf');await format('png','fabric-custom.png');await format('tiff','fabric-custom.tif');
  await save('[data-job=sample]','fabric-sample.pdf');
  const proj=await save('#cfSave','custom4.altaira.json');assert.equal(JSON.parse(proj).doc.fabric.band,'M299');
  await p.fill('#cfWidth','25');await wait('!$("cfError").hidden && $("cfExport").disabled');console.log('PASS impossible border is blocked');
  await fill('#cfWidth','2.8');await click('#cfClose');
  await p.close();await start();await upload(path.join(output,'custom4.altaira.json'));await click('#fabricBtn');await ready();
  await check('$("cfAngle").value==="90"&&$("cfBleed").value==="3"&&$("cfInk").value==="#531e3b"','restore settings from project');
  const restored=await format('svg','fabric-restored.svg');assert(custom.equals(restored));console.log('PASS restored layout produces identical SVG');
  await click('#cfClose');await click('#weaveBtn');await p.selectOption('#lpSample','1');await click('#lpFabric');await ready();
  await check('$("cfTitle").textContent.startsWith("Orbit Saturnus")','transfer unsaved composition to cloth');
  await p.selectOption('#cfPreset','11');await p.selectOption('#cfDpi','72');await format('tiff','fabric-small.tif');
  await p.setViewportSize({width:1100,height:660});await p.waitForTimeout(150);
  await check('$("cfPiece").clientWidth>150&&$("cfExport").getBoundingClientRect().bottom<=innerHeight','compact PC view');
  if(process.env.ALTAIRA_PHASE3){
   await click('#cfClose');await upload(process.env.ALTAIRA_PHASE3);await click('#fabricBtn');await ready();
   await check('!!D.weave&&$("cfTitle").textContent.includes(D.name)&&!D.fabric','compatibility with Fase III')
  }
  assert.deepEqual(errors,[]);console.log('PASS no requests or script errors');
 }catch(e){if(p&&!p.isClosed()){console.log(await p.evaluate('document.querySelector("#cfMessage")?.textContent'));await p.screenshot({path:path.join(output,'fabric-error.png')})}throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
