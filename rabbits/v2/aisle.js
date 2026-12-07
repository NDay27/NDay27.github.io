// 3D showroom: things from Rabbit's real photos turned into 3D (Higgsfield photo-to-3D), one per thing the shop does.
// Scroll moves the camera pedestal to pedestal and turns each piece; the walk-in film above already covers the rooms.
import * as THREE from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const sec=document.getElementById('aisle'),cv=document.getElementById('acv'),cap=document.getElementById('acap');
const STOPS=[
 {t:'Off the wall',s:'Buy · sell · trade',glb:'3d/jersey.glb',fb:'3d/jersey.webp'},
 {t:'The bunny',s:'Family friendly · kids welcome',glb:'3d/bunny.glb',fb:'3d/bunny.webp'},
 {t:'Your collection',s:'We buy football, basketball, baseball, Pokémon',stack:['../img/binders-600.webp','../img/boxes-600.webp','../img/corner-600.webp','../img/supplies-600.webp']}];
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0e0b0a);scene.fog=new THREE.Fog(0x0e0b0a,7,22);
const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(42,1,.1,60);
scene.add(new THREE.HemisphereLight(0xfff1e0,0x1a0f0c,.6));
const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,20),new THREE.MeshStandardMaterial({color:0x17110f,roughness:.3,metalness:.25}));
floor.rotation.x=-Math.PI/2;floor.position.set(6,-1.2,0);scene.add(floor);
const GAP=4.6,items=[],gl=new GLTFLoader(),tl=new THREE.TextureLoader();
function fitTo(o,h){const b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
 const k=h/Math.max(sz.y,sz.x*.8,.001);o.scale.setScalar(k);o.position.sub(c.multiplyScalar(k));o.position.y+=0}
STOPS.forEach((s,i)=>{
 const g=new THREE.Group();g.position.set(i*GAP,0,0);scene.add(g);
 // pedestal with a red lip and a pool of light
 const ped=new THREE.Mesh(new THREE.CylinderGeometry(.95,1.05,.5,48),new THREE.MeshStandardMaterial({color:0x221a17,roughness:.4,metalness:.3}));ped.position.y=-.95;g.add(ped);
 const lip=new THREE.Mesh(new THREE.TorusGeometry(.96,.025,8,64),new THREE.MeshBasicMaterial({color:0xc8202a}));lip.rotation.x=Math.PI/2;lip.position.y=-.7;g.add(lip);
 const sp=new THREE.SpotLight(0xffe2bf,38,9,.42,.55,1.4);sp.position.set(0,4.2,1.6);sp.target.position.set(0,-.2,0);g.add(sp,sp.target);
 const spin=new THREE.Group();spin.position.y=.35;g.add(spin);
 const it={g,spin,s};items.push(it);
 if(s.glb){gl.load(s.glb,m=>{const o=m.scene;fitTo(o,2);spin.add(o)},undefined,()=>{
   tl.load(s.fb,t=>{t.colorSpace=THREE.SRGBColorSpace;const a=t.image.width/t.image.height;spin.add(new THREE.Mesh(new THREE.PlaneGeometry(1.8*a,1.8),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide})))})})}
 else s.stack.forEach((u,j)=>{const t=tl.load(u);t.colorSpace=THREE.SRGBColorSpace;
   const card=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.4,.025),(e=>[e,e,e,e,new THREE.MeshStandardMaterial({map:t,roughness:.35}),e])(new THREE.MeshStandardMaterial({color:0xf2ece2,roughness:.6})));
   card.position.set((j-1.5)*.32,(j-1.5)*.05,-j*.04);card.rotation.z=(j-1.5)*.16;spin.add(card)});
});
let tp=0,p=0,mx=0,sx=0,vis=false,last=-1;
function size(){const r=cv.getBoundingClientRect();R.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.updateProjectionMatrix()}
function onScroll(){const r=sec.getBoundingClientRect(),run=sec.offsetHeight-innerHeight;tp=Math.min(1,Math.max(0,-r.top/run))}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{size();onScroll()});
sec.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mx=e.clientX/innerWidth-.5});
new IntersectionObserver(e=>{vis=e[0].isIntersecting},{rootMargin:'100px'}).observe(sec);
const N=STOPS.length;
function frame(){requestAnimationFrame(frame);if(!vis)return;
 p+=(tp-p)*.08;sx+=(mx-sx)*.06;
 const x=p*(N-1)*GAP,k=Math.round(p*(N-1)),nw=cam.aspect<.8,d=nw?7.6:6.2;
 cam.position.set(x+sx*1.2,.9,d);cam.lookAt(x,.05,0);
 items.forEach((o,j)=>{o.spin.rotation.y=(p*(N-1)-j)*2.4+sx*.6;o.spin.position.y=.35+Math.sin(performance.now()/1300+j)*.05});
 if(k!==last){last=k;cap.innerHTML='<b>'+String(k+1).padStart(2,'0')+' · '+STOPS[k].t+'</b><span>'+STOPS[k].s+'</span>'}
 R.render(scene,cam)}
size();onScroll();p=tp;frame();sec.classList.add('live');
