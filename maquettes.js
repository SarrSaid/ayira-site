/* Maquettes 3D des démonstrations : matières mates d'architecte, éclairage doux, interaction reliée à la page. */
(function(){
const T=window.THREE,A=window.A3D;
if(!T||!A||!A.stage)return;
const PI=Math.PI,lerp=(a,b,k)=>a+(b-a)*k,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.88,metalness:0},o||{}));
const sh=o=>{o.castShadow=true;o.receiveShadow=true;return o};
const pos=(o,x,y,z)=>{o.position.set(x||0,y||0,z||0);return o};
const bx=(w,h,d,m,x,y,z)=>pos(sh(new T.Mesh(new T.BoxGeometry(w,h,d),m)),x,(y||0)+h/2,z);
const cy=(rt,rb,h,m,x,y,z,s)=>pos(sh(new T.Mesh(new T.CylinderGeometry(rt,rb,h,s||24),m)),x,(y||0)+h/2,z);
const G=function(){const g=new T.Group();for(let i=0;i<arguments.length;i++)g.add(arguments[i]);return g};
const prism=(w,h,d,m,x,y,z)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);
  return pos(sh(new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m)),x,y,(z||0)-d/2)};
const emit=i=>document.dispatchEvent(new CustomEvent('pick',{detail:i}));
function win(st,w,h,x,y,z){const m=new T.MeshStandardMaterial({color:0x1d2c3c,roughness:.25,metalness:.3,emissive:0xffc46b,emissiveIntensity:0});st.windows.push(m);return pos(new T.Mesh(new T.PlaneGeometry(w,h),m),x,y+h/2,z)}
function tree(x,z,s){s=s||1;const g=new T.Group();g.add(cy(.07*s,.1*s,.9*s,M(0x6b4327),0,0,0,8));
  g.add(pos(sh(new T.Mesh(new T.SphereGeometry(.55*s,14,10),M(0x3d6b3f))),0,1.2*s,0));g.add(pos(sh(new T.Mesh(new T.SphereGeometry(.38*s,12,8),M(0x2f5a36))),.3*s,1.55*s,.1*s));
  g.position.set(x,0,z);return g}
function palm(x,z,h){const g=new T.Group();g.add(cy(.09,.15,h,M(0x7a5a38),0,0,0,10));const top=new T.Group();top.position.y=h;
  for(let k=0;k<8;k++){const p=new T.Group();p.rotation.y=k*PI/4;const f=sh(new T.Mesh(new T.BoxGeometry(1.7,.03,.34),M(0x2f6b3f)));f.position.x=.85;f.rotation.z=-.3;p.add(f);top.add(p)}
  g.add(top);g.position.set(x,0,z);return g}
function stripes(c1,c2,n){const c=A.canvas(256,64),g=c.getContext('2d');for(let i=0;i<n;i++){g.fillStyle=i%2?c2:c1;g.fillRect(i*256/n,0,256/n+1,64)}return A.tex(c)}

/* wax : motifs imprimés (utilisés aussi par le catalogue de la boutique) */
const PAL=[['#1f3b73','#f6ecd6','#e3a01b'],['#a8281a','#f2c14e','#1d140e'],['#0f6b4f','#f6ecd6','#e3a01b'],['#d98e32','#1d140e','#f6ecd6'],['#5a2a6e','#f6ecd6','#e8b04a'],['#0e6e78','#f08a3e','#f6ecd6']];
A.waxCanvas=function(i){
  const p=PAL[i%6],c=A.canvas(256,256),g=c.getContext('2d'),k=i%3;g.fillStyle=p[0];g.fillRect(0,0,256,256);
  if(k===0){for(let y=0;y<4;y++)for(let x=0;x<4;x++){const cx=x*64+32,cy2=y*64+32;
    g.fillStyle=p[1];g.beginPath();g.arc(cx,cy2,24,0,6.3);g.fill();g.fillStyle=p[0];g.beginPath();g.arc(cx,cy2,15,0,6.3);g.fill();g.fillStyle=p[2];g.beginPath();g.arc(cx,cy2,7,0,6.3);g.fill()}}
  else if(k===1){for(let y=0;y<4;y++)for(let x=0;x<4;x++){const cx=x*64+32,cy2=y*64+32;g.fillStyle=(x+y)%2?p[1]:p[2];
    g.beginPath();g.moveTo(cx,cy2-28);g.lineTo(cx+28,cy2);g.lineTo(cx,cy2+28);g.lineTo(cx-28,cy2);g.fill()}}
  else{[[p[1],7,16],[p[2],3,26]].forEach(function(s){g.strokeStyle=s[0];g.lineWidth=s[1];
    for(let y=0;y<8;y++){g.beginPath();for(let x=0;x<=256;x+=32)g.lineTo(x,y*32+((x/32)%2?10:-10)+s[2]);g.stroke()}})}
  return c};
