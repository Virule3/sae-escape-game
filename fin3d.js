/* ===== Cinématiques de fin en 3D temps réel (three.js) — La guerre des segments ===== */
(function(){
const T3=window.THREE;
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
const S2=(f,...a)=>{try{typeof window[f]==='function'&&window[f](...a)}catch(e){}};

function glowTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.2,'rgba(255,255,255,.65)');r.addColorStop(.5,'rgba(255,255,255,.18)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;return t}
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}

function stage(host){
 const r=new T3.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.toneMapping=T3.ACESFilmicToneMapping;r.toneMappingExposure=1.15;r.outputColorSpace=T3.SRGBColorSpace;r.shadowMap.enabled=false;
 host.appendChild(r.domElement);r.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
 const scene=new T3.Scene();const cam=new T3.PerspectiveCamera(50,1,.05,4000);
 const fit=()=>{const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?72:48;cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
 let raf=0,alive=true,t0=performance.now(),last=t0;const st={r,scene,cam,upd:null,
  start(f){st.upd=f;const loop=now=>{if(!alive)return;const t=(now-t0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;f(t,dt);r.render(scene,cam);raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)},
  stop(){alive=false;cancelAnimationFrame(raf);removeEventListener('resize',fit);scene.traverse(o=>{o.geometry&&o.geometry.dispose();if(o.material){[].concat(o.material).forEach(m=>{m.map&&m.map.dispose();m.dispose()})}});r.dispose();r.forceContextLoss&&r.forceContextLoss()}};
 return st}

/* --- sabre laser --- */
function saber(color,GT){const g=new T3.Group();const metal=new T3.MeshStandardMaterial({color:0x9aa3ad,metalness:.95,roughness:.28}),dark=new T3.MeshStandardMaterial({color:0x111111,metalness:.6,roughness:.5});
 const h1=new T3.Mesh(new T3.CylinderGeometry(.028,.03,.26,20),metal);h1.position.y=.13;g.add(h1);
 [.04,.1,.16].forEach(y=>{const ring=new T3.Mesh(new T3.CylinderGeometry(.033,.033,.018,20),dark);ring.position.y=y;g.add(ring)});
 const em=new T3.Mesh(new T3.CylinderGeometry(.036,.03,.05,20),metal);em.position.y=.275;g.add(em);
 const blade=new T3.Group();blade.position.y=.3;g.add(blade);const L=1.05;
 const core=new T3.Mesh(new T3.CylinderGeometry(.013,.016,L,16),new T3.MeshBasicMaterial({color:0xffffff}));core.position.y=L/2;blade.add(core);
 const c=new T3.Color(color);
 [[.03,.55],[.055,.25],[.1,.1],[.17,.045]].forEach(([rad,op])=>{const m=new T3.Mesh(new T3.CylinderGeometry(rad,rad*1.05,L+rad,16,1,true),new T3.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide}));m.position.y=L/2;blade.add(m)});
 const sp=new T3.Sprite(new T3.SpriteMaterial({map:GT,color:c,blending:T3.AdditiveBlending,transparent:true,opacity:.55,depthWrite:false}));sp.scale.set(.7,L*1.6,1);sp.position.y=L/2;blade.add(sp);
 const tip=new T3.Sprite(sp.material.clone());tip.scale.set(.35,.35,1);tip.position.y=L;blade.add(tip);
 const light=new T3.PointLight(c,0,7,1.6);light.position.y=.3+L*.5;g.add(light);
 g.userData={blade,light,len:0,set(k,flick){k=clamp(k,0,1);blade.scale.y=Math.max(k,.0001);blade.visible=k>.01;light.position.y=.3+L*.5*k;light.intensity=k*(6+(flick||0))}};g.userData.set(0);return g}

/* --- silhouettes --- */
function vader(){const g=new T3.Group();const black=new T3.MeshStandardMaterial({color:0x060607,metalness:.55,roughness:.32}),cloth=new T3.MeshStandardMaterial({color:0x040405,metalness:.05,roughness:.85,side:T3.DoubleSide});
 const add=(geo,m,x,y,z,rx,ry,rz,sx,sy,sz)=>{const o=new T3.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);if(sx)o.scale.set(sx,sy,sz);g.add(o);return o};
 add(new T3.CylinderGeometry(.11,.09,.9,14),black,-.13,.45,0);add(new T3.CylinderGeometry(.11,.09,.9,14),black,.13,.45,0);
 add(new T3.CylinderGeometry(.27,.22,.75,18),black,0,1.27,0);add(new T3.SphereGeometry(.3,18,12),black,0,1.62,0,0,0,0,1.25,.55,.8);
 add(new T3.CylinderGeometry(.24,.24,.06,18),new T3.MeshStandardMaterial({color:0x1a1a1a,metalness:.9,roughness:.3}),0,.95,0);
 const chest=add(new T3.BoxGeometry(.2,.13,.03),new T3.MeshStandardMaterial({color:0x111,metalness:.8,roughness:.4}),0,1.38,.25);
 [[0xff2030,-.06],[0x20ff60,0],[0x3080ff,.06]].forEach(([c,x])=>{const d=new T3.Mesh(new T3.BoxGeometry(.025,.025,.01),new T3.MeshBasicMaterial({color:c}));d.position.set(x,1.39,.27);g.add(d)});
 add(new T3.SphereGeometry(.16,20,14,0,Math.PI*2,0,Math.PI*.55),black,0,1.9,0);
 add(new T3.CylinderGeometry(.17,.27,.26,20,1,true),black,0,1.8,0);
 add(new T3.ConeGeometry(.07,.12,4),new T3.MeshStandardMaterial({color:0x222,metalness:.9,roughness:.2}),0,1.79,.16,Math.PI,0,0);
 [-.06,.06].forEach(x=>add(new T3.SphereGeometry(.045,12,8),new T3.MeshStandardMaterial({color:0x0a0a0a,metalness:1,roughness:.08}),x,1.87,.13,0,0,0,1,.8,.5));
 const cape=add(new T3.CylinderGeometry(.34,.72,1.75,24,6,true,Math.PI*.5-.35,Math.PI+.7),cloth,0,.92,-.08);
 const pos=cape.geometry.attributes.position;for(let i=0;i<pos.count;i++){const y=pos.getY(i),a=Math.atan2(pos.getX(i),pos.getZ(i));pos.setX(i,pos.getX(i)*(1+.05*Math.sin(a*7+y*3)));pos.setZ(i,pos.getZ(i)*(1+.05*Math.cos(a*6)))}cape.geometry.computeVertexNormals();
 const arm=new T3.Group();arm.position.set(.36,1.52,.05);g.add(arm);
 const up=new T3.Mesh(new T3.CylinderGeometry(.075,.065,.45,12),black);up.position.y=-.22;arm.add(up);
 const elbow=new T3.Group();elbow.position.y=-.45;arm.add(elbow);const fo=new T3.Mesh(new T3.CylinderGeometry(.065,.06,.4,12),black);fo.position.y=-.2;elbow.add(fo);
 const hand=new T3.Group();hand.position.y=-.42;elbow.add(hand);hand.add(new T3.Mesh(new T3.SphereGeometry(.065,12,8),black));
 const arm2=new T3.Group();arm2.position.set(-.33,1.52,0);g.add(arm2);const u2=up.clone();arm2.add(u2);const f2=fo.clone();f2.position.y=-.62;arm2.add(f2);arm2.rotation.z=-.12;
 g.userData={arm,elbow,hand,cape};return g}
