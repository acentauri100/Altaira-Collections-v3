/* Local browser regression checks, with an isolated temporary profile and no network.
   Set CHROME_PATH to override the Windows default. Requires Node and Playwright. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),os=require('os');
(async()=>{
const br=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--disable-gpu','--disable-background-networking']});
const output=process.env.ALTAIRA_TEST_OUT||fs.mkdtempSync(path.join(os.tmpdir(),'altaira-'));
const errors=[];
let page;
try{
const ctx=await br.newContext({viewport:{width:1366,height:768},offline:true,acceptDownloads:true});
page=await ctx.newPage();
page.on('pageerror',err=>{console.log('JS',err.message);errors.push(err.message)});
page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
page.setDefaultTimeout(3600);
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
const ev=s=>page.evaluate(s),act=k=>page.locator('[data-a="'+k+'"]').first().click(),key=k=>page.keyboard.press(k),screen=name=>page.screenshot({path:path.join(output,name+'.png')}),pause=ms=>page.waitForTimeout(ms);
const check=async(s,label)=>{assert(await ev(s),label);console.log('PASS',label)};
let box;
const pos=(x,y)=>[box.x+x*box.width/200,box.y+y*box.height/200],move=async(x,y)=>page.mouse.move(...pos(x,y),{steps:3}),click=async(x,y)=>page.mouse.click(...pos(x,y)),dbl=async(x,y)=>page.mouse.dblclick(...pos(x,y)),
drag=async(x,y,u,v)=>{await move(x,y);await page.mouse.down();await move(u,v);await page.mouse.up()},
submit=()=>page.locator('dialog button[type=submit]').click(),fresh=async()=>{await act('files');await act('new');await submit();await pause(80);box=await page.locator('#paper').boundingBox()};
const download=async(k,file)=>{
 let [d]=await Promise.all([page.waitForEvent('download'),act(k)]);let p=path.resolve(output,file);await d.saveAs(p);return p;
};
await page.goto(url);await pause(150);box=await page.locator('#paper').boundingBox();
await check('D.objects.length===14&&builtin.length===300&&art.querySelectorAll("path").length>1300','starter art and catalog');
await act('repeat');await check('document.querySelectorAll("#art use").length===9','repeat preview');await screen('repeat');await key('Escape');
await click(100,100);await check('selected().length===1','select Saturn');await screen('selected');
await dbl(100,100);await check('activeTool==="node"','double click to edit');await key('Escape');
await act('guides');await act('grid');await screen('guides');await act('guides');await act('grid');
await fresh();await check('!D.objects.length&&guides','new blank sheet');await key('t');
await key('p');await click(45,65);await drag(85,30,109,30);await click(130,68);await drag(85,105,60,105);await click(45,65);
await check('D.objects.length===1&&D.objects[0].paths[0].parts[0].z&&D.objects[0].paths[0].parts[0].a.length===4','Bezier closed');
await key('n');await click(85,30);await screen('nodes');await drag(109,30,118,40);
await check('Math.abs(targetPath().parts[0].a[1][4]-118)<1.2','move Bezier handle');
await drag(85,30,95,38);await check('Math.abs(targetPath().parts[0].a[1][0]-95)<1.2','move node');
const [xx,yy]=await ev('(()=>{let a=targetPath().parts[0].a;return bez(a[0],a[1],.5).point})()');await dbl(xx,yy);
await check('targetPath().parts[0].a.length===5','insert node on curve');await key('Delete');await check('targetPath().parts[0].a.length===4','delete node');
await key('v');await act('catalogSave');await page.locator('dialog input').fill('Kelopak Altaira');await submit();
await check('library.length===1&&tab==="mine"','save catalog');await fresh();await act('mine');await act('place');
await check('D.objects.length===1&&D.objects[0].name==="Kelopak Altaira"','reuse on new canvas');
await page.locator('[data-color="#BE593D"]').click();await check('pathsOf()[0].f==="#BE593D"&&library[0].paths[0].f==="#D7A454"','edit independent copy');
await drag(100,100,120,125);await check('Math.abs(selBox().center[0]-120)<1.2','move');await key('Control+d');await check('D.objects.length===2','duplicate');await key('Control+z');await check('D.objects.length===1','undo');await key('Control+y');await check('D.objects.length===2','redo');
await key('Control+a');await key('Control+g');await check('D.objects.length===1&&D.objects[0].paths.length===2','group');await key('Control+Shift+g');await check('D.objects.length===2','separate');
let project=await download('save','project.altaira.json');let svg=await download('export','art.svg');
assert(fs.readFileSync(svg,'utf8').includes('width="200mm"'));assert(!fs.readFileSync(svg,'utf8').includes('id="guide"'));console.log('PASS export SVG 200 mm');
await page.reload();await pause(100);await check('library.length===1&&D.objects.length===2','local restore');
await fresh();await act('original');await act('import');await page.locator('#picker').setInputFiles(path.resolve(__dirname,'../motif/ALT-M05_Gerhana.svg'));await pause(100);await check('D.objects.length===1&&D.objects[0].paths.length>20','import SVG');
await act('files');await act('open');await page.locator('#picker').setInputFiles(project);await submit();await check('D.objects.length===2&&library.length===1','JSON reopen and merge catalog');
await fresh();await key('t');await key('f');await drag(40,40,125,125);await key('e');await drag(65,65,150,150);await key('v');await key('Control+a');
for(const op of ['unite','minusShape','intersection']){
 await act(op);await check('D.objects.length===1&&D.objects[0].paths[0].parts[0].z',op+' closed path');await key('Control+z');await key('Control+a');
}
await fresh();await key('t');await page.locator('select[data-k="sym"]').selectOption('6');await key('s');await drag(100,40,100,22);await check('D.objects.length===6','radial symmetry');await key('v');await key('Control+a');await act('catalogSave');await submit();await check('library[0].paths.length===6','save combined motif');await screen('radial');
await fresh();await key('a');await click(65,80);await drag(65,80,70,83);await check('D.anchors.length===1&&Math.abs(D.anchors[0][0]-70)<1','custom guide position');await dbl(70,83);await check('D.anchors.length===0','remove anchor');
await key('v');await act('original');await page.locator('.tile').nth(2).dragTo(page.locator('#paper'),{targetPosition:{x:box.width/4,y:box.height/4}});await check('D.objects.length===1&&Math.abs(selBox().center[0]-50)<.1','catalog drag snap');await act('lock');await check('D.objects[0].lock','layer lock');await act('visible');await check('D.objects[0].hidden','hide');
await act('files');await act('sample');await submit();await check('D.objects.length===14','open example');
await pause(150);await check("readBundle(JSON.stringify(bundle())).doc.objects.length===14","all built-in paths round trip");
await fresh();await key('t');
await key('b');await move(25,44);await page.mouse.down();await move(56,80);await move(90,34);await page.mouse.up();
await key('l');await drag(70,120,100,130);await key('c');await click(160,40);await key('v');
await check('D.objects.length===3&&D.objects[0].paths[0].parts[0].a.length>=3','pencil, line and cecek');
await key('Control+a');await act('flipX');await act('flipY');await act('rotate');await submit();await check('selected().length===3&&Number.isFinite(selBox().h)','flip and rotate');
await key('Escape');await key('f');await drag(35,35,75,75);await key('v');await drag(75,75,95,95);await check('Math.abs(selBox().w-60)<1.1','corner resize');
await key('Escape');await page.locator('select[data-k="base"]').selectOption('radial');await check('guides&&anchors.length===33','radial guidance');
await page.locator('select[data-k="sym"]').selectOption('mirrorX');await key('t');await key('e');await drag(35,35,75,75);await check('selected().length===2&&Math.abs(bounds(selected()[1].paths).center[0]-145)<.5','mirror pair');
await key('Escape');await key('0');
await check("(()=>{let A=shape([pt(0,0),pt(50,0),pt(50,50),pt(0,50)],true,'#000000','none',1),B=shape(ellipse(25,25,10,10),true,'#ffffff','none',1);return compose(A,B,'minusShape').parts.length===2})()","cutout retains inner contour");
await act('files');await act('sample');await submit();await act('help');await submit();
await page.setViewportSize({width:1024,height:650});await pause(150);await screen('compact');
await page.setViewportSize({width:1600,height:900});await pause(150);await screen('studio');
assert.deepEqual(errors,[]);console.log('PASS no external requests or JavaScript errors');
} catch(e){if(page){await page.screenshot({path:path.join(output,'failure.png')});console.log(await page.evaluate('({sel,activeTool,knot,n:D.objects.length,pen, message:document.getElementById("toast").textContent})'))}throw e}
finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
