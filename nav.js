/* 화성바른초 학교 탐방, 안전 체험 | 뒤로 가기(휴대폰 뒤로 단추, 브라우저 뒤로) 처리
 * 화면을 한 단계 들어갈 때마다 방문 기록을 하나씩 쌓고, 뒤로 가면 사이트를 나가지 않고 바로 앞 화면으로 돌아간다.
 *   s1 캐릭터 고르기 → s2 메뉴(시작 위치) → s3 시작 위치 고르기 → act 체험 → ov 그 위에 뜬 창
 * 첫 화면에서 한 번 더 뒤로 가서 사이트를 나가게 될 때는 "체험을 끝내시겠습니까?"를 먼저 묻는다.
 *   이를 위해 처음 화면을 만졌을 때 맨 아래에 기록을 하나(받침) 깔아 둔다.
 * 화면 안의 "이전", "처음으로" 단추로 돌아가면 쌓아 둔 기록도 같이 되돌린다. */
(function(){
'use strict';
const $=id=>document.getElementById(id),st=$('start');
if(!st||!history.pushState)return;
const SS={get:k=>{try{return sessionStorage.getItem(k);}catch(e){return null;}},set:(k,v)=>{try{sessionStorage.setItem(k,v);}catch(e){}},del:k=>{try{sessionStorage.removeItem(k);}catch(e){}}};
/* 나가는 중: 이 사이트의 옛 기록이 더 남아 있으면 계속 뒤로 간다 */
if(Date.now()-(+SS.get('hsb_leave')||0)<6000){SS.set('hsb_leave',String(Date.now()));history.back();return;}
let stack=[],busy=0,pending=null,timer=0,guard=false,asking=false;
const steps=p=>p.filter(x=>x[0]==='s');
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const L=()=>window.LEARN||{},F=()=>window.FILM||{};
const inAct=()=>!!(L().mode||L().world||F().on||st.hidden);
/* 체험 위에 떠 있는 창: 뒤로 가면 창만 닫는다 */
const OV=[
 [()=>['findPanel','mapPanel','photoPanel'].some(id=>$(id)&&!$(id).hidden),()=>{if(typeof closePanels==='function')closePanels();}],
 [()=>$('charPanel')&&!$('charPanel').hidden,()=>{const b=$('stX')||$('stCancel');if(b)b.click();}],
 [()=>document.body.classList.contains('mopen'),()=>$('btnMenu').click()],
 [()=>document.body.classList.contains('fopen'),()=>$('btnFloor').click()],
 [()=>L().mode==='truck'&&!!document.querySelector('#hsl .hlModal:not([hidden]) [data-close]'),()=>document.querySelector('#hsl .hlModal [data-close]').click()],
 [()=>L().mode==='truck'&&!!document.querySelector('#hsl .hlCatalog:not([hidden])'),()=>{const b=document.querySelector('#hsl .hlBar [data-list]');if(b)b.click();}]
];
const ovOpen=()=>OV.some(o=>{try{return o[0]();}catch(e){return false;}});
const ovClose=()=>OV.forEach(o=>{try{if(o[0]())o[1]();}catch(e){}});
function ui(){
 let p;
 if(inAct())p=steps(stack).concat('act');
 else{const s=[...st.querySelectorAll('.step')].find(x=>!x.hidden),n=s?+s.dataset.step:0;
  p=['s1','s2','s3:'+(/대피로/.test(($('sfTitle')||{}).textContent||'')?'anim':'fire')].slice(0,n);}
 if(ovOpen())p.push('ov');
 return p;
}
/* 고르는 화면을 p 단계로 맞춘다 */
function show(p){
 p=steps(p);
 if(p.length===3){const m=p[2].split(':')[1],b=st.querySelector('[data-safe="'+m+'"]');startStep(2);if(b)b.click();}
 else startStep(p.length);
 st.hidden=false;
}
function wait(f){busy++;pending=f||null;clearTimeout(timer);timer=setTimeout(()=>{if(busy){busy=0;const g=pending;pending=null;if(g)g();}},900);}
/* 체험에서 빠져나와 고르는 화면으로 */
function leave(target){
 if(F().on){SS.set('hsb_p',JSON.stringify(steps(target)));SS.set('hsb_r','1');location.replace(location.pathname);return false;}
 if(L().mode||L().world){if(L().close)L().close();}
 else{const S=window.SAFE;if(S&&S.goHome&&S.state&&S.state!=='idle')S.goHome();else if($('btnHome'))$('btnHome').click();}
 show(target);return true;
}
function sync(){
 if(busy||!guard||asking)return;
 const cur=ui();if(same(cur,stack))return;
 let c=0;while(c<stack.length&&c<cur.length&&stack[c]===cur[c])c++;
 const back=stack.length-c,push=()=>{for(let i=c;i<cur.length;i++)history.pushState({p:cur.slice(0,i+1)},'');};
 stack=cur;
 if(back){wait(push);history.go(-back);}else push();
}
/* 주소에 ?mode= 가 남아 있으면 지운다(바로 가는 주소로 들어왔다가 나온 경우) */
const clean=()=>{if(!inAct()&&/[?&]mode=/.test(location.search))history.replaceState(history.state,'',location.pathname);};
/* ---- 사이트를 나가기 전에 묻기 ---- */
function ask(){
 asking=true;guard=false;stack=[];
 let d=$('navAsk');
 if(!d){
  const s=document.createElement('style');s.textContent='#navAsk{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:rgba(10,14,28,.55);font-family:var(--ui,"Noto Sans KR",sans-serif);word-break:keep-all}#navAsk[hidden]{display:none}#navAsk>div{width:min(360px,100%);background:#fffdf7;color:#1e2a44;border-radius:18px;padding:20px;box-shadow:0 14px 40px rgba(0,0,0,.35);text-align:center}#navAsk p{margin:4px 0 16px;font-size:19px;font-weight:800;line-height:1.45}#navAsk div div{display:flex;gap:8px;justify-content:center}#navAsk button{flex:1;min-height:48px;border-radius:999px;font:800 16px var(--ui,"Noto Sans KR",sans-serif);cursor:pointer;touch-action:manipulation;border:2px solid #1e2a44;background:#fff;color:#1e2a44}#navAsk button[hidden]{display:none}#navAsk #navStay{background:#f3c22f;border-color:transparent}';
  document.head.appendChild(s);
  d=document.createElement('div');d.id='navAsk';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','navAskT');
  d.innerHTML='<div><p id="navAskT"></p><div><button type="button" id="navLeave">끝내기</button><button type="button" id="navStay">계속하기</button></div></div>';
  document.body.appendChild(d);
  $('navStay').onclick=stay;$('navLeave').onclick=quit;
  d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();stay();}if(e.key==='Tab'){e.preventDefault();$(document.activeElement&&document.activeElement.id==='navStay'&&!$('navLeave').hidden?'navLeave':'navStay').focus();}});
 }
 $('navAskT').textContent='체험을 끝내시겠습니까?';$('navLeave').hidden=false;d.hidden=false;$('navStay').focus({preventScroll:true});
}
function arm(){if(guard)return;guard=true;history.pushState({p:[]},'');}
function stay(){const d=$('navAsk');if(d)d.hidden=true;asking=false;SS.del('hsb_leave');arm();sync();}
function quit(){
 SS.set('hsb_leave',String(Date.now()));history.back();
 /* 이 사이트가 첫 쪽이라 더 뒤로 갈 곳이 없으면 창을 닫도록 알린다 */
 setTimeout(()=>{if(document.visibilityState!=='visible'||!$('navAsk')||$('navAsk').hidden)return;SS.del('hsb_leave');try{window.close();}catch(e){}
  $('navAskT').textContent='체험을 끝내려면 이 창을 닫아 주세요.';$('navLeave').hidden=true;},1200);
}
addEventListener('popstate',e=>{
 if(busy){busy--;if(!busy){clearTimeout(timer);const g=pending;pending=null;if(g)g();clean();}return;}
 if(!e.state||!e.state.p){ask();return;}
 const target=e.state.p,cur=ui();
 if(cur.includes('ov'))ovClose();
 const tAct=target.includes('act'),cAct=cur.includes('act');
 if(cAct&&!tAct){if(!leave(target))return;stack=steps(target);}
 else if(!cAct&&tAct){/* 앞으로 가기로 이미 끝난 체험에 들어온 경우: 고르는 화면에 머문다 */
  const s=steps(target);show(s);stack=s;wait();history.go(-(target.length-s.length));}
 else if(!cAct){show(target);stack=steps(target);}
 else stack=target.filter(x=>x!=='ov').concat(ovOpen()?['ov']:[]);
 clean();
});
/* 처음으로(새로 불러와야 하는 모드에서 쓴다): 쌓인 기록을 받침까지 되돌린 뒤 첫 화면을 다시 연다 */
window.NAV={
 home(){const k=stack.length,f=()=>{SS.set('hsb_r','1');location.replace(location.pathname);};stack=[];if(k){wait(f);history.go(-k);}else f();},
 back(){if(stack.length)history.back();else if(inAct())leave([]);},
 get depth(){return stack.length;},get path(){return stack.slice();},get guard(){return guard;},get asking(){return asking;},sync
};
/* 불러올 때: 새로 고침했거나, 뒤로 가기로 영상 모드에서 돌아온 경우 그 단계의 화면을 다시 보여 준다 */
let init=null;try{init=JSON.parse(SS.get('hsb_p')||'null');}catch(e){}SS.del('hsb_p');
const hs=(history.state&&history.state.p)||null,deep=/[?&]mode=/.test(location.search);
let nt='';try{nt=performance.getEntriesByType('navigation')[0].type;}catch(e){}
if(init){show(init);stack=steps(init);guard=true;history.replaceState({p:stack},'');}
else if(hs){guard=true;
 if(hs.length&&!deep){const s=steps(hs),extra=hs.length-s.length;show(s);stack=s;if(extra){wait();history.go(-extra);}}
 else stack=hs.filter(x=>x!=='ov');}
else if(nt==='back_forward'&&SS.get('hsb_r')){/* 이 사이트 안에서 새로 불러온 적이 있고, 뒤로 가기로 맨 아래 기록까지 내려온 경우 */ask();}
addEventListener('pageshow',e=>{if(!e.persisted)return;const d=$('navAsk');if(d)d.hidden=true;asking=false;SS.del('hsb_leave');const p=history.state&&history.state.p;guard=!!p;stack=(p||[]).filter(x=>x!=='ov');sync();});
/* 처음 화면을 만질 때 받침 기록을 깐다(만진 적이 없으면 브라우저가 기록을 건너뛰므로 그때 깐다) */
const first=e=>{if(asking||(e.target&&e.target.closest&&e.target.closest('#navAsk')))return;arm();};
addEventListener('pointerdown',first,true);addEventListener('keydown',first,true);
document.addEventListener('click',()=>setTimeout(sync,0),true);
setInterval(sync,160);
})();
