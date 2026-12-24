/* 화성바른초 3D 학교 탐방: 그래픽 모듈(school-gfx.js)
   하늘과 시간대별 빛, 유리 반사, 바닥 잔무늬, 복도 음영과 햇빛, 실 안 음영, 화질 단계를 맡는다.
   학교 모형과 좌표(WZ, WZi, warpStatic, warpRender)는 건드리지 않고, 본문이 만든 재질과 그림에 덧입힌다.
   본문에서 부르는 곳: Gfx.init() (모형을 다 만든 뒤), Gfx.render(scene,camera), Gfx.renderRoom(),
   Gfx.room(rm,id,o) (실에 들어갈 때), Gfx.watch(rawDt) (매 장) */
window.Gfx=(()=>{
'use strict';
const T=THREE,$=id=>document.getElementById(id);
/* 시간대: sun 은 해가 있는 쪽(x 동, y 위, z 남). 색과 세기는 지금 화면의 밝기(환경광 0.63 + 햇빛 0.48)를 기준으로 조금씩만 바꾼다 */
const TIMES={
  am:{name:'오전',sun:[0.55,0.56,0.62],sunCol:0xfff0d2,sunI:0.50,skyCol:0xf4f8ff,gndCol:0xcdc5b3,hemiI:0.63,
    sky:['#2f6fc4','#5b9be0','#98c6ee','#cfe6f6'],fog:'#cfe4f2',glow:['255,250,232','255,232,186'],cloudA:[250,251,250],cloudB:[176,190,212],cover:0.40,patch:[1.0,0.93,0.76],patchI:0.30},
  pm:{name:'오후',sun:[-0.52,0.60,0.61],sunCol:0xffe9c2,sunI:0.50,skyCol:0xf2f6ff,gndCol:0xcfc4ae,hemiI:0.63,
    sky:['#2a66bd','#5594dc','#94c2ec','#d3e6f2'],fog:'#d0e3ee',glow:['255,246,222','255,226,176'],cloudA:[250,248,240],cloudB:[172,186,208],cover:0.44,patch:[1.0,0.90,0.70],patchI:0.30},
  sunset:{name:'노을',sun:[-0.80,0.24,0.55],sunCol:0xffbd84,sunI:0.50,skyCol:0xe9e4f2,gndCol:0xd2b59c,hemiI:0.60,
    sky:['#3b5aa6','#7f8fd0','#e2a9a6','#ffd0a0'],fog:'#f0cfb4',glow:['255,238,200','255,170,96'],cloudA:[255,206,160],cloudB:[168,140,170],cover:0.5,patch:[1.0,0.72,0.42],patchI:0.36}};
const S={q:'low'/* 처음 온 사람의 기본 화질(직접 고른 값이 있으면 그 값을 따른다) */,lvl:2,time:'am',ready:false};
const sunV=new T.Vector3();
let skyM=null,skyT=null,envT=null,skyCv=null,cloudCv=null,detT=null,det2T=null;
const glassMats=[],uGlass={value:1},uDet={value:1},uGloss={value:1};

/* ---------- 하늘: 위에서 지평선까지 색이 바뀌고, 구름과 해 둘레의 빛을 그린다 ---------- */
function clouds(){if(cloudCv)return cloudCv;const W=512,H=128,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H),d=im.data;
  const hs=(i,j,p)=>{i=((i%p)+p)%p;const v=Math.sin(i*127.1+j*311.7+p*17.3)*43758.5453;return v-Math.floor(v);};
  const vn=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return(hs(i,j,p)*(1-u)+hs(i+1,j,p)*u)*(1-v)+(hs(i,j+1,p)*(1-u)+hs(i+1,j+1,p)*u)*v;};
  const fbm=(x,y)=>{let s=0,a=.5,p=8;for(let o=0;o<5;o++){s+=a*vn(x*p,y*p*.5,p);a*=.5;p*=2;}return s;};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=x/W,v=y/H,k=(y*W+x)*4;d[k]=Math.round(fbm(u,v*.9)*255);d[k+1]=Math.round(fbm(u+.37,v*.9+.11)*255);d[k+3]=255;}
  g.putImageData(im,0,0);cloudCv=cv;return cv;}
function drawSky(t){const W=S.lvl>=2?2048:1024,H=W/2;if(!skyCv)skyCv=document.createElement('canvas');if(skyCv.width!==W){skyCv.width=W;skyCv.height=H;}const g=skyCv.getContext('2d'),hz=H*.5;
  const gr=g.createLinearGradient(0,0,0,hz);gr.addColorStop(0,t.sky[0]);gr.addColorStop(.45,t.sky[1]);gr.addColorStop(.8,t.sky[2]);gr.addColorStop(1,t.sky[3]);g.fillStyle=gr;g.fillRect(0,0,W,hz);g.fillStyle=t.fog;g.fillRect(0,hz,W,H-hz);
  const d=sunV,phi=Math.atan2(d.z,-d.x),sx=((phi/(2*Math.PI))%1+1)%1*W,sy=Math.acos(d.y)/Math.PI*H;
  /* 해가 있는 쪽 지평선을 따뜻하게 */
  for(const o of[-W,0,W]){const R0=W*.3,wg=g.createRadialGradient(sx+o,hz,0,sx+o,hz,R0);wg.addColorStop(0,'rgba('+t.glow[1]+',.5)');wg.addColorStop(.5,'rgba('+t.glow[1]+',.16)');wg.addColorStop(1,'rgba('+t.glow[1]+',0)');g.fillStyle=wg;g.save();g.translate(0,hz);g.scale(1,.42);g.translate(0,-hz);g.fillRect(sx+o-R0,hz-R0,R0*2,R0);g.restore();}
  if(S.lvl>=1){/* 구름: 잡음 두 장으로 덩어리와 밝기를 정한다 */
    const src=clouds(),sw=src.width,sh=src.height,sd=src.getContext('2d').getImageData(0,0,sw,sh).data,ch=Math.round(hz*.95),im=g.getImageData(0,0,W,ch),o=im.data,A=t.cloudA,B=t.cloudB;
    for(let y=0;y<ch;y++){const v=y/ch,el=1-v,band=Math.min(1,el*5)*Math.min(1,(1-el)*1.25+.15),yy=Math.min(sh-1,Math.pow(v,1.6)*sh),y0=Math.floor(yy),y1=Math.min(sh-1,y0+1),fy=yy-y0;
      for(let x=0;x<W;x++){const xx=x*sw/W,x0=Math.floor(xx)%sw,x1=(x0+1)%sw,fx=xx-Math.floor(xx);
        const smp=c=>{const a=sd[(y0*sw+x0)*4+c],b=sd[(y0*sw+x1)*4+c],e=sd[(y1*sw+x0)*4+c],f=sd[(y1*sw+x1)*4+c];return((a*(1-fx)+b*fx)*(1-fy)+(e*(1-fx)+f*fx)*fy)/255;};
        const m=smp(1),raw=(smp(0)+(m-.5)*.10-(1-t.cover*band))/.15;if(raw<=0)continue;let a=raw>1?1:raw;a=a*a*(3-2*a)*.88;const yu=Math.max(0,y0-3),up=(sd[(yu*sw+x0)*4]*(1-fx)+sd[(yu*sw+x1)*4]*fx)/255,d0=smp(0),thick=Math.min(1,Math.max(0,raw-1)/2.2),lit=Math.min(1,Math.max(0,.66+(d0-up)*7.5+(m-.5)*.9-thick*.42)),q=(y*W+x)*4;
        o[q]+=(B[0]+(A[0]-B[0])*lit-o[q])*a;o[q+1]+=(B[1]+(A[1]-B[1])*lit-o[q+1])*a;o[q+2]+=(B[2]+(A[2]-B[2])*lit-o[q+2])*a;}}
    g.putImageData(im,0,0);}
  /* 해와 그 둘레의 은은한 빛 */
  const RS=W*.11;for(const o of[-W,0,W]){const sg=g.createRadialGradient(sx+o,sy,0,sx+o,sy,RS);sg.addColorStop(0,'rgba('+t.glow[0]+',1)');sg.addColorStop(.05,'rgba('+t.glow[0]+',.96)');sg.addColorStop(.13,'rgba('+t.glow[1]+',.5)');sg.addColorStop(.42,'rgba('+t.glow[1]+',.14)');sg.addColorStop(1,'rgba('+t.glow[1]+',0)');g.fillStyle=sg;g.fillRect(sx+o-RS,sy-RS,RS*2,RS*2);}
  if(!skyT){skyT=new T.CanvasTexture(skyCv);skyT.minFilter=T.LinearFilter;skyT.generateMipmaps=false;}skyT.needsUpdate=true;
  /* 유리에 비칠 둘레 그림: 하늘을 좌우로 뒤집고, 지평선 아래에는 땅과 건물, 나무의 어렴풋한 모습 */
  const e=document.createElement('canvas');e.width=512;e.height=256;const c=e.getContext('2d');c.save();c.translate(512,0);c.scale(-1,1);c.drawImage(skyCv,0,0,512,256);c.restore();
  const eg=c.createLinearGradient(0,128,0,256);eg.addColorStop(0,'#8c9087');eg.addColorStop(.3,'#b9a48c');eg.addColorStop(1,'#a8927a');c.fillStyle=eg;c.fillRect(0,128,512,128);
  const rn=i=>{const v=Math.sin(i*91.7)*43758.5453;return v-Math.floor(v);};
  for(let i=0;i<46;i++){const x=rn(i)*512,w=6+rn(i+100)*16,h=4+rn(i+200)*20;c.fillStyle=rn(i+300)<.5?'rgba(150,152,158,.9)':'rgba(170,140,120,.9)';c.fillRect(x,128-h,w,h+1);}
  for(let i=0;i<90;i++){const x=rn(i+500)*512,r=3+rn(i+600)*6;c.fillStyle='rgba(70,104,62,.9)';c.beginPath();c.arc(x,129,r,0,7);c.fill();}
  const old=envT;envT=new T.CanvasTexture(e);envT.mapping=T.EquirectangularReflectionMapping;glassMats.forEach(m=>{m.envMap=envT;m.needsUpdate=true;});if(old)old.dispose();}

