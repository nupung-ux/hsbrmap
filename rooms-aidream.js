/* 화성바른초 3D 학교 탐방: AI꿈터 내부
   AI꿈터 3D 체험공간(깃허브 nupung-ux/AIdream)의 공간을 만드는 부분을 그대로 가져와, 실 내부 모형(SchoolRooms)에 맞게 감싼 것이다.
   이 파일은 gen_aidream.py로 만든다. 직접 고치지 말고 AIdream 쪽을 고친 뒤 다시 만든다. */
(function () {
'use strict';
function aidream(THREE) {
const OX = 2.4, OZ = 3.6;
const scene = new THREE.Group(); scene.position.set(OX, 0, OZ);
const stub = document.createElement('div'); const $ = () => stub;
const FONT = "Pretendard,'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic','Noto Sans CJK KR',sans-serif";
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 160);
const hemi = new THREE.HemisphereLight(0xffffff, 0xd2c8b6, 0.95); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 0.36); sun.position.set(5, 12, 14); scene.add(sun);
const P = { x: 2.3, z: -2.3, yaw: Math.PI, pitch: 0, eye: 1.45, sit: null, fast: false };
const noop = () => { }; const toast = noop, done = noop, setFocus = noop, openPad = noop;
let time = 0;

/* ---------- 도우미 ---------- */
const lam=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
function bx(x0,x1,y0,y1,z0,z1,m,p){const g=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0)),m);g.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);(p||scene).add(g);return g;}
function cb(w,h,d,m,x,y,z,p){const g=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);g.position.set(x,y,z);(p||scene).add(g);return g;}
function cyl(r,h,m,x,y,z,p,s){const g=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,s||16),m);g.position.set(x,y,z);(p||scene).add(g);return g;}
function grp(x,y,z,p){const g=new THREE.Group();g.position.set(x||0,y||0,z||0);(p||scene).add(g);return g;}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;}t.anisotropy=4;return t;}
const ROT={S:0,N:Math.PI,E:Math.PI/2,W:-Math.PI/2};
function face(m,dir,x,y,z){m.position.set(x,y,z);m.rotation.y=ROT[dir];return m;}
function plane(w,h,mat,dir,x,y,z,p){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);face(m,dir,x,y,z);(p||scene).add(m);return m;}
function label(text,wm,hm,o){o=o||{};const pw=o.pw||512,ph=Math.max(16,Math.round(pw*hm/wm));
  const t=ctex(pw,ph,g=>{if(o.bg){g.fillStyle=o.bg;rr(g,0,0,pw,ph,(o.r||0)*ph);g.fill();}
    if(o.border){g.strokeStyle=o.border;g.lineWidth=ph*0.05;rr(g,ph*0.03,ph*0.03,pw-ph*0.06,ph-ph*0.06,(o.r||0)*ph);g.stroke();}
    g.fillStyle=o.color||'#222';g.textAlign='center';g.textBaseline='middle';
    const L=text.split('\n');const fs=o.fs?o.fs*ph:Math.floor(ph/(L.length*1.4));g.font=(o.weight||'800')+' '+fs+'px '+FONT;
    L.forEach((l,i)=>g.fillText(l,pw/2,ph/2+(i-(L.length-1)/2)*fs*1.22,pw*0.94));});
  return new THREE.Mesh(new THREE.PlaneGeometry(wm,hm),new THREE.MeshBasicMaterial({map:t,transparent:true}));}
function lab(text,wm,hm,dir,x,y,z,o,p){const m=label(text,wm,hm,o);face(m,dir,x,y,z);(p||scene).add(m);return m;}
// 실제 좌표 기준 무늬 평면
function fplane(x0,x1,z0,z1,y,tex,s,up){const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.attributes.uv.array.set([x0/s,z0/s,x1/s,z0/s,x0/s,z1/s,x1/s,z1/s]);
  const m=new THREE.Mesh(g,tex.isTexture?new THREE.MeshLambertMaterial({map:tex}):tex);m.rotation.x=up===false?Math.PI/2:-Math.PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);scene.add(m);return m;}
function wplaneS(x0,x1,y0,y1,z,tex,s){const g=new THREE.PlaneGeometry(x1-x0,y1-y0);g.attributes.uv.array.set([x0/s,y1/s,x1/s,y1/s,x0/s,y0/s,x1/s,y0/s]);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tex}));m.position.set((x0+x1)/2,(y0+y1)/2,z);scene.add(m);return m;}
function wplaneE(z0,z1,y0,y1,x,tex,s){const g=new THREE.PlaneGeometry(z1-z0,y1-y0);g.attributes.uv.array.set([z1/s,y1/s,z0/s,y1/s,z1/s,y0/s,z0/s,y0/s]);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tex}));m.rotation.y=Math.PI/2;m.position.set(x,(y0+y1)/2,(z0+z1)/2);scene.add(m);return m;}
const ease=k=>k*k*(3-2*k);
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- 충돌, 체험 등록, 애니메이션 ---------- */
const cols=[];function col(x0,x1,z0,z1,cond){cols.push({x0,x1,z0,z1,cond});}
const items=[];function reg(obj,def){def.obj=obj;obj.userData.it=def;items.push(def);return def;}
const anims=[];function anim(dur,fn,done){anims.push({t:0,dur,fn,done});}
const ups=[];
const bubbles=[];
function bubble(pos,text,dur){const c=document.createElement('canvas');let g=c.getContext('2d');g.font='800 40px '+FONT;const w=Math.ceil(g.measureText(text).width)+52;c.width=w;c.height=74;g=c.getContext('2d');
  g.fillStyle='rgba(18,30,52,.9)';rr(g,0,0,w,74,24);g.fill();g.fillStyle='#fff';g.font='800 40px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,39);
  const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(w*0.0026,74*0.0026,1);s.position.copy(pos);s.renderOrder=999;s.raycast=()=>{};scene.add(s);
  bubbles.push({s,t:(dur||2.6)});return s;}
function wpos(o,dy){const v=new THREE.Vector3();o.getWorldPosition(v);v.y+=dy||0;return v;}

/* ---------- 소리 ---------- */
let AC=null,soundOn=true;
function ensureAudio(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();}
function tone(f,t0,d,type,vol){if(!AC||!soundOn)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t0;o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,n);g.gain.linearRampToValueAtTime(vol||0.12,n+0.02);g.gain.exponentialRampToValueAtTime(0.0008,n+d);o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+d+0.05);}
const beep=()=>tone(880,0,0.09,'sine',0.07);

/* ---------- 무늬 ---------- */
function speck(g,w,h,n,cs,r0,r1){for(let i=0;i<n;i++){g.fillStyle=pick(cs);g.beginPath();g.arc(Math.random()*w,Math.random()*h,rnd(r0,r1),0,7);g.fill();}}
const T={};
T.wood=ctex(512,512,(g,w,h)=>{g.fillStyle='#cfa871';g.fillRect(0,0,w,h);for(let r=0;r<8;r++){const y=r*64;let x=-rnd(0,200);while(x<w){const L=rnd(180,330);g.fillStyle=pick(['#d1ab75','#cda670','#caa36c','#d3ae79','#cea873']);g.fillRect(x,y,L-1.5,62.5);g.strokeStyle='rgba(120,80,30,.11)';for(let k=0;k<5;k++){g.beginPath();const yy=y+rnd(6,58);g.moveTo(x+4,yy);g.bezierCurveTo(x+L*0.3,yy+rnd(-6,6),x+L*0.7,yy+rnd(-6,6),x+L-4,yy+rnd(-3,3));g.stroke();}x+=L;}}},true);
T.terr=ctex(512,512,(g,w,h)=>{g.fillStyle='#b9bbb8';g.fillRect(0,0,w,h);speck(g,w,h,5200,['#8e9190','#d9dbd8','#777a7a','#eceeea','#a3a6a4'],0.8,2.6);g.strokeStyle='rgba(90,90,90,.35)';g.lineWidth=2;g.strokeRect(0,0,w,h);},true);
T.terr2=ctex(512,512,(g,w,h)=>{g.fillStyle='#e3e1d8';g.fillRect(0,0,w,h);speck(g,w,h,4200,['#b9a98f','#8f8f88','#f5f3ec','#c8c5ba','#a08f78'],0.8,2.8);g.strokeStyle='rgba(120,120,110,.3)';g.lineWidth=2;g.strokeRect(0,0,w,h);},true);
T.deck=ctex(256,512,(g,w,h)=>{for(let r=0;r<4;r++){g.fillStyle=pick(['#5b3a33','#62403a','#553630','#5e3c35']);g.fillRect(0,r*128,w,126);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,r*128+126,w,2);g.strokeStyle='rgba(255,255,255,.05)';for(let k=6;k<126;k+=7){g.beginPath();g.moveTo(0,r*128+k);g.lineTo(w,r*128+k);g.stroke();}}g.fillStyle='rgba(0,0,0,.3)';g.fillRect(rnd(40,200),0,2,128);g.fillRect(rnd(40,200),256,2,128);},true);
T.brick=ctex(512,512,(g,w,h)=>{g.fillStyle='#d8d2c6';g.fillRect(0,0,w,h);const bh=32,bw=128;for(let r=0;r<16;r++){for(let c=-1;c<5;c++){g.fillStyle=pick(['#6f6a68','#7b7673','#5f5b5a','#8a8480','#c9bda6','#77706d','#666261']);g.fillRect(c*bw+(r%2?bw/2:0)+2,r*bh+2,bw-4,bh-4);}}},true);
T.gran=ctex(512,512,(g,w,h)=>{g.fillStyle='#c9c8c1';g.fillRect(0,0,w,h);speck(g,w,h,7000,['#b3b2ab','#dddcd5','#9c9b95','#e9e8e2'],0.6,1.8);g.strokeStyle='rgba(110,110,105,.45)';g.lineWidth=2;g.strokeRect(0,0,w,h);g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();},true);
T.tile=ctex(256,256,(g,w,h)=>{g.fillStyle='#f1f1ec';g.fillRect(0,0,w,h);speck(g,w,h,260,['#c9c9c2','#b5b5ae'],0.6,1.6);g.strokeStyle='#d5d5cf';g.lineWidth=3;g.strokeRect(0,0,w,h);},true);
T.pave=ctex(256,256,(g,w,h)=>{g.fillStyle='#8d5a48';g.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=-1;c<4;c++){g.fillStyle=pick(['#a2634e','#955a47','#ab6b55','#8f5643']);g.fillRect(c*64+(r%2?32:0)+1,r*32+1,62,30);}},true);
T.stone=ctex(256,256,(g,w,h)=>{g.fillStyle='#8c8c88';g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=-1;c<3;c++){g.fillStyle=pick(['#a3a39f','#96968f','#b0b0aa','#8a8a85','#9e7a70']);g.fillRect(c*128+(r%2?64:0)+2,r*64+2,124,60);}},true);

/* ---------- 재질 ---------- */
const mWall=lam(0xf4f3ef),mWhite=lam(0xf8f8f5),mBlue=lam(0xd5e8ec),mOak=lam(0xd8bd95),mOakD=lam(0xb39369),mMaple=lam(0xe8d6b2),
 mChair=lam(0xb9c76a),mSteel=lam(0xb7bbc0),mBlack=lam(0x202327),mDark=lam(0x3c4046),mGray=lam(0x9aa0a6),mSlat=lam(0xd6ba90),mSlatB=lam(0xa98c66),
 mGlassK=new THREE.MeshPhongMaterial({color:0x9fd0e6,transparent:true,opacity:0.2,shininess:90,side:THREE.DoubleSide,depthWrite:false}),
 mAlu=lam(0xc9ced3),mRed=lam(0xd3262b),mLedOn=bas(0xffffff);
const pass=o=>{o.userData.pass=true;return o;};
function slatsX(x0,x1,y0,y1,z,dir){bx(x0,x1,y0,y1,z,z+dir*0.012,mSlatB);const n=Math.floor((x1-x0)/0.055);if(n<1)return;const im=new THREE.InstancedMesh(new THREE.BoxGeometry(0.032,y1-y0,0.03),mSlat,n);const mt=new THREE.Matrix4();for(let i=0;i<n;i++){mt.makeTranslation(x0+0.0275+i*0.055,(y0+y1)/2,z+dir*0.027);im.setMatrixAt(i,mt);}scene.add(im);}
function slatsZ(z0,z1,y0,y1,x,dir){bx(x,x+dir*0.012,y0,y1,z0,z1,mSlatB);const n=Math.floor((z1-z0)/0.055);if(n<1)return;const im=new THREE.InstancedMesh(new THREE.BoxGeometry(0.03,y1-y0,0.032),mSlat,n);const mt=new THREE.Matrix4();for(let i=0;i<n;i++){mt.makeTranslation(x+dir*0.027,(y0+y1)/2,z0+0.0275+i*0.055);im.setMatrixAt(i,mt);}scene.add(im);}

/* ---------- 치수 ---------- */
const CX=12.378,CZ=7.278,H=3.3,PX0=12.6,PX1=16.58;
let lightsOn=true;const ledBars=[];

/* =========================================================
   1. 뼈대: 바닥, 벽, 천장
   ========================================================= */
fplane(0,CX,0,CZ,0,T.wood,1.6);
fplane(PX0,PX1,0,CZ,0,T.terr2,1.2);
fplane(CX,PX0,5.69,6.79,0.001,T.wood,1.6);
fplane(-2,19,-3.2,-0.2,0,T.terr,1.2);
fplane(-0.2,19,-0.2,0,0.001,T.wood,1.6);
// 천장
const ceilMat=bas(0xf1f1ec);fplane(0,CX,0,CZ,H,ceilMat,1,false);
fplane(PX0,PX1,0,CZ,2.6,new THREE.MeshBasicMaterial({map:T.tile}),0.6,false);
fplane(-2,19,-3.2,-0.2,2.6,new THREE.MeshBasicMaterial({map:T.tile}),0.6,false);
// 북쪽 벽(복도 쪽)
bx(-3,1.74,0,H,-0.2,0,mWall);bx(1.74,2.89,2.2,H,-0.2,0,mWall);bx(2.89,4.9,0,H,-0.2,0,mWall);
bx(4.9,9.0,0,1.25,-0.2,0,mWall);bx(4.9,9.0,2.45,H,-0.2,0,mWall);bx(9.0,10.24,0,H,-0.2,0,mWall);
bx(10.24,11.39,2.2,H,-0.2,0,mWall);bx(11.39,13.2,0,H,-0.2,0,mWall);bx(13.2,14.1,2.1,H,-0.2,0,mWall);bx(14.1,20,0,H,-0.2,0,mWall);
col(-3,1.74,-0.2,0);col(2.89,10.24,-0.2,0);col(11.39,13.2,-0.2,0);col(14.1,20,-0.2,0);
// 서쪽 벽, 동쪽 벽(준비실 사이), 준비실 동쪽 벽
bx(-0.2,0,0,H,-0.2,CZ+0.2,mWall);col(-0.4,0,-0.2,CZ+0.2);
bx(CX,PX0,0,H,0,5.69,mWall);bx(CX,PX0,2.1,H,5.69,6.79,mWall);bx(CX,PX0,0,H,6.79,CZ,mWall);col(CX,PX0,0,5.69);col(CX,PX0,6.79,CZ);
bx(PX1,PX1+0.2,0,H,-0.2,CZ+0.2,mWall);col(PX1,PX1+0.4,-0.2,CZ+0.2);
// 남쪽 벽
bx(-0.2,4.6,0,H,CZ,CZ+0.2,mWall);bx(4.6,11.88,2.4,H,CZ,CZ+0.2,mWall);bx(11.88,13.3,0,H,CZ,CZ+0.2,mWall);
bx(13.3,15.1,0,1.0,CZ,CZ+0.2,mWall);bx(13.3,15.1,2.2,H,CZ,CZ+0.2,mWall);bx(15.1,20,0,H,CZ,CZ+0.2,mWall);
col(-0.4,4.6,CZ,CZ+0.2);col(11.88,20,CZ,CZ+0.2);
// 복도 맞은편 벽과 끝
bx(-3,20,0,2.6,-3.4,-3.2,lam(0xeeece6));col(-3,20,-3.6,-3.2);
bx(-2.2,-2,0,2.6,-3.4,0,mWall);col(-2.4,-2,-3.4,0);bx(19,19.2,0,2.6,-3.4,0,mWall);col(19,19.4,-3.4,0);
// 기둥(연한 하늘색)
bx(3.55,4.2,0,H,0,0.22,mBlue);bx(9.25,9.9,0,H,0,0.12,mBlue);
bx(3.98,4.6,0,H,CZ-0.25,CZ,mBlue);bx(11.88,CX,0,H,CZ-0.3,CZ,mBlue);bx(CX-0.3,CX,0,H,0,0.5,mBlue);bx(CX-0.22,CX,0,H,6.92,CZ,mBlue);
// 교실 천장 설비
(function(){const mp=lam(0xf3f3ee);
  [[0.9,0.09],[1.25,0.06],[2.0,0.11],[3.4,0.07],[3.6,0.07],[3.8,0.07],[5.2,0.06],[6.5,0.09]].forEach(a=>{const c=cyl(a[1],CX-0.3,mp,CX/2,3.08,a[0]);c.rotation.z=Math.PI/2;});
  [[2.2,0.1],[6.2,0.07],[10.1,0.1]].forEach(a=>{const c=cyl(a[1],CZ-0.4,mp,a[0],2.95,CZ/2);c.rotation.x=Math.PI/2;});
  bx(0.4,CX-0.4,2.98,3.02,1.5,1.95,lam(0xe6e6e0));for(let x=0.6;x<CX-0.5;x+=0.5)bx(x,x+0.04,3.0,3.06,1.5,1.95,mp);
  // 검은 조명 레일과 라인 조명
  const R=lam(0x17191c);const y=2.74;
  [1.15,3.65,6.15].forEach(z=>bx(1.0,11.4,y,y+0.05,z-0.02,z+0.02,R));[1.0,11.4].forEach(x=>bx(x-0.02,x+0.02,y,y+0.05,1.15,6.15,R));
  [1.15,3.65,6.15].forEach(z=>{for(let x=1.6;x<11;x+=2.35){ledBars.push(bx(x,x+1.25,y-0.035,y,z-0.03,z+0.03,bas(0xffffff)));}});
  [2.4,4.9].forEach(z=>{[1.0,11.4].forEach(x=>ledBars.push(bx(x-0.03,x+0.03,y-0.035,y,z-0.6,z+0.6,bas(0xffffff))));});
  // 천장형 냉난방기
  [[3.1,3.9],[7.0,5.0],[9.6,2.3]].forEach(p=>{cb(0.86,0.22,0.86,lam(0xeceee9),p[0],2.92,p[1]);cb(0.52,0.02,0.52,lam(0x8d9399),p[0],2.805,p[1]);cb(0.9,0.03,0.9,mWhite,p[0],2.815,p[1]);[0,1,2,3].forEach(k=>{const r=cyl(0.006,0.38,mSteel,p[0]+(k%2?0.4:-0.4),3.11,p[1]+(k<2?0.4:-0.4));});});
  for(let i=0;i<8;i++)cyl(0.07,0.03,mWhite,1.5+i*1.35,3.27,i%2?2.6:5.1);
})();
// 복도 천장 조명
for(let x=-1;x<19;x+=2.4)cb(1.2,0.02,0.3,bas(0xffffff),x,2.59,-1.7);

