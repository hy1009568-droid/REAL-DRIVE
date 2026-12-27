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
// Vehicle model
const car=new THREE.Group();scene.add(car);
const bodyMat=new THREE.MeshPhysicalMaterial({color:0x147db3,metalness:.82,roughness:.22,clearcoat:1,clearcoatRoughness:.12});
const glassMat=new THREE.MeshStandardMaterial({color:0x152b3c,metalness:.35,roughness:.16});
const body=new THREE.Mesh(new THREE.BoxGeometry(2.15,.62,4.45),bodyMat);body.position.y=.83;body.castShadow=true;car.add(body);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.72,.72,2.15),glassMat);cabin.position.set(0,1.48,-.25);cabin.castShadow=true;car.add(cabin);
const hood=new THREE.Mesh(new THREE.BoxGeometry(1.95,.16,1.15),bodyMat);hood.position.set(0,1.13,1.43);car.add(hood);
const wheelGeo=new THREE.CylinderGeometry(.43,.43,.28,32);const wheelMat=mat(0x111519,.8);const wheels=[];
for(const x of [-1.08,1.08])for(const z of [-1.42,1.42]){const wh=new THREE.Mesh(wheelGeo,wheelMat);wh.rotation.z=Math.PI/2;wh.position.set(x,.48,z);wh.castShadow=true;car.add(wh);wheels.push(wh)}
const headMat=new THREE.MeshStandardMaterial({color:0xfff2d3,emissive:0xffd28a,emissiveIntensity:1.3});
for(const x of [-.72,.72]){const l=new THREE.Mesh(new THREE.BoxGeometry(.42,.17,.08),headMat);l.position.set(x,.91,2.24);car.add(l)}
const tailMat=new THREE.MeshStandardMaterial({color:0xe22b32,emissive:0x8c080d,emissiveIntensity:.7});
for(const x of [-.72,.72]){const l=new THREE.Mesh(new THREE.BoxGeometry(.42,.17,.08),tailMat);l.position.set(x,.91,-2.24);car.add(l)}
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