/* ---------- 유리 반사: 벽 그림에서 유리로 표시해 둔 곳(투명도 값)만 하늘과 둘레가 비친다. 비스듬히 볼수록 더 비친다 ---------- */
function glassy(m,strong){if(!m||m.userData.glassy||!m.isMeshLambertMaterial)return;m.userData.glassy=true;m.envMap=envT;m.combine=T.MixOperation;m.reflectivity=0;glassMats.push(m);const k=strong?'1.25':'1.0';
  m.onBeforeCompile=sh=>{sh.uniforms.uGlass=uGlass;sh.uniforms.uDet=uDet;sh.uniforms.tDet={value:detT};sh.uniforms.uGuv={value:new T.Vector2((m.userData.gUv||[31,7])[0],(m.userData.gUv||[31,7])[1])};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vGf;').replace('#include <envmap_vertex>','#include <envmap_vertex>\n#ifdef USE_ENVMAP\nvGf=1.0-abs(dot(normalize(worldPosition.xyz-cameraPosition),normalize(inverseTransformDirection(transformedNormal,viewMatrix))));\n#else\nvGf=0.0;\n#endif');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGf;uniform float uGlass,uDet;uniform sampler2D tDet;uniform vec2 uGuv;')
      .replace('#include <map_fragment>','#include <map_fragment>\nfloat gMask=0.0;\n#ifdef USE_MAP\ngMask=1.0-smoothstep(0.62,0.9,texelColor.a);diffuseColor.a=1.0;\n{float gd=texture2D(tDet,vUv*uGuv).r;diffuseColor.rgb*=mix(1.0,0.8+0.4*gd,uDet*(1.0-gMask));}\n#endif')
      .replace('#include <envmap_fragment>','vec3 gO=outgoingLight;\n#include <envmap_fragment>\n#ifdef USE_ENVMAP\n{float gf=vGf*vGf*vGf;outgoingLight=mix(gO,envColor.rgb*vec3(0.70,0.76,0.86),clamp(gMask*uGlass*'+k+'*(0.16+0.50*gf),0.0,0.7));/* 유리는 하늘보다 어둡게 비친다: 실제 창처럼 짙은 청회색으로 */}\n#endif');};
  m.customProgramCacheKey=()=>'glassy'+k;m.needsUpdate=true;}
/* 통유리 그림은 푸른 곳 전체를 유리로 표시한다 */
function markGlass(tex){const cv=tex&&tex.image;if(!cv||!cv.getContext||tex._glass)return;const g=cv.getContext('2d'),im=g.getImageData(0,0,cv.width,cv.height),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+2]>d[i]+14&&d[i+2]>120)d[i+3]=140;g.putImageData(im,0,0);tex._glass=true;tex.needsUpdate=true;}

/* ---------- 바깥 바닥과 벽의 잔무늬: 사진에서 뽑은 밝기 무늬를 지금 색 위에 얹는다(색은 그대로) ---------- */
function grainy(m,kind){if(!m||m.userData.grainy||!m.isMeshLambertMaterial)return;m.userData.grainy=true;
  m.onBeforeCompile=sh=>{sh.uniforms.uDet=uDet;sh.uniforms.tDet={value:detT};sh.uniforms.tDet2={value:det2T};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGw;varying vec3 vGn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGw=(modelMatrix*vec4(transformed,1.0)).xyz;vGn=abs(normal);');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGw;varying vec3 vGn;uniform float uDet;uniform sampler2D tDet;uniform sampler2D tDet2;')
      .replace('#include <color_fragment>','#include <color_fragment>\n{vec2 gu=vGn.y>0.5?vGw.xz:(vGn.x>0.5?vGw.zy:vGw.xy);vec3 a=texture2D(tDet,gu*0.42).rgb,b=texture2D(tDet,gu*0.11+vec2(0.37,0.19)).rgb;vec3 c=diffuseColor.rgb;\n float sand=smoothstep(0.08,0.16,c.r-c.b)*smoothstep(0.55,0.7,c.g)*step(0.5,vGn.y);float pav='+(kind==='pave'?'1.0':'0.0')+';\n float d=mix(mix(a.r,b.r,0.22),mix(a.g,b.g,0.4),sand);d=mix(d,mix(a.b,b.b,0.35),pav);float amp=mix(0.34,0.52,max(sand,pav));\n float grass=smoothstep(0.03,0.10,c.g-max(c.r,c.b))*step(0.5,vGn.y)*(1.0-pav);vec3 g2=texture2D(tDet2,gu*0.55).rgb,g3=texture2D(tDet2,gu*0.083+vec2(0.31,0.72)).rgb;d=mix(d,mix(g2.g,g3.g,0.4),grass);amp=mix(amp,0.60,grass);\n diffuseColor.rgb*=mix(vec3(1.0),mix(vec3(0.96,1.0,0.95),vec3(1.07,1.02,0.84),smoothstep(0.42,0.60,g3.b)),grass*uDet);{vec3 lf=texture2D(tDet,gu*0.021+vec2(0.11,0.53)).rgb;diffuseColor.rgb*=mix(vec3(1.0),mix(vec3(0.92,0.92,0.94),vec3(1.06,1.04,0.97),smoothstep(0.40,0.60,lf.g)),sand*uDet);}/* 운동장: 넓은 범위의 옅은 얼룩 */float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));amp*=mix(0.25,1.0,max(step(0.5,vGn.y)*(1.0-smoothstep(0.2,0.4,sat)),max(sand,max(pav,grass))));/* 색칠한 벽과 기둥은 얼룩져 보이지 않게 약하게 */diffuseColor.rgb*=mix(1.0,1.0-amp*0.5+amp*d,uDet);}');};
  m.customProgramCacheKey=()=>'grainy'+(kind||'');m.needsUpdate=true;}

/* ---------- 복도: 벽과 바닥, 벽과 천장이 만나는 곳의 음영, 바닥 광택, 창으로 드는 햇빛 ---------- */
const GLSL_WZI='float gWZi(float z){return z<0.0?z:z<19.1?z*27.0/19.1:z<57.6?27.0+(z-19.1)*31.5/38.5:z<73.0?58.5+(z-57.6)*19.5/15.4:z+5.0;}';
let aoA=null,aoB=null;
function bakeWallAO(){[TEX.wall,TEX.winIn].forEach(t=>{const cv=t&&t.image;if(!cv||!cv.getContext||t._ao)return;t._ao=true;const g=cv.getContext('2d'),w=cv.width,h=cv.height;
    let gr=g.createLinearGradient(0,0,0,h*.2);gr.addColorStop(0,'rgba(40,34,24,.20)');gr.addColorStop(1,'rgba(40,34,24,0)');g.fillStyle=gr;g.fillRect(0,0,w,h*.2);
    const b=h-9;gr=g.createLinearGradient(0,b-h*.16,0,b);gr.addColorStop(0,'rgba(40,34,24,0)');gr.addColorStop(1,'rgba(40,34,24,.20)');g.fillStyle=gr;g.fillRect(0,b-h*.16,w,h*.16);
    g.fillStyle='rgba(255,255,255,.10)';g.fillRect(0,b,w,1.5);t.needsUpdate=true;});}
