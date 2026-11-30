(function(){
"use strict";
// ================= 工具 =================
const $=id=>document.getElementById(id);
const R=Math.random;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const lerp=(a,b,t)=>a+(b-a)*t;
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const rgba=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash2(s,i,j){let h=(s^Math.imul(i,374761393)^Math.imul(j,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function vnoise(s,x,y){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=hash2(s,i,j),b=hash2(s,i+1,j),c=hash2(s,i,j+1),d=hash2(s,i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(s,x,y){return vnoise(s,x,y)*.6+vnoise(s+7,x*2.03,y*2.03)*.28+vnoise(s+13,x*4.1,y*4.1)*.12}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
let DPR=Math.min(2,window.devicePixelRatio||1);
function toast(t,ms){const d=document.createElement('div');d.className='toast';d.innerHTML=t;if(ms)d.style.animationDuration=ms+'ms';document.body.appendChild(d);setTimeout(()=>d.remove(),ms||1800)}

// ================= 存档 =================
let SV={name:'',done:{},mute:false,thumbs:{},daily:{},streak:{n:0,last:''},vault:[]};
const SDK=()=>window.xhs&&window.xhs.miniTool;
// 各平台接口的最低客户端版本（官方能力清单 §3.2）；调用前统一核对版本与方法
const API_MIN={vibrateShort:9500,vibrateLong:9500,share:9530,interactionOpenApi:9490,getWindowInfo:9490,setKeepScreenOn:9550,submitScore:9510,getRankList:9510,getMyRank:9510};
async function apiOK(name){const m=SDK();if(!m||typeof m[name]!=='function')return false;return API_MIN[name]?await verOK(API_MIN[name]):true}
async function vib(t){if(!await apiOK('vibrateShort'))return;try{await SDK().vibrateShort({type:t})}catch(e){}}
async function vibLong(){if(!await apiOK('vibrateLong'))return;try{await SDK().vibrateLong()}catch(e){}}
let KEEP_ON=false;async function keepScreen(on){if(on===KEEP_ON)return;KEEP_ON=on;if(!await apiOK('setKeepScreenOn'))return;try{await SDK().setKeepScreenOn({keepScreenOn:!!on})}catch(e){}}
// 顶部胶囊 / 按钮避让（§3.11）：内容从安全区和胶囊下方开始
async function avoidTopButtons(){if(!await apiOK('getWindowInfo'))return;try{const w=await SDK().getWindowInfo();if(!w)return;const mb=w.menuButtons||{};
  const rects=mb.capsule?[mb.capsule]:[mb.back,mb.me,mb.share].filter(Boolean);let top=(w.safeArea&&w.safeArea.top)||0;rects.forEach(r=>{if(r&&r.bottom>top)top=r.bottom});
  if(top>0)document.documentElement.style.setProperty('--top-inset',(top+6)+'px')}catch(e){}}
// ---- 客户端版本（按官方能力清单 §3.6：逐级判空、校验格式；取不到即为“版本未知”） ----
let BUILD=null,BUILD_DONE=false;
function readBV(lo){const e=lo&&lo.miniToolEnv;const v=e&&e.buildVersion;if(typeof v!=='number'&&typeof v!=='string')return null;if(!/^[1-9]\d{6,}$/.test(String(v)))return null;const n=Number(v);return Number.isSafeInteger(n)?n:null}
async function getBV(){if(BUILD_DONE)return BUILD;const x=window.xhs;let v=readBV(x&&x.launchOptions);
  if(v===null){const m=x&&x.miniTool;if(m&&typeof m.getLaunchOptions==='function'){try{v=readBV(await m.getLaunchOptions())}catch(e){console.warn('getLaunchOptions failed; client version unknown')}}}
  BUILD=v;BUILD_DONE=true;return BUILD}
const clientVer=b=>Number.isSafeInteger(b)&&b>0?Math.floor(b/1000):null;
async function verOK(v){const c=clientVer(await getBV());return c!==null&&c>=v}
// ---- 存档（§3.7：正常业务只用容器 Storage；版本未知 / SDK 缺失 / 调用失败一律不回退浏览器存储） ----
const STORE_MIN=9460,SKEY='shiyi',LEGACY_KEY='shiyi_v1';
let STORE_MODE=null,SAVE_BLOCK=false,SAVE_WARNED=false;
// container：客户端 ≥9.46 且方法齐全；legacy：明确低于 9.46 的老客户端，走兼容路径；none：其余情况，进度只在内存里
async function storeMode(){if(STORE_MODE)return STORE_MODE;const c=clientVer(await getBV());const m=SDK();
  if(c===null)STORE_MODE='none';else if(c<STORE_MIN)STORE_MODE='legacy';else STORE_MODE=(m&&typeof m.setStorage==='function'&&typeof m.getStorage==='function')?'container':'none';
  return STORE_MODE}
async function storeOK(){return (await storeMode())==='container'}
const isEmpty=d=>d===null||d===undefined||d==='';
function legacyRead(){try{return localStorage.getItem(LEGACY_KEY)}catch(e){return null}}
async function containerWrite(data){try{const r=await SDK().setStorage({key:SKEY,data});return !!r&&r.errMsg==='setStorage:ok'}catch(e){return false}}
// 旧版在“版本未知”时可能写进过 localStorage：只在容器里还没有存档时读一次，写入容器并读回核对后才算迁移完成；之后不再读写旧存储
async function migrateLegacy(){const raw=legacyRead();if(isEmpty(raw))return null;let o;try{o=JSON.parse(raw)}catch(e){return null}if(!o||typeof o!=='object')return null;
  const data=JSON.stringify(o);if(!await containerWrite(data))return null;
  try{const r=await SDK().getStorage({key:SKEY});if(!r||r.data!==data)return null}catch(e){return null}
  try{localStorage.removeItem(LEGACY_KEY)}catch(e){}return o}
function loadFail(){SAVE_BLOCK=true;setTimeout(()=>toast('存档读取失败<br>这次的进度不会覆盖原存档',3200),1500)}
async function loadSV(){const mode=await storeMode();let raw=null;
  if(mode==='container'){try{const r=await SDK().getStorage({key:SKEY});raw=r?r.data:null}catch(e){loadFail();return}}
  else if(mode==='legacy')raw=legacyRead();
  if(!isEmpty(raw)){let o;try{o=JSON.parse(raw)}catch(e){loadFail();return}if(o&&typeof o==='object')SV=Object.assign(SV,o)}
  else if(mode==='container'){const o=await migrateLegacy();if(o)SV=Object.assign(SV,o)}
  if(!SV.vault.length&&!Object.keys(SV.done).length)await cloudPull()}
let saveT=0;function save(){clearTimeout(saveT);saveT=setTimeout(saveNow,300)}
function warnUnsaved(){if(SAVE_WARNED)return;SAVE_WARNED=true;toast('进度暂时没能保存<br>请稍后再试',2600)}
async function writeSV(){if(SAVE_BLOCK)return false;const mode=await storeMode();if(mode==='none')return false;let data=JSON.stringify(SV);
  if(mode==='legacy'){try{localStorage.setItem(LEGACY_KEY,data);return true}catch(e){return false}}
  if(await containerWrite(data)){SAVE_WARNED=false;return true}
  SV.thumbs={};data=JSON.stringify(SV);if(await containerWrite(data))return true;warnUnsaved();return false}
async function saveNow(){await writeSV();if(!SAVE_BLOCK)cloudPush()}
let cloudBusy=false,lastCloud=0;
async function cloudOK(){const m=SDK();return !!(m&&typeof m.queryCloudStorage==='function'&&typeof m.addCloudStorage==='function'&&await verOK(9510))}
async function cloudPull(){try{if(!await cloudOK())return;const r=await SDK().queryCloudStorage({collection:'save',limit:1});const it=r&&r.items&&r.items[0];
  if(it&&it.content&&it.content.sv){const o=JSON.parse(it.content.sv);if(o&&typeof o==='object'){SV=Object.assign(SV,o);SV.cloudId=it.id}}}catch(e){}}
async function cloudPush(force){const now=Date.now();if(cloudBusy||(!force&&now-lastCloud<60000))return;cloudBusy=true;
  try{if(await cloudOK()){lastCloud=now;const sv=Object.assign({},SV);delete sv.thumbs;delete sv.cloudId;if(sv.shop){sv.shop=Object.assign({},sv.shop);delete sv.shop.lots}const content={sv:JSON.stringify(sv)};const m=SDK();
    if(SV.cloudId){await m.updateCloudStorage({collection:'save',items:[{id:SV.cloudId,content}]})}
    else{const r=await m.addCloudStorage({collection:'save',items:[{content}]});const d=r&&r.data&&r.data[0];if(d&&d.status==='SUCCESS'&&d.id){SV.cloudId=d.id;saveLocalOnly()}}}}catch(e){}
  cloudBusy=false}
async function saveLocalOnly(){await writeSV()}

// ================= 纹理 =================
function paperTex(){const c=mk(256,256),x=c.getContext('2d');x.fillStyle='#efe6d3';x.fillRect(0,0,256,256);const d=x.getImageData(0,0,256,256),p=d.data;
  for(let i=0;i<p.length;i+=4){const n=(R()-.5)*10;p[i]+=n;p[i+1]+=n;p[i+2]+=n*.8}x.putImageData(d,0,0);
  for(let i=0;i<140;i++){x.strokeStyle=`rgba(150,128,90,${.04+R()*.06})`;x.lineWidth=.5+R()*.6;x.beginPath();let px=R()*256,py=R()*256;x.moveTo(px,py);
    for(let j=0;j<4;j++){px+=(R()-.5)*30;py+=(R()-.5)*30;x.lineTo(px,py)}x.stroke()}
  for(let i=0;i<30;i++){x.fillStyle=`rgba(140,115,75,${R()*.06})`;x.beginPath();x.arc(R()*256,R()*256,R()*14,0,7);x.fill()}
  return c}
const PAPER=paperTex();
document.body.style.backgroundImage=`url(${PAPER.toDataURL()})`;$('sFinish').style.backgroundImage=`url(${PAPER.toDataURL()})`;
function feltTex(){const c=mk(256,256),x=c.getContext('2d');x.fillStyle='#31403f';x.fillRect(0,0,256,256);const d=x.getImageData(0,0,256,256),p=d.data;
  for(let i=0;i<p.length;i+=4){const n=(R()-.5)*12;p[i]+=n;p[i+1]+=n;p[i+2]+=n}x.putImageData(d,0,0);
  for(let i=0;i<400;i++){x.strokeStyle=`rgba(200,220,215,${R()*.05})`;x.lineWidth=.6;x.beginPath();const px=R()*256,py=R()*256,a=R()*6.28;x.moveTo(px,py);x.lineTo(px+Math.cos(a)*6,py+Math.sin(a)*6);x.stroke()}
  return c}
const FELT=feltTex();
function goldTex(){const c=mk(128,128),x=c.getContext('2d');const g=x.createLinearGradient(0,0,128,128);g.addColorStop(0,'#a87a22');g.addColorStop(.3,'#f2d27e');g.addColorStop(.5,'#c9962f');g.addColorStop(.75,'#f6e3a2');g.addColorStop(1,'#b08229');
  x.fillStyle=g;x.fillRect(0,0,128,128);for(let i=0;i<500;i++){x.fillStyle=R()<.5?`rgba(255,248,215,${R()*.6})`:`rgba(120,80,20,${R()*.3})`;x.fillRect(R()*128,R()*128,1,1)}return c}
const GOLD=goldTex();

// ================= 声音 =================
let AC=null;
function ac(){if(SV.mute)return null;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function qin(f,delay=0,dur=2.4,vol=.16){const a=ac();if(!a)return;const t=a.currentTime+delay;const out=a.createGain();out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(vol,t+.006);out.gain.exponentialRampToValueAtTime(.0008,t+dur);
  const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(3200,t);lp.frequency.exponentialRampToValueAtTime(700,t+dur*.6);lp.connect(out);out.connect(a.destination);
  [[1,1],[2,.32],[3,.12],[4.02,.05]].forEach(([m,v])=>{const o=a.createOscillator(),g=a.createGain();o.type=m===1?'triangle':'sine';o.frequency.setValueAtTime(f*m*1.012,t);o.frequency.exponentialRampToValueAtTime(f*m,t+.09);g.gain.value=v;o.connect(g);g.connect(lp);o.start(t);o.stop(t+dur)})}
function ding(delay=0){const a=ac();if(!a)return;const t=a.currentTime+delay;[[2637,.09,1.1],[3951,.05,.7],[5274,.035,.45],[6644,.02,.3]].forEach(([f,v,d])=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f*(1+(R()-.5)*.01);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d)})}
let lastBrush=0;
function brush(f=2600,v=.03){const a=ac();if(!a)return;const now=performance.now();if(now-lastBrush<70)return;lastBrush=now;const len=a.sampleRate*.08,b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(R()*2-1)*Math.sin(Math.PI*i/len);const s=a.createBufferSource();s.buffer=b;const fl=a.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;fl.Q.value=.8;const g=a.createGain();g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(a.destination);s.start()}
function thud(){const a=ac();if(!a)return;const t=a.currentTime;const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(50,t+.18);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.3)}
const SCALE=[196,220,247,294,330,392,440,494,587,659,784];
function phrase(seq,gap=.28){seq.forEach((n,i)=>qin(SCALE[n],i*gap,2.6,.13))}
function shimmer(){[8,9,10].forEach((n,i)=>qin(SCALE[n],i*.07,1.6,.06))}
function setMute(m){SV.mute=m;save();document.querySelectorAll('#btnMute1,#btnMute2').forEach(b=>{b.textContent=m?'✕':'♪';b.style.opacity=m?.5:1})}
document.querySelectorAll('#btnMute1,#btnMute2').forEach(b=>b.onclick=()=>setMute(!SV.mute));

// ================= 印章 =================
function drawSeal(X,CX,CY,size,chars,style,rot=0){ // style 'bai' 白文 / 'zhu' 朱文
  const T=Math.ceil(size*1.5),tc=mk(T,T),x=tc.getContext('2d'),cx=T/2,cy=T/2;
  const r=mulberry32(chars.split('').reduce((a,c)=>a+c.charCodeAt(0),7));x.save();x.translate(cx,cy);x.rotate(rot);const h=size/2;
  x.beginPath();const pts=[];for(let i=0;i<4;i++){const a=[[-1,-1],[1,-1],[1,1],[-1,1]][i];pts.push([a[0]*h+(r()-.5)*size*.03,a[1]*h+(r()-.5)*size*.03])}
  x.moveTo(pts[0][0],pts[0][1]);pts.forEach(p=>x.lineTo(p[0],p[1]));x.closePath();
  const red='#b5342a';
  if(style==='bai'){x.fillStyle=red;x.fill()}else{x.strokeStyle=red;x.lineWidth=size*.07;x.stroke()}
  x.fillStyle=style==='bai'?'#f7eee0':red;x.textAlign='center';x.textBaseline='middle';
  const F=s=>`${s}px "STKaiti","KaiTi","Kaiti SC","楷体",serif`;const n=chars.length;
  if(n===1){x.font=F(size*.72);x.fillText(chars,0,size*.03)}
  else if(n===2){x.font=F(size*.42);x.fillText(chars[0],0,-size*.21);x.fillText(chars[1],0,size*.23)}
  else if(n===3){x.font=F(size*.36);x.fillText(chars[0],size*.21,-size*.21);x.fillText(chars[1],size*.21,size*.23);x.save();x.scale(1,1.9);x.font=F(size*.42);x.fillText(chars[2],-size*.21,size*.01);x.restore()}
  else{x.font=F(size*.36);x.fillText(chars[0],size*.21,-size*.21);x.fillText(chars[1],size*.21,size*.23);x.fillText(chars[2],-size*.21,-size*.21);x.fillText(chars[3],-size*.21,size*.23)}
  // 斑驳
  x.globalCompositeOperation='destination-out';for(let i=0;i<Math.round(size*.9);i++){x.fillStyle=`rgba(0,0,0,${r()*.7})`;const a=r()*6.28,d=h*(.6+r()*.5);x.beginPath();x.arc(Math.cos(a)*d*(r()<.5?1:r()),Math.sin(a)*d*(r()<.5?1:r()),size*.012*(1+r()*2),0,7);x.fill()}
  x.restore();X.drawImage(tc,CX-T/2,CY-T/2);
}
const nameSealText=()=>{const n=(SV.name||'').trim().slice(0,3);return n?(n.length===3?n:n+'修'):'拾遗'};

// ================= 纹样（可记录笔画，用于补绘描摹） =================
let COB=[26,52,136],COBD=[10,22,72];
let REC=null; // 记录笔画点
function resample(pts,d){const o=[pts[0]];let acc=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);let t=d-acc;while(t<=L){o.push([a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L]);t+=d}acc=(acc+L)%d}return o}
function ink(g,pts,w,a=.92,rec=true){
  if(pts.length<2)return;g.save();g.lineCap='round';g.lineJoin='round';
  const path=()=>{g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1])};
  a*=INK.a;if(INK.glow){path();g.strokeStyle=rgba(COB,a*.28*INK.glow);g.lineWidth=w*2.4;g.shadowColor=rgba(COB,.45*INK.glow);g.shadowBlur=w*1.6;g.stroke();g.shadowBlur=0}
  if(INK.emb){g.save();g.translate(-w*.4,-w*.4);path();g.strokeStyle=rgba(INK.emb,a*.45);g.lineWidth=w;g.stroke();g.restore()}
  path();g.strokeStyle=rgba(COB,a);g.lineWidth=w;g.stroke();
  // 铁锈斑
  const rp=INK.rust?resample(pts,Math.max(4,w*5)):[];for(const p of rp){if(R()<.22){g.fillStyle=rgba(COBD,.35+R()*.35);g.beginPath();g.arc(p[0]+(R()-.5)*w*.4,p[1]+(R()-.5)*w*.4,w*(.35+R()*.4),0,7);g.fill()}}
  g.restore();if(rec&&REC)REC.push(resample(pts,2*DPR));
}
function wash(g,pts,a,role){const C=(PAL&&PAL[role||'f'])||COB;if(PAL)a=Math.min(.95,a*1.6);g.save();g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts)g.lineTo(p[0],p[1]);g.closePath();g.fillStyle=rgba(C,a);g.shadowColor=rgba(C,.35);g.shadowBlur=3*DPR;g.fill();g.restore()}
function bez(p0,p1,p2,p3,n=16){const o=[];for(let i=0;i<=n;i++){const t=i/n,m=1-t;o.push([m*m*m*p0[0]+3*m*m*t*p1[0]+3*m*t*t*p2[0]+t*t*t*p3[0],m*m*m*p0[1]+3*m*m*t*p1[1]+3*m*t*t*p2[1]+t*t*t*p3[1]])}return o}
function petal(len,wid){const L=[],Rr=[];for(let i=0;i<=18;i++){const t=i/18;const b=wid*Math.pow(Math.sin(Math.PI*Math.min(1,t*1.04)),.8)*(1-.3*t);L.push([t*len,b]);Rr.push([t*len,-b])}return L.concat(Rr.reverse())}
function xf(pts,x,y,an){const c=Math.cos(an),s=Math.sin(an);return pts.map(p=>[x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c])}
const MP=(P,pts)=>pts.map(p=>P(p[0],p[1]));

