// ================= 拾遗 3.0 · 渲染库 =================
function setLook(lv){
  MIX=PALS.w;PAL=null;INK={rust:1,glow:1,a:1,emb:null};SURF=SURF0;
  if(!lv||!lv.cat){setInk(lv&&lv.ink);return}
  MIX=PALS[lv.pal]||PALS.w;COB=(lv.inkc||[26,52,136]).slice();COBD=lv.inkd||COB.map(v=>v*.45);PAL=lv.PAL||null;
  INK=Object.assign({rust:lv.cat==='ci'&&!lv.INK&&!lv.PAL?1:0,glow:1,a:1,emb:null},lv.INK||{});SURF=SURFS[lv.cat]||SURF0;
}
function solveMix(rgb,pal){const m=MIX;MIX=pal;let best=[0,0,0],bd=1e12;
  for(let a=0;a<=20;a++)for(let b=0;b<=20;b++)for(let c=0;c<=20;c++){const o=glazeOf(a/20,b/20,c/20);const d=(o[0]-rgb[0])*(o[0]-rgb[0])+(o[1]-rgb[1])*(o[1]-rgb[1])+(o[2]-rgb[2])*(o[2]-rgb[2])+(a+b+c)*.4;if(d<bd){bd=d;best=[a/20,b/20,c/20]}}
  MIX=m;return best}
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const polyP=(cx,cy,r1,L)=>(u,w)=>{const th=u/L*Math.PI*2-Math.PI/2,rr=r1-w;return[cx+rr*Math.cos(th),cy+rr*Math.sin(th)]};
function inkNR(g,pts,w,a){ink(g,pts,w,a,false)}

// ---------- 花 ----------
function peony(g,P,u,w,s,dir,lw){for(let L=0;L<3;L++){const n=7-L,rad=s*(.56-L*.15);for(let i=0;i<n;i++){const a=dir+Math.PI*2*i/n+L*.35;const pts=MP(P,xf(petal(rad,rad*.6),u,w,a));wash(g,pts,.3+L*.14,'f');ink(g,pts.concat([pts[0]]),lw*.75)}}
  const c=P(u,w);g.fillStyle=rgba((PAL&&PAL.c)||COBD,.85);g.beginPath();g.arc(c[0],c[1],Math.max(1,s*.06),0,7);g.fill()}
function ju(g,P,u,w,s,dir,lw){for(let L=0;L<2;L++){const n=16,rad=s*(.5-L*.18);for(let i=0;i<n;i++){const a=dir+Math.PI*2*(i+L*.5)/n;const pts=MP(P,xf(petal(rad,rad*.13),u,w,a));wash(g,pts,.35+L*.2,'f');ink(g,pts.concat([pts[0]]),lw*.5)}}
  const c=P(u,w);g.fillStyle=rgba((PAL&&PAL.c)||COBD,.85);g.beginPath();g.arc(c[0],c[1],Math.max(1,s*.08),0,7);g.fill()}
function plum(g,P,u,w,s,dir,lw){for(let i=0;i<5;i++){const a=dir+Math.PI*2*i/5;const pts=MP(P,xf(petal(s*.34,s*.2),u,w,a));wash(g,pts,.45,'f');ink(g,pts.concat([pts[0]]),lw*.7)}
  for(let i=0;i<6;i++){const a=i*1.05;const p=P(u+Math.cos(a)*s*.12,w+Math.sin(a)*s*.12);g.fillStyle=rgba((PAL&&PAL.c)||COBD,.8);g.beginPath();g.arc(p[0],p[1],Math.max(.8,s*.025),0,7);g.fill()}}
const FLW={lotus:(...a)=>lotus(...a),peony,ju,plum};
function chanzhi(g,P,L,h,b){FLOWERF=(b&&FLW[b[3]])||null;chanzhi0(g,P,L,h);FLOWERF=null}

// ---------- 鸟、鱼 ----------
function fish(g,P,u,w,len,an,lw,role){const body=MP(P,xf(petal(len,len*.3),u,w,an));wash(g,body,.5,role||'f');ink(g,body.concat([body[0]]),lw);
  const tl=[[len*.02,0],[-len*.3,-len*.22],[-len*.2,0],[-len*.3,len*.22],[len*.02,0]];const tp=MP(P,xf(tl,u,w,an));wash(g,tp,.4,role||'f');ink(g,tp,lw);
  const e=P(...xf([[len*.8,-len*.05]],u,w,an)[0]);g.fillStyle=rgba(COB,.95);g.beginPath();g.arc(e[0],e[1],Math.max(1,lw*1.1),0,7);g.fill();
  for(let k=1;k<4;k++){const sx=len*(.28+k*.13);ink(g,MP(P,xf([[sx,-len*.15],[sx-len*.05,0],[sx,len*.15]],u,w,an)),lw*.5)}
  ink(g,MP(P,xf([[len*.5,len*.2],[len*.38,len*.4],[len*.3,len*.22]],u,w,an)),lw*.6);ink(g,MP(P,xf([[len*.5,-len*.2],[len*.38,-len*.38],[len*.3,-len*.22]],u,w,an)),lw*.6)}
function bird(g,P,u,w,s,an,lw){const body=MP(P,xf(petal(s,s*.36),u,w,an));wash(g,body,.6,'w');ink(g,body.concat([body[0]]),lw);
  const wing=MP(P,xf(petal(s*.7,s*.2),u+Math.cos(an)*s*.2,w+Math.sin(an)*s*.2-s*.05,an-.25));wash(g,wing,.5,'l');ink(g,wing.concat([wing[0]]),lw*.8);
  const tail=MP(P,xf(petal(s*.8,s*.12),u,w,an+Math.PI+.25));wash(g,tail,.6,'w');ink(g,tail.concat([tail[0]]),lw*.8);
  const hd=xf([[s*1.02,0]],u,w,an)[0],hp=P(hd[0],hd[1]);g.fillStyle=rgba((PAL&&PAL.w)||COB,.75);g.beginPath();g.arc(hp[0],hp[1],s*.2,0,7);g.fill();g.strokeStyle=rgba(COB,.9);g.lineWidth=lw;g.stroke();
  ink(g,MP(P,xf([[s*1.18,-s*.04],[s*1.42,s*.04],[s*1.18,s*.1]],u,w,an)),lw);const ey=P(...xf([[s*1.08,-s*.06]],u,w,an)[0]);g.fillStyle='#111';g.beginPath();g.arc(ey[0],ey[1],Math.max(1,s*.04),0,7);g.fill()}

// ---------- 陶瓷纹样带 ----------
const BAND={};
BAND.jy=(g,P,L,h,b)=>{const up=b[3]!==0;const n=Math.max(4,Math.round(L/(h*.45))),pw=L/n,lw=h*.03,d=up?1:-1;
  for(let i=0;i<n;i++){const u0=i*pw,cx=u0+pw/2;const wb=up?h:0,wt=up?h*.04:h*.96;
    const o=bez([u0+pw*.06,wb],[u0+pw*.02,(wb+wt)/2],[cx-pw*.1,wt+d*h*.12],[cx,wt]).concat(bez([cx,wt],[cx+pw*.1,wt+d*h*.12],[u0+pw*.98,(wb+wt)/2],[u0+pw*.94,wb]).slice(1));
    wash(g,MP(P,o),.18,'b');ink(g,MP(P,o),lw);ink(g,MP(P,[[cx,wb],[cx,wt+d*h*.1]]),lw*.8);
    for(let k=1;k<5;k++){const t=k/5,y=lerp(wb,wt,t*.85),hw=pw*.36*(1-t*.8);inkNR(g,MP(P,[[cx,y],[cx-hw,y+d*h*.06]]),lw*.5);inkNR(g,MP(P,[[cx,y],[cx+hw,y+d*h*.06]]),lw*.5)}}};
BAND.yr=(g,P0,L,h,b)=>{const P=b[3]?(u,w)=>P0(u,h-w):P0;const n=Math.max(4,Math.round(L/(h*1.5))),pw=L/n,lw=h*.03;
  for(let i=0;i<n;i++){const u0=i*pw,cx=u0+pw/2;
    const o=bez([u0,0],[u0+pw*.05,h*.55],[cx-pw*.32,h*.62],[cx-pw*.18,h*.8]).concat(bez([cx-pw*.18,h*.8],[cx-pw*.12,h*.95],[cx,h*.98],[cx,h*.86]).slice(1),bez([cx,h*.86],[cx,h*.98],[cx+pw*.12,h*.95],[cx+pw*.18,h*.8]).slice(1),bez([cx+pw*.18,h*.8],[cx+pw*.32,h*.62],[u0+pw*.95,h*.55],[u0+pw,0]).slice(1));
    wash(g,MP(P,o),.22,'b');ink(g,MP(P,o),lw);ink(g,MP(P,o.map(p=>[cx+(p[0]-cx)*.72,p[1]*.8])),lw*.7);
    spiral(g,P,cx-pw*.2,h*.6,h*.08,0,1,lw*.6);spiral(g,P,cx+pw*.2,h*.6,h*.08,Math.PI,-1,lw*.6);
    const fl=MP(P,xf(petal(h*.28,h*.09),cx,h*.22,Math.PI/2));wash(g,fl,.6,'f');ink(g,fl.concat([fl[0]]),lw*.6)}};
BAND.jc=(g,P,L,h)=>{const n=Math.max(2,Math.round(L/(h*1.6))),lam=L/n,A=h*.22,mid=h*.5,lw=h*.04;const vine=[];for(let u=0;u<=L+.1;u+=Math.max(2,L/360))vine.push([u,mid+A*Math.sin(2*Math.PI*u/lam)]);ink(g,MP(P,vine),lw);
  for(let k=0;k<n*2;k++){const uk=(k+.25)*lam/2,vw=mid+A*Math.sin(2*Math.PI*uk/lam),sd=k%2?1:-1;spiral(g,P,uk+lam*.1,vw+sd*h*.2,h*.12,0,sd,lw*.7);leaf(g,P,uk,vw,h*.3,sd*-Math.PI/2+.6,lw*.7);leaf(g,P,uk+lam*.05,vw,h*.22,sd*-Math.PI/2-.7,lw*.6)}};
function spray(g,P,cx,cy,s,lw,fl){const st=bez([cx-s*1.1,cy+s*1.2],[cx-s*.4,cy+s*.8],[cx-s*.2,cy+s*.2],[cx+s*.15,cy-s*.1]);ink(g,MP(P,st),lw);
  leaf(g,P,cx-s*.75,cy+s*1.0,s*.75,-2.5,lw*.7);leaf(g,P,cx-s*.3,cy+s*.55,s*.7,-.4,lw*.7);leaf(g,P,cx+s*.05,cy+s*.75,s*.6,.5,lw*.6);
  (FLW[fl]||peony)(g,P,cx+s*.2,cy-s*.2,s*.95,-Math.PI/2,lw*.8);const bd=MP(P,xf(petal(s*.45,s*.17),cx-s*.65,cy+s*.2,-2.2));wash(g,bd,.5,'f');ink(g,bd.concat([bd[0]]),lw*.6)}