/* 층마다 '벽에서 얼마나 떨어졌나'를 그림으로 만들어 바닥과 천장 가장자리를 어둡게 한다(한 번만 계산) */
function buildAO(){const mk=()=>{const c=document.createElement('canvas');c.width=NX;c.height=NZ;return c;},cA=mk(),cB=mk(),gA=cA.getContext('2d'),gB=cB.getContext('2d'),iA=gA.createImageData(NX,NZ),iB=gB.createImageData(NX,NZ);
  for(let f=0;f<NF;f++){const G=grids[f],D=new Float32Array(NX*NZ);for(let k=0;k<D.length;k++){const v=G[k];D[k]=(v===2||v===3||v===4||v===5)?99:0;}
    for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const k=j*NX+i;D[k]=Math.min(D[k],D[k-1]+1,D[k-NX]+1,D[k-NX-1]+1.4,D[k-NX+1]+1.4);}
    for(let j=NZ-2;j>0;j--)for(let i=NX-2;i>0;i--){const k=j*NX+i;D[k]=Math.min(D[k],D[k+1]+1,D[k+NX]+1,D[k+NX+1]+1.4,D[k+NX-1]+1.4);}
    const im=f<3?iA:iB,ch=f<3?f:f-3;for(let k=0;k<D.length;k++){const t=Math.min(1,D[k]*CS/1.5),a=t*t*(3-2*t);im.data[k*4+ch]=Math.round(255*a);im.data[k*4+3]=255;}}
  gA.putImageData(iA,0,0);gB.putImageData(iB,0,0);const tx=c=>{const t=new T.CanvasTexture(c);t.flipY=false;t.minFilter=T.LinearFilter;t.generateMipmaps=false;return t;};aoA=tx(cA);aoB=tx(cB);}
function floorFx(m,isCeil){if(!m||m.userData.fx)return;m.userData.fx=true;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{tAoA:{value:aoA},tAoB:{value:aoB},tCeil:{value:TEX.ceil},uGloss,uG:{value:new T.Vector4(GX0,GZ0,NX*CS,NZ*CS)},uFH:{value:FH}});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGw=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGw;uniform sampler2D tAoA,tAoB,tCeil;uniform float uGloss,uFH;uniform vec4 uG;\n'+GLSL_WZI)
      .replace('#include <map_fragment>','#include <map_fragment>\n{float fi=floor((vGw.y'+(isCeil?'-1.8':'')+')/uFH+0.5);vec2 lu=vec2((vGw.x-uG.x)/uG.z,(gWZi(vGw.z)-uG.y)/uG.w);vec3 a=texture2D(tAoA,lu).rgb;vec2 b=texture2D(tAoB,lu).rg;\n float ao=fi<0.5?a.r:fi<1.5?a.g:fi<2.5?a.b:fi<3.5?b.r:b.g;diffuseColor.rgb*=mix('+(isCeil?'0.82':'0.62')+',1.0,ao);\n'+
        (isCeil?'':' vec3 V=normalize(vGw-cameraPosition);float F=pow(1.0-abs(V.y),4.0);float tt=(uFH-0.3)/max(0.06,abs(V.y));vec2 pc=vGw.xz+V.xz*tt;vec2 cu=vec2(pc.x,gWZi(pc.y))/2.4;vec2 fr=fract(cu);\n float lamp=smoothstep(0.10,0.37,fr.x)*smoothstep(0.65,0.38,fr.x)*smoothstep(0.40,0.62,fr.y)*smoothstep(0.86,0.63,fr.y);vec3 rc=vec3(0.90,0.90,0.88)*(1.0+0.16*lamp);diffuseColor.rgb=mix(diffuseColor.rgb,rc,clamp(F*0.5*uGloss*(0.35+0.65*ao),0.0,0.5));\n')+'}');};
  m.customProgramCacheKey=()=>'floorfx'+(isCeil?1:0);m.needsUpdate=true;}
/* 창으로 든 햇빛 자국: 복도 창문 그림의 자리를 읽어, 해가 드는 쪽 창마다 바닥에 창틀 모양의 밝은 자국을 깐다 */
let patchTex=null;const patchMeshes=[];
function patchTexture(){if(patchTex)return patchTex;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,128);g.filter='blur(3px)';g.fillStyle='#fff';
  [[8,8,52,34],[68,8,52,34],[8,50,52,70],[68,50,52,70]].forEach(r=>g.fillRect(r[0],r[1],r[2],r[3]));g.filter='none';patchTex=new T.CanvasTexture(c);return patchTex;}
function sunPatches(){patchMeshes.forEach(m=>{if(m.parent)m.parent.remove(m);m.geometry.dispose();});patchMeshes.length=0;if(S.lvl<1||sunV.y<0.12)return;const t=TIMES[S.time];
  const mat=new T.MeshBasicMaterial({map:patchTexture(),color:new T.Color(t.patch[0]*t.patchI,t.patch[1]*t.patchI,t.patch[2]*t.patchI),transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  interior.forEach((G,f)=>{if(!G)return;const P3=[],UV=[],yf=f*FH+0.035;
    G.traverse(o=>{if(!o.isMesh||o.material!==MAT.winIn)return;const p=o.geometry.attributes.position,u=o.geometry.attributes.uv,n=o.geometry.attributes.normal;
      for(let q=0;q+5<p.count;q+=6){const nx=n.getX(q),nz=n.getZ(q);if(sunV.x*nx+sunV.z*nz>-0.12)continue;/* 벽 안쪽 면이 해를 등지고 있어야 바깥에서 해가 든다 */
        const ax=p.getX(q),ay=p.getY(q),az=p.getZ(q),bx=p.getX(q+1),bz=p.getZ(q+1),ty=p.getY(q+2),ua=u.getX(q),ub=u.getX(q+1),va=u.getY(q),vt=u.getY(q+2);if(Math.abs(ub-ua)<1e-4||Math.abs(vt-va)<1e-4)continue;
        const lo=Math.min(ua,ub),hi=Math.max(ua,ub);for(let k=Math.floor(lo);k<Math.ceil(hi);k++){const u0=k+0.10,u1=k+0.90;if(u0<lo-0.02||u1>hi+0.02)continue;
          const at=uu=>{const s=(uu-ua)/(ub-ua);return[ax+(bx-ax)*s,az+(bz-az)*s];},yy=v=>ay+(ty-ay)*(v-va)/(vt-va),y0=yy(0.325),y1=yy(0.765),A=at(u0),B=at(u1);
          const pr=(pt,y)=>{const s=(y-yf)/sunV.y;return[pt[0]-sunV.x*s,yf,pt[1]-sunV.z*s];},c0=pr(A,y0),c1=pr(B,y0),c2=pr(B,y1),c3=pr(A,y1);
          if(Math.hypot(c3[0]-A[0],c3[2]-A[1])>7)continue;
          P3.push(...c0,...c1,...c2,...c0,...c2,...c3);UV.push(0,1,1,1,1,0,0,1,1,0,0,0);}}});
    if(!P3.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P3,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));const m=new T.Mesh(g,mat);m.renderOrder=2;m.frustumCulled=false;m.userData.gfxPatch=true;G.add(m);patchMeshes.push(m);});}

/* ---------- 실 안: 빛의 깊이(위아래와 창 쪽), 벽과 바닥, 벽과 천장이 만나는 곳의 음영, 교실 창으로 드는 햇빛 ---------- */
let stripTex=null;
function stripTexture(){if(stripTex)return stripTex;const c=document.createElement('canvas');c.width=4;c.height=64;const g=c.getContext('2d'),im=g.createImageData(4,64);for(let y=0;y<64;y++){const t=y/63,a=t*t;for(let x=0;x<4;x++){const q=(y*4+x)*4;im.data[q]=im.data[q+1]=im.data[q+2]=255;im.data[q+3]=Math.round(255*a);}}g.putImageData(im,0,0);stripTex=new T.CanvasTexture(c);return stripTex;}
function roomAO(rm){const W=rm.size.w,D=rm.size.d,H=rm.size.h,P3=[],UV=[],e=0.012;
  const quad=(a,b,c,d)=>{P3.push(...a,...b,...c,...a,...c,...d);UV.push(0,0,1,0,1,1,0,0,1,1,0,1);};/* a,b 는 벽에 닿은 쪽(어두움), c,d 는 먼 쪽 */
  const fw=0.55,ww=0.42,cw=0.5;
  if(!rm.floorY){quad([0,e,0],[W,e,0],[W,e,fw],[0,e,fw]);quad([W,e,D],[0,e,D],[0,e,D-fw],[W,e,D-fw]);quad([0,e,D],[0,e,0],[fw,e,0],[fw,e,D]);quad([W,e,0],[W,e,D],[W-fw,e,D],[W-fw,e,0]);
    quad([W,0,e],[0,0,e],[0,ww,e],[W,ww,e]);quad([0,0,D-e],[W,0,D-e],[W,ww,D-e],[0,ww,D-e]);quad([e,0,0],[e,0,D],[e,ww,D],[e,ww,0]);quad([W-e,0,D],[W-e,0,0],[W-e,ww,0],[W-e,ww,D]);}
  const y=H-e;quad([W,y,0],[0,y,0],[0,y,cw],[W,y,cw]);quad([0,y,D],[W,y,D],[W,y,D-cw],[0,y,D-cw]);quad([0,y,0],[0,y,D],[cw,y,D],[cw,y,0]);quad([W,y,D],[W,y,0],[W-cw,y,0],[W-cw,y,D]);
  quad([0,H,e],[W,H,e],[W,H-ww,e],[0,H-ww,e]);quad([W,H,D-e],[0,H,D-e],[0,H-ww,D-e],[W,H-ww,D-e]);quad([e,H,D],[e,H,0],[e,H-ww,0],[e,H-ww,D]);quad([W-e,H,0],[W-e,H,D],[W-e,H-ww,D],[W-e,H-ww,0]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P3,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:stripTexture(),color:0x2a2218,transparent:true,opacity:0.26,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.renderOrder=1;rm.group.add(m);rm._gfxAO=m;}
/* 창이 있는 벽 밖에서 해가 비치게 한다: 벽 모양의 가림판에 창 자리만 뚫어 두면, 창틀 그림자가 바닥과 책상 위에 생긴다 */
const ROOM_WIN={classroom:{wall:'z1',dir:[0.36,0.60,0.71],wins:[[5.0,8.2,0.95,2.35,4,1],[1.3,3.9,0.95,2.35,3,1]]}};
function roomSun(rm,id){const cfg=ROOM_WIN[id];if(!cfg||rm._gfxSun)return;const W=rm.size.w,D=rm.size.d,H=rm.size.h,dir=new T.Vector3(cfg.dir[0],cfg.dir[1],cfg.dir[2]).normalize();
  const L=new T.DirectionalLight(0xffe6bf,0.5),c=new T.Vector3(W/2,0.8,D/2);L.position.copy(c).addScaledVector(dir,22);L.target.position.copy(c);L.castShadow=true;L.shadow.mapSize.set(S.lvl>=2?2048:1024,S.lvl>=2?2048:1024);
  const sc=L.shadow.camera,r=Math.max(W,D)*0.75+1.5;sc.left=-r;sc.right=r;sc.top=r;sc.bottom=-r;sc.near=2;sc.far=50;sc.updateProjectionMatrix();L.shadow.bias=-0.0012;L.shadow.normalBias=0.03;rm.group.add(L,L.target);
  const sh=new T.Shape();sh.moveTo(-4,-1);sh.lineTo(W+4,-1);sh.lineTo(W+4,H+6);sh.lineTo(-4,H+6);sh.lineTo(-4,-1);const bars=[];
  cfg.wins.forEach(w=>{const h=new T.Path();h.moveTo(w[0],w[2]);h.lineTo(w[0],w[3]);h.lineTo(w[1],w[3]);h.lineTo(w[1],w[2]);h.lineTo(w[0],w[2]);sh.holes.push(h);
    for(let k=1;k<w[4];k++){const x=w[0]+(w[1]-w[0])*k/w[4];bars.push([x-0.03,w[2],x+0.03,w[3]]);}for(let k=1;k<=w[5];k++){const y=w[2]+(w[3]-w[2])*k/(w[5]+1);bars.push([w[0],y-0.03,w[1],y+0.03]);}});
  const gm=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}),gobo=new T.Mesh(new T.ShapeGeometry(sh),gm);gobo.position.z=D+0.03;gobo.castShadow=true;gobo.renderOrder=-5;rm.group.add(gobo);
  bars.forEach(b=>{const m=new T.Mesh(new T.PlaneGeometry(b[2]-b[0],b[3]-b[1]),gm);m.position.set((b[0]+b[2])/2,(b[1]+b[3])/2,D+0.03);m.castShadow=true;rm.group.add(m);});
  rm._gfxGobo=gm;rm._gfxSun=L;}
