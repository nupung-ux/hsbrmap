/* 일반 교실 복도 출입문(뒷문 + 창과 신발장 + 앞문)을 실제 사진처럼 입체로 만든다.
   - 본문(index.html)은 교실마다 자리만 알려 준다: CDOORS = [{o, f, fi, st, wf, wm, wb, h, fw, n, y0}]
     st = 틀이 시작하는 자리(벽을 따라가는 좌표), wf/wm/wb = 앞문/가운데/뒷문 너비, fi = 0이면 앞문이 먼저
   - 거리별 정밀도: 9m 안은 정밀한 신발과 우산꽂이까지, 20m 안은 입체 문과 단순한 신발, 그보다 멀면 입체 모형을 미리 찍어 둔 그림 한 장
   - 유리와 열린 문, 신발장 안쪽은 벽에 "구멍"을 내서 그 뒤의 가벼운 교실 모형이 보이게 한다(스텐실)
   - 특별실 문은 건드리지 않는다. 대상은 본문이 CDOORS 에 넣어 준 일반 교실뿐이다 */
(function(){
'use strict';
const T=window.THREE;if(!T)return;
const H=2.7,ZF=0.036;           // 만들 거리, 치울 거리, 정밀한 신발 거리, 틀 높이, 벽에서 틀이 시작하는 깊이
const S={ready:false,only:null,list:[],live:new Map(),t:0,far:null};
let woodT=null,frostT=null,M=null;
const BASE=[191/255,167/255,143/255],PU=[129/256,1-257/512];   // 나무 바탕색과, 그 색만 칠해 둔 작은 칸(무늬 없는 부품이 쓴다)

/* ---------- 재질 ---------- */
function woodTex(){const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');let sd=7;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
  g.fillStyle='#bfa78f';g.fillRect(0,0,256,512);                                                    // 차분한 회갈색 바탕(노란 기를 뺐다)
  for(let i=0;i<7;i++){const x=R()*256,w=18+R()*40;g.fillStyle=R()<0.5?'rgba(120,104,92,0.07)':'rgba(236,222,204,0.07)';g.fillRect(x,0,w,512);}      // 넓은 색 띠
  for(let i=0;i<170;i++){const x=R()*256,w=0.5+R()*2.2,a=0.035+R()*0.075;g.fillStyle=R()<0.55?'rgba(98,76,58,'+a+')':'rgba(234,218,198,'+a+')';g.fillRect(x,0,w,512);}      // 가는 세로결
  for(let i=0;i<22;i++){const x=R()*256,y=R()*512,l=60+R()*220;g.strokeStyle='rgba(92,70,52,'+(0.04+R()*0.06)+')';g.lineWidth=0.7+R();g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+3-R()*6,y+l*0.3,x-3+R()*6,y+l*0.7,x+2-R()*4,y+l);g.stroke();}
  g.fillStyle='#bfa78f';g.fillRect(127,255,4,4);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;}
function frostTex(){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.clearRect(0,0,256,128);
  g.fillStyle='rgba(238,243,244,0.90)';g.fillRect(0,34,256,94);
  /* 물결 띠와 작은 구름, 별 무늬: 무늬 자리는 비쳐 보인다 */
  g.globalCompositeOperation='destination-out';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,0.75)';for(let k=0;k<2;k++){g.beginPath();for(let x=0;x<=256;x+=2){const y=48+k*15-Math.abs(Math.sin((x+k*16)/32*Math.PI))*7;x?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}
  g.fillStyle='rgba(0,0,0,0.6)';[[30,100],[92,106],[150,98],[214,104]].forEach(p=>{g.beginPath();g.arc(p[0],p[1],7,0,7);g.arc(p[0]+9,p[1]+2,6,0,7);g.arc(p[0]-8,p[1]+2,5,0,7);g.fill();});
  [[60,92],[122,94],[184,102],[240,90]].forEach(p=>{g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?2.2:5;g.lineTo(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r);}g.fill();});
  g.globalCompositeOperation='source-over';
  /* 물결 띠에 매달린 작은 색 깃발 */
  ['#6fbf9a','#f2c14e','#7fb6e6','#f08a8a'].forEach((col,i)=>{g.fillStyle=col;for(let x=10+i*16;x<256;x+=64){g.beginPath();g.moveTo(x-4,40);g.lineTo(x+4,40);g.lineTo(x,47);g.fill();}});
  const t=new T.CanvasTexture(c);t.anisotropy=4;return t;}
function mats(){if(M)return M;woodT=woodTex();frostT=frostTex();
  const st=m=>{m.stencilWrite=true;m.stencilFunc=T.EqualStencilFunc;m.stencilRef=1;m.stencilZPass=T.KeepStencilOp;m.stencilFail=T.KeepStencilOp;m.stencilZFail=T.KeepStencilOp;return m;};
  M={wood:new T.MeshBasicMaterial({map:woodT,vertexColors:true}),
     woodIn:st(new T.MeshBasicMaterial({map:woodT,vertexColors:true,side:T.DoubleSide})),        // 벽 안쪽(신발장 속)
     flat:new T.MeshBasicMaterial({vertexColors:true}),
     flatIn:st(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})),                  // 벽 안쪽(교실 모형, 신발)
     glass:new T.MeshBasicMaterial({color:0xdfeaf0,transparent:true,opacity:0.14,depthWrite:false}),
     frost:new T.MeshBasicMaterial({map:frostT,transparent:true,depthWrite:false}),
     /* 벽에 구멍 내기 1: 문과 틀에 가려지지 않은 곳만 표시한다(색과 깊이는 건드리지 않음) */
     mask:new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,stencilWrite:true,stencilFunc:T.AlwaysStencilFunc,stencilRef:1,stencilZPass:T.ReplaceStencilOp,stencilFail:T.KeepStencilOp,stencilZFail:T.KeepStencilOp}),
     /* 벽에 구멍 내기 2: 표시된 곳의 깊이를 가장 먼 값으로 되돌려 벽 뒤 물체가 그려지게 한다 */
     clear:st(new T.ShaderMaterial({vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'void main(){gl_FragColor=vec4(0.0);\n#ifdef GL_EXT_frag_depth\ngl_FragDepthEXT=1.0;\n#else\ngl_FragDepth=1.0;\n#endif\n}',colorWrite:false,depthWrite:true,depthFunc:T.AlwaysDepth,extensions:{fragDepth:true}}))};
  return M;}

const RM={};function rmats(r){if(RM[r])return RM[r];const m=mats(),c=x=>{const y=x.clone();y.stencilRef=r;return y;};return RM[r]={mask:c(m.mask),clear:c(m.clear),woodIn:c(m.woodIn),flatIn:c(m.flatIn)};}
function freeRef(){const u={};S.live.forEach((L,e)=>{u[e._ref]=1;});for(let i=1;i<255;i++)if(!u[i])return i;return 1;}

/* ---------- 도형 모으기: 상자, 판, 둥근 봉을 한 덩어리로(그리기 횟수를 줄인다) ---------- */
function Geo(wood){this.p=[];this.u=[];this.c=[];this.w=wood?1:0;this.o=[0,0,0];}
Geo.prototype.quad=function(a,b,c,d,col,uv){const P=this.p,U=this.u,C=this.c,pl=this.w&&!uv,cs=Array.isArray(col[0])?col:[col,col,col,col],o=this.o;[[a,0],[b,1],[c,2],[a,0],[c,2],[d,3]].forEach(v=>{P.push(v[0][0]+o[0],v[0][1]+o[1],v[0][2]+o[2]);const k=cs[v[1]];if(pl)C.push(k[0]/BASE[0],k[1]/BASE[1],k[2]/BASE[2]);else C.push(k[0],k[1],k[2]);});
  const q=uv||[PU,PU,PU,PU];[q[0],q[1],q[2],q[0],q[2],q[3]].forEach(t=>U.push(t[0],t[1]));};
const WUV=(a0,a1,b0,b1,grain)=>{const s=0.62,v=1.25;/* 무늬 한 장 = 가로 0.62m, 세로 1.25m */return grain==='h'?[[b0/s,a0/v],[b0/s,a1/v],[b1/s,a1/v],[b1/s,a0/v]]:[[a0/s,b0/v],[a1/s,b0/v],[a1/s,b1/v],[a0/s,b1/v]];};
/* 상자: tint = 색(나무는 무늬에 곱해짐), grain 'v' 세로결 / 'h' 가로결 / 0 무늬 없음. 면마다 밝기를 달리해 입체감을 준다 */
Geo.prototype.box=function(x0,y0,z0,x1,y1,z1,tint,grain){const t=tint||[1,1,1],sh=f=>[t[0]*f,t[1]*f,t[2]*f],G=this,uv=(a0,a1,b0,b1)=>grain?WUV(a0,a1,b0,b1,grain):null;
  G.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],sh(1.0),uv(x0,x1,y0,y1));
  G.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],sh(0.78),uv(x0,x1,y0,y1));
  G.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],sh(0.82),uv(z0,z1,y0,y1));
  G.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],sh(0.78),uv(z0,z1,y0,y1));
  G.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],sh(1.07),uv(x0,x1,z0,z1));
  G.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],sh(0.60),uv(x0,x1,z0,z1));};
