// Altaira — original parametric garment surfaces. Local dimensions in cm.
// The positive z axis points at the viewer, y increases downward.
const attireGroups=['Kemeja & koko','Busana panjang','Bawahan','Hijab','Luaran','Aksesori'];
const attireList=[
 ['short','Kemeja pendek',0],['long','Kemeja panjang',0],['slim','Kemeja slim',0],['loose','Kemeja oversized',0],['koko','Baju koko',0],['kurta','Kurta',0],
 ['gamis','Gamis',1],['blouse','Blus',1],['tunic','Tunik',1],['dress','Dress',1],['kebaya','Kebaya',1],
 ['pants','Celana panjang',2],['skirt','Rok panjang',2],['sarong','Sarung',2],
 ['hijab','Hijab segi empat',3],['pashmina','Pashmina',3],['syari','Hijab syar’i',3],
 ['jacket','Jaket',4],['blazer','Blazer',4],['cardigan','Kardigan',4],
 ['tote','Tas jinjing',5],['scarf','Scarf',5],['tie','Dasi',5],['shawl','Selendang',5]
];
const sectionNames={front:'Depan',back:'Belakang',left:'Lengan kiri',right:'Lengan kanan',collar:'Kerah',cuff:'Manset',strip:'Plaket',pocket:'Saku',band:'Ban pinggang',legL:'Kaki kiri',legR:'Kaki kanan',veil:'Kerudung',edging:'Tepi',drape:'Selendang depan',strap:'Tali',sides:'Samping',knot:'Simpul',body:'Badan',lapel:'Kelepak',hem:'Kelim'};
const dressPI=Math.PI,turn360=2*Math.PI;
const mix3=(a,b,t)=>a+(b-a)*t;
const smooth3=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const ease3=(a,b,x)=>smooth3((x-a)/(b-a));
const bell3=x=>Math.exp(-x*x);
function profile3(knots,t){
 for(let i=1;i<knots.length;i++){
  const [x,y]=knots[i-1],[a,b]=knots[i];
  if(t<=a)return mix3(y,b,smooth3((t-x)/(a-x)))
 }
 return knots.at(-1)[1]
}
function buildDress(type){
 const pieces=[],{sin,cos,abs,sqrt,pow,exp,asin,max,min}=Math,P=Math.PI,T=P*2;
 // A regular quadrilateral grid keeps the material coordinates continuous on each panel.
 function grid(part,across,down,fn,finish='cloth',reverse=false){
  const points=[],triangles=[],n=across+1;
  for(let j=0;j<=down;j++)for(let i=0;i<=across;i++){
   const p=fn(i/across,j/down);
   points.push([p[0],p[1],p[2],p[3]??p[0],p[4]??p[1],p[5]??1,0,0,0]);
   if(i&&j){
    const d=j*n+i,a=d-n-1,b=a+1,c=d-1;
    if(!reverse)triangles.push(a,b,d,a,d,c);else triangles.push(a,d,b,a,c,d)
   }
  }
  for(let i=0;i<triangles.length;i+=3){
   const a=points[triangles[i]],b=points[triangles[i+1]],c=points[triangles[i+2]];
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
   const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u;
   for(const p of [a,b,c]){p[6]+=X;p[7]+=Y;p[8]+=Z}
  }
  for(const p of points){let d=Math.hypot(p[6],p[7],p[8]);if(d<1e-8)p[8]=d=1;p[6]/=d;p[7]/=d;p[8]/=d}
  pieces.push({part,points,triangles,finish})
 }
 function oval(x,y,z,a,b,c,finish='brass',detail=16){
  grid('',detail,Math.max(7,detail/2), (u,v)=>{
   const t=(u-.5)*T,k=P*(v-.5)*.99999;
   return [x+a*cos(k)*sin(t),y+b*sin(k),z+c*cos(k)*cos(t)]
  },finish)
 }
 function button(x,y,z,r=.52){
  oval(x,y+.09,z-.045,r*1.15,r*1.19,.17,'dark',12);
  oval(x,y,z+.12,r,r,.21,'brass',16);
  for(const a of [-1,1])oval(x+a*r*.33,y,z+.31,.057,.082,.025,'dark',8)
 }
 function shirt(){
  const women=['gamis','dress','blouse','kebaya','tunic'].includes(type);
  const over=type==='loose',fitted=type==='slim',jacket=type==='jacket',blazer=type==='blazer',card=type==='cardigan';
  const lapel=blazer||card||type==='kebaya',kurta=type==='kurta',koko=type==='koko';
  const plain=['blouse','gamis','dress','tunic'].includes(type);
  const stand=koko||kurta||jacket;
  const H=({short:72,long:76,slim:74,loose:79,koko:75,kurta:98,gamis:139,blouse:61,tunic:91,dress:106,kebaya:73,jacket:66,blazer:77,cardigan:83})[type];
  const A=over?29:jacket?26:women?21.4:fitted?22.6:24.4;
  const B=over?13:jacket?13.2:women?10.8:11.5;
  const neck=plain?9.1:7.9;
  const waist=women?(type==='blouse'?19:16.7):fitted?19.6:blazer?20:card?21:A-1.55;
  const end=({gamis:39,dress:37,tunic:27,kebaya:24,blouse:23.5,slim:22.5,kurta:27,loose:29,jacket:23.4,blazer:24.3})[type]||A;
  const rearHem=type==='tunic'||kurta?4:1.5;
  function width(y){
   let k=ease3(15,41,y);
   let w=mix3(A,waist,k);
   if(y>40)w=mix3(waist,end,.27*ease3(40,57,y)+.73*pow(clamp((y-40)/(H-40),0,1),1.17));
   return w
  }
  const top=(x,side)=>{
   let n=min(1,abs(x/neck));
   return abs(x)<neck?(side===1?(plain?8.9:7):1.65)*sqrt(max(0,1-n*n))+.2:.2+(abs(x)-neck)*.255
  };
  const edge=(q,side)=>H+rearHem*(side===-1?1:0)+(jacket||over?0:1.6*cos(q*P))+(type==='kebaya'?6*bell3(q*3):0);
  function panel(q,y,side){
   const x=width(y)*q;
   const c=sqrt(max(0,1-q*q)),t=clamp((y-top(x,side))/14,0,1);
   const start=5.9*sqrt(max(0,1-(x/neck)**2));
   const belly=1-.105*bell3((y-43)/11)+.09*bell3((y-21)/9)+(women?.28:0)*ease3(43,H,y);
   let zz=mix3(start,B*c*belly,t*(2-t));
   const wave=.52*sin(q*17.2+y*.054)+.32*sin(q*29-y*.06)+.18*sin(q*43.2+.4*sin(y/8));
   const folds=wave*(.54+1.15*ease3(24,H,y)+(women?1.65:0)*ease3(43,H,y))*c+
     .36*sin(y*.96+abs(q)*7)*bell3((y-33)/10)*q*q;
   zz+=folds*t;
   const shade=(.97+.026*wave-.17*bell3((abs(q)-.86)/.13)*bell3((y-19)/9))*(.86+.14*ease3(1,11,y));
   return [x,y,side*zz,side*Math.asin(q)*width(y)*.88,y,shade]
  }
  function front(x,y,push=0){
   const p=panel(clamp(x/width(y),-.995,.995),y,1);p[2]+=push;return p
  }
  for(const side of [1,-1]){
   const face=(u,v,isEdge=0)=>{
    let q=sin((u-.5)*P)*side,x=A*q;
    const y=isEdge?edge(q,side)-v*(jacket?5.2:.82):mix3(top(x,side),edge(q,side),v);
    const p=panel(q,y,side);
    if(isEdge){p[2]+=side*.17*cos((u-.5)*P);p[5]*=.84}
    return p
   };
   grid(side>0?'front':'back',72,H>99?62:44,(u,v)=>face(u,v));
   grid('hem',72,2,(u,v)=>face(u,1-v,1),jacket?'trim':'cloth');
  }
  const short=['short','loose','blouse','dress'].includes(type);
  const slLength=short?(over?35:type==='blouse'?30:28):type==='tunic'?58:68;
  for(const sign of [-1,1]){
   const part=sign>0?'left':'right';
   function sleeve(u,v){
    let a=(u-.5)*T,sa=sin(a),ca=cos(a),outset=(short?8.1:11.9)+(over?2:0);
    const h=(1-sa)*6.6+4;
    let xx=A-5.8+(6.1+1.1*ca*ca)*sa;
    const center=mix3(A+2,A+outset,v);
    const r=(short?9.75:6.55)+(short?.1:3.6)*(1-v)+.5*sin(v*4)+.5*sin(6*a+2*v);
    const y=mix3(h,slLength-2.9*sa,v);
    xx=mix3(xx,center+sa*r,ease3(0,short?.45:.245,v))+1.1*sin(2.5*v);
    const wr=(.26*sin(7*a+v*6)+.36*sin(v*43+sa*4)*bell3((v-.66)/.22));
    const zz=ca*(mix3(4.0,r,ease3(0,.24,v))+wr)+v*v*2;
    return [sign*xx,y,zz,sign*a*9,y,.97-.2*(1-v)*max(0,-sa)+wr*.07]
   }
   grid(part,42,32,sleeve,'cloth',sign<0);
   const cuff=short?.074:.101;
   grid('cuff',42,4,(u,v)=>{
    let p=sleeve(u,1-cuff+v*cuff),a=(u-.5)*T;
    p[0]+=sign*.27*sin(a);p[2]+=.27*cos(a);p[5]*=.93;return p
   },jacket?'trim':'cloth',sign<0);
   grid('',42,1,(u,v)=>{
    const p=sleeve(u,1-cuff+.009+v*.005);let a=(u-.5)*T;
    p[0]+=sign*.34*sin(a);p[2]+=.34*cos(a);return p
   },'thread',sign<0);
   if(!short&&!jacket){
    let p=sleeve(.54,.95);button(p[0],p[1],p[2]+.42,.44)
   }
  }
  if(!plain){
   const length=kurta?33:koko?39:H+1.2;
   const stripWidth=jacket?1.35:3.2;
   const start=lapel?29:6.9;
   grid('strip',10,36,(u,v)=>{
    let p=front((u-.5)*stripWidth,mix3(start,length,v),.26+.08*sin(u*P));
    p[5]*=.8+.19*sin(P*u);return p
   },jacket?'metal':'cloth');
   for(const k of [-1,1])grid('',1,38,(u,v)=>front(k*(stripWidth/2-.22)+.069*u,mix3(start,length,v),.38),'thread');
   if(!jacket)for(let y=lapel?32:10;y<length-3;y+=blazer?11:9.1)button(0,y,front(0,y)[2]+.56,blazer?.77:.49);
   else{let p=front(0,9,.8);oval(0,9,p[2],.5,1.7,.2,'brass')}
  }
  if(lapel){
   grid('',24,32,(u,v)=>{
    const x=(u-.5)*16*(1-v),y=mix3(top(x,1)+.1,31,v);
    return front(x,y,.51)
   },'linen');
   for(const side of [-1,1]){
    grid('lapel',9,38,(u,v)=>{
     const breadth=(blazer?(v<.32?6.8:5.8):3.3)*pow(1-v,.36);
     const x=side*(7.9*(1-v)+breadth*u);
     let y=mix3(.36,32,v)+u*(1-v)*3.5;
     let p=front(x,y,1.15+.52*sin(u*P));
     if(v<.3)p[2]+=2.1*(1-v/.3);
     return p
    },'trim',side<0)
   }
  }else{
   const ht=plain?1.05:stand?(jacket?4.4:3.1):3.3;
   function neckBand(u,v){
    const a=(u-.5)*(T-(plain?.001:.15))+P;
    const sa=sin(a),ca=cos(a),r=(neck+.15+.38*v);
    const x=sa*r,y=(ca>0?(plain?8.9:7):1.7)*abs(ca)+.2;
    return [x,y+mix3(-ht,.75,v),ca*(6.25+.38*v),a*7.1,v*ht,.88+.1*v]
   }
   grid('collar',64,5,neckBand,stand?'cloth':'trim');
   if(!stand&&!plain){
    for(const side of [-1,1]){
     grid('collar',15,20,(u,v)=>{
      const x=side*mix3(mix3(.2,8.6,u),mix3(7.5,11.3,u),v);
      const y=mix3(mix3(5.7,-1.8,u),mix3(14,2.5,u),v);
      const z=mix3(mix3(7,1,u),mix3(12.05,5,u),v)+1.05*sin(v*P);
      return [x,y,z,side*u*8,v*8,.97-.18*u]
     },'trim',side<0)
    }
   }
  }
  if(['short','long','loose','koko','jacket','blazer'].includes(type)){
   const y0=blazer?36:18,w=blazer?12:10.7;
   for(let k of (blazer||jacket?[-1,1]:[1])){
    function pocket(u,v,offset){
     const x=11.7*k+(u-.5)*w,y=y0+v*(11.3+1.55*(1-abs(2*u-1)));
     const p=front(x,y,.46+.24*sin(u*P)+offset);
     p[5]*=.88+.12*sin(u*P);return p
    }
    grid('pocket',15,12,(u,v)=>pocket(u,v,0));
    grid('pocket',15,2,(u,v)=>pocket(u,v*.115,.16),'trim');
    for(let n of [0,1])grid('',1,14,(u,v)=>pocket(.025+.95*n+.008*u,v,.13),'thread')
   }
  }
  if(type==='dress'||type==='kebaya')for(const side of [1,-1]){
   grid('band',54,5,(u,v)=>{
    const a=(u-.5)*P*side,p=panel(sin(a),40+v*3.8,side);
    p[0]+=.42*sin(a);p[2]+=.42*side*cos(a);return p
   },'trim')
  }
 }
 function bottom(){
  const trousers=type==='pants',sarong=type==='sarong';
  const height=trousers?24:sarong?105:91;
  function body(u,v){
   const a=(u-.5)*T,k=sin(a),l=cos(a),y=v*height;
   const width=trousers?20+4.25*ease3(1,19,y):sarong?22+6*ease3(0,20,y):19+6*ease3(0,19,y)+17*v*v;
   const fl=(.68*cos(14*a+v*.82)+.29*sin(23*a-v))*(trousers?.28:sarong?.85:2.2)*ease3(3,20,y);
   return [(width+fl)*k,y+(!trousers?1.25*sin(5*a)*v:2*pow(abs(l),14)*v*v), (11.3+2.5*ease3(0,24,y)+(trousers?0:5*v)+fl)*l,a*width*.86,y,.98+fl*.045]
  }
  grid('body',96,38,body);
  grid('band',80,3,(u,v)=>{
   const a=(u-.5)*T,p=body(u,v*4.2/height);p[0]+=.4*sin(a);p[2]+=.4*cos(a);return p
  },'trim');
  if(trousers){
   for(const sign of [-1,1]){
    function leg(u,v){
     const a=(u-.5)*T,sa=sin(a),ca=cos(a),y=16+v*86;
     const w=12.1-3.7*ease3(24,84,y),r=12.75-4.5*ease3(25,85,y);
     let fold=.55*sin(a*6+v*5)+.65*sin(y*.66+sa*4)*(bell3((y-58)/9)+bell3((y-95)/8));
     return [sign*(12.0+v*3.6)+sa*(w+fold*.37),y-.53*ca*v,ca*(r+fold)-1.7*bell3((y-60)/16),a*10.6,y,.99+fold*.035]
    }
    grid(sign>0?'legL':'legR',48,42,leg);
    grid('hem',48,2,(u,v)=>{
     let p=leg(u,.964+.036*v),a=(u-.5)*T;p[2]+=.19*cos(a);p[0]+=.19*sin(a);return p
    },'trim');
    grid('',1,18,(u,v)=>{const p=body(.5+sign*(.081+.092*v+.002*u),.185+.58*v);p[2]+=.25;return p},'thread',sign<0)
   }
   button(0,2.3,12.2,.77);
   grid('strip',6,14,(u,v)=>{const p=body(.49+.022*u,.185+.807*v);p[2]+=.36;return p});
   for(let i=0;i<8;i++)grid('band',4,4,(u,v)=>{
    const a=.045+.125*i+.012*u,p=body(a,v*.21);
    p[2]+=.67*cos((a-.5)*T);p[0]+=.67*sin((a-.5)*T);return p
   },'trim')
  }else if(sarong){
   grid('strip',15,40,(u,v)=>{
    const p=body(.43+.103*u,.045+.955*v);p[2]+=1+.47*sin(P*u);return p
   },'trim')
  }
 }
 function headwear(){
  const sy=type==='syari',pa=type==='pashmina',height=sy?89:pa?57:59;
  // The oval is a neutral display form. The cloth runs around the opening to the back.
  oval(0,15.5,1.6,8.85,12.55,9.55,'mannequin',46);
  function hood(u,v,half=u<.5?0:1){
   const y=height*v;
   const width=profile3([[0,.28],[3,7.7],[10,11.7],[19,11.8],[27,10.85],[38,23.5],[53,28.5],[90,37]],y);
   const depth=profile3([[0,.22],[4,9],[11,13],[22,12.4],[29,10.4],[44,15.6],[90,18.5]],y);
   const opening=.785*sqrt(max(0,1-((y-16.4)/10.78)**2));
   const a=opening+u*(T-2*opening),k=sin(a),l=cos(a);
   const flare=ease3(27,52,y),fold=(.75*sin(12*a+v*2)+.61*sin(17*a-v)+.41*cos(7*a+v))*(.12+1.1*flare);
   const rim=1-ease3(.006,.05,min(u,1-u));
   const drape=1.5*cos((y+abs(k)*4)*.68)*bell3((y-31)/7);
   const end=(sy?8:pa?6:11)*(pow(abs(l),3)-.6)*v*v;
   return [k*(width+fold+.23*rim),y+end+.75*sin(a*5)*flare,(depth+fold+drape)*l-.75+rim*ease3(1,10,y)*1.55,
    (a-half*T)*(11.7+10.7*ease3(23,59,y)),y+end,.97+.028*fold-.12*bell3((y-27)/5)]
  }
  // The seam sits at the nape, with a shared centre line below the face.
  for(let i=0;i<2;i++)grid('veil',48,105,(u,v)=>hood((u+i)*.5,v,i));
  for(let i=0;i<2;i++)grid('edging',3,64,(u,v)=>{
   const h=hood(i===0?.009*u:1-.009+.009*u,(4+v*28)/height);
   h[2]+=.26;return h
  },'trim');
  for(let i=0;i<2;i++)grid('hem',48,3,(u,v)=>{
   const k=(u+i)*.5,p=hood(k,.967+.033*v,i);p[2]+=.21*cos(T*k);p[0]+=.21*sin(T*k);return p
  },'trim');
  if(pa||sy){
   grid('drape',31,55,(u,v)=>{
    const x=mix3(-10+19*u,13+15*(u-.5)+1.6*sin(v*5),ease3(0,.48,v));
    const y=26+v*(pa?60:38)+4.2*sin(u*P)*(1-v);
    const z=9.4+7.5*ease3(0,.32,v)+1.22*cos(5*P*u+v)+1.2*sin(v*5)+3.9*bell3((x-10)/5)*bell3((y-35)/6);
    return [x,y,z,u*18,v*61,.96+.065*cos(5*P*u)]
   });
   oval(10,35,17.4,.96,.96,.44,'brass')
  }
 }
 function extras(){
  if(type==='tote'){
   function bag(u,v){
    const a=(u-.5)*T,s=sin(a),c=cos(a),x=Math.sign(s)*pow(abs(s),.36),z=Math.sign(c)*pow(abs(c),.46);
    const X=(20-1.6*v*v)*x;
    const dir=u<.5?-1:1;
    const U=(c>=0?X:dir*40-X)+dir*5*(1-z);
    return [X,24+39*v+1.9*c*c*(1-v),z*(5+2.8*v)+.45*sin(10*a)*sin(P*v),U,v*39]
   }
   grid('body',108,29,bag);
   grid('edging',108,3,(u,v)=>{let p=bag(u,v*.068);p[2]*=1.04;p[0]*=1.012;return p},'trim');
   grid('sides',108,3,(u,v)=>{let p=bag(u,1);p[0]*=1-v;p[2]*=1-v;return p});
   for(const sign of [1,-1]){
    grid('strap',8,61,(u,v)=>{
     const a=P*clamp((v-.17)/.66,0,1),w=(u-.5)*2.6;
     return [-(10.4+w)*cos(a),29-(27+w)*sin(a)-min(v,1-v)*10,sign*(6.5+.36*sin(P*u)),u*2.6,v*66]
    },'trim',sign<0);
    for(const k of [-1,1])oval(k*10.4,27.3,sign*6.93,.52,.52,.25,'brass')
   }
  }else if(type==='tie'){
   grid('body',16,58,(u,v)=>[(u-.5)*(4.3+6.1*v),6+v*59-5*abs(2*u-1)*pow(v,15),2.3+.57*sin(P*u)+.49*cos(v*5),(u-.5)*10,59*v]);
   grid('knot',40,14,(u,v)=>{const a=(u-.5)*T;return [sin(a)*(5-2.5*v),v*8,2+cos(a)*(2.7-1.4*v),u*18,v*8]});
   grid('strap',40,4,(u,v)=>[8.4*sin(T*u),v*3-3+cos(u*T)*5,9*cos(T*u)-7,u*52,v*3],'trim')
  }else{
   const shawl=type==='shawl';
   for(const sign of [-1,1]){
    const part=sign>0?'front':'back';
    const curve=(u,v)=>{
     const w=shawl?29:15,len=shawl?112:77;
     const a=P*min(v/.33,1);
     const x=sign*((shawl?15:8)+sin(v*5)*2.4)+(u-.5)*w*(.59+.41*v);
     return [x,(v<.33?15-14*sin(a):15+(v-.33)*len)+2.2*cos(P*u+v*4)+sign*v*4,-9*cos(a)+1.6*sin(5*P*u+v*4),u*w,v*len,.92+.07*sin(5*P*u+v*4)]
    };
    grid(part,36,57,curve);
    grid('edging',36,3,(u,v)=>{const p=curve(u,.948+.052*v);p[2]+=.16;return p},'trim')
   }
   grid('back',48,18,(u,v)=>{
    const a=(u-.5)*P;
    return [(shawl?19:11)*sin(a),2.6+v*9-2*cos(a),-9.6*cos(a)-3.7+sin(v*4+u*12),u*38,v*12]
   });
   grid('drape',52,14,(u,v)=>{const a=(u-.5)*P;return [(shawl?21:15)*sin(a),4+v*14+12*cos(a)+1.8*sin(a*3),14.5*cos(a)+.74*sin(v*P*5),u*45,v*14]})
  }
 }
 const group=attireList.find(t=>t[0]===type)[2];
 if(group===2)bottom();else if(group===3)headwear();else if(group===5)extras();else shirt();
 let lo=Infinity,hi=-Infinity,span=0,depth=0;
 for(const piece of pieces)for(const [x,y,z] of piece.points){
  lo=Math.min(lo,y);hi=Math.max(hi,y);span=Math.max(span,2*abs(x));depth=Math.max(depth,2*abs(z))
 }
 // Keep origins shared by attached details, such as a pocket and its shirt front.
 const assembly=group===2?['body','strip','band','hem','legL','legR']:group===3?['veil','edging','hem']:group===5?[]:['front','back','hem','pocket','strip','band','lapel','left','right','cuff'];
 for(const p of pieces)if(assembly.includes(p.part))p.origin=[0,(lo+hi)/2];
 return {type,pieces,lo,hi,center:(lo+hi)/2,height:hi-lo,span,depth,scale:Math.max(hi-lo,span,depth)}
}