/* 실 안의 가구와 사람이 햇빛 그림자를 주고받게 표시한다(들어갈 때마다: 친구들이 새로 놓이므로) */
function roomFlags(rm){const gm=rm._gfxGobo;const mark=o=>{if(!o.isMesh||o.material===gm||o===rm._gfxAO)return;const m=o.material;if(!m||Array.isArray(m))return;if((m.isMeshLambertMaterial||m.isMeshStandardMaterial)&&!m.transparent)o.receiveShadow=true;
    const flat=o.geometry&&o.geometry.type==='PlaneGeometry';if(!flat&&!m.transparent&&m.depthWrite!==false&&!m.isMeshBasicMaterial)o.castShadow=true;};rm.group.traverse(mark);hero.traverse(mark);}
/* ---------- 교실 창밖: 그 교실 자리에서 실제로 보이는 학교 모습을 한 번만 그려 창에 붙인다 ---------- */
const VIEW={c:new Map(),max:3,rt:null};
function winPlanes(rm){if(rm._gfxWin)return rm._gfxWin;const D=rm.size.d,a=[];rm.group.traverse(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&Math.abs(o.position.z-(D-0.03))<0.02&&Math.abs(o.position.y-1.65)<0.05&&o.material.map)a.push({m:o,map0:o.material.map,w:o.geometry.parameters.width,h:o.geometry.parameters.height,lx:o.position.x});});return rm._gfxWin=a;}
function viewShot(o,rm,wp){const r=o.r,d=o.door,wx=-d.nx,wz=-d.nz,ax=wz,az=-wx,W=rm.size.w,Dp=rm.size.d,alongX=Math.abs(ax)>0.5,sx=(alongX?(r[2]-r[0]):(r[3]-r[1]))/W,sz=(alongX?(r[3]-r[1]):(r[2]-r[0]))/Dp,cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2;
  const lz=Dp,back=2.5,px=cx+ax*(wp.lx-W/2)*sx+wx*(lz-Dp/2)*sz,pz=cz+az*(wp.lx-W/2)*sx+wz*(lz-Dp/2)*sz,ex=px-wx*back,ez=pz-wz*back,y=o.f*FH+1.65;
  const dd=Math.hypot(px-ex,WZ(pz)-WZ(ez)),cols=Math.round(wp.w/0.8)>=4?4:3,cw=cols*192,ch=384,cam=new T.PerspectiveCamera(2*Math.atan((wp.h/2)/dd)*180/Math.PI,wp.w*sx/wp.h,dd+0.55,700);
  cam.position.set(ex,y,WZ(ez));cam.lookAt(ex+wx*10,y-0.25,WZ(ez)+wz*10);cam.updateMatrixWorld(true);
  if(!VIEW.rt||VIEW.rt.width!==cw){if(VIEW.rt)VIEW.rt.dispose();VIEW.rt=new T.WebGLRenderTarget(cw,ch,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat});}
  const rt=VIEW.rt,buf=new Uint8Array(cw*ch*4),old=renderer.getRenderTarget(),hv=(typeof npcG!=='undefined'&&npcG)?npcG.visible:null;if(hv!==null)npcG.visible=false;
  renderer.setRenderTarget(rt);renderer.clear();if(skyM){skyM.position.copy(cam.position);skyM.updateMatrixWorld();}renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,cw,ch,buf);renderer.setRenderTarget(old);if(hv!==null)npcG.visible=hv;
  const c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d'),im=g.createImageData(cw,ch);for(let yy=0;yy<ch;yy++){const src=(ch-1-yy)*cw*4;im.data.set(buf.subarray(src,src+cw*4),yy*cw*4);}for(let q=3;q<im.data.length;q+=4)im.data[q]=255;g.putImageData(im,0,0);
  g.fillStyle='rgba(255,255,255,0.10)';g.fillRect(0,0,cw,ch);const k=1.5;g.fillStyle='#a7adb1';g.fillRect(0,0,cw,8*k);g.fillRect(0,ch-8*k,cw,8*k);g.fillRect(0,96*k,cw,10*k);for(let i=0;i<=cols;i++)g.fillRect(Math.min(cw-8*k,i*128*k-(i?4*k:0)),0,8*k,ch);
  const t=new T.CanvasTexture(c);t.anisotropy=4;return t;}
function roomView(rm,id,o){if(id!=='classroom'||!o||!o.r||!o.door)return;const wps=winPlanes(rm);if(!wps.length)return;
  if(S.lvl<1){wps.forEach(w=>{w.m.material.map=w.map0;});return;}
  const key=o.f+'|'+o.r.join(',')+'|'+S.time;let e=VIEW.c.get(key);
  if(!e){e={tex:wps.map(w=>viewShot(o,rm,w))};VIEW.c.set(key,e);while(VIEW.c.size>VIEW.max){const k0=VIEW.c.keys().next().value;VIEW.c.get(k0).tex.forEach(t=>t.dispose());VIEW.c.delete(k0);}}
  else{VIEW.c.delete(key);VIEW.c.set(key,e);}
  wps.forEach((w,i)=>{w.m.material.map=e.tex[i];});}

/* 천장에서 곧게 내려오는 빛: 책상, 식탁, 책장 아래에 실제 모양대로 그림자가 생겨 가구가 바닥에 붙어 보인다 */
const TOPK=0.24;
function roomTop(rm){if(rm._gfxTop||rm._gfxSun||!rm.size||!rm._amb||!rm._dl)return;const W=rm.size.w,D=rm.size.d,H=rm.size.h||3,y=H>5?H*0.72:H-0.35;/* 높은 방은 지붕 뼈대가 바닥에 줄무늬를 만들지 않게 빛을 그 아래에 둔다 */
  const L=new T.DirectionalLight(0xffffff,TOPK);L.position.set(W/2,y,D/2);L.target.position.set(W/2,0,D/2);L.castShadow=true;const sz=S.lvl>=2?2048:1024;L.shadow.mapSize.set(sz,sz);
  const c=L.shadow.camera;c.left=-W/2-0.3;c.right=W/2+0.3;c.top=D/2+0.3;c.bottom=-D/2-0.3;c.near=0.02;c.far=y+0.6;c.updateProjectionMatrix();L.shadow.bias=-0.0006;L.shadow.normalBias=0.012;L.shadow.radius=2.5;
  const h=new T.HemisphereLight(0x000000,0xffffff,TOPK*1.5);h.position.set(0,1,0);rm.group.add(L);rm.group.add(L.target);rm.group.add(h);rm._gfxTop=L;rm._gfxTopH=h;}
