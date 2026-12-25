/* 화면 단추 동작(설정, 층 이동)과 캐릭터 고르기, 꾸미기 화면.
   index.html 의 본문 스크립트 뒤에 불러온다. 본문의 avSel, AVO, setView, saveChar, AV_IDS, AV_NAMES, toast 를 그대로 쓴다. */
(function(){'use strict';
const $=id=>document.getElementById(id),B=document.body;
const el=(tag,attrs,kids)=>{const e=document.createElement(tag);for(const k in attrs||{}){if(k==='text')e.textContent=attrs[k];else if(k==='cls')e.className=attrs[k];else e.setAttribute(k,attrs[k]);}(kids||[]).forEach(c=>e.appendChild(c));return e;};

/* ---------- 탐방 화면: 설정판과 층 이동판을 따로 열고 닫는다 ---------- */
/* 길 안내 막대는 왼쪽 위 묶음에 넣는다. 넓은 화면에서는 CSS 가 화면 위 가운데에 띄우고, 좁은 화면에서는 묶음 안에 차례로 놓인다 */
$('info').appendChild($('guide'));
const setOpen=(cls,btn,on)=>{B.classList.toggle(cls,on);$(btn).setAttribute('aria-expanded',String(on));};
$('btnMenu').onclick=()=>{const on=!B.classList.contains('mopen');setOpen('fopen','btnFloor',false);setOpen('mopen','btnMenu',on);if(on){const f=$('opts').querySelector('button');if(f)f.focus({preventScroll:true});}};
$('btnFloor').onclick=()=>{const on=!B.classList.contains('fopen');setOpen('mopen','btnMenu',false);setOpen('fopen','btnFloor',on);};
$('floorBox').addEventListener('click',e=>{if(e.target.closest('button'))setOpen('fopen','btnFloor',false);});
['btnSky','btnRec','btnHome','btnChar'].forEach(id=>$(id).addEventListener('click',()=>setOpen('mopen','btnMenu',false)));
$('btnView2').onclick=()=>$('btnView').onclick();
addEventListener('keydown',e=>{if(e.code==='Escape'){setOpen('mopen','btnMenu',false);setOpen('fopen','btnFloor',false);}});
$('view').addEventListener('pointerdown',()=>{if(B.classList.contains('mopen'))setOpen('mopen','btnMenu',false);if(B.classList.contains('fopen'))setOpen('fopen','btnFloor',false);});
/* 두 손가락 조작: 한 손가락으로 이동 동그라미나 화면을 누른 채 다른 손가락으로 단추를 누르면 전화기 브라우저가 '누름(click)'을 만들어 주지 않는다.
   그럴 때는 손가락을 뗄 때 단추를 직접 눌러 주고, 브라우저가 뒤늦게 보내는 누름은 한 번 걸러 낸다 */
{const TAPS='#actBox button,#bottom button,#tools button,#menu button,#right button,#guide button',down=new Map();
 const other=id=>(jid!==null&&jid!==id)||(look&&look.id!==id);
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const b=e.target.closest&&e.target.closest(TAPS);if(b&&other(e.pointerId))down.set(e.pointerId,{b,x:e.clientX,y:e.clientY,t:e.timeStamp});},true);
 addEventListener('pointerup',e=>{const d=down.get(e.pointerId);if(!d)return;down.delete(e.pointerId);const at=document.elementFromPoint(e.clientX,e.clientY);
   if(!at||!d.b.contains(at)||Math.hypot(e.clientX-d.x,e.clientY-d.y)>16||e.timeStamp-d.t>1200||d.b.disabled)return;d.b._tap=performance.now();d.b.click();},true);
 addEventListener('pointercancel',e=>down.delete(e.pointerId),true);
 addEventListener('click',e=>{if(!e.isTrusted)return;const b=e.target.closest&&e.target.closest(TAPS);if(b&&b._tap&&performance.now()-b._tap<700){b._tap=0;e.stopImmediatePropagation();e.preventDefault();}},true);}
/* 낮은 화질에서는 비치는 흐림 효과를 꺼서 가볍게 한다 */
setInterval(()=>{if(window.Gfx&&Gfx.S)B.classList.toggle('lowfx',Gfx.S.lvl===0);},1500);

