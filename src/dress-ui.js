const dressBox=$('dressBox');
function openDress(fromCloth=false){
 if(pen)finishPen(false);
 const look=clone(D.look||dressDefault());
 const stored=clone(look.recipe||null);
 if(fromCloth||(!D.look&&D.fabric)){look.source='fabric';look.recipe=null}
 const id=k=>$('dr'+k),esc=escapeText;
 const opt=arr=>arr.map(([v,name])=>'<option value="'+esc(v)+'">'+esc(name)+'</option>').join('');
 const sources=[['active','Lembar aktif · '+D.name],...(D.fabric?[['fabric','Kain & Cetak · '+dimText(D.fabric.w,D.fabric.h)]]:[]),...(stored?[['recipe','Pola tersimpan · '+stored.name]]:[]),...weaveExamples.map(([v],i)=>['ex'+i,v]),...library.flatMap((m,i)=>m.weave?[['own'+i,'Milik saya · '+m.name]]:[])];
 const sliders=[['scale','Skala',10,400,'%'],['angle','Putar',-180,180,'°'],['x','Geser X',-500,500,'cm'],['y','Geser Y',-500,500,'cm']];
 const slider=([key,label,a,b,unit])=>'<div class="drField"><label for="dr'+key+'">'+label+'</label><input aria-label="'+label+'" type="range" min="'+(unit==='cm'?-50:a)+'" max="'+(unit==='cm'?50:b)+'" step="'+(unit==='cm'?.5:1)+'" id="dr'+key+'"><input type="number" aria-label="'+label+' dalam '+unit+'" id="dr'+key+'N" min="'+a+'" max="'+b+'" step="'+(unit==='cm'?.5:1)+'"><span>'+unit+'</span></div>';
 const radio=(v,name)=>'<button data-angle="'+v+'">'+name+'</button>';
 const group=attireGroups.map((name,i)=>'<section><h4>'+esc(name)+'</h4>'+attireList.filter(a=>a[2]===i).map(([k,n])=>'<button data-garment="'+k+'"><span>'+esc(n)+'</span>'+icon('Check')+'</button>').join('')+'</section>').join('');
 const exports=[['png','Image','PNG'],['jpg','Image','JPG'],['glb','Box','Model GLB'],['zip','Package','Paket 3D ZIP']];
 dressBox.innerHTML='<div class="cfHead"><div class="cfBrand">'+icon('Shirt')+'<h2>Mockup 3D</h2></div><span id="drCaption" class="clip"></span><span class="spacer"></span><button class="primary" id="drPhoto">'+icon('Image')+'Foto Produk</button><button class="tint" id="drSave">'+icon('Save')+'Simpan proyek</button><button id="drClose" aria-label="Tutup">'+icon('X')+'</button></div>'+
 '<div class="drMain"><aside class="scroll" id="drMenu"><h3>Model <span>24</span></h3>'+group+'</aside>'+
 '<section class="drMiddle"><div id="drStage"><canvas id="drView" aria-label="Pratinjau 3D. Seret untuk memutar. Klik bagian untuk memilih."></canvas>'+
 '<div id="drViews">'+radio(0,'Depan')+radio(-40,'Serong')+radio(90,'Samping')+radio(180,'Belakang')+'</div>'+
 '<div class="drDelta"><button id="drPlay" title="Putar otomatis">'+icon('Play')+'360°</button><button id="drMinus" aria-label="Perkecil">'+icon('Minus')+'</button><button id="drZoom" title="Kembali ke 100%"></button><button id="drPlus" aria-label="Perbesar">'+icon('Plus')+'</button><button id="drHome" title="Atur ulang sudut pandang">'+icon('Scan')+'</button></div></div>'+
 '<div id="drHint">Seret untuk memutar · Gulir untuk memperbesar · Klik bagian untuk menyunting</div></section>'+
 '<aside class="scroll" id="drConfig"><section><label for="drSource">Sumber motif</label><select id="drSource">'+opt(sources)+'</select>'+
 '<div class="drSample"><canvas id="drPattern" width="100" height="100"></canvas><div><b id="drTitle"></b><span id="drSize"></span></div></div></section>'+
 '<section><label for="drPart">Bagian model</label><select id="drPart"></select>'+
 '<div class="drRow"><select aria-label="Bahan bagian" id="drPaint">'+opt([['auto','Motif & aksen'],['cloth','Motif penuh'],['solid','Warna polos']])+'</select><input type="color" title="Warna bagian polos" aria-label="Warna bagian polos" id="drColor"></div>'+
 '<fieldset id="drFields">'+sliders.map(slider).join('')+'</fieldset>'+
 '<div class="drRow"><button id="drReset">'+icon('Undo2')+'Atur ulang</button><button id="drSync" title="Hapus semua pengaturan khusus bagian">Samakan semua</button></div><p id="drPartNote"></p></section>'+
 '<section><div class="drRow"><label for="drTrim">Warna aksen</label><input type="color" id="drTrim"></div><div class="drRow"><label for="drBg">Latar</label><select id="drBg">'+opt([['studio','Studio'],['white','Putih'],['dark','Gelap'],['transparent','Transparan']])+'</select></div></section></aside></div>'+
 '<div class="drFoot"><span id="drStatus" role="status"></span><span class="spacer"></span>'+exports.map(([k,i,n])=>'<button data-render="'+k+'" class="'+(k==='zip'?'primary':'tint')+'">'+icon(i)+n+'</button>').join('')+'</div>';
 let mesh,tex,frame=0,timer=0,turn=0,dragging=null,busy=false,prev=performance.now();
 const view=id('View'),stage=id('Stage'),part=()=>id('Part').value;
 const message=t=>id('Status').textContent=t;
 const defaultText='PNG dan JPG 2048 × 2048 px · ZIP berisi empat tampilan PNG dan GLB';
 function show(){
  const key=part(),s=look.parts[key]||look.parts.all;
  id('Paint').value=s.paint;id('Color').value=s.color;id('Color').hidden=s.paint!=='solid';
  id('Fields').disabled=s.paint==='solid';
  for(const [k] of sliders){id(k).value=id(k+'N').value=s[k]}
  id('PartNote').textContent=key==='all'?'Berlaku untuk bagian tanpa pengaturan khusus.':look.parts[key]?'Pengaturan khusus. Atur ulang untuk mengikuti seluruh model.':'Mengikuti seluruh model. Ubah nilai untuk mengatur bagian ini.';
  id('Sync').disabled=Object.keys(look.parts).length===1;
  id('Sync').title='Terapkan pengaturan bagian terpilih ke semua bagian';
  id('Trim').value=look.trim;id('Bg').value=look.backdrop
 }
 function change(key,value){
  const p=part();if(!look.parts[p])look.parts[p]=clone(look.parts.all);
  look.parts[p][key]=value;show();schedule(true)
 }
 function selectModel(name){
  mesh=buildDress(name);look.model=name;look.zoom=1;
  const parts=[...new Set(mesh.pieces.map(p=>p.part).filter(Boolean))];
  id('Part').innerHTML=opt([['all','Seluruh model'],...parts.map(k=>[k,sectionNames[k]])]);
  id('Caption').textContent=attireList.find(a=>a[0]===name)[1];
  dressBox.querySelectorAll('[data-garment]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.garment===name)));
  show();schedule()
 }
 function source(v){
  const next={...look,source:v,recipe:null};
  if(v==='recipe'||v.startsWith('ex')||v.startsWith('own')){
   next.source='recipe';next.recipe=v==='recipe'?clone(stored):v.startsWith('ex')?weaveDefault(+v.slice(2)):clone(library[+v.slice(3)].weave)
  }
  try{
   tex=dressTexture(next,D);Object.assign(look,next);
   const g=id('Pattern').getContext('2d');g.drawImage(tex.canvas,0,0,100,100);
   id('Title').textContent=tex.name;
   id('Size').textContent=(tex.whole?'Kain ':'Ubin ')+dimText(tex.w*10,tex.h*10);
   id('Source').value=v;id('Source').dataset.last=v;
   message(tex.whole?'Potongan visual dari tengah kain. Geser X dan Y untuk melihat tepi.':defaultText);
   schedule()
  }catch(e){
   if(!tex&&v!=='ex0'){source('ex0');message(e.message+' Contoh Pendar Andromeda dipakai.')}
   else{id('Source').value=id('Source').dataset.last;message(e.message)}
  }
 }
 function paint(fast=false){
  if(!dressBox.open||!mesh||!tex)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const mult=fast?Math.min(1,465/Math.max(w,h)):Math.min(2.15,1700/Math.max(w,h));
  drawDress(view,mesh,tex,look,Math.round(w*mult),Math.round(h*mult));
  id('Zoom').textContent=Math.round(look.zoom*100)+'%';
  stage.classList.toggle('clear',look.backdrop==='transparent');
  dressBox.querySelectorAll('[data-angle]').forEach(b=>b.classList.toggle('on',Math.abs((look.yaw-Number(b.dataset.angle))%360)<.32))
 }
 function schedule(fast=false){
  cancelAnimationFrame(frame);clearTimeout(timer);
  frame=requestAnimationFrame(()=>paint(fast));
  if(fast)timer=setTimeout(()=>{if(!turn&&!dragging)paint()},155)
 }
 function spin(now){
  if(!turn||!dressBox.open)return;
  look.yaw=(look.yaw+Math.min(now-prev,100)*.032)%360;prev=now;
  paint(true);turn=requestAnimationFrame(spin)
 }
 function stop(){
  cancelAnimationFrame(turn);turn=0;id('Play').innerHTML=icon('Play')+'360°'
 }
 function zoom(n){look.zoom=clamp(n,.5,3);schedule(true)}
 function remember(){
  if(!tex)return;
  validateDress(look);
  if(JSON.stringify(D.look)!==JSON.stringify(look)){checkpoint();D.look=clone(look);toolUI();autosave()}
 }
 dressBox.querySelectorAll('[data-garment]').forEach(b=>b.onclick=()=>selectModel(b.dataset.garment));
 dressBox.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>{stop();look.yaw=Number(b.dataset.angle);look.tilt=0;schedule()});
 id('Source').onchange=e=>source(e.target.value);id('Part').onchange=show;
 for(const [k,,a,b] of sliders){
  id(k).oninput=e=>change(k,+e.target.value);
  id(k+'N').onchange=e=>{if(e.target.value==='')show();else change(k,clamp(+e.target.value,a,b))}
 }
 id('Paint').onchange=e=>change('paint',e.target.value);
 id('Color').oninput=e=>change('color',e.target.value);
 id('Trim').oninput=e=>{look.trim=e.target.value;schedule(true)};
 id('Bg').onchange=e=>{look.backdrop=e.target.value;schedule()};
 id('Reset').onclick=()=>{if(part()==='all')look.parts.all=dressSettings();else delete look.parts[part()];show();schedule()};
 id('Sync').onclick=()=>{look.parts={all:clone(look.parts[part()]||look.parts.all)};id('Part').value='all';show();schedule()};
 id('Play').onclick=()=>{
  if(turn){stop();schedule();return}
  prev=performance.now();id('Play').innerHTML=icon('Pause')+'Jeda';turn=requestAnimationFrame(spin)
 };
 id('Minus').onclick=()=>zoom(look.zoom/1.15);id('Plus').onclick=()=>zoom(look.zoom*1.15);id('Zoom').onclick=()=>zoom(1);
 id('Home').onclick=()=>{stop();Object.assign(look,{yaw:-14,tilt:6,zoom:1});schedule()};
 view.onwheel=e=>{e.preventDefault();zoom(look.zoom*Math.exp(-e.deltaY*.0012))};
 view.onpointerdown=e=>{
  if(e.button!==0)return;
  stop();view.setPointerCapture(e.pointerId);dragging={x:e.clientX,y:e.clientY,yaw:look.yaw,tilt:look.tilt}
 };
 view.onpointermove=e=>{
  if(!dragging)return;
  look.yaw=(dragging.yaw+(e.clientX-dragging.x)*.55)%360;look.tilt=clamp(dragging.tilt+(e.clientY-dragging.y)*.37,-65,65);schedule(true)
 };
 view.onpointerup=e=>{
  if(dragging&&Math.hypot(dragging.x-e.clientX,dragging.y-e.clientY)<4&&view.dressPick){
   const box=view.getBoundingClientRect(),x=Math.floor((e.clientX-box.left)*view.width/box.width),y=Math.floor((e.clientY-box.top)*view.height/box.height);
   const p=mesh.pieces[view.dressPick[y*view.width+x]-1];
   if(p&&p.part){id('Part').value=p.part;show();message('Bagian terpilih · '+sectionNames[p.part])}
  }
  dragging=null;schedule()
 };
 view.onpointercancel=()=>{dragging=null;schedule()};
 id('Save').onclick=()=>{stop();remember();saveProject();message('Proyek beserta pengaturan 3D diunduh.');schedule()};
 id('Photo').onclick=()=>{stop();remember();dressBox.close();productStudio(false,look)};
 id('Close').onclick=()=>dressBox.close();
 async function render(kind){
  if(!tex||busy)return;
  busy=true;stop();remember();message('Menyiapkan '+kind.toUpperCase()+' di komputer ini…');
  for(const c of dressBox.children)c.inert=true;
  try{
   await new Promise(r=>setTimeout(r,50));
   const data=kind==='zip'?await dressPackage(mesh,tex,look):kind==='glb'?await dressGLB(mesh,tex,look):await dressPhoto(mesh,tex,look,kind);
   download('Altaira_'+look.model+'.'+kind,data,data.type);
   message('Berkas '+kind.toUpperCase()+' diunduh.'+(kind==='jpg'&&look.backdrop==='transparent'?' Latar JPG berwarna putih.':''))
  }catch(e){message(e.message)}
  finally{for(const c of dressBox.children)c.inert=false;busy=false;schedule()}
 }
 dressBox.querySelectorAll('[data-render]').forEach(b=>b.onclick=()=>render(b.dataset.render));
 const observer=new ResizeObserver(()=>schedule());
 dressBox.oncancel=e=>{if(busy)e.preventDefault()};
 dressBox.onclose=()=>{
  stop();observer.disconnect();cancelAnimationFrame(frame);clearTimeout(timer);
  remember();dressBox.replaceChildren();tex=null;mesh=null;view.dressPick=null;dressBox.onclose=dressBox.oncancel=null
 };
 const initialZoom=look.zoom;
 dressBox.showModal();selectModel(look.model);look.zoom=initialZoom;
 source(look.source);observer.observe(stage);
 dressBox.querySelector('[aria-pressed="true"]').scrollIntoView({block:'nearest'})
}