function room(rm,id,o){if(!S.ready||!rm||!rm.group)return;
  try{roomView(rm,id,o);}catch(e){console.error('gfx view',e);}
  if(id==='gym')try{gymFloor(rm);}catch(e){console.error('gfx gym',e);}
  if(!rm._gfx){rm._gfx=true;let amb=null,dl=null;rm.group.traverse(o=>{if(o.isAmbientLight&&!amb)amb=o;else if(o.isDirectionalLight&&!dl)dl=o;});
    rm._amb=amb;rm._dl=dl;if(amb){rm._amb0=amb.intensity;amb.intensity=rm._amb0*0.89;const h=new T.HemisphereLight(0xffffff,0xd8c8ae,rm._amb0*0.11);rm.group.add(h);}
    if(dl){rm._dl0=dl.intensity;rm._dlUp=Math.max(0,dl.position.clone().normalize().y);}
    try{roomAO(rm);}catch(e){console.error('gfx roomAO',e);}}
  if(S.lvl>=1){try{roomSun(rm,id);}catch(e){console.error('gfx roomSun',e);}try{roomTop(rm);}catch(e){console.error('gfx roomTop',e);}}
  const on=S.lvl>=1&&renderer.shadowMap.enabled,sunOn=on&&!!rm._gfxSun,topOn=on&&!rm._gfxSun&&!!rm._gfxTop;
  if(rm._gfxSun){rm._gfxSun.visible=sunOn;rm._gfxSun.color.set(S.time==='sunset'?0xffc08a:0xffe6bf);}
  if(rm._gfxTop){rm._gfxTop.visible=topOn;rm._gfxTopH.visible=topOn;}
  if(sunOn||topOn)roomFlags(rm);
  /* 이 엔진의 재질은 그림자가 지면 방 안의 모든 직사광이 함께 어두워진다. 그래서 그림자를 쓰는 방에서는 원래 있던 약한 조명을 그림자에 영향받지 않는 은은한 빛으로 바꿔 준다(밝기는 같게) */
  {const dl=rm._dl,amb=rm._amb,sh=sunOn||topOn;if(dl&&amb){if(sh&&!rm._dlH){const h=new T.HemisphereLight(dl.color.getHex(),0x000000,rm._dl0*1.25);h.position.copy(dl.position);rm.group.add(h);rm._dlH=h;}
      dl.visible=!sh;if(rm._dlH)rm._dlH.visible=sh;/* 위를 보는 면(바닥, 책상 위)의 밝기는 원래와 똑같이 맞춘다: 밝은 바닥이 하얗게 날아가지 않게 */
      amb.intensity=sh?Math.max(0.25,rm._amb0*0.89+rm._dl0*rm._dlUp-rm._dl0*1.25*(0.5*rm._dlUp+0.5)-(topOn?TOPK:0)):rm._amb0*0.89;}}
  /* 진짜 그림자가 생기는 방에서는 가구 아래 둥근 그림자와 발밑 둥근 그림자를 겹쳐 그리지 않는다 */
  if(rm._softM===undefined){rm._softM=null;if(typeof softTex!=='undefined'&&softTex)rm.group.children.forEach(o=>{if(o.isMesh&&o.material&&o.material.map===softTex)rm._softM=o;});}
  if(rm._softM)rm._softM.visible=!topOn;
  renderer.shadowMap.needsUpdate=true;}

/* ---------- 운동장 너머 언덕: 각진 어두운 덩어리 대신 둥근 나무 숲 ---------- */
let forestOld=null,forestNew=null,forestCone=null;
const hillN=(x,z)=>Math.sin(3.1*x+1.3)*Math.cos(2.7*z+0.6)*0.6+Math.sin(6.3*x+2.1*z)*0.4;
function hillTex(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');let sd=91;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};g.fillStyle='#55703d';g.fillRect(0,0,64,64);
  const pal=['#435a32','#566f3c','#3c5230','#5f7742','#4a5f36','#6b6a45'];for(let i=0;i<420;i++){g.fillStyle=pal[Math.floor(R()*pal.length)];const r=1+R()*3;g.fillRect(R()*64,R()*64,r,r);}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(16,7);return t;}
function farForest(){if(forestNew||typeof farApts==='undefined'||!farApts)return;let old=null;farApts.traverse(o=>{if(o.isInstancedMesh&&o.count===60&&o.geometry.type==='IcosahedronGeometry')old=o;});if(!old)return;const SB=old.parent;forestOld=old;old.visible=false;
  const hills=[];SB.children.forEach(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry.type==='SphereGeometry'&&o.scale.x>30)hills.push(o);});const ht=hillTex();
  /* 언덕: 매끈한 반구를 울퉁불퉁하게, 숲 바닥 색으로 */
  hills.forEach(h=>{const g=h.geometry.clone(),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=hillN(x,z);p.setXYZ(i,x*(1+0.05*hillN(z*1.7,x)),y*(1+0.20*n),z*(1+0.05*hillN(x*1.3+2,z)));}g.computeVertexNormals();h.geometry=g;h.material=new T.MeshLambertMaterial({color:0xffffff,map:ht});});
  let seed=4711;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const N=[250,105,95],NF=[190,70,60];let cone=null;SB.children.forEach(o=>{if(o.isInstancedMesh&&o.geometry.type==='ConeGeometry')cone=o;});const tot=N.reduce((a,b)=>a+b,0)+NF.reduce((a,b)=>a+b,0)+(cone?cone.count:0);
  /* 나무 한 그루 = 서로 엇갈린 판 두 장 */
  const g=new T.BufferGeometry(),P=[],U=[];[[1,0],[0,1]].forEach(d=>{const ax=d[0]*0.5,az=d[1]*0.5;[[-1,0,0,0],[1,0,1,0],[1,1,1,1],[-1,0,0,0],[1,1,1,1],[-1,1,0,1]].forEach(v=>{P.push(v[0]*ax,v[1],v[0]*az);U.push(v[2],v[3]);});});
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));const cells=new Float32Array(tot);
  const tex=new T.TextureLoader().load('gfx-forest.webp?v=1');tex.anisotropy=4;
  const mat=new T.MeshBasicMaterial({map:tex,alphaTest:0.5,side:T.DoubleSide});
  mat.onBeforeCompile=sh=>{sh.uniforms.uLeafTint=uLeafTint;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aCell;').replace('#include <uv_vertex>','#include <uv_vertex>\nvUv=(uv+vec2(mod(aCell,4.0),1.0-floor(aCell/4.0)))*vec2(0.25,0.5);');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uLeafTint;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=uLeafTint;');};mat.customProgramCacheKey=()=>'forest';
  const im=new T.InstancedMesh(g,mat,tot),M=new T.Matrix4(),V=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(),SC=new T.Vector3(),C=new T.Color();let k=0;
  hills.slice(0,3).forEach((h,hi)=>{for(let i=0;i<N[hi]+NF[hi];i++){/* 뒤쪽 것은 고루, 추가분은 학교에서 보이는 앞 비탈에 더 빽빽이 */const fr=i>=N[hi],a=fr?Math.PI+R()*Math.PI:R()*Math.PI*2,r=fr?0.55+R()*0.44:Math.sqrt(R())*0.98,ux=Math.cos(a)*r,uz=Math.sin(a)*r,uy=Math.sqrt(Math.max(0,1-r*r))*(1+0.20*hillN(ux,uz));
      /* 침엽수는 군데군데 모여 있게 */
      const pc=0.16+0.5*Math.max(0,hillN(ux*1.7+3.1,uz*1.9+0.7)),con=R()<pc,hgt=con?9+R()*7:7+R()*7.5,wd=hgt*(con?0.62+R()*0.2:0.92+R()*0.28);
      V.set(h.position.x+ux*h.scale.x,h.position.y+uy*h.scale.y-1.8,h.position.z+uz*h.scale.z);E.set(0,R()*6.283,0);Q.setFromEuler(E);SC.set(wd,hgt,wd);M.compose(V,Q,SC);im.setMatrixAt(k,M);cells[k]=con?5+Math.floor(R()*3):Math.floor(R()*5);
      const b=0.78+R()*0.30,w=R();C.setRGB(b*(0.94+w*0.14),b*(0.98+R()*0.06),b*(0.86+R()*0.12));im.setColorAt(k,C);k++;}});
  /* 운동장 울타리 너머의 원뿔 나무 9그루도 같은 자리에 나무 그림판으로 */
  if(cone){const m4=new T.Matrix4();for(let i=0;i<cone.count;i++){cone.getMatrixAt(i,m4);V.setFromMatrixPosition(m4);const con=i%3!==1,hgt=con?5.6+R()*1.6:5.0+R()*1.4,wd=hgt*(con?0.66:1.0);V.y=-0.15;E.set(0,R()*6.283,0);Q.setFromEuler(E);SC.set(wd,hgt,wd);M.compose(V,Q,SC);im.setMatrixAt(k,M);cells[k]=con?5+(i%3):(i%5);const b=0.86+R()*0.2;C.setRGB(b,b,b*0.94);im.setColorAt(k,C);k++;}cone.visible=false;forestCone=cone;}
  g.setAttribute('aCell',new T.InstancedBufferAttribute(cells,1));im.count=k;im.frustumCulled=false;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;SB.add(im);forestNew=im;}
