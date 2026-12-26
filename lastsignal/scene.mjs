import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

const w=innerWidth,h=innerHeight;const scene=new T.Scene();scene.background=new T.Color(0x02050a);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.setSize(w,h);renderer.setPixelRatio(1);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;document.body.appendChild(renderer.domElement);
const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.08).texture;scene.environmentIntensity=.32;
const camera=new T.PerspectiveCamera(54,w/h,.05,260);
const P=(color,metalness=.6,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness});
const dark=P(0x202c38,.68,.46), steel=P(0x697b87,.8,.33), panel=P(0x354956,.62,.55), black=P(0x11161a,.15,.78), ceramic=P(0xb2b8ab,.28,.5), rust=P(0x8e482b,.35,.56);
const em=(c,s=2)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:s,roughness:.5});
const cyan=em(0x6abedd,2.1), amber=em(0xff631e,3.8), red=em(0xe12913,3.6), green=em(0x50f1c6,2.3), warm=em(0xffc28a,2.1), white=em(0xd0e7f2,1.3);
const load=new T.TextureLoader();const [diff,nor,rough]=await Promise.all(['diff','nor_gl','rough'].map(x=>load.loadAsync('assets/'+x+'.jpg')));
diff.colorSpace=T.SRGBColorSpace;for(const x of [diff,nor,rough]){x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(3,3);x.anisotropy=4}
const metal=new T.MeshStandardMaterial({map:diff,normalMap:nor,roughnessMap:rough,normalScale:new T.Vector2(.23,.23),metalness:.32,color:0x78838b});
let seed=31249;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const box=(x,y,z,a,b,c,m,p=scene)=>{const o=new T.Mesh(new T.BoxGeometry(a,b,c),m);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o};
const cyl=(x,y,z,r,rr,l,m,p=scene,n=28)=>{let o=new T.Mesh(new T.CylinderGeometry(r,rr,l,n),m);o.position.set(x,y,z);p.add(o);return o};
const ring=(x,y,z,r,th,m,p=scene,rx=0)=>{let o=new T.Mesh(new T.TorusGeometry(r,th,10,64),m);o.rotation.x=rx;o.position.set(x,y,z);p.add(o);return o};
const ball=(x,y,z,sx,sy,sz,m,p=scene)=>{const o=new T.Mesh(new T.SphereGeometry(1,32,20),m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);p.add(o);return o};
const pipe=(points,r,m,p=scene)=>{let c=new T.CatmullRomCurve3(points.map(x=>new T.Vector3(...x)));let o=new T.Mesh(new T.TubeGeometry(c,32,r,8,false),m);p.add(o);return o};
const group=(x=0,y=0,z=0,p=scene)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o};
function dir(c,i,x,y,z){const o=new T.DirectionalLight(c,i);o.position.set(x,y,z);scene.add(o);return o}
function light(c,i,x,y,z,dist){const o=new T.PointLight(c,i,dist,2);o.position.set(x,y,z);scene.add(o);return o}
scene.add(new T.HemisphereLight(0xb9dcec,0x23170e,.32));const sun=dir(0xb6d9fc,1.05,-8,12,-16);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-8;sun.shadow.camera.right=8;sun.shadow.camera.top=13;sun.shadow.camera.bottom=-13;sun.shadow.bias=-.0003;sun.shadow.normalBias=.025;sun.target.position.set(0,0,3);scene.add(sun.target);const fill=dir(0xe19a70,.22,8,2,17);
const lamp=light(0xff6327,12,0,3.2,12,11);const actorKey=light(0xe3f0ff,10,1.5,2.9,5,7);const consoleLight=light(0x47d9fe,10,-1,2,-6.8,6);
const fireLight=light(0xff6b1a,0,0,1.4,13.7,12);const beaconLight=light(0x50ffe1,0,0,2.5,-7.8,7);
const interior=group(), corridor=group(0,0,0,interior), observ=group(0,0,0,interior);
box(0,-.17,8,7.3,.32,16,metal,corridor);box(0,4.35,8,7.4,.32,16,panel,corridor);
box(0,2.1,16,7.3,4.4,.35,dark,corridor);
box(0,1.90,15.78,3.55,3.8,.22,steel,corridor);box(0,1.84,15.60,2.97,3.44,.15,panel,corridor);box(0,1.84,15.48,.06,3.44,.035,amber,corridor);
for(let s of [-1,1]){box(s*1.35,1.87,15.42,.10,3.15,.04,red,corridor);for(let j=0;j<7;j++)box(s*.68,.48+j*.40,15.45,1.08,.06,.04,black,corridor)}