function luke(){const g=new T3.Group();const tunic=new T3.MeshStandardMaterial({color:0x16171b,roughness:.7,metalness:.1}),pants=new T3.MeshStandardMaterial({color:0x111215,roughness:.75}),skin=new T3.MeshStandardMaterial({color:0xc99a7a,roughness:.7}),hair=new T3.MeshStandardMaterial({color:0x6b5228,roughness:.9}),belt=new T3.MeshStandardMaterial({color:0x2a1d12,roughness:.6});
 const add=(geo,m,x,y,z,sx,sy,sz)=>{const o=new T3.Mesh(geo,m);o.position.set(x,y,z);if(sx)o.scale.set(sx,sy,sz);g.add(o);return o};
 add(new T3.CylinderGeometry(.09,.08,.85,12),pants,-.11,.43,0);add(new T3.CylinderGeometry(.09,.08,.85,12),pants,.11,.43,0);
 add(new T3.CylinderGeometry(.2,.21,.7,16),tunic,0,1.2,0);add(new T3.CylinderGeometry(.215,.215,.08,16),belt,0,.92,0);
 add(new T3.SphereGeometry(.25,16,10),tunic,0,1.52,0,1.15,.5,.8);add(new T3.CylinderGeometry(.06,.07,.12,10),skin,0,1.62,0);
 add(new T3.SphereGeometry(.12,18,14),skin,0,1.77,0,1,1.15,1.05);add(new T3.SphereGeometry(.13,18,14,0,Math.PI*2,0,Math.PI*.55),hair,0,1.8,-.01,1.05,1.05,1.1);
 const arm=new T3.Group();arm.position.set(-.27,1.5,0);g.add(arm);const up=new T3.Mesh(new T3.CylinderGeometry(.07,.06,.45,10),tunic);up.position.y=-.22;arm.add(up);
 const elbow=new T3.Group();elbow.position.y=-.45;arm.add(elbow);const fo=new T3.Mesh(new T3.CylinderGeometry(.06,.055,.4,10),tunic);fo.position.y=-.2;elbow.add(fo);
 const hand=new T3.Group();hand.position.y=-.42;elbow.add(hand);hand.add(new T3.Mesh(new T3.SphereGeometry(.055,10,8),skin));
 const arm2=new T3.Group();arm2.position.set(.27,1.5,0);g.add(arm2);const u2=up.clone();arm2.add(u2);const f2=fo.clone();f2.position.y=-.62;arm2.add(f2);arm2.rotation.z=.15;
 g.userData={arm,elbow,hand};return g}