/* =========================================================
   2. 문: 자동문 2, 준비실 문 2, 폴딩도어
   ========================================================= */
const frost=ctex(64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(190,225,240,.16)');gr.addColorStop(0.42,'rgba(205,232,240,.2)');gr.addColorStop(0.62,'rgba(226,240,240,.8)');gr.addColorStop(1,'rgba(232,242,240,.92)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
const doors=[];
function autoDoor(x0,x1,name){const g=grp((x0+x1)/2,0,-0.1);const leaf=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,2.2),new THREE.MeshBasicMaterial({map:frost,transparent:true,side:THREE.DoubleSide,depthWrite:false}));leaf.position.y=1.1;g.add(leaf);pass(leaf);
  cb(0.03,2.2,0.03,mAlu,(x1-x0)/2-0.015,1.1,0,g);cb(0.02,0.3,0.05,mSteel,(x1-x0)/2-0.1,1.05,0,g);
  const d={g,x0,x1,o:0,cx:(x0+x1)/2,cz:-0.1,type:'slide',w:x1-x0};doors.push(d);col(x0,x1,-0.2,0,()=>d.o<0.6);
  // 문틀(교실 안쪽: 나무 틀과 흰 패널)
  const zx0=x0-1.15;bx(zx0-0.06,zx0,0,2.6,0,0.04,mOak);bx(x1,x1+0.06,0,2.6,0,0.04,mOak);bx(zx0-0.06,x1+0.06,2.2,2.6,0,0.045,mOak);bx(zx0,x0,0,2.2,0,0.012,mWhite);
  // 누름 버튼(안쪽)
  const pb=cb(0.035,0.16,0.02,mDark,x1+0.03,1.12,0.05);reg(pb,{id:'door',name:'유리 자동문',zone:'복도',desc:'AI꿈터의 앞뒤 출입문은 유리 자동문입니다. 가까이 가면 저절로 열리고, 아래쪽은 반투명 유리라 복도에서도 수업 분위기를 느낄 수 있습니다.',act(){d.hold=3;beep();}});
  return d;}
const dW=autoDoor(1.74,2.89,'w'),dE=autoDoor(10.24,11.39,'e');
function swingDoor(hx,hz,axis,dirSign,name,neg){// axis 'z': 문짝이 z방향으로 뻗음(동쪽으로 열림), 'x': x방향으로 뻗음(남쪽으로 열림)
  const g=grp(hx,0,hz);const L=axis==='z'?1.1:0.9;const leaf=new THREE.Group();g.add(leaf);
  if(axis==='z'){const q=neg?-1:1;cb(0.045,2.08,L,mWhite,0,1.04,q*L/2,leaf);cb(0.05,1.3,0.13,lam(0x2a3036),0,1.2,q*L*0.36,leaf);cb(0.09,0.03,0.14,mSteel,0,1.0,q*(L-0.14),leaf);}
  else{cb(L,2.08,0.045,mWhite,L/2,1.04,0,leaf);cb(0.13,1.3,0.05,lam(0x2a3036),L*0.62,1.2,0,leaf);cb(0.14,0.03,0.09,mSteel,0.14,1.0,0,leaf);cb(0.07,0.16,0.07,mBlack,0.13,1.25,0,leaf);}
  const d={g,o:0,type:'swing',axis,dirSign,cx:axis==='z'?hx:hx+L/2,cz:axis==='z'?hz+(neg?-L/2:L/2):hz};doors.push(d);return d;}
const dPC=swingDoor(CX+0.11,6.79,'z',-1,'pc',true);col(CX,PX0,5.69,6.79,()=>dPC.o<0.6);
const dPN=swingDoor(13.2,-0.1,'x',-1,'pn');col(13.2,14.1,-0.2,0,()=>dPN.o<0.6);
// 준비실 문틀
bx(CX-0.03,CX,0,2.2,5.6,5.69,mOak);bx(CX-0.03,CX,0,2.2,6.79,6.9,mOak);bx(CX-0.03,CX,2.1,2.62,5.6,6.9,mOak);
ups.push(dt=>{doors.forEach(d=>{const near=Math.hypot(P.x-d.cx,P.z-d.cz)<(d.type==='slide'?2.3:1.9);if(d.hold>0)d.hold-=dt;const tg=(near||d.hold>0)?1:0;const before=d.o;d.o+=Math.sign(tg-d.o)*Math.min(Math.abs(tg-d.o),dt*1.8);
  if(before===0&&d.o>0&&d.type==='slide'){tone(520,0,0.12,'sine',0.04);}
  if(d.type==='slide')d.g.position.x=d.cx-ease(d.o)*(d.w-0.04);else d.g.children[0].rotation.y=d.dirSign*ease(d.o)*1.5*(d.axis==='z'?1:1);});});
// 폴딩도어 11짝
const fold={t:0,target:0,panels:[]};
(function(){const n=11,w=(11.88-4.6)/n,h=2.4;const fr=lam(0xf2f3f1);
  for(let i=0;i<n;i++){const g=grp(11.88-i*w,0,CZ+0.1);const pnl=new THREE.Group();pnl.position.x=-w/2;g.add(pnl);
    cb(w,0.06,0.05,fr,0,h-0.03,0,pnl);cb(w,0.08,0.05,fr,0,0.04,0,pnl);cb(0.05,h,0.05,fr,-w/2+0.025,h/2,0,pnl);cb(0.05,h,0.05,fr,w/2-0.025,h/2,0,pnl);
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(w-0.1,h-0.14),mGlassK);gl.position.y=h/2;pnl.add(gl);
    if(i===0)cb(0.025,0.3,0.09,mBlack,-w/2+0.07,1.1,0,pnl);else if(i%2===0)cb(0.02,0.14,0.07,mBlack,-w/2+0.07,1.05,0,pnl);
    fold.panels.push(g);}
  fold.w=w;bx(4.6,11.88,h,h+0.06,CZ+0.04,CZ+0.16,fr);
  const hit=bx(4.6,11.88-w,0,h,CZ+0.06,CZ+0.14,new THREE.MeshBasicMaterial({visible:false}));
  const fdef=reg(hit,{id:'fold',name:'폴딩도어',zone:'AI꿈터',mp:new THREE.Vector3(8.2,1.5,CZ),desc:'폴딩도어를 접으면 교실과 야외 AI놀이터가 하나로 이어집니다. 교실 수업과 야외 관찰 활동을 오가며 진행할 수 있습니다. 다시 누르면 닫힙니다. 맨 끝의 한 짝은 미닫이 유리문이라 폴딩도어를 접지 않아도 드나들 수 있습니다.',act(){fold.target=fold.target?0:1;tone(300,0,0.25,'triangle',0.05);}});
  fold.panels.forEach((g,i)=>{if(i)g.userData.it=fdef;});col(4.6,11.88-w,CZ,CZ+0.2,()=>fold.t<0.75);col(11.88-w-0.75,11.88-w,CZ,CZ+0.9,()=>fold.t>0.5);
  // 맨 끝 한 짝은 미닫이 유리문
  const sd={o:0,hold:0,g:fold.panels[0]};sd.g.position.z=CZ+0.045;col(11.88-w,11.88,CZ,CZ+0.2,()=>sd.o<0.6);
  sd.g.userData.it={id:'sdoor',name:'미닫이 유리문',zone:'AI꿈터',obj:sd.g,mp:new THREE.Vector3(11.88-w/2,1.5,CZ),desc:'폴딩도어 맨 끝의 한 짝은 미닫이 유리문입니다. 폴딩도어를 접지 않아도 이 문으로 야외 AI놀이터에 드나들 수 있습니다. 가까이 가면 열립니다.',act(){sd.hold=3;beep();}};items.push(sd.g.userData.it);
  ups.push(dt=>{if(sd.hold>0)sd.hold-=dt;const near=Math.hypot(P.x-(11.88-w/2),P.z-(CZ+0.1))<1.6;const tg=(near||sd.hold>0)?1:0;const b4=sd.o;sd.o+=Math.sign(tg-sd.o)*Math.min(Math.abs(tg-sd.o),dt*1.8);if(b4===0&&sd.o>0)tone(520,0,0.12,'sine',0.04);sd.g.position.x=11.88-ease(sd.o)*(w-0.06);});
  ups.push(dt=>{hit.userData.pass=fold.t>0.5;fold.t+=Math.sign(fold.target-fold.t)*Math.min(Math.abs(fold.target-fold.t),dt*0.55);const th=ease(fold.t)*1.48,c=Math.cos(th),s=Math.sin(th);
    fold.panels.forEach((g,i)=>{if(!i)return;const j=i-1;g.position.x=11.88-w-j*w*c;g.position.z=CZ+0.1+(j%2?w*s:0);g.rotation.y=j%2?-th:th;});});
})();

/* =========================================================
   3. 복도
   ========================================================= */
(function(){const z=-0.2;
  // 서쪽 문 주변
  slatsX(0.6,1.74,0,2.6,z,-1);bx(1.74,2.89,2.2,2.6,z-0.02,z,mOak);bx(1.70,1.74,0,2.6,z-0.2,z,mOak);bx(2.89,2.93,0,2.6,z-0.2,z,mOak);
  slatsX(2.93,3.95,0,1.12,z,-1);slatsX(2.93,3.95,1.78,2.6,z,-1);
  // 간판 벽감
  const sign=ctex(512,330,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fbd7ad');gr.addColorStop(0.5,'#f6c08f');gr.addColorStop(1,'#fbdcb8');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.shadowColor='rgba(120,60,10,.45)';g.shadowBlur=10;g.shadowOffsetY=5;g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 128px '+FONT;g.fillText('AI꿈터',w/2,135);
    g.shadowBlur=6;rr(g,96,222,320,58,29);g.fill();g.shadowColor='transparent';g.fillStyle='#3a2a1c';g.font='800 34px '+FONT;g.fillText('Play. Learn. Dream',w/2,253);});
  const sp=plane(1.0,0.64,new THREE.MeshBasicMaterial({map:sign}),'N',3.44,1.45,z-0.005);bx(2.93,3.95,1.1,1.14,z-0.06,z,mOak);bx(2.93,3.95,1.76,1.8,z-0.06,z,mOak);
  reg(sp,{id:'sign_c',name:'AI꿈터 입구 간판',zone:'복도',desc:'AI꿈터는 정규 수업과 연계한 체험, 탐구 중심의 AI 융합 수업 공간입니다. 놀이하듯 배우고(Play), 스스로 익히며(Learn), 미래를 꿈꾸는(Dream) 곳이라는 뜻을 담았습니다.'});
  cb(0.06,0.17,0.02,mSteel,2.91,1.36,z-0.21);cb(0.045,0.2,0.02,mDark,2.91,1.1,z-0.21);
  // 흰 세로 패널과 유도등
  const panelTex=ctex(256,64,(g,w,h)=>{g.fillStyle='#ecebe8';g.fillRect(0,0,w,h);g.fillStyle='#bdbcb8';for(let i=1;i<5;i++)g.fillRect(i*w/5,0,1.5,h);});
  plane(0.95,2.6,new THREE.MeshLambertMaterial({map:panelTex}),'N',4.43,1.3,z-0.004);
  cb(0.16,0.2,0.07,mWhite,4.1,0.78,z-0.04);plane(0.12,0.12,bas(0x2fd39a),'N',4.1,0.76,z-0.08);
  // 창 주변과 아치 무늬
  const arch=ctex(1024,170,(g,w,h)=>{g.fillStyle='#ecebe8';g.fillRect(0,0,w,h);g.fillStyle='#c8c7c3';for(let i=1;i<12;i++)g.fillRect(i*w/12,0,1.5,h);
    const A=(x,ww,top,c,down)=>{g.fillStyle=c;g.beginPath();if(down){g.moveTo(x,0);g.lineTo(x,h-top-ww/2);g.arc(x+ww/2,h-top-ww/2,ww/2,Math.PI,0,true);g.lineTo(x+ww,0);}else{g.moveTo(x,h);g.lineTo(x,top+ww/2);g.arc(x+ww/2,top+ww/2,ww/2,Math.PI,0);g.lineTo(x+ww,h);}g.closePath();g.fill();};
    A(20,120,20,'#cfdde0');A(150,54,34,'#e7b3a6');A(210,54,52,'#b9cdb6');A(360,150,36,'#22365c',true);A(520,50,30,'#e6c36a',true);A(574,54,10,'#e3aca0',true);A(720,150,56,'#22365c');A(876,52,36,'#e6c36a');A(932,54,14,'#b9cdb6');});
  plane(4.28,0.8,new THREE.MeshLambertMaterial({map:arch}),'N',7.05,0.82,z-0.006);
  plane(4.28,0.15,new THREE.MeshLambertMaterial({map:panelTex}),'N',7.05,2.525,z-0.006);
  bx(4.9,9.0,1.25,1.28,z-0.03,0.012,mOak);bx(4.9,9.0,2.42,2.45,z-0.03,0.012,mOak);bx(4.9,4.93,1.28,2.42,z-0.03,0.012,mOak);bx(8.97,9.0,1.28,2.42,z-0.03,0.012,mOak);
  // 벤치와 방석
  bx(4.5,9.2,0,0.42,z-0.5,z,mOak);cyl(0.25,0.42,mOak,9.2,0.21,z-0.25);cyl(0.25,0.42,mOak,4.5,0.21,z-0.25);
  const cu=lam(0xf0e3a4);[5.3,6.85,8.4].forEach(x=>bx(x-0.68,x+0.68,0.42,0.5,z-0.48,z-0.04,cu));col(4.3,9.4,z-0.52,z);
  reg(bx(4.5,9.2,0.5,0.51,z-0.48,z-0.04,new THREE.MeshBasicMaterial({visible:false})),{id:'bench',name:'복도 벤치',zone:'복도',mp:new THREE.Vector3(6.85,0.75,-0.45),desc:'스마트 윈도우 앞 붙박이 벤치입니다. 쉬는 시간에 앉아 창 너머로 교실 안 활동과 전시 작품을 볼 수 있습니다.'});
  // 동쪽 문 주변, 준비실 문 주변
  slatsX(9.2,9.5,0,2.6,z,-1);plane(0.74,2.6,new THREE.MeshLambertMaterial({map:panelTex}),'N',9.87,1.3,z-0.004);
  bx(10.2,10.24,0,2.6,z-0.2,z,mOak);bx(11.39,11.43,0,2.6,z-0.2,z,mOak);bx(10.24,11.39,2.2,2.6,z-0.02,z,mOak);
  slatsX(11.43,12.25,0,2.6,z,-1);plane(0.9,2.6,new THREE.MeshLambertMaterial({map:panelTex}),'N',12.7,1.3,z-0.004);
  bx(13.14,13.2,0,2.6,z-0.12,z,mOak);bx(14.1,14.16,0,2.6,z-0.12,z,mOak);bx(13.14,14.16,2.1,2.6,z-0.04,z,mOak);
  bx(14.16,19,0,2.6,z-0.01,z,lam(0xb4d1ab));bx(14.16,19,0,0.12,z-0.015,z,lam(0x39424a));
  lab('준비실',0.3,0.11,'N',14.45,1.45,z-0.02,{bg:'#fff',color:'#222',border:'#222',r:0.2});
  // 맞은편 벽: PD실, 화장실 안내
  const nz=-3.19;plane(1.5,2.0,lam(0xf1e3b4),'S',2.3,1.0,nz);plane(0.02,2.0,lam(0x9a8f6a),'S',2.3,1.0,nz+0.002);lab('PD실',0.34,0.12,'S',2.68,1.3,nz+0.004,{bg:'#fff',color:'#222'});
  plane(0.5,2.6,lam(0x8f979c),'S',0.5,1.3,nz);const b1=lab('BOY',1.0,0.26,'S',0.5,1.3,nz+0.004,{color:'#fff'});b1.rotation.z=-Math.PI/2;
  plane(0.5,2.6,lam(0x8f979c),'S',6.4,1.3,nz);const b2=lab('GIRL',1.0,0.26,'S',6.4,1.3,nz+0.004,{color:'#fff'});b2.rotation.z=-Math.PI/2;
  plane(1.0,2.1,lam(0x5d6468),'S',1.3,1.05,nz);plane(1.0,2.1,lam(0x5d6468),'S',7.2,1.05,nz);
  for(let x=9;x<18;x+=3){plane(1.0,2.05,lam(0xe2ddd2),'S',x,1.03,nz);}
})();
// 스마트 윈도우
const smart={on:false};
(function(){const m=new THREE.MeshPhongMaterial({color:0xcfe6ee,transparent:true,opacity:0.14,shininess:100,side:THREE.DoubleSide,depthWrite:false});
  const w=new THREE.Mesh(new THREE.PlaneGeometry(4.04,1.14),m);w.position.set(6.95,1.85,-0.1);scene.add(w);[6.27,7.63].forEach(x=>bx(x-0.004,x+0.004,1.28,2.42,-0.105,-0.095,mAlu));
  reg(w,{id:'smart',name:'스마트 윈도우',zone:'복도',mp:new THREE.Vector3(6.95,2.2,-0.3),desc:'전기를 넣으면 투명해지고 끄면 불투명해지는 유리입니다. 평소에는 복도에서 수업을 참관할 수 있게 투명하게 두고, 집중이 필요한 활동 때는 불투명하게 바꿉니다. 누를 때마다 바뀝니다.',
    act(){smart.on=!smart.on;const a=m.opacity,b=smart.on?0.93:0.14;anim(0.5,k=>{m.opacity=a+(b-a)*k;m.color.setHex(smart.on?0xf2f6f6:0xcfe6ee);});tone(smart.on?420:640,0,0.15,'sine',0.05);bubble(new THREE.Vector3(6.95,2.25,P.z<0?-0.4:0.3),smart.on?'불투명':'투명',1.6);}});
})();

/* =========================================================
   4. 전면 교수 공간(서쪽)
   ========================================================= */