for(let s of [-1,1]){
 box(s*3.65,2.1,8,.35,4.25,16,metal,corridor);
 box(s*2.85,.08,8,1.2,.15,16,dark,corridor);
 box(s*2.15,.016,8,.045,.03,16,amber,corridor);
 for(let i=0;i<8;i++){
   let z=1.0+i*2.03;
   let pillar=box(s*3.28,2.08,z,.40,4.12,.32,steel,corridor);
   box(s*3.06,2.1,z,.06,3.78,.17,black,corridor);
   box(s*3.02,3.35,z,.05,.80,.08,i%2?amber:cyan,corridor);
   box(s*3.37,2.05,z+.98,.16,2.5,1.5,panel,corridor);
   box(s*3.25,2.54,z+.98,.10,.95,1.20,black,corridor);
   for(let j=0;j<4;j++)box(s*3.18,2.27+j*.14,z+.98,.07,.045,1.12,steel,corridor);
   box(s*3.25,.78,z+.98,.15,.30,1.46,steel,corridor);
   box(0,4.01,z,6.52,.25,.30,steel,corridor);
   box(s*1.65,3.84,z+1,.15,.07,1.50,i%2?warm:white,corridor);
   box(s*.58,.004,z+.95,.05,.017,1.2,steel,corridor);
   for(let j=0;j<3;j++){let v=cyl(s*3.03,.39+j*1.38,z,.045,.045,.05,black,corridor,6);v.rotation.z=Math.PI/2}
 }
 for(let k=0;k<3;k++)pipe([[s*(2.85+k*.14),3.7,15.6],[s*(2.85+k*.14),3.7,9],[s*(2.85+k*.14),3.7,1],[s*(3.25+k*.09),3.32,.2]],.052,steel,corridor);
}
const door=group(0,0,0,interior);
box(-2.51,2,0,2.2,4.1,.60,steel,door);box(2.51,2,0,2.2,4.1,.60,steel,door);box(0,3.73,0,3.1,.76,.62,panel,door);
for(let s of [-1,1]){box(s*1.48,1.70,.05,.18,3.3,.68,black,door);box(s*1.58,1.68,-.36,.06,2.75,.035,amber,door)}
const dl=group(-2.8,0,0,door),dr=group(2.8,0,0,door);
for(let [s,g] of [[-1,dl],[1,dr]]){
 box(0,1.65,0,1.48,3.3,.32,panel,g);box(0,1.65,-.19,1.32,2.9,.05,steel,g);
 box(-s*.62,1.65,-.23,.07,3,.04,amber,g);
 for(let j=0;j<7;j++){let p=box(0,.35+j*.36,-.23,1.02,.04,.04,black,g);p.rotation.z=s*.12}
}
const glyphs={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,18,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],4:[2,6,10,18,31,2,2],'/':[1,1,2,4,8,16,16]};
function pixelText(ctx,str,cy,scale){let x=512-str.length*6*scale/2;for(let ch of str){let a=glyphs[ch]||[];for(let y=0;y<7;y++)for(let k=0;k<5;k++)if((a[y]||0)&(1<<(4-k)))ctx.fillRect(x+k*scale,cy+y*scale,scale*.88,scale*.88);x+=scale*6}}
function display(text,sub,wid=1.4,base='#10262d',color='#8afce1'){
 const c=document.createElement('canvas');c.width=1024;c.height=384;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,1024,384);g.strokeStyle=color;g.lineWidth=7;g.strokeRect(14,14,996,356);g.fillStyle=color;pixelText(g,text,70,12);pixelText(g,sub,205,5);
 for(let i=0;i<30;i++){g.fillStyle=i%3?'#1c6b71':color;g.fillRect(36+i*32,320,22,12)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(wid,wid*.375),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
}
let label=display('AIRLOCK 04','PRESSURE / ISOLATION',1.45,'#201715','#ffad61');label.position.set(0,3.63,-.34);label.rotation.y=Math.PI;door.add(label);
box(0,-.17,-4.36,8.4,.32,8.8,metal,observ);box(0,4.35,-4.36,8.4,.32,8.8,panel,observ);
for(let s of [-1,1]){
 box(s*4.05,2.1,-4.4,.35,4.2,8.6,metal,observ);
 for(let k=0;k<4;k++){let z=-1.03-k*2.1;box(s*3.83,2.12,z,.48,4.1,.29,steel,observ);box(s*3.55,3.5,z,.04,.70,.18,cyan,observ);box(s*2.86,3.94,z,.18,.07,1.67,cyan,observ);box(0,4.10,z,7.4,.20,.27,steel,observ)}
 box(s*3.05,.60,-5.7,1.3,1.12,3.9,panel,observ);box(s*3.05,1.19,-5.7,1.3,.11,3.9,black,observ);box(s*3.0,1.26,-5.7,1.18,.06,3.55,steel,observ);
}
const wndZ=-8.5;
box(0,.40,wndZ,8.3,.8,.36,steel,observ);box(0,4.05,wndZ,8.3,.68,.36,steel,observ);
for(let x of [-3.88,-1.34,1.34,3.88]){let p=box(x,2.22,wndZ,.20,3.3,.40,steel,observ);p.rotation.z=x*.045}
let glass=new T.Mesh(new T.PlaneGeometry(7.7,3.15),new T.MeshBasicMaterial({color:0x4ca3ba,transparent:true,opacity:.028,side:T.DoubleSide,depthWrite:false}));glass.position.set(0,2.25,wndZ);observ.add(glass);
const console=group(.85,0,-6.85,observ);box(0,.52,0,1.1,1.02,.56,dark,console);box(0,1.1,0,1.24,.15,.70,steel,console);
const screenA=display('NO SIGNAL','TRANSMITTER / SEARCHING',1.07,'#201315','#ff8258');const screenB=display('SIGNAL FOUND','RESCUE CRAFT / 01',1.07,'#10252b','#a1fff1');
for(let scr of [screenA,screenB]){scr.position.set(0,1.30,-.018);scr.rotation.x=-Math.PI*.32;console.add(scr)}screenB.visible=false;
for(let i=0;i<7;i++)box(-.41+i*.13,1.184,.26,.055,.018,.05,i===4?green:amber,console);
const beacon=group(0,0,-8.22,observ);box(0,3.43,0,.7,.18,.3,black,beacon);box(0,3.43,.17,.48,.075,.05,green,beacon);