/* --- particules --- */
function sparks(scene,GT,n,color){const geo=new T3.BufferGeometry(),p=new Float32Array(n*3),v=[];geo.setAttribute('position',new T3.BufferAttribute(p,3));
 const m=new T3.PointsMaterial({map:GT,color,size:.09,transparent:true,blending:T3.AdditiveBlending,depthWrite:false,opacity:0});const pts=new T3.Points(geo,m);scene.add(pts);
 for(let i=0;i<n;i++)v.push(new T3.Vector3());let age=99;
 return{burst(o,spd,up){age=0;for(let i=0;i<n;i++){p[i*3]=o.x;p[i*3+1]=o.y;p[i*3+2]=o.z;const d=new T3.Vector3(Math.random()-.5,Math.random()-.5+(up||0),Math.random()-.5).normalize().multiplyScalar(spd*(.3+Math.random()));v[i].copy(d)}geo.attributes.position.needsUpdate=true},
  step(dt,grav){age+=dt;m.opacity=clamp(1-age/1.1,0,1);if(m.opacity<=0)return;for(let i=0;i<n;i++){v[i].y-=(grav||4)*dt;p[i*3]+=v[i].x*dt;p[i*3+1]+=v[i].y*dt;p[i*3+2]+=v[i].z*dt}geo.attributes.position.needsUpdate=true}}}
function dust(scene,GT,n,box){const geo=new T3.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=box[0]+Math.random()*(box[1]-box[0]);p[i*3+1]=box[2]+Math.random()*(box[3]-box[2]);p[i*3+2]=box[4]+Math.random()*(box[5]-box[4])}geo.setAttribute('position',new T3.BufferAttribute(p,3));
 const m=new T3.PointsMaterial({map:GT,color:0x8899aa,size:.05,transparent:true,opacity:.35,blending:T3.AdditiveBlending,depthWrite:false});const o=new T3.Points(geo,m);scene.add(o);return o}

/* --- textures procédurales --- */
const metalPanel=(g,w,h)=>{g.fillStyle='#3b424c';g.fillRect(0,0,w,h);for(let i=0;i<4000;i++){g.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},255,.03)`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}
 g.strokeStyle='#22272e';g.lineWidth=4;for(let y=0;y<h;y+=h/6){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=2;for(let y=3;y<h;y+=h/6){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 g.fillStyle='#1c2026';for(let y=h/12;y<h;y+=h/6)[w*.08,w*.92].forEach(x=>{g.beginPath();g.arc(x,y,6,0,7);g.fill()});
 for(let x=-h;x<w;x+=56){g.fillStyle='#e0b815';g.beginPath();g.moveTo(x,h*.86);g.lineTo(x+28,h*.86);g.lineTo(x+28+h*.14,h);g.lineTo(x+h*.14,h);g.fill()}g.fillStyle='rgba(0,0,0,.0)';};
const floorTex=(g,w,h)=>{g.fillStyle='#14181e';g.fillRect(0,0,w,h);g.strokeStyle='#262c35';g.lineWidth=3;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*w/8,0);g.lineTo(i*w/8,h);g.stroke();g.beginPath();g.moveTo(0,i*h/8);g.lineTo(w,i*h/8);g.stroke()}for(let i=0;i<3000;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.03})`;g.fillRect(Math.random()*w,Math.random()*h,3,3)}};
const wallTex=(g,w,h)=>{g.fillStyle='#1d222a';g.fillRect(0,0,w,h);g.strokeStyle='#0d1014';g.lineWidth=6;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.stroke()}g.fillStyle='#2a313b';for(let i=0;i<4;i++)g.fillRect(i*w/4+14,h*.35,w/4-28,h*.12);g.fillStyle='#0b0d10';for(let i=0;i<4;i++)for(let k=0;k<6;k++)g.fillRect(i*w/4+20+k*14,h*.62,8,h*.2)};

