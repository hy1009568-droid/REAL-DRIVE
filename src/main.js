import * as THREE from 'three';
import './style.css';

const app=document.querySelector('#app');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bb9ca);
scene.fog=new THREE.Fog(0x9bb9ca,90,360);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,700);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
renderer.outputColorSpace=THREE.SRGBColorSpace;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9efff,0x52614c,2.0));
const sun=new THREE.DirectionalLight(0xffedcf,3.1);sun.position.set(-70,110,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-110;sun.shadow.camera.right=110;sun.shadow.camera.top=110;sun.shadow.camera.bottom=-110;scene.add(sun);

const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,900),mat(0x536b57));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const roadMat=mat(0x252b31,.95),lineMat=mat(0xe8e6d7),sideMat=mat(0x8b9290);
function road(x,z,w,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),roadMat);m.position.set(x,0,z);m.receiveShadow=true;scene.add(m);const horizontal=d<w;const length=horizontal?w:d;for(let p=-length/2+5;p<length/2-2;p+=10){const dash=new THREE.Mesh(new THREE.BoxGeometry(horizontal?4:.16,.025,horizontal?.16:4),lineMat);dash.position.set(x+(horizontal?p:0),.075,z+(horizontal?0:p));scene.add(dash)}}
road(0,0,900,15);road(0,0,15,900);
for(let i=-4;i<=4;i++){if(i===0)continue;road(i*90,0,62,11);road(0,i*90,11,62)}
const buildingMats=[0x8d999b,0xb1a99a,0x687d88,0xc0b9a9,0x65716e,0x87939d].map(c=>mat(c,.9));
const windowMat=new THREE.MeshStandardMaterial({color:0x263d4b,roughness:.35,metalness:.15});
for(let gx=-5;gx<=5;gx++)for(let gz=-5;gz<=5;gz++){
 if(Math.abs(gx)<=1&&Math.abs(gz)<=1)continue;
 const x=gx*72+(Math.random()-.5)*13,z=gz*72+(Math.random()-.5)*13;
 const count=1+Math.floor(Math.random()*3);
 for(let n=0;n<count;n++){
  const w=10+Math.random()*13,d=10+Math.random()*13,h=12+Math.random()*48;
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[Math.floor(Math.random()*buildingMats.length)]);
  b.position.set(x+(Math.random()-.5)*22,h/2,z+(Math.random()-.5)*22);b.castShadow=true;b.receiveShadow=true;scene.add(b);
  for(let yy=5;yy<h-2;yy+=5){for(let xx=-w/2+2;xx<w/2-1;xx+=3.5){const win=new THREE.Mesh(new THREE.BoxGeometry(.9,1.4,.08),windowMat);win.position.set(b.position.x+xx,yy,b.position.z+d/2+.05);scene.add(win)}}
 }
}
const trunkMat=mat(0x584333),leafMat=new THREE.MeshStandardMaterial({color:0x315b43,roughness:.88});
const trunkGeo=new THREE.CylinderGeometry(.22,.35,2.8,10),crownGeo=new THREE.IcosahedronGeometry(2.2,2);
const trunkInstances=new THREE.InstancedMesh(trunkGeo,trunkMat,170),leafInstances=new THREE.InstancedMesh(crownGeo,leafMat,170);
const treeDummy=new THREE.Object3D();let treeCount=0;
for(let i=0;i<170;i++){const x=(Math.random()-.5)*780,z=(Math.random()-.5)*780;if(Math.abs(x%90)<17||Math.abs(z%90)<17)continue;
treeDummy.position.set(x,1.3,z);treeDummy.updateMatrix();trunkInstances.setMatrixAt(treeCount,treeDummy.matrix);
treeDummy.position.set(x,3.7,z);treeDummy.scale.setScalar(.8+Math.random()*.5);treeDummy.rotation.y=Math.random()*6.28;treeDummy.updateMatrix();leafInstances.setMatrixAt(treeCount,treeDummy.matrix);treeCount++}
trunkInstances.count=leafInstances.count=treeCount;trunkInstances.castShadow=true;leafInstances.castShadow=true;scene.add(trunkInstances,leafInstances);
// BMW-inspired detailed sedan model (forward is +Z)
const car=new THREE.Group();scene.add(car);
const paint=new THREE.MeshPhysicalMaterial({color:0x176da0,metalness:.78,roughness:.2,clearcoat:1,clearcoatRoughness:.1});
const darkPaint=new THREE.MeshStandardMaterial({color:0x101820,metalness:.55,roughness:.3});
const glass=new THREE.MeshPhysicalMaterial({color:0x071a29,metalness:.35,roughness:.12,clearcoat:1});
const chrome=new THREE.MeshStandardMaterial({color:0xb8c3ca,metalness:.95,roughness:.18});
const rubber=new THREE.MeshStandardMaterial({color:0x090b0e,roughness:.92});
const lamp=new THREE.MeshStandardMaterial({color:0xf4fbff,emissive:0xc9e8ff,emissiveIntensity:1.8});
const redLamp=new THREE.MeshStandardMaterial({color:0xff1828,emissive:0xb50012,emissiveIntensity:1.2});
function extrudedProfile(points,depth,material,z,bevel=.08){
 const s=new THREE.Shape();s.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)s.lineTo(points[i][0],points[i][1]);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:8});
 g.translate(0,0,z);const m=new THREE.Mesh(g,material);m.castShadow=true;m.receiveShadow=true;car.add(m);return m;
}
// Long sculpted lower body with tapered nose and tail
extrudedProfile([[-.78,.38],[-.98,.48],[-1.02,.76],[-.92,.98],[-.76,1.08],[.76,1.08],[.92,.98],[1.02,.76],[.98,.48],[.78,.38]],4.72,paint,-2.36,.09);
// Upper shoulder and bonnet sculpting
const bonnet=new THREE.Mesh(new THREE.BoxGeometry(1.82,.13,1.35),paint);bonnet.position.set(0,1.075,1.42);bonnet.castShadow=true;car.add(bonnet);
const rearDeck=new THREE.Mesh(new THREE.BoxGeometry(1.8,.13,.72),paint);rearDeck.position.set(0,1.08,-1.92);rearDeck.castShadow=true;car.add(rearDeck);
// Sloped cabin silhouette
extrudedProfile([[-.72,1.02],[-.65,1.22],[-.43,1.91],[-.29,2.02],[.29,2.02],[.43,1.91],[.65,1.22],[.72,1.02]],2.35,glass,-1.22,.055);
// Roof panel and side window divisions
const roof=new THREE.Mesh(new THREE.BoxGeometry(1.15,.075,1.22),paint);roof.position.set(0,2.015,-.03);roof.castShadow=true;car.add(roof);
function sideWindow(x,coords){
 const sh=new THREE.Shape();sh.moveTo(coords[0][0],coords[0][1]);for(let i=1;i<coords.length;i++)sh.lineTo(coords[i][0],coords[i][1]);sh.closePath();
 const g=new THREE.ShapeGeometry(sh);const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:0x071827,metalness:.25,roughness:.12,side:THREE.DoubleSide}));m.rotation.y=Math.PI/2;m.position.x=x;car.add(m);
}
const winCoords=[[-1.04,1.28],[-.34,1.88],[-.08,1.88],[-.08,1.3]];
sideWindow(-.735,winCoords);sideWindow(.735,winCoords);
const rearWin=[[-.01,1.3],[-.01,1.88],[.34,1.88],[1.04,1.28]];
sideWindow(-.735,rearWin);sideWindow(.735,rearWin);
// Windshield and rear glass, slanted dark panels
function glassPanel(w,h,z,y,tilt){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glass);m.position.set(0,y,z);m.rotation.x=tilt;car.add(m)}
glassPanel(1.38,.62,1.08,1.52,-.38);glassPanel(1.34,.52,-1.18,1.53,.42);
// Twin kidney grille with vertical chrome slats
for(const x of [-.25,.25]){
 const frame=new THREE.Mesh(new THREE.BoxGeometry(.39,.48,.09),chrome);frame.position.set(x,.77,2.405);car.add(frame);
 const inset=new THREE.Mesh(new THREE.BoxGeometry(.31,.4,.095),darkPaint);inset.position.set(x,.77,2.46);car.add(inset);
 for(let i=-2;i<=2;i++){const slat=new THREE.Mesh(new THREE.BoxGeometry(.025,.34,.035),chrome);slat.position.set(x+i*.052,.77,2.515);car.add(slat)}
}
// Front bumper, lower intake, splitter and rear diffuser
const frontBumper=new THREE.Mesh(new THREE.BoxGeometry(1.94,.22,.22),darkPaint);frontBumper.position.set(0,.49,2.34);car.add(frontBumper);
const lowerIntake=new THREE.Mesh(new THREE.BoxGeometry(.78,.13,.07),darkPaint);lowerIntake.position.set(0,.56,2.48);car.add(lowerIntake);
const rearBumper=new THREE.Mesh(new THREE.BoxGeometry(1.9,.2,.18),darkPaint);rearBumper.position.set(0,.5,-2.35);car.add(rearBumper);
// LED headlamps with twin light signatures
for(const x of [-.69,.69]){
 const h=new THREE.Mesh(new THREE.BoxGeometry(.48,.17,.09),lamp);h.position.set(x,.91,2.39);car.add(h);
 const ring=new THREE.Mesh(new THREE.BoxGeometry(.35,.035,.025),chrome);ring.position.set(x,.91,2.445);car.add(ring);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(.48,.16,.08),redLamp);tail.position.set(x,.91,-2.4);car.add(tail);
}
// Side skirts, door seams and mirrors
for(const x of [-.99,.99]){
 const skirt=new THREE.Mesh(new THREE.BoxGeometry(.09,.13,2.65),darkPaint);skirt.position.set(x,.48,-.05);car.add(skirt);
 const mirror=new THREE.Mesh(new THREE.BoxGeometry(.22,.13,.28),paint);mirror.position.set(x*1.04,1.38,.73);car.add(mirror);
 for(const z of [-.72,.55]){const seam=new THREE.Mesh(new THREE.BoxGeometry(.012,.48,.012),darkPaint);seam.position.set(x*1.006,.78,z);car.add(seam)}
}
// Four detailed wheels, alloy rims, hub caps and brake discs
const wheelGeo=new THREE.CylinderGeometry(.43,.43,.27,48),rimGeo=new THREE.CylinderGeometry(.285,.285,.285,40);
const wheels=[];
for(const x of [-1.01,1.01])for(const z of [-1.48,1.48]){
 const group=new THREE.Group();group.position.set(x,.49,z);group.rotation.z=Math.PI/2;car.add(group);
 const tire=new THREE.Mesh(wheelGeo,rubber);tire.castShadow=true;group.add(tire);
 const rim=new THREE.Mesh(rimGeo,chrome);group.add(rim);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.3,24),darkPaint);group.add(hub);
 for(let i=0;i<10;i++){const spoke=new THREE.Mesh(new THREE.BoxGeometry(.045,.29,.045),chrome);spoke.position.set(0,0,0);spoke.rotation.z=i*Math.PI/5;spoke.position.x=Math.sin(spoke.rotation.z)*.13;spoke.position.z=Math.cos(spoke.rotation.z)*.13;group.add(spoke)}
 wheels.push(group);
}
const inputs={left:false,right:false,gas:false,brake:false};let speed=0,heading=0,steer=0;car.position.set(0,0,0);
document.querySelectorAll('[data-control]').forEach(btn=>{const key=btn.dataset.control;const down=e=>{e.preventDefault();inputs[key]=true};const up=e=>{e.preventDefault();inputs[key]=false};btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);btn.addEventListener('pointerleave',up)});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a')inputs.left=true;if(e.key==='ArrowRight'||e.key==='d')inputs.right=true;if(e.key==='ArrowUp'||e.key==='w')inputs.gas=true;if(e.key==='ArrowDown'||e.key==='s')inputs.brake=true});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')inputs.left=false;if(e.key==='ArrowRight'||e.key==='d')inputs.right=false;if(e.key==='ArrowUp'||e.key==='w')inputs.gas=false;if(e.key==='ArrowDown'||e.key==='s')inputs.brake=false});
const speedEl=document.querySelector('#speed');
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 const target=inputs.left?1:inputs.right?-1:0;steer=THREE.MathUtils.damp(steer,target,5,dt);
 if(inputs.gas)speed=Math.min(speed+25*dt,58);else speed=THREE.MathUtils.damp(speed,0,inputs.brake?5:0.65,dt);
 if(inputs.brake)speed=THREE.MathUtils.damp(speed,0,7,dt);
 heading+=steer*(speed/58)*1.65*dt;
 car.rotation.y=heading;
 car.position.x+=Math.sin(heading)*speed*dt*.23;
 car.position.z+=Math.cos(heading)*speed*dt*.23;
 for(const w of wheels)w.rotation.x+=speed*dt*.18;
 const forward=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading));
 const desired=car.position.clone().add(new THREE.Vector3(-forward.x*10,5.5,-forward.z*10));camera.position.lerp(desired,.09);camera.lookAt(car.position.x,1.1,car.position.z);
 speedEl.textContent=String(Math.round(speed*3.6)).padStart(3,'0');
 renderer.render(scene,camera);
}
camera.position.set(0,6,-11);camera.lookAt(0,1,0);animate();
setTimeout(()=>{const loader=document.querySelector('#loading');loader.style.opacity='0';setTimeout(()=>loader.remove(),550)},700);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