let padOpen=null;
(function(){
  // 나무 징두리, 곡선 화이트보드
  bx(0,0.02,0,0.95,0.3,CZ-0.3,mOak);for(let z=0.9;z<6.8;z+=0.75)bx(0.02,0.022,0,0.95,z,z+0.006,mOakD);
  bx(0,0.03,0.9,2.32,6.3,6.95,mOak);bx(0,0.05,2.2,2.32,0.6,6.95,mOak);
  cb(0.03,0.03,6.3,bas(0xffe2b0),0.06,2.36,3.78);
  const BW=5.3,BH=1.25;const sh=new THREE.Shape();const R=0.72;sh.moveTo(R,0);sh.lineTo(BW,0);sh.lineTo(BW,BH);sh.lineTo(0,BH);sh.lineTo(0,R);sh.absarc(R,R,R,Math.PI,Math.PI*1.5,false);
  const wc=document.createElement('canvas');wc.width=1024;wc.height=242;const wg=wc.getContext('2d');wg.fillStyle='#fbfcfc';wg.fillRect(0,0,1024,242);
  
  const wt=new THREE.CanvasTexture(wc);wt.repeat.set(1/BW,1/BH);wt.anisotropy=4;
  const wb=new THREE.Mesh(new THREE.ShapeGeometry(sh,24),new THREE.MeshBasicMaterial({map:wt}));wb.rotation.y=Math.PI/2;wb.position.set(0.045,0.95,6.2);scene.add(wb);
  const fr=new THREE.Mesh(new THREE.ShapeGeometry((()=>{const s=new THREE.Shape();const o=0.05,R2=R+o;s.moveTo(R2-o,-o);s.lineTo(BW+o,-o);s.lineTo(BW+o,BH+o);s.lineTo(-o,BH+o);s.lineTo(-o,R2-o);s.absarc(R,R,R2,Math.PI,Math.PI*1.5,false);return s;})(),24),mOak);fr.rotation.y=Math.PI/2;fr.position.set(0.04,0.95,6.2);scene.add(fr);
  reg(wb,{id:'wboard',name:'곡선 화이트보드',zone:'AI꿈터',mp:new THREE.Vector3(0.2,2.3,2.2),desc:'전면 벽 전체를 쓰는 곡선 유리 화이트보드입니다. 뒤에 철판이 들어 있어 자석 게시판으로도 씁니다. 눌러서 직접 글씨를 써 보세요.',act(){openPad(wc,wt,'화이트보드에 써 보세요',['#111','#e0492f','#1f6fd6','#1a9a55'],'#fbfcfc',6);}});
  // 온도 조절기, 조명 스위치(북쪽 벽)
  [0.2,0.36].forEach(x=>{bx(x-0.06,x+0.06,1.38,1.5,0,0.02,mWhite);plane(0.07,0.04,bas(0x8aa7e8),'S',x,1.46,0.022);});
  const sw=bx(0.2,0.44,1.14,1.27,0,0.02,mWhite);[0.24,0.32,0.4].forEach(x=>bx(x-0.03,x+0.03,1.16,1.25,0.02,0.026,lam(0xe9e9e4)));
  reg(sw,{id:'light',name:'조명 스위치',zone:'AI꿈터',desc:'교실 조명을 켜고 끕니다. 조명을 끄면 간판과 전시대의 간접 조명이 더 잘 보입니다.',act(){lightsOn=!lightsOn;hemi.intensity=lightsOn?0.95:0.3;sun.intensity=lightsOn?0.36:0.1;ledBars.forEach(b=>b.material.color.setHex(lightsOn?0xffffff:0x3a3d42));scene.background.setHex(lightsOn?0xbfe1f6:0x243654);ceilMat.color.setHex(lightsOn?0xf1f1ec:0x4b4e55);tone(lightsOn?700:400,0,0.06,'square',0.04);}});
  // 86형 전자칠판과 이동식 거치대
  const eb=grp(0.78,0,3.35);const scr=new THREE.Group();scr.position.y=1.5;eb.add(scr);
  cb(0.07,1.17,1.98,mBlack,0,0,0,scr);const ec=document.createElement('canvas');ec.width=1024;ec.height=576;const et=new THREE.CanvasTexture(ec);et.anisotropy=4;
  const es=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.07),new THREE.MeshBasicMaterial({map:et}));es.rotation.y=Math.PI/2;es.position.x=0.037;scr.add(es);cb(0.04,0.04,0.3,mDark,0.02,0.6,0,scr);
  const st=lam(0x16181b);[ -0.35,0.35].forEach(z=>{cb(0.08,1.5,0.08,st,-0.03,0.78,z,eb);cb(0.7,0.05,0.09,st,0,0.08,z,eb);[-0.3,0.3].forEach(x=>cyl(0.035,0.04,mDark,x,0.035,z,eb).rotation.x=Math.PI/2);});cb(0.05,0.05,0.8,st,-0.03,0.5,0,eb);
  col(0.4,1.2,2.3,4.4);
  let slide=-1;
  function drawE(){const g=ec.getContext('2d'),w=1024,h=576;if(slide<0){g.fillStyle='#0c0d0f';g.fillRect(0,0,w,h);g.fillStyle='#16181c';g.fillRect(60,60,w-120,h-120);et.needsUpdate=true;return;}
    const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#12305e');gr.addColorStop(1,'#1f6fd6');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
    if(slide===0){g.font='900 96px '+FONT;g.fillText('AI꿈터 개소식',w/2,210);g.font='700 44px '+FONT;g.fillText('화성바른초등학교 AI 융합형 교육실',w/2,310);g.fillStyle='#ffd54a';g.font='800 40px '+FONT;g.fillText('Play. Learn. Dream',w/2,400);}
    if(slide===1){g.font='900 58px '+FONT;g.fillText('공간 구성',w/2,80);g.textAlign='left';g.font='700 34px '+FONT;['1. 모둠 탐구존: 교과 연계 AI 융합 수업','2. 전면 교수 공간: 수업 안내, 발표와 공유','3. 준비실: 교구와 기자재 보관','4. 스마트 윈도우: 복도에서 수업 참관','5. 사물함과 AI 도서','6. 후면 전시 공간과 야외 AI놀이터'].forEach((s,i)=>g.fillText(s,150,165+i*62));}
    if(slide===2){g.font='900 58px '+FONT;g.fillText('오늘의 수업',w/2,90);g.fillStyle='#fff';rr(g,140,150,744,330,26);g.fill();g.fillStyle='#12305e';g.font='900 60px '+FONT;g.fillText('데이터로 세상 읽기',w/2,250);g.font='700 34px '+FONT;g.fillText('모으고, 정리하고, AI에게 가르쳐 봅시다',w/2,340);g.fillStyle='#1f6fd6';g.font='700 30px '+FONT;g.fillText('모둠별 크롬북을 준비하세요',w/2,415);}
    if(slide===3){g.font='900 50px '+FONT;g.fillText('학생 화면 함께 보기',w/2,70);for(let i=0;i<12;i++){const x=90+(i%4)*218,y=130+Math.floor(i/4)*142;g.fillStyle='#fff';rr(g,x,y,190,118,10);g.fill();g.fillStyle=pick(['#bfe1f6','#ffe7a8','#d7f0c8','#f6d0d8']);g.fillRect(x+10,y+10,170,74);g.fillStyle='#12305e';g.font='700 20px '+FONT;g.fillText((Math.floor(i/2)+1)+'모둠 '+(i%2+1),x+95,y+100);}}
    et.needsUpdate=true;}
  drawE();
  reg(scr,{id:'eboard',name:'86형 전자칠판',zone:'AI꿈터',desc:'손이나 펜으로 쓰는 86형 인터랙티브 화이트보드입니다. 이동식 거치대에 달려 있어 모둠 사이로 옮겨 쓸 수 있습니다. 누를 때마다 화면이 넘어갑니다.',act(){slide=slide>=3?-1:slide+1;drawE();tone(660,0,0.08,'sine',0.05);}});
  let up=false;const leg=cb(0.12,0.6,0.86,new THREE.MeshBasicMaterial({visible:false}),-0.03,0.45,0,eb);
  reg(leg,{id:'estand',name:'이동식 거치대',zone:'AI꿈터',mp:new THREE.Vector3(0.9,0.75,3.35),desc:'전자칠판을 싣고 움직이는 거치대입니다. 저학년과 고학년 눈높이에 맞춰 화면 높이를 바꿀 수 있습니다. 누르면 높이가 바뀝니다.',act(){up=!up;const a=scr.position.y,b=up?1.72:1.5;anim(0.8,k=>scr.position.y=a+(b-a)*ease(k));tone(200,0,0.5,'sawtooth',0.02);}});
  // 교사 책상, 작업대, 싱크대
  const tx0=1.95,tx1=2.75;
  function desk(z0,z1){bx(tx0,tx1,0.705,0.735,z0,z1,mMaple);[[tx0+0.04,z0+0.04],[tx1-0.04,z0+0.04],[tx0+0.04,z1-0.04],[tx1-0.04,z1-0.04]].forEach(p=>cb(0.06,0.705,0.06,mWhite,p[0],0.352,p[1]));bx(tx1-0.1,tx1-0.085,0.3,0.68,z0+0.08,z1-0.08,mMaple);bx(tx0+0.3,tx0+0.38,0.737,0.74,(z0+z1)/2-0.22,(z0+z1)/2+0.22,mWhite);}
  desk(4.9,6.5);desk(3.1,4.9);
  // 가림판(초록 패브릭)
  bx(tx1+0.005,tx1+0.025,0.36,1.12,4.8,6.6,lam(0xa9c79a));[5.25,6.2].forEach(z=>bx(tx1+0.025,tx1+0.032,0.7,0.84,z-0.012,z+0.012,mWhite));[4.86,6.54].forEach(z=>cb(0.05,0.36,0.05,mWhite,tx1+0.015,0.18,z));
  // 모니터 2대
  const mon=[];[5.35,5.98].forEach((z,i)=>{const g=grp(2.5,0.735,z);cb(0.2,0.015,0.24,mBlack,0,0.008,0,g);cb(0.04,0.3,0.05,mBlack,0.03,0.16,0,g);cb(0.03,0.36,0.58,mBlack,0,0.4,0,g);
    const c=document.createElement('canvas');c.width=512;c.height=300;const t=new THREE.CanvasTexture(c);const s=new THREE.Mesh(new THREE.PlaneGeometry(0.55,0.33),new THREE.MeshBasicMaterial({map:t}));s.rotation.y=-Math.PI/2;s.position.set(-0.016,0.4,0);g.add(s);mon.push({c,t,i});
    lab('LG',0.07,0.035,'E',0.017,0.4,0,{color:'#777'},g);});
  cb(0.05,0.03,0.07,mDark,2.5,1.33,5.98);
  let monOn=false;function drawMon(){mon.forEach(m=>{const g=m.c.getContext('2d');g.fillStyle=monOn?'#eaf2fb':'#0b0c0e';g.fillRect(0,0,512,300);if(monOn){g.fillStyle='#12305e';g.fillRect(0,0,512,36);g.fillStyle='#fff';g.font='700 20px '+FONT;g.fillText(m.i?'수업 자료':'학생 화면 함께 보기',14,25);
      if(m.i===0){for(let k=0;k<12;k++){g.fillStyle=pick(['#bfe1f6','#ffe7a8','#d7f0c8','#f6d0d8']);g.fillRect(16+(k%4)*124,50+Math.floor(k/4)*82,112,70);}}else{g.fillStyle='#12305e';g.font='800 34px '+FONT;g.fillText('데이터로 세상 읽기',90,130);g.fillStyle='#1f6fd6';g.fillRect(90,160,330,12);g.fillRect(90,190,240,12);g.fillRect(90,220,290,12);}}m.t.needsUpdate=true;});}
  drawMon();
  const kb=cb(0.14,0.02,0.44,lam(0xd7dadd),2.2,0.75,5.45);cb(0.06,0.03,0.1,mDark,2.2,0.755,5.95);cb(0.22,0.004,0.26,mBlack,2.2,0.739,5.95);
  reg(kb,{id:'tpc',name:'교사용 컴퓨터',zone:'AI꿈터',mp:new THREE.Vector3(2.4,1.45,5.66),desc:'교사 책상의 컴퓨터입니다. 화면 공유 프로그램으로 학생 크롬북 화면을 한눈에 보고, 필요한 화면을 전자칠판으로 보내 함께 살펴봅니다. 누르면 모니터가 켜지고 꺼집니다.',act(){monOn=!monOn;drawMon();tone(monOn?880:440,0,0.1,'sine',0.05);}});
  // 3단 이동서랍, 옷장 및 PC함, 의자
  const dr=grp(2.3,0,5.1);cb(0.6,0.62,0.4,mWhite,0,0.33,0,dr);[0.16,0.36,0.52].forEach(y=>{cb(0.01,0.14,0.36,lam(0xeeeeea),-0.305,y,0,dr);cb(0.012,0.03,0.12,mSteel,-0.31,y,0,dr);});cb(0.6,0.025,0.4,mMaple,0,0.65,0,dr);
  bx(tx0,tx1+0.07,0,1.155,6.52,6.92,mMaple);bx(tx0-0.004,tx0,0.05,0.6,6.56,6.88,mWhite);bx(tx0-0.004,tx0,0.66,1.1,6.56,6.88,lam(0xcdb48c));
  cb(0.4,0.42,0.18,mBlack,2.3,0.9,6.72);for(let i=0;i<7;i++)cb(0.2,0.27,0.02,lam(pick([0x2aa7c9,0xe6a23c,0xd9534f,0x7b6cc4,0x5aa469])),2.6,1.29,6.56+i*0.024);
  const ch=grp(1.42,0,5.66);cb(0.46,0.07,0.46,lam(0xe9e9e6),0,0.47,0,ch);cb(0.05,0.55,0.44,lam(0xe9e9e6),-0.23,0.8,0,ch);cb(0.05,0.16,0.26,lam(0xe9e9e6),-0.24,1.2,0,ch);cyl(0.03,0.4,mSteel,0,0.24,0,ch);for(let k=0;k<5;k++){const a=k*1.2566;const l=cb(0.3,0.03,0.04,lam(0xe9e9e6),Math.cos(a)*0.15,0.05,Math.sin(a)*0.15,ch);l.rotation.y=-a;}
  // 싱크대(인조대리석)
  const sx0=1.95,sx1=2.85,sz0=2.5,sz1=3.1;bx(sx0,sx1,0,0.74,sz0,sz1,mWhite);bx(sx0-0.01,sx1+0.01,0.74,0.77,sz0-0.01,sz1+0.01,lam(0xe9e7e1));bx(sx0+0.2,sx1-0.2,0.72,0.772,sz0+0.1,sz1-0.1,lam(0x8d949a));
  bx(sx1,sx1+0.004,0.08,0.7,sz0+0.04,sz1-0.04,lam(0xeeeeea));cb(0.012,0.14,0.02,mSteel,sx1+0.008,0.55,sz0+0.3);
  const fa=grp(sx0+0.12,0.77,2.8);cyl(0.016,0.28,mSteel,0,0.14,0,fa);const sp=cb(0.2,0.025,0.025,mSteel,0.09,0.28,0,fa);cb(0.03,0.05,0.03,mSteel,0.18,0.255,0,fa);cb(0.02,0.02,0.09,mSteel,0,0.09,0.06,fa);
  const water=cyl(0.011,0.24,new THREE.MeshBasicMaterial({color:0x8fd3ff,transparent:true,opacity:0.75}),sx0+0.3,0.89,2.8);water.visible=false;
  const sinkHit=bx(sx0,sx1,0.77,1.08,sz0,sz1,new THREE.MeshBasicMaterial({visible:false}));
  reg(sinkHit,{id:'sink',name:'싱크대',zone:'AI꿈터',mp:new THREE.Vector3(2.4,1.2,2.8),desc:'교실 안에 둔 인조대리석 싱크대입니다. 만들기와 실험 뒤에 바로 손을 씻고 도구를 정리할 수 있습니다. 누르면 물이 나옵니다.',act(){water.visible=!water.visible;if(water.visible){for(let i=0;i<6;i++)tone(rnd(900,2200),i*0.05,0.08,'sine',0.015);}}});
  ups.push((dt,t)=>{if(water.visible)water.scale.x=water.scale.z=1+Math.sin(t*30)*0.12;});
  col(1.88,2.9,2.45,6.95);col(1.15,1.7,5.4,5.95);
})();

/* =========================================================
   5. 북쪽: 사물함, AI 도서, 학생 작품, 스피커
   ========================================================= */