/* ================= DÉFAITE ================= */
function defeat(host,ui){const S=stage(host),{scene,cam}=S,GT=glowTex();scene.background=new T3.Color(0x020306);scene.fog=new T3.FogExp2(0x05070b,.085);
 const amb=new T3.AmbientLight(0x404a60,.5);scene.add(amb);const hemi=new T3.HemisphereLight(0x6070a0,0x101010,.35);scene.add(hemi);
 const floor=new T3.Mesh(new T3.PlaneGeometry(6,30),new T3.MeshStandardMaterial({map:canvasTex(512,512,floorTex,[3,15]),metalness:.75,roughness:.32}));floor.rotation.x=-Math.PI/2;floor.position.z=-5;scene.add(floor);
 const wm=new T3.MeshStandardMaterial({map:canvasTex(512,256,wallTex,[4,1]),metalness:.5,roughness:.6});
 [-2.2,2.2].forEach(x=>{const w=new T3.Mesh(new T3.PlaneGeometry(24,3.6),wm);w.position.set(x,1.8,2);w.rotation.y=x<0?Math.PI/2:-Math.PI/2;scene.add(w)});
 const ceil=new T3.Mesh(new T3.PlaneGeometry(4.4,24),new T3.MeshStandardMaterial({color:0x14171c,metalness:.6,roughness:.5}));ceil.rotation.x=Math.PI/2;ceil.position.set(0,3.6,2);scene.add(ceil);
 const strips=[];for(let z=-0.5;z<12;z+=2.2){[-1.6,1.6].forEach(x=>{const s=new T3.Mesh(new T3.BoxGeometry(.08,.04,1.2),new T3.MeshBasicMaterial({color:0x9fc8ff}));s.position.set(x,3.55,z);scene.add(s);strips.push(s)})}
 const alarms=[-1.9,1.9].map(x=>{const l=new T3.PointLight(0xff2020,0,9,1.5);l.position.set(x,3.1,1.5);scene.add(l);const b=new T3.Mesh(new T3.SphereGeometry(.09,12,8),new T3.MeshBasicMaterial({color:0xff3030}));b.position.copy(l.position);scene.add(b);return{l,b}});
 const doorLight=new T3.SpotLight(0xc8d8ff,16,12,.55,.6,1.4);doorLight.position.set(0,3.3,3.2);doorLight.target.position.set(0,1.4,0);scene.add(doorLight,doorLight.target);
 // encadrement + porte
 const frameM=new T3.MeshStandardMaterial({color:0x2a3039,metalness:.85,roughness:.35});
 const fr=[[-1.55,1.6,.4,3.4],[1.55,1.6,.4,3.4],[0,3.25,3.5,.3]];fr.forEach(([x,y,w,h])=>{const b=new T3.Mesh(new T3.BoxGeometry(w,h,.5),frameM);b.position.set(x,y,0);scene.add(b)});
 [-2.0,2.0].forEach(x=>{const b=new T3.Mesh(new T3.BoxGeometry(.6,3.6,.6),frameM);b.position.set(x,1.8,.1);scene.add(b)});
 const sign=new T3.Mesh(new T3.PlaneGeometry(1.1,.22),new T3.MeshBasicMaterial({map:canvasTex(256,52,(g,w,h)=>{g.fillStyle='#200406';g.fillRect(0,0,w,h);g.font='800 34px Arial';g.textAlign='center';g.fillStyle='#ff3b45';g.shadowColor='#ff3b45';g.shadowBlur=14;g.fillText('SAS 66',w/2,38)}),transparent:true}));sign.position.set(0,3.25,.27);scene.add(sign);
 const pTex=canvasTex(256,512,metalPanel);const panels=[-1,1].map(s=>{const geo=new T3.BoxGeometry(1.34,3.0,.14,24,40,1);const m=new T3.Mesh(geo,new T3.MeshStandardMaterial({map:pTex,metalness:.85,roughness:.38}));m.position.set(s*.68,1.5,0);scene.add(m);m.userData={s,orig:geo.attributes.position.array.slice(),v:new T3.Vector3(),w:new T3.Vector3()};return m});
 const dent=(m,cx,cy,amp,rad)=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const d2=(p.getX(i)-cx)**2+(p.getY(i)-cy)**2;p.setZ(i,p.getZ(i)+amp*Math.exp(-d2/(rad*rad)))}p.needsUpdate=true;m.geometry.computeVertexNormals()};
 // derrière la porte : Vador
 const V=vader();V.position.set(0,0,-2.4);V.visible=false;scene.add(V);const sab=saber(0xff1a22,GT);V.userData.hand.add(sab);
 V.userData.arm.rotation.set(-.15,0,.38);V.userData.elbow.rotation.set(-.35,0,.1);sab.rotation.set(-.25,0,Math.PI-.55);sab.position.y=-.02;
 const rim=new T3.PointLight(0xff2a2a,0,7,1.6);rim.position.set(0,2.4,-4.6);const rim2=new T3.PointLight(0xff2020,0,6,1.6);rim2.position.set(.6,.6,-2.2);scene.add(rim2);scene.add(rim);
 const sp=sparks(scene,GT,260,0xffb060),sp2=sparks(scene,GT,120,0xffffff),motes=dust(scene,GT,500,[-2,2,0,3.4,-6,8]);
 const flash=new T3.PointLight(0xfff0d0,0,18,1.2);flash.position.set(0,1.6,1);scene.add(flash);
 // timeline
 let hits=0,burst=false,ign=-1,shake=0,breath=false;const camBase=new T3.Vector3(0,1.62,7.6);
 const ev=[[.9,1],[1.9,2],[2.7,3]];
 S.start((t,dt)=>{
  const pulse=.5+.5*Math.sin(t*7);alarms.forEach(a=>{const k=t<3.6?1:clamp(1-(t-3.6)/.8,0,1);a.l.intensity=k*(3+5*pulse);a.b.material.color.setRGB(k*(.3+.7*pulse),k*.05,k*.05)});
  if(t>3.6){const k=clamp(1-(t-3.6)/1,0,1);doorLight.intensity=16*k;amb.intensity=.5*k+.04;hemi.intensity=.35*k;strips.forEach(s=>s.material.color.setRGB(.62*k,.78*k,k));sign.material.opacity=k}
  ev.forEach(([at,n])=>{if(hits<n&&t>=at){hits=n;shake=.12+n*.05;S2('sfxThud');panels.forEach(m=>dent(m,(Math.random()-.5)*.6-m.userData.s*.15,.6+Math.random()*1.6,.10+n*.05,.35+Math.random()*.2));sp2.burst(new T3.Vector3((Math.random()-.5)*.6,1.6+Math.random()*.8,.25),1.6,.3)}});
  if(!burst&&t>=3.5){burst=true;shake=.6;S2('sfxBoom',true);flash.intensity=60;sp.burst(new T3.Vector3(0,1.5,.2),6,.35);panels.forEach(m=>{m.userData.v.set(m.userData.s*(2.6+Math.random()),1.6+Math.random(),5+Math.random()*1.5);m.userData.w.set(-3-Math.random()*3,m.userData.s*(1+Math.random()*2),m.userData.s*(2+Math.random()*2))})}
  if(burst){panels.forEach(m=>{const u=m.userData;u.v.y-=9.8*dt;m.position.addScaledVector(u.v,dt);m.rotation.x+=u.w.x*dt;m.rotation.y+=u.w.y*dt;m.rotation.z+=u.w.z*dt;if(m.position.y<.1){m.position.y=.1;u.v.multiplyScalar(.4);u.v.y=Math.abs(u.v.y)*.3;u.w.multiplyScalar(.5)}});flash.intensity*=Math.pow(.02,dt)}
  sp.step(dt,6);sp2.step(dt,5);motes.rotation.y=Math.sin(t*.1)*.05;
  if(!breath&&t>=5){breath=true;V.visible=true;S2('sfxBreath')}
  if(ign<0&&t>=6.6){ign=t;S2('sfxIgnite')}
  if(ign>=0){const k=ease((t-ign)/.38);sab.userData.set(k,Math.sin(t*40)*.6+Math.random()*.4);rim.intensity=k*5;rim2.intensity=k*2.2;scene.fog.density=lerp(.085,.045,k);}
  V.userData.cape.rotation.y=Math.sin(t*.7)*.03;
  // caméra
  shake*=Math.pow(.05,dt);const push=t<3.5?t*.12:t<6.6?.42+(t-3.5)*.25:1.2+ease((t-6.6)/4.2)*4.6;
  cam.position.set(camBase.x+Math.sin(t*.5)*.05+(Math.random()-.5)*shake,camBase.y+Math.sin(t*.8)*.03+(Math.random()-.5)*shake+(t>6.6?-ease((t-6.6)/4)*.35:0),camBase.z-push);
  cam.lookAt(0,t>6.6?lerp(1.5,1.15,ease((t-6.6)/4)):1.55,-2);
  if(ui&&t>8&&!ui.d){ui.d=1;ui.text('Dark Vador a repris le vaisseau…')}
 });return S}