/* 둥근 봉(양 끝 반지름이 달라도 된다): 위와 앞을 보는 면이 밝다 */
Geo.prototype.cyl=function(a,b,r0,r1,n,col,cap){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(d[0],d[1],d[2])||1;d[0]/=l;d[1]/=l;d[2]/=l;
  let u=Math.abs(d[1])<0.9?[0,1,0]:[1,0,0];let v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];const vl=Math.hypot(v[0],v[1],v[2]);v=v.map(k=>k/vl);u=[v[1]*d[2]-v[2]*d[1],v[2]*d[0]-v[0]*d[2],v[0]*d[1]-v[1]*d[0]];
  const pt=(c,r,i)=>{const t=i/n*Math.PI*2,cs=Math.cos(t),sn=Math.sin(t);return[c[0]+(u[0]*cs+v[0]*sn)*r,c[1]+(u[1]*cs+v[1]*sn)*r,c[2]+(u[2]*cs+v[2]*sn)*r];};
  for(let i=0;i<n;i++){const t=(i+0.5)/n*Math.PI*2,nx=u[0]*Math.cos(t)+v[0]*Math.sin(t),ny=u[1]*Math.cos(t)+v[1]*Math.sin(t),nz=u[2]*Math.cos(t)+v[2]*Math.sin(t),f=0.74+0.30*Math.max(0,nx*0.25+ny*0.45+nz*0.86);
    this.quad(pt(a,r0,i),pt(a,r0,i+1),pt(b,r1,i+1),pt(b,r1,i),[col[0]*f,col[1]*f,col[2]*f]);if(cap){this.quad(b,pt(b,r1,i),pt(b,r1,i+1),b,[col[0]*0.95,col[1]*0.95,col[2]*0.95]);this.quad(a,pt(a,r0,i+1),pt(a,r0,i),a,[col[0]*0.7,col[1]*0.7,col[2]*0.7]);}}};
Geo.prototype.mesh=function(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.computeBoundingSphere();return new T.Mesh(g,mat);};/* 화면 밖에 있는 문은 그리지 않는다 */
const W1=[1,1,1],WR=[0.97,0.94,0.90],WF=[0.95,0.92,0.88],WD=[0.88,0.85,0.82];     // 나무 색조: 널판, 돌출 띠, 바깥 틀, 한 단 들어간 틀

/* ---------- 미닫이문 한 짝: 널판 + 좌우 세로 부재 + 돌출 가로 띠 일곱 줄, 눈높이 가로 유리창은 실제로 뚫려 있다 ---------- */
const RAILS=[[0,0.075],[0.30,0.355],[0.635,0.69],[0.97,1.025],[1.30,1.355],[1.60,1.655],[1.995,2.07]],LH=2.07;
const LGL=w=>[0.125,1.395,w-0.125,1.56,0.014];      // 문짝 유리창 자리
function leaf(G,w,hs,lockSide,label){const h=LH,t=0.028,tr=0.042,sx=0.062,gy0=1.395,gy1=1.56,gx0=0.125,gx1=w-0.125,e=0.0006;
  G.box(0,0,0,sx,h,tr,WR,'v');G.box(w-sx,0,0,w,h,tr,WR,'v');                                    // 좌우 세로 부재
  G.box(sx,0,0.004,w-sx,gy0,t,W1,'v');G.box(sx,gy1,0.004,w-sx,h,t,W1,'v');                      // 널판(창 위아래)
  G.box(sx,gy0,0.004,gx0,gy1,t,W1,'v');G.box(gx1,gy0,0.004,w-sx,gy1,t,W1,'v');                  // 창 좌우
  RAILS.forEach(r=>{G.box(sx,r[0],0.004,w-sx,r[1],tr,WR,'h');
    if(r[0]>0.01)G.quad([sx,r[0]-0.016,t+e],[w-sx,r[0]-0.016,t+e],[w-sx,r[0],t+e],[sx,r[0],t+e],[[0.94,0.92,0.90],[0.94,0.92,0.90],[0.66,0.62,0.58],[0.66,0.62,0.58]],WUV(sx,w-sx,r[0]-0.016,r[0],'v'));});      // 띠 아래 그늘
  [[sx,sx+0.012,0.72,0.95],[w-sx-0.012,w-sx,0.95,0.72]].forEach(q=>G.quad([q[0],0.075,t+e],[q[1],0.075,t+e],[q[1],h-0.075,t+e],[q[0],h-0.075,t+e],[[q[2],q[2]*0.97,q[2]*0.94],[q[3],q[3]*0.97,q[3]*0.94],[q[3],q[3]*0.97,q[3]*0.94],[q[2],q[2]*0.97,q[2]*0.94]],WUV(q[0],q[1],0.075,h-0.075,'v')));      // 세로 부재 옆 그늘
  /* 유리창 둘레의 얇은 테 */
  [[gx0-0.012,gy0-0.012,gx1+0.012,gy0],[gx0-0.012,gy1,gx1+0.012,gy1+0.012],[gx0-0.012,gy0,gx0,gy1],[gx1,gy0,gx1+0.012,gy1]].forEach(r=>G.box(r[0],r[1],0.004,r[2],r[3],t+0.006,WF,'h'));
  if(hs){/* 주황색 세로 손잡이: 둥근 봉이 문에서 떨어져 있고 위아래 받침으로 고정된다 */
    const hx=hs>0?0.118:w-0.118,OR=[0.96,0.63,0.10],OD=[0.80,0.50,0.06],zc=tr+0.036,y0=0.80,y1=1.22;
    G.quad([hx+0.002,y0-0.018,tr+e],[hx+0.040,y0-0.018,tr+e],[hx+0.040,y1-0.008,tr+e],[hx+0.002,y1-0.008,tr+e],[[0.80,0.77,0.73],[0.97,0.94,0.90],[0.97,0.94,0.90],[0.80,0.77,0.73]],WUV(hx+0.002,hx+0.040,y0-0.018,y1-0.008,'v'));      // 문에 지는 작은 그림자
    G.cyl([hx,y0,zc],[hx,y1,zc],0.0155,0.0155,10,OR,1);[y0+0.035,y1-0.035].forEach(y=>{G.cyl([hx,y,tr],[hx,y,zc],0.012,0.012,8,OD);G.cyl([hx,y,tr],[hx,y,tr+0.005],0.021,0.021,10,OD,1);});}
  if(lockSide){const lx=lockSide>0?w-0.031:0.031;G.box(lx-0.013,1.10,tr,lx+0.013,1.21,tr+0.006,[0.74,0.60,0.30],0);G.cyl([lx,1.175,tr+0.006],[lx,1.175,tr+0.012],0.007,0.007,8,[0.55,0.44,0.22],1);}      // 두 짝이 만나는 곳의 금속 잠금장치
  if(label){const lx=hs>0?0.20:w-0.36;G.box(lx,1.265,t,lx+0.16,1.298,t+0.002,[0.96,0.96,0.94],0);G.box(lx+0.035,1.275,t+0.002,lx+0.145,1.287,t+0.0025,[0.35,0.36,0.38],0);G.box(lx+0.008,1.272,t+0.002,lx+0.026,1.290,t+0.0025,[0.25,0.55,0.38],0);}      // 작은 안내 스티커
}

/* ---------- 신발: 둥근 앞코, 발등, 밑창, 뒤꿈치, 발 넣는 어두운 곳, 벨크로 띠 ---------- */
const SHOES=[{n:'흰색 실내화',up:[0.96,0.96,0.95],so:[0.88,0.88,0.86],st:null,low:1},{n:'흰색 운동화',up:[0.95,0.95,0.94],so:[0.80,0.82,0.84],st:[0.66,0.72,0.80]},{n:'검정색 운동화',up:[0.15,0.15,0.17],so:[0.92,0.92,0.92],st:[0.34,0.34,0.38]},
  {n:'회색 운동화',up:[0.60,0.62,0.64],so:[0.95,0.95,0.95],st:[0.90,0.45,0.30]},{n:'분홍색 운동화',up:[0.96,0.64,0.75],so:[0.98,0.98,0.98],st:[1.0,0.86,0.90]},{n:'파란색 운동화',up:[0.28,0.48,0.82],so:[0.96,0.96,0.96],st:[0.94,0.82,0.30]}];