/* ---------- 캐릭터 꾸미기 자료 ---------- */
const COLORS=[['하늘색',0x79afd3],['살구빛 주황',0xe99b81],['연두색',0x9bc27a],['노란색',0xf0c75e],['연보라',0xb59bd6],['분홍색',0xef8fa8],['청록색',0x57958a],['빨간색',0xda5a4e],['남색',0x536b85],['흰색',0xfff3de],['진회색',0x4a4a55]];
const FUR={bunny:[['분홍빛 흰색',0xf9dcd8],['크림색',0xfff3de],['노란색',0xf5d6a0],['연보라',0xd9c2e8],['하늘색',0xcfe3f5]],bear:[['갈색',0xc28e64],['흰색',0xf8e7c9],['진갈색',0x8a6a4f],['꿀색',0xe2b07a],['회색',0xb0b7c3]],
  frog:[['연두색',0x9cca81],['청록색',0x80c4ab],['노란 연두',0xd6d67a],['분홍색',0xf0b7c8],['하늘색',0x8fb8e6]],penguin:[['남색',0x566d91],['검은색',0x4a4a4a],['보라색',0x7a5ea8],['청록색',0x3f8f8a],['자주색',0xc0607a]]};
const LIST={skin:[['밝은 살구색',0xf5c8ac],['살구색',0xefbd99],['황토색',0xd9a27a],['갈색',0xa9744f]],
  look:[['기본','basic'],['큰 눈','big'],['속눈썹','lash'],['주근깨','freckle']],glasses:[['없음',false],['쓰기',true]],
  hairStyle:[['짧은 머리','short'],['단발','bob'],['양갈래','buns'],['하나로 묶기','pony'],['긴 머리','long']],hair:[['고동색',0x493c40],['밤색',0x684647],['검은색',0x2b2730],['밝은 갈색',0x9a6b47],['노란 갈색',0xc79a55]],
  top:[['티셔츠','tee'],['후드티','hoodie'],['체육복','gym'],['멜빵옷','overall']],bottom:[['바지','pants'],['반바지','shorts'],['치마','skirt']],
  shoes:[['운동화','sneaker'],['장화','boots'],['실내화','indoor']],bagType:[['책가방','backpack'],['크로스백','cross'],['없음','none']],badge:[['기본','auto'],['별','star'],['꽃','flower'],['하트','heart'],['없음','none']],
  headAcc:[['없음','none'],['모자','cap'],['비니','beanie'],['밀짚모자','sunhat'],['리본','ribbon'],['머리띠','band'],['왕관','crown'],['고깔모자','party']],neck:[['없음','none'],['목도리','scarf'],['나비넥타이','bowtie']]};
const TITLE={skin:'피부색',look:'얼굴 모양',glasses:'안경',hairStyle:'머리 모양',hair:'머리 색',top:'윗옷',shirt:'윗옷 색',bottom:'아래옷',pants:'아래옷 색',shoes:'신발',shoeColor:'신발 색',bagType:'가방',bag:'가방 색',badge:'가방 배지',headAcc:'머리 장식',accColor:'장식 색',neck:'목 장식',neckColor:'목 장식 색'};
const TABS=[['face','얼굴'],['hair','머리'],['wear','옷'],['bag','가방'],['shoe','신발'],['acc','장식']];
const human=id=>id==='boy'||id==='girl';
function rowsOf(id,tab,o){const h=human(id),v=k=>val(id,o,k);
  if(tab==='face')return h?['skin','look','glasses']:(id==='frog'?['skin','look']:['skin','look','glasses']);
  if(tab==='hair')return h?['hairStyle','hair']:[];
  if(tab==='wear')return h?['top','shirt','bottom','pants']:(v('top')==='overall'?['top','shirt','pants']:['top','shirt']);
  if(tab==='bag')return v('bagType')==='none'?['bagType']:v('bagType')==='backpack'?['bagType','bag','badge']:['bagType','bag'];
  if(tab==='shoe')return ['shoes','shoeColor'];
  return ['headAcc'].concat(v('headAcc')==='none'?[]:['accColor'],['neck'],v('neck')==='none'?[]:['neckColor']);}
