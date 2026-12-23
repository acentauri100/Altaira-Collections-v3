const canvas=$('space'),paper=$('paper'),art=$('art'),hud=$('hud'),modal=$('modal'),localKey='altaira.studio.v51';
let favorites=new Set();
let D, library=[],historyBack=[],future=[],sel=[],copied=null,activeTool='select',tab='original',zoom=1,pan=[0,0],ratio=1,left=0,topY=0,drag=null,pen=null,knot=null,nodePath=0,holdSpace=false,movePoint=null,repeat=false,grid=false,guides=false,snap=true,sym='none',counter=0;
const defaultPaint={f:'#D7A454',s:'#10233B',w:.6},paint={...defaultPaint};
let starCount=8;
const uid=()=>Date.now().toString(36)+'x'+(++counter), selected=()=>D.objects.filter(o=>sel.includes(o.id)&&!o.hidden&&!o.lock),
 pathsOf=()=>selected().flatMap(o=>o.paths), selBox=()=>bounds(pathsOf()), targetPath=()=>selected()[0]?.paths[nodePath];
const tools={select:['MousePointer2','Pilih','V','Geser objek. Shift+klik untuk memilih beberapa. Klik dua kali untuk menyunting titik.'],node:['SplinePointer','Sunting titik','N','Geser titik atau tuas. Klik ganda pada kurva untuk menambah titik.'],pen:['PenTool','Pena Bézier','P','Klik untuk garis, tarik untuk kurva. Klik titik awal untuk menutup atau Enter untuk mengakhiri.'],pencil:['Pencil','Pensil bebas','B','Seret untuk menggambar bebas. Akhiri di titik awal untuk menutup.'],line:['Slash','Garis','L','Tarik untuk membuat garis. Shift membatasi sudut.'],rect:['Square','Persegi panjang','F','Tarik untuk membuat bidang. Tahan Shift untuk persegi.'],ellipse:['Circle','Elips','E','Tarik untuk membuat elips. Tahan Shift untuk lingkaran.'],star:['Star','Bintang','S','Tarik dari titik pusat untuk membuat bintang.'],dot:['CircleDot','Cecek','C','Klik untuk membuat titik. Tarik untuk mengatur radius.'],anchor:['Waypoints','Titik tumpu','A','Klik untuk membuat tumpuan. Geser untuk memindah, klik ganda untuk menghapus.'],hand:['Hand','Geser kanvas','H','Seret untuk menggeser kanvas. Gulir untuk mengubah pembesaran.']};
const isDrawing=()=>!['select','node','hand','anchor'].includes(activeTool);
let msgTimer,saveTimer,protectStorage=false;
function notify(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('toast').hidden=true,3500)}
function status(t,w=false){$('status').textContent=t;$('status').classList.toggle('warn',w)}
function bundle(){return {format:'altaira-1',doc:D,catalog:library,favorites:[...favorites]}}
function autosave(){clearTimeout(saveTimer);if(protectStorage){status("Simpan proyek lewat Ctrl+S",true);return}try{localStorage.setItem(localKey,JSON.stringify(bundle()));status('Tersimpan lokal')}catch{status('Unduh proyek untuk menyimpan',true)}}
function checkpoint(){
 historyBack.push(JSON.stringify(D));if(historyBack.length>42)historyBack.shift();
 future=[];status('Menyimpan…');clearTimeout(saveTimer);saveTimer=setTimeout(autosave,350)
}
function cancelWork(){if(drag?.original)for(let [o,data] of drag.original)o.paths=data;if(drag?.oldNode){let p=targetPath();if(p)Object.assign(p,drag.oldNode)}drag=null;pen=null;knot=null;movePoint=null}
function undo(isRedo=false){
 if(pen){pen.pop();if(!pen.length)pen=null;selectionHUD();toolUI();return}
 let a=isRedo?future:historyBack,b=isRedo?historyBack:future;if(!a.length)return;
 cancelWork();b.push(JSON.stringify(D));D=JSON.parse(a.pop());sel=[];nodePath=0;activeTool='select';repeat=false;refresh(true);autosave()
}
function switchTool(t,keep=false){
 if(!tools[t])return;
 if(pen&&t!=='pen')finishPen(false);
 cancelWork();activeTool=t;nodePath=0;
 if(t==='anchor')guides=true;
 if(isDrawing()&&paint.s.toUpperCase()===D.bg.toUpperCase()&&paint.s!=='none')paint.s=luminance(D.bg)>140?'#10233B':'#F5E6C4';
 if((!keep&&isDrawing())||t==='anchor')sel=[];
 if(t==='node'&&sel.length>1)sel=sel.slice(-1);
 if(repeat)toggleRepeat(false);
 refresh();
}
function choose(ids){sel=ids;nodePath=0;knot=null;propsUI();layerUI();selectionHUD();toolUI()}
function appendObjects(arr,keepTool=false){
 if(!arr.length)return;
 checkpoint();D.objects.push(...arr);sel=arr.map(o=>o.id);
 if(!keepTool)activeTool='select';
 nodePath=0;knot=null;refresh();
}
function newShape(path,name){
 let g=fixed(uid(),name,[path]),arr=[g],origin=[D.w/2,D.h/2],n=Number(sym);
 if(sym==='mirrorX'||sym==='mirrorY')arr.push(fixed(uid(),name+' • cermin',transform(clone(g.paths),sym==='mirrorX'?scaleAt(origin,-1,1):scaleAt(origin,1,-1))));
 else if(n>1)for(let i=1;i<n;i++)arr.push(fixed(uid(),name+' • '+(i+1),transform(clone(g.paths),spin(origin,360*i/n))));
 appendObjects(arr,true);
}
function addMotif(m,at=[D.w/2,D.h/2]){
 if(!m)return;
 if(repeat)toggleRepeat(false);cancelWork();
 let b=bounds(m.paths),k=Math.min(1,D.w*.85/(b.w||1),D.h*.85/(b.h||1));
 const paths=transform(clone(m.paths),p=>plus(at,spin([0,0],m.angle||0)(mul(sub(p,b.center),k))),k);
 appendObjects([fixed(uid(),m.name,paths)]);$('catalog').classList.remove('open');notify(m.name+' ditambahkan');
}
function change(fn,scale=1){
 let objs=selected();if(!objs.length)return;
 checkpoint();for(let o of objs)transform(o.paths,fn,scale);refresh()
}
function duplicate(data=selected(),offset=5){
 if(!data?.length)return;
 appendObjects(data.map(o=>fixed(uid(),o.name+' salinan',transform(clone(o.paths),p=>plus(p,[offset,offset])))))
}
function align(where){
 if(!selected().length)return;
 let b=selBox(),dx=where==='centerX'?D.w/2-b.center[0]:0,dy=where==='centerY'?D.h/2-b.center[1]:0;
 change(p=>plus(p,[dx,dy]))
}
function erase(){
 if(activeTool==='node'&&knot){
  let p=targetPath(),a=p.parts[knot.j].a;if(a.length<=(p.parts[knot.j].z?3:2))return notify('Titik minimum tercapai. Pilih objek untuk menghapus bentuk.');
  checkpoint();a.splice(knot.i,1);knot=null;refresh();return
 }
 if(!selected().length)return;
 checkpoint();D.objects=D.objects.filter(o=>!sel.includes(o.id));sel=[];activeTool='select';refresh()
}
function replaceSelected(newObjs){
 checkpoint();let end=D.objects.findLastIndex(o=>sel.includes(o.id));
 D.objects.splice(end+1,0,...newObjs);D.objects=D.objects.filter(o=>!sel.includes(o.id));
 sel=newObjs.map(o=>o.id);nodePath=0;activeTool='select';knot=null;refresh();
}
function combine(op){
 let a=selected();
 if(op==='group'&&a.length>1)return replaceSelected([fixed(uid(),'Gabungan motif',pathsOf())]);
 if(op==='split'&&a.length===1&&a[0].paths.length>1){
  let blocks=a[0].paths.map((p,i)=>fixed(uid(),a[0].name+' '+(i+1),[p]));replaceSelected(blocks);choose([blocks.at(-1).id]);return;
 }
 if(a.length!==2||a.some(o=>o.paths.length!==1||o.paths[0].parts.some(p=>!p.z)))return notify('Pilih dua objek tertutup, masing-masing satu jalur. Gunakan Pisahkan jika masih berupa kelompok.');
 try{
  let p=compose(a[0].paths[0],a[1].paths[0],op);
  replaceSelected([fixed(uid(),({unite:'Penyatuan',minusShape:'Potongan',intersection:'Irisan'})[op],[p])])
 }catch(e){notify(e.message)}
}
function reorder(dir){
 if(!selected().length)return;
 checkpoint();let a=D.objects;
 for(let j=0;j<a.length;j++){let i=dir===1?a.length-1-j:j;if(sel.includes(a[i].id)&&a[i+dir]&&!sel.includes(a[i+dir].id))[a[i],a[i+dir]]=[a[i+dir],a[i]]}
 refresh()
}
function applyPaint(prop,val){
 if(prop!=='w'&&!simpleColor(val))return;
 let paths=pathsOf();
 if(activeTool==='node'&&targetPath())paths=[targetPath()];
 if(!paths.length||isDrawing())paint[prop]=val;
 if(prop==='s'&&val!=='none'&&!paint.w)paint.w=.6;
 if(paths.length){checkpoint();for(let p of paths){p[prop]=val;if(prop==='s'&&val!=='none'&&!p.w)p.w=.6}}
 refresh();
}
function finishPen(close){
 if(!pen)return;
 let a=pen;pen=null;movePoint=null;
 if(a.length>=2){if(a.length<3)close=false;newShape(shape(a,close,close?paint.f:'none',paint.s==='none'&&!close?paint.f:paint.s,paint.w),'Kurva Bézier')}
 toolUI();selectionHUD()
}
function toggleRepeat(on=!repeat){
 if(pen)finishPen(false);
 repeat=on;sel=[];knot=null;activeTool='select';zoom=1;pan=[0,0];refresh(true)
}