BAND.zz=(g,P,L,h,b)=>{const n=Math.max(2,Math.round(L/(h*1.3))),pw=L/n;for(let i=0;i<n;i++)spray(g,P,(i+.5)*pw,h*.48,h*.26,h*.03,b[3])};
BAND.yz=(g,P,L,h)=>{const n=Math.max(2,Math.round(L/(h*1.9))),pw=L/n,lw=h*.025;for(let i=0;i<n;i++){const u=(i+.5)*pw,d=i%2?1:-1;fish(g,P,u-d*h*.35,h*.5+(i%2?-1:1)*h*.06,h*.62,d>0?0:Math.PI,lw);
    const wx=u+pw*.45;for(let k=0;k<3;k++){const x0=wx+(k-1)*h*.12,pts=[];for(let t=0;t<=1;t+=.05)pts.push([x0+Math.sin(t*9+k)*h*.05,h*(.98-t*(.6+k*.08))]);ink(g,MP(P,pts),lw*.7);for(let t=.2;t<.9;t+=.22){const p=pts[Math.round(t*20)];leaf(g,P,p[0],p[1],h*.1,(k%2?-1:1)*1.2-Math.PI/2,lw*.4)}}}};
BAND.yun=(g,P,L,h)=>{const n=Math.max(3,Math.round(L/(h*1.2))),pw=L/n,lw=h*.04;for(let i=0;i<n;i++){const u=(i+.5)*pw,w=h*(.42+(i%2?.12:-.06));spiral(g,P,u-pw*.13,w,h*.18,0,1,lw);spiral(g,P,u+pw*.13,w,h*.18,Math.PI,-1,lw);ink(g,MP(P,bez([u-pw*.13,w+h*.18],[u,w+h*.34],[u+pw*.25,w+h*.3],[u+pw*.45,w+h*.12])),lw*.8)}};
BAND.jb=(g,P,L,h,b)=>{const n=Math.max(8,Math.round(L/(h*.26))),pw=L/n,lw=h*.025;for(let i=0;i<n;i++){const cx=(i+.5)*pw;const pts=MP(P,xf(petal(h*.9,pw*.42),cx,b[3]?h*.05:h*.95,b[3]?Math.PI/2:-Math.PI/2));wash(g,pts,.4,'f');ink(g,pts.concat([pts[0]]),lw)}};
BAND.dot=(g,P,L,h)=>{const r=mulberry32((L*7)|0);const n=Math.round(L/(h*.5));for(let i=0;i<n;i++){const p=P(r()*L,h*(.15+r()*.7));const rr=h*(.06+r()*.08);g.fillStyle=rgba((PAL&&PAL[r()<.5?'f':'l'])||COB,.75);g.beginPath();g.arc(p[0],p[1],rr,0,7);g.fill()}};
BAND.kg=(g,P,L,h,b)=>{const n=b[3]||Math.max(4,Math.round(L/(h*1.1))),pw=L/n,lw=h*.025;for(let i=0;i<n;i++){const u0=i*pw+pw*.07,u1=(i+1)*pw-pw*.07,cx=(u0+u1)/2;
    const o=[[u0,h*.2]].concat(bez([u0,h*.2],[u0,h*.04],[cx,h*.1],[cx,h*.03]).slice(1),bez([cx,h*.03],[cx,h*.1],[u1,h*.04],[u1,h*.2]).slice(1),[[u1,h*.9],[u0,h*.9],[u0,h*.2]]);
    ink(g,MP(P,o),lw);ink(g,MP(P,o.map(p=>[cx+(p[0]-cx)*.9,h*.5+(p[1]-h*.5)*.9])),lw*.5);
    if(i%2)spray(g,P,cx,h*.52,Math.min(pw,h)*.2,lw,'ju');else{for(let k=0;k<3;k++)leaf(g,P,cx,h*.82,h*.42,-Math.PI/2+(k-1)*.45,lw*.7);plum(g,P,cx,h*.38,h*.24,-Math.PI/2,lw)}
    if(i<n){const sep=u1+pw*.07;inkNR(g,MP(P,[[sep,h*.12],[sep,h*.95]]),lw*1.4)}}};
BAND.rice=(g,P,L,h)=>{const rows=2;for(let k=0;k<rows;k++){const w=h*(.3+k*.42);const n=Math.round(L/(h*.24));for(let i=0;i<n;i++){const u=(i+(k%2)*.5)*L/n;const pts=MP(P,xf(petal(h*.28,h*.06),u,w-h*.14,Math.PI/2));
  g.save();g.beginPath();g.moveTo(pts[0][0],pts[0][1]);pts.forEach(p=>g.lineTo(p[0],p[1]));g.closePath();g.fillStyle='rgba(205,228,240,.9)';g.fill();g.strokeStyle='rgba(120,160,190,.55)';g.lineWidth=Math.max(1,h*.012);g.stroke();g.restore()}}};
BAND.saw=(g,P,L,h)=>{const n=Math.max(12,Math.round(L/(h*.5))),pw=L/n,lw=h*.05;const pts=[];for(let i=0;i<=n;i++){pts.push([i*pw,h*.9]);if(i<n)pts.push([i*pw+pw/2,h*.1])}ink(g,MP(P,pts),lw)};
// ---------- 青铜纹样带 ----------
function leiCell(g,P,u0,w0,s,lw){const q=s/8;const G=[[0,0],[8,0],[8,8],[1,8],[1,1],[7,1],[7,7],[2,7],[2,2],[6,2],[6,6],[3,6],[3,3],[5,3],[5,5]];inkNR(g,MP(P,G.map(p=>[u0+p[0]*q,w0+p[1]*q])),lw,.75)}
BAND.lei=(g,P,L,h)=>{const rows=Math.max(1,Math.round(h/(h>40*DPR?h*.5:h)));const s=h/rows;for(let j=0;j<rows;j++)for(let u=0;u<L;u+=s)leiCell(g,P,u+s*.08,j*s+s*.08,s*.84,Math.max(.6,s*.05))};
BAND.tt=(g,P,L,h)=>{BAND.lei(g,P,L,h);const n=Math.max(1,Math.round(L/(h*2.4))),pw=L/n,lw=h*.04;
  for(let i=0;i<n;i++){const uc=(i+.5)*pw;
    const nose=[[uc-h*.06,h*.08],[uc+h*.06,h*.08],[uc+h*.08,h*.9],[uc-h*.08,h*.9]];wash(g,MP(P,nose),.85,'b');ink(g,MP(P,nose.concat([nose[0]])),lw*.6);
    [-1,1].forEach(sd=>{const ex=uc+sd*h*.34,ey=h*.48;const eye=MP(P,xf(petal(h*.28,h*.13),ex-sd*h*.14,ey,sd>0?0:Math.PI));wash(g,eye,.9,'b');ink(g,eye.concat([eye[0]]),lw);
      const ep=P(ex,ey);g.fillStyle=rgba(INK.emb||[200,190,150],.5);g.beginPath();g.arc(ep[0],ep[1],h*.04,0,7);g.fill();
      const horn=bez([uc+sd*h*.1,h*.28],[uc+sd*h*.3,h*.05],[uc+sd*h*.62,h*.06],[uc+sd*h*.66,h*.24]);ink(g,MP(P,horn),lw*1.4);spiral(g,P,uc+sd*h*.6,h*.26,h*.1,sd>0?Math.PI:0,sd,lw);
      const jaw=bez([uc+sd*h*.1,h*.72],[uc+sd*h*.3,h*.95],[uc+sd*h*.58,h*.92],[uc+sd*h*.62,h*.74]);ink(g,MP(P,jaw),lw*1.4);spiral(g,P,uc+sd*h*.58,h*.76,h*.09,sd>0?Math.PI:0,-sd,lw);
      const bd=[[uc+sd*h*.66,h*.4],[uc+sd*pw*.48,h*.36],[uc+sd*pw*.48,h*.58],[uc+sd*h*.66,h*.56]];wash(g,MP(P,bd),.7,'b');ink(g,MP(P,bd.concat([bd[0]])),lw*.7);
      spiral(g,P,uc+sd*pw*.4,h*.47,h*.07,0,sd,lw*.7)})}};
BAND.kl=(g,P,L,h)=>{const n=Math.max(2,Math.round(L/(h*1.6))),pw=L/n,lw=h*.06;for(let i=0;i<n;i++){const u=i*pw;const s=bez([u+pw*.1,h*.7],[u+pw*.3,h*.1],[u+pw*.6,h*.9],[u+pw*.85,h*.35]);ink(g,MP(P,s),lw);spiral(g,P,u+pw*.85,h*.42,h*.12,Math.PI,1,lw*.7);
  const e=P(u+pw*.18,h*.55);g.fillStyle=rgba(COB,.9);g.beginPath();g.arc(e[0],e[1],h*.07,0,7);g.fill();inkNR(g,MP(P,[[u+pw*.1,h*.7],[u+pw*.02,h*.86]]),lw*.7)}};
BAND.ql=(g,P,L,h)=>{const n=Math.max(2,Math.round(L/(h*1.8))),pw=L/n,lw=h*.08;for(let i=0;i<n;i++){const u=i*pw;spiral(g,P,u+pw*.2,h*.42,h*.2,0,1,lw);spiral(g,P,u+pw*.8,h*.58,h*.2,Math.PI,1,lw);ink(g,MP(P,bez([u+pw*.2,h*.62],[u+pw*.45,h*.75],[u+pw*.55,h*.25],[u+pw*.8,h*.38])),lw);
  const e=P(u+pw*.5,h*.5);g.fillStyle=rgba(COB,.9);g.beginPath();g.ellipse(e[0],e[1],h*.07,h*.05,0,0,7);g.fill()}};
BAND.hd=(g,P,L,h)=>{const n=Math.max(2,Math.round(L/(h*2))),lam=L/n,lw=h*.05;[[.28,.5],[.5,.72]].forEach(([a,b2])=>{});
  const up=[],dn=[];for(let u=0;u<=L+.1;u+=Math.max(2,L/300)){const s=Math.sin(2*Math.PI*u/lam);up.push([u,h*(.5-.28*s)-h*.12]);dn.push([u,h*(.5-.28*s)+h*.12])}
  wash(g,MP(P,up.concat(dn.slice().reverse())),.55,'b');ink(g,MP(P,up),lw);ink(g,MP(P,dn),lw);
  for(let k=0;k<n*2;k++){const u=(k+.5)*lam/2,top=k%2===0;const pts=MP(P,xf(petal(lam*.22,h*.08),u-lam*.11,top?h*.82:h*.18,0));wash(g,pts,.6,'b');ink(g,pts.concat([pts[0]]),lw*.6)}};