function shoe(G,cx,cy,cz,yaw,sc,k,lo){const s=SHOES[k],L=0.108*sc,Wd=0.044*sc,NU=lo?6:12,NV=lo?2:5,HT=(s.low?0.052:0.088)*sc,cY=Math.cos(yaw),sY=Math.sin(yaw);
  const pt=(u,v)=>{const a=u/NU*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),t=v/NV;
    /* 발 모양: 앞(+)은 둥글고 길게, 뒤는 좁게. 앞코는 낮고 발목 쪽은 높다. 위로 갈수록 오므라든다 */
    const fx=ca>0?ca*L:ca*L*0.84,fz=sa*Wd*(ca>0?1.0:0.88),top=HT*(ca>0?0.50+0.50*(1-ca)*(1-ca):1.0),shr=1-(s.low?0.30:0.36)*t*t,lx=fx*shr-(ca<0?0:L*0.10*t),lz=fz*shr;
    return[cx+lx*cY-lz*sY,cy+top*t,cz+lx*sY+lz*cY];};
  for(let u=0;u<NU;u++)for(let v=0;v<NV;v++){const a=pt(u,v),b=pt(u+1,v),c=pt(u+1,v+1),d=pt(u,v+1),t=(v+0.5)/NV,ca=Math.cos((u+0.5)/NU*Math.PI*2),sa=Math.sin((u+0.5)/NU*Math.PI*2);
    let col=t<0.24?s.so:s.up;const f=0.70+0.30*t+0.10*Math.max(0,ca*sY+sa*cY);
    if(!lo&&s.st&&t>0.45&&ca>-0.1&&ca<0.5)col=s.st;                                                // 발등의 벨크로 띠
    G.quad(a,b,c,d,[col[0]*f,col[1]*f,col[2]*f]);}
  /* 윗면: 앞쪽은 발등, 뒤쪽은 발 넣는 어두운 곳 */
  const mid=[0,0,0];for(let u=0;u<NU;u++){const a=pt(u,NV);mid[0]+=a[0]/NU;mid[1]+=a[1]/NU;mid[2]+=a[2]/NU;}
  for(let u=0;u<NU;u++){const a=pt(u,NV),b=pt(u+1,NV),ca=Math.cos((u+0.5)/NU*Math.PI*2),dark=s.low?ca<0.5:ca<0.1;G.quad(a,b,mid,mid,dark?[0.10,0.09,0.09]:[s.up[0],s.up[1],s.up[2]]);}
  if(lo)return;
  /* 선반에 닿는 그림자(타원) */
  const q=a=>{const dx=Math.cos(a)*L*1.12,dz=Math.sin(a)*Wd*1.5;return[cx+dx*cY-dz*sY,cy+0.0015,cz+dx*sY+dz*cY];},o=[cx,cy+0.0015,cz];for(let i=0;i<10;i++)G.quad(o,q(i*Math.PI/5),q((i+1)*Math.PI/5),o,[0.24,0.20,0.16]);}

/* ---------- 한 교실의 출입구 전체 ---------- */
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
const used=e=>!(e.o&&e.o.unused)&&/\d|반$/.test((e.o&&e.o.n)||'');
const LIST=[];window.CDOORS=LIST;
/* 본문이 실마다 부른다: pcs = [{t 가운데 자리, w 너비, k 'door'|'mid'}]. 붙어 있는 조각끼리 한 묶음으로 만든다 */
function add(o,f,pcs,h,fw,n,y0){pcs.filter(p=>SW[p.k]).forEach(p=>LIST.push({o,f,st:p.t-p.w/2,units:[['swing',p.w,0,0]],L:p.w,H:p.h||2.4,sw:p.k,fi:0,h,fw,n,y0,cls:false,umb:null}));pcs=pcs.filter(p=>!SW[p.k]).sort((a,b)=>a.t-b.t);let g=[];const flush=()=>{if(!g.length)return;const st=g[0].t-g[0].w/2,mi=g.findIndex(p=>p.k==='mid'),nd=g.filter(p=>p.k==='door').length;let dc=0;
    const units=g.map((p,i)=>{if(p.k==='mid')return['mid',p.w,0,0];dc++;const dir=mi>=0?(i<mi?1:-1):(dc===1?1:-1);return['door',p.w,dir,0];});
    const ds=units.filter(u=>u[0]==='door'),L=units.reduce((a,u)=>a+u[1],0),fi=(units[0][0]==='door'&&units[0][1]>=Math.max.apply(null,ds.map(u=>u[1]))-0.01)?0:1;
    const cls=o.k==='class'&&units.length===3&&mi===1;if(cls){const nb=units[0][1]<units[2][1]?units[0]:units[2];nb[3]=1;}
    LIST.push({o,f,st,units,L,fi,h,fw,n,y0,cls,umb:cls?(fi===0?units[0][1]+units[1][1]+0.42:units[0][1]-0.42):null});g=[];};
  pcs.forEach(p=>{if(g.length){const q=g[g.length-1];if(Math.abs((p.t-p.w/2)-(q.t+q.w/2))>0.03)flush();}g.push(p);});flush();}                // 학급이 쓰는 교실인가(빈 교실은 신발장이 비어 있다)
