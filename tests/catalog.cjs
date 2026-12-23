/* Chrome, network disabled. Uses temporary raster fixtures created in the browser. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),os=require('os');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--disable-gpu','--disable-background-networking']});
 const output=process.env.ALTAIRA_TEST_OUT||fs.mkdtempSync(path.join(os.tmpdir(),'altaira-catalog-')),errors=[];
 let p;
 try{
  async function freshProfile(){
   const page=await b.newPage({offline:true,acceptDownloads:true,viewport:{width:1366,height:768}});
   page.setDefaultTimeout(7000);page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
   await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href);
   return page
  }
  p=await freshProfile();
  const ev=s=>p.evaluate(s),click=s=>p.locator(s).first().click(),check=async(s,text)=>{assert(await ev(s),text);console.log('PASS',text)};
  const menu=async k=>{await click('#filemenu');await click('#dropdown [data-a="'+k+'"]')};
  const grab=async(action,file)=>{let [dl]=await Promise.all([p.waitForEvent('download'),action()]);let dest=path.join(output,file);await dl.saveAs(dest);return fs.readFileSync(dest,'utf8')};
  const upload=async(k,source)=>{const [f]=await Promise.all([p.waitForEvent('filechooser'),menu(k)]);await f.setFiles(source)};
  const ready=async()=>p.waitForSelector('#traceSVG:enabled');
  await check('builtin.length===300&&new Set(builtin.map(m=>m.code)).size===300&&new Set(builtin.map(m=>m.name)).size===300&&new Set(builtin.map(m=>JSON.stringify(m.paths.map(p=>p.parts)))).size===300','300 unique codes, labels and drawing geometries');
  await check('catalogGroups.map((g,i)=>builtin.filter(m=>m.group===i).length).join()==="30,25,40,25,20,30,20,40,50,20"','10 categories');
  await check(()=>{
   for(const m of builtin){
    validatePaths(m.paths);
    let [x,y,w,h]=raw[m.file].match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    for(const t of m.paths){
     const z=bounds([t]);if(Math.max(x-z.x,y-z.y,z.u-x-w,z.v-y-h)+(t.s==='none'?0:t.w/2)>.02)return false
    }
   }return true
  },'strokes fit all original SVG viewBoxes');
  await click('#pages [data-a=nextCat]');await check('pageIndex===1&&$("cards").children.length===20','pagination');
  await p.fill('#query','M001');await check('findItems().length===1','search by code');
  await click('#cards .heart');await p.reload();await click('.catfilter [data-a=faves]');await check('findItems().length===1 && $("cards").querySelector(".saved")','favourites retained locally');
  await click('.catfilter [data-a=faves]');await click('.sidehead [data-a=browse]');
  await p.selectOption('#bigFilter',{index:9});await check('findItems().length===50','category filter');
  await p.selectOption('#bigFilter',{index:0});await p.fill('#bigQuery','galaksi');
  await check('findItems().length>2&&$("bigCards").children.length>1','keyword search');
  await click('#bigCards .tile');await click('#itemView [data-a=takeItem]');
  const before=await ev('bounds(selected()[0].paths).center');await click('.sidehead [data-a=browse]');await p.fill('#bigQuery','M003');
  await click('#itemView [data-a=swapItem]');const after=await ev('bounds(selected()[0].paths).center');
  assert(Math.hypot(before[0]-after[0],before[1]-after[1])<.01);console.log('PASS replacement preserves centre');
  await click('.photo-btn');await ready();
  await p.screenshot({path:path.join(output,'Generator.png')});
  await check('$("traceAfter").querySelectorAll("path").length>=8','spiral and star ornament');
  const sample=await grab(()=>click('#traceSVG'),'Pusaran_Galaksi.svg');
  assert(/<path /.test(sample)&&/stroke-width=/.test(sample)&&/mm"/.test(sample)&&!/data:image|<image|<canvas/.test(sample));
  const inksFile=await grab(()=>click('#traceColorsFile'),'Pusaran_Galaksi_Acuan_Warna.svg');
  assert(!inksFile.includes('<image')&&inksFile.includes('CMYK')&&inksFile.includes('sRGB'));
  await check('swatchValues("#000000").cmyk.join()==="0,0,0,100"&&swatchValues("#FFFFFF").cmyk.join()==="0,0,0,0"&&swatchValues("#FF0000").cmyk.join()==="0,100,100,0"','colour conversions');
  assert(await p.evaluate(svg=>{
   const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
   return !doc.querySelector('parsererror')&&[...document.querySelectorAll('#traceColors span')].every(el=>doc.documentElement.textContent.includes(el.title))
  },inksFile));
  console.log('PASS colour card uses all generated colours');
  const fixtures=await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=512;c.height=356;
   const ctx=c.getContext('2d');const enc=m=>c.toDataURL('image/'+m).split(',')[1];
   const blank=enc('png');
   ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(250,173,135,0,Math.PI*2);ctx.arc(250,173,50,0,Math.PI*2);ctx.fill('evenodd');const ring=enc('png');
   ctx.fillRect(0,0,512,356);ctx.fillStyle='#000000';ctx.beginPath();ctx.arc(234,178,80,0,Math.PI*2);ctx.fill();const sketch=enc('webp');
   ctx.fillStyle='#060817';ctx.fillRect(0,0,512,356);
   for(let i=0;i<12;i++){
    let x=100+i*25,y=175+76*Math.sin(i*.65),g=ctx.createRadialGradient(x,y,0,x,y,88);
    g.addColorStop(0,'#fff1d0');g.addColorStop(.45,i%2?'#df706b':'#3b87bc');g.addColorStop(1,'#99448800');
    ctx.fillStyle=g;ctx.fillRect(0,0,512,356)
   }
   return {ring,blank,sketch,nebula:enc('jpeg')}
  });
  const input=async(name,type,key)=>{await p.setInputFiles('#traceFile',{name,mimeType:'image/'+type,buffer:Buffer.from(fixtures[key],'base64')})};
  await input('blank.png','png','blank');await p.waitForSelector('#traceInfo.warning');await check('$("tracePlace").disabled && $("traceSave").disabled','empty input cannot export a stale motif');
  await input('ring.png','png','ring');await ready();await p.selectOption('#traceMode','solid');await ready();
  await check('$("traceAfter").querySelectorAll("path").length===1 && $("traceAfter").querySelector("path").getAttribute("d").split("M").length===3','PNG and silhouette preserve hole');
  await input('sketch.webp','webp','sketch');await ready();await p.check('#traceInvert');await ready();
  await check('$("traceName").value==="sketch"&&$("traceAfter").querySelector("path").getAttribute("d").split("M").length===2','dark drawing on light WebP');
  await p.uncheck('#traceInvert');await input('nebula.jpg','jpeg','nebula');await ready();
  await p.selectOption('#traceMode','color');await p.fill('#traceCm','12.5');await ready();
  await check('$("traceColors").children.length===4&&$("tracePixels").textContent.includes("512")','JPEG with four extracted colours');
  const vector=await grab(()=>click('#traceSVG'),'Nebula.svg');
  assert(vector.includes('C')&&!vector.includes('<image'));await p.evaluate(svg=>{let ps=importGeometry(svg,true);validatePaths(ps);if(!ps.length)throw Error('empty')},vector);
  console.log('PASS direct SVG export and vector re-import');
  await p.selectOption('#traceMode','batik');await p.selectOption('#tracePalette','sogan');await p.uncheck('#traceStar');await ready();
  await p.fill('#traceName','Kabut Uji');await click('#traceSave');
  await check('tab==="mine" && library[0].name==="Kabut Uji" && library[0].tag==="Dari gambar" && Math.abs(Math.max(bounds(library[0].paths).w,bounds(library[0].paths).h)-125)<.01','save at specified size');
  await p.reload();await click('#mine');await click('#cards .tile');
  await check('selected()[0].name==="Kabut Uji"&&selected()[0].paths!==library[0].paths&&selected()[0].paths.length>1','reuse independent copy after reload');
  const libraryText=await grab(()=>menu('saveCollection'),'Katalog_Altaira.json');
  assert(!/data:image|blob:|nebula\.jpg/.test(libraryText));assert.equal(JSON.parse(libraryText).catalog.length,1);
  // A separate browser context simulates migration and avoids autosave on pagehide.
  await p.close();p=await freshProfile();await check('library.length===0','empty catalog before restore');
  for(let times=0;times<2;times++){
   await upload('loadCollection',path.join(output,'Katalog_Altaira.json'));
   await p.waitForFunction(n=>document.querySelector('#toast').textContent.startsWith(n+' motif baru digabungkan'),1-times);
  }
  await check('library.length===1&&favorites.size===1','catalog restored twice with no duplication');
  const legacy=process.env.ALTAIRA_OLD_PROJECT||{name:'fase1.altaira.json',mimeType:'application/json',buffer:Buffer.from(await ev('JSON.stringify({format:"altaira-1",doc:D,catalog:[{name:"Fase 1",paths:clone(builtin[0].paths)}]})'))};
  await upload('open',legacy);await click('#modal button[type=submit]');
  await check('library.length>1&&library.some(m=>m.name==="Kabut Uji")','open previous project and merge catalog');
  await click('.photo-btn');await ready();await click('#tracePlace');
  await check('selected()[0].name==="Pusaran Galaksi" && selected()[0].paths.length>=8','add generated paths directly');
  const sheet=await grab(()=>menu('sheetColors'),'sheet-colors.svg');
  assert(await p.evaluate(svg=>!new DOMParser().parseFromString(svg,'image/svg+xml').querySelector('parsererror')&&svg.includes('Lembar'),sheet));
  const print=await grab(()=>menu('export'),'sheet-test.svg');
  assert(!print.includes('CATATAN CETAK') && !print.includes('<image') && print.includes('mm"'));
  console.log('PASS colour reference separate from print output');
  assert.deepEqual(errors,[]);console.log('PASS offline, no script errors')
 }catch(e){if(p){console.log(await p.evaluate('document.querySelector("#toast").textContent'));await p.screenshot({path:path.join(output,'catalog-error.png')})}throw e}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