function books(p,x0,x1,y,z,cols_,hmin,hmax,lean){let x=x0;while(x<x1-0.012){const w=rnd(0.012,0.028),h=rnd(hmin,hmax);const b=cb(w,h,0.2,lam(pick(cols_)),x+w/2,y+h/2,z,p);if(lean&&Math.random()<0.12)b.rotation.z=rnd(-0.15,0.15);x+=w+0.002;}}
(function(){const x0=4.4,n=6,w=0.8,d=0.42;
  for(let i=0;i<n;i++){const ux=x0+i*w;bx(ux,ux+w,0,0.86,0,d,mWhite);
    for(let r=0;r<2;r++)for(let c=0;c<2;c++){const g=grp(ux+c*0.4+0.008,0.03+r*0.415,d+0.006);const dm=cb(0.384,0.4,0.016,lam(0xf3f3ef),0.192,0.2,0,g);cb(0.03,0.13,0.012,mSteel,0.05,0.24,0.012,g);
      g.userData.it={id:'locker',name:'학생 사물함',zone:'AI꿈터',desc:'모둠 활동 때 가방과 준비물을 넣어 두는 사물함입니다. 위 칸은 열린 선반으로 AI 관련 도서를 꽂아 두었습니다. 문을 누르면 열리고 닫힙니다.',act(){g.userData.o=!g.userData.o;const a=g.rotation.y,b=g.userData.o?-1.7:0;anim(0.4,k=>g.rotation.y=a+(b-a)*ease(k));tone(300,0,0.06,'square',0.03);},nomark:i!==1||r!==1||c!==0,obj:g};if(!g.userData.it.nomark)items.push(g.userData.it);}
    bx(ux,ux+w,0.86,0.88,0,d,mOak);bx(ux,ux+0.018,0.88,1.17,0,d,mOak);bx(ux+w-0.018,ux+w,0.88,1.17,0,d,mOak);bx(ux,ux+w,0.88,1.17,0,0.018,mOak);}
  bx(x0-0.01,x0+n*w+0.01,1.17,1.2,0,d+0.01,mWhite);col(x0-0.05,x0+n*w+0.05,0,d+0.06);
  const BC=[0xe94f64,0x2aa7c9,0xf2c230,0x5aa469,0x7b6cc4,0xf08a24,0x3d6fd1,0xe9e9e4,0xd9534f,0x34b3a0];
  books(scene,4.75,5.12,0.88,0.2,BC,0.2,0.26,true);
  books(scene,6.02,6.2,0.88,0.2,BC,0.03,0.05);books(scene,6.3,6.75,0.88,0.2,BC,0.2,0.27,true);
  books(scene,6.85,7.25,0.88,0.2,[0xf2c230,0xf5cc3a,0xefbd22],0.24,0.25);books(scene,7.3,7.56,0.88,0.2,[0x56705f,0x4f6a58],0.19,0.2);
  books(scene,8.45,9.15,0.88,0.2,[0xe57ba6,0x57b6d9,0xf0d24e,0x7dc47a,0xb48be0,0x4f86d9],0.2,0.21);
  const bk=bx(6.02,7.56,0.88,1.17,0.1,0.32,new THREE.MeshBasicMaterial({visible:false}));
  reg(bk,{id:'books',name:'AI 도서 선반',zone:'AI꿈터',mp:new THREE.Vector3(6.8,1.05,0.5),desc:'초등학생이 쉽고 재미있게 읽을 수 있는 AI, 과학, 융합(STEAM) 도서를 학년군별로 골라 두었습니다. 수업 중 궁금한 점이 생기면 바로 꺼내 읽습니다.'});
  // 마샬 스피커
  const ms=grp(5.6,0.88,0.22);cb(0.4,0.26,0.2,lam(0xe9e2cf),0,0.14,0,ms);cb(0.36,0.2,0.006,lam(0xcfc6a8),0,0.14,0.101,ms);lab('Marshall',0.2,0.05,'S',0,0.15,0.106,{color:'#b08a3a',weight:'italic 700'},ms);cb(0.2,0.012,0.05,lam(0xb08a3a),0,0.275,0,ms);
  let playing=false;reg(ms,{id:'marshall',name:'블루투스 스피커',zone:'AI꿈터',desc:'음악 감상, AI 작곡 수업, 발표 배경 음악에 쓰는 고출력 블루투스 스피커입니다. 누르면 짧은 멜로디가 나옵니다.',act(){if(playing)return;playing=true;ensureAudio();[523,659,784,1047,784,659,523,784].forEach((f,i)=>{tone(f,i*0.22,0.3,'triangle',0.1);tone(f/2,i*0.22,0.3,'sine',0.06);});const b=bubble(wpos(ms,0.5),'♪ ♫ ♪',1.9);anim(1.9,k=>{ms.scale.setScalar(1+Math.sin(k*40)*0.02);},()=>{ms.scale.setScalar(1);playing=false;});}});
  // 로엘 이동식 앰프와 무선 마이크
  const am=grp(8.0,0.88,0.2);cb(0.28,0.26,0.2,lam(0x17181b),0,0.13,0,am);cyl(0.085,0.01,lam(0x2c2e33),0,0.11,0.101,am).rotation.x=Math.PI/2;lab('ROEL',0.09,0.035,'S',0,0.22,0.103,{bg:'#111',color:'#e7c23a'},am);cb(0.2,0.03,0.04,lam(0x17181b),0,0.29,0,am);
  const mic=cyl(0.016,0.2,mBlack,-0.24,0.016,0.03,am);mic.rotation.z=Math.PI/2;
  reg(am,{id:'amp',name:'이동식 앰프와 무선 마이크',zone:'AI꿈터',desc:'발표와 야외 수업에 들고 나가는 이동식 블루투스 앰프와 무선 마이크입니다. 폴딩도어를 열고 AI놀이터에서 발표할 때 씁니다. 누르면 마이크 시험을 합니다.',act(){ensureAudio();tone(180,0,0.12,'sine',0.14);tone(180,0.25,0.12,'sine',0.14);tone(1200,0.5,0.25,'sine',0.03);bubble(wpos(am,0.5),'아아, 마이크 시험 중',2);}});
  // 학생 작품 1: 운동량 측정기
  const e1=grp(7.25,1.2,0.2);const bd=label('움직여야 산다!\n운동량 측정기',0.4,0.28,{bg:'#fff',color:'#1b4fa8',border:'#1b4fa8',pw:512,fs:0.2});bd.position.set(0,0.16,0);bd.rotation.x=-0.3;e1.add(bd);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.035,0.008,8,20),bas(0xe53935));ring.position.set(-0.1,0.14,0.05);ring.rotation.x=-0.3;e1.add(ring);cb(0.05,0.04,0.006,mBlack,0,0.13,0.05,e1);
  const fan=grp(0.12,0.16,0.07,e1);cb(0.1,0.012,0.004,lam(0xf2c230),0,0,0,fan);cb(0.012,0.1,0.004,lam(0xf2c230),0,0,0,fan);
  let ex=0,exRun=false;reg(e1,{id:'work1',name:'학생 작품: 운동량 측정기',zone:'AI꿈터',desc:'마이크로비트의 가속도 센서로 몸의 움직임을 셉니다. 운동량이 적으면 빨간 불, 충분하면 초록 불이 켜지고 선풍기가 돌아갑니다. 누르면 운동을 시작합니다.',act(){if(exRun)return;exRun=true;ex=0;const p=wpos(e1,0.5);anim(3,k=>{ex=Math.floor(k*30);ring.material.color.setHSL(k*0.33,0.9,0.5);},()=>{bubble(p,'운동량 30회, 목표 달성!',2.4);tone(784,0,0.12);tone(1047,0.13,0.2);anim(2.6,k=>{fan.rotation.z+=0.5;},()=>{exRun=false;ring.material.color.setHex(0xe53935);});});}});
  // 학생 작품 2: 인공지능 잔반량 측정기
  const e2=grp(8.05,1.2,0.22);const w2=cb(0.5,0.42,0.012,mWhite,0,0.2,-0.06,e2);w2.rotation.x=-0.25;[-0.25,0.25].forEach(x=>{const s=cb(0.012,0.4,0.24,mWhite,x,0.19,0.02,e2);});cb(0.5,0.012,0.3,mWhite,0,0.006,0.04,e2);
  lab('인공지능\n잔반량 측정기',0.24,0.09,'S',0.05,0.36,0.0,{bg:'#fff',color:'#111',fs:0.36},e2).rotation.x=-0.25;
  const pic=ctex(256,160,(g,w,h)=>{g.fillStyle='#8cc66a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='800 20px '+FONT;g.textAlign='center';g.fillText('참 잘했어요',64,30);g.fillText('더 노력해요',192,30);g.fillStyle='#ffe082';g.fillRect(20,50,88,90);g.fillStyle='#ffab91';g.fillRect(148,50,88,90);});
  const pc=plane(0.22,0.14,new THREE.MeshBasicMaterial({map:pic}),'S',0.03,0.2,-0.035,e2);pc.rotation.x=-0.25;cb(0.04,0.03,0.04,mBlack,-0.12,0.42,-0.1,e2);
  const arr=grp(0.03,0.1,0.02,e2);cb(0.02,0.09,0.006,lam(0xf2c230),0,0.045,0,arr);arr.rotation.z=0.5;
  const tray=cb(0.2,0.012,0.14,mSteel,0,0.02,0.12,e2);const food=[];for(let i=0;i<6;i++)food.push(cb(0.03,0.02,0.03,lam(pick([0xd98a3d,0x7cb342,0xf5f0e0])),rnd(-0.07,0.07),0.035,0.12+rnd(-0.04,0.04),e2));
  let left=true;reg(e2,{id:'work2',name:'학생 작품: 인공지능 잔반량 측정기',zone:'AI꿈터',desc:'카메라가 식판 사진을 보고 남긴 음식이 많은지 적은지 판단합니다. 결과에 따라 화살표가 움직입니다. 누를 때마다 식판이 바뀝니다.',act(){left=!left;food.forEach((f,i)=>f.visible=left||i<1);const a=arr.rotation.z,b=left?-0.5:0.5;anim(0.5,k=>arr.rotation.z=a+(b-a)*ease(k));bubble(wpos(e2,0.6),left?'잔반 많음: 더 노력해요':'잔반 거의 없음: 참 잘했어요',2.4);tone(left?330:880,0,0.2);}});
  // 학생 작품 3: 이미지 인식 인공지능 분리수거 장치
  const e3=grp(8.82,1.2,0.2);const b3=cb(0.5,0.8,0.012,mWhite,0,0.4,-0.08,e3);b3.rotation.x=-0.12;cb(0.56,0.012,0.26,mWhite,0,0.006,0.03,e3);
  [-0.28,-0.093,0.093,0.28].forEach(x=>cb(0.01,0.3,0.24,mWhite,x,0.15,0.03,e3));
  lab('이미지 인식\n인공지능\n분리수거 장치',0.16,0.13,'S',-0.15,0.7,-0.115,{bg:'#eef3ff',color:'#1b3f8a',border:'#1b3f8a',fs:0.26},e3);
  const binL=[['플라스틱','#1e88e5'],['유리','#e57ba6'],['캔','#26a69a']].map((b,i)=>{const m=lab(b[0],0.12,0.1,'S',-0.186+i*0.186,0.36,-0.075,{bg:'#fff',color:b[1],border:b[1],fs:0.3},e3);return m;});
  cb(0.05,0.035,0.05,mBlack,0.03,0.83,-0.12,e3);
  const it3=cb(0.05,0.09,0.05,lam(0xe53935),0,0.7,0,e3);it3.visible=false;let busy3=false;
  reg(e3,{id:'work3',name:'학생 작품: 이미지 인식 분리수거 장치',zone:'AI꿈터',desc:'카메라에 물건을 비추면 AI가 플라스틱, 유리, 캔을 구별해서 알맞은 칸으로 보냅니다. 학생들이 직접 사진을 모아 학습시킨 모델을 씁니다. 누르면 물건을 하나 넣습니다.',act(){if(busy3)return;busy3=true;const k=Math.floor(Math.random()*3);it3.material.color.setHex([0x9fd8ff,0x8bd17c,0xe53935][k]);it3.visible=true;it3.position.set(0,0.7,0);const nm=['플라스틱','유리','캔'][k];
    bubble(wpos(e3,1.0),'인식 중...',0.9);tone(600,0,0.08);setTimeout(()=>{bubble(wpos(e3,1.0),'인식 결과: '+nm+' ('+(92+Math.floor(Math.random()*7))+'%)',2.2);tone(880,0,0.1);tone(1175,0.12,0.15);const tx=-0.186+k*0.186;anim(0.9,q=>{it3.position.x=tx*ease(q);it3.position.y=0.7-0.62*q*q;},()=>{setTimeout(()=>{it3.visible=false;busy3=false;},700);});},900);}});
  cb(0.24,0.004,0.32,lam(0x30343a),5.0,1.203,0.2);
  // 벽시계
  const ck=grp(3.88,2.0,0.225);cyl(0.2,0.03,mBlack,0,0,0,ck,32).rotation.x=Math.PI/2;cyl(0.18,0.032,bas(0xffffff),0,0,0.001,ck,32).rotation.x=Math.PI/2;
  for(let i=0;i<12;i++){const a=i/12*6.283;cb(0.008,0.03,0.002,mBlack,Math.sin(a)*0.155,Math.cos(a)*0.155,0.018,ck).rotation.z=-a;}
  const hh=grp(0,0,0.019,ck),mh=grp(0,0,0.02,ck);cb(0.012,0.09,0.002,mBlack,0,0.045,0,hh);cb(0.008,0.14,0.002,mBlack,0,0.07,0,mh);
  ups.push(()=>{const d=new Date();mh.rotation.z=-(d.getMinutes()+d.getSeconds()/60)/60*6.283;hh.rotation.z=-((d.getHours()%12)+d.getMinutes()/60)/12*6.283;});
})();

/* =========================================================
   6. 후면 전시 공간(동쪽 벽)
   ========================================================= */
let focus=null;
(function(){const X=CX;
  slatsZ(0.5,5.6,0,2.6,X,-1);bx(X-0.02,X,2.6,H,0.5,6.92,mOak);bx(X-0.02,X,0,2.6,5.6,5.62,mOak);
  cb(0.03,0.03,6.3,bas(0xffffff),X-0.05,2.62,3.7);
  // 조명 간판
  const st=ctex(1024,512,(g,w,h)=>{g.textAlign='center';g.textBaseline='middle';g.font='900 220px '+FONT;g.shadowColor='#cfeaff';g.shadowBlur=46;g.fillStyle='#fff';g.fillText('AI꿈터',w/2,170);g.fillText('AI꿈터',w/2,170);g.shadowBlur=8;g.fillText('AI꿈터',w/2,170);
    g.shadowBlur=30;g.fillStyle='#0d0f12';rr(g,170,330,684,104,52);g.fill();g.shadowBlur=0;g.strokeStyle='#eaf6ff';g.lineWidth=5;rr(g,170,330,684,104,52);g.stroke();g.fillStyle='#fff';g.font='800 62px '+FONT;g.fillText('Play. Learn. Dream',w/2,385);});
  const sg=plane(2.5,1.25,new THREE.MeshBasicMaterial({map:st,transparent:true,depthWrite:false}),'W',X-0.06,1.72,1.55);
  reg(sg,{id:'sign_e',name:'AI꿈터 조명 간판',zone:'AI꿈터',mp:new THREE.Vector3(X-0.3,2.45,1.55),desc:'후면 전시 공간의 조명 간판입니다. 나무 루버 벽 위에 글자 뒤에서 빛이 퍼지는 방식으로 만들어, 교실의 상징이자 사진을 찍는 자리가 됩니다.'});
  // 학교 이름
  const nm=ctex(1024,128,(g,w,h)=>{g.fillStyle='#16324f';g.beginPath();g.arc(70,64,56,0,7);g.fill();g.strokeStyle='#dfe9f2';g.lineWidth=4;g.beginPath();g.arc(70,64,48,0,7);g.stroke();g.fillStyle='#7ccf7a';g.beginPath();g.ellipse(56,66,16,8,-0.6,0,7);g.fill();g.beginPath();g.ellipse(84,66,16,8,0.6,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(70,48,9,0,7);g.fill();
    g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=6;g.shadowOffsetY=3;g.fillStyle='#eeeeea';g.font='900 86px '+FONT;g.textBaseline='middle';g.fillText('화성바른초등학교',150,68);});
  plane(2.0,0.25,new THREE.MeshBasicMaterial({map:nm,transparent:true}),'W',X-0.05,2.44,4.45);
  (function(){const im=new Image();im.onload=()=>{const g=nm.image.getContext('2d');g.shadowColor='transparent';g.clearRect(0,0,140,128);g.save();g.beginPath();g.arc(70,64,60,0,7);g.clip();g.drawImage(im,10,4,120,120);g.restore();nm.needsUpdate=true;};im.src=(typeof LOGO_URI!=='undefined'?LOGO_URI:'logo.png');})();
  // 흰색 전시대(간접 조명)
  const NZ0=2.5,NZ1=5.6,NY0=0.85,NY1=2.3;const W_=NZ1-NZ0,Hh=NY1-NY0;
  const rsh=(w,h,r)=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(w,0);s.lineTo(w,h-r);s.absarc(w-r,h-r,r,0,Math.PI/2,false);s.lineTo(r,h);s.absarc(r,h-r,r,Math.PI/2,Math.PI,false);s.lineTo(0,0);return s;};
  const frame=new THREE.Mesh(new THREE.ExtrudeGeometry(rsh(W_,Hh,0.3),{depth:0.1,bevelEnabled:false}),mWhite);frame.rotation.y=-Math.PI/2;frame.position.set(X-0.02,NY0,NZ0);scene.add(frame);
  const nt=ctex(512,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);const gr=g.createRadialGradient(w/2,h*0.55,h*0.2,w/2,h*0.55,w*0.62);gr.addColorStop(0,'#e3e6ea');gr.addColorStop(0.75,'#eef0f3');gr.addColorStop(1,'#ffffff');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#c5c9cf';g.fillRect(w/3,0,1.5,h);g.fillRect(w*2/3,0,1.5,h);});
  nt.repeat.set(1/(W_-0.12),1/(Hh-0.06));
  const niche=new THREE.Mesh(new THREE.ShapeGeometry(rsh(W_-0.12,Hh-0.06,0.25),16),new THREE.MeshBasicMaterial({map:nt}));niche.rotation.y=-Math.PI/2;niche.position.set(X-0.125,NY0,NZ0+0.06);scene.add(niche);
  // 자석 블록 벽
  const BCOL=[0xe53935,0x1e88e5,0xfdd835,0x43a047,0xfb8c00,0x1565c0,0x8e8e8e,0xffffff,0x212121];
  function magnet(y,z){const b=cb(0.022,0.045,0.09,lam(pick(BCOL)),X-0.14,y,z);b.rotation.x=rnd(-1.2,1.2);b.userData.pass=true;return b;}
  // 하부 수납장
  const cx0=X-0.6;bx(cx0,X,0.08,0.82,2.4,5.65,mOak);bx(cx0+0.02,X,0,0.08,2.42,5.63,mWhite);bx(cx0-0.015,X,0.82,0.855,2.38,5.67,mWhite);
  [2.4,2.96,3.52,4.08,4.62,4.66,5.16].forEach(z=>bx(cx0-0.004,cx0,0.08,0.82,z,z+0.006,mOakD));bx(cx0-0.006,cx0,0,0.855,4.62,4.66,mWhite);
  col(cx0-0.05,X,1.85,5.68);
  // 원목 스툴
  const stl=grp(11.72,0,2.08);cb(0.28,0.03,0.5,lam(0x6b4027),0,0.56,0,stl);cb(0.24,0.02,0.44,lam(0xd9b98a),0,0.2,0,stl);[[-0.11,-0.2],[0.11,-0.2],[-0.11,0.2],[0.11,0.2]].forEach(p=>cb(0.03,0.56,0.03,lam(0x6b4027),p[0],0.28,p[1],stl));
  // 블록 조립판과 블록 상자
  const TOP=0.855;const plate=bx(11.86,12.2,TOP,TOP+0.008,2.55,3.45,lam(0x9a9fa6));
  const bin=grp(12.03,TOP+0.008,2.72);cb(0.2,0.14,0.3,new THREE.MeshPhongMaterial({color:0xffffff,transparent:true,opacity:0.3,depthWrite:false}),0,0.07,0,bin);for(let i=0;i<26;i++)cb(0.035,0.025,0.05,lam(pick(BCOL)),rnd(-0.07,0.07),rnd(0.015,0.09),rnd(-0.11,0.11),bin).rotation.y=rnd(0,3);cb(0.21,0.012,0.31,mWhite,0,0.146,0,bin);
  const stack={};const CELL=0.068;
  reg(plate,{id:'brick',name:'블록 조립판',zone:'AI꿈터',mp:new THREE.Vector3(12.03,1.15,3.15),desc:'블록으로 건물이나 캐릭터를 조립하는 자리입니다. 만든 작품은 전시대에 올려 둡니다. 조립판을 누르면 누른 자리에 블록이 한 층씩 쌓입니다.',act(h){if(!h)return;const i=Math.floor((h.point.x-11.86)/CELL),j=Math.floor((h.point.z-2.9)/CELL);if(j<0||i<0||i>4||j>7){toast('상자 옆 빈 판을 눌러 보세요');return;}const k=i+'_'+j;stack[k]=(stack[k]||0)+1;if(stack[k]>10){toast('더 쌓으면 무너져요');stack[k]=10;return;}
    const b=cb(CELL-0.004,0.034,CELL-0.004,lam(pick(BCOL)),11.86+(i+0.5)*CELL,TOP+0.008+0.017+(stack[k]-1)*0.034,2.9+(j+0.5)*CELL);b.userData.pass=true;cyl(0.014,0.008,b.material,0,0.021,0,b,10);anim(0.18,q=>b.scale.y=0.3+0.7*q);tone(400+stack[k]*60,0,0.06,'square',0.04);}});
  // AI 바둑 로봇(센스로봇 GO)
  const BXc=11.99,BZc=5.13,BY=TOP+0.02,SP=0.4/18;
  const btex=ctex(512,512,(g,w,h)=>{g.fillStyle='#e9eae8';g.fillRect(0,0,w,h);g.fillStyle='#c9cbc8';g.fillRect(28,28,456,456);g.strokeStyle='#1c1d1f';g.lineWidth=1.6;for(let i=0;i<19;i++){const p=40+i*24;g.beginPath();g.moveTo(40,p);g.lineTo(472,p);g.stroke();g.beginPath();g.moveTo(p,40);g.lineTo(p,472);g.stroke();}g.fillStyle='#1c1d1f';[3,9,15].forEach(a=>[3,9,15].forEach(b=>{g.beginPath();g.arc(40+a*24,40+b*24,4,0,7);g.fill();}));});
  cb(0.5,0.018,0.47,mWhite,BXc-0.02,TOP+0.009,BZc);const board=new THREE.Mesh(new THREE.PlaneGeometry(0.474,0.474),new THREE.MeshLambertMaterial({map:btex}));board.rotation.x=-Math.PI/2;board.position.set(BXc,BY,BZc);scene.add(board);
  const rb=grp(12.24,TOP,BZc);cb(0.15,0.15,0.16,mWhite,0,0.085,0,rb);cb(0.152,0.05,0.162,mBlack,0,0.06,0,rb);cb(0.19,0.14,0.11,lam(0x24262a),-0.01,0.25,0,rb);
  const fc=document.createElement('canvas');fc.width=256;fc.height=160;const ft=new THREE.CanvasTexture(fc);const fm=new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.1),new THREE.MeshBasicMaterial({map:ft}));fm.rotation.y=-Math.PI/2;fm.position.set(-0.107,0.25,0);rb.add(fm);
  function faceDraw(m){const g=fc.getContext('2d');g.fillStyle='#0b0d10';g.fillRect(0,0,256,160);g.strokeStyle='#7fe0ff';g.fillStyle='#7fe0ff';g.lineWidth=10;g.lineCap='round';if(m==='think'){g.beginPath();g.arc(78,84,22,Math.PI,0);g.stroke();g.beginPath();g.arc(178,84,22,Math.PI,0);g.stroke();}else if(m==='happy'){g.beginPath();g.arc(78,70,22,0,Math.PI);g.stroke();g.beginPath();g.arc(178,70,22,0,Math.PI);g.stroke();}else{g.beginPath();g.arc(78,80,18,0,7);g.fill();g.beginPath();g.arc(178,80,18,0,7);g.fill();}ft.needsUpdate=true;}
  faceDraw('idle');cyl(0.012,0.12,mWhite,0.03,0.37,-0.06,rb);cb(0.05,0.03,0.03,mWhite,0.012,0.43,-0.06,rb);
  const SH=new THREE.Vector3(12.22,TOP+0.13,BZc-0.09);const armYaw=grp(SH.x,SH.y,SH.z);const armBar=cb(1,0.03,0.045,mWhite,0.5,0,0,armYaw);const hand=cyl(0.022,0.06,mWhite,0,0,0);const carry=cyl(0.0095,0.006,bas(0xffffff),0,0,0);carry.visible=false;
  const BOWL=new THREE.Vector3(12.2,TOP+0.05,4.73);cyl(0.05,0.05,new THREE.MeshPhongMaterial({color:0xb9a6e6,transparent:true,opacity:0.55}),BOWL.x,TOP+0.025,BOWL.z);
  cb(0.2,0.035,0.16,mWhite,11.93,TOP+0.018,4.76);cb(0.2,0.035,0.16,mWhite,11.93,TOP+0.054,4.76);cb(0.18,0.002,0.13,lam(0xe7e7e2),11.93,TOP+0.073,4.76);
  function armTo(v){const dx=v.x-SH.x,dz=v.z-SH.z,d=Math.hypot(dx,dz);armYaw.rotation.y=Math.atan2(-dz,dx);armYaw.scale.x=Math.max(0.05,d);armBar.scale.x=1;hand.position.set(v.x,v.y+0.05,v.z);carry.position.set(v.x,v.y+0.012,v.z);}
  armTo(BOWL);
  const grid={};let turnBusy=false,last=null;
  function cellPos(i,j){return new THREE.Vector3(BXc-0.2+i*SP,BY,BZc-0.2+j*SP);}
  function putStone(i,j,white){const p=cellPos(i,j);const s=cyl(0.0098,0.006,lam(white?0xfafafa:0x151515),p.x,BY+0.003,p.z,null,14);s.userData.pass=true;grid[i+'_'+j]=white?2:1;tone(white?700:500,0,0.05,'square',0.05);}
  function robotMove(){const cand=[];for(let r=1;r<=3&&!cand.length;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const i=last[0]+a,j=last[1]+b;if(i>=0&&i<19&&j>=0&&j<19&&!grid[i+'_'+j])cand.push([i,j]);}
    if(!cand.length){turnBusy=false;return;}const c=pick(cand),tp=cellPos(c[0],c[1]);faceDraw('think');
    setTimeout(()=>{carry.visible=true;anim(0.9,k=>{const e=ease(k);const v=BOWL.clone().lerp(tp,e);v.y=BOWL.y+(tp.y-BOWL.y)*e+Math.sin(e*Math.PI)*0.09;armTo(v);},()=>{carry.visible=false;putStone(c[0],c[1],true);faceDraw('happy');
      anim(0.7,k=>{const v=tp.clone().lerp(BOWL,ease(k));v.y+=Math.sin(k*Math.PI)*0.05;armTo(v);},()=>{faceDraw('idle');turnBusy=false;});});},650);}
  board.userData.it={id:'baduk_b',nomark:true,name:'AI 바둑판',act(h){done('baduk');if(!focus){robotIt.act();return;}if(turnBusy||!h)return;const i=Math.round((h.point.x-(BXc-0.2))/SP),j=Math.round((h.point.z-(BZc-0.2))/SP);if(i<0||i>18||j<0||j>18||grid[i+'_'+j])return;putStone(i,j,false);last=[i,j];turnBusy=true;robotMove();}};
  const robotIt=reg(rb,{id:'baduk',name:'AI 바둑 로봇',zone:'AI꿈터',desc:'로봇 팔이 직접 바둑돌을 집어 두는 인공지능 바둑 로봇입니다. 입문 단계부터 수준을 고를 수 있어 AI와 겨루며 생각하는 힘을 기릅니다. 바둑판의 원하는 자리를 눌러 검은 돌을 놓으면 로봇이 흰 돌로 응수합니다. 체험판은 돌 놓기 시연만 되고 따내기 규칙은 실제 로봇에서 확인할 수 있습니다.',act(){if(!focus)setFocus(new THREE.Vector3(11.6,1.34,BZc),new THREE.Vector3(12.03,0.88,BZc));}});
})();