function forestQ(){if(forestOld)forestOld.visible=false;if(forestCone)forestCone.visible=false;}

/* ---------- 운동장 쪽 정면 창의 입체감: 창 위 덧대(그늘을 만든다), 창 아래 돌출 마감, 둥근 환기구 ----------
   창 자리는 index.html 의 front() 가 그리는 창과 같은 수치다(그쪽을 바꾸면 여기도 같이 바꾼다). 낱개 물체가 아니라 묶음 두 개로 그린다 */
function frontDetail(){if(typeof always==='undefined'||!always||frontDetail.done)return;frontDetail.done=true;const W=[],add=(x,f,ww)=>W.push([x,f,ww||2.6]);
  for(let x=2.0;x<=34;x+=4){add(x,0,2.4);add(x,1,2.4);}[2,3,4].forEach(f=>add(2.3,f,2.4));for(let i=0;i<7;i++){add(8+i*4,4);add(8+i*4,3);}add(8.0,2);for(let x=12.4;x<=33;x+=4)add(x,2,2.5);
  for(let x=44.0;x<=82;x+=4){add(x,0,2.4);add(x,1,2.4);}[2,3,4].forEach(f=>{[43.6,47.4].forEach(x=>add(x,f,2.4));for(let i=0;i<5;i++)add(52.0+i*3.6,f,2.4);[71.0,75.0,79.0].forEach(x=>add(x,f,2.5));});
  const Z=WZ(78.2),bx=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0xffffff}),W.length*2),M=new T.Matrix4(),P=new T.Vector3(),Q=new T.Quaternion(),SC=new T.Vector3(),C=new T.Color();let k=0;
  const put=(x0,x1,y0,y1,d,col)=>{P.set((x0+x1)/2,(y0+y1)/2,Z+d/2);SC.set(x1-x0,y1-y0,d);M.compose(P,Q,SC);bx.setMatrixAt(k,M);bx.setColorAt(k,C.set(col));k++;};
  const nv=W.filter(w=>w[1]>0).length,vt=new T.InstancedMesh(new T.SphereGeometry(0.115,10,6),new T.MeshLambertMaterial({color:0xd9dcde}),nv);let j=0;
  W.forEach(w=>{const x0=w[0],x1=x0+w[2],y0=w[1]*FH+1.05,y1=y0+1.45;put(x0-0.10,x1+0.10,y1+0.05,y1+0.12,0.11,0xf1f2f0);put(x0-0.13,x1+0.13,y0-0.14,y0-0.06,0.15,0xd4d4cf);
    if(w[1]>0){P.set(x0+w[2]/2,y1+0.3,Z+0.01);SC.set(1,1,0.55);M.compose(P,Q,SC);vt.setMatrixAt(j++,M);}});
  [bx,vt].forEach(o=>{o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;always.add(o);});}

/* ---------- 벽면 세로 배수관(은색): 실제 사진에서 자리를 확인한 것만 단다 ----------
   [x, z(도면 좌표), 아래 높이, 위 높이, 벽 바깥 방향 dz] : 체육관 동쪽 옆 낮은 회색 벽돌 벽(주차장에서 본 사진 기준) */
const PIPES=[[38.7,2,0.25,7.0,-1]];
function drainPipes(){if(typeof always==='undefined'||!always||drainPipes.done)return;drainPipes.done=true;const mat=new T.MeshLambertMaterial({color:0xc9cdd1}),g=new T.Group();
  PIPES.forEach(q=>{const x=q[0],z=WZ(q[1])+q[4]*0.10,h=q[3]-q[2],c=new T.Mesh(new T.CylinderGeometry(0.055,0.055,h,10),mat);c.position.set(x,q[2]+h/2,z);g.add(c);
    const f=new T.Mesh(new T.BoxGeometry(0.24,0.30,0.18),mat);f.position.set(x,q[3]+0.12,z);g.add(f);
    for(let y=q[2]+1.2;y<q[3]-0.4;y+=2.4){const b=new T.Mesh(new T.BoxGeometry(0.16,0.05,0.14),mat);b.position.set(x,y,z-q[4]*0.03);g.add(b);}});
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});always.add(g);}

/* ---------- 시간대와 화질 ---------- */
function applyTime(){const t=TIMES[S.time];sunV.set(t.sun[0],t.sun[1],t.sun[2]).normalize();SHD.dir.copy(sunV);SHD.r=null;SHD.half=0;uSunDir.value.copy(sunV);{const lt={am:[1,1,1],pm:[1,0.985,0.95],sunset:[1,0.85,0.72]}[S.time]||[1,1,1];uLeafTint.value.setRGB(lt[0],lt[1],lt[2]);}
  sun.color.set(t.sunCol);hemi.color.set(t.skyCol);hemi.groundColor.set(t.gndCol);scene.fog.color.set(t.fog);scene.background.set(t.fog);
  drawSky(t);light();try{sunPatches();}catch(e){console.error('gfx patches',e);}renderer.shadowMap.needsUpdate=true;const b=$('btnTime');if(b)b.textContent='시간: '+t.name;}
function light(){const t=TIMES[S.time],on=SHD.on&&SHD.ready;hemi.intensity=on?t.hemiI:t.hemiI+0.11;sun.intensity=on?t.sunI:t.sunI*0.62;}
const autoLvl=()=>((navigator.hardwareConcurrency||4)>=6?2:1);
const QN={auto:'자동',high:'높음',mid:'보통',low:'낮음'},LV={high:2,mid:1,low:0};
function applyQ(){const lv=S.lvl,dpr=window.devicePixelRatio||1,pr=lv>=2?Math.min(dpr,2):lv===1?Math.min(dpr,1.5):Math.min(dpr,1);if(Math.abs(renderer.getPixelRatio()-pr)>0.01)renderer.setPixelRatio(pr);
  const want=lv>=1;if(SHD.on!==want){SHD.on=want;shadowApply();}const ms=lv>=2?2048:1024;if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  light();uSway.value=lv>=1?1:0;if(lv<2)postOff();uDet.value=lv>=1?1:0;uGloss.value=lv>=1?1:0.5;uGlass.value=lv>=1?1:0.7;const an=Math.min(renderer.capabilities.getMaxAnisotropy(),lv>=2?8:lv===1?4:2);
  scene.traverse(o=>{const m=o.material;if(m&&m.map&&m.map.anisotropy!==an&&!o.isSprite&&!m.map._rt/* 미리 찍어 둔 그림은 다시 올리지 않는다 */){m.map.anisotropy=an;m.map.needsUpdate=true;}});
  if(typeof inRoom!=='undefined'&&inRoom)try{room(inRoom.rm,roomIdOf(inRoom.o),inRoom.o);}catch(e){}
  forestQ();if(skyM)skyM.visible=true;patchMeshes.forEach(m=>{m.visible=lv>=1;});const b=$('btnGfx');if(b)b.textContent='화질: '+QN[S.q]+(S.q==='auto'?' ('+QN[lv===2?'high':lv===1?'mid':'low']+')':'');renderer.shadowMap.needsUpdate=true;}
function setQ(q){S.q=q;try{localStorage.setItem('hsbr_gfxq',q);}catch(e){}S.lvl=q==='auto'?autoLvl():LV[q];W.t=0;W.n=0;W.good=0;W.bad=0;applyQ();if(S.lvl<2&&skyCv&&skyCv.width>1024)drawSky(TIMES[S.time]);}
function setTime(n){if(!TIMES[n])return;S.time=n;try{localStorage.setItem('hsbr_gfxt',n);}catch(e){}applyTime();}
/* 자동 화질: 실제 걸린 시간(rawDt)으로 1초에 몇 장 그리는지 재서, 느리면 한 단계 내리고 넉넉하면 천천히 다시 올린다 */
const W={t:0,n:0,good:0,bad:0,cap:2};
function watch(raw){if(!S.ready||S.q!=='auto'||!started||navigator.webdriver||document.hidden||raw>1)return;W.t+=raw;W.n++;W.clk=(W.clk||0)+raw;if(W.t<2)return;const fps=W.n/W.t;W.t=0;W.n=0;
  if(fps<24){W.good=0;if(++W.bad>=2&&S.lvl>0){W.bad=0;S.lvl--;if(W.up)W.hold=Math.min(600,(W.hold||60)*2);W.up=false;W.capT=W.clk;applyQ();if(typeof toast==='function')toast('화면이 느려서 화질을 한 단계 낮췄어요');}}
  else if(fps>50){W.bad=0;if(++W.good>=5&&S.lvl<autoLvl()&&(W.capT==null||W.clk-W.capT>(W.hold||60))){W.good=0;S.lvl++;W.up=true;W.capT=W.clk;applyQ();}}
  else{W.bad=0;W.good=0;}}