function build(e){if(e.sw==='lib')return buildLib(e);if(e.sw==='prep')return buildPrep(e);if(e.sw)return buildSwing(e);const m=mats(),rm=rmats(e._ref||1),root=new T.Group(),L=e.L,name=(e.o&&e.o.n)||'';let sd=hash(name)||1;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
  /* 벽을 따라가는 자리: 앞문이 먼저(fi=0)면 [앞문, 가운데, 뒷문], 아니면 [뒷문, 가운데, 앞문] */
  const units=e.units;
  const F=new Geo(1),IN=new Geo(),RK=new Geo(1),FR=new Geo(),GL=[],doors=[];let x=0;e._shoes=[];
  const fw=0.065,z0=ZF,z1=0.14,zi=0.108,sf=0.022;                             // 바깥 틀 두께, 깊이 범위, 한 단 들어간 보조 틀
  units.forEach(u=>{const w=u[1],xa=x,xb=x+w,ia=xa+fw+sf,ib=xb-fw-sf;
    /* 두꺼운 바깥 틀(양옆 기둥과 윗틀)과 한 단 들어간 보조 틀 */
    F.box(xa,0,z0,xa+fw,H,z1,WF,'v');F.box(xb-fw,0,z0,xb,H,z1,WF,'v');F.box(xa+fw,H-fw,z0,xb-fw,H,z1,WF,'h');
    F.box(xa+fw,0,z0,ia,H-fw,zi,WD,'v');F.box(ib,0,z0,xb-fw,H-fw,zi,WD,'v');F.box(ia,H-fw-sf,z0,ib,H-fw,zi,WD,'h');
    if(u[0]==='door'){const iw=ib-ia,ty0=2.085,ty1=H-fw-sf,mx=(ia+ib)/2;
      /* 문 위 고정창: 굵은 가로 띠(문 레일을 겸한다)와 가운데 세로 살 */
      F.box(ia,ty0,z0,ib,ty0+0.08,z1-0.004,WF,'h');F.box(mx-0.032,ty0+0.08,z0+0.02,mx+0.032,ty1,zi,WF,'v');
      [[ia,mx-0.032],[mx+0.032,ib]].forEach(r=>{F.box(r[0],ty0+0.08,z0+0.03,r[1],ty0+0.098,zi-0.012,WD,'h');GL.push([r[0],ty0+0.08,r[1],ty1,z0+0.05]);});
      /* 바닥 문턱과 금속 레일 두 줄 */
      F.box(ia,0,z0,ib,0.010,z1,[0.52,0.52,0.53],0);[0.062,0.108].forEach(zz=>F.box(ia,0.010,zz,ib,0.017,zz+0.009,[0.86,0.87,0.89],0));
      /* 문 두 짝: 손잡이 달린 짝(바깥 기둥 쪽)이 앞 레일에서 가운데 쪽으로 밀려 열린다 */
      const lw=iw/2+0.022,dir=u[2],fx=dir>0?ib-lw:ia,mx0=dir>0?ia:ib-lw,lg=LGL(lw);
      F.o=[fx,0.017,0.048];leaf(F,lw,0,0,0);F.o=[0,0,0];GL.push([fx+lg[0],0.017+lg[1],fx+lg[2],0.017+lg[3],0.048+lg[4]]);      // 움직이지 않는 짝은 틀과 한 덩어리
      const MG=new Geo(1);leaf(MG,lw,dir,dir,u[3]&&used(e));const moving=new T.Group();moving.add(MG.mesh(m.wood));
      moving.position.set(mx0,0.017,0.094);root.add(moving);
      moving.userData.dr={x0:mx0,dir,travel:lw-0.11,c:(xa+xb)/2,w};doors.push({moving,x0:mx0,dir,travel:lw-0.11,s:0,c:(xa+xb)/2,w});}
    else{const mx=(ia+ib)/2,ry1=1.16,dz=-0.32,pl=0.075,sh=0.024,dv=0.028;
      /* 신발장(2열 4단): 앞 테두리는 틀과 같은 면, 안쪽은 벽 속으로 0.32m 들어간다 */
      F.box(ia,ry1,z0,ib,ry1+0.055,z1-0.006,WF,'h');F.box(ia,0,z0,ib,pl,z1-0.03,WD,'h');F.box(mx-dv/2,pl,z0,mx+dv/2,ry1,z0+0.05,WR,'v');
      const ys=[0,1,2,3].map(i=>pl+(ry1-pl)*i/4);ys.forEach((y,i)=>{if(i)F.box(ia,y-sh/2,z0,ib,y+sh/2,z0+0.048,WR,'h');});
      /* 안쪽: 깊을수록, 선반 바로 밑일수록 어둡다(그늘을 꼭짓점 색으로 넣는다) */
      const cells=[[ia,mx-dv/2],[mx+dv/2,ib]],zf=z0,C=(k)=>[k,k*0.97,k*0.94];
      ys.forEach((y,i)=>{const yt=i<3?ys[i+1]-sh/2:ry1,yb=y+(i?sh/2:0);cells.forEach(c=>{const a=c[0],b=c[1];
        RK.quad([a,yb,dz],[b,yb,dz],[b,yt,dz],[a,yt,dz],[C(0.44),C(0.44),C(0.26),C(0.26)],WUV(a,b,yb,yt,'v'));                              // 뒷판
        RK.quad([a,yb,zf],[b,yb,zf],[b,yb,dz],[a,yb,dz],[C(0.90),C(0.90),C(0.46),C(0.46)],WUV(a,b,dz,zf,'h'));                              // 선반 윗면(앞은 밝고 안은 어둡다)
        RK.quad([a,yt,dz],[b,yt,dz],[b,yt,zf],[a,yt,zf],[C(0.30),C(0.30),C(0.46),C(0.46)],WUV(a,b,dz,zf,'h'));                              // 위 선반의 밑면
        RK.quad([a,yb,dz],[a,yb,zf],[a,yt,zf],[a,yt,dz],[C(0.44),C(0.74),C(0.62),C(0.34)],WUV(dz,zf,yb,yt,'v'));                            // 왼쪽 옆판
        RK.quad([b,yb,zf],[b,yb,dz],[b,yt,dz],[b,yt,zf],[C(0.74),C(0.44),C(0.34),C(0.62)],WUV(dz,zf,yb,yt,'v'));                            // 오른쪽 옆판
        /* 신발: 칸마다 0~4켤레, 학급 이름으로 정해지는 고정 배치(일부 칸은 비운다) */
        if(used(e)){const n=R()<0.16?0:1+Math.floor(R()*3.7),cw=b-a,off=R()*0.5;for(let j=0;j<n;j++){const px=a+0.14+(cw-0.28)*((j+off)/Math.max(n,3)+R()*0.04),k=Math.floor(R()*SHOES.length),sc=0.9+R()*0.2,o=R();
            const yw=o<0.55?Math.PI/2+(R()-0.5)*0.4:(o<0.75?-Math.PI/2+(R()-0.5)*0.4:(o<0.9?0.25+(R()-0.5)*0.4:Math.PI-0.25)),pz=-0.095-R()*0.05,side=Math.abs(Math.cos(yw))>0.7;
            if(side)e._shoes.push([px,yb,pz+0.045,yw,sc,k],[px+(R()-0.5)*0.03,yb,pz-0.055,yw+(R()-0.5)*0.15,sc,k]);else e._shoes.push([px-0.052,yb,pz,yw,sc,k],[px+0.052,yb,pz+(R()-0.5)*0.03,yw+(R()-0.5)*0.2,sc,k]);}}});});
      /* 신발장 위 창: 목재 틀, 가운데 세로 살, 위쪽 가로 살. 아래 유리는 무늬 시트지 */
      const wy0=ry1+0.055,wy1=H-fw-sf,bar=wy0+(wy1-wy0)*0.70;F.box(mx-0.034,wy0,z0+0.02,mx+0.034,wy1,zi,WF,'v');F.box(ia,bar-0.032,z0+0.02,ib,bar+0.032,zi,WF,'h');F.box(ia,wy0,z0,ib,wy0+0.04,zi,WD,'h');
      [[ia,mx-0.034],[mx+0.034,ib]].forEach(r=>{GL.push([r[0],wy0+0.04,r[1],bar-0.032,z0+0.05]);GL.push([r[0],bar+0.032,r[1],wy1,z0+0.05]);
        FR.quad([r[0],wy0+0.04,z0+0.045],[r[1],wy0+0.04,z0+0.045],[r[1],bar-0.032,z0+0.045],[r[0],bar-0.032,z0+0.045],[1,1,1],[[0,0],[1,0],[1,1],[0,1]]);});}
    x=xb;});
  root.add(F.mesh(m.wood));
  /* 유리(은은한 반사)와 무늬 시트지 */
  {const G2=new Geo();GL.forEach(r=>G2.quad([r[0],r[1],r[4]],[r[2],r[1],r[4]],[r[2],r[3],r[4]],[r[0],r[3],r[4]],[1,1,1]));const gm=G2.mesh(m.glass);gm.renderOrder=8;root.add(gm);const fm=FR.mesh(m.frost);fm.renderOrder=9;root.add(fm);}
  /* 벽 뒤: 가벼운 교실 모형(바닥, 천장과 LED 등, 맞은편 창, 칠판과 게시판, 책걸상). 유리와 열린 문으로 들여다보인다 */
  {const D=7.2,pad=L<4?2.6:0.6,xa=-pad,xb=L+pad,zb=-D,q=(a,b,c,d,col)=>IN.quad(a,b,c,d,col);
    q([xa,0,-0.02],[xb,0,-0.02],[xb,0,zb],[xa,0,zb],[[0.78,0.77,0.74],[0.78,0.77,0.74],[0.86,0.85,0.82],[0.86,0.85,0.82]]);q([xa,H+0.05,zb],[xb,H+0.05,zb],[xb,H+0.05,-0.02],[xa,H+0.05,-0.02],[0.90,0.90,0.88]);
    q([xa,0,zb],[xb,0,zb],[xb,H+0.05,zb],[xa,H+0.05,zb],[0.88,0.87,0.82]);q([xa,0,zb],[xa,0,-0.02],[xa,H+0.05,-0.02],[xa,H+0.05,zb],[0.80,0.79,0.74]);q([xb,0,-0.02],[xb,0,zb],[xb,H+0.05,zb],[xb,H+0.05,-0.02],[0.78,0.77,0.72]);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){const cx=xa+(xb-xa)*(i+0.5)/3,cz=-0.9-j*2.3;q([cx-0.6,H+0.04,cz-0.15],[cx+0.6,H+0.04,cz-0.15],[cx+0.6,H+0.04,cz+0.15],[cx-0.6,H+0.04,cz+0.15],[1.0,1.0,0.97]);}      // LED 등
    for(let i=0;i<4;i++){const a=xa+0.5+(xb-xa-1.0)*i/4,b=a+(xb-xa-1.0)/4-0.25;q([a,0.95,zb+0.02],[b,0.95,zb+0.02],[b,2.35,zb+0.02],[a,2.35,zb+0.02],[[0.86,0.93,0.96],[0.86,0.93,0.96],[0.70,0.84,0.96],[0.70,0.84,0.96]]);q([a,1.55,zb+0.03],[b,1.55,zb+0.03],[b,1.60,zb+0.03],[a,1.60,zb+0.03],[0.93,0.94,0.93]);q([(a+b)/2-0.02,0.95,zb+0.03],[(a+b)/2+0.02,0.95,zb+0.03],[(a+b)/2+0.02,2.35,zb+0.03],[(a+b)/2-0.02,2.35,zb+0.03],[0.93,0.94,0.93]);}      // 맞은편 창
    const bd=e.fi===0?xa+0.01:xb-0.01;q([bd,0.85,-5.2],[bd,0.85,-1.4],[bd,2.05,-1.4],[bd,2.05,-5.2],[0.20,0.42,0.33]);q([bd,0.80,-5.3],[bd,0.80,-1.3],[bd,0.85,-1.3],[bd,0.85,-5.3],[0.70,0.58,0.42]);      // 칠판(앞문 쪽 벽)
    const bb=e.fi===0?xb-0.01:xa+0.01;q([bb,1.0,-4.6],[bb,1.0,-1.8],[bb,2.0,-1.8],[bb,2.0,-4.6],[0.62,0.74,0.50]);      // 뒤 게시판
    if(used(e))for(let i=0;i<4;i++)for(let j=0;j<3;j++){const cx=xa+1.4+(xb-xa-2.8)*i/3,cz=-1.7-j*1.6;IN.box(cx-0.30,0.66,cz-0.22,cx+0.30,0.69,cz+0.22,[0.80,0.86,0.72],0);IN.box(cx-0.27,0,cz-0.19,cx-0.24,0.66,cz-0.16,[0.55,0.56,0.58],0);IN.box(cx+0.24,0,cz+0.16,cx+0.27,0.66,cz+0.19,[0.55,0.56,0.58],0);IN.box(cx-0.18,0.40,cz+0.30,cx+0.18,0.43,cz+0.62,[0.40,0.52,0.70],0);IN.box(cx-0.18,0.43,cz+0.59,cx+0.18,0.78,cz+0.62,[0.40,0.52,0.70],0);}}
  const inM=IN.mesh(rm.flatIn);inM.renderOrder=7;inM.userData.mk='flatIn';root.add(inM);const rkM=RK.mesh(rm.woodIn);rkM.renderOrder=7;rkM.userData.mk='woodIn';root.add(rkM);
  /* 구멍 내기용 판 두 장(문과 틀 바로 뒤, 그림 문 바로 앞) */
  {const g=new T.PlaneGeometry(L,H-0.02),a=new T.Mesh(g,rm.mask),b=new T.Mesh(g,rm.clear);[a,b].forEach(q=>{q.position.set(L/2,(H-0.02)/2,0.0335);});a.renderOrder=5;b.renderOrder=6;a.userData.mk='mask';b.userData.mk='clear';root.add(a);root.add(b);}
  /* 작은 학급 명판: 학급 자료에서 만든다(빈 교실에는 달지 않는다) */
  if(used(e)&&e.cls&&!e._tpl){const c=document.createElement('canvas');c.width=128;c.height=48;const g=c.getContext('2d');g.fillStyle='#8f9092';g.fillRect(0,0,128,48);g.fillStyle='#d9dad6';g.fillRect(3,3,122,42);g.fillStyle='#2d3134';g.font='bold 26px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(name.replace(/반$/,''),64,25);
    const p=new T.Mesh(new T.PlaneGeometry(0.24,0.09),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));p.position.set(e.fi===0?-0.28:L+0.28,1.52,0.012);root.add(p);e._plate=p;}else e._plate=null;
  root.userData={doors,e};return root;}