function lotus(g,P,u,w,s,dir,lw){
  [[-1.2,.6,.24],[1.2,.6,.24],[-.6,.84,.3],[.6,.84,.3],[0,1,.34]].forEach(([o,lf,wf],i)=>{const pts=MP(P,xf(petal(s*lf,s*wf),u,w,dir+o));wash(g,pts,i===4?.6:.45,'f');ink(g,pts.concat([pts[0]]),lw)});
  const v=MP(P,xf([[s*.15,0],[s*.75,0]],u,w,dir));ink(g,v,lw*.7);
  const cal=[];for(let i=0;i<=10;i++){const a=dir+Math.PI+(-1+i/5)*.9;cal.push([u+Math.cos(a)*s*.2,w+Math.sin(a)*s*.2])}ink(g,MP(P,cal),lw);
}
function leaf(g,P,u,w,len,an,lw){const pts=MP(P,xf(petal(len,len*.26),u,w,an));wash(g,pts,.5,'l');ink(g,pts.concat([pts[0]]),lw);ink(g,MP(P,xf([[0,0],[len*.8,0]],u,w,an)),lw*.6)}
function spiral(g,P,u,w,r,a0,sg,lw){const pts=[];for(let t=0;t<=2.6*Math.PI;t+=.15){const rr=r*(1-t/(2.9*Math.PI));pts.push([u+rr*Math.cos(a0+sg*t),w+rr*Math.sin(a0+sg*t)])}ink(g,MP(P,pts),lw)}
function bandLine(g,P,L,w,lw){const pts=[];for(let u=0;u<=L+.1;u+=Math.max(2,L/400))pts.push([u,w]);ink(g,MP(P,pts),lw,.9)}
function huiwen(g,P,L,h){const s=h*.72,n=Math.max(4,Math.floor(L/(s*1.3))),sp=L/n,lw=h*.075;
  const G=[[0,1],[0,0],[1,0],[1,.78],[.22,.78],[.22,.22],[.78,.22],[.78,.56],[.46,.56]];
  for(let i=0;i<n;i++){const u0=i*sp+(sp-s)/2,w0=(h-s)/2;ink(g,MP(P,G.map(p=>[u0+p[0]*s,w0+p[1]*s])),lw);ink(g,MP(P,[[u0,w0+s],[u0+sp,w0+s]]),lw*.8)}}
function lianban(g,P,L,h,up){const n=Math.max(4,Math.round(L/(h*.78))),pw=L/n,d=up?-1:1,wb=up?h*.97:h*.03,wt=up?h*.07:h*.93,lw=h*.04;
  for(let i=0;i<n;i++){const u0=i*pw;
    const o=bez([u0+pw*.04,wb],[u0,wb+d*h*.55],[u0+pw*.3,wt-d*h*.14],[u0+pw*.5,wt]).concat(bez([u0+pw*.5,wt],[u0+pw*.7,wt-d*h*.14],[u0+pw,wb+d*h*.55],[u0+pw*.96,wb]).slice(1));
    ink(g,MP(P,o),lw);const cx=u0+pw/2;const inn=o.map(p=>[cx+(p[0]-cx)*.68,wb+(p[1]-wb)*.72]);wash(g,MP(P,inn),.22,'b');ink(g,MP(P,inn),lw*.7);
    const dr=MP(P,xf(petal(h*.3,h*.08),cx,wb+d*h*.06,up?-Math.PI/2:Math.PI/2));wash(g,dr,.6)}}
function haishui(g,P,L,h){const ws=h*.36,lw=h*.03;for(let r=0;r<3;r++){const w=h*(.34+.28*r);for(let u=-(r%2)*ws/2;u<L;u+=ws){const pts=[];for(let f=0;f<=Math.PI;f+=.2)pts.push([u+ws*(1-Math.cos(f))/2,w-ws*.42*Math.sin(f)]);ink(g,MP(P,pts),lw,.8)}}}
function chanzhi0(g,P,L,h){
  const n=Math.max(2,Math.round(L/(h*2.1))),lam=L/n,A=h*.25,mid=h*.5,lw=h*.034;
  const vine=[];for(let u=0;u<=L+.1;u+=Math.max(2,L/360))vine.push([u,mid+A*Math.sin(2*Math.PI*u/lam)]);ink(g,MP(P,vine),lw);
  for(let k=0;k<2*n;k++){const uk=lam/4+k*lam/2,even=k%2===0,vw=mid+(even?A:-A),s=h*.24;
    const bw=even?mid+A*.15:mid-A*.15,dir=even?-Math.PI/2:Math.PI/2;
    ink(g,MP(P,bez([uk-lam*.06,vw-(even?2:-2)],[uk-lam*.02,(vw+bw)/2],[uk+lam*.02,bw+(even?6:-6)],[uk,bw])),lw*.8);
    (FLOWERF||lotus)(g,P,uk,bw,s,dir,lw*.75);
    [-1,1].forEach(sd=>{const lu=uk+sd*lam*.17,lv=mid+A*Math.sin(2*Math.PI*lu/lam);leaf(g,P,lu,lv,h*.15,(even?Math.PI/2:-Math.PI/2)-sd*(even?.95:-.95)*-1,lw*.7)});
    const zu=uk+lam/4;spiral(g,P,zu+lam*.04,mid+(even?-1:1)*h*.13,h*.07,0,even?1:-1,lw*.6);
  }}

// ================= 器物定义 =================
const W0=[250,250,246],CB=[70,110,170],CC=[205,160,95],CG=[80,80,82];
// ---- 3.0：材质/色板/外观状态 ----
var KAI='"STKaiti","KaiTi","Kaiti SC","楷体",serif',SONG='"Songti SC","STSong","SimSun","Noto Serif SC","Noto Serif CJK SC",serif';
var PALS={
 w:{s:[250,250,246],p:[[70,110,170],[205,160,95],[80,80,82]],n:['青　料','赭　石','墨　灰'],k:.25},
 qing:{s:[238,240,228],p:[[70,150,135],[200,180,100],[90,95,100]],n:['翠　青','米　黄','墨　灰'],k:.5},
 hei:{s:[120,95,70],p:[[18,15,12],[150,75,30],[150,150,160]],n:['乌　金','酱　褐','银　灰'],k:.85},
 hong:{s:[235,225,215],p:[[165,22,28],[95,30,70],[35,25,25]],n:['铜　红','茄　紫','墨　色'],k:.8},
 lan:{s:[235,238,245],p:[[25,50,140],[90,40,110],[30,30,40]],n:['钴　蓝','青　紫','墨　色'],k:.8},
 huang:{s:[245,240,225],p:[[235,185,40],[200,120,40],[90,95,90]],n:['铁　黄','赭　石','墨　灰'],k:.7},
 lv:{s:[235,240,230],p:[[40,140,110],[60,120,170],[60,60,50]],n:['铜　绿','孔雀蓝','墨　色'],k:.7},
 tao:{s:[225,195,165],p:[[190,90,50],[120,80,50],[40,35,30]],n:['赭　红','土　褐','墨　色'],k:.6},
 zisha:{s:[200,160,130],p:[[125,60,45],[175,120,70],[40,30,25]],n:['紫　泥','段　泥','墨　色'],k:.7},
 tong:{s:[160,150,118],p:[[60,125,95],[150,85,45],[35,38,32]],n:['石　绿','赭　石','墨　色'],k:.8},
 zhi:{s:[244,238,222],p:[[175,115,60],[215,175,60],[40,38,35]],n:['赭　石','藤　黄','淡　墨'],k:.5},
 hongzhi:{s:[236,206,190],p:[[195,30,28],[150,22,55],[40,30,30]],n:['朱　砂','胭　脂','墨　色'],k:.85},
 mo:{s:[225,220,210],p:[[22,22,24],[110,90,70],[120,120,125]],n:['浓　墨','赭　石','淡　墨'],k:1},
 bi:{s:[220,190,150],p:[[190,95,60],[60,130,120],[60,50,40]],n:['土　红','石　绿','墨　色'],k:.6}
};
var MIX=PALS.w,PAL=null,INK={rust:1,glow:1,a:1,emb:null},FLOWERF=null;
var SURF0={dirt:[[110,86,58],[140,118,84]],film:[120,98,70,.42],edge:[214,212,204],body:[250,249,243]};
var SURFS={ci:SURF0,
 tong:{dirt:[[96,118,74],[150,122,82]],film:[108,118,84,.5],edge:[118,102,78],body:[150,128,92]},
 hua:{dirt:[[128,100,58],[96,76,46]],film:[150,124,78,.3],edge:[236,229,212],body:[242,236,220]},
 shu:{dirt:[[128,100,58],[96,76,46]],film:[150,124,78,.3],edge:[236,229,212],body:[242,236,220]}};
var SURF=SURF0;

function glazeOf(b,c,gg){const m=MIX,o=m.s.slice(),v=[b,c,gg];for(let i=0;i<3;i++){for(let j=0;j<3;j++)o[i]+=(m.p[j][i]-m.s[i])*v[j]*m.k;o[i]=clamp(o[i],0,255)}return o}
const LV=[
 {id:'bowl',name:'青花缠枝莲纹碗',era:'明代风格 · 民窑',type:'side',awF:.82,ahF:.44,HF:1.2,pieces:4,missing:false,rot:0,glaze:[.14,.06,.05],seed:1103,
  prof:[[.5,0],[.497,.04],[.48,.16],[.44,.32],[.38,.48],[.3,.62],[.21,.74],[.16,.8],[.15,.84],[.165,.9],[.172,.97],[.165,1]],
  bands:[['l',.025],['l',.045],['hw',.06,.15],['l',.165],['l',.18],['cz',.2,.58],['l',.6],['l',.615],['lb',.63,.8,1],['l',.86],['l',.875],['l',.95]],
  client:'林奶奶',from:'城南 · 林奶奶',
  story:'这只碗是我出嫁时娘家陪送的，跟了我五十多年。去年搬家，一不留神摔成了四瓣。不求它值钱，只想它还能摆回柜子里。',
  reply:{old:'林奶奶捧着碗看了很久，指尖顺着碗沿摸了一圈：“跟原来一模一样，像没摔过。”',gold:'林奶奶看着那几道金线笑了：“摔过一回，倒更像我们俩了。”'},
  note:'青花是用含钴的颜料在瓷胎上绘画，再罩上透明釉，高温一次烧成。钴料堆积的地方会烧出深色斑点，俗称“铁锈斑”，是老青花常见的特征。'},
 {id:'plate',name:'青花海水莲纹盘',era:'清代风格 · 民窑',type:'plate',awF:.8,ahF:.8,HF:1.34,pieces:7,missing:true,rot:1.6,glaze:[.32,0,.1],seed:2207,
  bands:[['l',.985],['hs',.96,.8],['l',.79],['l',.775],['cz',.76,.5],['l',.485],['l',.47],['med']],
  client:'周老板',from:'老街茶馆 · 周老板',
  story:'茶馆传了三代的果盘，上礼拜被店里的猫从柜台上碰了下来。碎了好几片，有一块怎么也找不着，怕是扫进了簸箕。',
  reply:{old:'周老板把盘子摆回柜台，退后两步看：“远看一点都瞧不出来，近看才知道补过。这手艺，讲究。”',gold:'周老板眯着眼看那块金色的补片：“这下好了，以后客人进门，第一眼先看这盘子。”'},
  note:'文物修复讲究“可识别原则”：补上去的部分远看要和原件协调，近看又要能分辨出哪里是补的，既尊重原物，也不作假。'},
 {id:'vase',name:'青花缠枝莲纹梅瓶',era:'元明风格 · 馆藏',type:'side',awF:.56,ahF:.9,HF:1.46,pieces:9,missing:true,rot:3.14,glaze:[.06,.28,.12],seed:3301,
  prof:[[.085,0],[.1,.02],[.09,.045],[.095,.06],[.2,.085],[.34,.14],[.44,.22],[.49,.33],[.49,.45],[.45,.58],[.38,.71],[.31,.83],[.275,.92],[.27,.96],[.285,1]],
  bands:[['l',.05],['lb',.1,.27,0],['l',.285],['l',.3],['cz',.32,.7],['l',.715],['l',.73],['lb',.75,.93,1],['l',.955],['l',.97]],
  client:'沈馆长',from:'市博物馆 · 沈馆长',
  story:'库房清点时发现一件梅瓶，碎成了好几片，还缺了一块。下个月就要进新展厅的展柜，馆里的老师傅都说，这活儿交给你放心。',
  reply:{old:'沈馆长打着手电看了半晌：“补配的地方远看浑然一体，近看又有分寸。可以进展柜了。”',gold:'沈馆长沉默了一会儿：“金缮不是掩盖，是把它经历过的事也一并留下。我想观众会喜欢。”'},
  note:'梅瓶小口、丰肩、瘦底，据说因瓶口小，只容插一枝梅花而得名。金缮起源于日本，用大漆粘合碎片，再在漆上敷金粉，让裂痕成为器物的一部分。'}
];