/* =========================================================
   7. 모둠 책상 6개와 의자 24개
   ========================================================= */
const TABLES=[];
(function(){const TY=0.72;
  function chair(x,z,ry){const g=grp(x,0,z);g.rotation.y=ry;cb(0.4,0.035,0.4,mChair,0,0.43,0,g);const b=cb(0.38,0.3,0.03,mChair,0,0.66,0.2,g);b.rotation.x=0.12;cb(0.14,0.03,0.035,lam(0x93a04f),0,0.62,0.215,g);[[-0.17,-0.17],[0.17,-0.17],[-0.17,0.19],[0.17,0.19]].forEach(p=>cb(0.025,0.43,0.025,mWhite,p[0],0.215,p[1],g));[[-0.17,0.19],[0.17,0.19]].forEach(p=>cb(0.025,0.3,0.025,mWhite,p[0],0.58,p[1]+0.015,g));}
  [5.0,7.4,9.8].forEach((x,ci)=>[2.45,5.15].forEach((z,ri)=>{
    [-0.3,0.3].forEach(dz=>{bx(x-0.6,x+0.6,TY-0.015,TY+0.015,z+dz-0.298,z+dz+0.298,mWhite);[[-0.55,-0.25],[0.55,-0.25],[-0.55,0.25],[0.55,0.25]].forEach(p=>cb(0.05,TY-0.015,0.05,mWhite,x+p[0],(TY-0.015)/2,z+dz+p[1]));});
    [-0.3,0.3].forEach(dx=>{chair(x+dx,z-0.56,Math.PI);chair(x+dx,z+0.56,0);});
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.9),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.08,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(x,0.004,z);scene.add(sh);
    col(x-0.62,x+0.62,z-0.8,z+0.8);TABLES.push({x,z,y:TY+0.015});
    cb(0.12,0.01,0.12,mGray,x+0.95,0.005,z);
  }));
})();

/* =========================================================
   8. 남쪽: 디지털시계, 공기청정기, 청소기
   ========================================================= */
(function(){
  // 디지털시계
  const dc=document.createElement('canvas');dc.width=256;dc.height=80;const dt_=new THREE.CanvasTexture(dc);cb(0.46,0.16,0.03,mBlack,8.24,2.66,CZ-0.02);plane(0.42,0.13,new THREE.MeshBasicMaterial({map:dt_}),'N',8.24,2.66,CZ-0.036);
  let lastMin=-1;ups.push(()=>{const d=new Date();if(d.getMinutes()===lastMin)return;lastMin=d.getMinutes();const g=dc.getContext('2d');g.fillStyle='#0a0a0a';g.fillRect(0,0,256,80);g.fillStyle='#ffd9a0';g.font='900 62px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),128,44);dt_.needsUpdate=true;});
  // 공기청정기
  const ap=grp(4.86,0,6.98);const rib=ctex(64,64,(g,w,h)=>{g.fillStyle='#565b62';g.fillRect(0,0,w,h);g.fillStyle='#8f959c';for(let i=0;i<w;i+=8)g.fillRect(i,0,4,h);},true);rib.repeat.set(5,1);
  cb(0.4,1.05,0.4,new THREE.MeshLambertMaterial({map:rib}),0,0.545,0,ap);cb(0.42,0.03,0.42,mBlack,0,1.08,0,ap);cyl(0.15,0.03,lam(0x4a2a22),0,1.1,0,ap,24);cb(0.4,0.02,0.4,mBlack,0,0.01,0,ap);
  const led=cb(0.02,0.14,0.012,bas(0x3a3d42),0.13,0.95,-0.205,ap);const parts=[];for(let i=0;i<14;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.018,6,6),new THREE.MeshBasicMaterial({color:0xbfe9ff,transparent:true,opacity:0.5}));s.visible=false;s.userData.pass=true;s.userData.ph=Math.random();ap.add(s);parts.push(s);}
  let apOn=false;reg(ap,{id:'air',name:'공기청정기',zone:'AI꿈터',desc:'교실 공기를 맑게 유지하는 대용량 공기청정기입니다. 야외 미세먼지 전광판의 수치와 비교하며 실내외 공기 질을 살펴보는 수업에도 씁니다. 누르면 켜지고 꺼집니다.',act(){apOn=!apOn;led.material.color.setHex(apOn?0x29d3ff:0x3a3d42);parts.forEach(s=>s.visible=apOn);tone(apOn?500:300,0,0.3,'sine',0.04);}});
  ups.push((dt,t)=>{if(!apOn)return;parts.forEach(s=>{const k=(t*0.35+s.userData.ph)%1;s.position.set(Math.sin(s.userData.ph*40+k*4)*0.12*(1+k),1.15+k*1.1,Math.cos(s.userData.ph*31+k*3)*0.12*(1+k));s.material.opacity=0.5*(1-k);});});
  col(4.62,5.1,6.74,CZ);
  // 로봇청소기와 스테이션
  cb(0.42,0.5,0.4,mWhite,3.42,0.25,7.05);cb(0.42,0.04,0.4,lam(0x595e66),3.42,0.52,7.05);cb(0.4,0.012,0.36,mBlack,3.42,0.006,6.7);
  const rv=grp(3.42,0,6.72);cyl(0.17,0.085,mWhite,0,0.05,0,rv,28);cyl(0.045,0.03,lam(0xeaeaea),0,0.105,0.04,rv,16);cb(0.1,0.03,0.02,mBlack,0,0.05,-0.165,rv);
  const WP=[[3.42,6.72],[3.42,6.45],[11.1,6.6],[10.72,3.8],[3.4,3.8],[3.4,0.95],[10.72,0.95],[10.72,3.8],[6.2,3.8],[6.2,6.55],[3.42,6.45],[3.42,6.72]];let rvT=-1,rvLen=[],rvTot=0;for(let i=0;i<WP.length-1;i++){const d=Math.hypot(WP[i+1][0]-WP[i][0],WP[i+1][1]-WP[i][1]);rvLen.push(d);rvTot+=d;}
  reg(rv,{id:'robovac',name:'로봇청소기',zone:'AI꿈터',desc:'카메라와 센서로 장애물을 알아보고 스스로 길을 찾아 청소하는 로봇청소기입니다. 생활 속 AI의 좋은 예로, 수업에서 로봇이 길을 찾는 원리를 살펴볼 때도 보여 줍니다. 누르면 교실을 한 바퀴 돌고 돌아옵니다.',act(){if(rvT<0){rvT=0;tone(660,0,0.1);tone(880,0.12,0.12);bubble(wpos(rv,0.45),'청소를 시작합니다',2);}}});
  ups.push(dt=>{if(rvT<0)return;rvT+=dt*1.1;let d=rvT,i=0;while(i<rvLen.length&&d>rvLen[i]){d-=rvLen[i];i++;}if(i>=rvLen.length){rvT=-1;rv.position.set(3.42,0,6.72);rv.rotation.y=0;bubble(wpos(rv,0.45),'청소 끝, 충전 중',2);return;}const a=WP[i],b=WP[i+1],k=d/rvLen[i];rv.position.set(a[0]+(b[0]-a[0])*k,0,a[1]+(b[1]-a[1])*k);rv.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])+Math.PI;});
  // 무선청소기
  const sv=grp(3.86,0,7.1);cb(0.24,1.05,0.2,mWhite,0,0.53,0.02,sv);cb(0.2,0.6,0.04,mBlack,0,0.75,-0.09,sv);cyl(0.02,0.75,mWhite,0,0.5,-0.13,sv);cyl(0.07,0.14,mWhite,0,0.85,-0.17,sv).rotation.x=Math.PI/2;cyl(0.055,0.01,mBlack,0,0.85,-0.245,sv).rotation.x=Math.PI/2;cb(0.26,0.05,0.1,mWhite,0,0.04,-0.16,sv);
  reg(sv,{id:'stickvac',name:'무선청소기',zone:'AI꿈터',desc:'만들기 활동 뒤에 책상 위와 바닥의 부스러기를 바로 치우는 무선청소기입니다. 로봇청소기와 함께 교실을 쾌적하게 관리합니다.'});
  col(3.15,4.0,6.6,CZ);
})();

/* =========================================================
   9. 모둠 책상 위 체험 교구
   ========================================================= */