const wax=i=>{const t=A.tex(A.waxCanvas(i));t.repeat.set(2,1);return t};

const B={};
/* ---- 0 boutique : étal de marché, six rouleaux de wax = six produits ---- */
B.boutique=function(st){
  const wood=M(0x6b4327,{roughness:.75}),dark=M(0x2b1a10),g=new T.Group();st.scene.add(g);
  [[-2.7,-1.7],[2.7,-1.7],[-2.7,1.7],[2.7,1.7]].forEach(p=>g.add(cy(.09,.09,3.4,wood,p[0],0,p[1],12)));
  g.add(bx(5.8,3,.2,dark,0,.2,-1.85));
  [.95,1.75,2.5].forEach((y,i)=>{g.add(bx(5.4,.07,.6,wood,0,y,-1.5));
    for(let k=0;k<5;k++)g.add(bx(.8,.22+(k%3)*.08,.5,M([0xb3261a,0x1f3b73,0xe3a01b,0x0f6b4f,0x5a2a6e][(k+i)%5]),-2.1+k*1.05,y+.07,-1.5))});
  g.add(bx(5.6,1.05,1.5,M(0xcfa974),0,0,.5),bx(5.8,.09,1.7,wood,0,1.05,.5));
  const am=new T.MeshStandardMaterial({map:stripes('#b3261a','#f3e6cc',14),roughness:.95});
  const awn=sh(new T.Mesh(new T.BoxGeometry(6.2,.12,4.1),am));awn.position.set(0,3.5,0);awn.rotation.x=.1;g.add(awn);
  g.add(pos(sh(new T.Mesh(new T.BoxGeometry(6.2,.42,.06),am)),0,3.12,2.06));
  const rolls=[];
  for(let i=0;i<6;i++){
    const side=new T.MeshStandardMaterial({map:wax(i),roughness:.9}),cap=M(0xf3e6cc);
    const r=sh(new T.Mesh(new T.CylinderGeometry(.3,.3,1.25,28),[side,cap,cap]));r.position.y=.625;
    const gr=G(r);gr.position.set(-2.25+i*.9,1.14,.5);gr.userData.y0=1.14;g.add(gr);rolls.push(gr)}
  st.frames.push(function(dt){rolls.forEach(function(r){const u=r.userData;
    r.position.y+=((u.y0+(u.hov?.25:0))-r.position.y)*Math.min(1,dt*8);
    if(u.spin>0){const d=Math.min(u.spin,dt*9);r.rotation.y+=d;u.spin-=d}})});
  st.pick(rolls,function(i){rolls[i].userData.spin=PI*2;emit(i)},function(i){rolls.forEach(function(r,k){r.userData.hov=k===i})});
  st.orbitCfg={r:15,h:6.2,ty:1.7};
};