// 画器物：返回 {c:art, shade, path, aw, ah, strokes}
function makeArt0(lv,aw){
  const ah=Math.round(aw*lv.ahF/lv.awF);aw=Math.round(aw);
  const art=mk(aw,ah),g=art.getContext('2d'),shade=mk(aw,ah),sg=shade.getContext('2d');
  let poly;
  if(lv.type==='plate'){poly=[];const Rr=aw/2;for(let i=0;i<200;i++){const a=i/200*Math.PI*2;poly.push([Rr+Math.cos(a)*Rr*.995,Rr+Math.sin(a)*Rr*.995])}}
  else{const right=catmull(lv.prof.map(p=>[aw/2+p[0]*aw,p[1]*ah]),10);poly=right.concat(right.slice().reverse().map(p=>[aw-p[0],p[1]]))}
  const path=new Path2D();path.moveTo(poly[0][0],poly[0][1]);poly.forEach(p=>path.lineTo(p[0],p[1]));path.closePath();
  const base=glazeOf(...lv.glaze);
  g.save();g.clip(path);g.fillStyle=rgba(base);g.fillRect(0,0,aw,ah);
  // 棕眼与釉面微粒
  const r=mulberry32(lv.seed+aw);for(let i=0;i<aw*.3;i++){g.fillStyle=`rgba(120,110,90,${r()*.12})`;g.beginPath();g.arc(r()*aw,r()*ah,r()*1.1*DPR,0,7);g.fill()}
  const strokes=[];REC=strokes;
  drawBands(g,lv,aw,ah);
  REC=null;g.restore();
  // 光影
  sg.save();sg.clip(path);
  if(lv.type==='plate'){const Rr=aw/2;
    let gr=sg.createRadialGradient(Rr*.7,Rr*.6,Rr*.05,Rr,Rr,Rr);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(.86,'rgba(40,55,70,.05)');gr.addColorStop(.93,'rgba(40,55,70,.2)');gr.addColorStop(.97,'rgba(255,255,255,.25)');gr.addColorStop(1,'rgba(40,55,70,.35)');
    sg.fillStyle=gr;sg.fillRect(0,0,aw,ah);
    gr=sg.createRadialGradient(Rr,Rr,Rr*.44,Rr,Rr,Rr*.52);gr.addColorStop(0,'rgba(40,55,70,0)');gr.addColorStop(.5,'rgba(40,55,70,.12)');gr.addColorStop(1,'rgba(40,55,70,0)');sg.fillStyle=gr;sg.fillRect(0,0,aw,ah);
    sg.fillStyle='rgba(255,255,255,.5)';sg.beginPath();sg.ellipse(Rr*.62,Rr*.5,Rr*.16,Rr*.05,-.6,0,7);sg.filter='blur(6px)';sg.fill();sg.filter='none';
  }else{
    let gr=sg.createLinearGradient(0,0,aw,0);[[0,'rgba(30,40,55,.42)'],[.1,'rgba(30,40,55,.16)'],[.27,'rgba(255,255,255,0)'],[.33,'rgba(255,255,255,.55)'],[.38,'rgba(255,255,255,.05)'],[.45,'rgba(255,255,255,0)'],[.72,'rgba(30,40,55,.05)'],[.9,'rgba(30,40,55,.25)'],[.95,'rgba(255,255,255,.08)'],[1,'rgba(30,40,55,.45)']].forEach(s=>gr.addColorStop(s[0],s[1]));
    sg.fillStyle=gr;sg.fillRect(0,0,aw,ah);
    gr=sg.createLinearGradient(0,0,0,ah);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(.75,'rgba(255,255,255,0)');gr.addColorStop(.9,'rgba(60,90,130,.12)');gr.addColorStop(1,'rgba(30,40,55,.25)');sg.fillStyle=gr;sg.fillRect(0,0,aw,ah);
  }
  sg.restore();
  g.drawImage(shade,0,0);
  // 釉边
  g.save();g.strokeStyle='rgba(40,50,60,.25)';g.lineWidth=1*DPR;g.stroke(path);g.restore();
  return{c:art,shade,path,poly,aw,ah,strokes,base};
}
function catmull(pts,seg){const out=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
  for(let t=0;t<seg;t++){const s=t/seg,s2=s*s,s3=s2*s;const f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*s+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*s2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*s3);out.push([f(0),f(1)])}}
  out.push(pts[pts.length-1]);return out}
function drawBands(g,lv,aw,ah){
  for(const b of lv.bands){
    if(lv.type==='plate'||lv.type==='lobed'){const Rr=aw/2,cx=Rr,cy=Rr;if(MED[b[0]]){MED[b[0]](g,cx,cy,Rr,b);continue}
      if(b[0]==='med'){const P=(u,w)=>[u,w];const s=Rr*.26,lw=Rr*.012;
        [[-1,.5],[1,.5]].forEach(([sd])=>{ink(g,bez([cx,cy+Rr*.3],[cx+sd*Rr*.05,cy+Rr*.2],[cx+sd*Rr*.2,cy+Rr*.18],[cx+sd*Rr*.26,cy+Rr*.05]),lw);leaf(g,P,cx+sd*Rr*.26,cy+Rr*.05,Rr*.15,-Math.PI/2+sd*.5,lw*.8);
          leaf(g,P,cx+sd*Rr*.06,cy+Rr*.24,Rr*.17,Math.PI/2+sd*1.1,lw*.8);spiral(g,P,cx+sd*Rr*.3,cy+Rr*.22,Rr*.06,0,sd,lw*.7)});
        ink(g,[[cx,cy+Rr*.36],[cx,cy+Rr*.14]],lw);lotus(g,P,cx,cy+Rr*.12,s,-Math.PI/2,lw);continue}
      const r1=(b[0]==='l'?b[1]:b[1])*Rr,r0=(b[0]==='l'?b[1]:b[2])*Rr,L=2*Math.PI*(r0+r1)/2,h=Math.max(1,r1-r0);
      const P=(u,w)=>{const th=u/L*Math.PI*2-Math.PI/2,rr=r1-w;return[cx+rr*Math.cos(th),cy+rr*Math.sin(th)]};
      if(b[0]==='l'){bandLine(g,P,L,0,Rr*.007);continue}
      if(b[0]==='hs')haishui(g,P,L,h);if(b[0]==='cz')chanzhi(g,P,L,h,b);if(b[0]==='lb')lianban(g,P,L,h,!!b[3]);if(b[0]==='hw')huiwen(g,P,L,h);if(BAND[b[0]])BAND[b[0]](g,P,L,h,b);
    }else{
      if(b[0]==='l'){const P=(u,w)=>[u,b[1]*ah+w];bandLine(g,P,aw,0,ah*.004+aw*.0025);continue}
      const y0=b[1]*ah,h=(b[2]-b[1])*ah,P=(u,w)=>[u,y0+w];
      if(b[0]==='hw')huiwen(g,P,aw,h);if(b[0]==='cz')chanzhi(g,P,aw,h,b);if(b[0]==='lb')lianban(g,P,aw,h,!!b[3]);if(b[0]==='hs')haishui(g,P,aw,h);if(BAND[b[0]])BAND[b[0]](g,P,aw,h,b);
    }
  }
}

// ================= 碎片 =================
function fracture(lv,A){
  const {aw,ah}=A,r=mulberry32(lv.seed*31+aw),n=lv.pieces+(lv.missing?1:0);
  const m=mk(aw,ah),mc=m.getContext('2d');mc.fill(A.path);const ma=mc.getImageData(0,0,aw,ah).data;
  const inside=(x,y)=>x>=0&&y>=0&&x<aw&&y<ah&&ma[((y|0)*aw+(x|0))*4+3]>128;
  let area=0;for(let i=3;i<ma.length;i+=16)if(ma[i]>128)area+=4;
  const sp=Math.sqrt(area/n)*.62;const seeds=[];let tries=0;
  while(seeds.length<n&&tries<5000){tries++;const x=r()*aw,y=r()*ah;if(!inside(x,y))continue;if(seeds.every(s=>Math.hypot(s[0]-x,s[1]-y)>sp*(tries>3000?.6:1)))seeds.push([x,y])}
  const lab=new Int16Array(aw*ah).fill(-1),s1=lv.seed+5,s2=lv.seed+9,A1=Math.sqrt(area/n)*.2,A2=Math.sqrt(area/n)*.018,f1=1/(Math.sqrt(area/n)*.7),f2=1/(11*DPR);
  for(let y=0;y<ah;y++)for(let x=0;x<aw;x++){const i=y*aw+x;if(ma[i*4+3]<128)continue;
    const wx=x+A1*(fbm(s1,x*f1,y*f1)-.5)*2+A2*(vnoise(s2,x*f2,y*f2)-.5)*2,wy=y+A1*(fbm(s1+50,x*f1,y*f1)-.5)*2+A2*(vnoise(s2+50,x*f2,y*f2)-.5)*2;
    let best=0,bd=1e18;for(let k=0;k<seeds.length;k++){const dx=wx-seeds[k][0],dy=wy-seeds[k][1],d=dx*dx+dy*dy;if(d<bd){bd=d;best=k}}lab[i]=best}
  // 每块面积、笔画点
  const cnt=new Array(seeds.length).fill(0),sc=new Array(seeds.length).fill(0);for(let i=0;i<lab.length;i++)if(lab[i]>=0)cnt[lab[i]]++;
  const allPts=[].concat(...A.strokes);for(const p of allPts){const l=lab[(p[1]|0)*aw+(p[0]|0)];if(l>=0)sc[l]++}
  let missing=-1;if(lv.missing){const mean=area/seeds.length;let bs=-1;for(let k=0;k<seeds.length;k++){if(cnt[k]<mean*.5||cnt[k]>mean*1.5)continue;
      // 不要贴着器物最外缘太多
      if(sc[k]>bs){bs=sc[k];missing=k}}if(missing<0)missing=0}
  const src=A.c.getContext('2d').getImageData(0,0,aw,ah).data;
  const shards=[];const body=SURF.body;
  for(let k=0;k<seeds.length;k++){if(k===missing)continue;let x0=aw,y0=ah,x1=0,y1=0,sx=0,sy=0,c=0;
    for(let y=0;y<ah;y++)for(let x=0;x<aw;x++)if(lab[y*aw+x]===k){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;sx+=x;sy+=y;c++}
    if(!c)continue;const bw=x1-x0+1,bh=y1-y0+1,cv=mk(bw,bh),cx=cv.getContext('2d'),id=cx.createImageData(bw,bh),d=id.data;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*aw+x;if(lab[i]!==k)continue;const o=((y-y0)*bw+(x-x0))*4;let col=[src[i*4],src[i*4+1],src[i*4+2]];
      let e=0;for(const [dx,dy,v] of [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[2,0,2],[-2,0,2],[0,2,2],[0,-2,2],[3,0,3],[-3,0,3],[0,3,3],[0,-3,3]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=aw||yy>=ah)continue;const l=lab[yy*aw+xx];if(l>=0&&l!==k){if(!e||v<e)e=v}}
      if(e===1)col=mixc(col,SURF.edge,.6);else if(e===2)col=mixc(col,body,.85);else if(e===3)col=mixc(col,body,.4);
      d[o]=col[0];d[o+1]=col[1];d[o+2]=col[2];d[o+3]=255}
    cx.putImageData(id,0,0);
    const alpha=new Uint8Array(bw*bh);for(let i=0;i<bw*bh;i++)alpha[i]=d[i*4+3];
    // 泥垢
    const dirt=mk(bw,bh),dx=dirt.getContext('2d');for(let j=0;j<Math.max(8,bw*bh/(900*DPR*DPR));j++){const px=r()*bw,py=r()*bh,rr=(8+r()*26)*DPR;const gr=dx.createRadialGradient(px,py,0,px,py,rr);const col=r()<.5?SURF.dirt[0]:SURF.dirt[1];gr.addColorStop(0,rgba(col,.75+r()*.2));gr.addColorStop(1,rgba(col,0));dx.fillStyle=gr;dx.fillRect(px-rr,py-rr,rr*2,rr*2)}
    dx.fillStyle=rgba(SURF.film,SURF.film[3]);dx.fillRect(0,0,bw,bh);for(let j=0;j<bw*bh/(60*DPR*DPR);j++){dx.fillStyle=`rgba(${70+r()*60|0},${55+r()*40|0},${35+r()*30|0},${r()*.6})`;dx.fillRect(r()*bw,r()*bh,DPR*(1+r()*2),DPR*(1+r()*2))}
    dx.globalCompositeOperation='destination-in';dx.drawImage(cv,0,0);
    const dirt0=mk(bw,bh);dirt0.getContext('2d').drawImage(dirt,0,0);
    let maxd=0;for(let y=0;y<bh;y+=2)for(let x=0;x<bw;x+=2)if(alpha[y*bw+x])maxd=Math.max(maxd,Math.hypot(x+x0-sx/c,y+y0-sy/c));
    shards.push({k,cv,alpha,bw,bh,bx:x0,by:y0,cx:sx/c,cy:sy/c,rad:maxd,dirt,dirt0,dirtN:0,x:0,y:0,a:0,snapped:false});
  }
  // 裂缝线、导引点
  const crack=mk(aw,ah),ck=crack.getContext('2d'),cid=ck.createImageData(aw,ah),cd=cid.data;const guide=[];const seen=new Set(),gs=Math.round(5*DPR);
  for(let y=0;y<ah-1;y++)for(let x=0;x<aw-1;x++){const l=lab[y*aw+x];if(l<0)continue;const lr=lab[y*aw+x+1],ld=lab[(y+1)*aw+x];
    if((lr>=0&&lr!==l)||(ld>=0&&ld!==l)){const o=(y*aw+x)*4;cd[o]=58;cd[o+1]=56;cd[o+2]=60;cd[o+3]=200;const key=((x/gs)|0)+','+((y/gs)|0);if(!seen.has(key)){seen.add(key);guide.push([x+.5,y+.5])}}}
  ck.putImageData(cid,0,0);
  // 缺失区域
  let mask=null,holeGuide=[];
  if(missing>=0){mask=mk(aw,ah);const mx=mask.getContext('2d'),mid=mx.createImageData(aw,ah),md=mid.data;for(let i=0;i<lab.length;i++)if(lab[i]===missing)md[i*4+3]=255;mx.putImageData(mid,0,0);
    // 稍微扩一点，盖住边
    const m2=mk(aw,ah),m2x=m2.getContext('2d');for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])m2x.drawImage(mask,dx*DPR,dy*DPR);mask=m2;
    for(const s of A.strokes){let seg=[];for(const p of s){const l=lab[(p[1]|0)*aw+(p[0]|0)];if(l===missing)seg.push(p);else{if(seg.length>1)holeGuide.push(seg);seg=[]}}if(seg.length>1)holeGuide.push(seg)}}
  const broken=mk(aw,ah),bx=broken.getContext('2d');bx.drawImage(A.c,0,0);if(mask){bx.globalCompositeOperation='destination-out';bx.drawImage(mask,0,0)}
  return{shards,lab,crack,guide,mask,holeGuide,broken,missing};
}