(function(){const tb=i=>TABLES[i];// 0:(5,2.45) 1:(5,5.15) 2:(7.4,2.45) 3:(7.4,5.15) 4:(9.8,2.45) 5:(9.8,5.15)
  function mat(i,w,d,draw,dx,dz){const t=ctex(512,Math.round(512*d/w),draw);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.set(tb(i).x+(dx||0),tb(i).y+0.003,tb(i).z+(dz||0));scene.add(m);return m;}
  // 크롬북
  function chromebook(i,dx,dz,ry,id){const g=grp(tb(i).x+dx,tb(i).y,tb(i).z+dz);g.rotation.y=ry;cb(0.29,0.014,0.2,lam(0x3a3f47),0,0.007,0,g);cb(0.24,0.002,0.09,lam(0x23262b),0,0.015,-0.03,g);
    const lid=grp(0,0.014,-0.1,g);cb(0.29,0.2,0.01,lam(0x3a3f47),0,0.1,0,lid);const c=document.createElement('canvas');c.width=256;c.height=160;const t=new THREE.CanvasTexture(c);const s=plane(0.26,0.165,new THREE.MeshBasicMaterial({map:t}),'S',0,0.1,0.006,lid);lid.rotation.x=1.57;
    let on=false;const dr=()=>{const q=c.getContext('2d');q.fillStyle=on?'#f3f7fc':'#0b0c0e';q.fillRect(0,0,256,160);if(on){q.fillStyle='#1f6fd6';q.fillRect(0,0,256,26);q.fillStyle='#fff';q.font='700 15px '+FONT;q.fillText('데이터 탐구 활동',10,18);[['#ef5350',60],['#ffca28',95],['#66bb6a',40],['#42a5f5',80]].forEach((b,k)=>{q.fillStyle=b[0];q.fillRect(30+k*52,140-b[1],34,b[1]);});}t.needsUpdate=true;};dr();
    const def={id:id,name:'크롬북',zone:'AI꿈터',desc:'모둠 탐구에 쓰는 학생용 크롬북입니다. 화면을 뒤로 접으면 태블릿처럼 쓸 수 있고 펜도 들어 있습니다. 평소에는 준비실 충전 보관함에서 충전합니다. 누르면 열리고 닫힙니다.',act(){on=!on;const a=lid.rotation.x,b=on?-0.3:1.57;anim(0.5,k=>lid.rotation.x=a+(b-a)*ease(k));dr();tone(on?880:440,0,0.08);}};
    if(id==='cbook')reg(g,def);else{def.nomark=true;def.obj=g;g.userData.it=def;}}
  chromebook(0,-0.25,-0.25,0.2,'cbook');chromebook(0,0.3,0.28,Math.PI-0.15,'cbook2');chromebook(5,-0.28,0.26,Math.PI+0.2,'cbook3');
  // 마이크로비트
  (function(){const g=grp(tb(0).x+0.3,tb(0).y,tb(0).z-0.25);const st=cb(0.14,0.01,0.12,lam(0x2b2f36),0,0.06,0,g);st.rotation.x=-0.6;cb(0.02,0.07,0.1,lam(0xd9dce0),0,0.03,-0.04,g);
    const c=document.createElement('canvas');c.width=160;c.height=160;const t=new THREE.CanvasTexture(c);const p=new THREE.Mesh(new THREE.PlaneGeometry(0.075,0.075),new THREE.MeshBasicMaterial({map:t}));p.rotation.x=-Math.PI/2+0.97;p.position.set(0,0.067,0.008);g.add(p);
    const PAT=['0101011111111110111000100','0000001010000001000101110','0010001110101010010000100','0111010001111111000110001','1111100100001000010011111'];let pi=0;
    const dr=()=>{const q=c.getContext('2d');q.fillStyle='#14161a';q.fillRect(0,0,160,160);for(let k=0;k<25;k++){q.fillStyle=PAT[pi][k]==='1'?'#ff3b30':'#3a1614';q.beginPath();q.arc(24+(k%5)*28,24+Math.floor(k/5)*28,9,0,7);q.fill();}t.needsUpdate=true;};dr();
    reg(g,{id:'microbit',name:'마이크로비트',zone:'AI꿈터',desc:'손바닥만 한 교육용 컴퓨터입니다. LED 25개, 버튼, 가속도 센서가 달려 있어 블록 코딩으로 만보기, 신호등, 측정기를 만듭니다. 전시된 학생 작품도 마이크로비트로 만들었습니다. 누르면 LED 무늬가 바뀝니다.',act(){pi=(pi+1)%PAT.length;dr();tone(500+pi*120,0,0.1,'square',0.04);}});})();
  // 로비코: 격자 미션
  (function(){const CW=0.12;const m=mat(2,0.72,0.48,(g,w,h)=>{g.fillStyle='#fdfdfb';g.fillRect(0,0,w,h);g.strokeStyle='#b9c2cf';g.lineWidth=3;const cs=w/6;for(let i=0;i<=6;i++){g.beginPath();g.moveTo(i*cs,0);g.lineTo(i*cs,h);g.stroke();}for(let j=0;j<=4;j++){g.beginPath();g.moveTo(0,j*cs);g.lineTo(w,j*cs);g.stroke();}
      g.fillStyle='#c8f0cf';g.fillRect(2,3*cs+2,cs-4,cs-4);g.fillStyle='#ffe59a';g.fillRect(5*cs+2,2,cs-4,cs-4);g.fillStyle='#e9a3a3';[[2,2],[3,1],[1,1]].forEach(o=>g.fillRect(o[0]*cs+10,o[1]*cs+10,cs-20,cs-20));g.fillStyle='#1b7f3b';g.font='800 24px '+FONT;g.textAlign='center';g.fillText('출발',cs/2,3*cs+50);g.fillStyle='#b07a00';g.fillText('도착',5.5*cs,50);});
    const ox=tb(2).x-0.36,oz=tb(2).z-0.24,y=tb(2).y+0.004;const cp=(i,j)=>[ox+(i+0.5)*CW,oz+(j+0.5)*CW];
    const r=grp(0,y,0);const p0=cp(0,3);r.position.set(p0[0],y,p0[1]);cb(0.07,0.045,0.07,lam(0x2d3a8c),0,0.03,0,r);cb(0.05,0.02,0.05,lam(0xe9c46a),0,0.062,0,r);[-0.016,0.016].forEach(x=>cyl(0.008,0.004,bas(0xffffff),x,0.04,0.036,r).rotation.x=Math.PI/2);r.rotation.y=Math.PI/2;
    const PATH=[[0,3],[1,3],[2,3],[3,3],[3,2],[4,2],[4,1],[4,0],[5,0]];let run=false;
    reg(r,{id:'robico',name:'로비코',zone:'AI꿈터',mp:new THREE.Vector3(tb(2).x,tb(2).y+0.35,tb(2).z),desc:'컴퓨터 없이 코딩을 배우는 언플러그드 로봇입니다. 명령 블록을 손으로 끼워 순서를 정하면 로봇이 격자 지도 위를 그대로 움직입니다. 누르면 장애물을 피해 도착점까지 가는 미션을 수행합니다.',act(){if(run)return;run=true;let k=0;const step=()=>{if(k>=PATH.length-1){bubble(wpos(r,0.25),'미션 성공!',2);tone(784,0,0.1);tone(988,0.11,0.1);tone(1175,0.22,0.2);setTimeout(()=>{r.position.set(p0[0],y,p0[1]);r.rotation.y=Math.PI/2;run=false;},2200);return;}const a=cp(PATH[k][0],PATH[k][1]),b=cp(PATH[k+1][0],PATH[k+1][1]);r.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);tone(600,0,0.04,'square',0.03);anim(0.38,q=>r.position.set(a[0]+(b[0]-a[0])*q,y,a[1]+(b[1]-a[1])*q),()=>{k++;step();});};step();}});
    m.userData.it=r.userData.it;})();
  // 햄스터 로봇: 선 따라가기
  (function(){const m=mat(4,0.8,0.5,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=14;g.beginPath();g.ellipse(w/2,h/2,w*0.39,h*0.36,0,0,7);g.stroke();g.fillStyle='#1f6fd6';g.font='800 22px '+FONT;g.textAlign='center';g.fillText('선 따라가기',w/2,h/2+8);});
    const y=tb(4).y+0.004;const r=grp(0,y,0);cb(0.045,0.04,0.045,lam(0xf4f4f1),0,0.022,0,r);cb(0.047,0.012,0.047,lam(0x29b6f6),0,0.04,0,r);[-0.012,0.012].forEach(x=>cyl(0.005,0.003,bas(0xff5252),x,0.02,0.024,r).rotation.x=Math.PI/2);
    let on=false,a=0;const place=()=>{r.position.set(tb(4).x+Math.cos(a)*0.312,y,tb(4).z+Math.sin(a)*0.18);r.rotation.y=Math.atan2(-Math.sin(a)*0.312,Math.cos(a)*0.18);};place();
    reg(r,{id:'hamster',name:'햄스터 로봇',zone:'AI꿈터',mp:new THREE.Vector3(tb(4).x,tb(4).y+0.3,tb(4).z),desc:'손바닥보다 작은 코딩 로봇입니다. 바닥 센서로 검은 선을 읽어 따라가고, 엔트리로 코딩해 미로 탈출이나 군무도 합니다. 20대가 한 세트라 한 반 전체가 함께 씁니다. 누르면 달리고 멈춥니다.',act(){on=!on;tone(on?880:440,0,0.08);}});m.userData.it=r.userData.it;
    ups.push(dt=>{if(on){a+=dt*1.4;place();}});})();
  // AI 포니봇: 자율주행
  (function(){const m=mat(1,0.86,0.52,(g,w,h)=>{g.fillStyle='#7fbf6a';g.fillRect(0,0,w,h);g.strokeStyle='#4a4f57';g.lineWidth=58;g.beginPath();g.ellipse(w/2,h/2,w*0.36,h*0.3,0,0,7);g.stroke();g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([16,14]);g.beginPath();g.ellipse(w/2,h/2,w*0.36,h*0.3,0,0,7);g.stroke();g.setLineDash([]);g.fillStyle='#fff';g.fillRect(w*0.86-30,h/2-3,60,6);});
    const y=tb(1).y+0.004;const c=grp(0,y,0);cb(0.06,0.03,0.1,lam(0xf4f4f1),0,0.03,0,c);cb(0.05,0.025,0.05,lam(0xe53977),0,0.058,-0.01,c);cb(0.02,0.02,0.02,mBlack,0,0.06,0.04,c);[[-0.034,0.03],[0.034,0.03],[-0.034,-0.03],[0.034,-0.03]].forEach(p=>cyl(0.016,0.012,mBlack,p[0],0.016,p[1],c,12).rotation.z=Math.PI/2);
    const pole=cyl(0.006,0.12,mDark,tb(1).x+0.4,y+0.06,tb(1).z+0.06);const lamp=cb(0.03,0.03,0.03,bas(0x2ecc71),tb(1).x+0.4,y+0.13,tb(1).z+0.06);
    let on=false,a=1,wait=0,passed=false;const place=()=>{c.position.set(tb(1).x+Math.cos(a)*0.31,y,tb(1).z+Math.sin(a)*0.156);c.rotation.y=Math.atan2(-Math.sin(a)*0.31,Math.cos(a)*0.156);};place();
    reg(c,{id:'ponybot',name:'AI 포니봇',zone:'AI꿈터',mp:new THREE.Vector3(tb(1).x,tb(1).y+0.3,tb(1).z),desc:'카메라로 차선과 신호등, 표지판을 알아보고 스스로 달리는 자율주행 로봇입니다. 학생들이 직접 사진 데이터를 모아 딥러닝 모델을 학습시킵니다. 누르면 주행을 시작하고, 빨간 불에서는 스스로 멈춥니다.',act(){on=!on;tone(on?880:440,0,0.08);}});m.userData.it=c.userData.it;
    ups.push(dt=>{if(!on)return;const ang=((a%6.283)+6.283)%6.283;if(wait>0){wait-=dt;if(wait<=0){lamp.material.color.setHex(0x2ecc71);passed=true;}return;}if(ang>6.1&&!passed){wait=1.6;lamp.material.color.setHex(0xe53935);bubble(wpos(c,0.22),'빨간 불 인식: 정지',1.5);return;}if(ang>0.5&&ang<3)passed=false;a+=dt*1.2;place();});})();
  // 배틀드론
  (function(){const y=tb(3).y;mat(3,0.4,0.4,(g,w,h)=>{g.fillStyle='#263238';g.fillRect(0,0,w,h);g.strokeStyle='#ffd54a';g.lineWidth=14;g.beginPath();g.arc(w/2,h/2,w*0.36,0,7);g.stroke();g.fillStyle='#ffd54a';g.font='900 150px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText('H',w/2,h/2+10);},0.2,0);
    const d=grp(tb(3).x+0.2,y+0.03,tb(3).z);cb(0.05,0.022,0.07,lam(0x212121),0,0,0,d);cb(0.03,0.01,0.03,lam(0xff7043),0,0.014,0.01,d);const pr=[];[[-0.055,-0.055],[0.055,-0.055],[-0.055,0.055],[0.055,0.055]].forEach(p=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(0.038,0.004,6,18),lam(0xff7043));ring.rotation.x=Math.PI/2;ring.position.set(p[0],0.005,p[1]);d.add(ring);const b=cb(0.066,0.002,0.008,lam(0xdddddd),p[0],0.008,p[1],d);pr.push(b);});
    let fly=false,hgt=0;const def=reg(d,{id:'drone',name:'코딩 드론',zone:'AI꿈터',desc:'프로펠러에 보호대가 있어 교실에서도 안전하게 날리는 교육용 코딩 드론입니다. 블록 코딩으로 이륙, 이동, 착륙 순서를 짜서 비행 미션을 해결합니다. 누르면 이륙하고 다시 누르면 착륙합니다.',act(){fly=!fly;for(let i=0;i<4;i++)tone(fly?300+i*120:660-i*120,i*0.07,0.1,'sawtooth',0.03);}});
    ups.push((dt,t)=>{hgt+=((fly?1:0)-hgt)*Math.min(1,dt*1.6);d.position.y=y+0.03+hgt*0.75+(hgt>0.5?Math.sin(t*2.2)*0.03:0);d.position.x=tb(3).x+0.2+(hgt>0.5?Math.sin(t*0.9)*0.12*hgt:0);d.rotation.z=hgt>0.5?Math.cos(t*0.9)*0.08:0;if(hgt>0.02)pr.forEach(b=>b.rotation.y+=dt*45);});})();
  // 네오쏘코: 스마트 홈
  (function(){const g=grp(tb(5).x+0.22,tb(5).y,tb(5).z-0.2);cb(0.16,0.012,0.12,lam(0x1e4fa8),0,0.006,0,g);cb(0.1,0.08,0.08,lam(0xfff3d6),-0.01,0.052,0,g);const roof=new THREE.Mesh(new THREE.ConeGeometry(0.085,0.05,4),lam(0xe57373));roof.position.set(-0.01,0.117,0);roof.rotation.y=Math.PI/4;g.add(roof);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(0.014,10,10),bas(0x555555));bulb.position.set(0.06,0.04,0.03);g.add(bulb);const win=plane(0.03,0.03,bas(0x445566),'S',-0.01,0.055,0.041,g);
    let on=false;reg(g,{id:'neosoco',name:'네오쏘코',zone:'AI꿈터',desc:'센서와 LED, 모터를 연결해 사물인터넷(IoT)을 배우는 코딩 교구입니다. 스마트 기기 앱이나 엔트리로 코딩해 스마트 홈, 자동 신호등을 만듭니다. 누르면 스마트 홈의 불이 켜지고 꺼집니다.',act(){on=!on;bulb.material.color.setHex(on?0xfff176:0x555555);win.material.color.setHex(on?0xffe082:0x445566);bubble(wpos(g,0.28),on?'어두워짐 감지: 전등 켜기':'전등 끄기',1.8);tone(on?988:494,0,0.12);}});})();
  // 비누(VINU) 로봇
  (function(){const y=tb(5).y;const g=grp(tb(5).x+0.25,y,tb(5).z+0.2);cb(0.07,0.035,0.05,mWhite,0,0.028,0,g);cb(0.072,0.012,0.052,lam(0xe53935),0,0.012,0,g);plane(0.04,0.022,bas(0x66d9ff),'S',0,0.03,0.026,g);[-0.03,0.03].forEach(x=>cyl(0.012,0.008,mBlack,x,0.012,0.0,g,10).rotation.z=Math.PI/2);
    let run=false;const bx_=tb(5).x+0.25,bz_=tb(5).z+0.2;reg(g,{id:'vinu',name:'비누(VINU) 코딩 로봇',zone:'AI꿈터',desc:'화면과 터치 펜이 달린 AI 코딩 로봇입니다. 카드와 펜으로 명령을 넣는 쉬운 단계부터 블록 코딩까지 이어서 배웁니다. 25대가 있어 한 반이 1인 1로봇으로 수업합니다. 누르면 네모 모양으로 움직입니다.',act(){if(run)return;run=true;const pts=[[0,0],[0.15,0],[0.15,-0.12],[0,-0.12],[0,0]];let k=0;const st=()=>{if(k>=4){run=false;g.rotation.y=0;bubble(wpos(g,0.2),'네모 그리기 완료',1.6);return;}const a=pts[k],b=pts[k+1];g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);tone(500+k*100,0,0.05,'square',0.03);anim(0.5,q=>g.position.set(bx_+a[0]+(b[0]-a[0])*q,y,bz_+a[1]+(b[1]-a[1])*q),()=>{k++;st();});};st();}});})();
  // 로보독 빅아이(바닥)
  (function(){const g=grp(11.2,0,2.1);const body=grp(0,0.11,0,g);cb(0.1,0.05,0.18,lam(0x1c1e22),0,0,0,body);cb(0.09,0.06,0.07,lam(0x1c1e22),0,0.03,0.1,body);cyl(0.022,0.01,bas(0x29b6f6),0,0.035,0.137,body).rotation.x=Math.PI/2;
    const legs=[];[[-0.06,0.07],[0.06,0.07],[-0.06,-0.07],[0.06,-0.07]].forEach(p=>{const l=grp(p[0],0,p[1],body);cb(0.02,0.11,0.025,lam(0x2a2d33),0,-0.055,0,l);legs.push(l);});
    let on=false,a=0;reg(g,{id:'robodog',name:'로보독 빅아이',zone:'AI꿈터',mp:new THREE.Vector3(11.2,0.45,2.1),desc:'네 발로 걷는 AI 코딩 로봇입니다. 카메라로 얼굴과 물체를 알아보고, 스크래치와 엔트리, 파이썬으로 걷기와 앉기, 춤추기 같은 동작을 코딩합니다. 누르면 걷기 시작하고 다시 누르면 앉습니다.',act(){on=!on;tone(on?700:350,0,0.1);tone(on?900:300,0.1,0.1);}});
    ups.push((dt,t)=>{if(on){a+=dt*0.9;g.position.set(11.2+Math.cos(a)*0.28,0,2.1+Math.sin(a)*0.28);g.rotation.y=-a;legs.forEach((l,i)=>l.rotation.x=Math.sin(t*10+(i%3?0:Math.PI))*0.5);body.position.y=0.11;}else{legs.forEach(l=>l.rotation.x+=(0.9-l.rotation.x)*0.1);body.position.y+=(0.075-body.position.y)*0.1;}});})();
})();

/* =========================================================
   10. 준비실
   ========================================================= */