/* ---------- 여닫이문: 체육관(초록, 파랑 철문)과 시청각실(쿠션 패널 문). 실제처럼 복도 쪽으로 당겨 열린다 ---------- */
const SW={gymG:{col:[0.37,0.68,0.31],fr:[0.93,0.89,0.74],n:2,lock:1,fl:[0.80,0.66,0.46],wl:[0.86,0.82,0.70]},gymB:{col:[0.31,0.63,0.88],fr:[0.93,0.89,0.74],n:2,fl:[0.80,0.66,0.46],wl:[0.86,0.82,0.70]},
  aud2:{col:[0.55,0.49,0.43],fr:[0.50,0.45,0.40],n:2,pad:1,fl:[0.42,0.36,0.34],wl:[0.62,0.58,0.52]},aud1:{col:[0.55,0.49,0.43],fr:[0.50,0.45,0.40],n:1,pad:1,fl:[0.42,0.36,0.34],wl:[0.62,0.58,0.52]},
  mus1:{col:[0.50,0.44,0.39],fr:[0.90,0.87,0.75],n:1,pad:1,padCol:[0.63,0.31,0.21],seams:1,closer:1,fl:[0.72,0.60,0.44],wl:[0.80,0.74,0.62]},mus2:{col:[0.50,0.44,0.39],fr:[0.90,0.87,0.75],n:2,pad:1,padCol:[0.63,0.31,0.21],seams:1,closer:1,lock:1,fl:[0.72,0.60,0.44],wl:[0.80,0.74,0.62]},
  ora1:{col:[0.80,0.34,0.17],fr:[0.80,0.76,0.60],n:1,closer:1,fl:[0.72,0.60,0.44],wl:[0.86,0.84,0.76]},yel2:{col:[0.86,0.67,0.14],fr:[0.72,0.64,0.44],n:2,lock:1,closer:1,fl:[0.72,0.60,0.44],wl:[0.86,0.84,0.76]}};
function swingLeaf(w,hh,K,lock,ref){const G=new Geo(),c=K.col,dk=k=>[c[0]*k,c[1]*k,c[2]*k],SV=[0.80,0.81,0.83],t=0.022,grp=new T.Group();
  if(!K.pad){G.box(0,0,-t,w,hh,t,c,0);G.box(w-0.012,0,t,w,hh,t+0.002,dk(0.78),0);                                              // 평평한 철문과 가운데 맞닿는 선
    if(lock){G.box(w-0.04,0,t,w+0.012,hh,t+0.007,dk(0.93),0);G.box(w-0.135,1.17,t,w-0.075,1.36,t+0.028,[0.12,0.12,0.13],0);G.box(w-0.125,1.27,t+0.028,w-0.085,1.34,t+0.029,[0.30,0.32,0.36],0);}      // 덧대는 띠와 번호키
    const hx=w-0.095,hy=1.02;G.cyl([hx,hy,t],[hx,hy,t+0.010],0.032,0.032,12,SV,1);G.cyl([hx,hy,t+0.010],[hx,hy,t+0.050],0.011,0.011,8,SV);G.cyl([hx+0.008,hy,t+0.048],[hx-0.125,hy,t+0.048],0.011,0.010,8,SV,1);      // 레버 손잡이
  }else{const hx0=w/2-0.065,hx1=w/2+0.065,hy0=1.36,hy1=1.74,CM=[0.94,0.91,0.80],CR=K.padCol||CM,ST=[0.72,0.68,0.56],BD=[0.20,0.18,0.16],px0=0.13,px1=w-0.13,py0=0.27,py1=2.16,z1=t+0.012;
    G.box(0,0,-t,hx0,hh,t,c,0);G.box(hx1,0,-t,w,hh,t,c,0);G.box(hx0,0,-t,hx1,hy0,t,c,0);G.box(hx0,hy1,-t,hx1,hh,t,c,0);                 // 문짝(작은 세로 창이 뚫려 있다)
    const a0=hx0-0.028,a1=hx1+0.028,b0=hy0-0.028,b1=hy1+0.028;G.box(px0,py0,t,a0,py1,z1,CR,0);G.box(a1,py0,t,px1,py1,z1,CR,0);G.box(a0,py0,t,a1,b0,z1,CR,0);G.box(a0,b1,t,a1,py1,z1,CR,0);      // 크림색 쿠션 패널
    [[px0-0.02,py0-0.02,px1+0.02,py0-0.012],[px0-0.02,py1+0.012,px1+0.02,py1+0.02],[px0-0.02,py0-0.012,px0-0.012,py1+0.012],[px1+0.012,py0-0.012,px1+0.02,py1+0.012]].forEach(r=>G.box(r[0],r[1],t,r[2],r[3],t+0.003,BD,0));      // 패널 둘레 가는 선
    [[a0,b0,a1,hy0],[a0,hy1,a1,b1],[a0,hy0,hx0,hy1],[hx1,hy0,a1,hy1]].forEach(r=>G.box(r[0],r[1],t,r[2],r[3],z1+0.006,BD,0));            // 창틀
    if(K.seams){const sd=[CR[0]*0.55,CR[1]*0.55,CR[2]*0.55];[[py0+(b0-py0)*0.47,px0,px1],[b0,px0,a0],[b0,a1,px1],[b1,px0,a0],[b1,a1,px1]].forEach(q=>G.box(q[1],q[0]-0.004,z1,q[2],q[0]+0.004,z1+0.001,sd,0));      // 가죽 쿠션의 가로 이음선
      [[px0-0.045,py0-0.045,px1+0.045,py0-0.02],[px0-0.045,py1+0.02,px1+0.045,py1+0.045],[px0-0.045,py0-0.02,px0-0.02,py1+0.02],[px1+0.02,py0-0.02,px1+0.045,py1+0.02]].forEach(r=>G.box(r[0],r[1],t,r[2],r[3],t+0.002,CM,0));      // 바깥 크림색 띠
      [[a0-0.02,b0-0.02,a1+0.02,b0],[a0-0.02,b1,a1+0.02,b1+0.02],[a0-0.02,b0,a0,b1],[a1,b0,a1+0.02,b1]].forEach(r=>G.box(r[0],r[1],t,r[2],r[3],z1+0.004,CM,0));      // 창 둘레 크림색 테
      if(lock)G.box(w-0.05,1.26,t,w+0.012,1.42,t+0.03,[0.12,0.12,0.13],0);}
    else [0.25,0.5,0.75].forEach(u=>[0.45,0.62,0.79,0.96,1.13,1.93,2.06].forEach(y=>{const x=px0+(px1-px0)*u;G.cyl([x,y,z1],[x,y,z1+0.007],0.012,0.009,8,ST,1);}));      // 단추
    const hx=w-0.07,zc=t+0.062;G.cyl([hx,0.78,zc],[hx,1.02,zc],0.013,0.013,8,SV,1);G.cyl([hx,1.02,zc],[hx,1.52,zc],0.017,0.017,10,[0.76,0.42,0.22]);G.cyl([hx,1.52,zc],[hx,1.76,zc],0.013,0.013,8,SV,1);[0.86,1.68].forEach(y=>G.cyl([hx,y,t],[hx,y,zc],0.009,0.009,6,SV));      // 긴 세로 손잡이(가운데는 나무)
    const gl=new T.Mesh(new T.PlaneGeometry(hx1-hx0,hy1-hy0),mats().glass);gl.position.set(w/2,(hy0+hy1)/2,0);gl.renderOrder=8;grp.add(gl);}
  if(K.closer){G.box(0.07,hh-0.17,t,0.30,hh-0.115,t+0.05,SV,0);G.box(0.10,hh-0.075,t+0.015,0.44,hh-0.06,t+0.03,SV,0);G.box(0.27,hh-0.115,t+0.015,0.29,hh-0.06,t+0.03,SV,0);}      // 도어 클로저
  [0.25,hh/2,hh-0.25].forEach(y=>G.cyl([-0.006,y-0.055,t+0.004],[-0.006,y+0.055,t+0.004],0.011,0.011,8,SV,1));                           // 경첩
  grp.add(G.mesh(mats().flat));return grp;}