BAND.wl=(g,P,L,h)=>{const n=Math.max(2,Math.round(h/(5*DPR+h*.12)));for(let k=0;k<n;k++){const w=(k+.5)*h/n;ink(g,MP(P,[[0,w],[L,w]]),h/n*.28,.8)}};
BAND.zh=(g,P,L,h)=>{const n=Math.max(4,Math.round(L/(h*1.1))),pw=L/n,lw=h*.06;for(let i=0;i<n;i++){const u0=i*pw+pw*.08,u1=(i+1)*pw-pw*.08;[[.12,.88],[.32,.68]].forEach(([a,b2],k)=>{const o=bez([u0+k*pw*.12,h*.5],[u0+k*pw*.12,h*a],[u1-k*pw*.12,h*a],[u1-k*pw*.12,h*.5]).concat(bez([u1-k*pw*.12,h*.5],[u1-k*pw*.12,h*b2],[u0+k*pw*.12,h*b2],[u0+k*pw*.12,h*.5]).slice(1));ink(g,MP(P,o),lw*(k?.7:1))})}};
BAND.ph=(g,P,L,h)=>{const s=h/2;for(let j=0;j<2;j++)for(let u=(j%2)*s*.5;u<L;u+=s){const c=[u+s*.5,j*s+s*.5],pts=[];for(let t=0;t<=3*Math.PI;t+=.3){const rr=s*.42*(1-t/(3.3*Math.PI));pts.push([c[0]+rr*Math.cos(t+j),c[1]+rr*Math.sin(t+j)])}inkNR(g,MP(P,pts),Math.max(.8,s*.07),.85);
  inkNR(g,MP(P,[[c[0]+s*.42,c[1]],[c[0]+s*.7,c[1]-s*.3]]),Math.max(.8,s*.07),.8)}};
function boss(g,x,y,r){const gr=g.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);gr.addColorStop(0,'rgba(230,220,180,.55)');gr.addColorStop(.5,rgba(COB,.35));gr.addColorStop(1,rgba(COBD,.75));g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
BAND.mei=(g,P,L,h)=>{const cx=L/2;[-1,1].forEach(sd=>{for(let gI=0;gI<2;gI++)for(let j=0;j<3;j++){const y=h*(.12+gI*.48+j*.16);for(let i=0;i<3;i++){const x=cx+sd*L*(.1+i*.07);const p=P(x,y);boss(g,p[0],p[1],h*.045)}}
  BAND.ph(g,(u,w)=>P(cx+sd*L*.08+u,h*.44+w),L*.2,h*.12)})};
BAND.ru=(g,P,L,h)=>{const n=Math.max(4,Math.round(L/(h*.9)));for(let i=0;i<n;i++){const p=P((i+.5)*L/n,h*.5);boss(g,p[0],p[1],h*.28)}};
BAND.lg=(g,P,L,h)=>{const s=Math.max(6*DPR,L*.18);for(let u=-h;u<L+h;u+=s){inkNR(g,MP(P,[[u,0],[u+h*.5,h]]),Math.max(.8,s*.08),.55);inkNR(g,MP(P,[[u+h*.5,0],[u,h]]),Math.max(.8,s*.08),.55)}
  for(let w=s*.5;w<h;w+=s)for(let u=s*.5;u<L;u+=s){const p=P(u,w);g.fillStyle=rgba(COBD,.35);g.beginPath();g.moveTo(p[0],p[1]-s*.3);g.lineTo(p[0]+s*.18,p[1]);g.lineTo(p[0],p[1]+s*.3);g.lineTo(p[0]-s*.18,p[1]);g.fill()}};
BAND.cj=(g,P,L,h)=>{const sv=COB,svg=INK.glow;INK.glow=0;const n=Math.max(2,Math.round(L/(h*1.4))),pw=L/n;for(let i=0;i<n;i++){const u=i*pw;COB=i%2?[226,226,220]:[222,180,80];
  ink(g,MP(P,bez([u,h*.85],[u+pw*.3,h*.95],[u+pw*.4,h*.2],[u+pw*.7,h*.3])),h*.05);spiral(g,P,u+pw*.66,h*.42,h*.16,Math.PI,1,h*.04);ink(g,MP(P,bez([u+pw*.2,h*.1],[u+pw*.45,h*.05],[u+pw*.6,h*.6],[u+pw*.95,h*.55])),h*.03);spiral(g,P,u+pw*.25,h*.25,h*.1,0,-1,h*.03)}COB=sv;INK.glow=svg};
BAND.ring=(g,P,L,h,b)=>{const xs=b[3]||[.2,.8];xs.forEach(f=>{const c=P(L*f,h*.35);const s=h*.3;g.fillStyle=rgba(COBD,.6);g.beginPath();g.ellipse(c[0],c[1],s*.7,s*.55,0,0,7);g.fill();
  [-1,1].forEach(sd=>{g.fillStyle=rgba(COB,.95);g.beginPath();g.arc(c[0]+sd*s*.28,c[1]-s*.1,s*.12,0,7);g.fill()});g.strokeStyle=rgba(COBD,.9);g.lineWidth=s*.16;g.beginPath();g.arc(c[0],c[1]+s*.95,s*.6,0,7);g.stroke();
  g.strokeStyle='rgba(220,210,170,.35)';g.lineWidth=s*.05;g.beginPath();g.arc(c[0]-s*.04,c[1]+s*.9,s*.6,3.6,5.6);g.stroke()})};

// ---------- 盘心/镜背 ----------
const MED={};
MED.spray=(g,cx,cy,Rr,b)=>spray(g,(u,w)=>[u,w],cx,cy+Rr*.05,Rr*(b[1]||.2),Rr*.012,b[2]);
MED.fish2=(g,cx,cy,Rr,b)=>{const P=(u,w)=>[u,w],s=Rr*(b[1]||.3),lw=Rr*.011;fish(g,P,cx-s*.55,cy-s*.42,s*1.05,0,lw);fish(g,P,cx+s*.55,cy+s*.42,s*1.05,Math.PI,lw)};
MED.lotusTop=(g,cx,cy,Rr,b)=>{const P=(u,w)=>[u,w],R0=Rr*(b[1]||.3),lw=Rr*.01;for(let L=2;L>=0;L--){const n=8+L*4,rad=R0*(.45+L*.28);for(let i=0;i<n;i++){const a=Math.PI*2*(i+L*.5)/n;const pts=MP(P,xf(petal(rad,rad*(.42-L*.06)),cx,cy,a));wash(g,pts,.45+(2-L)*.15,['f','l','b'][L]);ink(g,pts.concat([pts[0]]),lw)}}
  g.fillStyle=rgba((PAL&&PAL.c)||[200,160,60],.95);g.beginPath();g.arc(cx,cy,R0*.28,0,7);g.fill();for(let i=0;i<7;i++){const a=i*.9;g.fillStyle='rgba(80,60,30,.7)';g.beginPath();g.arc(cx+Math.cos(a)*R0*.15*(i?1:0),cy+Math.sin(a)*R0*.15*(i?1:0),R0*.035,0,7);g.fill()}};
MED.knob=(g,cx,cy,Rr,b)=>{const r0=Rr*(b[1]||.11);const P=(u,w)=>[u,w];if(b[2]!=='plain'){for(let i=0;i<4;i++){const pts=MP(P,xf(petal(r0*2.1,r0*.9),cx,cy,i*Math.PI/2+Math.PI/4));wash(g,pts,.45,'b');ink(g,pts.concat([pts[0]]),Rr*.01)}}
  boss(g,cx,cy,r0);g.strokeStyle=rgba(COBD,.8);g.lineWidth=Rr*.012;g.beginPath();g.arc(cx,cy,r0*1.25,0,7);g.stroke()};
MED.lianhu=(g,cx,cy,Rr,b)=>{const r1=Rr*b[1],n=b[2]||8,pts=[];for(let i=0;i<=n*24;i++){const t=i/(n*24)*Math.PI*2,k=(t*n/(Math.PI*2))%1;const rr=r1*(1-.16*Math.sin(Math.PI*k));pts.push([cx+Math.cos(t)*rr,cy+Math.sin(t)*rr])}ink(g,pts,Rr*.014)};
MED.mtext=(g,cx,cy,Rr,b)=>{const t=b[2],r1=Rr*b[1],n=t.length,sz=Rr*(b[3]||.1);g.save();g.font=`${sz}px ${KAI}`;g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<n;i++){const a=-Math.PI/2+Math.PI*2*i/n;g.save();g.translate(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);g.rotate(a+Math.PI/2);g.fillStyle=rgba(INK.emb||[220,210,170],.5);g.fillText(t[i],-sz*.05,-sz*.05);g.fillStyle=rgba(COB,.95);g.fillText(t[i],0,0);g.restore()}g.restore()};
MED.feather=(g,cx,cy,Rr,b)=>{const r=mulberry32(77);const n=Math.round(Rr*Rr/(14*DPR*14*DPR));for(let i=0;i<n;i++){const a=r()*6.28,d=Rr*(b[1]||.25)+r()*Rr*((b[2]||.85)-(b[1]||.25));const x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d,s=Rr*.035,an=r()*6.28;inkNR(g,[[x,y],[x+Math.cos(an)*s,y+Math.sin(an)*s],[x+Math.cos(an+1.6)*s*.6,y+Math.sin(an+1.6)*s*.6]],Rr*.007,.6)}};
MED.shan=(g,cx,cy,Rr,b)=>{const lw=Rr*.035;for(let i=0;i<4;i++){const a=i*Math.PI/2+.35;const c=Math.cos(a),s=Math.sin(a);const T=(x,y)=>[cx+(x*c-y*s),cy+(x*s+y*c)];const r0=Rr*.42,hh=Rr*.26,ww=Rr*.2;
  const sh=[[-ww,0],[ww,0]].map(p=>T(p[0],r0+p[1]));ink(g,sh,lw);[-ww,0,ww].forEach((x,k)=>ink(g,[T(x,r0),T(x,r0+(k===1?hh:hh*.62))],lw));ink(g,[T(-ww,r0+hh*.62),T(-ww-Rr*.04,r0+hh*.7)],lw*.8);ink(g,[T(ww,r0+hh*.62),T(ww+Rr*.04,r0+hh*.7)],lw*.8)}};
MED.guiju=(g,cx,cy,Rr,b)=>{const s=Rr*.3,lw=Rr*.016;ink(g,[[cx-s,cy-s],[cx+s,cy-s],[cx+s,cy+s],[cx-s,cy+s],[cx-s,cy-s]],lw);
  for(let i=0;i<4;i++){const a=i*Math.PI/2,c=Math.cos(a),sn=Math.sin(a);const T=(x,y)=>[cx+x*c-y*sn,cy+x*sn+y*c];
    ink(g,[T(-s*.25,-s*1.12),T(s*.25,-s*1.12)],lw);ink(g,[T(0,-s*1.12),T(0,-s*1.01)],lw);
    ink(g,[T(-s*.2,-Rr*.72),T(s*.2,-Rr*.72)],lw);ink(g,[T(0,-Rr*.72),T(0,-Rr*.6)],lw);
    ink(g,[T(-Rr*.5,-Rr*.5),T(-Rr*.42,-Rr*.42)],lw);ink(g,[T(-Rr*.5,-Rr*.5),T(-Rr*.58,-Rr*.42)],lw);ink(g,[T(-Rr*.5,-Rr*.5),T(-Rr*.42,-Rr*.58)],lw);
    const p=T(Rr*.42,-Rr*.42*0);boss(g,...T(s*.65,-s*1.55),Rr*.04);boss(g,...T(-s*.65,-s*1.55),Rr*.04);
    const P=(u,w)=>T(u,w);spiral(g,P,s*1.25,-s*1.45,Rr*.06,a,1,lw*.6)}};