/* ---------- 시작 ---------- */
function init(){if(S.ready)return;try{const q=localStorage.getItem('hsbr_gfxq');if(q&&QN[q])S.q=q;const tm=localStorage.getItem('hsbr_gfxt');if(TIMES[tm])S.time=tm;if(!q&&localStorage.getItem('hsbr_shadow')==='off')S.q='low';}catch(e){}
  S.lvl=S.q==='auto'?autoLvl():LV[S.q];
  detT=new T.TextureLoader().load((window.GFX_ASSETS||{}).detail||'');detT.wrapS=detT.wrapT=T.RepeatWrapping;detT.anisotropy=4;
  det2T=new T.TextureLoader().load((window.GFX_ASSETS||{}).detail2||'');det2T.wrapS=det2T.wrapT=T.RepeatWrapping;det2T.anisotropy=4;
  const t=TIMES[S.time];sunV.set(t.sun[0],t.sun[1],t.sun[2]).normalize();drawSky(t);
  skyM=new T.Mesh(new T.SphereGeometry(560,32,16),new T.MeshBasicMaterial({map:skyT,side:T.BackSide,fog:false,depthWrite:false,depthTest:false}));skyM.renderOrder=-100;skyM.frustumCulled=false;skyM.userData.gfxSky=true;scene.add(skyM);
  /* 유리와 잔무늬: 본문이 만든 재질에 덧입힌다 */
  markGlass(TEX.glass);const seen=new Set();
  scene.traverse(o=>{if(!o.isMesh||o===skyM)return;const m=o.material;if(!m||Array.isArray(m)||seen.has(m))return;seen.add(m);
    if(m.isMeshLambertMaterial&&m.map&&(m.map===TEX.glass||m.map._facade)){if(m.map._guv)m.userData.gUv=m.map._guv;glassy(m,m.map===TEX.glass);}
    else if(m===MAT.flat)grainy(m);else if(m===MAT.pave)grainy(m,'pave');});
  /* 보도블록: 실제 사진처럼 길쭉한 벽돌을 엇갈려 깐 모양(붉은 갈색이 대부분, 밝은 회색이 드문드문) */
  try{const cv=TEX.pave.image,R=rnd(9);cv.width=cv.height=512;const g=cv.getContext('2d'),BW=32,BH=16,red=['#b8735e','#c2806a','#aa6652','#c98b75','#b47562','#bd7c68'],gry=['#bcb8b0','#aba79f','#c7c3ba'];g.fillStyle='#8b7468';g.fillRect(0,0,512,512);
    for(let r=0;r<32;r++)for(let c=-1;c<16;c++){const x=c*BW+(r%2)*BW/2,q=R();g.fillStyle=q<0.14?gry[Math.floor(R()*3)]:red[Math.floor(R()*red.length)];g.fillRect(x+1,r*BH+1,BW-1.6,BH-1.6);if(x+BW>512)g.fillRect(x-512+1,r*BH+1,BW-1.6,BH-1.6);
      g.fillStyle='rgba(255,240,225,0.10)';g.fillRect(x+1,r*BH+1,BW-1.6,1.5);}TEX.pave.needsUpdate=true;}catch(e){}
  try{bakeWallAO();buildAO();floorFx(MAT.floor,false);floorFx(MAT.ceil,true);}catch(e){console.error('gfx corridor',e);}
  try{farForest();}catch(e){console.error('gfx forest',e);}
  try{frontDetail();}catch(e){console.error('gfx front',e);}
  try{drainPipes();}catch(e){console.error('gfx pipes',e);}
  try{scene.traverse(o=>{const m=o.material;if(o.isMesh&&m&&!Array.isArray(m)&&m.isMeshBasicMaterial&&m.alphaTest>0.3&&m.vertexColors&&m.map)leafy(m);else if(o.isInstancedMesh&&m&&!Array.isArray(m)&&m.isMeshLambertMaterial&&m.vertexColors&&!m.map&&m!==MAT.flat)barky(m);});}catch(e){console.error('gfx leaf',e);}
  try{postInit();}catch(e){console.error('gfx post',e);}
  try{sun.shadow.normalBias=0.035;sun.shadow.bias=-0.0004;}catch(e){}/* 그림자가 발에서 떨어져 보이지 않게 여유를 줄인다 */
  try{uiInit();}catch(e){console.error('gfx ui',e);}
  S.ready=true;applyQ();applyTime();
  const bq=$('btnGfx'),bt=$('btnTime');if(bq)bq.onclick=()=>{const o=['auto','high','mid','low'];setQ(o[(o.indexOf(S.q)+1)%4]);if(typeof toast==='function')toast('화질: '+QN[S.q]);};
  if(bt)bt.onclick=()=>{const o=['am','pm','sunset'];setTime(o[(o.indexOf(S.time)+1)%3]);};}
/* ---------- 나뭇잎: 바람에 살짝 흔들리고, 해 쪽을 볼 때 빛이 비치며, 시간대 색을 따른다 ---------- */
const uTime={value:0},uSway={value:1},uLeafTint={value:new T.Color(1,1,1)},uSunDir={value:new T.Vector3(0.5,0.6,0.6)};
function leafy(m){if(m.userData.leafy)return;m.userData.leafy=true;
  m.onBeforeCompile=sh=>{sh.uniforms.uTime=uTime;sh.uniforms.uSway=uSway;sh.uniforms.uLeafTint=uLeafTint;sh.uniforms.uSunDir=uSunDir;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;uniform float uSway;uniform vec3 uSunDir;varying vec3 vLw;varying float vLs;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 ip=vec3(0.0);\n#ifdef USE_INSTANCING\n ip=instanceMatrix[3].xyz;\n#endif\n float hh=smoothstep(0.8,5.0,position.y);float ph=ip.x*0.37+ip.z*0.29;\n transformed.x+=uSway*(sin(uTime*1.25+ph)*0.045*hh+sin(uTime*3.3+position.x*3.1+position.z*2.3+ph)*0.012*smoothstep(0.3,2.0,position.y));\n transformed.z+=uSway*(cos(uTime*1.05+ph*1.3)*0.035*hh+cos(uTime*2.9+position.x*2.7+position.y*1.9)*0.010*smoothstep(0.3,2.0,position.y));\n vec4 lw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\n lw=instanceMatrix*lw;\n#endif\n vLw=(modelMatrix*lw).xyz;\n vec3 cn=normalize(vec3(position.x,(position.y-2.6)*0.8+0.35,position.z));\n#ifdef USE_INSTANCING\n cn=normalize(mat3(instanceMatrix)*cn);\n#endif\n vLs=mix(1.0,mix(0.84,1.12,smoothstep(-0.5,0.8,dot(cn,uSunDir))),smoothstep(1.0,3.0,position.y)*uSway);}');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uLeafTint;uniform vec3 uSunDir;uniform float uSway;varying vec3 vLw;varying float vLs;')
      .replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n{float bl=pow(max(dot(normalize(vLw-cameraPosition),uSunDir),0.0),3.0);float lm=dot(diffuseColor.rgb,vec3(0.3,0.6,0.1));diffuseColor.rgb*=vLs;diffuseColor.rgb+=vec3(0.16,0.17,0.03)*bl*lm*uSway;diffuseColor.rgb*=uLeafTint;}');};
  m.customProgramCacheKey=()=>'leafy';m.needsUpdate=true;}

/* 나무 줄기와 가지: 느티나무 껍질 사진의 결을 색 위에 덧입힌다(모양과 색은 그대로) */
function barky(m){if(m.userData.barky)return;m.userData.barky=true;
  m.onBeforeCompile=sh=>{sh.uniforms.uDet=uDet;sh.uniforms.tDet2={value:det2T};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBp=position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBp;uniform float uDet;uniform sampler2D tDet2;')
      .replace('#include <color_fragment>','#include <color_fragment>\n{vec2 bu=vec2((vBp.x+vBp.z)*1.35,vBp.y*0.85);float d=mix(texture2D(tDet2,bu).r,texture2D(tDet2,bu*0.31+0.4).r,0.35);diffuseColor.rgb*=mix(1.0,0.68+0.64*d,uDet);}');};
  m.customProgramCacheKey=()=>'barky';m.needsUpdate=true;}
/* 체육관 마루: 벽의 창이 바닥에 은은하게 비친다(창 자리는 체육관 모형과 같은 수치) */
function gymFloor(rm){if(rm._gfxGym)return;rm._gfxGym=true;const W=rm.size.w,D=rm.size.d;let fl=null;rm.group.traverse(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.material.map&&Math.abs(o.geometry.parameters.width-W)<0.1&&Math.abs(o.geometry.parameters.height-D)<0.1&&o.position.y<0.05)fl=o;});if(!fl)return;const m=fl.material;
  m.onBeforeCompile=sh=>{sh.uniforms.uGloss=uGloss;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFw=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFw;uniform float uGloss;')
      .replace('#include <map_fragment>','#include <map_fragment>\n{vec3 V=normalize(vFw-cameraPosition);vec3 R=vec3(V.x,-V.y,V.z);float F=0.05+0.75*pow(1.0-max(-V.y,0.0),3.0);float mk=0.0;\n if(R.z<-0.001){float t=-vFw.z/R.z;float y=t*R.y,x=vFw.x+t*R.x;float bx=smoothstep(0.4,1.6,x)*smoothstep(20.7,19.5,x);mk+=bx*(smoothstep(1.5,2.0,y)*smoothstep(3.0,2.5,y)*0.8+smoothstep(6.8,7.6,y)*smoothstep(9.4,8.7,y));}\n if(R.z>0.001){float t=('+D.toFixed(2)+'-vFw.z)/R.z;float y=t*R.y,x=vFw.x+t*R.x;mk+=smoothstep(5.3,5.8,y)*smoothstep(6.75,6.25,y)*(smoothstep(0.5,1.3,x)*smoothstep(6.8,6.0,x)+smoothstep(7.1,7.9,x)*smoothstep(13.9,13.1,x));}\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.93,0.96,1.0),clamp(mk*F*uGloss*0.6,0.0,0.5));diffuseColor.rgb+=F*0.03*uGloss;}');};
  m.customProgramCacheKey=()=>'gymfloor';m.needsUpdate=true;}