const actor=group(0,0,0,interior);const gltf=await new GLTFLoader().setKTX2Loader(new KTX2Loader().setTranscoderPath('node_modules/three/examples/jsm/libs/basis/').detectSupport(renderer)).setMeshoptDecoder(MeshoptDecoder).loadAsync('assets/astronaut.glb');const body=gltf.scene;actor.add(body);
let bb=new T.Box3().setFromObject(body),dims=bb.getSize(new T.Vector3()),center=bb.getCenter(new T.Vector3());body.scale.setScalar(1.86/dims.y);body.position.set(-center.x*body.scale.x,-bb.min.y*body.scale.y,-center.z*body.scale.z);
body.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.envMapIntensity=.52;o.material.color.multiplyScalar(.66);o.material.roughness=Math.max(.38,o.material.roughness);}}});
const bones={};body.traverse(o=>{if(o.isBone)bones[o.name]=o});const clips=Object.fromEntries(gltf.animations.map(x=>[x.name,x]));const mixer=new T.AnimationMixer(body);
const actions=Object.fromEntries(Object.entries(clips).map(([k,c])=>[k,mixer.clipAction(c)]));
const rest={};for(const [k,b] of Object.entries(bones))rest[k]=b.quaternion.clone();
const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a);
const qy=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a);
const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a);
function anim(clip,time){for(const a of Object.values(actions))a.stop();let a=actions[clip];a.reset().play();a.time=((time%a.getClip().duration)+a.getClip().duration)%a.getClip().duration;mixer.update(0)}
const V=(x,y,z)=>new T.Vector3(x,y,z);const W=new T.Vector3();
function localP(b){return actor.worldToLocal(b.getWorldPosition(new T.Vector3()))}
function aim(b,child,target){
 const at=b.getWorldPosition(new T.Vector3()),end=child.getWorldPosition(new T.Vector3());
 const dst=actor.localToWorld(target.clone()),from=end.sub(at).normalize(),to=dst.sub(at).normalize();
 if(from.lengthSq()<.5||to.lengthSq()<.5)return;
 const rot=new T.Quaternion().setFromUnitVectors(from,to),global=b.getWorldQuaternion(new T.Quaternion());
 const parent=b.parent.getWorldQuaternion(new T.Quaternion());
 b.quaternion.copy(parent.invert().multiply(rot.multiply(global)));actor.updateMatrixWorld(true);
}
function ik(upper,lower,end,target,pole){
 let A=localP(upper),B=localP(lower),C=localP(end),a=A.distanceTo(B),b=B.distanceTo(C),D=target.clone().sub(A),d=Math.min(a+b-.003,Math.max(Math.abs(a-b)+.003,D.length()));D.normalize();
 const f=(a*a-b*b+d*d)/(2*d);let perp=pole.clone().sub(D.clone().multiplyScalar(pole.dot(D))).normalize();
 let K=A.clone().addScaledVector(D,f).addScaledVector(perp,Math.sqrt(Math.max(0,a*a-f*f)));
 aim(upper,lower,K);aim(lower,end,A.clone().addScaledVector(D,d));
}
function runPose(t,weight){
 // Each stance foot travels backwards at root speed; during swing it arcs forward.
 actor.updateMatrixWorld(true);const ph=t*2.15;
 for(let [side,offset,sign] of [['L',0,1],['R',.5,-1]]){
    let u=(ph+offset)%1,stance=.47,z,y;
    if(u<stance){z=lerp(.32,-.32,u/stance);y=.095}
    else {let a=(u-stance)/(1-stance);z=lerp(-.32,.32,a);y=.095+.21*Math.sin(a*Math.PI)}
    let ankle=bones['foot_'+side],base=localP(ankle),target=base.lerp(V(sign*.155,y,z),weight);
    ik(bones['thigh_'+side],bones['calf_'+side],ankle,target,V(0,0,1));
    let shoulder=localP(bones['upperarm_'+side]),swing=Math.sin(2*Math.PI*(ph+offset));
    let palm=bones['hand_'+side],palmGoal=localP(palm).lerp(shoulder.clone().add(V(sign*.035,-.37,-.36+.72*(.5+.5*swing))),weight);
    ik(bones['upperarm_'+side],bones['forearm_'+side],palm,palmGoal,V(sign*.08,-1,-.32));
 }
}
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;let sg=shadowCanvas.getContext('2d'),sh=sg.createRadialGradient(64,64,5,64,64,64);sh.addColorStop(0,'rgba(0,0,0,.75)');sh.addColorStop(.38,'rgba(0,0,0,.5)');sh.addColorStop(1,'rgba(0,0,0,0)');sg.fillStyle=sh;sg.fillRect(0,0,128,128);
const shadow=new T.Mesh(new T.PlaneGeometry(1.36,1.20),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.008;interior.add(shadow);

// Distant world, real geometry rendered through the observation window and from exterior camera.
const space=group();let stars=new Float32Array(1800*3);for(let i=0;i<1800;i++){let a=rnd()*Math.PI*2,u=rnd()*2-1,r=139;stars[3*i]=Math.sqrt(1-u*u)*Math.cos(a)*r;stars[3*i+1]=u*r;stars[3*i+2]=Math.sqrt(1-u*u)*Math.sin(a)*r}
let starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.BufferAttribute(stars,3));space.add(new T.Points(starGeo,new T.PointsMaterial({color:0xc2d6ee,size:.072,sizeAttenuation:true})));
const planetMat=new T.ShaderMaterial({vertexShader:`varying vec3 vN;varying vec3 vP;varying vec3 vW;void main(){vP=position;vN=normalize(mat3(modelMatrix)*normal);vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 vN;varying vec3 vP;varying vec3 vW;
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n(p)*.52+n(p*2.03)*.26+n(p*4.19)*.13+n(p*8.01)*.07+n(p*17.2)*.02;}
void main(){vec3 p=normalize(vP);float q=fb(p*5.0+vec3(2.,7.,3.));float detail=fb(p*27.);float land=smoothstep(.43,.58,q);vec3 sea=mix(vec3(.015,.058,.10),vec3(.035,.18,.28),detail);vec3 soil=mix(vec3(.17,.13,.09),vec3(.50,.37,.22),detail);vec3 col=mix(sea,soil,land);float cloud=smoothstep(.51,.68,fb(p*10.+vec3(fb(p*4.)*2.5,2.,4.)));col=mix(col,vec3(.68,.76,.77),cloud*.8);float sun=max(0.,dot(normalize(vN),normalize(vec3(-.72,.58,-.38))));float rim=pow(1.-max(0.,dot(normalize(vN),normalize(cameraPosition-vW))),3.3);col*=.08+sun*1.2;col+=vec3(.09,.30,.55)*rim*(.23+sun);gl_FragColor=vec4(col,1.);}`});
const planet=new T.Mesh(new T.SphereGeometry(24,96,64),planetMat);planet.position.set(-12,-13,-57);space.add(planet);
const atmos=new T.Mesh(new T.SphereGeometry(24.28,80,48),new T.ShaderMaterial({transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec3 n;varying vec3 wp;void main(){n=normalize(mat3(modelMatrix)*normal);wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 n;varying vec3 wp;void main(){float v=pow(max(0.,1.-abs(dot(normalize(n),normalize(cameraPosition-wp)))),5.);gl_FragColor=vec4(.11,.40,1.,v*.37);}`}));atmos.position.copy(planet.position);space.add(atmos);

// Original rescue craft: bevel-like hull profile, articulated radiator spars, segmented engine, windows and running lights.
const ship=group(0,0,-21,space);const hull=group(0,0,0,ship);
const hullGeom=new T.LatheGeometry([[0,-2.55],[.23,-2.25],[.52,-1.65],[.66,-.8],[.70,.5],[.57,1.60],[.35,2.12],[0,2.42]].map(p=>new T.Vector2(...p)),48);
const hullMat=new T.MeshStandardMaterial({color:0xc2cbca,map:diff,normalMap:nor,normalScale:new T.Vector2(.12,.12),roughness:.48,metalness:.44});const core=new T.Mesh(hullGeom,hullMat);core.rotation.x=Math.PI/2;hull.add(core);
const cabin=ball(0,.39,-1.03,.52,.27,.68,black,hull);
for(let s of [-1,1]){
 let fin=box(s*.83,.10,-.1,.64,.20,2.65,steel,hull);fin.rotation.y=s*.10;
 for(let j=0;j<7;j++){box(s*.42,.23,-1.39+j*.37,.12,.08,.28,dark,hull);box(s*.64,-.25,-1.27+j*.35,.17,.10,.26,panel,hull)}
 for(let j=0;j<5;j++){box(s*(1.64+j*.12),-.02,.35,.08,.05,1.34,dark,hull)}
 let tank=cyl(s*.79,-.28,.47,.21,.23,1.72,panel,hull);tank.rotation.x=Math.PI/2;
}
for(let j=0;j<9;j++)box(0,.56,-.63+j*.25,.27,.08,.13,j%3===0?rust:steel,hull);

for(let s of [-1,1]){
 const wing=box(s*1.0,-.07,.15,1.40,.17,1.27,steel,hull);wing.rotation.y=s*.18;
 for(let j=0;j<3;j++){let rib=box(s*(.75+j*.24),.03,.17,.035,.038,1.0,black,hull);rib.rotation.y=s*.18}
 const pod=group(s*1.49,-.02,.75,hull);const podc=cyl(0,0,0,.28,.37,1.62,ceramic,pod);podc.rotation.x=Math.PI/2;
 let nozzle=cyl(0,0,1.04,.24,.31,.32,steel,pod);nozzle.rotation.x=Math.PI/2;ring(0,0,1.27,.20,.038,cyan,pod);
 ball(0,0,1.41,.18,.18,.18,cyan,pod);
 box(s*1.88,.04,.2,.11,.08,.28,s===1?red:green,hull);
 for(let j=0;j<4;j++)box(s*.34,.40,-.7+j*.26,.08,.07,.13,white,hull);
}
for(let j=0;j<5;j++)ring(0,0,.75+j*.19,.56,.035,steel,hull);
box(0,-.67,.2,.25,.12,1.5,rust,hull);box(0,.68,.5,.13,.08,.6,amber,hull);
const signalMat=new T.SpriteMaterial({map:null,color:0x68ffd4,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const gc=document.createElement('canvas');gc.width=gc.height=128;let gg=gc.getContext('2d'),grad=gg.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(255,255,255,1)');grad.addColorStop(.09,'rgba(255,255,255,.7)');grad.addColorStop(.3,'rgba(255,255,255,.14)');grad.addColorStop(1,'rgba(255,255,255,0)');gg.fillStyle=grad;gg.fillRect(0,0,128,128);let glowTex=new T.CanvasTexture(gc);signalMat.map=glowTex;
let signal=new T.Sprite(signalMat);signal.position.set(0,.70,-1.30);signal.scale.set(2,2,1);ship.add(signal);
let thrusters=[];for(let s of [-1,1]){const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0x72baff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.75}));sp.position.set(s*1.49,-.02,2.19);sp.scale.set(1.2,1.2,1);ship.add(sp);thrusters.push(sp)}
// External station hull, with observation port and ribbed solar radiator structures.
const exterior=group(0,0,0,space);
for(let s of [-1,1]){box(s*4.45,2,2,1.1,5.1,23,steel,exterior);for(let i=0;i<9;i++){box(s*5.0,2,12-i*2.6,.18,5.3,.45,dark,exterior);box(s*5.0,3.8,12-i*2.6,.23,.09,1.5,cyan,exterior)}}
box(0,4.7,3,10.3,1,23,metal,exterior);box(0,-.75,3,10.1,1.1,23,metal,exterior);box(0,4.55,-8.8,10.3,.65,.82,steel,exterior);box(0,-.25,-8.8,10.3,.65,.82,steel,exterior);for(let x of [-4.3,-1.34,1.34,4.3])box(x,2.1,-8.83,.38,4.4,.8,steel,exterior);
for(let s of [-1,1]){let solar=group(s*9.0,2.1,-3,exterior);box(-s*2.8,0,0,5.4,.15,.3,steel,solar);box(0,0,0,5.2,.14,8.9,black,solar);for(let x=0;x<5;x++)for(let z=0;z<12;z++)box(-2.1+x*1.05,.085,-4.0+z*.73,.94,.045,.65,P(0x29466b,.64,.34),solar)}

// Ballistic debris/sparks and expanding smoke cards. No frame interpolation or generated images.
const debrisN=65, debris=new T.InstancedMesh(new T.IcosahedronGeometry(.12,0),steel,debrisN);interior.add(debris);const dData=Array.from({length:debrisN},()=>({x:(rnd()-.5)*3,y:.6+rnd()*2.2,z:12.9+rnd()*.8,vx:(rnd()-.5)*4,vy:1+rnd()*3,vz:-1-rnd()*4,s:.3+rnd()*.8,rx:rnd()*5,rz:rnd()*5,delay:rnd()*.35}));const dummy=new T.Object3D();
const sparkN=190,sparkPos=new Float32Array(sparkN*3),sparkGeo=new T.BufferGeometry();sparkGeo.setAttribute('position',new T.BufferAttribute(sparkPos,3));const sparks=new T.Points(sparkGeo,new T.PointsMaterial({color:0xff9f3f,size:.041,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));interior.add(sparks);
const spData=Array.from({length:sparkN},()=>({x:(rnd()-.5)*3,y:1+rnd()*2,z:13.6,vx:(rnd()-.5)*8,vy:rnd()*6-1,vz:-rnd()*8,delay:rnd()*.32}));
const smokeCanvas=document.createElement('canvas');smokeCanvas.width=smokeCanvas.height=128;let sm=smokeCanvas.getContext('2d');for(let i=0;i<20;i++){let x=40+rnd()*48,y=40+rnd()*48,r=25+rnd()*30;let gr=sm.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(155,146,132,.12)');gr.addColorStop(1,'rgba(130,125,115,0)');sm.fillStyle=gr;sm.fillRect(0,0,128,128)}
const smokeTex=new T.CanvasTexture(smokeCanvas);let smoke=[];for(let i=0;i<14;i++){const sp=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0xc2aaa1,transparent:true,depthWrite:false,opacity:0}));interior.add(sp);smoke.push({sp,x:(rnd()-.5)*3,z:12.7+rnd(),y:.5+rnd()*1.5,d:rnd()*.8})}
let flash=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xff8a30,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));flash.position.set(0,1.5,13.4);interior.add(flash);

const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));const bloom=new UnrealBloomPass(new T.Vector2(w,h),.30,.45,.82);composer.addPass(bloom);
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},time:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform float time;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;vec2 p=(vUv-.5)*vec2(1.35,1.);float v=1.-.30*smoothstep(.14,.83,length(p));float n=fract(sin(dot(gl_FragCoord.xy+floor(time*30.),vec2(12.9898,78.233)))*43758.5453)-.5;c=max(vec3(0.),c*v+n*.0025);gl_FragColor=vec4(c,1.);}`});composer.addPass(grade);composer.addPass(new OutputPass());
const smth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);const lerp=T.MathUtils.lerp;
function position(t){
 if(t<3.65)return [0,10.3-2.85*t];
 if(t<5.15){let v=t-3.65;return [.25*smth(3.65,5.15,t),-.1025-2.85*v+1.00*v*v]}
 return [lerp(.25,.78,smth(5.15,6.60,t)),lerp(-2.13,-6.12,smth(5.15,7.25,t))];
}
window.renderFrame=f=>{
 const t=f/30,[ax,az]=position(t);const speed=t<3.65?2.85:t<5.15?Math.max(0,2.85-2*(t-3.65)):t<7.25?1.7:0;
 actor.position.set(ax,0,az);actor.rotation.y=Math.PI;
 if(t<5.05){
   anim('walk',t*2.15);let stride=1.22;for(const b of ['thigh_L','thigh_R','calf_L','calf_R','upperarm_L','upperarm_R','forearm_L','forearm_R'])if(bones[b]){let cur=bones[b].quaternion.clone();bones[b].quaternion.copy(rest[b]).slerp(cur,stride)}
   actor.rotation.x=.20*(1-smth(4.0,5.05,t));actor.position.y=.025*Math.abs(Math.sin(t*2.15*Math.PI*2));runPose(t,1-smth(3.75,5.05,t));
 }else if(t<7.20){anim('walk',(t-5.05)*1.12);actor.rotation.x=-.025}
 else {anim('look_around',(t-7.2)*.65);actor.rotation.x=0;let hit=smth(7.23,7.64,t)*(1-smth(7.85,8.25,t));actor.updateMatrixWorld(true);if(hit>.001){let hand=bones.hand_R,target=actor.worldToLocal(V(.85+.11,1.235,-6.59));target=localP(hand).lerp(target,hit);ik(bones.upperarm_R,bones.forearm_R,hand,target,V(-.5,-1,0));}if(bones.head)bones.head.quaternion.multiply(qx(-.14*smth(7.81,8.60,t)));}
 actor.updateMatrixWorld(true);shadow.position.set(ax,.012,az+.025);shadow.scale.setScalar(1+.22*Math.abs(Math.sin(t*6.28)));
 const closure=smth(4.28,5.02,t);dl.position.x=lerp(-2.8,-.73,closure);dr.position.x=lerp(2.8,.73,closure);
 const online=smth(7.74,8.13,t);screenA.visible=t<7.86;screenB.visible=t>=7.86;beaconLight.intensity=online*(6+4*Math.sin(t*7)**2);green.emissiveIntensity=1.9+1.8*online;
 const pulse=Math.exp(-((t-.85)**2)/.022);fireLight.intensity=100*pulse+Math.max(0,15*Math.exp(-(t-1.0))*Math.sin(t*20)**2)*(t>.85);flash.material.opacity=pulse*.95+.26*Math.exp(-Math.max(0,t-.86)*2)*(t>.86);flash.scale.setScalar(2.0+5*pulse);lamp.intensity=16*(.35+.65*Math.sin(t*5.3)**2);actorKey.position.set(ax+1.4,2.8,az-1.6);actorKey.intensity=t<5.15?7:4;
 for(let i=0;i<debrisN;i++){let d=dData[i],a=t-.72-d.delay;dummy.scale.setScalar(a<0?.00001:d.s);if(a>=0){let yy=d.y+d.vy*a-4.9*a*a;let hit=(d.vy+Math.sqrt(d.vy*d.vy+19.6*d.y))/9.8;if(a>hit){let b=a-hit;yy=Math.max(.08,.08+Math.abs(d.vy-9.8*hit)*.33*b-4.9*b*b);}dummy.position.set(T.MathUtils.clamp(d.x+d.vx*a,-3.3,3.3),Math.max(.09,yy),Math.max(.6,d.z+d.vz*Math.min(a,2.6)));dummy.rotation.set(d.rx*a,a,d.rz*a)}else dummy.position.set(0,-20,0);dummy.updateMatrix();debris.setMatrixAt(i,dummy.matrix)}debris.instanceMatrix.needsUpdate=true;
 for(let i=0;i<sparkN;i++){let d=spData[i],a=t-.72-d.delay,k=i*3;if(a<0||a>1.45){sparkPos[k]=0;sparkPos[k+1]=-20;sparkPos[k+2]=0}else{sparkPos[k]=d.x+d.vx*a;sparkPos[k+1]=Math.max(.03,d.y+d.vy*a-4.9*a*a);sparkPos[k+2]=d.z+d.vz*a}}sparkGeo.attributes.position.needsUpdate=true;
 for(let s of smoke){let a=t-.72-s.d;s.sp.material.opacity=a<0?0:Math.min(.62,a*.7)*Math.exp(-a*.16);s.sp.position.set(s.x+.22*a,s.y+.33*a,s.z-1.35*a);s.sp.scale.setScalar(1.6+Math.max(0,a)*.85)}
 // craft moves from obscured right into view; light pulses are matched to radio.
 ship.position.set(lerp(9.0,-1.2,smth(6.6,11.8,t)),2.0+ .22*Math.sin(t*.6),lerp(-26,-15.8,smth(6.6,12,t)));
 ship.rotation.y=lerp(2.40,2.77,smth(8.7,12,t));ship.rotation.z=.07*Math.sin(t*.8);signal.material.opacity=(t>7.72?(.12+.88*Math.pow(Math.max(0,Math.sin((t-7.72)*Math.PI*2.7)),6)):.04);signal.scale.setScalar(1.4+signal.material.opacity*2.0);for(let sp of thrusters)sp.material.opacity=.65+.13*Math.sin(t*24);
 const shake=(t<3.25? .028*Math.sin(t*22)+pulse*.11*Math.sin(t*69):.008*Math.sin(t*13));
 if(t<3.25){camera.fov=54;camera.position.set(-1.78+.72*Math.sin(t*.77)+shake,.92+.31*Math.sin(t*.54)+shake,az-2.95+.14*Math.sin(t*2));camera.lookAt(ax,.96,az+.22)}
 else if(t<5.15){let u=smth(3.25,5.15,t);camera.fov=57;camera.position.set(2.55-.35*u,.92+.45*u,-2.7-1.1*u);camera.lookAt(ax,.91,az+.1)}
 else if(t<7.30){let u=smth(5.15,7.30,t);camera.fov=51-10*u;camera.position.set(ax-1.82+.65*u,1.52+.22*u,Math.min(-.62,az+1.85-.40*u));camera.lookAt(lerp(ax,.58,u),1.42,lerp(az-.65,-7.4,u))}
 else if(t<8.72){let u=smth(7.30,8.72,t);camera.fov=43;camera.position.set(-.34+.15*u,1.90+.06*u,-5.58-.18*u);camera.lookAt(.78,1.31,-6.79)}
 else {let u=smth(8.72,12,t);camera.fov=44-3*u;camera.position.set(8.7-2.9*u,4.8+.6*u,-10.0-2.2*u);camera.lookAt(ship.position.x-.4,ship.position.y-.15,ship.position.z-1.3)}
 camera.updateProjectionMatrix();grade.uniforms.time.value=t;composer.render();
 return true;
};
window.renderFrame(0);window.ready=true;