function buildSwing(e){const m=mats(),rm=rmats(e._ref||1),K=SW[e.sw],root=new T.Group(),L=e.L,hh=e.H,F=new Geo(),IN=new Geo(),fw=0.045,z0=ZF,z1=0.105,f=K.fr;e._shoes=[];e._plate=null;
  F.box(0,0,z0,fw,hh,z1,f,0);F.box(L-fw,0,z0,L,hh,z1,f,0);F.box(fw,hh-fw,z0,L-fw,hh,z1,f,0);F.box(fw,0,z0,L-fw,0.008,z1,[0.55,0.55,0.56],0);root.add(F.mesh(m.flat));
  const lw=(L-2*fw)/K.n,leaves=[];for(let i=0;i<K.n;i++){const g=swingLeaf(lw,hh-fw-0.012,K,K.lock&&i===1,e._ref||1),right=K.n===2?i===1:false;g.position.set(right?L-fw:fw,0.008,0.072);if(right)g.scale.x=-1;root.add(g);g.userData.lf={sg:right?-1:1};leaves.push({g,sg:right?-1:1});}
  /* 문 뒤로 보이는 가벼운 실내: 바닥, 천장, 벽 */
  {const xa=-3,xb=L+3,zb=-8,q=(a,b,c,d,col)=>IN.quad(a,b,c,d,col),fl=K.fl,wl=K.wl,T2=hh+1.2;q([xa,0,-0.02],[xb,0,-0.02],[xb,0,zb],[xa,0,zb],[[fl[0]*0.9,fl[1]*0.9,fl[2]*0.9],[fl[0]*0.9,fl[1]*0.9,fl[2]*0.9],fl,fl]);q([xa,T2,zb],[xb,T2,zb],[xb,T2,-0.02],[xa,T2,-0.02],[0.30,0.30,0.32]);
    q([xa,0,zb],[xb,0,zb],[xb,T2,zb],[xa,T2,zb],wl);q([xa,0,zb],[xa,0,-0.02],[xa,T2,-0.02],[xa,T2,zb],[wl[0]*0.92,wl[1]*0.92,wl[2]*0.92]);q([xb,0,-0.02],[xb,0,zb],[xb,T2,zb],[xb,T2,-0.02],[wl[0]*0.9,wl[1]*0.9,wl[2]*0.9]);
    for(let i=0;i<3;i++)q([xa+1+i*3,T2-0.01,-3.2],[xa+2.4+i*3,T2-0.01,-3.2],[xa+2.4+i*3,T2-0.01,-2.8],[xa+1+i*3,T2-0.01,-2.8],[1,1,0.96]);}
  const inM=IN.mesh(rm.flatIn);inM.renderOrder=7;inM.userData.mk='flatIn';root.add(inM);
  {const g=new T.PlaneGeometry(L-2*fw,hh-fw),a=new T.Mesh(g,rm.mask),b=new T.Mesh(g,rm.clear);[a,b].forEach(q=>{q.position.set(L/2,(hh-fw)/2,0.0335);});a.renderOrder=5;b.renderOrder=6;a.userData.mk='mask';b.userData.mk='clear';root.add(a);root.add(b);}
  root.userData={doors:[{leaves,s:0,c:L/2,w:L}],e};return root;}

/* ---------- 도서관 입구: 스테인리스 틀 유리문 두 짝, 밀고 당기는 문(복도 쪽으로 열린다) ---------- */
SW.lib={n:2};
function buildLib(e){const m=mats(),rm=rmats(e._ref||1),root=new T.Group(),L=e.L,hh=e.H,IN=new Geo(),F=new Geo(),SS=[0.80,0.82,0.84],SD=[0.62,0.65,0.68],doors=[],lvs=[];e._shoes=[];e._plate=null;
  F.box(-0.03,hh,0.05,L+0.03,hh+0.06,0.15,SS,0);F.box(0,0,0.05,L,0.012,0.15,SD,0);root.add(F.mesh(m.flat));                    // 문 위 가로대와 바닥 레일
  const lw=L/2;[0,1].forEach(i=>{const G=new Geo(),fr=0.05,x0=0,x1=lw,WD=[0.78,0.60,0.38];
    G.box(x0,0.012,0,x0+fr,hh,0.04,SS,0);G.box(x1-fr,0.012,0,x1,hh,0.04,SS,0);G.box(x0+fr,hh-fr,0,x1-fr,hh,0.04,SS,0);G.box(x0+fr,0.012,0,x1-fr,0.012+0.09,0.04,SS,0);      // 문짝 틀
    G.box(x0+fr,0.10,0.014,x1-fr,1.95,0.026,[0.95,0.96,0.96],0);G.box(x0+fr,1.60,0.026,x1-fr,1.625,0.027,[0.17,0.18,0.19],0);G.box(x0+fr,0.14,0.026,x1-fr,0.155,0.027,[0.17,0.18,0.19],0);      // 뿌연 시트지와 검은 줄
    const hx=x1-0.10;G.cyl([hx,0.82,0.075],[hx,1.36,0.075],0.018,0.018,8,WD,1);[0.9,1.28].forEach(y=>G.cyl([hx,y,0.04],[hx,y,0.075],0.008,0.008,6,SS));                       // 나무 손잡이
    const g=new T.Group();g.add(G.mesh(m.flat));const gl=new T.Mesh(new T.PlaneGeometry(lw-2*fr,hh-fr-1.95),m.glass);gl.position.set(lw/2,(1.95+hh-fr)/2,0.02);gl.renderOrder=8;g.add(gl);
    const right=i===1;g.position.set(right?L:0,0,0.07);if(right)g.scale.x=-1;g.userData.lf={sg:right?-1:1};root.add(g);lvs.push({g,sg:right?-1:1});});doors.push({leaves:lvs,s:0,c:L/2,w:L});
  /* 문 뒤로 보이는 도서관 안: 밝은 바닥과 벽, 책장 */
  {const xa=-4,xb=L+4,zb=-8,T2=hh+0.8,q=(a,b,c,d,col)=>IN.quad(a,b,c,d,col);q([xa,0,-0.02],[xb,0,-0.02],[xb,0,zb],[xa,0,zb],[[0.80,0.74,0.62],[0.80,0.74,0.62],[0.88,0.83,0.72],[0.88,0.83,0.72]]);q([xa,T2,zb],[xb,T2,zb],[xb,T2,-0.02],[xa,T2,-0.02],[0.93,0.93,0.91]);
    q([xa,0,zb],[xb,0,zb],[xb,T2,zb],[xa,T2,zb],[0.92,0.91,0.86]);q([xa,0,zb],[xa,0,-0.02],[xa,T2,-0.02],[xa,T2,zb],[0.86,0.86,0.80]);q([xb,0,-0.02],[xb,0,zb],[xb,T2,zb],[xb,T2,-0.02],[0.84,0.84,0.78]);
    for(let i=0;i<3;i++)q([xa+1.5+i*3,T2-0.01,-3.3],[xa+2.9+i*3,T2-0.01,-3.3],[xa+2.9+i*3,T2-0.01,-2.9],[xa+1.5+i*3,T2-0.01,-2.9],[1,1,0.97]);
    const BK=[[0.75,0.24,0.20],[0.20,0.43,0.70],[0.89,0.63,0.23],[0.36,0.60,0.30],[0.48,0.30,0.62]];for(let k=0;k<3;k++){const bx=xa+1.2+k*3.3,bz=zb+0.5;IN.box(bx,0,bz,bx+2.4,1.5,bz+0.4,[0.72,0.56,0.36],0);for(let r=0;r<3;r++)for(let c=0;c<8;c++)IN.box(bx+0.12+c*0.27,0.14+r*0.45,bz+0.4,bx+0.34+c*0.27,0.46+r*0.45,bz+0.41,BK[(c+r*2+k)%5],0);}}
  const inM=IN.mesh(rm.flatIn);inM.renderOrder=7;inM.userData.mk='flatIn';root.add(inM);
  {const g=new T.PlaneGeometry(L,hh),a=new T.Mesh(g,rm.mask),b=new T.Mesh(g,rm.clear);[a,b].forEach(q=>{q.position.set(L/2,hh/2,0.052);});/* 유리벽 그림판(벽에서 4.5cm)보다 앞에 둔다 */a.renderOrder=5;b.renderOrder=6;a.userData.mk='mask';b.userData.mk='clear';root.add(a);root.add(b);}
  root.userData={doors,e};return root;}