(function(){const mCab=lam(0xf4f4f0),mIn=lam(0xdcc39c);
  function kit(p,x,shelfY,n,w,h,d,color,text,tcol){const g=grp(x,shelfY,0.26,p);for(let i=0;i<n;i++)cb(w,h-0.004,d,lam(color),0,h/2+i*h,0,g);if(text){for(let i=0;i<Math.min(n,3);i++){const l=label(text,w*0.86,Math.min(h*0.7,0.06),{color:tcol||'#fff'});l.position.set(0,h/2+(n-1-i)*h,d/2+0.002);g.add(l);}}return g;}
  function unit(side,idx,type,opt){opt=opt||{};const g=new THREE.Group();scene.add(g);
    if(side==='W'){g.position.set(PX0,0,0.05+(7-idx)*0.8);g.rotation.y=Math.PI/2;}else{g.position.set(PX1,0,0.04+(8-idx)*0.8);g.rotation.y=-Math.PI/2;}
    // 상부장
    cb(0.8,0.6,0.5,mCab,0.4,2.25,0.25,g);cb(0.004,0.56,0.005,mGray,0.4,2.25,0.502,g);
    const lowTop=opt.niche?0:0.95;
    if(!opt.niche){cb(0.8,0.95,0.5,mCab,0.4,0.475,0.25,g);
      if(type==='drawer'){for(let r=0;r<4;r++)for(let c=0;c<2;c++){cb(0.385,0.2,0.012,lam(0xf7f7f3),0.2+c*0.4,0.2+r*0.215,0.506,g);cb(0.09,0.03,0.008,mSteel,0.2+c*0.4,0.25+r*0.215,0.514,g);}}
      else{for(let c=0;c<2;c++){cb(0.385,0.18,0.012,lam(0xf7f7f3),0.2+c*0.4,0.845,0.506,g);cb(0.09,0.03,0.008,mSteel,0.2+c*0.4,0.87,0.514,g);cb(0.385,0.63,0.012,lam(0xf7f7f3),0.2+c*0.4,0.43,0.506,g);cb(0.02,0.1,0.008,mSteel,c?0.44:0.36,0.6,0.514,g);}}}
    else{cb(0.02,opt.nh,0.5,mIn,0.01,opt.nh/2,0.25,g);cb(0.02,opt.nh,0.5,mIn,0.79,opt.nh/2,0.25,g);cb(0.8,opt.nh,0.02,mIn,0.4,opt.nh/2,0.01,g);}
    // 유리장 부분
    const y0=opt.niche?opt.nh:0.95,y1=1.95;cb(0.8,y1-y0,0.02,mIn,0.4,(y0+y1)/2,0.01,g);cb(0.018,y1-y0,0.5,mIn,0.009,(y0+y1)/2,0.25,g);cb(0.018,y1-y0,0.5,mIn,0.791,(y0+y1)/2,0.25,g);cb(0.8,0.02,0.5,mIn,0.4,y0+0.01,0.25,g);cb(0.8,0.02,0.5,mIn,0.4,y1-0.01,0.25,g);
    const shelves=opt.niche?[y0+0.02]:[0.97,1.3,1.62];if(!opt.niche){cb(0.76,0.018,0.46,mIn,0.4,1.29,0.25,g);cb(0.76,0.018,0.46,mIn,0.4,1.61,0.25,g);}
    // 유리문 2짝
    const leaves=[];[0,1].forEach(c=>{const hg=grp(c?0.795:0.005,0,0.505,g);const s=c?-1:1;const fw=0.39,fh=y1-y0-0.02;const yc=(y0+y1)/2;
      cb(fw,0.035,0.016,mAlu,s*fw/2,y0+0.027,0,hg);cb(fw,0.035,0.016,mAlu,s*fw/2,y1-0.027,0,hg);cb(0.035,fh,0.016,mAlu,s*0.018,yc,0,hg);cb(0.035,fh,0.016,mAlu,s*(fw-0.018),yc,0,hg);
      const gl=new THREE.Mesh(new THREE.PlaneGeometry(fw-0.06,fh-0.06),mGlassK);gl.position.set(s*fw/2,yc,0);hg.add(gl);cyl(0.01,0.02,mSteel,s*(fw-0.03),y0+0.08,0.015,hg).rotation.x=Math.PI/2;leaves.push({hg,s});});
    let open=false;const toggle=()=>{open=!open;leaves.forEach(l=>{const a=l.hg.rotation.y,b=open?-l.s*1.75:0;anim(0.5,k=>l.hg.rotation.y=a+(b-a)*ease(k));});tone(open?520:390,0,0.07,'square',0.03);};
    g.userData.toggle=toggle;g.userData.shelves=shelves;g.userData.isOpen=()=>open;
    leaves.forEach(l=>{l.hg.userData.it={id:'cabdoor',nomark:true,name:'교구 진열장 유리문',act(){toggle();done('cab');}};});
    return g;}
  function kitIt(g,u,def){def.zone='준비실';const base=def.act;def.act=function(h){if(!u.userData.isOpen())u.userData.toggle();if(base)base(h);};reg(g,def);}
  // 서쪽 진열장(남쪽부터): 충전함, 햄스터와 마이크로비트, 네오쏘코, 포니봇과 로보독, 루킷과 드론, 빈 칸, 분전반
  const W=[];for(let i=0;i<7;i++)W.push(unit('W',i,'door',i===0?{niche:true,nh:1.22}:null));
  const E=[];for(let i=0;i<9;i++)E.push(unit('E',i,'drawer',i===0?{niche:true,nh:1.02}:null));
  col(PX0,PX0+0.56,0,5.66);col(PX1-0.56,PX1,0,CZ);
  let u=W[1];kitIt(kit(u,0.22,1.62,2,0.3,0.05,0.2,0xf5f5f0,'ROBOMATION','#3c8a3c'),u,{id:'k_ham',name:'햄스터S 스쿨 패키지',desc:'햄스터 로봇 20대와 미로판, 충전기, 엔트리 교재가 든 학급용 세트입니다. 저학년 선 따라가기부터 고학년 AI 카메라 연동 수업까지 두루 씁니다.'});
  kit(u,0.6,1.62,4,0.3,0.03,0.22,0x1f8fa8);
  kitIt(kit(u,0.4,1.3,5,0.72,0.055,0.3,0xeef1f4,'마이크로비트 키트','#1b3f8a'),u,{id:'k_mb',name:'마이크로비트 키트 30개',desc:'마이크로비트 본체에 센서와 LED, 모터 모듈을 더한 키트입니다. 한글 설명서가 있어 학생 스스로 만보기, 자동 조명 같은 작품을 만듭니다.'});
  u=W[2];kitIt(kit(u,0.4,0.97,5,0.7,0.058,0.3,0x2b4fc9,'네오쏘코'),u,{id:'k_neo',name:'네오쏘코 25개',desc:'AI와 사물인터넷(IoT)을 배우는 정보 코딩 교구입니다. 스마트 기기 앱과 엔트리로 코딩하며, 실과와 창체의 정보 수업에 씁니다.'});
  kit(u,0.4,1.3,4,0.66,0.07,0.36,0x6fc2bd);kit(u,0.4,1.62,3,0.66,0.07,0.36,0x6fc2bd);
  u=W[3];kitIt(kit(u,0.4,0.97,4,0.62,0.07,0.3,0xf3f3f6,'AI 포니봇','#d6336c'),u,{id:'k_pony',name:'AI 포니봇 10대',desc:'딥러닝으로 차선과 표지판을 알아보는 자율주행 로봇입니다. 모둠별로 한 대씩 쓰며 데이터 수집, 학습, 주행 시험까지 AI 개발 과정을 그대로 체험합니다.'});
  kitIt(kit(u,0.56,1.3,4,0.34,0.075,0.3,0x17181b,'로보독 빅아이'),u,{id:'k_dog',name:'로보독 빅아이 7대',desc:'4족 보행 AI 코딩 로봇입니다. 카메라 인식과 동작 코딩을 함께 배우며, 동아리와 고학년 프로젝트 수업에 씁니다.'});
  u=W[4];kitIt(kit(u,0.25,0.97,5,0.36,0.05,0.26,0x4a3fb5,'AI 루킷'),u,{id:'k_lukit',name:'AI 루킷 20개',desc:'인공지능 카메라가 한 판에 들어 있는 스마트 보드입니다. 얼굴, 색, 사물 인식을 블록 코딩과 파이썬으로 다뤄 마이크로비트 다음 단계 수업에 씁니다.'});
  kitIt(kit(u,0.4,1.3,2,0.7,0.14,0.34,0x2d2f36,'배틀드론 스쿨 패키지','#ffb74d'),u,{id:'k_drone',name:'배틀드론 스쿨 패키지',desc:'교육용 코딩 드론 20대입니다(10인 세트 2개). 조종기와 여분 프로펠러, 교재가 함께 있어 비행 코딩 수업과 드론 축구 놀이에 씁니다.'});
  // 분전반
  u=W[6];const bp=grp(0.4,1.0,0.03,u);cb(0.42,0.72,0.03,lam(0xbfc4c9),0,0.42,0,bp);cb(0.1,0.1,0.01,lam(0x8c2f39),0,0.52,0.02,bp);cyl(0.012,0.01,bas(0xff1744),0,0.66,0.02,bp).rotation.x=Math.PI/2;lab('전기 위험\n조작 금지',0.12,0.09,'S',0,0.38,0.02,{bg:'#ffe082',color:'#b71c1c',fs:0.34},bp);
  reg(bp,{id:'breaker',name:'분전반',zone:'준비실',desc:'AI꿈터와 준비실의 전기를 나누어 보내는 분전반입니다. 안전을 위해 담당자만 조작하므로 체험에서는 열리지 않습니다.'});
  // 크롬북 충전 보관함
  u=W[0];const cart=grp(0.4,0,0.27,u);cb(0.56,1.0,0.48,mWhite,0,0.56,0,cart);cb(0.58,0.04,0.5,mWhite,0,1.08,0,cart);[[-0.24,-0.2],[0.24,-0.2],[-0.24,0.2],[0.24,0.2]].forEach(p=>cyl(0.03,0.04,mSteel,p[0],0.03,p[1],cart).rotation.z=Math.PI/2);
  cb(0.5,0.9,0.02,lam(0x101214),0,0.56,0.225,cart);for(let r=0;r<3;r++){for(let k=0;k<10;k++){if(r===2&&k>5)continue;cb(0.012,0.2,0.02,lam(0xd9dce1),-0.2+k*0.044,0.27+r*0.28,0.24,cart);}cb(0.44,0.02,0.02,lam(0xeceff1),0,0.15+r*0.28,0.24,cart);}
  const leds=[];for(let k=0;k<6;k++)leds.push(cb(0.008,0.008,0.005,bas(0x00e676),-0.2+k*0.044,0.15,0.252,cart));
  const cdoor=grp(0.28,0,0.245,cart);cb(0.56,0.96,0.02,lam(0x17191c),-0.28,0.56,0.01,cdoor);const cg=new THREE.Mesh(new THREE.PlaneGeometry(0.32,0.72),mGlassK.clone());cg.material.opacity=0.12;cg.position.set(-0.28,0.56,0.022);cdoor.add(cg);
  cb(0.4,0.75,0.022,lam(0x17191c),-0.28,0.56,0.011,cdoor).visible=false;lab('SMART ACCESS',0.2,0.03,'S',-0.28,0.99,0.022,{color:'#fff'},cdoor);cb(0.05,0.1,0.02,mSteel,-0.5,0.56,0.03,cdoor);
  // 문 가운데 유리 느낌: 문짝을 틀로 다시 구성
  cdoor.children[0].visible=false;cb(0.56,0.12,0.02,lam(0x17191c),-0.28,0.98,0.01,cdoor);cb(0.56,0.12,0.02,lam(0x17191c),-0.28,0.14,0.01,cdoor);cb(0.12,0.96,0.02,lam(0x17191c),-0.5,0.56,0.01,cdoor);cb(0.12,0.96,0.02,lam(0x17191c),-0.06,0.56,0.01,cdoor);
  let cOpen=false;reg(cart,{id:'cart',name:'크롬북 충전 보관함',zone:'준비실',mp:null,desc:'크롬북 26대를 한꺼번에 충전하고 보관하는 이동식 보관함입니다. 번호 키로 잠그고, 바퀴가 달려 있어 교실로 밀고 가 나누어 줍니다. 누르면 문이 열리고 닫힙니다.',act(){cOpen=!cOpen;const a=cdoor.rotation.y,b=cOpen?1.9:0;anim(0.6,k=>cdoor.rotation.y=a+(b-a)*ease(k));tone(cOpen?880:440,0,0.06);tone(cOpen?1100:330,0.08,0.08);}});
  ups.push((dt,t)=>leds.forEach((l,i)=>l.material.color.setHex(Math.sin(t*3+i)>-0.6?0x00e676:0x0a5c33)));
  kit(u,0.55,1.24,2,0.3,0.14,0.2,0xf0f0f0);
  // 동쪽 진열장(남쪽부터): 공구함, 바둑 로봇 상자, 스피커 상자, 빈 칸..., 비누, 로비코
  u=E[0];const tbx=grp(0.4,0,0.27,u);cb(0.62,0.82,0.44,lam(0x26282c),0,0.5,0,tbx);[[-0.26,-0.18],[0.26,-0.18],[-0.26,0.18],[0.26,0.18]].forEach(p=>cyl(0.04,0.04,mBlack,p[0],0.045,p[1],tbx).rotation.z=Math.PI/2);lab('KINBOX',0.2,0.04,'S',0,0.88,0.222,{color:'#ddd'},tbx);cb(0.5,0.03,0.36,lam(0x2f4a44),0,0.93,0,tbx);
  const DL=['가위','칼','풀','자','','테이프, 장갑',''];const dh=[0.08,0.08,0.08,0.08,0.08,0.14,0.2];let yy=0.84;
  DL.forEach((nm,i)=>{yy-=dh[i]+0.012;const d=grp(0,yy,0.2,tbx);cb(0.56,dh[i],0.03,mRed,0,dh[i]/2,0.025,d);cb(0.52,dh[i]*0.8,0.3,lam(0x9a1c20),0,dh[i]/2,-0.14,d);cb(0.56,0.014,0.02,lam(0xb81f24),0,dh[i]-0.007,0.046,d);if(nm)lab(nm,0.1,0.022,'S',0,dh[i]*0.72,0.042,{bg:'#fff',color:'#222'},d);
    let o=false;d.userData.it={id:'tool',nomark:true,name:'공구함 서랍'+(nm?': '+nm:''),act(){o=!o;const a=d.position.z,b=o?0.42:0.2;anim(0.35,k=>d.position.z=a+(b-a)*ease(k));tone(o?300:240,0,0.08,'square',0.04);if(o)bubble(wpos(d,0.2),nm?nm+' 서랍':'빈 서랍',1.4);done('tool');}};});
  reg(cb(0.6,0.03,0.4,new THREE.MeshBasicMaterial({visible:false}),0,0.96,0,tbx),{id:'tool',name:'이동식 공구함',zone:'준비실',desc:'가위, 칼, 풀, 자, 테이프와 장갑을 서랍별로 나누어 담은 이동식 공구함입니다. 만들기 수업 때 교실로 밀고 가서 씁니다. 서랍을 누르면 열립니다.'});
  kit(u,0.2,1.04,2,0.3,0.12,0.2,0xe9eef2);kit(u,0.6,1.04,1,0.2,0.1,0.16,0xf5f5f5);
  u=E[1];kitIt(kit(u,0.4,0.97,1,0.56,0.3,0.14,0xfafafa,'센스로봇 GO','#c62828'),u,{id:'k_go',name:'AI 바둑 로봇 보관 상자',desc:'교실 전시대에 꺼내 둔 AI 바둑 로봇의 보관 상자입니다. 바둑돌 통과 표준 바둑판이 한 세트입니다.'});
  u=E[2];kit(u,0.3,0.97,1,0.34,0.26,0.3,0x17181b);kit(u,0.62,0.97,1,0.24,0.2,0.2,0xe9e2cf,'Marshall','#b08a3a');
  u=E[6];kitIt(kit(u,0.4,0.97,3,0.72,0.09,0.2,0x35b6c9,'VINU 코딩 로봇'),u,{id:'k_vinu',name:'비누(VINU) 로봇 25대',desc:'AI VINU 코딩 로봇과 터치 펜, 활동 카드가 든 풀 패키지입니다. 위 칸에는 활동북을 함께 둡니다.'});
  kit(u,0.26,1.3,7,0.4,0.022,0.3,0xf2f2ee);kitIt(kit(u,0.63,1.3,1,0.26,0.2,0.16,0x7a4a2a,'스택버거','#ffd180'),u,{id:'k_stack',name:'모둠 보드게임',desc:'순서와 조건을 따져 보는 놀이로 컴퓨팅 사고력을 기르는 모둠 활동용 보드게임입니다.'});
  u=E[7];kitIt(kit(u,0.4,0.97,5,0.7,0.058,0.3,0x2a2f6b,'ROBICO','#e8c98a'),u,{id:'k_robico',name:'로비코 25대와 클레버블록',desc:'언플러그드 코딩 로봇 로비코 25대와, 손으로 끼워 명령을 만드는 클레버블록 25세트입니다. 저학년도 컴퓨터 없이 순차, 반복, 조건을 배웁니다.'});
  kit(u,0.4,1.3,6,0.7,0.045,0.3,0x1f2452,'MARUSYS edu');kit(u,0.55,1.62,1,0.4,0.24,0.3,0xcfd3d8);
  reg(cb(0.5,0.3,0.02,new THREE.MeshBasicMaterial({visible:false}),0.4,1.75,0.52,E[4]),{id:'cab',name:'교구 진열장',zone:'준비실',desc:'준비실 양쪽 벽은 모두 진열장입니다. 유리문 너머로 교구가 보여 찾기 쉽고, 아래 서랍과 문 안에는 부속품과 소모품을 넣습니다. 유리문이나 교구 상자를 누르면 문이 열리고 설명이 나옵니다.',act(){E[4].userData.toggle();}});
  // 준비 테이블과 의자
  bx(14.15,15.05,0.69,0.72,1.9,5.5,mMaple);[[14.2,1.95],[15.0,1.95],[14.2,5.45],[15.0,5.45],[14.2,3.7],[15.0,3.7]].forEach(p=>cb(0.06,0.69,0.06,mWhite,p[0],0.345,p[1]));col(14.1,15.1,1.85,5.55);
  [[14.0,2.6,Math.PI/2],[15.2,2.4,-Math.PI/2],[14.0,3.5,Math.PI/2]].forEach(c=>{const g=grp(c[0],0,c[1]);g.rotation.y=c[2];cb(0.4,0.035,0.4,mChair,0,0.43,0,g);cb(0.38,0.3,0.03,mChair,0,0.66,0.2,g);[[-0.17,-0.17],[0.17,-0.17],[-0.17,0.19],[0.17,0.19]].forEach(p=>cb(0.025,0.43,0.025,mWhite,p[0],0.215,p[1],g));});
  // 북쪽 벽: 스위치, 빗자루, 손수레 / 천장
  bx(14.35,14.47,1.14,1.27,0,0.015,mWhite);bx(14.52,14.64,1.14,1.27,0,0.015,lam(0xe9e9e4));bx(14.7,14.82,1.14,1.27,0,0.015,lam(0xe9e9e4));
  [14.55,14.85].forEach(x=>{cyl(0.012,0.85,mSteel,x,0.5,0.1);cb(0.2,0.1,0.04,mBlack,x,0.09,0.12);cb(0.22,0.02,0.2,lam(0xe9e9e4),x,0.012,0.18);});
  cb(0.5,0.05,0.72,mBlack,15.5,0.16,0.42);cb(0.44,0.6,0.03,mSteel,15.5,0.5,0.1);[[15.3,0.14],[15.7,0.14],[15.3,0.7],[15.7,0.7]].forEach(p=>cyl(0.05,0.04,lam(0xe9e9e4),p[0],0.06,p[1]).rotation.z=Math.PI/2);
  cb(0.86,0.03,0.86,mWhite,14.6,2.585,2.0);cb(0.5,0.02,0.5,lam(0x8d9399),14.6,2.575,2.0);[3.6,5.6].forEach(z=>cb(1.2,0.02,0.3,bas(0xffffff),14.6,2.59,z));
  // 남쪽 창
  bx(13.3,15.1,1.0,1.04,CZ-0.06,CZ+0.2,lam(0xbdbdb6));const pw=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.16),mGlassK);pw.position.set(14.2,1.62,CZ+0.1);scene.add(pw);pass(pw);[13.3,14.2,15.1].forEach(x=>bx(x-0.025,x+0.025,1.04,2.2,CZ+0.07,CZ+0.13,mWhite));bx(13.3,15.1,1.6,1.64,CZ+0.07,CZ+0.13,mWhite);
})();

/* =========================================================
   11. 야외 AI놀이터
   ========================================================= */
