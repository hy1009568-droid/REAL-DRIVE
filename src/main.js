import * as THREE from 'three';
import './style.css';

const app=document.querySelector('#app');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x101d2d);
scene.fog=new THREE.Fog(0x172c39,110,430);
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

scene.add(new THREE.HemisphereLight(0x9db9d2,0x17211f,.85));
const sun=new THREE.DirectionalLight(0xffbd82,1.35);sun.position.set(-70,110,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-110;sun.shadow.camera.right=110;sun.shadow.camera.top=110;sun.shadow.camera.bottom=-110;scene.add(sun);

const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
// COASTAL MONSOON BOULEVARD — real-world metre scale
const groundMat=mat(0x333c3b,.98), roadMat=mat(0x171d22,.96), curbMat=mat(0x9a9b94,.9), tileMat=mat(0x686c6b,.86);
const plaster=[0xaaa49a,0xc0b9a9,0x8e9999,0xb4a18d,0x777f82,0xc9c1b4].map(c=>mat(c,.9));
const glassMat=new THREE.MeshPhysicalMaterial({color:0x102d3c,roughness:.17,metalness:.32,clearcoat:.8});
const warmWindow=new THREE.MeshStandardMaterial({color:0xffc77a,emissive:0xff9c42,emissiveIntensity:1.25,roughness:.4});
const concrete=mat(0x777b78,.94), darkMetal=mat(0x20282d,.5,.7), palmLeaf=mat(0x1c4938,.85), trunkMat=mat(0x68503b,.95);
const box=(w,h,d,material,x,y,z,shadow=true)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m};
box(1100,.25,1100,groundMat,0,-.3,0);
box(18,.24,1100,roadMat,0,0,0);
for(let z=-540;z<540;z+=12){box(.16,.025,4.8,mat(0xd6d4c9,.8),0,.14,z,false)}
// kerbs and broad tiled promenade
box(.45,.42,1100,curbMat,-9.35,.05,0);
box(5,.22,1100,tileMat,-12.05,-.02,0);
for(let z=-540;z<540;z+=5){box(4.85,.025,.055,mat(0x92938e,.9),-12.05,.105,z,false)}
// sea wall with cap and regularly spaced stone piers
box(.65,1.35,1100,concrete,-15.1,.65,0);
box(1.05,.18,1100,mat(0xb9b7ae,.8),-15.1,1.39,0);
for(let z=-540;z<540;z+=8)box(.9,1.65,.55,mat(0x858984,.9),-15.1,.82,z);
// Sea plane with procedural animated vertex waves
const waterGeo=new THREE.PlaneGeometry(850,1100,180,180);waterGeo.rotateX(-Math.PI/2);
const waterMat=new THREE.MeshPhysicalMaterial({color:0x123f52,roughness:.22,metalness:.22,clearcoat:1,clearcoatRoughness:.12});
const water=new THREE.Mesh(waterGeo,waterMat);water.position.set(-440,-.18,0);water.receiveShadow=true;scene.add(water);
const waterBase=waterGeo.attributes.position.array.slice();
// seawards rocks / foam line
const rockMat=mat(0x4d5554,.98);for(let i=0;i<250;i++){const z=-540+i*4.35;const r=new THREE.Mesh(new THREE.DodecahedronGeometry(.65+Math.random()*1.1,0),rockMat);r.position.set(-16.4-Math.random()*2,-.1+Math.random()*.15,z);r.scale.set(1.5,.55,1.1);r.castShadow=true;scene.add(r)}
// Indian coastal avenue: mixed mid-rise apartments and shops on inland side
const buildingRecords=[];
for(let z=-510;z<=510;z+=32){
 const w=15+Math.random()*13,d=20+Math.random()*10,h=15+Math.random()*34,x=24+Math.random()*8;
 const bmat=plaster[Math.floor(Math.random()*plaster.length)];
 const b=box(w,h,d,bmat,x,h/2,z);buildingRecords.push({x,z,w,d,h});
 // roof parapet, stair headroom and rooftop water tank
 box(w+.35,.65,d+.35,concrete,x,h+.3,z,false);
 box(3,2.1,3,plaster[1],x-2,h+1.65,z+2);
 const tank=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,1.65,16),mat(0x48545a,.48,.25));tank.position.set(x+3,h+1.25,z-3);tank.castShadow=true;scene.add(tank);
 // front facade repeated floors, window frames, balconies, railings and columns
 for(let fy=3.2;fy<h-1;fy+=3.15){
   for(let fx=-w/2+2.1;fx<w/2-1;fx+=3.15){
     const ww=1.55, wh=1.75, wx=x+fx;
     box(ww+.18,wh+.18,.14,darkMetal,wx,fy,z-d/2-.11,false);
     box(ww,wh,.08,Math.random()>.28?glassMat:warmWindow,wx,fy,z-d/2-.2,false);
     box(.08,wh+.2,.12,curbMat,wx-ww/2,fy,z-d/2-.25,false);
     box(.08,wh+.2,.12,curbMat,wx+ww/2,fy,z-d/2-.25,false);
     if(Math.random()>.42){
       box(2.35,.14,1.05,concrete,wx,fy-1.05,z-d/2-.55,false);
       box(2.35,.75,.07,darkMetal,wx,fy-.62,z-d/2-1.04,false);
       for(let rail=-1;rail<=1;rail++)box(.035,.72,.04,curbMat,wx+rail*.72,fy-.62,z-d/2-1.08,false);
     }
   }
   // horizontal floor slab and facade columns
   box(w+.15,.13,.35,concrete,x,fy-1.45,z-d/2-.04,false);
 }
 for(const cx of [-w/2+1,w/2-1])box(.28,h,.3,curbMat,x+cx,h/2,z-d/2-.2,false);
 // ground-floor shopfront
 box(w*.72,2.7,.18,glassMat,x,1.65,z-d/2-.2,false);
 box(w*.74,.48,.25,mat(0x273b43,.5,.25),x,3.15,z-d/2-.25,false);
}
// road-side street lamps with actual point lights
for(let z=-500;z<=500;z+=34){
 const pole=mat(0x242b2d,.45,.7);box(.16,7.5,.16,pole,-8.6,3.75,z,false);
 const arm=box(2.1,.12,.12,pole,-7.65,7.35,z,false);arm.rotation.z=-.12;
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),new THREE.MeshStandardMaterial({color:0xffd39a,emissive:0xffa34d,emissiveIntensity:2.4}));bulb.position.set(-6.65,7.15,z);scene.add(bulb);
 if(Math.abs(z)<160){const light=new THREE.PointLight(0xffb66e,18,18,2);light.position.set(-6.7,6.9,z);scene.add(light)}
}
// Palm trees along promenade, instanced for performance
const palmTrunkGeo=new THREE.CylinderGeometry(.18,.3,5.5,7), palmCrownGeo=new THREE.ConeGeometry(2.1,1.1,7);
const palmTrunks=new THREE.InstancedMesh(palmTrunkGeo,trunkMat,70), palmCrowns=new THREE.InstancedMesh(palmCrownGeo,palmLeaf,70);
const dummy=new THREE.Object3D();for(let i=0;i<70;i++){const z=-510+i*14.7;dummy.position.set(-13.1,2.75,z);dummy.rotation.z=-.08+Math.random()*.16;dummy.updateMatrix();palmTrunks.setMatrixAt(i,dummy.matrix);dummy.position.set(-13.1,5.55,z);dummy.rotation.set(0,Math.random()*6.28,0);dummy.scale.set(1.2,1,1.2);dummy.updateMatrix();palmCrowns.setMatrixAt(i,dummy.matrix)}
palmTrunks.castShadow=palmCrowns.castShadow=true;scene.add(palmTrunks,palmCrowns);
// traffic: compact instanced parked/flowing Indian cars, taxis and a bus
const trafficMeshes=[];
function makeTraffic(x,z,color,type='car'){
 const g=new THREE.Group();const bodyMat=mat(color,.3,.45,{clearcoat:.65});
 const length=type==='bus'?10:type==='taxi'?4.3:4.6,width=type==='bus'?2.5:1.85,height=type==='bus'?3.1:1.35;
 const body=new THREE.Mesh(new THREE.BoxGeometry(width,height,length),bodyMat);body.position.y=height/2+.35;body.castShadow=true;g.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(width*.82,height*.72,length*.42),glassMat);cabin.position.set(0,height+.05,-.15);g.add(cabin);
 for(const side of [-1,1])for(const zz of [-length*.3,length*.3]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),mat(0x080a0c,.95));wheel.rotation.z=Math.PI/2;wheel.position.set(side*(width/2),.38,zz);g.add(wheel)}
 g.position.set(x,0,z);scene.add(g);trafficMeshes.push({g,z,speed:2+Math.random()*5,baseX:x});return g;
}
for(let i=0;i<36;i++){const z=-490+i*28;makeTraffic(i%2?4.8:-4.8,z,i%5===0?0xe2c23b:[0xb9c2c5,0x293d56,0x8e3027,0xe4e1d9][i%4],i%9===0?'bus':i%5===0?'taxi':'car')}
// tiny stylised walkers and seated promenade visitors
const skin=mat(0x9b684c,.9), clothes=[0x315b78,0x9b4938,0xd1b98c,0x303b3d].map(c=>mat(c,.8));
const people=[];
for(let i=0;i<54;i++){const g=new THREE.Group();const shirt=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.75,3,6),clothes[i%clothes.length]);shirt.position.y=1.15;g.add(shirt);const head=new THREE.Mesh(new THREE.SphereGeometry(.22,8,7),skin);head.position.y=1.85;g.add(head);for(const sx of [-.16,.16]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.65,6),darkMetal);leg.position.set(sx,.43,0);g.add(leg)}g.position.set(-11+Math.random()*2,0,-490+Math.random()*980);scene.add(g);people.push({g,phase:Math.random()*6.28})}
// chai stall, awning, counter and sign
box(3.8,2.2,2.8,mat(0x3c3028,.9),13,1.1,8);box(4.5,.22,3.5,mat(0x9b3e29,.7),13,2.35,8);
box(4.6,.12,3.6,mat(0xd4a15c,.75),13,2.52,8);box(3.5,.12,.1,mat(0xffd28c,.4,.1,{emissive:0x8a4c19,emissiveIntensity:.6}),13,2.9,6.55,false);
// small fishing boats on the water
for(let i=0;i<5;i++){const z=-180+i*88;const boat=box(2.7,.45,7,mat(i%2?0x8a4b2d:0xd0c4a6,.55),-35-i*8,-.05,z);boat.rotation.y=(i%2?.12:-.16);box(.12,4,.12,mat(0x4a3b2b),-35-i*8,2,z);const sail=new THREE.Mesh(new THREE.ConeGeometry(1.7,3.2,3),mat(0xd8d4c7,.8));sail.position.set(-35-i*8,3.6,z);sail.rotation.z=.12;scene.add(sail)}
// Rain particle field, fine mist and low wave foam
const rainCount=1700,rainPos=new Float32Array(rainCount*3);for(let i=0;i<rainCount;i++){rainPos[i*3]=(Math.random()-.5)*150;rainPos[i*3+1]=Math.random()*55;rainPos[i*3+2]=(Math.random()-.5)*180}
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xa9c6d5,size:.075,transparent:true,opacity:.42,depthWrite:false}));scene.add(rain);
const mist=new THREE.Mesh(new THREE.PlaneGeometry(180,16),new THREE.MeshBasicMaterial({color:0x9aaeb1,transparent:true,opacity:.1,depthWrite:false}));mist.position.set(-34,3,0);mist.rotation.y=Math.PI/2;scene.add(mist);
const foamMat=new THREE.MeshBasicMaterial({color:0x9bbfc1,transparent:true,opacity:.23});
const foam=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1100),foamMat);foam.rotation.x=-Math.PI/2;foam.position.set(-17.2,.12,0);scene.add(foam);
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
 // animated sea swell and rain field
 const wp=waterGeo.attributes.position;
 for(let i=0;i<wp.count;i++){const x=waterBase[i*3],z=waterBase[i*3+2];wp.array[i*3+1]=waterBase[i*3+1]+Math.sin(z*.045+clock.elapsedTime*1.35)*.12+Math.cos(x*.07+clock.elapsedTime)*.055}
 wp.needsUpdate=true;waterGeo.computeVertexNormals();
 const rp=rainGeo.attributes.position;
 for(let i=0;i<rainCount;i++){rp.array[i*3+1]-=dt*24;if(rp.array[i*3+1]<0){rp.array[i*3+1]=45;rp.array[i*3]=car.position.x+(Math.random()-.5)*100;rp.array[i*3+2]=car.position.z+(Math.random()-.5)*120}}
 rp.needsUpdate=true;rain.position.set(car.position.x,0,car.position.z);
 for(const t of trafficMeshes){t.g.position.z+=t.speed*dt;if(t.g.position.z>car.position.z+90)t.g.position.z=car.position.z-520}
 for(const p of people){p.phase+=dt*1.4;p.g.position.z+=Math.sin(p.phase)*dt*.16}
 renderer.render(scene,camera);
}
camera.position.set(0,6,-11);camera.lookAt(0,1,0);animate();
setTimeout(()=>{const loader=document.querySelector('#loading');loader.style.opacity='0';setTimeout(()=>loader.remove(),550)},700);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