MED.grape=(g,cx,cy,Rr,b)=>{const r=mulberry32(91),lw=Rr*.012,P=(u,w)=>[u,w];const r1=Rr*(b[1]||.6);const vine=[];for(let i=0;i<=200;i++){const t=i/200*Math.PI*2;const rr=r1+Rr*.06*Math.sin(t*7);vine.push([cx+Math.cos(t)*rr,cy+Math.sin(t)*rr])}ink(g,vine,lw);
  for(let k=0;k<7;k++){const a=k/7*Math.PI*2+.2;const gx=cx+Math.cos(a)*r1,gy=cy+Math.sin(a)*r1;for(let j=0;j<11;j++){const rr=Rr*.032;const ox=(r()-.5)*Rr*.08,oy=(r()-.5)*Rr*.08+j*Rr*.008;boss(g,gx+ox,gy+oy,rr)}
    leaf(g,P,cx+Math.cos(a+.45)*r1,cy+Math.sin(a+.45)*r1,Rr*.12,a+.45+Math.PI/2,lw);spiral(g,P,cx+Math.cos(a-.35)*r1*.86,cy+Math.sin(a-.35)*r1*.86,Rr*.04,a,1,lw*.7)}};
MED.birds=(g,cx,cy,Rr,b)=>{const P=(u,w)=>[u,w],lw=Rr*.012;bird(g,P,cx-Rr*.42,cy-Rr*.04,Rr*.22,-.3,lw*1.4);bird(g,P,cx+Rr*.42,cy+Rr*.04,Rr*.22,Math.PI-.3,lw*1.4);spray(g,P,cx+Rr*.04,cy-Rr*.5,Rr*.15,lw*1.3,'plum');spray(g,P,cx-Rr*.04,cy+Rr*.48,Rr*.15,lw*1.3,'peony')};
MED.txtc=(g,cx,cy,Rr,b)=>{g.save();g.font=`${Rr*(b[2]||.16)}px ${KAI}`;g.textAlign='center';g.textBaseline='middle';const t=b[1];const sz=Rr*(b[2]||.16);
  if(t.length===4){[[1,-1],[1,1],[-1,-1],[-1,1]].forEach((q,i)=>{g.fillStyle=rgba(COB,.95);g.fillText(t[i],cx+q[0]*sz*.62,cy+q[1]*sz*.62)})}else{g.fillStyle=rgba(COB,.95);for(let i=0;i<t.length;i++)g.fillText(t[i],cx,cy+(i-(t.length-1)/2)*sz*1.1)}g.restore()};

// ---------- 釉面/材质效果 ----------
function lowres(aw,ah,res,fn){const w=Math.max(8,Math.round(aw/res)),h=Math.max(8,Math.round(ah/res));const c=mk(w,h),x=c.getContext('2d'),id=x.createImageData(w,h),d=id.data;
  for(let y=0;y<h;y++)for(let i=0;i<w;i++){const o=fn(i/w,y/h);if(!o)continue;const k=(y*w+i)*4;d[k]=o[0];d[k+1]=o[1];d[k+2]=o[2];d[k+3]=o[3]*255}x.putImageData(id,0,0);return c}
const FX={};
FX.blot=(g,lv,aw,ah,e)=>{const [_,col,thr,al,sc,sy,sd]=e;const s=lv.seed+(sd||3);g.save();g.imageSmoothingEnabled=true;
  g.drawImage(lowres(aw,ah,3*DPR,(x,y)=>{const v=fbm(s,x*sc,y*sc*(sy||1));const a=sstep(thr,thr+.1,v)*al;return a>0?[col[0],col[1],col[2],a]:null}),0,0,aw,ah);g.restore()};
FX.vgrad=(g,lv,aw,ah,e)=>{const [_,c0,a0,c1,a1,y0,y1]=e;const gr=g.createLinearGradient(0,ah*(y0||0),0,ah*(y1==null?1:y1));gr.addColorStop(0,rgba(c0,a0));gr.addColorStop(1,rgba(c1,a1));g.fillStyle=gr;g.fillRect(0,0,aw,ah)};
FX.rgrad=(g,lv,aw,ah,e)=>{const [_,c0,a0,c1,a1,r0,r1]=e;const R=aw/2;const gr=g.createRadialGradient(R,ah/2,R*(r0||0),R,ah/2,R*(r1||1));gr.addColorStop(0,rgba(c0,a0));gr.addColorStop(1,rgba(c1,a1));g.fillStyle=gr;g.fillRect(0,0,aw,ah)};
FX.crack=(g,lv,aw,ah,e)=>{const [_,cell,col,al,lw,sd]=e;const cs=Math.max(6,aw*cell),r=mulberry32(lv.seed+(sd||11));const nx=Math.ceil(aw/cs)+2,ny=Math.ceil(ah/cs)+2,pts=new Float32Array(nx*ny*2);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){pts[(j*nx+i)*2]=(i-1+r())*cs;pts[(j*nx+i)*2+1]=(j-1+r())*cs}
  const st=Math.max(1,Math.round(DPR)),w=Math.ceil(aw/st),h=Math.ceil(ah/st),lab=new Int32Array(w*h);
  for(let y=0;y<h;y++){const py=y*st,gj=Math.floor(py/cs)+1;for(let x=0;x<w;x++){const px=x*st,gi=Math.floor(px/cs)+1;let best=0,bd=1e18;
    for(let dj=-1;dj<=1;dj++){const jj=gj+dj;if(jj<0||jj>=ny)continue;for(let di=-1;di<=1;di++){const ii=gi+di;if(ii<0||ii>=nx)continue;const k=jj*nx+ii,dx=pts[k*2]-px,dy=pts[k*2+1]-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best=k}}}lab[y*w+x]=best}}
  const c=mk(w,h),cx=c.getContext('2d'),id=cx.createImageData(w,h),d=id.data;for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){const l=lab[y*w+x];if(l!==lab[y*w+x+1]||l!==lab[(y+1)*w+x]){const o=(y*w+x)*4;d[o]=col[0];d[o+1]=col[1];d[o+2]=col[2];d[o+3]=255*al}}
  cx.putImageData(id,0,0);g.save();g.imageSmoothingEnabled=true;for(let k=0;k<(lw||1);k++)g.drawImage(c,k*.6,k*.4,w*st,h*st);g.restore()};
FX.streak=(g,lv,aw,ah,e)=>{const [_,cols,n,al]=e;const r=mulberry32(lv.seed+21),R=aw/2,plate=lv.type==='plate';g.save();g.lineCap='round';
  for(let i=0;i<n;i++){const c=cols[(r()*cols.length)|0];g.strokeStyle=rgba(c,al*(.4+r()*.6));g.lineWidth=DPR*(.5+r()*1.4);g.beginPath();
    if(plate){const a=r()*6.283,r0=R*(.12+r()*.35),r1=R*(.8+r()*.2),bend=(r()-.5)*.08;g.moveTo(R+Math.cos(a)*r0,R+Math.sin(a)*r0);g.quadraticCurveTo(R+Math.cos(a+bend)*(r0+r1)/2,R+Math.sin(a+bend)*(r0+r1)/2,R+Math.cos(a)*r1,R+Math.sin(a)*r1)}
    else{const x=r()*aw,y0=ah*r()*.1,y1=ah*(.35+r()*.5);g.moveTo(x,y0);g.lineTo(x+(r()-.5)*aw*.03,y1)}g.stroke()}g.restore()};
