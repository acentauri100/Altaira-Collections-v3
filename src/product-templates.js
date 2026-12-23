// Original white studio plates in 1254 px coordinates. All maps run on the PC.
// Each record stores its own front length in cm, accent pieces, sleeve seams and hardware.
// Accent/seam outlines are local to a quadrant. Whole A–F source sheets stay unmodified.
const productSets=['Atasan','Busana','Bawahan','Hijab & tas','Luaran','Aksesori'];
const productList=[
 ['A0','Kemeja pendek',0,73,'M256 53L280 9H361L379 53L386 108L353 77Q342 78 327 104Q306 75 295 77L260 108Z M95 229L191 268L184 298L80 260Z M446 267L538 228L559 259L448 300Z M316 92L339 93L341 595H317L313 451L315 247Z','M166 102Q197 178 197 248L196 296H0V0H166Z M474 101Q436 185 437 262V300H630V0H474Z', [296,96,341,475]],
 ['A1','Kemeja panjang',0,76,'M257 53L281 10H360L380 53L386 108L351 77Q341 78 327 104Q302 75 295 77L260 108Z M80 486Q114 476 153 485V555H80Z M474 485Q509 477 548 485V560H474Z M312 92L337 93L335 383L341 592H321L312 418Z','M166 101Q194 177 201 235L217 560H0V0H166Z M474 101Q441 180 431 239L441 330L461 560H627V0H474Z',[295,95,343,472]],
 ['A2','Kaus',0,72,'M245 35Q260 90 317 91Q373 90 388 35L390 0H240Z','M145 95Q197 162 195 232L180 293H0V0H145Z M485 95Q442 150 441 245L455 298H627V0H485Z'],
 ['A3','Baju koko',0,78,'M310 74H335V282L322 298L310 282Z M256 49Q316 118 382 49L370 0H265Z M74 516Q112 501 155 513V576H74Z M472 514Q506 503 550 516V576H472Z','M156 100Q198 150 191 274L178 579H0V0H156Z M478 100Q447 165 442 274L456 579H627V0H478Z',[301,85,342,263]],
 ['B0','Gamis',1,140,'M280 0H350L340 33Q320 53 287 34Z M271 148H357L360 161H270Z M201 233L241 238L232 275H200Z M392 237L427 232V277H395Z','M256 41L268 126L241 269H0V0H256Z M372 41L360 126L389 269H627V0H372Z'],
 ['B1','Blus',1,59,'M215 36Q235 154 316 155Q405 154 415 38L415 0H214Z M90 230L181 250L177 284L83 257Z M436 250L528 228L534 260L445 280Z','M181 67Q195 165 190 234L181 277H0V0H181Z M446 65Q440 166 439 220L446 273H627V0H446Z'],
 ['B2','Tunik',1,90,'M254 50L270 0H360L374 50L330 70L316 115L301 69Z M120 397L175 406L166 457H100Z M446 407L501 396L511 456H459Z','M197 70L227 208L176 458H0V0H197Z M431 70L402 208L451 458H627V0H431Z'],
 ['B3','Dress',1,112,'M250 173H371V192H250Z M254 13Q286 81 371 14V0H250Z'],
 ['C0','Celana',2,102,'M220 0H410V44L220 51Z','',[315,28,337,51]],
 ['C1','Rok plisket',2,92,'M220 0H400V50H220Z'],
 ['C2','Sarung',2,107,'M208 0H418V70L215 74Z'],
 ['C3','Kebaya',1,73,'M249 33L315 172L374 33L351 7H267Z'],
 ['D0','Hijab segi empat',3,69,'M137 323Q160 327 199 377L258 475L111 411Z'],
 ['D1','Pashmina',3,79],
 ['D2','Khimar panjang',3,96],
 ['D3','Tas jinjing',3,64,'M85 0H510V256L407 267L411 299L376 301L371 272L245 271L238 306L202 304L205 264L85 254Z'],
 ['E0','Jaket',4,69,'M249 54L276 0H390L419 86L431 115L396 91L357 159Q346 101 315 92L263 110Z M182 465Q316 508 458 468V523H182Z M100 523L171 506L185 554H98Z M464 512L535 506L535 551H469Z','M160 105Q208 115 206 214L173 398L179 562H0V0H160Z M480 136L451 279L460 434L461 560H625V0H480Z'],
 ['E1','Blazer',4,78,'M247 80L273 11H371L414 80L405 88L425 108L360 274L372 303L243 101L264 88Z M215 353L298 361L288 401L202 391Z M406 363L440 354L461 390L414 399Z','M178 82Q218 106 215 212L170 555H0V0H178Z M466 84Q477 134 437 232L485 552H627V0H466Z',[338,288,380,399]],
 ['E2','Kardigan',4,85,'M274 39Q333 203 339 471L301 520L278 638L240 595L259 294L247 131Z M355 26Q371 111 355 575L386 675L396 450L427 310L386 81Z'],
 ['E3','Kurta',0,99,'M266 44L273 4H356L357 49L324 82Z M140 397L189 391V444H137Z M436 393L488 397L486 444H438Z'],
 ['F0','Kemeja oversized',0,80,'M235 104L252 46L280 0H360L391 59L421 104L385 99L392 114L336 161L272 113L280 100Z','M138 130L185 180L192 327L171 373H0V0H138Z M485 143L459 180L447 323L463 370H627V0H485Z',[327,162,356,492]],
 ['F1','Scarf',5,56],['F2','Dasi',5,65,'M237 0H394V68L344 86L335 125L292 125L280 89L237 86Z'],['F3','Selendang',5,116]
].map(([id,name,group,cm,trim='',arm='',hardware=null])=>({id,name,group,cm,trim,arm,hardware}));
const plateSrc=JSON.parse($('productSheets').textContent);
const plateCache=new Map();
async function productImage(url){
 const img=new Image();img.src=url;await img.decode();return img
}
async function plateImage(id){
 const s=id[0];
 if(!plateCache.has(s))plateCache.set(s,productImage('data:image/png;base64,'+plateSrc[s]));
 return plateCache.get(s)
}
function plateCut(id){
 const q=+id[1],split=id[0]==='E'?565:627;
 return [(q%2)*627,q<2?0:split,627,q<2?split:1254-split]
}
function defaultProduct(){
 return {id:'A0',source:'active',recipe:null,mode:'repeat',scale:100,x:0,y:0,angle:0,shadow:95,light:70,fold:65,
         accent:'detail',ink:'#132C45',base:'#FCF9F0',bg:'paper',custom:null,print:null}
}
function checkProduct(s){
 const valid=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
 const img=v=>typeof v==='string'&&v.length<5100000&&/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(v);
 if(!s||!['active','fabric','recipe','print'].includes(s.source)||!(productList.some(p=>p.id===s.id)||s.id==='own'&&s.custom)||
  !['repeat','single','solid'].includes(s.mode)||!['detail','both','arms','none'].includes(s.accent)||!['paper','dark','white','transparent','warm'].includes(s.bg)||
  ![s.ink,s.base].every(c=>typeof c==='string'&&/^#[\da-f]{6}$/i.test(c))||!valid(s.scale,10,400)||![s.x,s.y].every(v=>valid(v,-150,150))||!valid(s.angle,-180,180)||
  ![s.shadow,s.light,s.fold].every(v=>valid(v,0,150)))throw Error('Pengaturan Foto Produk tidak valid.');
 if(s.source==='recipe'||s.recipe)validateWeave(s.recipe);
 if(s.source==='print'||s.print){if(!img(s.print))throw Error('Berkas desain tidak valid.')}
 if(s.custom){
  const t=s.custom;
  if(!img(t.src)||!valid(t.cm,5,300)||!valid(t.range,0,250)||!['alpha','white','dark','manual'].includes(t.mode)||!Array.isArray(t.lines)||t.lines.length>600||!t.lines.every(a=>Array.isArray(a)&&a.length>=4&&a.length<=12004&&a.length%2===0&&[0,1].includes(a[0])&&valid(a[1],1,200)&&a.slice(2).every(k=>valid(k,-10000,10000))))throw Error('Masker foto tidak valid.')
 }
 return s
}
function plateInfo(s){
 return s.id==='own'?{id:'own',name:'Foto saya',cm:s.custom.cm}:productList.find(p=>p.id===s.id)
}
