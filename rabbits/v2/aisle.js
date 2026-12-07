// 3D aisle: the shop's real photos and clips hung as slabs along a dark aisle; scroll flies the camera through.
import * as THREE from 'three';
const sec=document.getElementById('aisle'),cv=document.getElementById('acv'),cap=document.getElementById('acap');
const STOPS=[
 ['Main Street','f/000.webp','../m/front.mp4',.5625],['The Case','../m/case.webp','../m/case.mp4',.5625],
 ['The Wall of Wax','../m/wall.webp','../m/wall.mp4',.5625],['The Binders','../m/p-binders.webp','../m/p-binders.mp4',.75],
 ['Collectibles','../m/p-boxes.webp','../m/p-boxes.mp4',.75],['The Pegboard','../m/p-pegboard.webp','../m/p-pegboard.mp4',.75],
 ['Supplies','../m/p-supplies.webp','../m/p-supplies.mp4',.75],['The Table','../m/tables.webp','../m/tables.mp4',.5625],
 ['The Counter','../m/p-register.webp','../m/p-register.mp4',.75]];
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0e0b0a);scene.fog=new THREE.Fog(0x0e0b0a,6,26);
const cam=new THREE.PerspectiveCamera(52,1,.1,60);
scene.add(new THREE.HemisphereLight(0xfff1e0,0x1a0f0c,.9));
const key=new THREE.PointLight(0xffd7a8,40,14,1.6);scene.add(key);
// floor: glossy dark boards with a red runner
const floor=new THREE.Mesh(new THREE.PlaneGeometry(14,80),new THREE.MeshStandardMaterial({color:0x1c1512,roughness:.35,metalness:.2}));
floor.rotation.x=-Math.PI/2;floor.position.set(0,-1.6,-34);scene.add(floor);
const run=new THREE.Mesh(new THREE.PlaneGeometry(1.4,80),new THREE.MeshStandardMaterial({color:0x8e161d,roughness:.8}));
run.rotation.x=-Math.PI/2;run.position.set(0,-1.59,-34);scene.add(run);
const GAP=4.2,tl=new THREE.TextureLoader(),slabs=[],gH=2.6;
function label(n,t){const c=document.createElement('canvas');c.width=512;c.height=120;const x=c.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,512,120);x.strokeStyle='#c8202a';x.lineWidth=10;x.strokeRect(5,5,502,110);
 x.fillStyle='#c8202a';x.font='700 26px "JetBrains Mono",monospace';x.fillText("RABBIT'S · STOP "+String(n).padStart(2,'0'),24,44);
 x.fillStyle='#151312';x.font='800 46px "Big Shoulders Display",Impact,sans-serif';x.fillText(t.toUpperCase(),24,98);
 x.fillStyle='#c8202a';x.font='800 54px Impact,sans-serif';x.textAlign='right';x.fillText('10',492,96);
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;return tx}
STOPS.forEach((s,i)=>{
 const side=i%2?1:-1,g=new THREE.Group(),w=gH*.75;
 g.position.set(side*1.55,0,-i*GAP-3);g.rotation.y=-side*.42;
 // acrylic shell
 const shell=new THREE.Mesh(new THREE.BoxGeometry(w+.34,gH+1.05,.12),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.06,metalness:0,transmission:.92,thickness:.3,ior:1.49,clearcoat:1,transparent:true,opacity:.55}));
 shell.position.y=.27;g.add(shell);
 const tex=tl.load(s[1],t=>{fit(t,s[3])});tex.colorSpace=THREE.SRGBColorSpace;
 const ph=new THREE.Mesh(new THREE.PlaneGeometry(w,gH),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));ph.position.z=.07;g.add(ph);
 const lb=new THREE.Mesh(new THREE.PlaneGeometry(w+.14,(w+.14)*120/512),new THREE.MeshBasicMaterial({map:label(i+1,s[0]),toneMapped:false}));
 lb.position.set(0,gH/2+.36,.07);g.add(lb);
 const glow=new THREE.Mesh(new THREE.PlaneGeometry(w*1.9,.9),new THREE.MeshBasicMaterial({color:0xc8202a,transparent:true,opacity:.22,depthWrite:false}));
 glow.rotation.x=-Math.PI/2;glow.position.set(0,-1.58,.6);g.add(glow);
 scene.add(g);slabs.push({g,ph,s,img:tex,vid:null});
});
// photo is 3:4 (w/h .75); a 9:16 clip/photo gets cropped to fill
function fit(t,a){const want=.75;if(Math.abs(a-want)<.01){t.repeat.set(1,1);t.offset.set(0,0);return}
 if(a<want){const r=a/want;t.repeat.set(1,r);t.offset.set(0,(1-r)/2)}else{const r=want/a;t.repeat.set(r,1);t.offset.set((1-r)/2,0)}}
function play(k,on){const o=slabs[k];if(!o)return;
 if(on&&!o.vid){const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.crossOrigin='anonymous';v.src=o.s[2];
  const vt=new THREE.VideoTexture(v);vt.colorSpace=THREE.SRGBColorSpace;fit(vt,o.s[3]);
  v.addEventListener('playing',()=>{o.ph.material.map=vt;o.ph.material.needsUpdate=true},{once:true});v.play().catch(()=>{});o.vid=v;o.vt=vt}
 else if(!on&&o.vid){o.vid.pause();o.ph.material.map=o.img;o.ph.material.needsUpdate=true;o.vid.removeAttribute('src');o.vid.load();o.vt.dispose();o.vid=null}}
let tp=0,p=0,mx=0,my=0,sx=0,sy=0,vis=false,last=-1;
function size(){const r=cv.getBoundingClientRect();R.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.fov=cam.aspect<.8?68:52;cam.updateProjectionMatrix()}
function onScroll(){const r=sec.getBoundingClientRect(),run=sec.offsetHeight-innerHeight;tp=Math.min(1,Math.max(0,-r.top/run))}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{size();onScroll()});
sec.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(!vis)slabs.forEach((_,k)=>play(k,false))},{rootMargin:'100px'}).observe(sec);
const END=(STOPS.length-1)*GAP+3;
function frame(){requestAnimationFrame(frame);if(!vis)return;
 p+=(tp-p)*.075;sx+=(mx-sx)*.06;sy+=(my-sy)*.06;
 const z=2.4-p*(END+.2),k=Math.min(STOPS.length-1,Math.max(0,Math.round((2.4-z-3+1.2)/GAP)));
 const sway=Math.sin(p*Math.PI*STOPS.length)*.35;
 const nw=cam.aspect<.8;cam.position.set((nw?sway*.4:sway)+sx*.9,.15-sy*.4+Math.sin(p*40)*.015,z+(nw?1.7:0));
 const tgt=slabs[k].g.position;cam.lookAt(tgt.x*(nw?.75:.55)+sx*.6,.1,z-4.5);
 key.position.set(cam.position.x,1.8,z-2.2);
 slabs.forEach((o,j)=>{const d=Math.abs(j-k);o.g.rotation.y=-(j%2?1:-1)*(d===0?.18:.42);o.g.position.y=Math.sin(performance.now()/1400+j)*.04})
 if(k!==last){last=k;cap.querySelector('b').textContent=String(k+1).padStart(2,'0')+' · '+STOPS[k][0];
  slabs.forEach((_,j)=>play(j,Math.abs(j-k)<=1&&!navigator.connection?.saveData))}
 R.render(scene,cam)}
size();onScroll();p=tp;frame();sec.classList.add('live');