const defs=id=>window.SchoolAvatars.avatarDefaults(id);
const val=(id,o,k)=>o[k]!==undefined?o[k]:(k==='pants'&&!human(id)?0x5b7fa6:defs(id)[k]);
function listOf(id,k){let L;if(k==='skin')L=human(id)?LIST.skin:FUR[id];else if(k==='headAcc')L=human(id)?LIST.headAcc:LIST.headAcc.filter(q=>['none','ribbon','crown','party'].includes(q[1]));
  else if(k==='look')L=human(id)?LIST.look:LIST.look.filter(q=>q[1]!=='freckle');else L=LIST[k]||COLORS;
  const d=val(id,{},k);if(typeof d==='number'&&!L.some(q=>q[1]===d))L=[['기본 색',d]].concat(L);return L;}
const PRESET={h:[['체육 시간',{top:'gym',bottom:'shorts',shoes:'sneaker',headAcc:'cap'}],['비 오는 날',{top:'hoodie',shoes:'boots',shoeColor:0xf0c75e,headAcc:'none',shirt:0xf0c75e}],['소풍 가는 날',{top:'overall',headAcc:'sunhat',accColor:0xf0c75e,bagType:'cross',pants:0x5b7fa6}],['생일잔치',{headAcc:'party',neck:'bowtie',accColor:0xef8fa8,badge:'heart'}],['겨울 등굣길',{top:'hoodie',headAcc:'beanie',neck:'scarf',shoes:'boots',accColor:0xda5a4e}]],
  a:[['소풍 가는 날',{top:'overall',bagType:'cross',headAcc:'ribbon'}],['생일잔치',{headAcc:'party',neck:'bowtie',accColor:0xef8fa8,badge:'heart'}],['겨울 등굣길',{top:'hoodie',neck:'scarf',shoes:'boots',shoeColor:0xda5a4e}],['숲속 임금님',{headAcc:'crown',neck:'bowtie',top:'gym',accColor:0xda5a4e}]]};

/* ---------- 미리보기: 렌더러 하나를 고르기 화면, 꾸미기 화면, 작은 그림 만들기에 함께 쓴다 ---------- */
const PV={r:null,sc:null,cam:null,av:null,key:'',cv:null,yaw:0.45,zoom:0,zoomT:0,walk:false,last:0,run:false};
function pvInit(){if(PV.r)return true;if(!window.SchoolAvatars||typeof THREE==='undefined')return false;
  PV.cv=el('canvas',{id:'pvCv','aria-label':'캐릭터 미리보기. 끌어서 돌려 볼 수 있어요'});
  try{PV.r=new THREE.WebGLRenderer({canvas:PV.cv,alpha:true,antialias:true});}catch(e){return false;}
  PV.r.setPixelRatio(Math.min(2,devicePixelRatio||1));PV.sc=new THREE.Scene();PV.sc.add(new THREE.HemisphereLight(0xffffff,0xb9b2a2,0.95));const d=new THREE.DirectionalLight(0xffffff,0.55);d.position.set(2,4,3);PV.sc.add(d);
  PV.cam=new THREE.PerspectiveCamera(30,1,0.1,20);
  /* 끌어서 돌리기 */
  let drag=null;PV.cv.style.touchAction='none';PV.cv.style.cursor='grab';
  PV.cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:PV.yaw};try{PV.cv.setPointerCapture(e.pointerId);}catch(_){}});
  PV.cv.addEventListener('pointermove',e=>{if(drag)PV.yaw=drag.y+(e.clientX-drag.x)*0.012;});
  ['pointerup','pointercancel'].forEach(t=>PV.cv.addEventListener(t,()=>{drag=null;}));
  PV.cv.tabIndex=0;PV.cv.addEventListener('keydown',e=>{if(e.code==='ArrowLeft'){PV.yaw-=0.3;e.preventDefault();}if(e.code==='ArrowRight'){PV.yaw+=0.3;e.preventDefault();}});
  return true;}