FX.spots=(g,lv,aw,ah,e)=>{const [_,n,rmin,rmax,kind]=e;const r=mulberry32(lv.seed+31),R=aw/2;
  for(let i=0;i<n;i++){let x,y;if(lv.type==='plate'){const a=r()*6.283,d=R*Math.sqrt(r())*.92;x=R+Math.cos(a)*d;y=R+Math.sin(a)*d}else{x=r()*aw;y=r()*ah*.8}
    const rr=aw*(rmin+r()*(rmax-rmin));
    if(kind==='yohen'){const gr=g.createRadialGradient(x,y,0,x,y,rr*2.4);gr.addColorStop(0,'rgba(20,20,30,.0)');gr.addColorStop(.38,'rgba(30,30,40,.2)');gr.addColorStop(.5,`rgba(${60+r()*60|0},${120+r()*80|0},${200+r()*55|0},.75)`);gr.addColorStop(.62,'rgba(120,80,190,.4)');gr.addColorStop(1,'rgba(30,60,90,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,rr*2.4,0,7);g.fill();g.fillStyle='rgba(25,22,24,.9)';g.beginPath();g.arc(x,y,rr*.8,0,7);g.fill()}
    else{const gr=g.createRadialGradient(x-rr*.3,y-rr*.3,0,x,y,rr);gr.addColorStop(0,'rgba(235,235,240,.95)');gr.addColorStop(.6,'rgba(170,170,180,.75)');gr.addColorStop(1,'rgba(120,110,100,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,rr,0,7);g.fill()}}};
FX.rim=(g,lv,aw,ah,e)=>{const [_,col,al,wf]=e;if(lv.type==='plate'){g.save();g.strokeStyle=rgba(col,al);g.lineWidth=aw*wf;g.beginPath();g.arc(aw/2,aw/2,aw/2-aw*wf/2,0,7);g.stroke();g.restore()}else{const gr=g.createLinearGradient(0,0,0,ah*wf);gr.addColorStop(0,rgba(col,al));gr.addColorStop(1,rgba(col,0));g.fillStyle=gr;g.fillRect(0,0,aw,ah*wf)}};
FX.bare=(g,lv,aw,ah,e)=>{const [_,col,y,amp]=e;const r=mulberry32(lv.seed+41);g.save();g.beginPath();g.moveTo(0,ah);for(let x=0;x<=aw;x+=aw/40)g.lineTo(x,ah*y+Math.sin(x/aw*9+r()*.6)*ah*(amp||.03)+r()*ah*.012);g.lineTo(aw,ah);g.closePath();g.fillStyle=rgba(col);g.fill();
  g.clip();for(let i=0;i<aw*.6;i++){g.fillStyle=`rgba(90,70,50,${r()*.15})`;g.fillRect(r()*aw,ah*y+r()*ah*(1-y),DPR*1.5,DPR*1.5)}g.restore()};
FX.speck=(g,lv,aw,ah,e)=>{const [_,col,dens,sz,al]=e;const r=mulberry32(lv.seed+51);const n=aw*ah*dens/(DPR*DPR*1000);for(let i=0;i<n;i++){g.fillStyle=rgba(col,al*(.3+r()*.7));g.beginPath();g.arc(r()*aw,r()*ah,DPR*sz*(.4+r()),0,7);g.fill()}};
FX.marble=(g,lv,aw,ah,e)=>{const [_,col,f,al]=e;const s=lv.seed;g.drawImage(lowres(aw,ah,2*DPR,(x,y)=>{const v=Math.sin((x*f+fbm(s,x*3,y*3)*6+y*2)*Math.PI);const a=sstep(.1,.5,v)*al;return a>0?[col[0],col[1],col[2],a]:null}),0,0,aw,ah)};
FX.leafm=(g,lv,aw,ah,e)=>{const R=aw/2,a=.6,len=R*1.15,P=(u,w)=>[u,w];const pts=xf(petal(len,len*.3),R-Math.cos(a)*len*.5,R-Math.sin(a)*len*.5,a);g.save();g.beginPath();g.moveTo(pts[0][0],pts[0][1]);pts.forEach(p=>g.lineTo(p[0],p[1]));g.closePath();g.fillStyle=rgba(e[1],.9);g.fill();
  g.strokeStyle=rgba(e[2],.8);g.lineWidth=DPR*1.4;const b0=xf([[0,0],[len,0]],R-Math.cos(a)*len*.5,R-Math.sin(a)*len*.5,a);g.beginPath();g.moveTo(...b0[0]);g.lineTo(...b0[1]);g.stroke();
  for(let k=1;k<9;k++){const t=k/9;[-1,1].forEach(sd=>{const v=xf([[len*t,0],[len*(t+.12),sd*len*.22*(1-t*.6)]],R-Math.cos(a)*len*.5,R-Math.sin(a)*len*.5,a);g.lineWidth=DPR*.8;g.beginPath();g.moveTo(...v[0]);g.lineTo(...v[1]);g.stroke()})}g.restore()};
FX.goldfleck=(g,lv,aw,ah,e)=>{const r=mulberry32(lv.seed+61),n=aw*ah*(e[1]||.5)/(DPR*DPR*1000);for(let i=0;i<n;i++){const x=r()*aw,y=r()*ah,s=DPR*(1+r()*4);g.fillStyle=`rgba(${220+r()*30|0},${170+r()*50|0},${70+r()*40|0},${.6+r()*.4})`;g.beginPath();g.moveTo(x,y);g.lineTo(x+s,y+s*.3*r());g.lineTo(x+s*.6,y+s);g.lineTo(x-s*.2*r(),y+s*.7);g.fill()}};
FX.grain=(g,lv,aw,ah,e)=>{const r=mulberry32(lv.seed+71),n=aw*ah/(DPR*DPR*60);g.save();g.lineWidth=DPR*.5;for(let i=0;i<n;i++){const x=r()*aw,y=r()*ah,a=r()*6.28,l=DPR*(2+r()*6);g.strokeStyle=r()<.5?`rgba(255,250,235,${r()*.25})`:`rgba(120,95,60,${r()*.12})`;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}g.restore()};
FX.crease=(g,lv,aw,ah,e)=>{const [_,n,dir]=e;const r=mulberry32(lv.seed+81);g.save();for(let i=1;i<=n;i++){const t=i/(n+1)+(r()-.5)*.03;g.strokeStyle='rgba(110,85,55,.16)';g.lineWidth=DPR*1.2;g.beginPath();if(dir==='v'){g.moveTo(aw*t,0);g.lineTo(aw*t+(r()-.5)*aw*.01,ah)}else{g.moveTo(0,ah*t);g.lineTo(aw,ah*t+(r()-.5)*ah*.01)}g.stroke();
  g.strokeStyle='rgba(255,250,235,.22)';g.lineWidth=DPR;g.beginPath();if(dir==='v'){g.moveTo(aw*t+DPR,0);g.lineTo(aw*t+DPR,ah)}else{g.moveTo(0,ah*t+DPR);g.lineTo(aw,ah*t+DPR)}g.stroke()}g.restore()};
FX.vtext=(g,lv,aw,ah,e)=>{const [_,txt,x,y,sz,col,cpc,gap,font]=e;vtext(g,txt,aw*x,ah*y,aw*sz,col,cpc,aw*sz*(gap||1.25),font)};
FX.seal=(g,lv,aw,ah,e)=>{drawSeal(g,aw*e[2],ah*e[3],aw*e[4],e[1],e[5]||'bai',e[6]||0)};
FX.flat=(g,lv,aw,ah,e)=>{g.fillStyle=rgba(e[1],e[2]==null?1:e[2]);if(e[3]){g.fillRect(aw*e[3][0],ah*e[3][1],aw*e[3][2],ah*e[3][3])}else g.fillRect(0,0,aw,ah)};
FX.water=(g,lv,aw,ah,e)=>{const r=mulberry32(lv.seed+91);for(let i=0;i<(e[1]||2);i++){const x=aw*(.2+r()*.6),y=ah*(.2+r()*.6),rr=Math.min(aw,ah)*(.12+r()*.18);g.strokeStyle='rgba(140,105,60,.1)';g.lineWidth=DPR*1.6;g.beginPath();for(let t=0;t<=6.3;t+=.1){const q=rr*(1+.15*Math.sin(t*3+i));g.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q*.8)}g.stroke();g.fillStyle='rgba(160,130,80,.06)';g.fill()}};

function vtext(g,txt,x,y,size,col,cpc,colGap,font,jit){g.save();g.fillStyle=Array.isArray(col)?rgba(col,.92):col;g.font=`${size}px ${font||KAI}`;g.textAlign='center';g.textBaseline='middle';let c=0,k=0;const r=jit?mulberry32(txt.length*13+7):null;
  for(const ch of txt){if(ch==='|'){c++;k=0;continue}if(k>=cpc){c++;k=0}if(ch!==' '){if(r){g.save();g.globalAlpha=.7+r()*.3;g.translate(x-c*colGap+(r()-.5)*size*jit,y+k*size*1.08+(r()-.5)*size*jit);g.rotate((r()-.5)*jit*.5);g.fillText(ch,0,0);g.restore()}else g.fillText(ch,x-c*colGap,y+k*size*1.08)}k++}g.restore()}

// ---------- 笔墨 ----------
function brushLine(g,pts,w0,w1,col,al,rec){if(pts.length<2)return;const L=[],Rt=[];const n=pts.length;
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;const t=i/(n-1);const w=lerp(w0,w1,t)*Math.pow(Math.sin(Math.PI*clamp(t*.92+.04)),.35)/2;L.push([pts[i][0]-ty*w,pts[i][1]+tx*w]);Rt.push([pts[i][0]+ty*w,pts[i][1]-tx*w])}
  g.save();g.beginPath();g.moveTo(L[0][0],L[0][1]);L.forEach(p=>g.lineTo(p[0],p[1]));Rt.reverse().forEach(p=>g.lineTo(p[0],p[1]));g.closePath();g.fillStyle=rgba(col||COB,al==null?.9:al);g.fill();g.restore();
  if(rec!==false&&REC)REC.push(resample(pts,2*DPR))}
function curve(p0,p1,p2,p3,n){return bez(p0,p1,p2,p3,n||20)}
function wobble(pts,amp,seed){const r=mulberry32(seed);return pts.map((p,i)=>[p[0]+(r()-.5)*amp,p[1]+(r()-.5)*amp])}

const DRAW={};
DRAW.shanshui=(g,lv,aw,ah,r)=>{const st=lv.ss||'mo',ic=[38,36,34];const layers=st==='hand'?4:3;
  for(let k=0;k<layers;k++){const yb=ah*(.42+k*.16),amp=ah*(.34-k*.06);const peaks=[];const np=2+((r()*2)|0);for(let i=0;i<np;i++)peaks.push([aw*(.1+r()*.85),amp*(.5+r()*.6),aw*(.08+r()*.14)]);
    const ridge=[];for(let x=-aw*.02;x<=aw*1.02;x+=aw/90){let y=yb;for(const p of peaks)y-=p[1]*Math.exp(-((x-p[0])/p[2])*((x-p[0])/p[2]));y-=fbm(lv.seed+k*9,x/aw*6,k)*ah*.04;ridge.push([x,y])}
    const ink0=k===0?.18:k===1?.32:.55;
    const gr=g.createLinearGradient(0,yb-amp,0,yb+ah*.12);const top=st==='qinglv'?(k%2?[52,120,130]:[60,140,110]):st==='qianjiang'?[150,110,80]:ic;
    gr.addColorStop(0,rgba(top,st==='mo'?ink0:ink0+.15));gr.addColorStop(.55,rgba(st==='qinglv'?[150,140,90]:ic,ink0*.35));gr.addColorStop(1,rgba(ic,0));
    g.save();g.beginPath();g.moveTo(ridge[0][0],ridge[0][1]);ridge.forEach(p=>g.lineTo(p[0],p[1]));g.lineTo(aw,yb+ah*.14);g.lineTo(0,yb+ah*.14);g.closePath();g.fillStyle=gr;g.fill();g.restore();
    if(k>0)brushLine(g,ridge,aw*.004*k,aw*.002*k,ic,.55+k*.1);
    if(k>0){for(let i=0;i<40*k;i++){const j=(r()*ridge.length)|0,p=ridge[j];const dy=ah*(.02+r()*.12);const x=p[0],y=p[1]+dy;const l=aw*(.015+r()*.025);inkStrokeNR(g,[[x,y],[x-l*.5,y+l*.9]],aw*.0025,rgba(ic,.25+r()*.25))}}
    if(k===layers-1){for(let t=0;t<4+((r()*3)|0);t++){const j=(ridge.length*(.1+r()*.8))|0,p=ridge[j];const th=ah*(.07+r()*.06);const tr=[[p[0],p[1]+ah*.04],[p[0]+(r()-.5)*aw*.01,p[1]-th*.5],[p[0]+(r()-.5)*aw*.02,p[1]-th]];brushLine(g,tr,aw*.006,aw*.002,ic,.85);
      for(let d=0;d<26;d++){const a=r()*6.28,rr=th*.35*Math.sqrt(r());g.fillStyle=rgba(st==='qinglv'?[40,100,80]:ic,.35+r()*.4);g.beginPath();g.ellipse(tr[2][0]+Math.cos(a)*rr,tr[2][1]+Math.sin(a)*rr*.7+th*.1,aw*.006,aw*.003,a,0,7);g.fill()}}}}
  for(let i=0;i<6;i++){const y=ah*(.86+i*.022),x0=aw*r()*.4,x1=x0+aw*(.1+r()*.3);inkStrokeNR(g,[[x0,y],[x1,y+ah*.003]],aw*.0015,'rgba(60,60,60,.25)')}
  if(r()<.8){const bx=aw*(.25+r()*.5),by=ah*.8;g.fillStyle='rgba(40,36,34,.75)';g.beginPath();g.moveTo(bx-aw*.03,by);g.lineTo(bx+aw*.03,by);g.lineTo(bx+aw*.022,by+ah*.01);g.lineTo(bx-aw*.022,by+ah*.01);g.fill();g.beginPath();g.arc(bx,by-ah*.008,aw*.004,0,7);g.fill()}};
function inkStrokeNR(g,pts,w,col){g.save();g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(pts[0][0],pts[0][1]);pts.forEach(p=>g.lineTo(p[0],p[1]));g.stroke();g.restore()}
DRAW.mei=(g,lv,aw,ah,r)=>{const ic=[34,32,30],red=lv.red;const fls=[];
  function br(x,y,a,len,w,d){const pts=[];let cx=x,cy=y,ca=a;for(let i=0;i<=8;i++){pts.push([cx,cy]);ca+=(r()-.5)*.35;cx+=Math.cos(ca)*len/8;cy+=Math.sin(ca)*len/8}brushLine(g,wobble(pts,w*.2,(x*7)|0),w,w*.35,ic,.85,d<2);
    if(d<3){const nb=1+((r()*2)|0);for(let i=0;i<nb;i++){const j=3+((r()*5)|0);br(pts[j][0],pts[j][1],ca+(r()<.5?-1:1)*(.5+r()*.6),len*(.45+r()*.25),w*.55,d+1)}}
    for(let i=4;i<=8;i+=2)if(r()<.7)fls.push([pts[i][0]+(r()-.5)*w*3,pts[i][1]+(r()-.5)*w*3])}
  br(aw*.05,ah*.95,-1.05,Math.max(aw,ah)*.62,aw*.035,0);br(aw*.12,ah*.9,-.55,aw*.55,aw*.02,1);
  fls.forEach(p=>{const s=aw*.024;if(red){for(let i=0;i<5;i++){const a=i*1.256+r();g.fillStyle=`rgba(${190+r()*30|0},40,50,.75)`;g.beginPath();g.arc(p[0]+Math.cos(a)*s*.45,p[1]+Math.sin(a)*s*.45,s*.42,0,7);g.fill()}}
    else{g.strokeStyle='rgba(30,30,30,.8)';g.lineWidth=aw*.0022;for(let i=0;i<5;i++){const a=i*1.256+r();g.beginPath();g.arc(p[0]+Math.cos(a)*s*.45,p[1]+Math.sin(a)*s*.45,s*.4,0,7);g.stroke()}}
    g.fillStyle='rgba(20,20,20,.85)';for(let i=0;i<5;i++){const a=r()*6.28;g.beginPath();g.arc(p[0]+Math.cos(a)*s*.3,p[1]+Math.sin(a)*s*.3,aw*.003,0,7);g.fill()}})};
function bambooLeaf(g,x,y,a,len,w,al,rec){const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push([x+Math.cos(a+t*.25)*len*t,y+Math.sin(a+t*.25)*len*t])}brushLine(g,pts,w,w*.1,[28,30,28],al,rec)}
DRAW.zhu=(g,lv,aw,ah,r)=>{const stalks=[[aw*.4,.032],[aw*.62,.024],[aw*.2,.016]];
  stalks.forEach(([x,w],si)=>{let y=ah*1.02;const lean=(r()-.5)*.08;const segs=5+((r()*3)|0);const al=si===2?.45:.85;
    for(let s=0;s<segs;s++){const l=ah*(.13+r()*.06);const y1=y-l;const x0=x+lean*(ah-y),x1=x+lean*(ah-y1);brushLine(g,[[x0,y-aw*.006],[ (x0+x1)/2,(y+y1)/2],[x1,y1+aw*.006]],aw*w,aw*w*.9,[30,32,30],al*.85);inkStrokeNR(g,[[x1-aw*w*.7,y1],[x1+aw*w*.7,y1]],aw*w*.35,`rgba(20,20,20,${al})`);y=y1-aw*.004}
    for(let c=0;c<4;c++){const yy=ah*(.1+r()*.55),xx=x+lean*(ah-yy);const dir=(si+c)%2?-1:1;for(let k=0;k<3+((r()*3)|0);k++)bambooLeaf(g,xx,yy,(dir>0?.35:Math.PI-.35)+(r()-.5)*1.1+.5,aw*(.2+r()*.12),aw*.04,si===2?.4:.88,k===0)}})};
DRAW.lan=(g,lv,aw,ah,r)=>{const xy=lv.lanXY||[.42,.92],bx=aw*xy[0],by=ah*xy[1];g.fillStyle='rgba(40,40,38,.25)';g.beginPath();g.ellipse(bx-aw*.08,by+ah*.01,aw*.18,ah*.06,0,0,7);g.fill();
  for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.22+(r()-.5)*.2+(lv.lanXY?.55:0);const len=Math.min(ah,aw*.7)*(.55+r()*.45);const c=(r()-.5)*.9;const p0=[bx+(r()-.5)*aw*.04,by],p3=[bx+Math.cos(a+c*.6)*len,by+Math.sin(a+c*.6)*len*.8];
    const p1=[bx+Math.cos(a)*len*.35,by+Math.sin(a)*len*.4],p2=[bx+Math.cos(a+c)*len*.75,by+Math.sin(a+c)*len*.75];brushLine(g,curve(p0,p1,p2,p3,24),Math.max(aw*.006,DPR*2.2),aw*.001,[25,28,25],.88,i%2===0)}
  for(let f=0;f<3;f++){const x=bx+aw*(.12+r()*.22),y=by-ah*(.25+r()*.3);for(let p=0;p<5;p++){const a=-1.2+p*.6;bambooLeaf(g,x,y,a,aw*.04,aw*.008,.65,false)}g.fillStyle='rgba(20,20,20,.9)';g.beginPath();g.arc(x+aw*.01,y,aw*.004,0,7);g.fill();brushLine(g,[[x,y],[x-aw*.05,y+ah*.12],[bx,by-ah*.05]],aw*.0025,aw*.001,[30,32,30],.6,false)}};
DRAW.he=(g,lv,aw,ah,r)=>{const ic=[30,30,30];[[.32,.42,.3],[.7,.3,.22]].forEach(([x,y,s],k)=>{const cx=aw*x,cy=ah*y,R=aw*s;const pts=[];for(let t=0;t<=6.3;t+=.15){const q=R*(.85+fbm(lv.seed+k,t,1)*.3);pts.push([cx+Math.cos(t)*q,cy+Math.sin(t)*q*.55])}
    const gr=g.createRadialGradient(cx,cy,0,cx,cy,R);gr.addColorStop(0,rgba(ic,.75));gr.addColorStop(1,rgba(ic,.35));g.fillStyle=gr;g.beginPath();pts.forEach(p=>g.lineTo(p[0],p[1]));g.closePath();g.fill();
    for(let v=0;v<9;v++){const a=v/9*6.28;inkStrokeNR(g,[[cx,cy],[cx+Math.cos(a)*R*.85,cy+Math.sin(a)*R*.47]],aw*.002,'rgba(230,225,210,.35)')}
    brushLine(g,[[cx,cy+R*.3],[cx+(r()-.5)*aw*.05,cy+R*.3+(ah-cy)*.5],[cx+(r()-.5)*aw*.08,ah*1.02]],aw*.007,aw*.005,ic,.8)});
  const fx=aw*.55,fy=ah*.58;brushLine(g,[[fx,fy],[fx-aw*.03,ah*.8],[fx-aw*.05,ah*1.02]],aw*.005,aw*.004,ic,.8);
  for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.42;const pts=xf(petal(aw*.1,aw*.04),fx,fy,a);g.fillStyle='rgba(225,140,150,.55)';g.beginPath();pts.forEach(p=>g.lineTo(p[0],p[1]));g.closePath();g.fill();inkStrokeNR(g,pts.concat([pts[0]]),aw*.0015,'rgba(150,60,70,.6)')}};
DRAW.yu=(g,lv,aw,ah,r)=>{const n=lv.nfish||1;for(let i=0;i<n;i++){const cx=aw*(.35+i*.25+(r()-.5)*.1),cy=ah*(.4+i*.18),len=aw*(.36-i*.08),a=(i%2?-.25:.18)+Math.PI;
    const body=xf(petal(len,len*.26),cx,cy,a);g.fillStyle='rgba(28,28,28,.82)';g.beginPath();body.forEach(p=>g.lineTo(p[0],p[1]));g.closePath();g.fill();
    const tl=xf([[0,0],[-len*.25,-len*.18],[-len*.14,0],[-len*.25,len*.2]],cx,cy,a);brushLine(g,tl,aw*.012,aw*.004,[25,25,25],.85);
    const e=xf([[len*.8,-len*.04]],cx,cy,a)[0];g.fillStyle='#f3ecdc';g.beginPath();g.arc(e[0],e[1],len*.045,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(e[0]+len*.012,e[1]-len*.012,len*.018,0,7);g.fill();
    brushLine(g,xf([[len*.55,-len*.1],[len*.42,-len*.28]],cx,cy,a),aw*.008,aw*.002,[30,30,30],.85);brushLine(g,xf([[len*.6,len*.1],[len*.5,len*.24]],cx,cy,a),aw*.006,aw*.002,[30,30,30],.8)}};
DRAW.putao=(g,lv,aw,ah,r)=>{const ic=[30,30,30];for(let k=0;k<3;k++){const pts=[];let x=aw*(.1+k*.3),y=-ah*.02;for(let i=0;i<12;i++){pts.push([x,y]);x+=(r()-.3)*aw*.08;y+=ah*.06}brushLine(g,pts,aw*.008,aw*.003,ic,.75)}
  for(let l=0;l<5;l++){const cx=aw*(.15+r()*.7),cy=ah*(.12+r()*.4),R=aw*(.08+r()*.06);g.fillStyle=rgba(ic,.25+r()*.4);g.beginPath();for(let t=0;t<=6.3;t+=.3){const q=R*(.75+r()*.35);g.lineTo(cx+Math.cos(t)*q,cy+Math.sin(t)*q)}g.fill()}
  for(let c=0;c<3;c++){const cx=aw*(.25+c*.25),cy=ah*(.45+r()*.25);for(let i=0;i<16;i++){const x=cx+(r()-.5)*aw*.12*(1-i/20),y=cy+i*ah*.018+(r()-.5)*aw*.02;const rr=aw*.022;const al=.35+r()*.5;g.fillStyle=rgba(ic,al);g.beginPath();g.arc(x,y,rr,0,7);g.fill();g.fillStyle='rgba(240,235,220,.5)';g.beginPath();g.arc(x-rr*.3,y-rr*.3,rr*.2,0,7);g.fill()}}};
DRAW.huaniao=(g,lv,aw,ah,r)=>{const P=(u,w)=>[u,w];const lw=aw*.004;const br=curve([aw*.02,ah*.8],[aw*.3,ah*.62],[aw*.55,ah*.6],[aw*.92,ah*.32]);brushLine(g,br,aw*.016,aw*.005,[70,55,40],.9);
  for(let i=0;i<7;i++){const j=(3+i*3)%br.length,p=br[j];leaf(g,P,p[0],p[1],aw*(.11+r()*.05),-Math.PI/2+(r()-.5)*2.2,lw)}
  (FLW[lv.fl||'peony'])(g,P,aw*.74,ah*.33,aw*.22,-Math.PI/2,lw);(FLW[lv.fl||'peony'])(g,P,aw*.3,ah*.58,aw*.16,-Math.PI/2,lw);(FLW[lv.fl||'peony'])(g,P,aw*.58,ah*.28,aw*.12,-Math.PI/2,lw);bird(g,P,aw*.48,ah*.5,aw*.17,-.2,lw*1.2)};
DRAW.mogu=(g,lv,aw,ah,r)=>{const P=(u,w)=>[u,w];const leafC=[70,120,70];brushLine(g,curve([aw*.5,ah],[aw*.48,ah*.75],[aw*.45,ah*.6],[aw*.42,ah*.42]),aw*.008,aw*.005,[80,110,70],.85);
  for(let i=0;i<7;i++){const x=aw*(.3+r()*.4),y=ah*(.5+r()*.4),a=-Math.PI/2+(r()-.5)*2.6,len=aw*(.12+r()*.08);const pts=xf(petal(len,len*.35),x,y,a);g.fillStyle=rgba(leafC,.45+r()*.3);g.beginPath();pts.forEach(p=>g.lineTo(p[0],p[1]));g.closePath();g.fill();
    brushLine(g,xf([[len*.05,0],[len*.85,0]],x,y,a),aw*.002,aw*.0008,[50,80,50],.55,i<3)}
  const cx=aw*.43,cy=ah*.38;for(let L=0;L<4;L++){const n=9-L*2,rad=aw*(.16-L*.035);for(let i=0;i<n;i++){const a=Math.PI*2*i/n+L*.4;const pts=xf(petal(rad,rad*.6),cx,cy,a);g.fillStyle=`rgba(${215-L*15},${110-L*20},${130-L*15},${.35+L*.12})`;g.beginPath();pts.forEach(p=>g.lineTo(p[0],p[1]));g.closePath();g.fill()}}
  g.fillStyle='rgba(220,180,60,.9)';for(let i=0;i<10;i++){g.beginPath();g.arc(cx+(r()-.5)*aw*.04,cy+(r()-.5)*aw*.04,aw*.005,0,7);g.fill()}};
DRAW.nianhua=(g,lv,aw,ah,r)=>{const P=(u,w)=>[u,w];g.fillStyle='rgba(190,40,40,.9)';const b=aw*.03;g.fillRect(0,0,aw,b);g.fillRect(0,ah-b,aw,b);g.fillRect(0,0,b,ah);g.fillRect(aw-b,0,b,ah);
  const sv=COB;COB=[30,25,25];const lw=aw*.004;
  for(let i=0;i<3;i++)leaf(g,P,aw*(.2+i*.28),ah*.82,aw*.18,-Math.PI/2+(i-1)*.6,lw);
  fish(g,P,aw*.42,ah*.55,aw*.42,-.35,lw*1.2,'f');lotus(g,P,aw*.72,ah*.3,aw*.17,-Math.PI/2,lw);ink(g,[[aw*.72,ah*.36],[aw*.78,ah*.75]],lw);
  for(let i=0;i<8;i++){const x=aw*(.1+r()*.8),y=ah*(.75+r()*.15);g.strokeStyle='rgba(40,90,160,.6)';g.lineWidth=lw;g.beginPath();g.arc(x,y,aw*.03,Math.PI,0);g.stroke()}
  COB=sv;vtext(g,'連年有餘',aw*.15,ah*.16,aw*.075,[30,25,25],4,0,KAI)};
DRAW.zaojing=(g,lv,aw,ah,r)=>{const cx=aw/2,cy=ah/2,Rr=Math.min(aw,ah)*.46;const sv=COB;COB=[70,45,35];
  for(let k=0;k<2;k++){const m=aw*(.03+k*.06);g.strokeStyle=rgba(k?[60,95,150]:[150,60,40],.85);g.lineWidth=aw*.03;g.strokeRect(m,m,aw-2*m,ah-2*m)}
  const tri=aw*.08;for(let i=0;i<Math.round(aw/tri);i++){g.fillStyle=rgba(i%2?[60,130,115]:[60,95,150],.8);g.beginPath();g.moveTo(aw*.12+i*tri,ah*.12);g.lineTo(aw*.12+(i+.5)*tri,ah*.12+tri);g.lineTo(aw*.12+(i+1)*tri,ah*.12);g.fill()}
  const L=2*Math.PI*Rr*.82;BAND.jc(g,polyP(cx,cy,Rr*.92,L),L,Rr*.18);for(let i=0;i<36;i++){const a=i/36*6.28;g.fillStyle='rgba(240,230,200,.85)';g.beginPath();g.arc(cx+Math.cos(a)*Rr*.7,cy+Math.sin(a)*Rr*.7,Rr*.03,0,7);g.fill()}
  MED.lotusTop(g,cx,cy,Rr,[0,.6]);COB=sv};
DRAW.text=(g,lv,aw,ah,r)=>{const t=lv.tx;vtext(g,t.s,aw*t.x,ah*t.y,aw*t.sz,t.col||[28,26,24],t.cpc,aw*t.sz*(t.gap||1.3),t.font||KAI,t.jit)};
DRAW.fantext=(g,lv,aw,ah,r)=>{const th=lv.fanA||1.05,ri=lv.fanR||.42,sx=Math.sin(th),hh=1-ri*Math.cos(th);const cx=aw/2,cy=0+ah*(1/hh),R=ah/hh;const t=lv.tx.s;const n=t.length;g.save();g.fillStyle='rgba(28,26,24,.92)';const sz=aw*.05;g.font=`${sz}px ${KAI}`;g.textAlign='center';g.textBaseline='middle';
  let cols=[],cur='';for(const ch of t){if(ch==='|'){cols.push(cur);cur='';continue}cur+=ch}if(cur)cols.push(cur);
  cols.forEach((col,i)=>{const a=-th*.82+2*th*.82*(cols.length-1-i)/(cols.length-1||1);const r0=R*.93;for(let k=0;k<col.length;k++){const rr=r0-k*sz*1.1;const x=cx+Math.sin(a)*rr,y=cy-Math.cos(a)*rr;g.save();g.translate(x,y);g.rotate(a);g.fillText(col[k],0,0);g.restore()}});g.restore()};
DRAW.book=(g,lv,aw,ah,r)=>{const b=lv.bk;const x0=aw*.06,x1=aw*.94,y0=ah*(b.top||.13),y1=ah*.93,ic=b.ink||[28,26,24];const sv=COB;COB=b.line||ic;const lw=aw*.003;
  const fr=(m,w)=>ink(g,[[x0-m,y0-m],[x1+m,y0-m],[x1+m,y1+m],[x0-m,y1+m],[x0-m,y0-m]],w,.85);fr(0,lw);if(b.double)fr(aw*.012,lw*2.2);
  const xc=aw/2,vw=aw*(b.xin?.05:0);const cols=b.cols||9;const colW=(xc-vw/2-x0)/cols;
  if(b.xin){ink(g,[[xc-vw/2,y0],[xc-vw/2,y1]],lw,.85);ink(g,[[xc+vw/2,y0],[xc+vw/2,y1]],lw,.85);g.fillStyle=rgba(ic,.9);const fy=y0+(y1-y0)*.16;g.beginPath();g.moveTo(xc-vw/2,fy);g.lineTo(xc+vw/2,fy);g.lineTo(xc+vw/2,fy+vw*.9);g.lineTo(xc,fy+vw*.45);g.lineTo(xc-vw/2,fy+vw*.9);g.fill();
    if(b.heikou){g.fillRect(xc-vw*.12,y0,vw*.24,(y1-y0)*.1);g.fillRect(xc-vw*.12,y1-(y1-y0)*.1,vw*.24,(y1-y0)*.1)}vtext(g,b.title||'',xc,fy+vw*1.6,vw*.55,ic,12,0,SONG)}
  for(let side=0;side<2;side++){for(let c=1;c<cols;c++){const x=side===0?xc+vw/2+c*colW:x0+c*colW;ink(g,[[x,y0],[x,y1]],lw*.6,.6)}}
  const txt=b.text;const cpc=b.cpc||18,sz=Math.min(colW*.72,(y1-y0)/cpc/1.12);let i=0;
  const draw=(side)=>{for(let c=0;c<cols&&i<txt.length;c++){const x=side===0?x1-colW*(c+.5):xc-vw/2-colW*(c+.5);const s=txt.slice(i,i+cpc);i+=cpc;vtext(g,s,x,y0+sz*.62,sz,ic,cpc,0,b.font||SONG,b.jit)}};draw(0);draw(1);
  if(b.red){vtext(g,b.red,x1-colW*.5,y0-ah*.075,sz*.55,[185,40,35],6,sz*.62,KAI);for(let k=0;k<14;k++){const c=(r()*cols*2)|0,j=(r()*cpc)|0;const x=(c<cols?x1-colW*(c+.5):xc-vw/2-colW*(c-cols+.5))+sz*.55;g.strokeStyle='rgba(185,40,35,.85)';g.lineWidth=aw*.0018;g.beginPath();g.arc(x,y0+sz*.62+j*sz*1.08,sz*.12,0,7);g.stroke()}}
  COB=sv};
DRAW.sutra=(g,lv,aw,ah,r)=>{const y0=ah*.08,y1=ah*.92,cols=lv.cols||14,cw=aw/(cols+1);const sv=COB;COB=[60,50,40];for(let c=0;c<=cols;c++){const x=cw*.5+c*cw;ink(g,[[x,y0],[x,y1]],aw*.0016,.55)}ink(g,[[0,y0],[aw,y0]],aw*.002,.6);ink(g,[[0,y1],[aw,y1]],aw*.002,.6);COB=sv;
  const cpc=17,sz=Math.min(cw*.75,(y1-y0)/cpc/1.1);vtext(g,lv.txt,aw-cw*.5-cw*.5,y0+sz*.7,sz,[26,22,20],cpc,cw,KAI);
  if(lv.fold){for(let k=1;k<4;k++)FX.crease(g,lv,aw,ah,[0,0])}};
DRAW.rubbing=(g,lv,aw,ah,r)=>{g.drawImage(lowres(aw,ah,3*DPR,(x,y)=>{const v=fbm(lv.seed,x*6,y*6);return[18+v*30,18+v*28,20+v*25,.86+v*.12]}),0,0,aw,ah);
  const cols=lv.cols||5,cw=aw/(cols+.4),cpc=lv.cpc||7,sz=Math.min(cw*.78,ah*.86/cpc/1.1);vtext(g,lv.txt,aw-cw*.7,ah*.08+sz*.6,sz,[226,220,206],cpc,cw,KAI);
  for(let i=0;i<aw*ah/(DPR*DPR*400);i++){g.fillStyle=`rgba(${r()<.5?220:20},${r()<.5?214:20},${r()<.5?200:22},${r()*.35})`;g.beginPath();g.arc(r()*aw,r()*ah,DPR*(.5+r()*2.5),0,7);g.fill()}
  for(let k=0;k<4;k++){const x=r()*aw,y=r()*ah;g.fillStyle='rgba(20,20,22,.8)';g.beginPath();for(let t=0;t<6.3;t+=.6){const q=aw*(.02+r()*.03);g.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}g.fill()}};
DRAW.slips=(g,lv,aw,ah,r)=>{const n=lv.ns||11,sw=aw/n;for(let i=0;i<n;i++){const x=i*sw;const gr=g.createLinearGradient(x,0,x+sw,0);const base=[200-r()*20,170-r()*20,110-r()*20];gr.addColorStop(0,rgba(base.map(v=>v*.82),1));gr.addColorStop(.3,rgba(base,1));gr.addColorStop(1,rgba(base.map(v=>v*.75),1));g.fillStyle=gr;g.fillRect(x+sw*.04,0,sw*.92,ah);
    g.fillStyle='rgba(60,40,25,.6)';g.fillRect(x,0,sw*.04,ah);g.fillRect(x+sw*.96,0,sw*.04,ah)}
  const sv=COB;COB=[100,70,40];[.22,.78].forEach(y=>{ink(g,[[0,ah*y],[aw,ah*y+ah*.004]],ah*.008,.8)});COB=sv;
  const cpc=lv.cpc||14,sz=Math.min(sw*.62,ah*.9/cpc/1.12);vtext(g,lv.txt,aw-sw*.5,ah*.06+sz*.6,sz,[30,24,18],cpc,sw,KAI)};
DRAW.letter=(g,lv,aw,ah,r)=>{const cols=8,x0=aw*.08,x1=aw*.92,y0=ah*.1,y1=ah*.9,cw=(x1-x0)/cols;const sv=COB;COB=[190,60,50];for(let c=0;c<=cols;c++)ink(g,[[x0+c*cw,y0],[x0+c*cw,y1]],aw*.0022,.7);ink(g,[[x0,y0],[x1,y0]],aw*.003,.7);ink(g,[[x0,y1],[x1,y1]],aw*.003,.7);COB=sv;
  const cpc=lv.cpc||16,sz=Math.min(cw*.6,(y1-y0)/cpc/1.1);vtext(g,lv.txt,x1-cw*.5,y0+sz*.7,sz,[30,28,26],cpc,cw,KAI,.08)};
DRAW.illus=(g,lv,aw,ah,r)=>{const half=aw/2;const sv=COB;COB=[28,26,24];const lw=aw*.0022;
  ink(g,[[aw*.05,ah*.08],[aw*.95,ah*.08],[aw*.95,ah*.94],[aw*.05,ah*.94],[aw*.05,ah*.08]],aw*.004,.85);ink(g,[[half,ah*.08],[half,ah*.94]],lw,.7);
  const L={seed:lv.seed};g.save();g.beginPath();g.rect(aw*.05,ah*.08,half-aw*.05,ah*.86);g.clip();
  for(let k=0;k<3;k++){const yb=ah*(.4+k*.18);const pts=[];for(let x=aw*.04;x<=half;x+=aw/60)pts.push([x,yb-ah*.15*Math.exp(-Math.pow((x-aw*(.15+k*.12))/(aw*.08),2))-fbm(lv.seed+k,x/aw*8,k)*ah*.03]);ink(g,pts,lw*1.2,.85);
    for(let i=0;i<pts.length;i+=3){inkNR(g,[[pts[i][0],pts[i][1]+ah*.01],[pts[i][0]-aw*.006,pts[i][1]+ah*.04]],lw*.5,.5)}}
  const hx=aw*.3,hy=ah*.62;ink(g,[[hx-aw*.06,hy],[hx,hy-ah*.05],[hx+aw*.06,hy],[hx-aw*.06,hy]],lw,.9);ink(g,[[hx-aw*.045,hy],[hx-aw*.045,hy+ah*.06],[hx+aw*.045,hy+ah*.06],[hx+aw*.045,hy]],lw,.9);
  for(let i=0;i<8;i++){const y=ah*(.82+i*.012);inkNR(g,[[aw*.07,y],[half-aw*.02,y+ah*.003]],lw*.5,.45)}
  for(let t=0;t<3;t++){const tx=aw*(.12+t*.11),ty=ah*.72;ink(g,[[tx,ty+ah*.08],[tx,ty]],lw*1.4,.9);for(let k=0;k<5;k++){const a=-Math.PI/2+(k-2)*.5;inkNR(g,[[tx,ty],[tx+Math.cos(a)*aw*.03,ty+Math.sin(a)*aw*.03]],lw,.8)}}
  g.restore();const cols=7,cw=(aw*.95-half)/cols,cpc=14,sz=Math.min(cw*.7,ah*.82/cpc/1.1);for(let c=1;c<cols;c++)ink(g,[[half+c*cw,ah*.08],[half+c*cw,ah*.94]],lw*.5,.5);
  vtext(g,lv.txt,aw*.95-cw*.5,ah*.1+sz*.6,sz,[28,26,24],cpc,cw,SONG);COB=sv};

// ---------- 外形 ----------
function profPoly(prof,aw,ah,sharp){const pts=prof.map(p=>[aw/2+p[0]*aw,p[1]*ah]);const right=sharp?pts:catmull(pts,10);return right.concat(right.slice().reverse().map(p=>[aw-p[0],p[1]]))}
function outline(lv,aw,ah){const out=[],t=lv.type;
  if(t==='plate'){const Rr=aw/2,p=[];for(let i=0;i<200;i++){const a=i/200*Math.PI*2;p.push([Rr+Math.cos(a)*Rr*.995,Rr+Math.sin(a)*Rr*.995])}out.push(p)}
  else if(t==='lobed'){const Rr=aw/2,p=[],n=lv.lobes||8;for(let i=0;i<360;i++){const a=i/360*Math.PI*2,f=Math.abs(Math.sin(a*n/2));const rr=Rr*(.86+.135*Math.pow(f,.45));p.push([Rr+Math.cos(a-Math.PI/2)*rr,Rr+Math.sin(a-Math.PI/2)*rr])}out.push(p)}
  else if(t==='rect'){const rr=(lv.rr||0)*Math.min(aw,ah),p=[];if(!rr){p.push([0,0],[aw,0],[aw,ah],[0,ah])}else{[[aw-rr,rr,-Math.PI/2],[aw-rr,ah-rr,0],[rr,ah-rr,Math.PI/2],[rr,rr,Math.PI]].forEach(([cx,cy,a0])=>{for(let i=0;i<=8;i++){const a=a0+i/8*Math.PI/2;p.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr])}})}out.push(p)}
  else if(t==='fan'){const th=lv.fanA||1.05,ri=lv.fanR||.42,sx=Math.sin(th),hh=1-ri*Math.cos(th),p=[];const M=(x,y)=>[(x+sx)/(2*sx)*aw,(y+1)/hh*ah];
    for(let i=0;i<=60;i++){const a=-th+2*th*i/60;p.push(M(Math.sin(a),-Math.cos(a)))}for(let i=60;i>=0;i--){const a=-th+2*th*i/60;p.push(M(Math.sin(a)*ri,-Math.cos(a)*ri))}out.push(p)}
  else if(t==='side')out.push(profPoly(lv.prof,aw,ah,lv.sharp));
  if(lv.parts)lv.parts.forEach(pt=>{const p=pt.p.map(q=>[q[0]*aw,q[1]*ah]);out.push(p);if(pt.m)out.push(p.map(q=>[aw-q[0],q[1]]).reverse())});
  return out}