/* ---------- 준비실 문(사진 기준): 나무 틀에 한 짝 여닫이문, 문 위 뿌연 고정창, 레버 손잡이와 번호키. 안쪽으로 밀어 연다 ---------- */
SW.prep={n:1};
function buildPrep(e){const m=mats(),rm=rmats(e._ref||1),root=new T.Group(),L=e.L,hh=e.H,F=new Geo(1),IN=new Geo(),fw=0.06,z0=ZF,z1=0.13,SV=[0.80,0.81,0.83],tr=0.042;e._shoes=[];e._plate=null;
  F.box(0,0,z0,fw,hh,z1,WF,'v');F.box(L-fw,0,z0,L,hh,z1,WF,'v');F.box(fw,hh-fw,z0,L-fw,hh,z1,WF,'h');F.box(fw,2.10,z0,L-fw,2.17,z1-0.004,WF,'h');          // 틀과 문 위 가로대
  F.box(fw,2.17,z0+0.03,fw+0.035,hh-fw,z0+0.075,WD,'v');F.box(L-fw-0.035,2.17,z0+0.03,L-fw,hh-fw,z0+0.075,WD,'v');F.box(fw+0.035,hh-fw-0.035,z0+0.03,L-fw-0.035,hh-fw,z0+0.075,WD,'h');F.box(fw+0.035,2.17,z0+0.03,L-fw-0.035,2.205,z0+0.075,WD,'h');
  F.box(fw+0.035,2.205,z0+0.045,L-fw-0.035,hh-fw-0.035,z0+0.055,[0.66,0.70,0.73],0);root.add(F.mesh(m.wood));                                                // 뿌연 고정창
  const lw=L-2*fw,G=new Geo(1);leaf(G,lw,0,0,0);const hx=lw-0.075,hy=0.98;
  G.cyl([hx,hy,tr],[hx,hy,tr+0.010],0.03,0.03,12,SV,1);G.cyl([hx,hy,tr+0.010],[hx,hy,tr+0.05],0.011,0.011,8,SV);G.cyl([hx+0.008,hy,tr+0.048],[hx-0.12,hy,tr+0.048],0.011,0.010,8,SV,1);     // 레버 손잡이
  G.box(lw-0.105,1.16,tr,lw-0.045,1.33,tr+0.026,[0.12,0.12,0.13],0);                                                                                        // 번호키
  const g=new T.Group(),lm=G.mesh(rm.woodIn);lm.renderOrder=7.5;lm.userData.mk='woodIn';g.add(lm);g.position.set(fw,0.012,0.066);g.userData.lf={sg:-1};root.add(g);
  {const xa=-2.5,xb=L+2.5,zb=-5,T2=hh+0.1,q=(a,b,c,d,col)=>IN.quad(a,b,c,d,col);q([xa,0,-0.02],[xb,0,-0.02],[xb,0,zb],[xa,0,zb],[0.80,0.79,0.76]);q([xa,T2,zb],[xb,T2,zb],[xb,T2,-0.02],[xa,T2,-0.02],[0.90,0.90,0.88]);
    q([xa,0,zb],[xb,0,zb],[xb,T2,zb],[xa,T2,zb],[0.87,0.86,0.81]);q([xa,0,zb],[xa,0,-0.02],[xa,T2,-0.02],[xa,T2,zb],[0.80,0.79,0.74]);q([xb,0,-0.02],[xb,0,zb],[xb,T2,zb],[xb,T2,-0.02],[0.78,0.77,0.72]);
    q([xa+1,0.95,zb+0.02],[xb-1,0.95,zb+0.02],[xb-1,2.3,zb+0.02],[xa+1,2.3,zb+0.02],[[0.86,0.93,0.96],[0.86,0.93,0.96],[0.72,0.85,0.96],[0.72,0.85,0.96]]);IN.box(xa+0.3,0,zb+0.3,xa+1.5,1.8,zb+0.8,[0.62,0.64,0.66],0);}
  const inM=IN.mesh(rm.flatIn);inM.renderOrder=7;inM.userData.mk='flatIn';root.add(inM);
  {const gg=new T.PlaneGeometry(lw,2.10),a=new T.Mesh(gg,rm.mask),b=new T.Mesh(gg,rm.clear);[a,b].forEach(q=>{q.position.set(L/2,1.05,0.0335);});a.renderOrder=5;b.renderOrder=6;a.userData.mk='mask';b.userData.mk='clear';root.add(a);root.add(b);}
  root.userData={doors:[{leaves:[{g,sg:-1}],s:0,c:L/2,w:L}],e};return root;}
/* 신발(가까우면 정밀하게, 조금 멀면 단순하게)과 우산꽂이 */
function shoesMesh(e,lo){const G=new Geo();e._shoes.forEach(s=>shoe(G,s[0],s[1],s[2],s[3],s[4],s[5],lo));const m=G.mesh(rmats(e._ref||1).flatIn);m.renderOrder=7;return m;}
function umbrella(e,force){if(e.umb==null)return null;if(!force&&(!used(e)||hash(e.o.n||'')%3===1))return null;      // 일부 교실에만 둔다
  /* 좁은 문에서 열리지 않는 쪽 문짝 앞, 벽에 붙여 둔다(문이 열리는 자리와 지나는 길을 막지 않는다) */
  const bx=e.umb,G=new Geo(),gr=[0.64,0.66,0.68],z0=0.17,z1=0.50,hw=0.25;
  G.box(bx-hw+0.02,0,z0+0.01,bx+hw-0.02,0.30,z1-0.01,gr,0);G.box(bx-hw,0.30,z0,bx+hw,0.38,z1,[0.68,0.70,0.72],0);G.box(bx-hw+0.02,0.381,z0+0.02,bx+hw-0.02,0.383,z1-0.02,[0.26,0.27,0.29],0);
  for(let i=1;i<5;i++)G.box(bx-hw+i*0.10-0.005,0.375,z0+0.02,bx-hw+i*0.10+0.005,0.392,z1-0.02,[0.58,0.60,0.62],0);G.box(bx-hw+0.02,0.375,(z0+z1)/2-0.005,bx+hw-0.02,0.392,(z0+z1)/2+0.005,[0.58,0.60,0.62],0);
  let sd=hash('u'+(e.o.n||''));const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};const cols=[[0.11,0.11,0.12],[0.17,0.37,0.70],[0.75,0.23,0.20],[0.18,0.56,0.31],[0.44,0.66,0.85],[0.90,0.80,0.50]],n=3+Math.floor(R()*3);
  for(let i=0;i<n;i++){const col=cols[(i+Math.floor(R()*6))%6],h=0.60+R()*0.2,x0=bx-hw+0.07+(i%5)*0.09+R()*0.02,zz=z0+0.08+R()*0.17,tx=(R()-0.5)*0.22,tz=(R()-0.5)*0.16,b=[x0,0.06,zz],t=[x0+tx,0.06+h,zz+tz],hd=[0.16,0.12,0.09];
    G.cyl(b,[b[0]+tx*0.1,b[1]+h*0.1,b[2]+tz*0.1],0.006,0.014,6,col);G.cyl([b[0]+tx*0.1,b[1]+h*0.1,b[2]+tz*0.1],t,0.014,0.034,8,col,1);                      // 접힌 우산 천
    const s=[t[0]+tx*0.25,t[1]+0.16,t[2]+tz*0.25];G.cyl(t,s,0.007,0.007,6,hd);                                                                    // 손잡이 대
    const a0=R()*6.28,ux=Math.cos(a0),uz=Math.sin(a0);let p=s;for(let k=1;k<=5;k++){const a=k/5*Math.PI,q=[s[0]+ux*0.04*(1-Math.cos(a)),s[1]+0.04*Math.sin(a),s[2]+uz*0.04*(1-Math.cos(a))];G.cyl(p,q,0.009,0.009,6,hd,k===5);p=q;}}      // 굽은 손잡이
  return G.mesh(mats().flat);}

/* ---------- 놓기 ---------- */
function basis(e){const wz=typeof WZ!=='undefined'?WZ:(z=>z),n=e.n,m=new T.Matrix4();let ax,or,nz;
  /* 남북 방향은 화면에서 늘고 줄어든다(WZ). 그림 문과 같은 비율로 맞춰야 앞뒤 순서가 어긋나지 않는다 */
  if(e.h){const k=Math.abs(wz(e.fw+n[1]*0.5)-wz(e.fw))/0.5;ax=new T.Vector3(1,0,0);nz=new T.Vector3(0,0,n[1]*k);or=new T.Vector3(e.st,e.y0,wz(e.fw));}
  else{const k=(wz(e.st+1)-wz(e.st));ax=new T.Vector3(0,0,k);nz=new T.Vector3(n[0],0,0);or=new T.Vector3(e.fw,e.y0,wz(e.st));}
  m.makeBasis(ax,new T.Vector3(0,1,0),nz);m.setPosition(or);return m;}
function place(root,e){const m=basis(e);if(m.determinant()<0&&e._plate)e._plate.scale.x=-1;/* 거울상으로 놓이는 벽에서는 명판 글자를 다시 뒤집는다 */root.matrixAutoUpdate=false;root.matrix.copy(m);root.matrixWorldNeedsUpdate=true;}
function center(e){const c=e.st+e.L/2;return e.h?[c,e.fw]:[e.fw,c];}

/* ---------- 먼 거리용 그림: 입체 모형을 정면에서 한 번 찍어 둔다(신발 있는 교실 / 빈 교실) ---------- */
const FARS={};
function farMat(e){if(typeof renderer==='undefined')return null;const u=used(e),sig=e.units.map(q=>q[0][0]+q[1].toFixed(1)+q[2]).join('|')+(u?'U':'E')+(e.cls?'C':'')+(e.sw||''),HH=e.H||H;if(FARS[sig])return FARS[sig];
  const f={o:{n:u?'0-0반':'',unused:!u,k:e.o.k},f:0,fi:e.fi,st:0,units:e.units.map(q=>q.slice()),L:e.L,H:e.H,sw:e.sw,h:true,fw:0,n:[0,1],y0:0,cls:false,umb:e.umb},L=e.L;
  const sc=new T.Scene(),root=build(f);if(u&&f._shoes.length)root.add(shoesMesh(f,1));const um=(u&&e.cls)?umbrella(f,1):null;if(um)root.add(um);sc.add(root);sc.background=new T.Color(0xe9e6da);
  const cam=new T.OrthographicCamera(-L/2,L/2,HH/2,-HH/2,0.1,30);cam.position.set(L/2,HH/2,6);cam.lookAt(L/2,HH/2,0);
  const rt=new T.WebGLRenderTarget(L>5?1024:(L>2.6?512:256),512,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,stencilBuffer:true,generateMipmaps:true});rt.texture.anisotropy=4;rt.texture._rt=true;
  const prev=renderer.getRenderTarget(),sh=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;renderer.setRenderTarget(rt);renderer.clear(true,true,true);renderer.render(sc,cam);renderer.setRenderTarget(prev);renderer.shadowMap.enabled=sh;
  root.traverse(o=>{if(o.geometry)o.geometry.dispose();});return FARS[sig]=new T.MeshBasicMaterial({map:rt.texture,side:T.DoubleSide});}
