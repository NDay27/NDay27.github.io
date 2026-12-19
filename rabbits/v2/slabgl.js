// live 3D slab: the Blender GLB in three.js; drag to spin, scroll turns it; image sequence stays as the fallback
import * as THREE from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const box=document.getElementById('slab3d'),img=document.getElementById('s3img');
const cv=document.createElement('canvas');cv.className='s3gl';cv.setAttribute('aria-hidden','true');box.appendChild(cv);
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.AgXToneMapping||THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(24,2/3,.1,100);cam.position.set(0,.05,19);
const piv=new THREE.Group();scene.add(piv);
new GLTFLoader().load('slab.glb',g=>{const m=g.scene;m.traverse(o=>{if(o.isMesh&&o.name.startsWith('shell')){o.material=new THREE.MeshPhysicalMaterial({color:0xeef3ff,roughness:.02,metalness:0,transparent:true,opacity:.16,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:2.2,depthWrite:false});o.renderOrder=2}});
 piv.add(m);box.classList.add('gl');size();go()});
let rot=0,tr=0,drag=null,spin=0,raf=0;
function size(){const r=box.getBoundingClientRect();R.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.updateProjectionMatrix()}
function scrollT(){const r=box.getBoundingClientRect(),vh=innerHeight;let p=(vh-r.top)/(vh+r.height);return (Math.min(1,Math.max(0,p))-.5)*1.5}
function tick(){raf=0;if(!drag){tr=scrollT()+spin;spin*=.985}rot+=(tr-rot)*.1;piv.rotation.set(.1-.07*Math.abs(Math.sin(rot)),rot,0);R.render(scene,cam);
 if(drag||Math.abs(tr-rot)>.001||Math.abs(spin)>.002)raf=requestAnimationFrame(tick)}
function go(){if(!raf)raf=requestAnimationFrame(tick)}
addEventListener('scroll',go,{passive:true});addEventListener('resize',()=>{size();go()});
box.addEventListener('pointerdown',e=>{drag={x:e.clientX,b:tr};box.setPointerCapture(e.pointerId);go()});
box.addEventListener('pointermove',e=>{if(!drag)return;tr=drag.b+(e.clientX-drag.x)/90;go()});
const up=()=>{if(!drag)return;spin=tr-scrollT();drag=null;go()};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