function shade3(sg,lv,aw,ah){const paper=lv.cat==='hua'||lv.cat==='shu',metal=lv.cat==='tong';
  if(paper){const gr=sg.createRadialGradient(aw/2,ah/2,Math.min(aw,ah)*.25,aw/2,ah/2,Math.max(aw,ah)*.75);gr.addColorStop(0,'rgba(255,250,235,0)');gr.addColorStop(1,'rgba(90,60,30,.2)');sg.fillStyle=gr;sg.fillRect(0,0,aw,ah);return}
  const hi=metal?.45:1;
  if(lv.type==='plate'||lv.type==='lobed'){const Rr=aw/2;let gr=sg.createRadialGradient(Rr*.7,Rr*.6,Rr*.05,Rr,Rr,Rr);gr.addColorStop(0,`rgba(255,255,255,${.35*hi})`);gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(.86,'rgba(40,55,70,.05)');gr.addColorStop(.93,'rgba(40,55,70,.2)');gr.addColorStop(.97,`rgba(255,255,255,${.25*hi})`);gr.addColorStop(1,'rgba(40,55,70,.35)');
    sg.fillStyle=gr;sg.fillRect(0,0,aw,ah);if(!lv.flatTop){gr=sg.createRadialGradient(Rr,Rr,Rr*.44,Rr,Rr,Rr*.52);gr.addColorStop(0,'rgba(40,55,70,0)');gr.addColorStop(.5,'rgba(40,55,70,.12)');gr.addColorStop(1,'rgba(40,55,70,0)');sg.fillStyle=gr;sg.fillRect(0,0,aw,ah)}
    sg.fillStyle=`rgba(255,255,255,${.5*hi})`;sg.beginPath();sg.ellipse(Rr*.62,Rr*.5,Rr*.16,Rr*.05,-.6,0,7);sg.filter='blur(6px)';sg.fill();sg.filter='none';return}
  let gr=sg.createLinearGradient(0,0,aw,0);[[0,'rgba(30,40,55,.42)'],[.1,'rgba(30,40,55,.16)'],[.27,'rgba(255,255,255,0)'],[.33,`rgba(255,255,255,${.55*hi})`],[.38,'rgba(255,255,255,.05)'],[.45,'rgba(255,255,255,0)'],[.72,'rgba(30,40,55,.05)'],[.9,'rgba(30,40,55,.25)'],[.95,`rgba(255,255,255,${.08*hi})`],[1,'rgba(30,40,55,.45)']].forEach(s=>gr.addColorStop(s[0],s[1]));
  sg.fillStyle=gr;sg.fillRect(0,0,aw,ah);gr=sg.createLinearGradient(0,0,0,ah);gr.addColorStop(0,`rgba(255,255,255,${.12*hi})`);gr.addColorStop(.75,'rgba(255,255,255,0)');gr.addColorStop(.9,'rgba(60,90,130,.12)');gr.addColorStop(1,'rgba(30,40,55,.25)');sg.fillStyle=gr;sg.fillRect(0,0,aw,ah)}