function pvAvatar(id,o){const key=id+JSON.stringify(o);if(PV.key===key&&PV.av)return;if(PV.av)PV.av.dispose();PV.av=window.SchoolAvatars.createSchoolAvatar(THREE,id,Object.assign({},o));PV.sc.add(PV.av.root);PV.key=key;PV.id=id;}
function pvCam(k){/* k: 0 전신, 1 얼굴 */PV.cam.position.set(0,1.06+0.16*k,4.1-2.15*k);PV.cam.lookAt(0,0.9+0.32*k,0);}
function pvLoop(now){if(!PV.run)return;requestAnimationFrame(pvLoop);const cv=PV.cv;if(!cv.isConnected||!cv.offsetParent||!PV.av)return;
  const w=cv.clientWidth,h=cv.clientHeight;if(w<2||h<2)return;const pr=PV.r.getPixelRatio();if(cv.width!==Math.round(w*pr)||cv.height!==Math.round(h*pr)){PV.r.setSize(w,h,false);PV.cam.aspect=w/h;PV.cam.updateProjectionMatrix();}
  const dt=Math.min(0.1,(now-PV.last)/1000||0);PV.last=now;PV.zoom+=(PV.zoomT-PV.zoom)*Math.min(1,dt*8);pvCam(PV.zoom);PV.av.root.rotation.y=PV.yaw;PV.av.update(dt,PV.walk);PV.r.render(PV.sc,PV.cam);}
function pvStart(host){if(!pvInit())return false;if(PV.cv.parentNode!==host)host.insertBefore(PV.cv,host.firstChild);if(!PV.run){PV.run=true;PV.last=performance.now();requestAnimationFrame(pvLoop);}return true;}
function pvStop(){PV.run=false;}
/* 작은 그림: 같은 렌더러로 한 번씩만 그려서 그림 주소로 기억해 둔다 */
const THUMB=new Map();
function thumb(id,o){const key=id+JSON.stringify(o||{});if(THUMB.has(key))return THUMB.get(key);if(!pvInit())return '';
  const av=window.SchoolAvatars.createSchoolAvatar(THREE,id,Object.assign({},o||{})),keep=PV.av?PV.av.root.visible:false;if(PV.av)PV.av.root.visible=false;PV.sc.add(av.root);av.root.rotation.y=0.4;av.update(0.016,false);
  const pr=PV.r.getPixelRatio(),w=PV.cv.width,h=PV.cv.height;PV.r.setPixelRatio(1);PV.r.setSize(176,176,false);PV.cam.aspect=1;PV.cam.updateProjectionMatrix();PV.cam.position.set(0,1.02,3.55);PV.cam.lookAt(0,0.86,0);PV.r.render(PV.sc,PV.cam);
  let url='';try{url=PV.cv.toDataURL('image/png');}catch(e){}
  av.dispose();if(PV.av)PV.av.root.visible=keep;PV.r.setPixelRatio(pr);PV.r.setSize(Math.max(2,w/pr),Math.max(2,h/pr),false);PV.cam.aspect=(w||1)/(h||1);PV.cam.updateProjectionMatrix();
  if(THUMB.size>40)THUMB.delete(THUMB.keys().next().value);THUMB.set(key,url);return url;}
function pvDraw(){if(PV.run&&PV.av&&PV.cv.offsetParent){pvCam(PV.zoom);PV.r.render(PV.sc,PV.cam);}}
function cards(host,cur,onPick,small){host.textContent='';AV_IDS.forEach((id,i)=>{const b=el('button',{type:'button',role:'radio','aria-checked':String(i===cur),cls:'avCard'+(small?' sm':'')},[el('img',{alt:'',src:thumb(id,AVO[id]),width:'88',height:'88'}),el('span',{text:AV_NAMES[id]})]);b.onclick=()=>onPick(i);host.appendChild(b);});pvDraw();}

/* ---------- 고르기 화면(처음 화면 2단계) ---------- */
const step1On=()=>!$('start').hidden&&!$('start').querySelector('.step[data-step="1"]').hidden;
function startShow(){if(!step1On()||!$('charPanel').hidden||!pvStart($('avBox')))return;PV.zoomT=0;PV.walk=false;const id=AV_IDS[avSel-1];pvAvatar(id,AVO[id]||{});PV.av.mood('normal');$('avName').textContent=AV_NAMES[id];
  cards($('avGrid'),avSel-1,i=>{setView(i+1);saveChar();startShow();});}