/* ---- 1 hôtel : trois volumes, lumière du matin à la nuit ---- */
B.hotel=function(st){
  const clay=M(0xe9dcc6),warm=M(0xd9b88a),roof=M(0xa8442a),dark=M(0x3a2416),S=st.scene;
  const a=G(bx(3.4,2.5,2.8,clay,0,0,0),bx(3.7,.18,3.1,warm,0,2.5,0),bx(.9,1.4,.06,dark,0,0,1.42),win(st,.7,1,-1.1,.8,1.41),win(st,.7,1,1.1,.8,1.41),bx(3.4,.35,.05,warm,0,1.9,1.43));a.position.x=-4.3;
  const b=G(bx(3.4,4.4,3.2,clay,0,0,0),bx(3.7,.18,3.5,warm,0,4.4,0),bx(1.2,.5,1.2,warm,.6,4.58,-.4),bx(.9,1.5,.06,dark,0,0,1.62),
    win(st,.7,1,-1.1,.5,1.61),win(st,.7,1,1.1,.5,1.61),win(st,.7,1,-1.1,2.3,1.61),win(st,.7,1,0,2.3,1.61),win(st,.7,1,1.1,2.3,1.61));
  const c=G(bx(3.2,2.2,2.8,warm,0,0,0),prism(3.7,1.1,3.1,roof,0,2.2,0),bx(.9,1.4,.06,dark,0,0,1.42),win(st,.9,.9,-.9,.7,1.41),win(st,.9,.9,.9,.7,1.41));c.position.x=4.2;
  S.add(a,b,c);
  const pool=pos(sh(new T.Mesh(new T.PlaneGeometry(4.6,1.8),new T.MeshStandardMaterial({color:0x2a93ad,roughness:.08,metalness:.25}))),0,.04,3.9);pool.rotation.x=-PI/2;pool.castShadow=false;
  S.add(pool,bx(4.9,.1,.15,clay,0,0,2.95),bx(4.9,.1,.15,clay,0,0,4.85),bx(.15,.1,1.8,clay,-2.4,0,3.9),bx(.15,.1,1.8,clay,2.4,0,3.9),palm(-6.4,2.2,3.4),palm(6.4,2.8,3),tree(-1.9,4.2,.9),tree(2.4,5.1,.8));
  const sun=st.sun,hemi=st.hemi,hero=st.canvas.closest('.hero3');
  st.setTime=function(v){const k=cl(v,0,1),el=lerp(1.05,.16,cl(k*1.35,0,1));
    sun.position.set(9*Math.cos(el),3+13*Math.sin(el),8*Math.cos(el));
    sun.color=A.lerpColor([0xfff1d6,0xffb36b,0xff8a4a],cl(k*1.4,0,1));
    sun.intensity=2.4*(1-cl((k-.55)/.45,0,1));hemi.intensity=lerp(.7,.18,k);
    const w=cl((k-.4)/.4,0,1)*1.7;st.windows.forEach(m=>m.emissiveIntensity=w);
    if(hero){hero.style.setProperty('--s1','#'+A.lerpColor([0x5da4e6,0x3b2f6b,0x070b1c],k).getHexString());
      hero.style.setProperty('--s2','#'+A.lerpColor([0xf4d9a8,0xe9793f,0x16224a],k).getHexString())}};
  st.setTime(0);
  st.pick([a,b,c],function(i){emit(i)},null);
  st.orbitCfg={r:17,h:6.4,ty:1.9};
};

/* ---- 2 clinique : quatre pavillons autour d'une cour ---- */
B.clinique=function(st){
  const white=M(0xf0ece4),teal=M(0x2f8f89),S=st.scene,dark=M(0x2a3a3a);
  const cross=new T.MeshStandardMaterial({color:0xd8392b,emissive:0xd8392b,emissiveIntensity:.5,roughness:.5});
  const main=G(bx(4,2.6,3,white,0,0,0),bx(4.3,.15,3.3,teal,0,2.6,0),bx(1.3,1.25,.3,white,0,2.75,1.2),bx(.2,.8,.06,cross,0,2.97,1.38),bx(.8,.2,.06,cross,0,3.27,1.38),
    win(st,.8,1,-1.2,.7,1.51),win(st,.8,1,1.2,.7,1.51),bx(.9,1.5,.06,dark,0,0,1.52));main.position.set(-2.8,0,-2.4);
  const ped=G(bx(3.2,1.7,2.4,white,0,0,0),bx(3.5,.14,2.7,M(0xe3a01b),0,1.7,0),bx(.45,1.2,.05,M(0x2f8f89),-1,.3,1.22),bx(.45,1.2,.05,M(0xe3a01b),0,.3,1.22),bx(.45,1.2,.05,M(0x3b6c9c),1,.3,1.22));ped.position.set(2.9,0,-2.4);
  const mat=G(cy(1.6,1.6,2.1,white,0,0,0,40),cy(1.85,1.85,.15,M(0xc9758a),0,2.1,0,40),win(st,.7,.9,0,.6,1.61));mat.position.set(-2.8,0,2.5);
  const lab=G(bx(3.4,2.3,2.6,M(0xdfe9ea),0,0,0),bx(3.6,.14,2.8,teal,0,2.3,0),cy(.22,.22,.9,M(0x8a9296),-1,2.44,-.5,12),cy(.22,.22,.9,M(0x8a9296),0,2.44,-.5,12),cy(.22,.22,.9,M(0x8a9296),1,2.44,-.5,12),
    bx(3,.9,.05,M(0x7fb6c4,{roughness:.15,metalness:.3}),0,.7,1.31));lab.position.set(2.9,0,2.5);
  S.add(main,ped,mat,lab,bx(11.5,.04,1.3,M(0xd8cfbd),0,0,0),bx(1.3,.04,9.8,M(0xd8cfbd),0,0,0),tree(0,-4.6,1),tree(0,4.8,1),tree(-5.4,0,.9));
  st.pick([main,ped,mat,lab],function(i){emit(i)},null);
  st.orbitCfg={r:19,h:9,ty:1};
};

