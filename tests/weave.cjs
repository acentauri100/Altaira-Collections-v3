// Offline integration tests for the phase III workflow and actual SVG edge rendering.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),os=require('os');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--disable-gpu','--disable-background-networking']});
 const dir=process.env.ALTAIRA_TEST_OUT||fs.mkdtempSync(path.join(os.tmpdir(),'loom-'));
 const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href,errors=[];
 let p;
 async function start(){
  p=await browser.newPage({offline:true,acceptDownloads:true,viewport:{width:1366,height:768}});
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>{errors.push(e.message);console.log('Error',e.message)});
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await p.goto(url)
 }
 const click=s=>p.locator(s).first().click(),ev=s=>p.evaluate(s),wait=s=>p.waitForFunction(s),check=async(s,name)=>{assert(await ev(s),name);console.log('PASS',name)};
 const download=async(sel,file)=>{const [dl]=await Promise.all([p.waitForEvent('download'),click(sel)]);const dest=path.join(dir,file);await dl.saveAs(dest);return fs.readFileSync(dest,'utf8')};
 const ready=()=>p.waitForSelector('#lpSave:enabled'),change=async(id,v)=>{await p.locator(id).fill(v);await ready()};
 const load=async(k,f)=>{await click('#filemenu');let [c]=await Promise.all([p.waitForEvent('filechooser'),click('#dropdown [data-a="'+k+'"]')]);await c.setFiles(path.join(dir,f))};
 try{
  await start();await click('#weaveBtn');await ready();
  await check('loom.open&&$("lpArt").querySelector("pattern")&&$("lpSummary").textContent.includes("23 objek")','pattern controls load offline');
  for(let k=0;k<6;k++){
   await p.selectOption('#lpSample',''+k);await ready();
   await check('document.querySelector("[data-layout].on").dataset.layout===weaveExamples['+k+'][1]&&document.getElementById("lpWarning").hidden','preset '+k);
   const svg=await download('#lpSvg','test-preset-'+k+'.svg');
   assert(svg.includes('width="200mm"')&&svg.includes('height="200mm"')&&!/<image|<pattern|<use |data-p=/.test(svg))
  }
  // Compare the rasterised exported boundaries against an unclipped, independently tiled neighbourhood.
  const results=await p.evaluate(async()=>{
   async function pix(svg){
    const img=new Image(),u=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
    img.src=u;await img.decode();const c=document.createElement('canvas');c.width=256;c.height=256;
    const ctx=c.getContext('2d');ctx.drawImage(img,0,0,256,256);URL.revokeObjectURL(u);
    return ctx.getImageData(0,0,256,256).data
   }
   const arr=[];
   for(let j=0;j<=6;j++){
    let q=weaveDefault(j%6);
    if(j===6){q.roles[0].x=50;q.roles[0].y=50;q.h=135;q.w=215}
    const d=weaveDocument(q,arrangement(q));
    const s=tileSVG(d).replace(/width="[^"]+mm" height="[^"]+mm"/,'width="256" height="256" preserveAspectRatio="none"');
    const actual=await pix(s);
    const body=d.objects.map((o,i)=>{
     const art=o.paths.map(svgPath).join('');
     let copy='<defs><g id="b'+i+'">'+art+'</g></defs>';
     for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)copy+='<use href="#b'+i+'" x="'+x*d.w+'" y="'+y*d.h+'"/>';
     return copy
    }).join('');
    const ref=await pix(s.slice(0,s.indexOf('<g clip-path='))+body+'</svg>');
    let bad=0,mx=0,n=0;
    for(let y=0;y<256;y++)for(let x=0;x<256;x++)if(x<6||x>249||y<6||y>249){
     for(let c=0;c<4;c++){
      const i=(y*256+x)*4+c,a=Math.abs(actual[i]-ref[i]);n++;mx=Math.max(a,mx);if(a>5)bad++
     }
    }
    arr.push([j,mx,bad,n]);
   }
   return arr
  });
  console.log('Edge pixels',results);assert(results.every(([j,m,b,n])=>b/n<.001));
  console.log('PASS all repeat edges and shifted corner match independent tiled reference');
  await p.selectOption('#lpSample','0');
  await click('[data-view="5"]');await click('#lpBorder');
  await check('$("lpArt").querySelector("svg").getAttribute("viewBox")==="0 0 1000 1000"&&$("lpArt").querySelector("[stroke-dasharray]")','5x5 with optional guides');
  await click('[data-view="1"]');await click('[data-slot="3"]');await click('#lpChange');
  await check('$("pickCat").value==="Isen-isen"&&$("pickCount").textContent.endsWith("50")','50 isen');
  await p.fill('#pickSearch','M231');await click('[data-pick="0"]');await p.selectOption('#lpDensity','4');await ready();
  await check('$("lpSlots").textContent.includes("Cecek Rapat")','change isen and density');
  await click('[data-switch="3"]');await check('$("lpDensity").disabled','hide isen');await click('[data-switch="3"]');
  await click('[data-slot="0"]');await click('#lpChange');await p.selectOption('#pickFrom','sheet');await click('[data-pick="0"]');
  await click('#lpFlip');await click('[data-layout="bata"]');
  await p.selectOption('#lpPalette','Soga klasik');await change('[data-hex="1"]','#1C9DBF');await change('#lpW','22.5');await change('#lpH','16');
  await p.fill('#lpH','0');await wait('$("lpSave").disabled&&!$("lpWarning").hidden');await change('#lpH','16');
  await check('drafts.get(D).w===225&&drafts.get(D).h===160&&drafts.get(D).roles[0].source.paths.length>0','custom source and cm dimensions');
  const box=await p.locator('#lpArt').boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.mouse.move(box.x+box.width*.6,box.y+box.height*.6,{steps:4});await p.mouse.up();await ready();
  await check('drafts.get(D).roles[0].x>=19&&drafts.get(D).roles[0].y>=19','direct positioning');
  await change('#lpName','Pola Uji');await click('#lpSave');await check('library[0].weave.colors[1]==="#1C9DBF"&&library[0].weave.roles[3].source==="M231"&&library[0].name==="Pola Uji"','save reusable combination');
  const svg=await download('#lpSvg','woven.svg');assert(svg.includes('width="225mm" height="160mm"')&&!svg.includes('stroke-dasharray'));
  const card=await download('#lpColors','woven-colors.svg');assert(card.includes('CMYK')&&card.includes('225')&&card.includes('#1C9DBF'));
  await click('#lpApply');await click('#modal [data-a=dismiss]');await check('D.name!=="Pola Uji"&&loom.open','cancel keeps old sheet');
  await click('#lpApply');await click('#modal button[type=submit]');await check('D.name==="Pola Uji"&&D.wrap&&D.weave.roles[0].flip','apply editable tile with wrap');
  const paper=await download('[data-a=export]','woven-page.svg');assert.equal(paper,svg);console.log('PASS exact match after applying');
  await click('#wrapBtn');await check('!D.wrap','disable wrap');await p.keyboard.press('Control+z');await check('D.wrap','undo wrap');
  await p.keyboard.press('Control+z');await check('D.name!=="Pola Uji"','undo application');await p.keyboard.press('Control+y');
  const project=await download('header [data-a=save]','woven.altaira.json');assert.equal(JSON.parse(project).doc.weave.layout,'bata');
  await click('#filemenu');await download('#dropdown [data-a=saveCollection]','combos.json');
  await p.close();await start();await load('loadCollection','combos.json');await wait('library.length===1');
  await click('.sidehead [data-a=browse]');await click('[data-a=restoreWeave]');await ready();
  assert.equal(svg,await download('#lpSvg','woven-reopened.svg'));console.log('PASS independent catalog restore and exact SVG regeneration');
  await click('#lpExit');await load('open','woven.altaira.json');await click('#modal button[type=submit]');
  await check('D.name==="Pola Uji"&&D.wrap&&library.length===1&&D.weave.colors[1]==="#1C9DBF"','project and combination round trip');
  await p.keyboard.press('w');await ready();await click('#lpIdea');
  await check('drafts.get(D).roles[0].source.name===D.weave.roles[0].source.name&&drafts.get(D).layout!==D.weave.layout','variation keeps main motif');
  await p.setViewportSize({width:1100,height:640});await p.waitForTimeout(100);
  await check('$("lpArt").clientWidth>200&&$("lpApply").getBoundingClientRect().bottom<=innerHeight','compact desktop');
  assert.deepEqual(errors,[]);console.log('PASS no network or runtime errors');
 }catch(e){if(p&&!p.isClosed())await p.screenshot({path:path.join(dir,'weave-error.png')});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