$('btnDeco').onclick=()=>openStudio();
const startObs=new MutationObserver(()=>{if(!step1On()&&$('charPanel').hidden)pvStop();});
startObs.observe($('start'),{attributes:true,subtree:true,attributeFilter:['hidden']});

/* ---------- 꾸미기 화면 ---------- */
const W={i:0,o:{},tab:'face',back:false,preset:-1};
function studioAvatar(){const id=AV_IDS[W.i];pvAvatar(id,W.o);}
function setOpt(k,v){const id=AV_IDS[W.i];if(v===val(id,{},k))delete W.o[k];else W.o[k]=v;
  if(typeof v==='number'&&PV.av&&PV.av.recolor&&PV.av.recolor(k,v)){PV.key=id+JSON.stringify(W.o);}else studioAvatar();rows();}
function rows(){const id=AV_IDS[W.i],host=$('stRows');host.textContent='';
  document.querySelectorAll('#stTabs button').forEach(b=>{const on=b.dataset.tab===W.tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;b.hidden=b.dataset.tab==='hair'&&!human(id);});
  if(W.tab==='hair'&&!human(id))W.tab='face';
  rowsOf(id,W.tab,W.o).forEach(k=>{const cur=val(id,W.o,k),row=el('div',{cls:'row',role:'group','aria-label':TITLE[k]},[el('span',{text:k==='skin'&&!human(id)?'털 색':k==='pants'&&!human(id)?'멜빵 색':TITLE[k]})]),box=el('div',{cls:'chips'});
    listOf(id,k).forEach(q=>{const col=typeof q[1]==='number',b=el('button',{type:'button','aria-pressed':String(cur===q[1])});if(col){b.className='sw';b.style.background='#'+q[1].toString(16).padStart(6,'0');b.title=q[0];b.setAttribute('aria-label',q[0]);}else b.textContent=q[0];b.onclick=()=>setOpt(k,q[1]);box.appendChild(b);});
    row.appendChild(box);host.appendChild(row);});
  $('stName').textContent=AV_NAMES[id];}
function charCards(){cards($('stChars'),W.i,i=>{if(i===W.i)return;W.i=i;W.o=Object.assign({},AVO[AV_IDS[i]]||{});W.preset=-1;studioAvatar();rows();charCards();},true);}
let opener=null;
function openStudio(){if(!pvInit()){toast('이 기기에서는 꾸미기 화면을 열 수 없어요');return;}W.i=avSel-1;W.o=Object.assign({},AVO[AV_IDS[W.i]]||{});W.tab='face';W.back=false;W.preset=-1;PV.yaw=0.45;PV.zoomT=0;PV.walk=false;
  opener=document.activeElement;$('charPanel').hidden=false;pvStart($('stView'));studioAvatar();PV.av.mood('normal');rows();charCards();$('stActs').firstChild.setAttribute('aria-pressed','false');$('stTurn').textContent='뒷모습 보기';$('stZoom').textContent='얼굴 크게';$('stApply').focus({preventScroll:true});}
function closeStudio(){$('charPanel').hidden=true;if(step1On())startShow();else pvStop();if(opener&&opener.isConnected&&opener.offsetParent)opener.focus({preventScroll:true});opener=null;}
function applyStudio(){const id=AV_IDS[W.i];if(Object.keys(W.o).length)AVO[id]=Object.assign({},W.o);else delete AVO[id];
  /* 탐방 중에는 자리, 길 안내, 시점은 그대로 두고 캐릭터 모형만 한 번 바꾼다. 내 눈으로 보는 중이면 고른 것만 기억한다 */
  if(viewMode>0||!$('start').hidden){setView(W.i+1);if(typeof ACT!=='undefined'&&ACT.sit&&avatar)avatar.act('sit',true);}else avSel=W.i+1;saveChar();closeStudio();if($('start').hidden)toast('캐릭터를 바꿨어요');}