function makeArt3(lv,aw){
  const ah=Math.round(aw*lv.ahF/lv.awF);aw=Math.round(aw);
  const art=mk(aw,ah),g=art.getContext('2d'),shade=mk(aw,ah),sg=shade.getContext('2d');
  const polys=outline(lv,aw,ah);const path=new Path2D();polys.forEach(pl=>{path.moveTo(pl[0][0],pl[0][1]);pl.forEach(p=>path.lineTo(p[0],p[1]));path.closePath()});
  const base=glazeOf(...lv.glaze);const r=mulberry32(lv.seed+aw);
  g.save();g.clip(path);g.fillStyle=rgba(base);g.fillRect(0,0,aw,ah);
  const strokes=[];REC=null;(lv.pre||[]).forEach(e=>FX[e[0]](g,lv,aw,ah,e,r));
  REC=strokes;if(lv.draw)DRAW[lv.draw](g,lv,aw,ah,r);if(lv.bands)drawBands(g,lv,aw,ah);
  REC=null;(lv.post||[]).forEach(e=>FX[e[0]](g,lv,aw,ah,e,r));g.restore();
  sg.save();sg.clip(path);shade3(sg,lv,aw,ah);sg.restore();g.drawImage(shade,0,0);
  if(lv.cat!=='hua'&&lv.cat!=='shu'){g.save();g.strokeStyle='rgba(40,50,60,.25)';g.lineWidth=1*DPR;g.stroke(path);g.restore()}
  return{c:art,shade,path,poly:polys[0],aw,ah,strokes,base};
}
function makeArt(lv,aw){if(lv&&lv.cat){if(!lv.glaze)lv.glaze=solveMix(lv.rgb,PALS[lv.pal]||PALS.w);return makeArt3(lv,aw)}return makeArt0(lv,aw)}