/* ---------- 마무리 손질(높음 단계만): 밝은 곳의 은은한 번짐과 약한 색 대비 ---------- */
const POST={ok:false,w:0,h:0};
function postInit(){const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',o={depthTest:false,depthWrite:false};
  POST.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);POST.sc=new T.Scene();POST.quad=new T.Mesh(new T.PlaneGeometry(2,2),null);POST.quad.frustumCulled=false;POST.sc.add(POST.quad);
  POST.mB=new T.ShaderMaterial(Object.assign({uniforms:{t:{value:null},th:{value:0.90}},vertexShader:vs,fragmentShader:'varying vec2 vUv;uniform sampler2D t;uniform float th;void main(){vec3 c=texture2D(t,vUv).rgb;float l=max(c.r,max(c.g,c.b));float w=smoothstep(th,1.0,l);gl_FragColor=vec4(c*w*w,1.0);}'},o));
  POST.mG=new T.ShaderMaterial(Object.assign({uniforms:{t:{value:null},d:{value:new T.Vector2()}},vertexShader:vs,fragmentShader:'varying vec2 vUv;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,vUv).rgb*0.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*0.316;c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*0.0703;gl_FragColor=vec4(c,1.0);}'},o));
  POST.mF=new T.ShaderMaterial(Object.assign({uniforms:{t:{value:null},b:{value:null},k:{value:0.3},cv:{value:0.14}},vertexShader:vs,fragmentShader:'varying vec2 vUv;uniform sampler2D t;uniform sampler2D b;uniform float k;uniform float cv;void main(){vec3 c=texture2D(t,vUv).rgb;vec3 g=clamp(texture2D(b,vUv).rgb*k,0.0,1.0);c=1.0-(1.0-c)*(1.0-g);/* 더하지 않고 겹쳐 밝히므로 흰 곳의 무늬가 남는다 */c=mix(c,c*c*(3.0-2.0*c),cv);gl_FragColor=vec4(c,1.0);}'},o));POST.ok=true;}
function postSize(){const v=renderer.getDrawingBufferSize(new T.Vector2());if(v.x===POST.w&&v.y===POST.h)return;POST.w=v.x;POST.h=v.y;['rt','a','b'].forEach(k=>{if(POST[k])POST[k].dispose();});
  const op={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,stencilBuffer:true/* 교실 문 유리 너머를 그릴 때 쓴다 */},MS=renderer.capabilities.isWebGL2&&T.WebGLMultisampleRenderTarget;
  POST.rt=MS?new T.WebGLMultisampleRenderTarget(v.x,v.y,op):new T.WebGLRenderTarget(v.x,v.y,op);const w4=Math.max(2,v.x>>2),h4=Math.max(2,v.y>>2);POST.a=new T.WebGLRenderTarget(w4,h4,Object.assign({depthBuffer:false},op));POST.b=new T.WebGLRenderTarget(w4,h4,Object.assign({depthBuffer:false},op));}
function postOff(){['rt','a','b'].forEach(k=>{if(POST[k]){POST[k].dispose();POST[k]=null;}});POST.w=POST.h=0;}
function contact(room){if(typeof heroSh==='undefined'||!heroSh||!heroSh.userData.on)return;let real=false;
  if(room){const r=inRoom&&inRoom.rm;real=!!(r&&((r._gfxSun&&r._gfxSun.visible)||(r._gfxTop&&r._gfxTop.visible)));}else real=!!(SHD.on&&SHD.ready&&heroSh.userData.real);
  const jh=Math.max(0,(typeof ACT!=='undefined'&&ACT.y)||0),k=Math.max(0.35,1-jh*0.9);heroSh.visible=true;heroSh.scale.set((real?0.52:0.8)*k,(real?0.44:0.68)*k,1);heroSh.material.opacity=(real?0.6:1)*Math.max(0.25,1-jh*1.2);}
/* 번짐 세기: 바깥(오전, 오후, 노을), 복도와 계단, 방 */
const BLOOM={out:{am:0.13,pm:0.13,sunset:0.18},hall:0.05,room:0.045},CURVE={out:0.12,hall:0.04,room:0.05};
function zone(){try{if(typeof inRoom!=='undefined'&&inRoom)return'room';if(typeof skyMode!=='undefined'&&skyMode)return'out';const c=cell(P.f,P.x,P.z);return(c&&c!==5)?'hall':'out';}catch(e){return'out';}}
function draw(sc,cam,z){if(!(S.lvl>=2&&POST.ok&&S.bloom!==false)){renderer.render(sc,cam);return;}
  const kT=z==='out'?(BLOOM.out[S.time]||0.13):BLOOM[z],cT=CURVE[z];POST.kNow=POST.kNow==null?kT:POST.kNow+(kT-POST.kNow)*0.12;POST.cNow=POST.cNow==null?cT:POST.cNow+(cT-POST.cNow)*0.12;const k=POST.kNow;POST.mF.uniforms.cv.value=POST.cNow;
  postSize();const q=POST.quad,pass=(m,rt)=>{q.material=m;renderer.setRenderTarget(rt);renderer.render(POST.sc,POST.cam);};
  renderer.setRenderTarget(POST.rt);renderer.render(sc,cam);POST.mB.uniforms.t.value=POST.rt.texture;pass(POST.mB,POST.a);
  POST.mG.uniforms.t.value=POST.a.texture;POST.mG.uniforms.d.value.set(1/POST.a.width,0);pass(POST.mG,POST.b);POST.mG.uniforms.t.value=POST.b.texture;POST.mG.uniforms.d.value.set(0,1/POST.a.height);pass(POST.mG,POST.a);
  POST.mF.uniforms.t.value=POST.rt.texture;POST.mF.uniforms.b.value=POST.a.texture;POST.mF.uniforms.k.value=k;pass(POST.mF,null);}
function render(sc,cam){if(skyM)skyM.position.copy(cam.position);uTime.value=performance.now()/1000;contact(false);draw(sc,cam,zone());}
function renderRoom(){const r=inRoom&&inRoom.rm;if(r&&((r._gfxSun&&r._gfxSun.visible)||(r._gfxTop&&r._gfxTop.visible)))renderer.shadowMap.needsUpdate=true;contact(true);draw(roomScene,camera,'room');}
/* 방을 나갈 때 치운 친구들의 도형과 그림을 그래픽 메모리에서도 비운다(같은 방을 여러 번 드나들어도 쌓이지 않게) */
function free(g){if(!g)return;g.traverse(o=>{if(o.geometry&&o.geometry.dispose)o.geometry.dispose();const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>{if(m.map&&m.map.dispose)m.map.dispose();if(m.dispose)m.dispose();});});}
function uiInit(){const b=$('btnHide');if(!b)return;const set=h=>{document.body.classList.toggle('hideui',h);b.setAttribute('aria-pressed',h?'true':'false');b.title=b.ariaLabel=h?'화면 단추 다시 보기':'화면 단추 숨기기';};
  b.onclick=()=>{const h=!document.body.classList.contains('hideui');set(h);if(typeof toast==='function'&&h)toast('단추를 숨겼어요. 눈 모양을 누르면 다시 나와요');};set(false);}
return{init,render,renderRoom,room,watch,setQ,setTime,free,S,TIMES,get sun(){return sunV;},light};
})();