// ================= 屏幕切换 =================
function go(fromEl,toEl,cb){keepScreen(!!(toEl&&toEl.id==='sGame'));const ink=$('ink');ink.classList.add('on');setTimeout(()=>{fromEl&&fromEl.classList.add('hidden');toEl&&toEl.classList.remove('hidden');window.scrollTo(0,0);cb&&cb();setTimeout(()=>ink.classList.remove('on'),60)},470)}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('.modal').classList.add('hidden'));

// ================= 标题 =================
function titleDeco(){[$('titleDeco1'),$('titleDeco2')].forEach(c=>{const w=Math.min(480,window.innerWidth)*DPR,h=Math.round(w*.26);c.width=w;c.height=h;c.style.height=h/DPR+'px';const g=c.getContext('2d');
  g.globalAlpha=.85;const P=(u,ww)=>[u,h*.08+ww];chanzhi(g,P,w,h*.62);bandLine(g,(u,ww)=>[u,h*.04+ww],w,0,1.2*DPR);bandLine(g,(u,ww)=>[u,h*.76+ww],w,0,1*DPR)})}
function titleSeal(){const c=$('tSeal'),g=c.getContext('2d');g.clearRect(0,0,120,120);drawSeal(g,60,60,96,'修复','bai',-.05)}
titleDeco();titleSeal();avoidTopButtons();(async()=>{await loadSV();document.querySelectorAll('#btnMute1,#btnMute2').forEach(b=>{b.textContent=SV.mute?'✕':'♪';b.style.opacity=SV.mute?.5:1});$('inName').value=SV.name||'';await readSnapshot()})();
$('btnEnter').onclick=()=>{SV.name=$('inName').value.trim();save();ac();phrase([5,6,8,9,10],.22);go($('sTitle'),$('sShelf'),()=>{renderShelf();if(PENDING_CH){const c=PENDING_CH;PENDING_CH=null;setTimeout(()=>openChallenge(c),400)}})};