/* ---- 3 école : trois ailes, drapeau au centre ---- */
B.ecole=function(st){
  const S=st.scene,roof=M(0xb4552f);
  const mat=G(bx(5,1.8,2,M(0xf1c36a),0,0,0),bx(5.4,.16,2.6,roof,0,1.8,0),cy(.09,.09,1.8,M(0xf6ecd6),-1.7,0,1.15,10),cy(.09,.09,1.8,M(0xf6ecd6),-.6,0,1.15,10),cy(.09,.09,1.8,M(0xf6ecd6),.6,0,1.15,10),cy(.09,.09,1.8,M(0xf6ecd6),1.7,0,1.15,10),bx(.8,1.2,.05,M(0x1d2a5b),0,0,1.02));mat.position.set(-3.6,0,1.6);
  const prim=G(bx(3.2,2.6,2.6,M(0xe8d9b8),0,0,0),bx(3.6,.16,3,roof,0,2.6,0),win(st,.7,.9,-.9,1.1,1.31),win(st,.7,.9,.9,1.1,1.31),bx(.8,1.2,.05,M(0x1d2a5b),0,0,1.32));prim.position.set(3.5,0,1.6);
  const col=G(bx(3.6,4.2,2.8,M(0xe0c9a1),0,0,0),bx(4,.16,3.2,roof,0,4.2,0),win(st,.7,.9,-1,.7,1.41),win(st,.7,.9,0,.7,1.41),win(st,.7,.9,1,.7,1.41),win(st,.7,.9,-1,2.4,1.41),win(st,.7,.9,0,2.4,1.41),win(st,.7,.9,1,2.4,1.41));col.position.set(0,0,-3.3);
  const fl=G(cy(.04,.04,4.4,M(0xcfcfcf),0,0,0,8),bx(.34,.2,.03,M(0x14b53a),.2,3.9,0),bx(.34,.2,.03,M(0xfcd116),.2,4.1,0),bx(.34,.2,.03,M(0xce1126),.2,4.3,0));fl.position.set(0,0,3.4);
  S.add(mat,prim,col,fl,bx(12,.04,1.2,M(0xd8c9a4),0,0,3.1),tree(-6.2,-1,1.1),tree(6.1,-1.4,1),tree(-1.9,4.8,.8));
  st.frames.push(function(dt,t){fl.children[1].rotation.y=Math.sin(t*2)*.2;fl.children[2].rotation.y=Math.sin(t*2+.3)*.2;fl.children[3].rotation.y=Math.sin(t*2+.6)*.2});
  st.pick([mat,prim,col],function(i){emit(i)},null);
  st.orbitCfg={r:18,h:8,ty:1.6};
};