function buildStudio(){const p=$('charPanel');
  p.innerHTML='<div class="sheet studio"><header><h2>캐릭터 꾸미기</h2><button type="button" id="stX">닫기</button></header><div class="stMain"><div class="stLeft"><div id="stView"><b id="stName"></b></div>'
   +'<div class="row"><span>미리 보기</span><div class="chips" role="group" aria-label="보는 방향, 표정, 행동 미리 보기"><div><button type="button" id="stZoom">얼굴 크게</button><button type="button" id="stTurn">뒷모습 보기</button></div><i></i><div id="stFaces"></div><i></i><div id="stActs"></div></div></div></div>'
   +'<div class="stRight"><div id="stChars" role="radiogroup" aria-label="캐릭터"></div><div id="stTabs" role="tablist"></div><div id="stRows"></div></div></div>'
   +'<footer><button type="button" id="stPreset">추천<span> 코디</span></button><button type="button" id="stRandom">무작위</button><button type="button" id="stReset">초기화</button><i></i><button type="button" id="stCancel">취소</button><button type="button" id="stApply" class="primary">적용</button></footer></div>';
  TABS.forEach(t=>{const b=el('button',{type:'button',role:'tab','data-tab':t[0],text:t[1]});b.onclick=()=>{W.tab=t[0];rows();};$('stTabs').appendChild(b);});
  [['평소','normal'],['미소','smile'],['활짝','happy'],['깜짝','surprise'],['걱정','worry']].forEach(q=>{const b=el('button',{type:'button',text:q[0]});b.onclick=()=>{if(PV.av)PV.av.mood(q[1]);PV.zoomT=1;$('stZoom').textContent='전신 보기';};$('stFaces').appendChild(b);});
  [['걷기','walk'],['점프','jump'],['인사','bow'],['손 흔들기','wave'],['앉기','sit']].forEach(q=>{const b=el('button',{type:'button',text:q[0]});b.onclick=()=>{if(!PV.av)return;PV.zoomT=0;$('stZoom').textContent='얼굴 크게';if(q[1]==='walk'){PV.walk=!PV.walk;b.setAttribute('aria-pressed',String(PV.walk));}else{PV.walk=false;$('stActs').firstChild.setAttribute('aria-pressed','false');PV.av.act(q[1]);}};$('stActs').appendChild(b);});
  $('stZoom').onclick=()=>{PV.zoomT=PV.zoomT?0:1;$('stZoom').textContent=PV.zoomT?'전신 보기':'얼굴 크게';};
  $('stTurn').onclick=()=>{W.back=!W.back;PV.yaw=W.back?Math.PI-0.35:0.45;$('stTurn').textContent=W.back?'앞모습 보기':'뒷모습 보기';};
  $('stPreset').onclick=()=>{const L=PRESET[human(AV_IDS[W.i])?'h':'a'];W.preset=(W.preset+1)%L.length;W.o=Object.assign({},L[W.preset][1]);studioAvatar();rows();toast('추천 코디: '+L[W.preset][0]);};
  $('stRandom').onclick=()=>{const id=AV_IDS[W.i],o={};TABS.forEach(t=>rowsOf(id,t[0],o).forEach(k=>{const L=listOf(id,k),q=L[Math.floor(Math.random()*L.length)];if(k==='glasses'&&Math.random()<0.7)return;if(q[1]!==val(id,{},k))o[k]=q[1];}));
    ['accColor','neckColor','bag','badge'].forEach(k=>{const L=listOf(id,k);o[k]=L[Math.floor(Math.random()*L.length)][1];});W.o=o;studioAvatar();rows();};
  $('stReset').onclick=()=>{W.o={};W.preset=-1;studioAvatar();rows();};
  $('stCancel').onclick=$('stX').onclick=closeStudio;$('stApply').onclick=applyStudio;
  /* 글쇠: Esc 로 닫고, Tab 은 이 창 안에서만 돈다 */
  p.addEventListener('keydown',e=>{if(e.code==='Escape'){e.stopPropagation();closeStudio();return;}if(e.code!=='Tab')return;
    const f=[...p.querySelectorAll('button,canvas[tabindex]')].filter(x=>!x.hidden&&x.offsetParent&&x.tabIndex>=0);if(!f.length)return;const a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){z.focus();e.preventDefault();}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault();}});}
buildStudio();
$('btnChar').onclick=()=>openStudio();
window.CharUI={startShow,openStudio,thumb,PV,W};
addEventListener('schoolavatars',()=>startShow());startShow();
})();