// ================= 多宝阁 =================
function renderShelf0(){
  try{renderDaily()}catch(e){console.log(e)}
  const sh=$('shelf');sh.innerHTML='';const order=[2,0,1];// 梅瓶高格，碗、盘
  order.forEach(li=>{const lv=LV[li],done=SV.done[lv.id],unlocked=li===0||SV.done[LV[li-1].id];
    const el=document.createElement('div');el.className='niche'+(li===2?' tall':'')+(unlocked?'':' lock');
    const cv=document.createElement('canvas');el.appendChild(cv);
    el.insertAdjacentHTML('beforeend',`<div class="nm">${unlocked?lv.name:'？？？'}</div><span class="st">${done?'已修':unlocked?'待修':'未至'}</span>`);
    if(done){const sc=document.createElement('canvas');sc.className='mini';sc.width=sc.height=60;drawSeal(sc.getContext('2d'),30,30,46,done.seal,'zhu',-.1);el.appendChild(sc)}
    el.onclick=()=>{if(!unlocked){toast('先修好前一件，才有新的委托上门');return}openLetter(li)};
    sh.appendChild(el);
    requestAnimationFrame(()=>drawThumb(cv,lv,done,unlocked));
  });
  const n=Object.keys(SV.done).length;$('shelfSub').textContent=n>=3?'今日委托已全部完成':'今日有委托上门';
  $('shelfNote').innerHTML=`已修复 ${n} / 3<br>${n>=3?'更多珍品，下卷再会':'点一格，看看是谁的委托'}`;
}
function drawThumb(cv,lv,done,unlocked){
  const W=cv.clientWidth*DPR,H=cv.clientHeight*DPR;if(W<10||H<10)return;cv.width=W;cv.height=H;const g=cv.getContext('2d');
  if(done&&SV.thumbs[lv.id]){const im=new Image();im.onload=()=>{const s=Math.min(W*.9/im.width,H*.92/im.height);g.drawImage(im,(W-im.width*s)/2,H-im.height*s-H*.02,im.width*s,im.height*s)};im.src=SV.thumbs[lv.id];return}
  const aw=Math.min(W*.86,H*.9*lv.awF/lv.ahF);const A=makeArt(lv,aw);const x0=(W-A.aw)/2,y0=H-A.ah-H*.03;
  g.save();g.shadowColor='rgba(60,35,15,.4)';g.shadowBlur=10*DPR;g.shadowOffsetY=4*DPR;
  if(!unlocked){g.globalAlpha=.85;g.drawImage(A.c,x0,y0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(60,45,30,.92)';g.fillRect(0,0,W,H)}
  else{g.drawImage(A.c,x0,y0);if(!done){g.shadowColor='transparent';const r=mulberry32(lv.seed);g.strokeStyle='rgba(40,30,20,.75)';g.lineWidth=1.2*DPR;
    for(let i=0;i<4;i++){g.beginPath();let x=x0+A.aw*(.2+r()*.6),y=y0+A.ah*(r()*.3);g.moveTo(x,y);for(let j=0;j<8;j++){x+=(r()-.5)*A.aw*.12;y+=A.ah*.1;g.lineTo(x,y)}g.stroke()}
    g.globalCompositeOperation='source-atop';g.fillStyle='rgba(120,95,60,.28)';g.fillRect(0,0,W,H)}}
  g.restore();
}
let pendingLv=0,PENDING_FN=null;
function openLetter(li){const lv=LV[li];pendingLv=li;PENDING_FN=()=>startLevel(li,{kind:'story',li});$('lAccept').textContent='接下委托';$('lTitle').textContent='委托函';$('lFrom').textContent=lv.from;$('lBody').textContent=lv.story;
  $('lItem').innerHTML=`器物：<b>${lv.name}</b><br>年代：${lv.era}　·　碎片：${lv.pieces} 片${lv.missing?'，缺一块':''}`;
  $('mLetter').classList.remove('hidden');qin(SCALE[4],0,2,.08)}
$('lAccept').onclick=()=>{$('mLetter').classList.add('hidden');const fn=PENDING_FN;go($('sShelf'),$('sGame'),()=>fn&&fn())};

// ================= 游戏 =================
const gc=$('gc'),G=gc.getContext('2d');
let S=null,W=0,H=0;
const STEPN={clean:'清',assemble:'拼',choose:'择',mix:'调',paint:'绘',gild:'金',glue:'粘',finish:'成'};
let CTX={kind:'story'};
function startLevel(li,ctx){
  const lv=typeof li==='number'?LV[li]:li;CTX=ctx||{kind:'story',li};setLook(lv);$('gName').textContent=lv.name;$('loading').classList.remove('hidden');$('gPanel').innerHTML='';$('gInst').textContent='';
  const css=Math.max(280,$('sGame').clientWidth-32);DPR=Math.min(2,window.devicePixelRatio||1);W=Math.round(css*DPR);H=Math.round(W*lv.HF);gc.width=W;gc.height=H;gc.style.height=H/DPR+'px';
  setTimeout(()=>{
    setLook(lv);const A=makeArt(lv,W*lv.awF);const F=fracture(lv,A);
    const ox=(W-A.aw)/2,oy=(H-A.ah)/2;
    S={li,lv,A,F,ox,oy,step:'clean',flow:lv.noGold?['clean','assemble','finish']:['clean','assemble','choose','finish'],mode:null,sel:null,order:[],scores:{},mixv:[0,0,0],mixDone:false,
      paint:mk(A.aw,A.ah),paintPts:[],gold:mk(A.aw,A.ah),goldPts:[],fx:[],glueT:0,patchColor:null,hint:null};
    maskData=null;bench();scatter();$('loading').classList.add('hidden');setStep('clean');S.t0=performance.now();loop();
  },60);
}
let benchC=null;
function bench(){benchC=mk(W,H);const g=benchC.getContext('2d');g.fillStyle=g.createPattern(FELT,'repeat');g.save();g.scale(DPR,DPR);g.fillRect(0,0,W/DPR,H/DPR);g.restore();
  const v=g.createRadialGradient(W/2,H*.45,W*.2,W/2,H*.5,Math.max(W,H)*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=v;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(220,230,225,.07)';g.lineWidth=1;for(let x=W*.08;x<W;x+=W*.08){g.beginPath();g.moveTo(x,H*.97);g.lineTo(x,H*.985);g.stroke()}}
function scatter(){
  const sh=S.F.shards,lv=S.lv,r=mulberry32(lv.seed+77);const placed=[];
  const order=sh.slice().sort((a,b)=>b.rad-a.rad);
  for(const s of order){let best=null,bs=-1e9;const rr=s.rad*.8;
    for(let t=0;t<260;t++){const x=rr+r()*(W-2*rr),y=rr+r()*(H-2*rr);let sc=0;
      for(const q of placed){const d=Math.hypot(q.x-x,q.y-y)-(q.rr+rr)*.85;if(d<0)sc+=d*3}
      const tx=S.ox+s.cx,ty=S.oy+s.cy;if(Math.hypot(tx-x,ty-y)<W*.12)sc-=W;
      if(sc>bs){bs=sc;best=[x,y]}if(sc>=0&&t>40)break}
    s.x=best[0];s.y=best[1];placed.push({x:s.x,y:s.y,rr});
    s.a=lv.rot?(r()-.5)*2*lv.rot:0;if(lv.rot&&Math.abs(s.a)<.4)s.a+=s.a<0?-.5:.5;s.snapped=false;
    let n0=0;const d=s.dirt.getContext('2d').getImageData(0,0,s.bw,s.bh).data;for(let k=3;k<d.length;k+=32)if(d[k]>40)n0++;s.dirtN=n0}
  S.order=sh.slice();
}
function setStep(st){
  S.step=st;S.sel=null;
  const flow=S.flow,si=flow.indexOf(st);
  $('steps').innerHTML=flow.map((f,i)=>`<i class="${i<si?'done':i===si?'cur':''}">${STEPN[f]}</i>`).join('<b></b>');
  const inst={clean:S.lv.cleanTxt||'用指尖轻刷碎片，拂去上面的泥垢。',assemble:S.lv.rot?'把碎片拖回原位，靠近时会自动吸附。点选碎片后拖动 ↻ 旋转，也可以双指旋转。':'把碎片拖回原位，靠近时会自动吸附。',
    choose:'碎片都已归位。用哪种方式修它？',mix:'调配补料，让补上的这块和'+(S.lv.mixLbl||'周围釉色').replace('周围','周围的')+'一致。',paint:S.lv.paintTxt||'沿着淡淡的虚线，补绘缺失的青花纹样。',gild:'用金漆沿着裂缝描一遍，让伤痕变成金线。',glue:S.lv.glueTxt||'上胶粘合，静待片刻……'}[st]||'';
  $('gInst').textContent=inst;panel();draw();
}
// ---------- 面板 ----------
function panel(){
  const p=$('gPanel'),st=S.step;
  if(st==='clean'){p.innerHTML=`<div class="plabel"><span>清理进度</span><span id="cPct">0%</span></div><div class="prog"><div id="cBar"></div></div>
    <div class="btns"><button class="bt pri" id="cDone" disabled>清理完毕</button></div>`;$('cDone').onclick=()=>{S.scores.clean=Math.round(cleanPct()*100);autoClean();setStep('assemble')}}
  else if(st==='assemble'){p.innerHTML=`<div class="plabel"><span>归位</span><span id="aCnt"></span></div><div class="prog"><div id="aBar"></div></div>
    <div class="btns"><button class="bt" id="aHint">提示一片</button>${S.lv.rot?'<button class="bt" id="aRot">↻ 旋转选中</button>':''}</div>`;
    $('aHint').onclick=hintOne;if(S.lv.rot)$('aRot').onclick=()=>{if(!S.sel||S.sel.snapped)return toast('先点选一片碎片');S.sel.a+=Math.PI/4;trySnap(S.sel);draw()};updAsm()}
  else if(st==='choose'){const hasMiss=!!S.F.mask,hasPaint=hasMiss&&S.F.holeGuide.length>0;
    if(S.lv.noGold){S.mode='old';S.flow=['clean','assemble'].concat(hasMiss?(hasPaint?['mix','paint']:['mix']):['glue'],['finish']);setStep(hasMiss?'mix':'glue');if(!hasMiss)glue();return}
    p.innerHTML=`<div class="choose"><div class="opt" id="oOld"><div class="ic"><canvas width="120" height="108" id="icOld" style="width:60px;height:54px"></canvas></div><h4>修旧如旧</h4><p>${hasMiss?'调色补配缺块，补绘纹样。远看如初，近看可辨。':'细细粘合，裂痕若有若无，尽量不留痕迹。'}</p></div>
      <div class="opt" id="oGold"><div class="ic"><canvas width="120" height="108" id="icGold" style="width:60px;height:54px"></canvas></div><h4>金　缮</h4><p>以漆粘合，以金描缝${hasMiss?'，缺处补金':''}。让伤痕成为风景。</p></div></div>`;
    iconCups();$('oOld').onclick=()=>{S.mode='old';S.flow=['clean','assemble','choose'].concat(hasMiss?(hasPaint?['mix','paint']:['mix']):['glue'],['finish']);qin(SCALE[5]);setStep(hasMiss?'mix':'glue');if(!hasMiss)glue()};
    $('oGold').onclick=()=>{S.mode='gold';S.flow=['clean','assemble','choose','gild','finish'];qin(SCALE[7]);setStep('gild')}}
  else if(st==='mix'){const t=S.lv.glaze;
    p.innerHTML=`<div class="mixer"><div class="sw"><div><i id="swT"></i>${S.lv.mixLbl||'周围釉色'}</div><div style="font-size:18px;color:#bba">⇄</div><div><i id="swM"></i>调出的料</div></div>
      <div class="hint" id="mHint"></div>
      <div class="row"><span style="color:${rgba(MIX.p[0])}">${MIX.n[0]}</span><input type="range" min="0" max="100" value="0" id="m0"></div>
      <div class="row"><span style="color:${rgba(MIX.p[1])}">${MIX.n[1]}</span><input type="range" min="0" max="100" value="0" id="m1"></div>
      <div class="row"><span style="color:${rgba(MIX.p[2])}">${MIX.n[2]}</span><input type="range" min="0" max="100" value="0" id="m2"></div></div>
      <div class="btns"><button class="bt zhu" id="mGo">上　釉</button></div>`;
    const tg=glazeOf(...t);$('swT').style.background=rgba(tg);
    ['m0','m1','m2'].forEach((id,i)=>{const el=$(id);const vv=[0,0,0];vv[i]=1;const grad='linear-gradient(90deg,'+rgba(MIX.s)+','+rgba(glazeOf(...vv))+')';el.style.background=grad;
      el.oninput=()=>{S.mixv[i]=el.value/100;updMix();brush(1800,.015)}});
    $('mGo').onclick=()=>{const sc=mixScore();S.scores.mix=sc;S.patchColor=glazeOf(...S.mixv);ding();toast(sc>=90?'颜色几乎看不出差别':sc>=70?'颜色很接近了':'色差有点明显……');if(S.F.holeGuide.length)setStep('paint');else{S.scores.paint=null;glue(true)}};updMix()}
  else if(st==='paint'){p.innerHTML=`<div class="hint">在补块上用手指描出纹样（描出界外的会被擦掉）</div><div class="btns"><button class="bt" id="pClr">重　画</button><button class="bt pri" id="pDone">补绘完成</button></div>`;
    $('pClr').onclick=()=>{S.paint.getContext('2d').clearRect(0,0,S.A.aw,S.A.ah);S.paintPts=[];draw()};$('pDone').onclick=()=>{S.scores.paint=traceScore([].concat.apply([],S.F.holeGuide),S.paintPts,true);glue(true)}}
  else if(st==='gild'){p.innerHTML=`<div class="hint">顺着裂缝描金，描得越准越漂亮</div><div class="btns"><button class="bt" id="gClr">重　描</button><button class="bt zhu" id="gDone">${S.F.mask?'撒金粉 · 补缺':'描金完成'}</button></div>`;
    $('gClr').onclick=()=>{S.gold.getContext('2d').clearRect(0,0,S.A.aw,S.A.ah);S.goldPts=[];draw()};$('gDone').onclick=()=>{S.scores.gild=traceScore(S.F.guide,S.goldPts,false);goldFinish()}}
  else if(st==='glue'){p.innerHTML=`<div class="hint" style="margin-top:20px">……</div>`}
}
function iconCups(){[['icOld',0],['icGold',1]].forEach(([id,gold])=>{const c=$(id),g=c.getContext('2d');g.clearRect(0,0,120,108);
  g.beginPath();g.moveTo(14,30);g.quadraticCurveTo(22,96,60,96);g.quadraticCurveTo(98,96,106,30);g.closePath();g.fillStyle='#f4f4ef';g.fill();g.strokeStyle='rgba(40,50,60,.4)';g.lineWidth=2;g.stroke();
  g.strokeStyle='#1d3a8a';g.lineWidth=3;g.beginPath();for(let x=20;x<=100;x+=2)g.lineTo(x,52+8*Math.sin(x/9));g.stroke();
  g.strokeStyle=gold?'#d4a63f':'rgba(80,80,80,.35)';g.lineWidth=gold?4:1.5;g.beginPath();g.moveTo(48,30);g.lineTo(56,50);g.lineTo(50,66);g.lineTo(62,92);g.stroke();
  if(gold){g.fillStyle='rgba(255,240,190,.9)';g.beginPath();g.arc(56,50,2,0,7);g.fill()}})}

// ---------- 清理 ----------
function cleanPct(){let n0=0,n=0;for(const s of S.F.shards){n0+=s.dirtN;const d=s.dirt.getContext('2d').getImageData(0,0,s.bw,s.bh).data;for(let k=3;k<d.length;k+=32)if(d[k]>40)n++}return n0?1-n/n0:1}
function autoClean(){const t0=performance.now();S.fx.push({type:'fade',t0});S.F.shards.forEach(s=>{s.fadeDirt=true})}
function scrub(px,py){const br=W*.045*(1+.35*upl('brush'));S.F.shards.forEach(s=>{const l=toLocal(s,px,py);if(l[0]<-br||l[1]<-br||l[0]>s.bw+br||l[1]>s.bh+br)return;const d=s.dirt.getContext('2d');d.save();d.globalCompositeOperation='destination-out';
  const gr=d.createRadialGradient(l[0],l[1],0,l[0],l[1],br);gr.addColorStop(0,'rgba(0,0,0,.9)');gr.addColorStop(.6,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=gr;d.fillRect(l[0]-br,l[1]-br,br*2,br*2);d.restore();
  if(R()<.5)S.fx.push({type:'dust',x:px+(R()-.5)*br,y:py+(R()-.5)*br,vx:(R()-.5)*2*DPR,vy:-R()*1.5*DPR,t0:performance.now()})});brush()}
function toLocal(s,px,py){const dx=px-s.x,dy=py-s.y,c=Math.cos(-s.a),sn=Math.sin(-s.a);const lx=dx*c-dy*sn,ly=dx*sn+dy*c;return[lx+s.cx-s.bx,ly+s.cy-s.by]}
let cleanTick=0;
// ---------- 拼接 ----------
function hit(s,px,py){const l=toLocal(s,px,py),x=l[0]|0,y=l[1]|0;if(x<0||y<0||x>=s.bw||y>=s.bh)return false;
  for(const [dx,dy] of [[0,0],[6,0],[-6,0],[0,6],[0,-6]]){const xx=x+dx*DPR,yy=y+dy*DPR;if(xx>=0&&yy>=0&&xx<s.bw&&yy<s.bh&&s.alpha[yy*s.bw+xx]>40)return true}return false}
function handlePos(s){const hr=s.rad*.72+16*DPR,an=s.a-Math.PI/4;return[clamp(s.x+Math.cos(an)*hr,16*DPR,W-16*DPR),clamp(s.y+Math.sin(an)*hr,16*DPR,H-16*DPR)]}
function trySnap(s){const tx=S.ox+s.cx,ty=S.oy+s.cy;let da=((s.a%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI;
  if(Math.hypot(s.x-tx,s.y-ty)<W*.045*(1+.4*upl('clamp'))&&Math.abs(da)<.28*(1+.3*upl('clamp'))){s.snapped=true;S.fx.push({type:'snap',s,fx:s.x,fy:s.y,fa:da,t0:performance.now()});s.a=da;ding();vib('light');
    S.order.splice(S.order.indexOf(s),1);S.order.unshift(s);if(S.sel===s)S.sel=null;updAsm();
    if(S.F.shards.every(q=>q.snapped)){setTimeout(()=>{S.fx.push({type:'sweep',t0:performance.now()});phrase([4,5,7,8,9],.18)},300);setTimeout(()=>setStep('choose'),1700)}
    return true}return false}
function updAsm(){const n=S.F.shards.filter(s=>s.snapped).length,t=S.F.shards.length;if($('aCnt')){$('aCnt').textContent=n+' / '+t;$('aBar').style.width=n/t*100+'%'}}
function hintOne(){const s=S.F.shards.find(q=>!q.snapped);if(!s)return;S.hint={s,t0:performance.now()};S.sel=s;S.order.splice(S.order.indexOf(s),1);S.order.push(s);qin(SCALE[8],0,1.2,.06)}
// ---------- 调色 ----------
function mixScore(){const a=glazeOf(...S.mixv),b=glazeOf(...S.lv.glaze);const d=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);return Math.round(clamp(100-d*3.2/(1+.35*upl('pal')),0,100))}
function updMix(){const a=glazeOf(...S.mixv),t=S.lv.glaze,v=S.mixv;$('swM').style.background=rgba(a);
  const hs=[],nm=MIX.n.map(q=>q.replace(/[\s　]/g,''));for(let i=0;i<3;i++){if(v[i]<t[i]-.06)hs.push(nm[i]+'少了点');else if(v[i]>t[i]+.06)hs.push(nm[i]+'多了')}
  const sc=mixScore();$('mHint').textContent=sc>=95?'✓ 几乎一模一样':hs.length?hs.slice(0,2).join('，'):'已经很接近了';draw()}
// ---------- 描摹打分 ----------
function traceScore(guide,user,clipMask){if(!guide.length)return 100;const tol=S.A.aw*.022*(1+.3*upl('pen'));
  const pts=clipMask?user.filter(p=>inMask(p)):user;if(!pts.length)return 0;
  let cov=0;for(const g of guide){for(const p of pts){if(Math.abs(p[0]-g[0])<tol&&Math.abs(p[1]-g[1])<tol){cov++;break}}}
  let prec=0;for(const p of pts){for(const g of guide){if(Math.abs(p[0]-g[0])<tol*1.2&&Math.abs(p[1]-g[1])<tol*1.2){prec++;break}}}
  return Math.round(clamp((cov/guide.length)*78+(prec/pts.length)*22+4,0,100))}
let maskData=null;
function inMask(p){if(!S.F.mask)return false;if(!maskData)maskData=S.F.mask.getContext('2d').getImageData(0,0,S.A.aw,S.A.ah).data;const x=p[0]|0,y=p[1]|0;return x>=0&&y>=0&&x<S.A.aw&&y<S.A.ah&&maskData[(y*S.A.aw+x)*4+3]>100}
// ---------- 收尾 ----------
function glue(){S.step='glue';S.flow=S.flow.includes('glue')?S.flow:S.flow;$('gInst').textContent=S.lv.glueTxt||'上胶粘合，静待片刻……';panel();S.fx.push({type:'glue',t0:performance.now()});brush(900,.04);
  setTimeout(()=>{shimmer();finish()},1900)}
function goldFinish(){$('gInst').textContent=S.F.mask?'撒上金粉……':'金漆渐干……';$('gPanel').innerHTML='';S.fx.push({type:'goldin',t0:performance.now()});shimmer();
  for(let i=0;i<60;i++)S.fx.push({type:'spark',x:S.ox+S.A.aw*(.2+R()*.6),y:S.oy+S.A.ah*(.2+R()*.6),t0:performance.now()+R()*900});setTimeout(finish,2200)}

// ---------- 合成 ----------
function patchCanvas(color,withPaint){const A=S.A,c=mk(A.aw,A.ah),g=c.getContext('2d');g.drawImage(S.F.mask,0,0);g.globalCompositeOperation='source-in';g.fillStyle=rgba(color);g.fillRect(0,0,A.aw,A.ah);
  g.globalCompositeOperation='source-atop';if(withPaint)g.drawImage(S.paint,0,0);g.drawImage(A.shade,0,0);return c}
function goldPatch(){const A=S.A,c=mk(A.aw,A.ah),g=c.getContext('2d');g.drawImage(S.F.mask,0,0);g.globalCompositeOperation='source-in';g.fillStyle=g.createPattern(GOLD,'repeat');g.fillRect(0,0,A.aw,A.ah);
  g.globalCompositeOperation='source-atop';g.globalAlpha=.6;g.drawImage(A.shade,0,0);g.globalAlpha=1;
  // 边缘一圈暗漆
  const e=mk(A.aw,A.ah),ex=e.getContext('2d');ex.drawImage(S.F.mask,0,0);ex.globalCompositeOperation='source-in';ex.fillStyle='#6b4a14';ex.fillRect(0,0,A.aw,A.ah);
  const out=mk(A.aw,A.ah),o=out.getContext('2d');o.drawImage(e,-1.5*DPR,0);o.drawImage(e,1.5*DPR,0);o.drawImage(e,0,-1.5*DPR);o.drawImage(e,0,1.5*DPR);o.globalCompositeOperation='destination-out';o.drawImage(S.F.mask,0,0);
  g.globalCompositeOperation='source-over';g.drawImage(out,0,0);return c}
function afterImage(){const A=S.A,c=mk(A.aw,A.ah),g=c.getContext('2d');g.drawImage(S.F.broken,0,0);
  if(S.mode==='gold'){g.globalAlpha=.35;g.drawImage(S.F.crack,0,0);g.globalAlpha=1;const gl=mk(A.aw,A.ah),gx=gl.getContext('2d');gx.drawImage(S.gold,0,0);gx.globalCompositeOperation='destination-in';gx.fill(A.path);g.drawImage(gl,0,0);if(S.F.mask)g.drawImage(goldPatch(),0,0)}
  else{g.globalAlpha=.12;g.drawImage(S.F.crack,0,0);g.globalAlpha=1;if(S.F.mask)g.drawImage(patchCanvas(S.patchColor,true),0,0)}
  return c}
function beforeImage(){const A=S.A,pad=A.aw*.06,c=mk(A.aw+pad*2,A.ah+pad*2),g=c.getContext('2d');const r=mulberry32(S.lv.seed+5);
  S.F.shards.forEach(s=>{g.save();g.translate(pad+s.cx+(r()-.5)*A.aw*.05,pad+s.cy+(r()-.5)*A.aw*.05);g.rotate((r()-.5)*.14);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=6*DPR;g.shadowOffsetY=3*DPR;
    g.drawImage(s.cv,s.bx-s.cx,s.by-s.cy);g.shadowColor='transparent';g.drawImage(s.dirt0,s.bx-s.cx,s.by-s.cy);g.restore()});return{c,pad}}

// ---------- 绘制 ----------
let raf=0,dirty=true;
function draw(){dirty=true}
function loop(){cancelAnimationFrame(raf);const f=t=>{if(S&&!$('sGame').classList.contains('hidden')){if(dirty||S.fx.length||S.hint)render(t);raf=requestAnimationFrame(f)}};raf=requestAnimationFrame(f)}
function render(now){
  dirty=false;now=now||performance.now();const A=S.A,st=S.step;
  G.globalCompositeOperation='source-over';G.globalAlpha=1;G.drawImage(benchC,0,0);
  if(st==='clean'||st==='assemble'){
    if(st==='assemble'){G.save();G.translate(S.ox,S.oy);G.fillStyle='rgba(255,255,255,.035)';G.fill(A.path);G.setLineDash([6*DPR,5*DPR]);G.strokeStyle='rgba(230,240,235,.3)';G.lineWidth=1.2*DPR;G.stroke(A.path);G.restore();
      if(S.hint){const p=(now-S.hint.t0)/1800;if(p>1)S.hint=null;else{const s=S.hint.s;G.save();G.globalAlpha=.55*Math.sin(p*Math.PI);G.translate(S.ox+s.cx,S.oy+s.cy);G.filter='brightness(1.6) blur(1px)';G.drawImage(s.cv,s.bx-s.cx,s.by-s.cy);G.filter='none';G.restore()}}}
    for(const s of S.order){const lift=S.drag&&S.drag.s===s;G.save();G.translate(s.x,s.y);G.rotate(s.a);if(lift)G.scale(1.04,1.04);
      G.shadowColor=s.snapped?'rgba(0,0,0,.25)':'rgba(0,0,0,.5)';G.shadowBlur=(lift?18:s.snapped?4:9)*DPR;G.shadowOffsetY=(lift?10:s.snapped?1:4)*DPR;
      G.drawImage(s.cv,s.bx-s.cx,s.by-s.cy);G.shadowColor='transparent';
      if(st==='clean'||s.fadeDirt){let al=1;if(s.fadeDirt){const f=S.fx.find(e=>e.type==='fade');al=f?clamp(1-(now-f.t0)/600):0}if(al>0){G.globalAlpha=al;G.drawImage(s.dirt,s.bx-s.cx,s.by-s.cy)}}
      G.restore();
      if(st==='assemble'&&S.sel===s&&!s.snapped&&S.lv.rot){const h=handlePos(s);G.save();G.fillStyle='rgba(246,239,223,.92)';G.strokeStyle='rgba(43,40,36,.8)';G.lineWidth=1.5*DPR;G.beginPath();G.arc(h[0],h[1],14*DPR,0,7);G.fill();G.stroke();
        G.fillStyle='#2b2824';G.font=`${16*DPR}px sans-serif`;G.textAlign='center';G.textBaseline='middle';G.fillText('↻',h[0],h[1]+1*DPR);
        G.setLineDash([3*DPR,3*DPR]);G.strokeStyle='rgba(246,239,223,.5)';G.beginPath();G.moveTo(s.x,s.y);G.lineTo(h[0],h[1]);G.stroke();G.restore()}}
  }else{
    G.save();G.translate(S.ox,S.oy);G.shadowColor='rgba(0,0,0,.5)';G.shadowBlur=24*DPR;G.shadowOffsetY=10*DPR;G.drawImage(S.F.broken,0,0);G.shadowColor='transparent';
    const glueF=S.fx.find(e=>e.type==='glue');let ca=.55;if(glueF)ca=lerp(.55,.12,clamp((now-glueF.t0)/1500));if(S.mode==='gold')ca=.45;G.globalAlpha=ca;G.drawImage(S.F.crack,0,0);G.globalAlpha=1;
    if(S.F.mask){
      if(st==='mix')G.drawImage(patchCanvas(glazeOf(...S.mixv),false),0,0);
      else if(S.mode==='old'&&S.patchColor){G.drawImage(patchCanvas(S.patchColor,true),0,0);
        if(st==='paint'){G.save();G.setLineDash([3*DPR,4*DPR]);G.strokeStyle=rgba(COB,.55);G.lineWidth=1.4*DPR;for(const seg of S.F.holeGuide){G.beginPath();G.moveTo(seg[0][0],seg[0][1]);seg.forEach(p=>G.lineTo(p[0],p[1]));G.stroke()}G.restore()}}
      else if(S.mode==='gold'){const gi=S.fx.find(e=>e.type==='goldin');if(gi||st==='finish'){G.globalAlpha=gi?clamp((now-gi.t0)/1200):1;G.drawImage(goldPatch(),0,0);G.globalAlpha=1}}
      else{G.save();G.globalCompositeOperation='source-over';G.drawImage(S.F.mask,0,0);G.globalCompositeOperation='source-atop';G.fillStyle='rgba(20,28,28,.0)';G.restore()}
    }
    if(st==='gild'||S.mode==='gold'){if(st==='gild'){G.save();G.setLineDash([2*DPR,4*DPR]);G.globalAlpha=.55;G.fillStyle='rgba(240,210,120,.7)';for(const p of S.F.guide){if(((p[0]+p[1])|0)%3)continue;G.fillRect(p[0]-.8*DPR,p[1]-.8*DPR,1.6*DPR,1.6*DPR)}G.restore()}
      const gl=mk(A.aw,A.ah),gx=gl.getContext('2d');gx.drawImage(S.gold,0,0);gx.globalCompositeOperation='destination-in';gx.fill(A.path);G.drawImage(gl,0,0)}
    G.restore();
  }
  // 特效
  S.fx=S.fx.filter(e=>{const t=now-e.t0;
    if(e.type==='dust'){if(t>700)return false;G.fillStyle=`rgba(150,120,80,${.6*(1-t/700)})`;G.fillRect(e.x+e.vx*t/16,e.y+e.vy*t/16+t*t*.00003*DPR,2*DPR,2*DPR);return true}
    if(e.type==='snap'){const p=clamp(t/170),s=e.s,tx=S.ox+s.cx,ty=S.oy+s.cy,ez=1-Math.pow(1-p,3);s.x=lerp(e.fx,tx,ez);s.y=lerp(e.fy,ty,ez);s.a=lerp(e.fa,0,ez);
      if(t>120){const q=clamp((t-120)/500);G.strokeStyle=`rgba(255,250,230,${.7*(1-q)})`;G.lineWidth=2*DPR;G.beginPath();G.arc(tx,ty,s.rad*(.3+q*.6),0,7);G.stroke()}return t<640}
    if(e.type==='fade')return t<620;
    if(e.type==='sweep'){const p=t/1100;if(p>1)return false;G.save();G.translate(S.ox,S.oy);G.clip(A.path);const x=lerp(-A.aw*.3,A.aw*1.3,p);const gr=G.createLinearGradient(x-A.aw*.15,0,x+A.aw*.15,A.ah*.2);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,250,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');G.fillStyle=gr;G.fillRect(0,0,A.aw,A.ah);G.restore();return true}
    if(e.type==='glue')return t<1900;if(e.type==='goldin')return t<2300;
    if(e.type==='spark'){if(t<0)return true;if(t>900)return false;const q=t/900;G.fillStyle=`rgba(255,236,170,${Math.sin(q*Math.PI)})`;const r=(1+Math.sin(q*Math.PI)*2)*DPR;G.beginPath();G.moveTo(e.x,e.y-r*2);G.lineTo(e.x+r*.5,e.y);G.lineTo(e.x,e.y+r*2);G.lineTo(e.x-r*.5,e.y);G.fill();G.beginPath();G.moveTo(e.x-r*2,e.y);G.lineTo(e.x,e.y+r*.5);G.lineTo(e.x+r*2,e.y);G.lineTo(e.x,e.y-r*.5);G.fill();return true}
    return false});
  if(st==='clean'&&now-cleanTick>250){cleanTick=now;updClean()}
}

function updClean(){const p=cleanPct();if($('cPct')){$('cPct').textContent=Math.round(p*100)+'%';$('cBar').style.width=p*100+'%';$('cDone').disabled=p<.85;if(p>.85&&!S._cleanToast){S._cleanToast=1;qin(SCALE[6],0,1.5,.07)}}}
// ---------- 指针 ----------
const ptrs=new Map();
function pos(e){const r=gc.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}
gc.addEventListener('pointerdown',e=>{if(!S)return;const p=pos(e);ptrs.set(e.pointerId,p);gc.setPointerCapture(e.pointerId);ac();const st=S.step;
  if(st==='clean'){S.lastP=p;scrub(p[0],p[1]);draw();return}
  if(st==='assemble'){
    if(ptrs.size===2&&S.drag&&S.drag.s&&S.lv.rot){const ps=[...ptrs.values()];S.drag.two={a0:Math.atan2(ps[1][1]-ps[0][1],ps[1][0]-ps[0][0]),sa:S.drag.s.a};return}
    if(S.sel&&!S.sel.snapped&&S.lv.rot){const h=handlePos(S.sel);if(Math.hypot(p[0]-h[0],p[1]-h[1])<24*DPR){S.drag={s:S.sel,rot:true};return}}
    for(let i=S.order.length-1;i>=0;i--){const s=S.order[i];if(s.snapped)continue;if(hit(s,p[0],p[1])){S.sel=s;S.order.splice(i,1);S.order.push(s);S.drag={s,dx:s.x-p[0],dy:s.y-p[1]};brush(1500,.02);draw();return}}
    S.sel=null;draw();return}
  if(st==='paint'||st==='gild'){S.lastP=p;S.lastT=performance.now();stroke(p,p);draw()}
});
gc.addEventListener('pointermove',e=>{if(!S||!ptrs.has(e.pointerId))return;const p=pos(e);ptrs.set(e.pointerId,p);const st=S.step;
  if(st==='clean'){const l=S.lastP||p;const d=Math.hypot(p[0]-l[0],p[1]-l[1]);const n=Math.ceil(d/(W*.02));for(let i=1;i<=n;i++)scrub(l[0]+(p[0]-l[0])*i/n,l[1]+(p[1]-l[1])*i/n);S.lastP=p;draw();return}
  if(st==='assemble'&&S.drag){const s=S.drag.s;
    if(S.drag.two&&ptrs.size>=2){const ps=[...ptrs.values()];const a=Math.atan2(ps[1][1]-ps[0][1],ps[1][0]-ps[0][0]);s.a=S.drag.two.sa+(a-S.drag.two.a0);draw();return}
    if(S.drag.rot){s.a=Math.atan2(p[1]-s.y,p[0]-s.x)+Math.PI/4;draw();return}
    s.x=clamp(p[0]+S.drag.dx,0,W);s.y=clamp(p[1]+S.drag.dy,0,H);draw();return}
  if((st==='paint'||st==='gild')&&S.lastP){stroke(S.lastP,p);S.lastP=p;draw()}
});
const up=e=>{if(!S)return;ptrs.delete(e.pointerId);if(S.step==='clean')updClean();if(S.step==='assemble'&&S.drag){const s=S.drag.s;if(ptrs.size===0){if(!trySnap(s)){}S.drag=null}else if(S.drag.two){S.drag.two=null}draw()}
  S.lastP=null};
gc.addEventListener('pointerup',up);gc.addEventListener('pointercancel',up);
function stroke(a,b){const A=S.A,ax=a[0]-S.ox,ay=a[1]-S.oy,bx=b[0]-S.ox,by=b[1]-S.oy;const now=performance.now();const sp=Math.hypot(bx-ax,by-ay)/Math.max(1,now-(S.lastT||now));S.lastT=now;
  if(S.step==='paint'){const g=S.paint.getContext('2d');const w=A.aw*clamp(.011-sp*.0016/DPR,.005,.012);g.lineCap='round';g.strokeStyle=rgba(COB,.9);g.lineWidth=w;g.shadowColor=rgba(COB,.5);g.shadowBlur=w*.8;
    g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/(2*DPR)));for(let i=0;i<=n;i++)S.paintPts.push([ax+(bx-ax)*i/n,ay+(by-ay)*i/n]);brush(1200,.012)}
  else{const g=S.gold.getContext('2d');g.lineCap='round';g.lineJoin='round';g.strokeStyle=g.createPattern(GOLD,'repeat');g.lineWidth=A.aw*.011;g.shadowColor='rgba(120,80,20,.5)';g.shadowBlur=2*DPR;
    g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/(2*DPR)));for(let i=0;i<=n;i++)S.goldPts.push([ax+(bx-ax)*i/n,ay+(by-ay)*i/n]);brush(3600,.01)}}

$('gBack').onclick=()=>{go($('sGame'),$('sShelf'),()=>{S=null;renderShelf()})};

// ================= 完成 =================
let FIN=null;
function finish(){
  const sc=S.scores,parts=[];
  parts.push(['清理',sc.clean||100]);
  if(S.mode==='old'){if(S.F.mask){parts.push([S.lv.cat&&S.lv.cat!=='ci'?'全色':'调色',sc.mix]);if(sc.paint!=null)parts.push([S.lv.paintName||'补绘',sc.paint])}else parts.push(['粘合',100])}else parts.push(['描金',sc.gild]);
  const total=Math.round(parts.reduce((a,b)=>a+b[1],0)/parts.length);const seal=total>=90?'妙手':total>=75?'良工':'尚可';
  const after=afterImage(),bef=beforeImage();
  // 缩略图
  const th=mk(160,Math.round(160*S.A.ah/S.A.aw));th.getContext('2d').drawImage(after,0,0,th.width,th.height);
  const secs=Math.round((performance.now()-(S.t0||performance.now()))/1000);
  if(CTX.kind==='story'){const prev=SV.done[S.lv.id];if(!prev||total>=prev.score){SV.done[S.lv.id]={score:total,seal,mode:S.mode};if(!S.lv.cat)try{SV.thumbs[S.lv.id]=th.toDataURL('image/png')}catch(e){}}}
  const today=dayKey();
  if(CTX.kind==='daily'&&!SV.daily[CTX.key]){SV.daily[CTX.key]={total,secs,seal,mode:S.mode};
    const y=dayKey(new Date(bjNow().getTime()-864e5));if(SV.streak.last!==today){SV.streak.n=SV.streak.last===y?SV.streak.n+1:1;SV.streak.last=today}}
  vaultAdd({id:S.lv.id,name:S.lv.name,date:CTX.key||today,score:total,seal,mode:S.mode,params:S.lv.params||null});
  save();setTimeout(()=>cloudPush(true),800);
  FIN={after,bef,total,seal,parts,lv:S.lv,mode:S.mode,A:S.A,secs,ctx:CTX};FIN.deal=CTX.kind==='shop'?shopFinish(total,seal,S.mode):null;setLook(null);
  setTimeout(()=>{go(null,$('sFinish'),showFinish)},300);
}
function showFinish(){
  const f=FIN;$('fSub').textContent=f.lv.name+' · '+(f.mode==='gold'?'金缮':'修旧如旧');
  const sc=$('fSeal').getContext('2d');sc.clearRect(0,0,184,184);drawSeal(sc,92,92,150,f.seal,'zhu',0);
  $('fScores').innerHTML=`<b>${f.total}</b> 分<br>`+f.parts.map(p=>`${p[0]} ${p[1]}`).join('　·　');
  $('fReply').innerHTML=f.lv.reply[f.mode]+`<small>—— ${f.lv.client}</small>`;$('fNote').textContent=f.lv.note;
  $('fScores').innerHTML+=`<br><span class="dMeta">用时 ${fmtSec(f.secs)}</span>`;
  const bn=$('fBanner');bn.classList.add('hidden');$('fChallenge').style.display=f.lv.params?'':'none';
  if(f.ctx.kind==='daily'){bn.textContent='今日一件 · 已计入排行榜';bn.classList.remove('hidden');submitDaily(f.total,f.secs).then(ok=>{if(!ok){bn.textContent='今日一件 · 已完成（排行榜需在小红书 App 中）';return}myRankText('day').then(t=>{if(t)bn.textContent='今日一件 · '+t+(streakNow()>1?' · 连续 '+streakNow()+' 天':'')})})}
  else if(f.ctx.kind==='challenge'&&f.ctx.ch&&f.ctx.ch.s){const o=f.ctx.ch.s;bn.textContent=f.total>o?`你 ${f.total} 分，挑战者 ${o} 分 —— 你赢了！`:f.total===o?`你 ${f.total} 分，和挑战者打平`:`你 ${f.total} 分，挑战者 ${o} 分 —— 再来一次？`;bn.classList.remove('hidden')}
  else if(f.ctx.kind==='practice'){bn.textContent='练习模式 · 不计入排行榜';bn.classList.remove('hidden')}
  setTimeout(()=>vib('medium'),1000);
  setupCmp();setTimeout(thud,1000);setTimeout(()=>phrase([5,7,8,10],.3),300);{const dd=$('fDeal');if(dd)dd.innerHTML=''}if(f.deal)renderDeal(f);
}
let cmpX=0,cmpAnim=0;
function setupCmp(){const c=$('cmpC'),css=c.parentElement.clientWidth||340;const w=Math.round(css*DPR),f=FIN;const ar=(f.bef.c.height)/(f.bef.c.width);const h=Math.round(w*Math.max(.62,Math.min(1.2,ar*.92)));
  c.width=w;c.height=h;c.style.height=h/DPR+'px';cmpX=w;const t0=performance.now();cancelAnimationFrame(cmpAnim);
  const anim=t=>{const p=clamp((t-t0-500)/1400);cmpX=lerp(w,w*.5,1-Math.pow(1-p,3));drawCmp();if(p<1)cmpAnim=requestAnimationFrame(anim)};cmpAnim=requestAnimationFrame(anim);
  const mv=e=>{const r=c.getBoundingClientRect();cmpX=clamp((e.clientX-r.left)/r.width,0,1)*w;cancelAnimationFrame(cmpAnim);drawCmp()};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);mv(e);c.onpointermove=mv};c.onpointerup=()=>{c.onpointermove=null}}
function drawCmp(){const c=$('cmpC'),g=c.getContext('2d'),w=c.width,h=c.height,f=FIN;g.fillStyle=g.createPattern(FELT,'repeat');g.fillRect(0,0,w,h);
  const v=g.createRadialGradient(w/2,h/2,w*.2,w/2,h/2,w*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=v;g.fillRect(0,0,w,h);
  const bc=f.bef.c,s=Math.min(w*.9/bc.width,h*.9/bc.height),bw=bc.width*s,bh=bc.height*s,x0=(w-bw)/2,y0=(h-bh)/2,pad=f.bef.pad*s;
  g.save();g.beginPath();g.rect(0,0,cmpX,h);g.clip();g.drawImage(bc,x0,y0,bw,bh);g.restore();
  g.save();g.beginPath();g.rect(cmpX,0,w-cmpX,h);g.clip();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=20*DPR;g.shadowOffsetY=8*DPR;g.drawImage(f.after,x0+pad,y0+pad,f.after.width*s,f.after.height*s);g.restore();
  g.fillStyle='rgba(246,239,223,.95)';g.fillRect(cmpX-1*DPR,0,2*DPR,h);g.beginPath();g.arc(cmpX,h/2,13*DPR,0,7);g.fill();g.fillStyle='#2b2824';g.font=`${12*DPR}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('⇄',cmpX,h/2+1)}
$('fBack').onclick=()=>{go($('sFinish'),$('sShelf'),()=>{$('sGame').classList.add('hidden');S=null;renderShelf()})};
$('fReport').onclick=()=>{$('reportImg').src=reportCanvas().toDataURL('image/png');$('mReport').classList.remove('hidden')};
function cnDate(){const d=new Date(),N='〇一二三四五六七八九';const y=String(d.getFullYear()).split('').map(x=>N[+x]).join('');const m=d.getMonth()+1;const ms=m<=10?(m===10?'十':N[m]):'十'+N[m-10];return y+'年'+ms+'月'}

// ================= 拾遗 2.0：每日一件 / 排行 / 挑战 / 珍宝阁 / 平台能力 =================
const MOTIF={cz:'缠枝莲纹',hs:'海水纹',lb:'莲瓣纹'};
const SHAPES=[
 {n:'碗',type:'side',awF:.82,ahF:.44,HF:1.2,prof:LV[0].prof,
  bands:m=>[['l',.025],['l',.045],['hw',.06,.15],['l',.165],['l',.18],[m,.2,.58],['l',.6],['l',.615],['lb',.63,.8,1],['l',.86],['l',.875],['l',.95]]},
 {n:'盘',type:'plate',awF:.8,ahF:.8,HF:1.34,
  bands:m=>[['l',.985],[m==='hs'?'hw':'hs',.96,.8],['l',.79],['l',.775],[m,.76,.5],['l',.485],['l',.47],['med']]},
 {n:'梅瓶',type:'side',awF:.56,ahF:.9,HF:1.46,prof:LV[2].prof,
  bands:m=>[['l',.05],['lb',.1,.27,0],['l',.285],['l',.3],[m,.32,.7],['l',.715],['l',.73],['lb',.75,.93,1],['l',.955],['l',.97]]},
 {n:'玉壶春瓶',type:'side',awF:.54,ahF:.92,HF:1.48,
  prof:[[.15,0],[.145,.02],[.11,.06],[.075,.13],[.075,.22],[.11,.32],[.22,.45],[.36,.59],[.44,.71],[.45,.8],[.4,.89],[.29,.955],[.26,.975],[.27,1]],
  bands:m=>[['l',.03],['hw',.045,.095],['l',.11],['l',.25],['l',.265],['lb',.3,.44,0],['l',.46],['l',.475],[m,.49,.82],['l',.84],['l',.855],['lb',.865,.955,1],['l',.98]]},
 {n:'罐',type:'side',awF:.7,ahF:.78,HF:1.32,
  prof:[[.22,0],[.225,.03],[.205,.07],[.3,.11],[.42,.2],[.49,.34],[.5,.5],[.46,.66],[.38,.8],[.31,.91],[.28,.96],[.285,1]],
  bands:m=>[['l',.035],['l',.05],['hw',.1,.17],['l',.18],['lb',.2,.34,0],['l',.355],['l',.37],[m,.385,.74],['l',.76],['l',.775],['lb',.79,.93,1],['l',.96]]}
];
const NOTES=[
 '青花用含钴的颜料绘于瓷胎，再罩透明釉高温一次烧成。钴料堆积处会烧出深色斑点，俗称“铁锈斑”。',
 '釉里红以铜为呈色剂绘于釉下，铜对窑温极其敏感，温度稍有偏差就会发灰或发黑，成品率很低，因此格外珍贵。',
 '玉壶春瓶撇口、细颈、垂腹，造型在宋代定型，元明清历代都有烧造，线条以柔美著称。',
 '梅瓶小口、丰肩、瘦底，据说因瓶口小，只容插一枝梅花而得名。',
 '罐是古代最常见的储物器，青花大罐常以缠枝花卉、海水纹装饰，层层纹饰带称为“辅纹”。',
 '文物修复讲究“最小干预”：能不动的地方就不动，所有添加的材料都应当可以被安全地移除。',
 '修复讲究“可识别原则”：补上的部分远看与原件协调，近看又能分辨，既尊重原物，也不作假。',
 '金缮起源于日本，用大漆粘合碎片，再在漆上敷金粉，让裂痕成为器物历史的一部分。',
 '缠枝纹以波浪形的藤蔓串联花朵，连绵不断，寓意生生不息，是青花瓷上最常见的主纹之一。',
 '海水纹由层层弧线组成，常绘于盘沿或器足，寓意“海水江崖”，也有福寿绵长的意思。'
];
const REPLIES={old:['补上的这一块，远看浑然一体，近看又守着分寸。','细看裂痕若有若无，像它从来没离开过展柜。','修旧如旧，最难的就是“看不出来”，你做到了。'],
  gold:['金线沿着裂痕游走，像一条新的纹样。','伤痕被金子描了出来，倒比原来更动人。','碎过一回，反而有了自己的故事。']};
const pickR=(arr,r)=>arr[Math.floor((r?r():Math.random())*arr.length)];
function genLevel(p){
  const sh=SHAPES[p.shape],r=mulberry32(p.seed*7+13);const mains=['cz','cz','hs','lb'];const m=mains[(r()*mains.length)|0];
  const D=[{pc:[4,5],miss:false,rot:0},{pc:[6,7],miss:true,rot:1.6},{pc:[8,10],miss:true,rot:3.14}][p.diff];
  const pieces=D.pc[0]+((r()*(D.pc[1]-D.pc[0]+1))|0);
  const base=[[.14,.06,.05],[.32,0,.1],[.06,.28,.12],[.22,.1,.04],[.1,.18,.16]][(r()*5)|0];
  const glaze=base.map(v=>Math.round(clamp(v+(r()-.5)*.08,0,.6)*100)/100);
  const ink=p.ink?'釉里红':'青花';
  return {id:'g_'+encCode(p),name:ink+MOTIF[m]+sh.n,era:pickR(['明代风格','清代风格','元代风格'],r)+' · '+['易','中','难'][p.diff],
    type:sh.type,awF:sh.awF,ahF:sh.ahF,HF:sh.HF,prof:sh.prof,bands:sh.bands(m),pieces,missing:D.miss,rot:D.rot,glaze,
    seed:1000+(p.seed%90000)+p.shape*7+p.diff*3,ink:p.ink?1:0,params:{shape:p.shape,diff:p.diff,seed:p.seed,ink:p.ink?1:0},
    client:'拾遗',reply:{old:pickR(REPLIES.old,r),gold:pickR(REPLIES.gold,r)},note:pickR(NOTES,r)};
}
function setInk(red){if(red){COB=[150,32,34];COBD=[95,12,14]}else{COB=[26,52,136];COBD=[10,22,72]}}
// 挑战码
function encCode(p){const n=((p.seed*5+p.shape)*3+p.diff)*2+(p.ink?1:0);return 'SY-'+n.toString(36).toUpperCase()}
function decCode(c){c=String(c||'').trim().toUpperCase().replace(/^SY-?/,'');if(!/^[0-9A-Z]{1,9}$/.test(c))return null;let n=parseInt(c,36);if(!isFinite(n)||n<0)return null;
  const ink=n%2;n=(n-ink)/2;const diff=n%3;n=(n-diff)/3;const shape=n%5;const seed=(n-shape)/5;if(seed<0||seed>9e8)return null;return{shape,diff,ink,seed}}
// 北京时间
function bjNow(){return new Date(Date.now()+8*3600e3)}
function dayKey(d){d=d||bjNow();return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function dailyParams(key){const h=hashStr('shiyi'+key);const wd=new Date(key+'T00:00:00Z').getUTCDay();const diff=wd===1||wd===2?0:wd===3||wd===4?1:2;
  return {shape:h%5,diff,ink:(h>>>5)%7===3?1:0,seed:(h>>>8)%900000+1000}}
const DIFFN=['易','中','难'],STARS=['★☆☆','★★☆','★★★'];

// ---------- 平台 SDK ----------
async function sdkCall(name,opts,quiet){if(!await apiOK(name)){if(!quiet)toast('请在最新版小红书 App 中使用这个功能');return null}return await SDK()[name](opts)}
async function toTemp(dataURL){const r=await sdkCall('writeTempFile',{data:dataURL});return r&&r.filePath}
let PENDING_CH=null;
function findSnap(o,d){if(!o||d>5)return null;if(typeof o==='string'){if(o.indexOf('"k"')>=0){try{const j=JSON.parse(o);if(j&&j.k)return j}catch(e){}}return null}
  if(typeof o==='object'){for(const k in o){const v=o[k];if(/snapshot/i.test(k)){if(typeof v==='string'){try{const j=JSON.parse(v);if(j&&j.k)return j}catch(e){}}else if(v&&v.k)return v}const r=findSnap(v,d+1);if(r)return r}}return null}
async function readSnapshot(){let lo=window.xhs&&window.xhs.launchOptions;const m=SDK();let f=findSnap(lo,0);
  if(!f&&m&&typeof m.getLaunchOptions==='function'){try{f=findSnap(await m.getLaunchOptions(),0)}catch(e){}}
  if(!f){const mm=(location.search+location.hash).match(/SY-[0-9A-Za-z]{2,9}/);if(mm)f={k:'ch',c:mm[0]}}
  if(f&&f.k==='ch'&&decCode(f.c))PENDING_CH=f}

// ---------- 首页：今日一件 ----------
const TODAY=()=>dayKey();
function streakNow(){const t=TODAY(),y=dayKey(new Date(bjNow().getTime()-864e5));if(SV.streak.last===t||SV.streak.last===y)return SV.streak.n;return 0}
function renderDaily(){
  const key=TODAY(),p=dailyParams(key),lv=genLevel(p),rec=SV.daily[key];const [y,mo,d]=key.split('-');
  $('dDate').textContent=(+mo)+'月'+(+d)+'日';$('dName').textContent=lv.name;
  $('dMeta').innerHTML=`难度 <b>${STARS[p.diff]}</b>　·　${lv.pieces} 片${lv.missing?'·缺一块':''}`+(rec?`<br>今日成绩 <b>${rec.total}</b> 分 · ${fmtSec(rec.secs)}<span id="dRank"></span>`:'<br>全网同一件，看谁修得最好');
  $('dGo').textContent=rec?'再修一次（练习）':'开始修复';
  const st=streakNow();$('dStreak').textContent=st?('连续修复 '+st+' 天'):'';
  const cv=$('dThumb');requestAnimationFrame(()=>{setLook(lv);drawThumb(cv,lv,rec?{seal:rec.seal}:null,true);setLook(null)});
  if(rec)myRankText('day').then(t=>{const el=$('dRank');if(el&&t)el.textContent=' · '+t});
}
$('dGo').addEventListener('click',()=>{const key=TODAY(),p=dailyParams(key),lv=genLevel(p);const official=!SV.daily[key];
  go($('sShelf'),$('sGame'),()=>startLevel(lv,{kind:official?'daily':'practice',key}))});
function fmtSec(s){s=Math.max(0,s|0);return Math.floor(s/60)+'分'+String(s%60).padStart(2,'0')+'秒'}

// ---------- 排行榜 ----------
const RANKC={};let rankPeriod='day';
const encScore=(total,secs)=>total*1000+(999-Math.min(999,Math.max(0,secs|0)));
const decScore=s=>{s=Math.round(s);return{total:Math.floor(s/1000),secs:999-(s%1000)}};
async function rankCall(name,opts){if(!await apiOK(name))throw{errCode:-1};const m=SDK();
  for(let i=0;i<4;i++){try{return await m[name](opts)}catch(e){if(e&&e.errCode===2002){await new Promise(r=>setTimeout(r,500*Math.pow(2,i)));continue}throw e}}throw{errCode:2002}}
async function myRankText(period){try{const r=await rankCall('getMyRank',{board:1,period});if(!r)return'';if(r.status==='EXACT')return'今日第 '+r.rank+' 名';if(r.status==='OVER_LIMIT')return'今日 500 名外';return''}catch(e){return''}}
async function submitDaily(total,secs){try{await rankCall('submitScore',{board:1,score:encScore(total,secs)});Object.keys(RANKC).forEach(k=>delete RANKC[k]);return true}catch(e){return false}}
function openRank(){$('mRank').classList.remove('hidden');loadRank(rankPeriod)}
document.querySelectorAll('[data-period]').forEach(b=>b.addEventListener('click',()=>{rankPeriod=b.dataset.period;loadRank(rankPeriod)}));
async function loadRank(period){
  document.querySelectorAll('[data-period]').forEach(b=>b.classList.toggle('on',b.dataset.period===period));
  const box=$('rankList'),me=$('rankMe');box.innerHTML='<div class="rk-empty">加载中…</div>';me.textContent='';
  const c=RANKC[period];let data,mine;
  try{
    if(c&&Date.now()-c.t<45000){data=c.data;mine=c.mine}else{
      const W2=period==='wealth';const r=await rankCall('getRankList',{board:W2?2:1,period:W2?'all':period});data=(r&&r.data)||[];
      try{mine=await rankCall('getMyRank',{board:W2?2:1,period:W2?'all':period})}catch(e){mine=null}
      RANKC[period]={t:Date.now(),data,mine}}
  }catch(e){box.innerHTML=`<div class="rk-empty">${e&&(e.errCode===1005||e.errCode===-1)?'排行榜需要在小红书 App 中查看':'榜单暂时打不开，稍后再试'}</div>`;return}
  if(!data.length){box.innerHTML='<div class="rk-empty">还没有人上榜，快去修今天这一件</div>'}
  else box.innerHTML=data.map(d=>{const s=decScore(d.score);return`<div class="rk-row ${d.rank<=3?'top':''}"><i>${d.rank}</i><span>${(d.nickname||'无名修复师').replace(/[<>&]/g,'')}</span>${period==='wealth'?`<b>${fmtM(d.score)}</b><em>两</em>`:`<b>${s.total}</b><em>${fmtSec(s.secs)}</em>`}</div>`}).join('');
  if(mine){me.textContent=mine.status==='EXACT'?`我的名次：第 ${mine.rank} 名（${period==='wealth'?fmtM(mine.score)+' 两':decScore(mine.score).total+' 分'}）`:mine.status==='OVER_LIMIT'?'我的名次：500 名外':'我还没有成绩'}
}

// ---------- 珍宝阁 ----------
function vaultAdd(e){SV.vault=SV.vault.filter(v=>!(v.id===e.id&&v.date===e.date));SV.vault.unshift(e);if(SV.vault.length>300)SV.vault.length=300}
function lvOf(v){if(v.params)return genLevel(v.params);return ITEM_BY_ID[v.id]||LV.find(l=>l.id===v.id)}
function openVault(){const box=$('vaultGrid'),list=SV.vault;$('mVault').classList.remove('hidden');
  const shapes=new Set(list.filter(v=>v.params).map(v=>v.params.shape));const reds=list.filter(v=>v.params&&v.params.ink).length;const golds=list.filter(v=>v.mode==='gold').length;
  $('vaultStat').innerHTML=`已收藏 <b>${list.length}</b> 件　器型 <b>${shapes.size}</b>/5　釉里红 <b>${reds}</b>　金缮 <b>${golds}</b>　连续 <b>${streakNow()}</b> 天`;
  if(!list.length){box.innerHTML='<div class="rk-empty">还没有藏品。修好的每一件都会陈列在这里。</div>';return}
  box.innerHTML='';list.slice(0,60).forEach((v,i)=>{const el=document.createElement('div');el.className='vt';const cv=document.createElement('canvas');el.appendChild(cv);
    el.insertAdjacentHTML('beforeend',`<div class="vn">${v.name}</div><div class="vd">${v.date?v.date.slice(5).replace('-','/'):''} · ${v.score}分${v.mode==='gold'?' · 金缮':''}</div>`);box.appendChild(el);
    setTimeout(()=>{const lv=lvOf(v);if(!lv)return;setLook(lv);drawThumb(cv,lv,{seal:v.seal},true);setLook(null)},30*i)});
}

// ---------- 摔一件出题 ----------
let BRK={shape:0,diff:1,ink:0,lv:null,p:null,img:null};
function openBreak(){$('mBreak').classList.remove('hidden');$('bkStage').classList.add('hidden');$('bkPick').classList.remove('hidden');renderBreakPick()}
function renderBreakPick(){
  $('bkShapes').innerHTML=SHAPES.map((s,i)=>`<button class="chip ${i===BRK.shape?'on':''}" data-bs="${i}">${s.n}</button>`).join('');
  $('bkDiff').innerHTML=DIFFN.map((s,i)=>`<button class="chip ${i===BRK.diff?'on':''}" data-bd="${i}">${s} ${STARS[i]}</button>`).join('');
  $('bkInk').innerHTML=['青花','釉里红'].map((s,i)=>`<button class="chip ${i===BRK.ink?'on':''}" data-bi="${i}">${s}</button>`).join('');
  document.querySelectorAll('[data-bs]').forEach(b=>b.addEventListener('click',()=>{BRK.shape=+b.dataset.bs;renderBreakPick()}));
  document.querySelectorAll('[data-bd]').forEach(b=>b.addEventListener('click',()=>{BRK.diff=+b.dataset.bd;renderBreakPick()}));
  document.querySelectorAll('[data-bi]').forEach(b=>b.addEventListener('click',()=>{BRK.ink=+b.dataset.bi;renderBreakPick()}));
}
$('bkGo').addEventListener('click',()=>{
  const p={shape:BRK.shape,diff:BRK.diff,ink:BRK.ink,seed:1000+((Math.random()*899000)|0)};const lv=genLevel(p);BRK.p=p;BRK.lv=lv;
  $('bkPick').classList.add('hidden');$('bkStage').classList.remove('hidden');$('bkCode').textContent=encCode(p);$('bkName').textContent=lv.name;
  const cv=$('bkCanvas');const css=cv.parentElement.clientWidth||300;const w=Math.round(css*DPR),h=Math.round(w*.8);cv.width=w;cv.height=h;cv.style.height=h/DPR+'px';
  const g=cv.getContext('2d');setLook(lv);const A=makeArt(lv,Math.min(w*.62,h*.85*lv.awF/lv.ahF));setLook(null);
  const bg=()=>{g.fillStyle=g.createPattern(FELT,'repeat');g.fillRect(0,0,w,h)};
  const t0=performance.now();ac();
  (function fall(t){const q=clamp((t-t0)/550);bg();const y=lerp(-A.ah,(h-A.ah)/2,q*q);g.drawImage(A.c,(w-A.aw)/2,y);if(q<1)requestAnimationFrame(fall);else shatter()})(t0);
  function shatter(){thud();ding();ding(.05);vib('heavy');vibLong();
    setTimeout(()=>{setLook(lv);const F=fracture(lv,A);setLook(null);const r=mulberry32(p.seed);
      const out=mk(w,h),o=out.getContext('2d');o.fillStyle=o.createPattern(FELT,'repeat');o.fillRect(0,0,w,h);const ox=(w-A.aw)/2,oy=(h-A.ah)/2;
      F.shards.forEach(s=>{o.save();o.translate(ox+s.cx+(s.cx-A.aw/2)*.18+(r()-.5)*A.aw*.08,oy+s.cy+(s.cy-A.ah/2)*.12+(r()-.5)*A.aw*.06);o.rotate((r()-.5)*.6);
        o.shadowColor='rgba(0,0,0,.5)';o.shadowBlur=8*DPR;o.shadowOffsetY=4*DPR;o.drawImage(s.cv,s.bx-s.cx,s.by-s.cy);o.restore()});
      let a=1;(function fl(){g.drawImage(out,0,0);g.fillStyle=`rgba(255,255,255,${a})`;g.fillRect(0,0,w,h);a-=.08;if(a>0)requestAnimationFrame(fl);else g.drawImage(out,0,0)})();
      BRK.img=out;},40)}
});
$('bkComment').addEventListener('click',async()=>{if(!BRK.img)return;try{const path=await toTemp(BRK.img.toDataURL('image/jpeg',.88));if(!path)return;
  await sdkCall('interactionOpenApi',{payload:{action:'post_comment',content:`我摔碎了一只${BRK.lv.name}（${DIFFN[BRK.p.diff]}），谁能把它修好？点我的评论直接开修，挑战码 ${encCode(BRK.p)}`,
    media_bean:[{media_type:'image',cover_image_url:path}],miniToolSnapshotInfo:JSON.stringify({k:'ch',c:encCode(BRK.p),s:0,n:BRK.lv.name})},saveToAlbum:false})}catch(e){toast('没能打开评论区，稍后再试')}});
$('bkSelf').addEventListener('click',()=>{if(!BRK.lv)return;$('mBreak').classList.add('hidden');const lv=BRK.lv;go($('sShelf'),$('sGame'),()=>startLevel(lv,{kind:'practice'}))});
$('bkAgain').addEventListener('click',()=>{$('bkStage').classList.add('hidden');$('bkPick').classList.remove('hidden')});

// ---------- 挑战码 / 挑战函 ----------
function openChallenge(ch){const p=decCode(ch.c);if(!p){toast('挑战码不对，检查一下');return}const lv=genLevel(p);
  $('lTitle').textContent='挑战函';$('lFrom').textContent='来自评论区的一位修复师';
  $('lBody').textContent=ch.s?`我把这只${lv.name}修到了 ${ch.s} 分。同一堆碎片交给你，你能修得比我好吗？`:`我摔碎了一只${lv.name}，碎片都在这儿了。你能把它修好吗？`;
  $('lItem').innerHTML=`器物：<b>${lv.name}</b><br>难度：${STARS[p.diff]}　·　碎片：${lv.pieces} 片${lv.missing?'，缺一块':''}<br>挑战码：${encCode(p)}`;
  PENDING_FN=()=>startLevel(lv,{kind:'challenge',ch});$('lAccept').textContent='接下挑战';$('mLetter').classList.remove('hidden');qin(SCALE[6],0,2,.08)}
$('tCodeGo').addEventListener('click',()=>{const c=$('tCodeIn').value;if(!decCode(c)){toast('挑战码不对，检查一下');return}$('mCode').classList.add('hidden');openChallenge({k:'ch',c:c.trim().toUpperCase().replace(/^SY-?/,'SY-'),s:0})});
$('tRank').addEventListener('click',openRank);$('tVault').addEventListener('click',openVault);$('tBreak').addEventListener('click',openBreak);
$('tCode').addEventListener('click',()=>{$('tCodeIn').value='';$('mCode').classList.remove('hidden')});

// ---------- 完成页按钮 ----------
function reportCanvas(){
  const f=FIN,w=750,h=1180,c=mk(w,h),g=c.getContext('2d');g.fillStyle=g.createPattern(PAPER,'repeat');g.fillRect(0,0,w,h);
  g.strokeStyle='#8a6d4a';g.lineWidth=2;g.strokeRect(26,26,w-52,h-52);g.lineWidth=.8;g.strokeRect(34,34,w-68,h-68);
  const BR='"STKaiti","KaiTi","Kaiti SC","楷体",serif',SO='"Songti SC","STSong","SimSun","Noto Serif SC",serif';
  g.fillStyle='#2b2824';g.textAlign='center';g.font=`64px ${BR}`;g.fillText('修 复 报 告',w/2,118);
  g.font=`28px ${SO}`;g.fillStyle='#5a4f40';g.fillText(f.lv.name,w/2,166);g.font=`20px ${SO}`;g.fillStyle='#8a7d68';
  const sub=f.ctx.kind==='daily'||f.ctx.kind==='practice'&&f.ctx.key?`今日一件 · ${f.ctx.key}`:f.ctx.kind==='challenge'?`挑战 ${encCode(f.lv.params)}`:f.lv.params?`挑战码 ${encCode(f.lv.params)}`:`受「${f.lv.client}」之托`;
  g.fillText(`${sub} · ${f.mode==='gold'?'金缮':'修旧如旧'}`,w/2,200);
  const a=f.after,s=Math.min(520/a.width,520/a.height),aw=a.width*s,ah=a.height*s;g.save();g.shadowColor='rgba(60,40,20,.35)';g.shadowBlur=30;g.shadowOffsetY=14;g.drawImage(a,(w-aw)/2,240+(520-ah)/2,aw,ah);g.restore();
  if(f.deal&&!f.deal.com&&f.deal.i.p){const di=f.deal.i,ra=di.v/di.p;g.textAlign='center';g.font=`24px ${SO}`;g.fillStyle=ra>=1?'#b5342a':'#5a4f40';g.fillText(`收价 ${fmtM(di.p)} 两 → 估价 ${fmtM(di.v)} 两${ra>=1?' · 翻了 '+(ra>=10?Math.round(ra):ra.toFixed(1))+' 倍':''}`,w/2,786)}const b=f.bef.c,s2=Math.min(190/b.width,170/b.height);g.save();g.fillStyle='#31403f';g.fillRect(70,800,210,210);g.drawImage(b,70+(210-b.width*s2)/2,800+(210-b.height*s2)/2,b.width*s2,b.height*s2);g.restore();
  g.fillStyle='#8a7d68';g.font=`18px ${SO}`;g.fillText('修复前',175,1036);
  drawSeal(g,410,880,130,f.seal,'zhu',-.08);
  g.textAlign='left';g.fillStyle='#2b2824';g.font=`40px ${BR}`;g.fillText(f.total+' 分',500,860);g.font=`19px ${SO}`;g.fillStyle='#5a4f40';
  f.parts.forEach((p,i)=>g.fillText(`${p[0]}　${p[1]}`,500,898+i*30));if(f.secs!=null)g.fillText('用时　'+fmtSec(f.secs),500,898+f.parts.length*30);
  drawSeal(g,640,1020,70,nameSealText(),'bai',.04);
  g.textAlign='center';g.fillStyle='#8a7d68';g.font=`18px ${SO}`;g.fillText(cnDate(),w/2,1092);g.font=`16px ${SO}`;g.fillText('拾遗 · 文物修复室｜游戏作品，纯属虚构',w/2,1124);
  g.fillStyle='#2b2824';g.font=`30px ${BR}`;g.save();g.translate(640,300);const idiom=f.mode==='gold'?'金 缮 成 纹':'完 璧 如 初';idiom.split(' ').forEach((ch,i)=>g.fillText(ch,0,i*40));g.restore();
  return c;
}
$('fNote2').addEventListener('click',async()=>{try{const path=await toTemp(reportCanvas().toDataURL('image/jpeg',.9));if(!path)return;const f=FIN;
  const title=('修好了一只'+f.lv.name).slice(0,20);
  const content=`${f.deal&&!f.deal.com&&f.deal.i.p?'花'+fmtM(f.deal.i.p)+'两收的残件，修好估价'+fmtM(f.deal.i.v)+'两！\n':''}${f.ctx.kind==='daily'?'今日一件，':''}${f.mode==='gold'?'用金缮':'修旧如旧'}，拿了 ${f.total} 分「${f.seal}」。\n${f.lv.params?'同款碎片挑战码：'+encCode(f.lv.params)+'，在「拾遗」小工具里输入就能修同一只～\n':''}#拾遗文物修复 #${f.lv.tag||'青花瓷'} #${f.mode==='gold'?'金缮':'文物修复'} #小红书小工具`;
  await sdkCall('postNote',{title,content,pageType:'photo_publish',mediaInfo:{image_resources:[{url:path}]}})}catch(e){toast('没能打开发布页，稍后再试')}});