/* ================= VICTOIRE ================= */
function victory(host,ui){const S=stage(host),{scene,cam}=S,GT=glowTex();
 // --- partie 1 : duel ---
 const duel=new T3.Group();scene.add(duel);scene.background=new T3.Color(0x03050a);scene.fog=new T3.FogExp2(0x060a12,.07);
 const amb=new T3.AmbientLight(0x3a4a70,.18);scene.add(amb);const rimL=new T3.SpotLight(0x9ab8ff,60,20,.45,.6,1.2);rimL.position.set(0,4,-6);rimL.target.position.set(0,1.3,0);duel.add(rimL,rimL.target);
 const back=new T3.SpotLight(0x6c8cff,16,30,.5,.7,1.2);back.position.set(0,6,-8);back.target.position.set(0,1,0);duel.add(back,back.target);
 const fl=new T3.Mesh(new T3.CircleGeometry(14,64),new T3.MeshStandardMaterial({map:canvasTex(512,512,floorTex,[6,6]),metalness:.8,roughness:.28}));fl.rotation.x=-Math.PI/2;duel.add(fl);
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2,c=new T3.Mesh(new T3.BoxGeometry(.5,7,.5),new T3.MeshStandardMaterial({color:0x1a1f27,metalness:.7,roughness:.4}));c.position.set(Math.cos(a)*7,3.5,Math.sin(a)*7);duel.add(c);const st=new T3.Mesh(new T3.BoxGeometry(.06,4,.06),new T3.MeshBasicMaterial({color:0x2a5aa0}));st.position.set(Math.cos(a)*6.7,3.5,Math.sin(a)*6.7);duel.add(st)}
 const L=luke(),V=vader();L.position.set(-1.25,0,0);L.rotation.y=Math.PI/2;V.position.set(1.25,0,0);V.rotation.y=-Math.PI/2;duel.add(L,V);
 const sL=saber(0x3aa8ff,GT),sV=saber(0xff1a22,GT);L.userData.hand.add(sL);V.userData.hand.add(sV);sL.userData.set(1);sV.userData.set(1);
 const clashL=new T3.PointLight(0xffffff,0,8,1.5);duel.add(clashL);const spk=sparks(scene,GT,180,0xfff0c0),motes=dust(scene,GT,400,[-5,5,0,4,-5,5]);
 // pose d'armes : bras levé, sabre vers l'adversaire
 const pose=(F,raise,cut)=>{F.userData.arm.rotation.set(-raise,0,0);F.userData.elbow.rotation.set(-1.0-cut*.25,0,0)};
 const SW=[1.2,2.1,3.0];let hit=0,disarm=false,dV=null,shake=0;
 // --- partie 2 : espace ---
 const space=new T3.Group();space.visible=false;scene.add(space);
 const stars=new T3.BufferGeometry(),sp=new Float32Array(9000);for(let i=0;i<3000;i++){const v=new T3.Vector3().randomDirection().multiplyScalar(900+Math.random()*600);sp.set([v.x,v.y,v.z],i*3)}stars.setAttribute('position',new T3.BufferAttribute(sp,3));
 space.add(new T3.Points(stars,new T3.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false})));
 const planet=new T3.Mesh(new T3.SphereGeometry(60,64,48),new T3.MeshStandardMaterial({map:canvasTex(1024,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1d4f8a');gr.addColorStop(.5,'#3f7fbf');gr.addColorStop(1,'#163a66');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(235,242,255,${Math.random()*.22})`;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,30+Math.random()*120,3+Math.random()*8,0,0,7);g.fill()}for(let i=0;i<60;i++){g.fillStyle='rgba(20,40,70,.35)';g.beginPath();g.ellipse(Math.random()*w,h*.2+Math.random()*h*.6,30+Math.random()*80,10+Math.random()*30,Math.random(),0,7);g.fill()}}),roughness:.9,fog:false}));
 planet.position.set(-110,-75,-300);space.add(planet);const atm=new T3.Sprite(new T3.SpriteMaterial({map:GT,color:0x5aa0ff,blending:T3.AdditiveBlending,transparent:true,opacity:.55,depthWrite:false,fog:false}));atm.scale.set(175,175,1);atm.position.copy(planet.position);space.add(atm);
 const sun=new T3.DirectionalLight(0xfff2e0,3);sun.position.set(60,40,30);space.add(sun);const samb=new T3.AmbientLight(0x404a70,.6);space.add(samb);
 const shipM=new T3.MeshStandardMaterial({color:0x9aa1aa,metalness:.6,roughness:.45,fog:false}),shipD=new T3.MeshStandardMaterial({color:0x5b626b,metalness:.6,roughness:.5,fog:false});
 const wedge=()=>{const g=new T3.Group();const sh=new T3.Shape();sh.moveTo(0,4);sh.lineTo(-1.6,-1.4);sh.lineTo(1.6,-1.4);sh.lineTo(0,4);const geo=new T3.ExtrudeGeometry(sh,{depth:.35,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:1});geo.rotateX(-Math.PI/2);geo.center();const hull=new T3.Mesh(geo,shipM);g.add(hull);
  const top=new T3.Mesh(new T3.BoxGeometry(.9,.35,1.6),shipD);top.position.set(0,.35,1.6);g.add(top);const br=new T3.Mesh(new T3.BoxGeometry(1.2,.25,.3),shipD);br.position.set(0,.65,2.1);g.add(br);
  [-.5,0,.5].forEach(x=>{const e=new T3.Sprite(new T3.SpriteMaterial({map:GT,color:0x6ab8ff,blending:T3.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));e.scale.set(.9,.9,1);e.position.set(x,.05,2.75);g.add(e)});return g};
 const ships=[];for(let i=0;i<9;i++){const s=wedge();const big=i===8;s.scale.setScalar(big?4.5:1.9);s.position.set((i%3-1)*9+(Math.random()-.5)*3,(Math.floor(i/3)-1)*4+(Math.random()-.5)*2,-30-Math.floor(i/3)*10+(big?-6:0));if(big)s.position.set(0,3,-58);s.rotation.y=Math.PI;space.add(s);ships.push({s,big,boom:-1})}
 const booms=ships.map(()=>{const f=new T3.Sprite(new T3.SpriteMaterial({map:GT,color:0xffa040,blending:T3.AdditiveBlending,transparent:true,opacity:0,depthWrite:false,fog:false}));const c=new T3.Sprite(f.material.clone());c.material.color.set(0xffffff);
  const ring=new T3.Mesh(new T3.RingGeometry(.9,1,64),new T3.MeshBasicMaterial({color:0xffc080,transparent:true,opacity:0,blending:T3.AdditiveBlending,side:T3.DoubleSide,depthWrite:false,fog:false}));const l=new T3.PointLight(0xffa050,0,80,1);
  const deb=[];for(let k=0;k<14;k++){const d=new T3.Mesh(new T3.BoxGeometry(.3,.15,.5),shipD);d.visible=false;d.userData.v=new T3.Vector3().randomDirection().multiplyScalar(4+Math.random()*8);d.userData.w=new T3.Vector3().randomDirection().multiplyScalar(6);space.add(d);deb.push(d)}
  space.add(f,c,ring,l);return{f,c,ring,l,deb}});
 let phase=1,count=0;
 S.start((t,dt)=>{
  if(t<7.2){
   const sw=k=>{let a=0;SW.forEach(s=>{const d=t-s;if(d>-.35&&d<.4)a=Math.max(a,d<0?ease((d+.35)/.35):1-ease(d/.4))});return a};
   const a=sw();const idle=Math.sin(t*2.1)*.08;
   if(!disarm){pose(L,1.0+idle+a*.3,a);pose(V,1.0-idle+a*.3,a);sL.rotation.set(Math.PI-.75+a*.3,0,0);sV.rotation.set(Math.PI-.75+a*.3,0,0)}
   L.position.x=-1.25+a*.15;V.position.x=1.25-a*.15;
   SW.forEach((s,n)=>{if(hit<=n&&t>=s){hit=n+1;S2('sfxClash');shake=.08;clashL.intensity=40;const p=new T3.Vector3(0,2.45,.3);clashL.position.copy(p);spk.burst(p,3.2,.2)}});
   if(!disarm&&t>=3.9){disarm=true;S2('sfxClash');S2('sfxBoom',false);shake=.15;clashL.intensity=50;spk.burst(new T3.Vector3(.4,1.9,0),4,.3);
    const wp=new T3.Vector3();sV.getWorldPosition(wp);const wq=new T3.Quaternion();sV.getWorldQuaternion(wq);V.userData.hand.remove(sV);duel.add(sV);sV.position.copy(wp);sV.quaternion.copy(wq);dV={v:new T3.Vector3(2.5,4,.6),t};pose(L,1.5,1)}
   if(dV){const k=t-dV.t;dV.v.y-=9.8*dt;sV.position.addScaledVector(dV.v,dt);sV.rotation.z-=9*dt;sV.rotation.x+=3*dt;if(sV.position.y<.05){sV.position.y=.05;dV.v.set(0,0,0)}sV.userData.set(1-ease(k/1.2));
    V.position.y=-ease((k-.2)/1)*.55;V.rotation.z=ease((k-.2)/1.1)*-.1;V.rotation.x=0;V.userData.arm.rotation.x=-.2;pose(L,lerp(1.5,.5,ease((k-.4)/1)),0);sL.rotation.x=lerp(Math.PI-.75,Math.PI+1.5,ease((k-.4)/1))}
   clashL.intensity*=Math.pow(.003,dt);spk.step(dt,5);shake*=Math.pow(.05,dt);
   const ang=-.35+t*.09,rad=t<3.9?4.6-t*.15:lerp(4,3,ease((t-3.9)/3));
   cam.position.set(Math.sin(ang)*rad+(Math.random()-.5)*shake,1.75+Math.sin(t*.6)*.08+(Math.random()-.5)*shake,Math.cos(ang)*rad);cam.lookAt(t<3.9?0:lerp(0,-.4,ease((t-3.9)/2)),1.45,0);
   if(ui&&t>4.6&&!ui.a){ui.a=1;ui.text('Dark Vador est vaincu !')}
  }else{
   if(phase===1){phase=2;duel.visible=false;scene.fog=null;scene.background=new T3.Color(0x000004);amb.intensity=0;space.visible=true;ui&&ui.text('La flotte impériale est en déroute…')}
   const u=t-7.2;cam.position.set(4+Math.sin(u*.15)*5,2+u*.25,6-u*1.1);cam.lookAt(0,1,-40);
   ships.forEach((o,i)=>{if(o.boom<0)o.s.position.z+=dt*1.2;const at=o.big?5.6:1+i*.5;if(o.boom<0&&u>=at){o.boom=u;count++;o.s.visible=false;S2(o.big?'sfxBoom':'sfxBoom',o.big||i%3===0);const b=booms[i];[b.f,b.c,b.ring,b.l].forEach(x=>x.position.copy(o.s.position));b.ring.lookAt(cam.position);b.deb.forEach(d=>{d.visible=true;d.position.copy(o.s.position)});ui&&ui.text(`Vaisseaux impériaux détruits : ${count}/9`)}
    if(o.boom>=0){const k=u-o.boom,b=booms[i],sc=o.big?2.6:1;b.f.material.opacity=clamp(1-k/1.6,0,1);b.f.scale.setScalar((3+k*14)*sc);b.c.material.opacity=clamp(1-k/.4,0,1);b.c.scale.setScalar((2+k*6)*sc);b.f.material.color.setHSL(.08-k*.05,1,.55);
     b.ring.material.opacity=clamp(.35-k/2.5,0,1);b.ring.scale.setScalar((1+k*10)*sc);b.l.intensity=clamp(1-k/1,0,1)*600*sc;b.deb.forEach(d=>{d.position.addScaledVector(d.userData.v,dt*sc);d.rotation.x+=d.userData.w.x*dt;d.rotation.y+=d.userData.w.y*dt})}});
   if(count===9&&ui&&!ui.b&&u>6.2){ui.b=1;ui.text('Flotte de Dark Vador détruite : 9/9 !')}
  }
  motes.visible=t<7.2;
 });return S}

window.FIN3D={ok(){try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(e){return false}},
 play(kind,done){const v=document.createElement('div');v.id='fin3d';v.innerHTML='<div class="f3c"></div><div class="f3t"></div><div class="f3bars"></div><button class="ghost vskip" type="button">Passer</button>';document.body.append(v);
  const tx=v.querySelector('.f3t');const ui={text(s){tx.classList.remove('in');void tx.offsetWidth;tx.textContent=s;tx.classList.add('in')}};tx.classList.toggle('red',kind==='defeat');
  let st=null,over=false;const fin=()=>{if(over)return;over=true;clearTimeout(tm);done();v.classList.add('out');setTimeout(()=>{try{st&&st.stop()}catch(e){}v.remove()},700)};
  v.querySelector('.vskip').onclick=fin;
  try{st=(kind==='defeat'?defeat:victory)(v.querySelector('.f3c'),ui)}catch(e){console.error(e);v.remove();return false}
  if(kind==='defeat'){S2('sfxAlarm',3)}else{S2('sfxHum',6.5)}
  const tm=setTimeout(()=>{if(kind!=='defeat')S2('sfxFanfare');fin()},kind==='defeat'?11000:14500);return true}};
})();