function bakeFar(){/* 먼 거리 그림판은 층과 그림별로 한 덩어리로 묶는다(그리기 횟수를 줄인다). 입체 문 바로 뒤, 예전 그림 문 바로 앞에 늘 깔려 있다 */
  const grp={};S.list.forEach(e=>{if(e.sw==='lib')return;const mt=farMat(e);if(!mt)return;const L=e.L,HH=e.H||H,g=new T.PlaneGeometry(L,HH);g.translate(L/2,HH/2,0.0312);g.applyMatrix4(basis(e));const n=g.toNonIndexed(),k=e.f+'|'+mt.uuid,G=grp[k]||(grp[k]={f:e.f,mt,p:[],u:[]});
    Array.prototype.push.apply(G.p,n.attributes.position.array);Array.prototype.push.apply(G.u,n.attributes.uv.array);g.dispose();n.dispose();});
  S.farM=[];Object.keys(grp).forEach(k=>{const G=grp[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(G.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(G.u,2));g.computeBoundingSphere();const m=new T.Mesh(g,G.mt);m.userData.f=G.f;scene.add(m);S.farM.push(m);});S.far=FARS;}


/* ---------- 틀 하나를 여러 문이 나눠 쓴다: 도형은 한 번만 만들고, 문마다 복제(도형 공유)해서 놓는다 ---------- */
const TPL={};
function tplKey(e){const u=used(e);return e.units.map(q=>q[0][0]+q[1].toFixed(2)+q[2]+q[3]).join('|')+'|'+(e.sw||'')+e.fi+(e.H||'')+(u?'U'+(hash(e.o.n||'')%5):'E')+(e.cls?'C':'');}
function tplOf(e){const key=tplKey(e);let t=TPL[key];if(!t){const u=used(e),f={o:{n:u?('v'+(hash(e.o.n||'')%5)+'반'):'',unused:!u,k:e.o.k},f:0,fi:e.fi,st:0,units:e.units.map(q=>q.slice()),L:e.L,H:e.H,sw:e.sw,h:true,fw:0,n:[0,1],y0:0,cls:e.cls,umb:e.umb,_ref:1,_tpl:1};
    const r=build(f);r.userData={};t=TPL[key]={root:r,f,sh:{},um:undefined};}return t;}
function instance(e){const t=tplOf(e),root=t.root.clone(true),rm=rmats(e._ref),doors=[],lv=[];
  root.traverse(o=>{const d=o.userData;if(d.mk)o.material=rm[d.mk];if(d.dr)doors.push({moving:o,x0:d.dr.x0,dir:d.dr.dir,travel:d.dr.travel,s:0,c:d.dr.c,w:d.dr.w});if(d.lf)lv.push({g:o,sg:d.lf.sg});});
  if(lv.length)doors.push({leaves:lv,s:0,c:e.L/2,w:e.L});e._shoes=t.f._shoes;e._t=t;e._plate=null;
  /* 작은 학급 명판: 학급 자료에서 만든다(빈 교실에는 달지 않는다) */
  if(used(e)&&e.cls){const name=e.o.n||'',c=document.createElement('canvas');c.width=128;c.height=48;const g=c.getContext('2d');g.fillStyle='#8f9092';g.fillRect(0,0,128,48);g.fillStyle='#d9dad6';g.fillRect(3,3,122,42);g.fillStyle='#2d3134';g.font='bold 26px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(name.replace(/반$/,''),64,25);
    const p=new T.Mesh(PLG||(PLG=new T.PlaneGeometry(0.24,0.09)),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));p.position.set(e.fi===0?-0.28:e.L+0.28,1.52,0.012);root.add(p);e._plate=p;}
  root.userData={doors,e};return root;}
let PLG=null;
function shoesFor(e,lo){const t=e._t,k=lo?1:2;if(!t.sh[k]){const G=new Geo();t.f._shoes.forEach(s=>shoe(G,s[0],s[1],s[2],s[3],s[4],s[5],lo));t.sh[k]=G.mesh(mats().flat).geometry;}const m=new T.Mesh(t.sh[k],rmats(e._ref).flatIn);m.renderOrder=7;return m;}
function umbFor(e){if(e.umb==null||!used(e)||hash(e.o.n||'')%3===1)return null;const t=e._t;if(t.um===undefined){const m=umbrella(t.f,1);t.um=m?m.geometry:null;}if(!t.um)return null;const m=new T.Mesh(t.um,mats().flat);return m;}
/* [입체로 만들 거리, 치울 거리, 정밀한 신발 거리]. 지나가다 그림에서 입체로 바뀌는 것이 눈에 띄지 않도록 멀리서부터 입체로 둔다 */
function lodR(){return[36,42,9];}

/* ---------- 거리별 정밀도와 문 여닫기 ---------- */
function drop(e,L){scene.remove(L.root);if(e._plate){e._plate.material.map.dispose();e._plate.material.dispose();e._plate=null;}S.live.delete(e);}
function tick(dt){if(!S.ready||typeof P==='undefined')return;if(typeof inRoom!=='undefined'&&inRoom)return;S.t-=dt;
  if(S.t<=0){S.t=0.12;const LR=lodR(),NEAR=LR[0],FAR=LR[1],DETAIL=LR[2];let want=null,wd=1e9;S.list.forEach(e=>{const c=center(e),d=Math.hypot(c[0]-P.x,c[1]-P.z),same=e.f===P.f,L=S.live.get(e);e._d=d;
      if(same&&d<NEAR&&!L&&d<wd){wd=d;want=e;}
      if(L){if(!same||d>FAR){drop(e,L);}else{const lv=d<DETAIL?2:1;if(L.lv!==lv&&e._shoes.length&&!(lv===1&&L.lv===2&&d<DETAIL+1.5)){if(L.sh)L.root.remove(L.sh);L.sh=shoesFor(e,lv===1);L.root.add(L.sh);L.lv=lv;}
          if(L.um)L.um.visible=d<DETAIL+5;}}
});if(S.farM)S.farM.forEach(m=>{m.visible=m.userData.f===P.f;});
    /* 한 번에 한 교실씩만 만든다(가장 가까운 곳부터): 걷다가 멈칫하지 않게 */
    if(want){want._ref=freeRef();const root=instance(want);place(root,want);const um=umbFor(want);if(um)root.add(um);scene.add(root);S.live.set(want,{root,sh:null,lv:0,um});S.t=0.03;}}
  /* 문 여닫기: 들어갈 수 있는 교실의 문 앞에 서면 손잡이 달린 짝이 옆으로 밀려 열리고, 멀어지면 닫힌다 */
  const open=typeof roomIdOf==='function';
  S.live.forEach((L,e)=>{const can=open&&e.o&&!e.o.unused&&!!roomIdOf(e.o);L.root.userData.doors.forEach(D=>{const t=e.st+D.c,wx=e.h?t:e.fw+e.n[0]*0.75,wzz=e.h?e.fw+e.n[1]*0.75:t,dd=Math.hypot(wx-P.x,wzz-P.z),tg=(can&&dd<(D.leaves?2.7:Math.max(1.9,D.w*0.75)))?1:0;
      if(Math.abs(tg-D.s)<0.002){D.s=tg;}else D.s+=(tg-D.s)*Math.min(1,dt*4.6);const k=D.s*D.s*(3-2*D.s);if(D.moving)D.moving.position.x=D.x0+D.dir*D.travel*k;else D.leaves.forEach(l=>{l.g.rotation.y=-l.sg*1.42*k;});});});}
function init(){if(S.ready)return;const all=LIST;S.only=window.CDOOR_ONLY||S.only;S.list=all.filter(e=>!S.only||(e.o&&e.o.n===S.only));
  /* 입체 문이 있는 교실은 예전의 "밝은 판이 커지는" 열림 효과를 쓰지 않는다 */
  S.list.forEach(e=>{(e.o.doorsAll||[]).forEach(d=>{d.cd=true;});});try{bakeFar();}catch(err){console.error('cdoor far',err);}S.ready=true;
  let pi=0;const pre=()=>{let n=0;while(pi<S.list.length&&n<1){const e=S.list[pi++];if(!TPL[tplKey(e)]){try{tplOf(e);}catch(err){}n++;}}if(pi<S.list.length)setTimeout(pre,90);};setTimeout(pre,1500);}
window.CDoor={init,tick,add,S,SHOES};
})();