$('fChallenge').addEventListener('click',async()=>{const f=FIN;if(!f.lv.params){toast('委托文物不能发起挑战，去修「今日一件」吧');return}
  try{const path=await toTemp(reportCanvas().toDataURL('image/jpeg',.88));if(!path)return;const code=encCode(f.lv.params);
  await sdkCall('interactionOpenApi',{payload:{action:'post_comment',content:`我把这只${f.lv.name}修到了 ${f.total} 分「${f.seal}」，同一堆碎片，你能超过我吗？点我的评论直接开修，挑战码 ${code}`,
    media_bean:[{media_type:'image',cover_image_url:path}],miniToolSnapshotInfo:JSON.stringify({k:'ch',c:code,s:f.total,n:f.lv.name})},saveToAlbum:false})}catch(e){toast('没能打开评论区，稍后再试')}});
$('fAlbum').addEventListener('click',async()=>{try{const path=await toTemp(reportCanvas().toDataURL('image/jpeg',.92));if(!path)return;await sdkCall('saveImageToPhotosAlbum',{filePath:path});toast('已存到相册')}catch(e){toast('保存失败，可能没有相册权限')}});
$('tShare').addEventListener('click',async()=>{try{await sdkCall('share',{type:'card'})}catch(e){toast('暂时无法分享')}});