/* ---- 4 lycée : façade à colonnes, trois pavillons de séries ---- */
B.lycee=function(st){
  const S=st.scene,stone=M(0xe9dfca),warm=M(0xd9c08a);
  const cen=new T.Group();cen.add(bx(6.4,3.2,3.2,stone,0,0,0),bx(6.8,.35,.6,warm,0,3.2,1.9),prism(6.8,1.3,.6,stone,0,3.55,1.9),bx(7.2,.2,1.5,warm,0,0,2.4));
  for(let i=0;i<6;i++)cen.add(cy(.17,.19,3.2,M(0xfaf3e3),-2.5+i,0.2,2.3,16));
  cen.add(bx(1.2,2,.06,M(0x182649),0,.2,1.62));cen.position.set(0,0,-1.2);
  const ex=G(bx(3.2,2.4,2.8,warm,0,0,0),cy(.9,.9,.5,stone,0,2.4,0,24),pos(sh(new T.Mesh(new T.SphereGeometry(.9,24,12,0,PI*2,0,PI/2),M(0xc9a84a,{metalness:.5,roughness:.4}))),0,2.9,0),win(st,.6,.9,-.8,.8,1.41),win(st,.6,.9,.8,.8,1.41));ex.position.set(-5.4,0,0);
  const exp=G(bx(3.2,2.2,2.8,M(0x9fc9b8,{transparent:true,opacity:.55,roughness:.15,metalness:.2}),0,0,0),bx(3.4,.12,3,M(0x2f6b5a),0,2.2,0),bx(.08,2.2,.08,M(0x2f6b5a),-1.6,0,1.4),bx(.08,2.2,.08,M(0x2f6b5a),1.6,0,1.4),bx(.08,2.2,.08,M(0x2f6b5a),0,0,1.4));exp.position.set(5.4,0,0);
  S.add(cen,ex,exp,tree(-3,4,.9),tree(3,4.2,.9),bx(14,.04,2,M(0xd8cfbd),0,0,4.1));
  st.pick([ex,exp,cen],function(i){emit(i)},null);
  st.orbitCfg={r:19,h:7.6,ty:1.6};
};

/* ---- 5 services : pièce en coupe, trois métiers ---- */
B.services=function(st){
  const S=st.scene,wall=M(0xefe2cf),wood=M(0x6b4327);
  S.add(bx(7.4,.25,6,M(0xcdb89a),0,-.25,0),bx(7.4,3.4,.2,wall,0,0,-3),bx(.2,3.4,6,wall,-3.6,0,0));
  const net=G(bx(3,.04,2,M(0x1f3b73),0,0,1),bx(2.8,.6,1,wood,0,0,-1.6),bx(2.8,.7,.25,wood,0,.6,-2.05),cy(.3,.24,.5,M(0xe0621a),2.4,0,2,20),cy(.025,.025,1.5,wood,2.55,.3,1.85,8));net.children[4].rotation.z=.25;
  const clim=G(bx(2.2,.65,.38,M(0xf4f4f4),1.6,2.35,-2.78),bx(1.9,.06,.02,new T.MeshStandardMaterial({color:0x59b4e6,emissive:0x59b4e6,emissiveIntensity:.8}),1.6,2.45,-2.57),bx(1.9,.05,.04,M(0xcfd6da),1.6,2.4,-2.57));
  const sw=new T.MeshStandardMaterial({color:0xffe08a,emissive:0xffd88a,emissiveIntensity:.8});
  const elec=G(cy(.01,.01,1.1,M(0x222222),-1.2,2.3,0,6),cy(.12,.42,.4,M(0xe3a01b),-1.2,1.9,0,24),pos(new T.Mesh(new T.SphereGeometry(.12,14,10),sw),-1.2,1.85,0),
    bx(.8,1,.06,M(0x4b4f55),-2.3,1.2,-2.88),bx(.1,.2,.04,M(0xdddddd),-2.55,1.7,-2.83),bx(.1,.2,.04,M(0xdddddd),-2.3,1.7,-2.83),bx(.1,.2,.04,M(0xdddddd),-2.05,1.7,-2.83));
  S.add(net,clim,elec);
  st.frames.push(function(dt,t){elec.children[1].rotation.z=Math.sin(t*1.3)*.03});
  st.pick([net,clim,elec],function(i){emit(i)},null);
  st.orbitCfg={r:15,h:7,ty:1.4,yaw0:.35};
};