(function(){const Z=CZ+0.2;
  fplane(-30,50,Z,60,-0.03,T.pave,1.2);fplane(4.3,17.5,Z,12.2,0.0,T.deck,1.1);
  // 건물 외벽(화강석), 위층 창
  wplaneS(4.3,4.6,0,2.9,Z+0.002,T.gran,1.2);wplaneS(4.6,11.88,2.4,2.9,Z+0.002,T.gran,1.2);wplaneS(11.88,13.3,0,2.9,Z+0.002,T.gran,1.2);wplaneS(13.3,15.1,0,1.0,Z+0.002,T.gran,1.2);wplaneS(13.3,15.1,2.2,2.9,Z+0.002,T.gran,1.2);wplaneS(15.1,24,0,2.9,Z+0.002,T.gran,1.2);wplaneS(4.3,24,2.9,8,Z+0.002,T.gran,1.2);
  const wg=lam(0x6f8ea3);function win(x0,x1,y0,y1){bx(x0,x1,y0,y1,Z,Z+0.03,mWhite);const n=Math.round((x1-x0)/0.55);for(let i=0;i<n;i++){const a=x0+0.04+i*(x1-x0-0.08)/n,b=a+(x1-x0-0.08)/n-0.04;bx(a,b,y0+0.05,(y0+y1)/2-0.02,Z+0.03,Z+0.035,wg);bx(a,b,(y0+y1)/2+0.02,y1-0.05,Z+0.03,Z+0.035,wg);}}
  win(16.7,18.9,1.0,2.2);for(let x=5.2;x<22;x+=3.2)win(x,x+2.2,4.4,5.7);
  [12.6,16.5].forEach(x=>{cyl(0.14,0.12,lam(0xc9b27a),x,2.6,Z+0.07,null,20).rotation.x=Math.PI/2;});
  // 폴딩도어 위 캐노피
  bx(4.4,12.05,2.5,2.8,Z,Z+1.3,lam(0xcfd3d6));bx(4.4,12.05,2.48,2.5,Z,Z+1.3,lam(0xe6e8ea));
  // 서쪽 벽돌 벽과 AI 상상마당
  bx(-0.2,4.3,0,8,Z,14.2,lam(0x8a8582));wplaneE(Z,14.2,0,8,4.302,T.brick,1.6);col(3.5,4.3,Z,14.2);
  function winE(z0,z1,y0,y1){bx(4.3,4.33,y0,y1,z0,z1,mWhite);const n=Math.round((z1-z0)/0.55);for(let i=0;i<n;i++){const a=z0+0.04+i*(z1-z0-0.08)/n,b=a+(z1-z0-0.08)/n-0.04;bx(4.33,4.335,y0+0.05,(y0+y1)/2-0.02,a,b,wg);bx(4.33,4.335,(y0+y1)/2+0.02,y1-0.05,a,b,wg);}}
  winE(7.9,10.0,1.5,2.7);winE(10.5,12.6,1.5,2.7);winE(8.2,10.4,4.4,5.7);winE(11,13.2,4.4,5.7);cyl(0.05,2.5,mSteel,4.42,1.25,Z+0.12);
  const kc=document.createElement('canvas');kc.width=1024;kc.height=272;const kg=kc.getContext('2d');kg.fillStyle='#1f5a43';kg.fillRect(0,0,1024,272);
  kg.strokeStyle='rgba(255,255,255,.85)';kg.lineWidth=5;kg.lineCap='round';kg.strokeRect(150,90,90,80);kg.beginPath();kg.arc(178,122,8,0,7);kg.stroke();kg.beginPath();kg.arc(212,122,8,0,7);kg.stroke();kg.beginPath();kg.arc(195,142,14,0.2,2.9);kg.stroke();kg.beginPath();kg.moveTo(195,90);kg.lineTo(195,66);kg.stroke();kg.beginPath();kg.arc(195,60,6,0,7);kg.stroke();kg.strokeRect(165,170,60,60);
  kg.beginPath();kg.arc(330,80,22,3.4,6);kg.arc(365,70,26,3.6,6.2);kg.arc(395,84,18,4.4,7.6);kg.closePath();kg.stroke();
  kg.fillStyle='rgba(255,255,255,.9)';kg.font='800 54px '+FONT;kg.fillText('AI와 함께 상상해요!',470,150);kg.fillStyle='#ffe082';kg.font='700 34px '+FONT;kg.fillText('분필로 마음껏 그려 보세요',500,210);
  const kt=new THREE.CanvasTexture(kc);kt.anisotropy=4;const kb=plane(3.4,0.9,new THREE.MeshBasicMaterial({map:kt}),'E',4.325,0.78,10.0);bx(4.3,4.32,0.29,1.27,8.26,11.74,mAlu);
  reg(kb,{id:'chalk',name:'AI 상상마당 분필 칠판',zone:'AI놀이터',mp:new THREE.Vector3(4.6,1.5,10),desc:'1~2학년이 분필로 마음껏 그리고 친구들과 생각을 나누는 야외 칠판입니다. AI가 그려 준 그림을 따라 그리거나, 상상한 로봇을 그려 발표합니다. 누르면 직접 그릴 수 있습니다.',act(){openPad(kc,kt,'분필 칠판에 그려 보세요',['#ffffff','#ffe082','#ff8a80','#80d8ff','#b9f6ca'],'#1f5a43',9);}});
  lab('AI 상상마당',0.95,0.24,'E',4.33,1.48,11.2,{bg:'#f6e7a6',color:'#3f8f3f',r:0.25,fs:0.52});
  // 우리 학교 날씨 데이터: 미세먼지 전광판과 픽셀아트 갤러리
  const FX0=15.4,FX1=16.4,fm=lam(0xe4dcc4);bx(FX0,FX0+0.05,0,2.75,Z,Z+0.14,fm);bx(FX1-0.05,FX1,0,2.75,Z,Z+0.14,fm);bx(FX0,FX1,2.7,2.75,Z,Z+0.14,fm);bx(FX0,FX1,1.6,1.64,Z,Z+0.14,fm);
  const ZF=Z+0.05;lab('우리 학교 날씨 데이터',0.86,0.18,'S',15.9,2.56,ZF,{bg:'#f6e7a6',color:'#333',r:0.3,fs:0.44});lab('픽셀아트 갤러리',0.86,0.18,'S',15.9,1.47,ZF,{bg:'#f6e7a6',color:'#333',r:0.3,fs:0.44});
  const lc=document.createElement('canvas');lc.width=512;lc.height=272;const lt=new THREE.CanvasTexture(lc);cb(0.9,0.5,0.1,mBlack,15.9,2.1,Z+0.07);const lp=plane(0.86,0.46,new THREE.MeshBasicMaterial({map:lt}),'S',15.9,2.1,Z+0.122);
  const LV=[['좋음',12,'#39a7ff'],['보통',46,'#32e36a'],['나쁨',95,'#ffb020'],['매우 나쁨',160,'#ff4d4d']];let lv=1,showNum=false;
  function drawLed(){const g=lc.getContext('2d'),w=512,h=272,L=LV[lv];g.fillStyle='#07080a';g.fillRect(0,0,w,h);g.strokeStyle='#d7c6ff';g.lineWidth=4;g.strokeRect(6,6,w-12,h-12);
    g.fillStyle=L[2];g.beginPath();g.arc(120,140,84,0,7);g.fill();g.beginPath();g.arc(62,74,26,0,7);g.arc(178,74,26,0,7);g.fill();g.fillStyle='#e8d9ff';g.beginPath();g.arc(120,146,62,0,7);g.fill();g.fillStyle='#222';g.beginPath();g.arc(96,134,8,0,7);g.arc(144,134,8,0,7);g.fill();g.strokeStyle='#222';g.lineWidth=5;g.beginPath();if(lv<2)g.arc(120,154,20,0.2,2.94);else g.arc(120,180,18,3.4,6.0);g.stroke();
    g.fillStyle='#e8d9ff';g.font='900 64px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText('미세먼지',350,84);g.fillStyle=L[2];g.font='900 '+(showNum?96:(lv===3?66:92))+'px '+FONT;g.fillText(showNum?String(L[1]):L[0],350,186);
    g.fillStyle='rgba(0,0,0,.28)';for(let y=0;y<h;y+=6)g.fillRect(0,y,w,2);for(let x=0;x<w;x+=6)g.fillRect(x,0,2,h);lt.needsUpdate=true;}
  drawLed();let ledT=0;ups.push(dt=>{ledT+=dt;if(ledT>2.5){ledT=0;showNum=!showNum;drawLed();}});
  reg(lp,{id:'dust',name:'미세먼지 전광판',zone:'AI놀이터',mp:new THREE.Vector3(15.9,2.45,Z+0.35),desc:'우리 학교의 미세먼지 농도를 수치와 등급, 캐릭터 표정으로 알려 주는 전광판입니다. 3~6학년과 동아리가 날마다 수치를 기록해 날씨 데이터를 모으고 그래프로 분석합니다. 누르면 등급별 화면을 차례로 볼 수 있습니다.',act(){lv=(lv+1)%4;showNum=false;ledT=0;drawLed();tone(400+lv*150,0,0.12);}});
  // 픽셀아트 갤러리(블록판)
  const GX0=15.45,GY0=0.06,PC=0.06,NCOL=15,NROW=22;const gp=bx(GX0,GX0+NCOL*PC,GY0,GY0+NROW*PC,Z+0.02,Z+0.04,lam(0xa9afb6));
  const dots=ctex(256,256,(g,w,h)=>{g.fillStyle='#a9afb6';g.fillRect(0,0,w,h);g.fillStyle='#bcc2c9';for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.beginPath();g.arc(16+i*32,16+j*32,9,0,7);g.fill();}},true);dots.repeat.set(NCOL/2,NROW/2);gp.material=new THREE.MeshLambertMaterial({map:dots});
  const PAL=[0xe53935,0xfdd835,0x1e88e5,0x43a047,0xf06292,0xffffff];const cells={};
  function setCell(c,r,ci){const k=c+'_'+r;if(cells[k]){scene.remove(cells[k].m);delete cells[k];}if(ci<0)return;const m=cb(PC-0.006,PC-0.006,0.03,lam(PAL[ci]),GX0+(c+0.5)*PC,GY0+(r+0.5)*PC,Z+0.055);m.userData.it=gIt;cells[k]={m,ci};}
  const gIt=reg(gp,{id:'pixel',name:'픽셀아트 갤러리',zone:'AI놀이터',mp:new THREE.Vector3(15.9,1.0,Z+0.4),desc:'블록을 한 칸씩 붙여 픽셀 그림을 만들고 전시하는 판입니다. 컴퓨터 화면이 작은 점(픽셀)으로 그림을 나타내는 원리를 몸으로 익힙니다. 칸을 누르면 블록이 붙고, 다시 누르면 색이 바뀌다가 떨어집니다.',act(h){if(!h)return;const c=Math.floor((h.point.x-GX0)/PC),r=Math.floor((h.point.y-GY0)/PC);if(c<0||c>=NCOL||r<0||r>=NROW)return;const cur=cells[c+'_'+r];const ni=cur?(cur.ci+1>=PAL.length?-1:cur.ci+1):0;setCell(c,r,ni);tone(ni<0?260:500+ni*90,0,0.05,'square',0.04);}});
  ['0110110','1111111','1111111','1111111','0111110','0011100','0001000'].forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')setCell(4+i,15-j,0);}));
  // AI 놀이터 농장(식물 재배 상자)
  const farms=[];function farm(x0,x1){const lt_=ctex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#c9a36b';g.lineWidth=9;for(let i=-128;i<256;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.stroke();g.beginPath();g.moveTo(i+128,0);g.lineTo(i,128);g.stroke();}},true);lt_.repeat.set((x1-x0)/0.45,2);
    const lm=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,0.9),new THREE.MeshBasicMaterial({map:lt_,transparent:true,side:THREE.DoubleSide}));lm.position.set((x0+x1)/2,0.5,Z+0.04);scene.add(lm);pass(lm);
    bx(x0,x1,0,0.45,Z+0.06,Z+0.52,lam(0x9a6a3f));[0.12,0.26,0.4].forEach(y=>bx(x0-0.005,x1+0.005,y,y+0.012,Z+0.055,Z+0.525,lam(0x7e5431)));bx(x0+0.03,x1-0.03,0.44,0.455,Z+0.09,Z+0.49,lam(0x4b3626));
    const f={plants:[],stage:1,x:(x0+x1)/2};for(let x=x0+0.15;x<x1-0.1;x+=0.22){const p=grp(x,0.455,Z+0.29+rnd(-0.08,0.08));cyl(0.008,0.2,lam(0x4caf50),0,0.1,0,p,6);for(let k=0;k<4;k++){const lf=new THREE.Mesh(new THREE.SphereGeometry(0.06,8,6),lam(pick([0x66bb6a,0x43a047,0x81c784])));lf.scale.set(1,0.35,0.6);lf.position.set(Math.cos(k*1.6)*0.06,0.1+k*0.035,Math.sin(k*1.6)*0.06);lf.rotation.y=-k*1.6;p.add(lf);}
      const fl=new THREE.Mesh(new THREE.SphereGeometry(0.03,8,8),lam(pick([0xff7043,0xffca28,0xec407a])));fl.position.y=0.24;fl.visible=false;p.add(fl);p.userData.fl=fl;p.scale.setScalar(0.5);f.plants.push(p);}
    const hit=bx(x0,x1,0,0.9,Z+0.06,Z+0.54,new THREE.MeshBasicMaterial({visible:false}));
    const def={id:'farm',name:'AI 놀이터 농장',zone:'AI놀이터',mp:new THREE.Vector3((x0+x1)/2,1.05,Z+0.4),desc:'격자 울타리 앞 재배 상자에서 식물을 기르며 자라는 모습을 날마다 기록합니다. 물 준 날, 키, 잎 수를 데이터로 모아 날씨 데이터와 견주어 봅니다. 누르면 물을 주고 식물이 자랍니다.',act(){f.stage=f.stage>=4?1:f.stage+1;const s=0.25+f.stage*0.25;f.plants.forEach(p=>{const a=p.scale.x;anim(0.9,k=>p.scale.setScalar(a+(s-a)*ease(k)));p.userData.fl.visible=f.stage===4;});for(let i=0;i<5;i++)tone(rnd(1200,2400),i*0.06,0.07,'sine',0.02);bubble(new THREE.Vector3(f.x,1.25,Z+0.5),f.stage===1?'새로 심었어요':'관찰 '+f.stage+'일차: 키 '+(f.stage*6)+'cm',2);}};
    if(farms.length===0)reg(hit,def);else{def.nomark=true;def.obj=hit;hit.userData.it=def;}farms.push(f);col(x0-0.05,x1+0.05,Z,Z+0.56);}
  farm(13.25,15.2);farm(16.6,17.4);lab('AI 놀이터 농장',0.7,0.16,'S',14.2,0.25,Z+0.53,{bg:'#f6e7a6',color:'#5d4037',r:0.3,fs:0.46});
  // 계단석, 방석, 입체 글자 간판
  const stn=new THREE.MeshLambertMaterial({map:T.stone});T.stone.repeat.set(10,1);
  bx(4.3,17.5,0,0.4,12.2,12.95,stn);bx(4.3,17.5,0,0.8,12.95,13.7,stn);fplane(4.3,17.5,12.2,12.95,0.401,lam(0xb3b3ad),1);fplane(4.3,17.5,12.95,13.7,0.801,lam(0xb3b3ad),1);col(3.5,18,12.2,14.5);
  const CU=[0xf2d544,0x5aa85a,0xf2d544,0x5aa85a,0xf2d544,0x5aa85a];let sitDef=null;
  [[12.57,0.4],[13.32,0.8]].forEach((row,ri)=>{for(let i=0;i<6;i++){const x=6.6+i*1.5+(ri?0.4:0);const c=cb(0.5,0.07,0.42,lam(CU[(i+ri)%6]),x,row[1]+0.036,row[0]);
    const def={id:'sit',name:'야외 계단석',zone:'AI놀이터',desc:'색색의 방석이 놓인 야외 계단석입니다. 3~6학년이 앉아 쉬거나 토의하고, 데크를 무대 삼아 발표를 듣습니다. 방석을 누르면 그 자리에 앉아 볼 수 있습니다.',act(){P.sit={x:x,z:row[0]-0.1,y:row[1]+0.75};P.x=x;P.z=12.0;P.yaw=0;P.pitch=-0.05;toast('이동하면 일어납니다');}};
    if(!sitDef){sitDef=def;reg(c,def);}else{def.nomark=true;def.obj=c;c.userData.it=def;}}});
  // 울타리와 PLAY LEARN DREAM
  const fn=lam(0x5a4a42);for(let x=4.6;x<17.6;x+=1.6)cb(0.08,1.1,0.08,fn,x,1.35,13.85);[1.3,1.6,1.85].forEach(y=>bx(4.5,17.5,y,y+0.06,13.82,13.88,fn));
  const pt=ctex(1400,150,(g,w,h)=>{g.font='900 118px '+FONT;g.textBaseline='middle';const ws=['PLAY','LEARN','DREAM'],gap=46;const tw=ws.map(s=>g.measureText(s).width);const tot=tw[0]+tw[1]+tw[2]+gap*2;const sc=Math.min(1,(w-24)/tot);g.scale(sc,1);let x=(w/sc-tot)/2;g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=6;g.shadowOffsetY=4;ws.forEach((t,i)=>{g.fillStyle=i===1?'#1e7be0':'#f4f5f6';g.fillText(t,x,80);x+=tw[i]+gap;});});
  const pl=plane(4.6,0.493,new THREE.MeshBasicMaterial({map:pt,transparent:true}),'N',11,2.05,13.78);
  reg(pl,{id:'pld',name:'PLAY LEARN DREAM 입체 간판',zone:'AI놀이터',desc:'야외 계단석 뒤 울타리에 세운 입체 글자 간판입니다. 놀고(PLAY) 배우며(LEARN) 꿈꾸는(DREAM) AI놀이터의 뜻을 담았고, 교실 안 폴딩도어 너머로도 보입니다.'});
  for(let x=4.8;x<17.4;x+=0.5){const b=new THREE.Mesh(new THREE.SphereGeometry(rnd(0.22,0.34),7,6),lam(pick([0x8a7a4a,0x9c8a52,0x6f8a4a])));b.position.set(x,0.95,14.3+rnd(-0.1,0.2));b.scale.y=0.8;scene.add(b);}
  bx(4.3,17.5,0,0.8,13.7,15,lam(0x7a6a55));
  // 동쪽 끝 화단, 멀리 보이는 건물과 파라솔
  bx(17.5,17.9,0,0.45,Z,12.2,stn);col(17.5,19,Z,12.2);for(let z=Z+0.4;z<12;z+=0.8){const b=new THREE.Mesh(new THREE.ConeGeometry(0.35,1.3,7),lam(0x4f7a4a));b.position.set(18.5,1.0,z);scene.add(b);}
  bx(-6,16,4,8,20,30,lam(0xe3c93c));for(let x=-5;x<16;x+=3.4)cyl(0.3,4,mWhite,x,2,21);bx(-6,16,0,4,26,30,lam(0x77706d));
  for(let x=-5;x<15.5;x+=2.6){bx(x,x+2.4,4.05,7.95,19.98,20,lam(0xd9bf34));}
  const par=grp(7.2,0,15.6);cyl(0.04,3.2,mDark,0,1.6,0,par);const pc=new THREE.Mesh(new THREE.ConeGeometry(0.32,1.9,10),lam(0xf2b01e));pc.position.y=2.4;par.add(pc);
  bx(19.5,40,0,9,Z-12,Z,lam(0xc9c8c1));bx(22,40,0,7,16,30,lam(0xcfcdc6));
  const hill=new THREE.Mesh(new THREE.SphereGeometry(40,20,10),lam(0x7f9a78));hill.position.set(10,-22,85);hill.scale.y=0.9;scene.add(hill);
})();

/* ── 여기부터 감싸는 부분 ── */
try { if (typeof fold !== 'undefined') { fold.target = 1; } } catch (e) { }
let live = ups.slice();
const blocksNow = () => { const out = []; for (let i = 0; i < cols.length; i++) { const c = cols[i]; let on = true; if (c.cond) { try { on = !!c.cond(); } catch (e) { on = false; } } if (on) out.push([c.x0 + OX, c.z0 + OZ, c.x1 + OX, c.z1 + OZ]); } return out; };
const room = {
  name: 'AI꿈터', group: scene, size: { w: 21.8, d: 18.2, h: 3.3 }, spawn: { x: 2.3 + OX, z: -2.3 + OZ, yaw: Math.PI }, pad: 0.22,
  spots: [[2.3 + OX, -2.3 + OZ, Math.PI], [4.0 + OX, 3.7 + OZ, Math.PI / 2], [6.2 + OX, 3.8 + OZ, -Math.PI / 2], [10.8 + OX, 3.9 + OZ, -Math.PI / 2], [13.65 + OX, 6.2 + OZ, 0], [9.5 + OX, 10.2 + OZ, Math.PI]],
  doors: [{ x: 2.3 + OX, z: OZ, n: '유리 자동문' }],
  /* 미리 보기가 매 장면마다 불러 준다: 자동문처럼 스스로 움직이는 것들을 움직인다 */
  update(dt, pos) { P.x = pos.x - OX; P.z = pos.z - OZ; time += dt; live = live.filter(f => { try { f(dt); return true; } catch (e) { return false; } });
    for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t += dt; const k = Math.min(1, a.t / a.dur); try { a.fn(k); } catch (e) { } if (k >= 1) { anims.splice(i, 1); try { a.done && a.done(); } catch (e) { } } } },
  dispose: () => { }
};
Object.defineProperty(room, 'blocks', { get: blocksNow });
return room;
}
if (window.SchoolRooms && window.SchoolRooms.add) window.SchoolRooms.add('aidream', 'AI꿈터', aidream);
})();
