/* Accueil : façade en banco, porte à deux vantaux, cour intérieure avec sept portes. */
(function(){
const T=window.THREE,A=window.A3D;
if(!T||!A||!A.stage)return;
const PI=Math.PI,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

function wallShape(hw,H,ah,ar){const s=new T.Shape();s.moveTo(-hw,0);s.lineTo(-ar,0);s.lineTo(-ar,ah);s.absarc(0,ah,ar,PI,0,true);s.lineTo(ar,0);s.lineTo(hw,0);s.lineTo(hw,H);s.lineTo(-hw,H);s.lineTo(-hw,0);return s}
function archBand(ho,hi,h){const s=new T.Shape();s.moveTo(-ho,0);s.lineTo(-hi,0);s.lineTo(-hi,h);s.absarc(0,h,hi,PI,0,true);s.lineTo(hi,0);s.lineTo(ho,0);s.lineTo(ho,h);s.absarc(0,h,ho,0,PI,false);s.lineTo(-ho,0);return s}
function archShape(hw,h){const s=new T.Shape();s.moveTo(-hw,0);s.lineTo(hw,0);s.lineTo(hw,h);s.absarc(0,h,hw,0,PI,false);s.lineTo(-hw,0);return s}
function spaced(g,txt,cx,y,sp){const ch=Array.from(txt),ws=ch.map(c=>g.measureText(c).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(ch.length-1);let x=cx-tot/2;ch.forEach((c,i)=>{g.fillText(c,x,y);x+=ws[i]+sp})}

A.home=function(canvas,cfg){
  const st=A.stage(canvas,{alpha:false,fov:52,exposure:.95});
  const S=st.scene,cam=st.camera,items=cfg.items,N=items.length,ui=cfg.ui;
  const small=Math.min(innerWidth,innerHeight)<700;
  const CZ=-13,CR=9.2,STEP=.611;
  const thOf=i=>(i-(N-1)/2)*STEP;
  S.fog=new T.FogExp2(0x7a4e5a,.010);

  /* ciel de crépuscule + étoiles */
  const sk=A.canvas(8,512),sg=sk.getContext('2d'),gr=sg.createLinearGradient(0,0,0,512);
  [[0,'#070b24'],[.2,'#161c4a'],[.36,'#3f3068'],[.45,'#b4564a'],[.5,'#f39a4a'],[.53,'#d9783c'],[.56,'#2a1a28'],[1,'#120c18']].forEach(s=>gr.addColorStop(s[0],s[1]));
  sg.fillStyle=gr;sg.fillRect(0,0,8,512);
  const sky=new T.Mesh(new T.SphereGeometry(300,24,16),new T.MeshBasicMaterial({map:A.tex(sk,{repeat:[1,1]}),side:T.BackSide,fog:false,depthWrite:false}));
  sky.material.map.wrapS=sky.material.map.wrapT=T.ClampToEdgeWrapping;S.add(sky);
  const sp=new Float32Array(420*3),rr=A.rnd(5);for(let i=0;i<420;i++){const a=rr()*PI*2,e=.12+rr()*1.2,R=280;sp[i*3]=Math.cos(a)*Math.cos(e)*R;sp[i*3+1]=Math.sin(e)*R;sp[i*3+2]=Math.sin(a)*Math.cos(e)*R}
  const sgeo=new T.BufferGeometry();sgeo.setAttribute('position',new T.BufferAttribute(sp,3));
  S.add(new T.Points(sgeo,new T.PointsMaterial({color:0xffffff,size:1.7,sizeAttenuation:false,transparent:true,opacity:.75,fog:false,depthWrite:false})));

  /* lumières */
  const hemi=new T.HemisphereLight(0x6a78c8,0x6b4a2a,.6);S.add(hemi);
  const sun=new T.DirectionalLight(0xffb070,2.6);sun.position.set(-18,9,22);sun.castShadow=true;
  sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);const sc=sun.shadow.camera;sc.left=-16;sc.right=16;sc.top=15;sc.bottom=-4;sc.near=1;sc.far=70;sun.shadow.bias=-.0005;S.add(sun);
  const fill=new T.DirectionalLight(0x5a6cc8,.5);fill.position.set(20,10,10);S.add(fill);
  const doorLight=new T.PointLight(0xffa24a,0,45,2);doorLight.position.set(0,3.2,-3.5);S.add(doorLight);
  const court=new T.PointLight(0xffc27a,1.4,28,2);court.position.set(0,5,CZ);S.add(court);
  const nLight=new T.PointLight(0xffb066,0,14,2);S.add(nLight);

  /* matières */
  const mudBase=A.tex(A.mudCanvas(11,[190,140,95]));
  function mudMat(rx,ry,col){const t=mudBase.clone();t.needsUpdate=true;t.repeat.set(rx,ry);return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:2.2,roughness:1,metalness:0,color:col===undefined?0xffffff:col})}
  const sh=o=>{o.castShadow=true;o.receiveShadow=true;return o};
  const box=(w,h,d,m,x,y,z)=>{const o=sh(new T.Mesh(new T.BoxGeometry(w,h,d),m));o.position.set(x,y+h/2,z);return o};

  /* sol */
  const sandT=A.tex(A.mudCanvas(21,[208,172,122],false),{repeat:[60,60]});
  const ground=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshStandardMaterial({map:sandT,roughness:1,color:0xd8b88c}));ground.rotation.x=-PI/2;ground.receiveShadow=true;S.add(ground);
  const paveT=A.tex(A.paveCanvas(4),{repeat:[1,1]});
  const road=new T.Mesh(new T.PlaneGeometry(7,40),new T.MeshStandardMaterial({map:(function(){const t=paveT.clone();t.needsUpdate=true;t.repeat.set(1,6);return t})(),roughness:.95}));road.rotation.x=-PI/2;road.position.set(0,.02,22);road.receiveShadow=true;S.add(road);
  const cp=paveT.clone();cp.needsUpdate=true;cp.repeat.set(5,5);
  const floor=new T.Mesh(new T.CircleGeometry(11.5,64),new T.MeshStandardMaterial({map:cp,roughness:.95}));floor.rotation.x=-PI/2;floor.position.set(0,.025,CZ);floor.receiveShadow=true;S.add(floor);
  const vest=new T.Mesh(new T.PlaneGeometry(3.6,CZ*-1-2),new T.MeshStandardMaterial({map:cp,roughness:.95}));vest.rotation.x=-PI/2;vest.position.set(0,.026,-(-CZ-2)/2-.2);vest.receiveShadow=true;S.add(vest);

  /* façade */
  const F=new T.Group();S.add(F);
  const D=1.6;
  const wall=sh(new T.Mesh(new T.ExtrudeGeometry(wallShape(5,9,3.6,1.8),{depth:D,bevelEnabled:false}),mudMat(.2,.2)));wall.position.z=-D;F.add(wall);
  const frame=sh(new T.Mesh(new T.ExtrudeGeometry(archBand(2.35,1.8,3.6),{depth:.5,bevelEnabled:false}),mudMat(.3,.3,0xf3dcc0)));F.add(frame);
  const towerMat=mudMat(.8,2.6);
  [-1,1].forEach(function(s){
    F.add(box(3.2,11,2.4,towerMat,s*6.6,0,-.8));
    const pin=sh(new T.Mesh(new T.CylinderGeometry(.5,1.9,2.8,4,1),mudMat(.5,.5)));pin.rotation.y=PI/4;pin.scale.set(1.15,1,.9);pin.position.set(s*6.6,12.4,-.8);F.add(pin);
    const ball=sh(new T.Mesh(new T.SphereGeometry(.38,16,12),new T.MeshStandardMaterial({color:0xf3e6cc,roughness:.6})));ball.position.set(s*6.6,14.0,-.8);F.add(ball);
    F.add(box(5.6,6.2,1.6,mudMat(1.4,1.6),s*10.8,0,-.8));
    [-1,1].forEach(function(e){const p=sh(new T.Mesh(new T.CylinderGeometry(.22,.55,1,4,1),mudMat(.3,.3)));p.rotation.y=PI/4;p.scale.y=1;p.position.set(s*10.8+e*2.3,6.7,-.8);F.add(p)});
    F.add(box(.9,9.4,.5,mudMat(.3,2.3),s*2.95,0,.25));
    const pc=sh(new T.Mesh(new T.CylinderGeometry(.18,.6,.9,4,1),mudMat(.3,.3)));pc.rotation.y=PI/4;pc.position.set(s*2.95,9.85,.25);F.add(pc)});
  /* toron : poutres de bois qui dépassent des murs */
  const tg=new T.CylinderGeometry(.055,.07,1,6,1);tg.rotateX(PI/2);
  const tpos=[];[-1,1].forEach(function(s){[-.95,.95].forEach(function(c){for(let k=0;k<11;k++)tpos.push([s*6.6+c,1.6+k*.86,.7])});for(let k=0;k<9;k++)tpos.push([s*2.95,1.2+k*.9,.85])});
  const tor=new T.InstancedMesh(tg,new T.MeshStandardMaterial({color:0x3a2416,roughness:.9}),tpos.length),m4=new T.Matrix4();
  tpos.forEach((p,i)=>{m4.makeTranslation(p[0],p[1],p[2]);tor.setMatrixAt(i,m4)});tor.instanceMatrix.needsUpdate=true;tor.castShadow=true;F.add(tor);

  /* plaque au-dessus de la porte */
  const pc=A.canvas(1024,256),pg=pc.getContext('2d'),plaqueTex=new T.CanvasTexture(pc);plaqueTex.encoding=T.sRGBEncoding;
  function drawPlaque(){pg.fillStyle='#1b2a5e';pg.fillRect(0,0,1024,256);pg.strokeStyle='#e3a01b';pg.lineWidth=6;pg.strokeRect(14,14,996,228);pg.lineWidth=2;pg.strokeRect(28,28,968,200);
    pg.fillStyle='#e3a01b';pg.textBaseline='alphabetic';pg.font='800 128px "Bricolage Grotesque",Georgia,serif';spaced(pg,'A YI RA',512,150,34);
    pg.fillStyle='#f6ecd6';pg.font='italic 34px Georgia,serif';spaced(pg,'Penser loin, bâtir grand.',512,206,3);plaqueTex.needsUpdate=true}
  drawPlaque();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(drawPlaque);
  const plaque=new T.Mesh(new T.PlaneGeometry(4.6,1.15),new T.MeshStandardMaterial({map:plaqueTex,emissiveMap:plaqueTex,emissive:0xffffff,emissiveIntensity:.35,roughness:.6}));plaque.position.set(0,7.1,.03);F.add(plaque);

  /* vantaux de la porte */
  const dc=A.woodCanvas(512,1024,4,[78,48,28],9),dg=dc.getContext('2d');
  dg.fillStyle='#1b2a5e';dg.fillRect(0,540,512,96);dg.strokeStyle='#e3a01b';dg.lineWidth=4;dg.strokeRect(6,546,500,84);
  for(let i=0;i<7;i++){const x=40+i*72;dg.fillStyle='#e3a01b';dg.beginPath();dg.moveTo(x,588);dg.lineTo(x+22,562);dg.lineTo(x+44,588);dg.lineTo(x+22,614);dg.fill();dg.fillStyle='#f6ecd6';dg.beginPath();dg.arc(x+22,588,5,0,6.3);dg.fill()}
  dg.fillStyle='#2a2a2a';[240,330,700,800,900].forEach(function(y){dg.fillRect(0,y-10,512,16)});
  for(let y=0;y<5;y++)for(let x=0;x<8;x++){dg.fillStyle='#8a8a8a';dg.beginPath();dg.arc(32+x*64,[240,330,700,800,900][y],7,0,6.3);dg.fill()}
  const dt=A.tex(dc);dt.repeat.set(1/1.8,1/5.4);
  const doorMat=new T.MeshStandardMaterial({map:dt,roughness:.75});
  const lsh=new T.Shape();lsh.moveTo(0,0);lsh.lineTo(1.8,0);lsh.lineTo(1.8,5.4);lsh.absarc(1.8,3.6,1.8,PI/2,PI,false);lsh.lineTo(0,0);
  const rsh=new T.Shape();rsh.moveTo(0,0);rsh.lineTo(-1.8,0);rsh.lineTo(-1.8,5.4);rsh.absarc(-1.8,3.6,1.8,PI/2,0,true);rsh.lineTo(0,0);
  function leaf(shape,side){const g=new T.Group();const m=sh(new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.14,bevelEnabled:false}),doorMat));m.position.z=-.07;g.add(m);
    const ring=sh(new T.Mesh(new T.TorusGeometry(.17,.035,10,24),new T.MeshStandardMaterial({color:0xb8892e,metalness:.8,roughness:.35})));ring.position.set(-side*1.55,2.2,.12);g.add(ring);
    g.position.set(side*1.78,0,-.5);return g}
  const L=leaf(lsh,-1),R=leaf(rsh,1);F.add(L,R);

  /* lueur au sol quand la porte s'ouvre */
  const glowT=A.tex(A.glowCanvas(),{repeat:[1,1]});glowT.wrapS=glowT.wrapT=T.ClampToEdgeWrapping;
  const spill=new T.Mesh(new T.PlaneGeometry(9,15),new T.MeshBasicMaterial({map:glowT,color:0xffb35c,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
  spill.rotation.x=-PI/2;spill.position.set(0,.05,7);S.add(spill);
  /* jarres */
  const lp=[[0,0],[.35,0],[.5,.4],[.55,.8],[.42,1.2],[.3,1.35],[.38,1.45]].map(p=>new T.Vector2(p[0],p[1]));
  [-3.5,3.4].forEach(function(x,i){const j=sh(new T.Mesh(new T.LatheGeometry(lp,20),new T.MeshStandardMaterial({color:0x8a4a2a,roughness:.7})));j.position.set(x,0,2.4);j.scale.setScalar(i?.9:1.1);S.add(j)});

  /* cour intérieure : mur circulaire + murs latéraux */
  const ringM=mudMat(7,1.4,0xf0dcc0);
  const ring=new T.Mesh(new T.CylinderGeometry(CR+.2,CR+.2,7.5,64,1,true,PI-2.1,4.2),ringM);ring.material.side=T.BackSide;ring.position.set(0,3.75,CZ);ring.receiveShadow=true;S.add(ring);
  [-1,1].forEach(function(s){const x0=s*9.2,z0=-.8,x1=s*7.9,z1=CZ+4.6,dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);
    const w=box(1.2,7.5,len,mudMat(2,1.4),(x0+x1)/2,0,(z0+z1)/2);w.rotation.y=Math.atan2(dx,dz);S.add(w)});
  const coping=new T.Mesh(new T.TorusGeometry(CR+.2,.12,6,64,4.2),new T.MeshStandardMaterial({color:0x6b4a2a,roughness:1}));coping.rotation.x=PI/2;coping.rotation.z=-PI/2-2.1;coping.position.set(0,7.5,CZ);S.add(coping);

  /* les sept portes */
  const niches=items.map(function(it,i){
    const th=thOf(i),g=new T.Group();
    g.position.set(Math.sin(th)*CR,0,CZ-Math.cos(th)*CR);g.rotation.y=-th;
    const fr=sh(new T.Mesh(new T.ExtrudeGeometry(archBand(1.62,1.17,2.6),{depth:.4,bevelEnabled:false}),mudMat(.3,.3,0xf3dcc0)));g.add(fr);
    const pc2=A.canvas(256,512),g2=pc2.getContext('2d');
    g2.fillStyle=it.color;g2.fillRect(0,0,256,512);
    for(let k=0;k<40;k++){g2.strokeStyle='rgba(0,0,0,'+(.04+Math.random()*.1)+')';g2.lineWidth=1+Math.random()*2;g2.beginPath();g2.moveTo(Math.random()*256,0);g2.lineTo(Math.random()*256,512);g2.stroke()}
    g2.fillStyle='rgba(0,0,0,.45)';g2.fillRect(126,0,4,512);
    g2.fillStyle='#e3a01b';g2.beginPath();g2.moveTo(128,230);g2.lineTo(168,276);g2.lineTo(128,322);g2.lineTo(88,276);g2.fill();g2.fillStyle=it.color;g2.beginPath();g2.moveTo(128,246);g2.lineTo(152,276);g2.lineTo(128,306);g2.lineTo(104,276);g2.fill();
    g2.fillStyle='#d9b45a';for(let y=0;y<5;y++)for(let x=0;x<4;x++){g2.beginPath();g2.arc(30+x*65,60+y*38+(y>2?150:0),5,0,6.3);g2.fill()}
    const pt=new T.CanvasTexture(pc2);pt.encoding=T.sRGBEncoding;pt.wrapS=T.ClampToEdgeWrapping;pt.offset.set(.5,0);pt.repeat.set(1/2.34,1/3.77);
    const pm=new T.MeshStandardMaterial({map:pt,emissiveMap:pt,emissive:0xffffff,emissiveIntensity:.08,roughness:.7});
    const panel=new T.Mesh(new T.ShapeGeometry(archShape(1.17,2.6)),pm);panel.position.z=.03;g.add(panel);
    const sc2=A.canvas(512,128),sg2=sc2.getContext('2d'),stx=new T.CanvasTexture(sc2);stx.encoding=T.sRGBEncoding;
    const drawSign=function(){sg2.fillStyle='#2a1a10';sg2.fillRect(0,0,512,128);sg2.strokeStyle='#e3a01b';sg2.lineWidth=5;sg2.strokeRect(8,8,496,112);
      sg2.fillStyle='#f0c25a';sg2.font='800 62px "Bricolage Grotesque",Georgia,serif';sg2.textBaseline='alphabetic';spaced(sg2,it.nom.toUpperCase(),256,86,5);stx.needsUpdate=true};
    drawSign();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(drawSign);
    const sm=new T.MeshStandardMaterial({map:stx,emissiveMap:stx,emissive:0xffffff,emissiveIntensity:.25,roughness:.7});
    const sign=new T.Mesh(new T.PlaneGeometry(3.2,.8),sm);sign.position.set(0,4.85,.05);g.add(sign);
    g.add(box(3.4,.22,.9,new T.MeshStandardMaterial({color:0xb7a48a,roughness:1}),0,0,.45));
    const lm=new T.MeshStandardMaterial({color:0x332211,emissive:0xffc46b,emissiveIntensity:1.2});
    [-1,1].forEach(function(s){const l=new T.Mesh(new T.SphereGeometry(.13,12,8),lm);l.position.set(s*1.95,3.1,.2);g.add(l)});
    g.userData={panel:pm,sign:sm,lant:lm,f:0};
    S.add(g);return g});

  /* poussière en suspension */
  const DN=small?160:320,dp=new Float32Array(DN*3),dr=A.rnd(8);
  for(let i=0;i<DN;i++){dp[i*3]=(dr()-.5)*18;dp[i*3+1]=dr()*7;dp[i*3+2]=CZ+(dr()-.5)*18}
  const dgeo=new T.BufferGeometry();dgeo.setAttribute('position',new T.BufferAttribute(dp,3));
  S.add(new T.Points(dgeo,new T.PointsMaterial({map:glowT,color:0xffd9a0,size:.16,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false})));

  /* état et caméra */
  let state=cfg.start?'hub':'intro',tt=0,t0=0,open=cfg.start?1:0,fly=cfg.start?1:0,cur=cfg.index==null?Math.floor(N/2):cfg.index,th=thOf(cur),thT=th,hover=-1,leave=0,drag=false,dx0=0,moved=0;
  const reduced=A.reduced;
  function pose(){const a=st.aspect,fov=a<.8?60:50,half=a<.8?5.4:9.5,d=Math.max(17,half/(a*Math.tan(fov*PI/360)));return{fov:fov,d:d}}
  st.onResize=function(){const p=pose();if(state!=='flying'&&state!=='hub'&&state!=='leaving'){cam.fov=p.fov;cam.updateProjectionMatrix()}};st.onResize();
  const hubY=1.75,hubZ=CZ+1.2;

  function setUI(){const it=items[cur];ui.num.textContent=(cur+1)+' / '+N;ui.nom.textContent=it.nom;ui.desc.textContent=it.desc;ui.entrer.href=it.href;
    ui.pts.querySelectorAll('i').forEach(function(p,i){p.className=i===cur?'on':''});ui.prec.disabled=cur===0;ui.suiv.disabled=cur===N-1}
  ui.pts.innerHTML=items.map(function(_,i){return '<i data-i="'+i+'"></i>'}).join('');
  ui.pts.addEventListener('click',function(e){if(e.target.dataset.i!=null)goTo(+e.target.dataset.i)});
  function goTo(i){cur=cl(i,0,N-1);thT=thOf(cur);setUI()}
  function showHub(){ui.intro.hidden=true;ui.hub.hidden=false;document.body.style.overflow='';try{sessionStorage.setItem('ayira-in','1')}catch(e){}setUI()}
  function showIntro(){ui.intro.hidden=false;ui.hub.hidden=true;document.body.style.overflow='hidden';scrollTo(0,0)}
  function begin(){if(state!=='intro')return;state='opening';t0=tt;ui.intro.classList.add('go-out')}
  function skip(){open=1;fly=1;state='hub';cam.fov=60;cam.updateProjectionMatrix();showHub()}
  function replay(){state='intro';open=0;fly=0;leave=0;ui.fade.style.opacity=0;ui.intro.classList.remove('go-out');const p=pose();cam.fov=p.fov;cam.updateProjectionMatrix();showIntro()}
  function enter(){if(state!=='hub')return;state='leaving';t0=tt;try{sessionStorage.setItem('ayira-porte',String(cur))}catch(e){}ui.fade.style.background=items[cur].color;requestAnimationFrame(function(){ui.fade.style.opacity=1})}
  ui.go.addEventListener('click',begin);ui.skip.addEventListener('click',skip);ui.revoir.addEventListener('click',function(e){e.preventDefault();replay()});
  ui.prec.addEventListener('click',function(){goTo(cur-1)});ui.suiv.addEventListener('click',function(){goTo(cur+1)});
  ui.entrer.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();enter()});
  addEventListener('keydown',function(e){if(state!=='hub'||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||''))return;
    if(e.key==='ArrowRight')goTo(cur+1);else if(e.key==='ArrowLeft')goTo(cur-1);else if(e.key==='Enter'&&e.target===document.body)enter()});
  addEventListener('pageshow',function(e){if(e.persisted&&state==='leaving'){state='hub';ui.fade.style.opacity=0}});

  /* glisser pour tourner la cour */
  canvas.addEventListener('pointerdown',function(e){if(state!=='hub')return;drag=true;dx0=e.clientX;moved=0;try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
  canvas.addEventListener('pointermove',function(e){if(!drag)return;const dx=e.clientX-dx0;dx0=e.clientX;moved+=Math.abs(dx);thT=cl(thT-dx*.0045,thOf(0)-.25,thOf(N-1)+.25)});
  function release(){if(!drag)return;drag=false;if(moved>8){let b=0,bd=9;for(let i=0;i<N;i++){const d=Math.abs(thOf(i)-thT);if(d<bd){bd=d;b=i}}goTo(b)}}
  canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
  st.pickEnabled=function(){return state==='hub'};st.noGlow=true;
  st.pick(niches,function(i){if(moved>8)return;if(i===cur)enter();else goTo(i)},function(i){hover=i});

  const tmp=new T.Vector3();
  st.frames.push(function(dt,t){
    tt=t;
    const ang=ease(open)*1.72;L.rotation.y=ang;R.rotation.y=-ang;
    doorLight.intensity=open*2.4;spill.material.opacity=open*.55*(1-fly);
    const p=pose(),px=st.ptr.x*(reduced?0:1.6),py=st.ptr.y*(reduced?0:.5);
    if(state==='intro'||state==='opening'){
      if(state==='opening'){const k=cl((t-t0)/(reduced?.5:2.4),0,1);open=k;if(k>=1){state='flying';t0=t}}
      const push=ease(open)*3,br=reduced?0:Math.sin(t*.5)*.12;
      cam.position.set(px+br,2+py,p.d-push);cam.lookAt(0,4.6,0)}
    else if(state==='flying'){
      const k=cl((t-t0)/(reduced?1:4.6),0,1),e=ease(k);fly=k;
      cam.fov=lerp(p.fov,60,e);cam.updateProjectionMatrix();
      cam.position.set(px*(1-e),lerp(2,hubY,e),lerp(p.d-3,hubZ,e));cam.lookAt(0,lerp(4.4,2.3,e),lerp(0,CZ-25,e));
      if(k>=1){state='hub';th=0;showHub()}}
    else{
      const inwards=state==='leaving'?cl((t-t0)/1.0,0,1):0;
      th+=(thT-th)*Math.min(1,dt*5);
      const yaw=th+st.ptr.x*.04,bob=reduced?0:Math.sin(t*.7)*.025;
      const it=niches[cur],tx=it.position.x,tz=it.position.z;
      cam.position.set(lerp(st.ptr.x*.15,tx*.82,ease(inwards)),lerp(hubY+bob+st.ptr.y*.08,2.2,ease(inwards)),lerp(hubZ,CZ+(tz-CZ)*.82,ease(inwards)));
      tmp.set(cam.position.x+Math.sin(yaw)*10,2.3+st.ptr.y*.5,cam.position.z-Math.cos(yaw)*10);
      if(inwards>0){tmp.set(tx,2.2,tz)}
      cam.lookAt(tmp);
      if(state==='leaving'&&t-t0>1.05){state='gone';location.href=items[cur].href}}
    /* lumière et halos des portes */
    for(let i=0;i<N;i++){const n=niches[i],u=n.userData,target=state==='hub'||state==='leaving'?(i===cur?1:(i===hover?.55:.08)):.08;
      u.f+=(target-u.f)*Math.min(1,dt*6);u.panel.emissiveIntensity=.08+u.f*.5;u.sign.emissiveIntensity=.22+u.f*.7;u.lant.emissiveIntensity=1+u.f*1.4+(reduced?0:Math.sin(t*3+i)*.15)}
    const fn=niches[cur];nLight.position.x+=(fn.position.x*.8-nLight.position.x)*Math.min(1,dt*4);nLight.position.z+=((CZ+(fn.position.z-CZ)*.8)-nLight.position.z)*Math.min(1,dt*4);nLight.position.y=3;
    nLight.intensity=(state==='hub'||state==='leaving')?2.6:0;
    /* poussière */
    if(!reduced){const a=dgeo.attributes.position.array;for(let i=0;i<DN;i++){a[i*3+1]+=dt*.12;a[i*3]+=Math.sin(t*.3+i)*dt*.04;if(a[i*3+1]>7)a[i*3+1]=0}dgeo.attributes.position.needsUpdate=true}
  });
  if(cfg.start){skip()}else showIntro();
  st.api={begin:begin,skip:skip,replay:replay,enter:enter,goTo:goTo,state:function(){return state}};
  return st};
})();