/* ---- 6 mines : fosse en gradins, forêt, village ---- */
B.mines=function(st){
  const S=st.scene,col=[0x6a4b2c,0x7a5733,0x8a6a3a,0x9a7a46,0xa88a54];
  const pit=new T.Group();pit.add(cy(6.4,6.6,1,M(0x5a4224),0,0,0,48));
  for(let j=0;j<5;j++){const s=new T.Shape();s.absarc(0,0,6,0,PI*2,false);const h=new T.Path();h.absarc(0,0,1.4+j*.85,0,PI*2,true);s.holes.push(h);
    const m=sh(new T.Mesh(new T.ExtrudeGeometry(s,{depth:.45,bevelEnabled:false,curveSegments:40}),M(col[j])));m.rotation.x=-PI/2;m.position.y=1+j*.45;pit.add(m)}
  const trucks=[1,3].map(function(j,n){const r=1.4+j*.85+.42,y=1+(j+1)*.45;
    const g=G(bx(.9,.35,.5,M(0xe3a01b),0,.15,0),bx(.35,.4,.46,M(0xc98a0b),.45,.3,0),cy(.14,.14,.05,M(0x222222),-.25,0,.27,12),cy(.14,.14,.05,M(0x222222),.28,0,.27,12));
    g.children[2].rotation.x=g.children[3].rotation.x=PI/2;g.userData={r:r,y:y,a:n*PI,v:n?.35:-.28};pit.add(g);return g});
  const head=G(bx(.2,3.2,.2,M(0x2b2b2b),-.5,0,-.5),bx(.2,3.2,.2,M(0x2b2b2b),.5,0,-.5),bx(.2,3.2,.2,M(0x2b2b2b),-.5,0,.5),bx(.2,3.2,.2,M(0x2b2b2b),.5,0,.5),bx(1.3,.14,1.3,M(0x2b2b2b),0,3.2,0));
  const wheel=new T.Mesh(new T.TorusGeometry(.5,.07,8,24),M(0xe3a01b));wheel.position.y=3.75;head.add(wheel);head.position.set(-4.6,3.25,0);pit.add(head);
  [[.8,.8],[1.6,-.5]].forEach(p=>{const c=sh(new T.Mesh(new T.ConeGeometry(.6,.7,16),M(0x7a5733)));c.position.set(p[0]+4.2,3.6,p[1]);pit.add(c)});
  const forest=new T.Group();for(let i=0;i<6;i++){const a=-.4+i*.3;forest.add(tree(Math.sin(a)*7.6+0,Math.cos(a)*7.6,1.1+(i%2)*.2))}
  const vill=new T.Group();for(let i=0;i<4;i++){const a=PI+(-.5+i*.34),x=Math.sin(a)*7.5,z=Math.cos(a)*7.5;
    const h=G(cy(.5,.5,.8,M(0xcfa974),0,0,0,10),pos(sh(new T.Mesh(new T.ConeGeometry(.7,.6,10),M(0x8a6a3a))),0,1.1,0));h.position.set(x,0,z);vill.add(h)}
  S.add(pit,forest,vill);
  st.frames.push(function(dt,t){trucks.forEach(function(g){const u=g.userData;u.a+=dt*u.v;g.position.set(Math.cos(u.a)*u.r,u.y,Math.sin(u.a)*u.r);g.rotation.y=-u.a-PI/2*Math.sign(u.v)});wheel.rotation.z=t*1.2});
  st.pick([pit,forest,vill],function(i){emit(i)},null);
  st.orbitCfg={r:19,h:9.5,ty:1.4};
};

A.maquette=function(canvas,name){
  const st=A.stage(canvas,{fov:34});st.canvas=canvas;st.windows=[];
  const S=st.scene;
  const sun=new T.DirectionalLight(0xffe0b8,2.4);sun.position.set(9,13,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  const sc=sun.shadow.camera;sc.left=-12;sc.right=12;sc.top=12;sc.bottom=-12;sc.near=1;sc.far=45;sun.shadow.bias=-.0006;
  const hemi=new T.HemisphereLight(0xcdd9ff,0x3a2a1a,.7),rim=new T.DirectionalLight(0x8fb4ff,.7);rim.position.set(-8,6,-9);
  S.add(sun,hemi,rim);st.sun=sun;st.hemi=hemi;
  const plinth=cy(10,10.1,.35,M(0x2b221b,{roughness:.95}),0,-.35,0,72);S.add(plinth);
  const gnd=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.42}));gnd.rotation.x=-PI/2;gnd.position.y=-.352;gnd.receiveShadow=true;S.add(gnd);
  B[name](st);
  const c=st.orbitCfg;c.yaw0=c.yaw0||0;st.orbit(c);
  st.onResize=function(){st.camera.fov=st.aspect<.9?46:34;st.camera.updateProjectionMatrix()};st.onResize();
  return st};
})();
