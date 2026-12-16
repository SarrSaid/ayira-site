/* A YI RA : moteur 3D partagé (Three.js r128). Toute erreur bascule vers la version sans 3D. */
(function(){
const T=window.THREE;
if(!T){window.A3D={ok:function(){return false}};return}
const A={};window.A3D=A;
let _ok;
A.ok=function(){if(_ok!==undefined)return _ok;try{const c=document.createElement('canvas');_ok=!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){_ok=false}return _ok};
A.reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
A.rnd=function(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
A.canvas=function(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c};
A.tex=function(c,o){o=o||{};const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(o.srgb!==false)t.encoding=T.sRGBEncoding;if(o.repeat)t.repeat.set(o.repeat[0],o.repeat[1]);t.anisotropy=4;return t};
A.lerpColor=function(stops,k){k=Math.max(0,Math.min(1,k))*(stops.length-1);const i=Math.min(stops.length-2,Math.floor(k)),f=k-i;return new T.Color(stops[i]).lerp(new T.Color(stops[i+1]),f)};

/* terre banco : taches, coulures de pluie, fissures */
A.mudCanvas=function(seed,base,cracks){
  const c=A.canvas(512,512),g=c.getContext('2d'),r=A.rnd(seed);
  g.fillStyle='rgb('+base+')';g.fillRect(0,0,512,512);
  for(let i=0;i<3200;i++){const x=r()*512,y=r()*512,s=2+r()*26,l=(r()-.5)*34;
    g.fillStyle='rgba('+((base[0]+l)|0)+','+((base[1]+l*.8)|0)+','+((base[2]+l*.6)|0)+','+(.10+r()*.18)+')';
    g.beginPath();g.ellipse(x,y,s,s*(.5+r()*.8),r()*3,0,6.3);g.fill()}
  for(let i=0;i<70;i++){const x=r()*512,y=r()*300,h=60+r()*220,gr=g.createLinearGradient(0,y,0,y+h);
    gr.addColorStop(0,'rgba(60,35,20,0)');gr.addColorStop(.4,'rgba(60,35,20,'+(.08+r()*.1)+')');gr.addColorStop(1,'rgba(60,35,20,0)');
    g.fillStyle=gr;g.fillRect(x,y,1+r()*5,h)}
  if(cracks!==false){g.strokeStyle='rgba(50,28,15,.45)';g.lineWidth=1;
    for(let i=0;i<22;i++){let x=r()*512,y=r()*512;g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++){x+=(r()-.5)*40;y+=r()*26;g.lineTo(x,y)}g.stroke()}}
  return c};
/* planches de bois */
A.woodCanvas=function(w,h,planks,base,seed){
  const c=A.canvas(w,h),g=c.getContext('2d'),r=A.rnd(seed||3),pw=w/planks;
  for(let p=0;p<planks;p++){const l=(r()-.5)*18;
    g.fillStyle='rgb('+((base[0]+l)|0)+','+((base[1]+l*.7)|0)+','+((base[2]+l*.5)|0)+')';g.fillRect(p*pw,0,pw,h);
    for(let k=0;k<26;k++){const x=p*pw+r()*pw;g.strokeStyle='rgba(20,10,4,'+(.05+r()*.12)+')';g.lineWidth=.6+r()*1.6;
      g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+(r()-.5)*8,h*.33,x+(r()-.5)*8,h*.66,x+(r()-.5)*6,h);g.stroke()}
    g.fillStyle='rgba(10,5,2,.55)';g.fillRect(p*pw,0,2,h)}
  return c};
A.glowCanvas=function(){const c=A.canvas(128,128),g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return c};
A.paveCanvas=function(seed){const c=A.canvas(512,512),g=c.getContext('2d'),r=A.rnd(seed);
  g.fillStyle='#4a3a2c';g.fillRect(0,0,512,512);
  for(let y=0;y<8;y++){const off=y%2?32:0;for(let x=-1;x<8;x++){const l=(r()-.5)*26;
    g.fillStyle='rgb('+((150+l)|0)+','+((118+l)|0)+','+((88+l)|0)+')';g.fillRect(x*64+off+2,y*64+2,60,60)}}
  return c};

/* scène : rendu, boucle, pointeur, survol et clic sur objets */
A.stage=function(canvas,o){
  o=o||{};
  const renderer=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:o.alpha!==false,powerPreference:'high-performance'});
  renderer.setClearColor(0x000000,o.alpha===false?1:0);
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=o.exposure||1.05;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(o.fov||40,1,.1,500);
  const api={renderer:renderer,scene:scene,camera:camera,frames:[],ptr:{x:0,y:0,tx:0,ty:0},aspect:1,dead:false,pickEnabled:function(){return true}};
  const par=canvas.parentElement;
  function size(){
    const w=canvas.clientWidth||par.clientWidth||300,h=canvas.clientHeight||par.clientHeight||300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,w<700?1.5:2));
    renderer.setSize(w,h,false);api.aspect=w/h;camera.aspect=w/h;camera.updateProjectionMatrix();
    if(api.onResize)api.onResize(w,h)}
  size();
  if(window.ResizeObserver)new ResizeObserver(size).observe(canvas);else addEventListener('resize',size);

  canvas.addEventListener('pointermove',function(e){const r=canvas.getBoundingClientRect();api.ptr.tx=((e.clientX-r.left)/r.width)*2-1;api.ptr.ty=-(((e.clientY-r.top)/r.height)*2-1)});
  canvas.addEventListener('pointerleave',function(){api.ptr.tx=0;api.ptr.ty=0});
  api.frames.push(function(dt){const p=api.ptr,k=Math.min(1,dt*4);p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k});

  let vis=true,last=performance.now(),t=0;
  if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(canvas);
  function loop(now){
    if(api.dead)return;
    requestAnimationFrame(loop);
    if(!vis||document.hidden){last=now;return}
    const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
    try{for(let i=0;i<api.frames.length;i++)api.frames[i](dt,t);renderer.render(scene,camera)}
    catch(e){console.error(e);api.dead=true;if(api.onError)api.onError(e)}}
  requestAnimationFrame(loop);

  /* halo au survol : emissif sur les matériaux propres au groupe */
  api.glow=function(g,on){g.traverse(function(m){if(!m.isMesh||!m.material)return;
    (Array.isArray(m.material)?m.material:[m.material]).forEach(function(mt){if(!mt.emissive)return;
      if(mt.userData.e0===undefined)mt.userData.e0=mt.emissive.getHex();
      mt.emissive.setHex(on?0x4a2a08:mt.userData.e0)})})};

  api.pick=function(groups,onClick,onHover){
    const ray=new T.Raycaster(),v=new T.Vector2();let cur=null,x0=0,y0=0;
    groups.forEach(function(g,i){g.userData.pick=i});
    function find(e){const r=canvas.getBoundingClientRect();v.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
      ray.setFromCamera(v,camera);const hs=ray.intersectObjects(groups,true);if(!hs.length)return null;
      let m=hs[0].object;while(m&&m.userData.pick===undefined)m=m.parent;return m||null}
    function hover(g){if(g===cur)return;if(cur&&!api.noGlow)api.glow(cur,false);cur=g;if(cur&&!api.noGlow)api.glow(cur,true);if(onHover)onHover(cur?cur.userData.pick:-1)}
    canvas.addEventListener('pointermove',function(e){if(e.pointerType==='touch'||!api.pickEnabled())return;const g=find(e);hover(g);canvas.style.cursor=g?'pointer':'grab'});
    canvas.addEventListener('pointerleave',function(){hover(null)});
    canvas.addEventListener('pointerdown',function(e){x0=e.clientX;y0=e.clientY});
    canvas.addEventListener('pointerup',function(e){if(!api.pickEnabled()||Math.hypot(e.clientX-x0,e.clientY-y0)>8)return;const g=find(e);if(g)onClick(g.userData.pick,g)})};

  /* orbite limitée : glisser, parallaxe, balancement doux */
  api.orbit=function(c){
    const s={yaw:c.yaw0||0,tgt:c.yaw0||0,idle:0,drag:false,lx:0};
    canvas.addEventListener('pointerdown',function(e){s.drag=true;s.lx=e.clientX;s.idle=0;try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
    canvas.addEventListener('pointermove',function(e){if(!s.drag)return;const dx=e.clientX-s.lx;s.lx=e.clientX;s.tgt-=dx*.007;s.idle=0});
    function up(){s.drag=false}
    canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
    api.frames.push(function(dt,t){
      s.idle+=dt;const base=c.yaw0||0;
      if(!A.reduced&&!s.drag&&s.idle>2.5)s.tgt+=(base+Math.sin(t*.25)*.5-s.tgt)*dt*.4;
      s.tgt=Math.max(base-1.3,Math.min(base+1.3,s.tgt));
      s.yaw+=(s.tgt-s.yaw)*Math.min(1,dt*6);
      const yy=s.yaw+api.ptr.x*.12,port=api.aspect<1,r=c.r*(port?1+(1-api.aspect)*.8:1);
      camera.position.set(Math.sin(yy)*r,c.h*(port?1.15:1)+api.ptr.y*.5,Math.cos(yy)*r);
      camera.lookAt(0,c.ty+(port?1.9:0),0)});
    return s};
  return api};
})();
