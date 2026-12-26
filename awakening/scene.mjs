import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
const w=innerWidth,h=innerHeight;const scene=new T.Scene();scene.background=new T.Color(0x080d15);scene.fog=new T.FogExp2(0x101923,.047);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setSize(w,h);renderer.setPixelRatio(1);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.85;document.body.appendChild(renderer.domElement);
const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.08).texture;scene.environmentIntensity=.27;
const camera=new T.PerspectiveCamera(45,w/h,.05,60);
const P=(color,metalness=.6,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness});
const dark=P(0x18202b,.72,.44),steel=P(0x586673,.85,.32), black=P(0x101317,.25,.75), white=P(0x384849,.26,.62), orange=P(0xa14122,.4,.45);
const em=(c,s=2)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:s,roughness:.5});
const cyan=em(0x65cefa,1.35), amber=em(0xff621b,1.8), dim=em(0x203b43,.6), wake=em(0x58ffeb,.02);
const tex=new T.TextureLoader();const load=(url)=>tex.loadAsync(url);
const [diff,nor,rough]=await Promise.all(['diff','nor_gl','rough'].map(x=>load('assets/'+x+'.jpg')));
diff.colorSpace=T.SRGBColorSpace;for(const x of [diff,nor,rough]){x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(3,3);x.anisotropy=4}
const floorMat=new T.MeshStandardMaterial({map:diff,normalMap:nor,roughnessMap:rough,metalness:.65,color:0x9ca6ad});
let seed=197;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const box=(x,y,z,a,b,c,m,p=scene)=>{const o=new T.Mesh(new T.BoxGeometry(a,b,c),m);o.position.set(x,y,z);p.add(o);return o};
const cyl=(x,y,z,r,rr,l,m,p=scene,n=40)=>{let o=new T.Mesh(new T.CylinderGeometry(r,rr,l,n),m);o.position.set(x,y,z);p.add(o);return o};
const ring=(x,y,z,r,th,m,p=scene,rot=0)=>{let o=new T.Mesh(new T.TorusGeometry(r,th,12,80),m);o.rotation.x=rot;o.position.set(x,y,z);p.add(o);return o};
const ball=(x,y,z,sx,sy,sz,m,p=scene)=>{const o=new T.Mesh(new T.SphereGeometry(1,32,20),m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);p.add(o);return o};
const pipe=(points,r,m,p=scene)=>{let c=new T.CatmullRomCurve3(points.map(x=>new T.Vector3(...x)));let o=new T.Mesh(new T.TubeGeometry(c,48,r,8,false),m);p.add(o);return o};
const light=(c,i,x,y,z,dist)=>{let o=new T.PointLight(c,i,dist,2);o.position.set(x,y,z);scene.add(o);return o};
const dir=(c,i,x,y,z)=>{let o=new T.DirectionalLight(c,i);o.position.set(x,y,z);scene.add(o);return o};
scene.add(new T.HemisphereLight(0x8db7d2,0x211710,.30));
dir(0xbde2ff,1.3,3,6,5);dir(0xff7139,1.0,-3,3,-3);
box(0,-.17,0,9,.3,25,floorMat);
box(0,5.1,0,9,.3,25,dark);
box(0,2.4,-5.7,9,5,.25,dark);
for(let s of [-1,1]){
 box(s*4.3,2.5,0,.35,5,25,floorMat);
 box(s*3.1,.10,0,1.5,.18,25,steel);
 for(let i=0;i<8;i++){
   let z=8-i*1.95;
   box(s*4.05,2.5,z,.45,4.9,.22,steel);
   box(s*3.89,2.75,z+.7,.11,3.3,1.20,black);
   box(s*3.82,3.9,z+.7,.09,.07,1.05,cyan);
   box(s*3.79,.65,z+.7,.08,.04,1.05,dim);
   box(0,4.75,z,8.2,.25,.17,steel);
   box(s*2.7,4.58,z,1.65,.045,.095,white);
   box(s*2.7,4.55,z,1.50,.027,.075,dim);
   for(let j=0;j<5;j++)box(s*3.76,1.05+j*.12,z+.7,.07,.045,.92,steel);
 }
 for(let q=0;q<3;q++)pipe([[s*(3.52+q*.17),4.4,10],[s*(3.52+q*.17),4.4,2],[s*(3.52+q*.17),4.4,-4.8],[s*3.8,3.5,-5.2]],.063,steel);
 for(let j=0;j<4;j++) light(s>0?0x2d98ff:0xff5e21,16,s*3.3,3.8,5-j*3.1,5);
 for(let i=0;i<12;i++){
  const z=8-i*1.15;box(s*1.9,.015,z,.055,.025,.78,dim);
  box(s*2.06,.02,z,.045,.03,.30,amber);
 }
}
// Cryogenic cradle: machined radial frames, inner panels, hoses.
let pod=new T.Group();scene.add(pod);
box(0,.12,-.2,2.7,.24,2.1,black,pod);
let base=cyl(0,.31,-.15,1.12,1.25,.25,steel,pod);cyl(0,.5,-.15,.84,1.0,.16,dark,pod);
for(let i=0;i<16;i++){let a=i*Math.PI/8;let x=Math.sin(a)*1.03,z=-.15+Math.cos(a)*1.03;let o=box(x,.45,z,.1,.11,.27,i%2?dark:amber,pod);o.rotation.y=a}
box(0,2.15,-.94,1.92,3.20,.30,black,pod);
for(let k=0;k<3;k++)ring(0,2.22,-.62-k*.17,1.12+k*.12,.055+k*.025,k===0?steel:dark,pod);
for(let i=0;i<24;i++){let a=i*Math.PI/12;let o=box(Math.cos(a)*1.29,2.22+Math.sin(a)*1.29,-.63,.19,.09,.21,i%3===0?amber:steel,pod);o.rotation.z=a;}
for(let s of [-1,1]){
 box(s*1.12,1.84,-.23,.20,2.9,.43,steel,pod);
 box(s*1.12,1.85,.003,.085,2.28,.04,cyan,pod);
 pipe([[s*.84,.55,.08],[s*1.58,.65,-.2],[s*1.57,2.4,-.78],[s*.75,3.44,-.8]],.082,black,pod);
 pipe([[s*.84,.56,.14],[s*1.49,.68,-.08],[s*1.45,2.4,-.65],[s*.72,3.5,-.66]],.035,steel,pod);
 for(let q=0;q<8;q++)box(s*1.13,.77+q*.29,.08,.13,.035,.16,black,pod);
}
for(let s of [-1,1]){
 for(let q=0;q<7;q++){
  const z=4.8-q*1.35;
  box(s*3.65,2.5,z,.23,4.7,.26,black);
  for(let j=0;j<3;j++){let bolt=cyl(s*3.48,1.15+j*1.2,z,.06,.06,.05,steel,scene,8);bolt.rotation.z=Math.PI/2}
 }
}
const torso=new T.Group();torso.position.set(0,.58,-.03);scene.add(torso);
const profile=[[0,0],[.26,0],[.32,.15],[.39,.45],[.49,.82],[.43,1.05],[.27,1.18],[.20,1.23],[0,1.23]];
const chest=new T.Mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),64),dark);chest.scale.z=.72;torso.add(chest);
ball(0,.83,.14,.44,.38,.22,dark,torso);
for(let s of [-1,1]){for(let k=0;k<4;k++){let plate=box(s*.235,.95-k*.10,.29,.26,.075,.075,white,torso);plate.rotation.z=s*.20;}}
for(let s of [-1,1]){
 ball(s*.48,.86,0,.25,.19,.26,white,torso);
 ball(s*.49,.78,.08,.19,.22,.21,black,torso);
 for(let k=0;k<4;k++){let plate=box(s*(.48+.015*k),.86-k*.042,.12,.32-k*.034,.034,.24,steel,torso);plate.rotation.z=s*.24;}
 let upper=cyl(s*.51,.51,0,.14,.12,.43,white,torso);upper.rotation.z=-s*.12;
 ball(s*.55,.27,.01,.13,.15,.13,black,torso);
 let arm=cyl(s*.54,.07,.025,.105,.13,.36,steel,torso);arm.rotation.z=s*.07;
 pipe([[s*.24,.89,.31],[s*.33,.57,.30],[s*.20,.33,.23],[s*.17,.14,.19]],.037,black,torso);
 for(let q=0;q<5;q++)box(s*.14,.53+q*.059,.345,.19,.026,.018,steel,torso);
}
box(0,.79,.369,.16,.17,.025,black,torso);box(0,.79,.389,.072,.077,.014,wake,torso);
cyl(0,1.18,0,.24,.25,.12,black,torso);
ring(0,1.23,0,.21,.027,steel,torso,Math.PI/2);
const head=new T.Group();head.position.set(0,1.24,0);torso.add(head);
const model=(await new GLTFLoader().loadAsync('assets/helmet/SciFiHelmet.gltf')).scene;
const b=new T.Box3().setFromObject(model);const ctr=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3());const sc=.79/sz.y;
model.scale.setScalar(sc);model.position.set(-ctr.x*sc,-ctr.y*sc+.405,-ctr.z*sc);head.add(model);
model.traverse(o=>{if(o.isMesh){o.material.envMapIntensity=1.0;}});
const coreLight=light(0x55ffe0,0,0,2.02,.65,2.8);
const key=light(0x71bbff,19,1.8,3.3,1.4,6);
const rim=light(0xff6929,24,-1.7,2.7,-.05,5);
const alarm=light(0xff531e,0,-1.2,3.2,.2,5);
function sign(text,x,y,z,scale=.65){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=256;let g=cv.getContext('2d');g.fillStyle='#11191e';g.fillRect(0,0,1024,256);g.strokeStyle='#456773';g.lineWidth=7;g.strokeRect(8,8,1008,240);g.fillStyle='#a5d9de';g.font='600 92px monospace';g.textAlign='center';g.fillText(text,512,152);let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;let o=new T.Mesh(new T.PlaneGeometry(scale,scale/4),new T.MeshBasicMaterial({map}));o.position.set(x,y,z);scene.add(o);
}
sign('A W A K E / 07',0,3.82,-.63,2.0);
sign('STATUS: STASIS',0,.76,1.0,.9);
// Dust, moving floating particulate, no static image.
let ps=new Float32Array(420*3),orig=new Float32Array(420*3);for(let i=0;i<420;i++){orig[i*3]=(rnd()-.5)*8;orig[i*3+1]=rnd()*4.6;orig[i*3+2]=(rnd()-.5)*14}ps.set(orig);
let pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(ps,3));scene.add(new T.Points(pg,new T.PointsMaterial({color:0xb8dbe5,size:.016,opacity:.38,transparent:true,depthWrite:false})));
const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;let g=glowCanvas.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(200,240,255,.6)');grad.addColorStop(.15,'rgba(100,190,255,.16)');grad.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=grad;g.fillRect(0,0,128,128);let glowTex=new T.CanvasTexture(glowCanvas);
for(let s of [-1,1])for(let i=0;i<6;i++){let sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:s===1?0x85d4ff:0xffa55a,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.20}));sp.position.set(s*3.65,3.9,7-i*1.95);sp.scale.set(1.7,1.7,1);scene.add(sp)}
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));const bloom=new UnrealBloomPass(new T.Vector2(w,h),.23,.48,.8);composer.addPass(bloom);
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},time:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform float time;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;vec2 p=(vUv-.5)*vec2(1.35,1.);float v=1.-.33*smoothstep(.15,.83,length(p));float n=fract(sin(dot(gl_FragCoord.xy+floor(time*30.),vec2(12.9898,78.233)))*43758.5453)-.5;c=max(vec3(0.),c*v+n*.004);gl_FragColor=vec4(c,1.);}`});composer.addPass(grade);composer.addPass(new OutputPass());
const smooth=(a,b,t)=>{let x=T.MathUtils.clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)};
window.renderFrame=(f)=>{
 let t=f/30,act=smooth(3.9,6.1,t), turn=smooth(6.6,9.3,t);
 head.rotation.x=.22*(1-act)-.05*act+.018*Math.sin(t*2.3);head.rotation.y=-.14+.45*turn;torso.rotation.z=.014*Math.sin(t*1.3)*act;
 wake.emissiveIntensity=.04+act*4;coreLight.intensity=act*1.6;alarm.intensity=6*act*(.55+.45*Math.sin(t*6)**2);
 cyan.emissiveIntensity=.9+.45*act;amber.emissiveIntensity=1.2+.65*act;
 for(let i=0;i<420;i++){ps[i*3]=orig[i*3]+.10*Math.sin(t*.72+i);ps[i*3+1]=(orig[i*3+1]+.045*t)%4.6;ps[i*3+2]=orig[i*3+2]+.15*Math.sin(t*.4+i*2)}pg.attributes.position.needsUpdate=true;
 if(t<3.4){let a=smooth(0,3.4,t);camera.fov=49;camera.position.set(-1.65+1.5*a,1.40+.21*a,6.5-2.8*a);camera.lookAt(.12,2.02,-.2)}
 else if(t<6.7){let a=(t-3.4)/3.3;camera.fov=36;camera.position.set(2.75-.69*a,2.32+.14*a,2.7-.56*a);camera.lookAt(0,2.03,-.02)}
 else {let a=(t-6.7)/3.3;camera.fov=26;camera.position.set(-.92+1.25*a,2.25-.08*a,2.34-.50*a);camera.lookAt(.08,2.22,.0)}
 camera.updateProjectionMatrix();grade.uniforms.time.value=t;composer.render();
 return true;
};
window.renderFrame(0);window.ready=true;
