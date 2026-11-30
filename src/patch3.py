import re,sys
src=open('index_base.html').read()
def rep(old,new,count=1):
    global src
    n=src.count(old)
    if n<count or (count==1 and n!=1):
        print('PATCH FAIL',n,repr(old[:90]));sys.exit(1)
    src=src.replace(old,new)
G=open('v3_globals.js').read();RND=open('v3_render.js').read();ITM=open('v3_items.js').read()
# 1 全局状态插在器物定义前
rep("const W0=[250,250,246],CB=[70,110,170],CC=[205,160,95],CG=[80,80,82];","const W0=[250,250,246],CB=[70,110,170],CC=[205,160,95],CG=[80,80,82];"+G)
# 2 调色基于色板
rep("function glazeOf(b,c,gg){const o=W0.slice();for(let i=0;i<3;i++)o[i]+= (CB[i]-W0[i])*b*.25+(CC[i]-W0[i])*c*.25+(CG[i]-W0[i])*gg*.25;return o}",
    "function glazeOf(b,c,gg){const m=MIX,o=m.s.slice(),v=[b,c,gg];for(let i=0;i<3;i++){for(let j=0;j<3;j++)o[i]+=(m.p[j][i]-m.s[i])*v[j]*m.k;o[i]=clamp(o[i],0,255)}return o}")
# 3 笔墨：光晕/铁锈斑/浮雕可配置
rep("path();g.strokeStyle=rgba(COB,a*.28);g.lineWidth=w*2.4;g.shadowColor=rgba(COB,.45);g.shadowBlur=w*1.6;g.stroke();g.shadowBlur=0;",
    "a*=INK.a;if(INK.glow){path();g.strokeStyle=rgba(COB,a*.28*INK.glow);g.lineWidth=w*2.4;g.shadowColor=rgba(COB,.45*INK.glow);g.shadowBlur=w*1.6;g.stroke();g.shadowBlur=0}\n  if(INK.emb){g.save();g.translate(-w*.4,-w*.4);path();g.strokeStyle=rgba(INK.emb,a*.45);g.lineWidth=w;g.stroke();g.restore()}")
rep("const rp=resample(pts,Math.max(4,w*5));for(const p of rp){if(R()<.22)","const rp=INK.rust?resample(pts,Math.max(4,w*5)):[];for(const p of rp){if(R()<.22)")
rep("function wash(g,pts,a){g.save();g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts)g.lineTo(p[0],p[1]);g.closePath();g.fillStyle=rgba(COB,a);g.shadowColor=rgba(COB,.35);",
    "function wash(g,pts,a,role){const C=(PAL&&PAL[role||'f'])||COB;if(PAL)a=Math.min(.95,a*1.6);g.save();g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts)g.lineTo(p[0],p[1]);g.closePath();g.fillStyle=rgba(C,a);g.shadowColor=rgba(C,.35);")
rep("const pts=MP(P,xf(petal(s*lf,s*wf),u,w,dir+o));wash(g,pts,i===4?.6:.45);","const pts=MP(P,xf(petal(s*lf,s*wf),u,w,dir+o));wash(g,pts,i===4?.6:.45,'f');")
rep("function leaf(g,P,u,w,len,an,lw){const pts=MP(P,xf(petal(len,len*.26),u,w,an));wash(g,pts,.5);","function leaf(g,P,u,w,len,an,lw){const pts=MP(P,xf(petal(len,len*.26),u,w,an));wash(g,pts,.5,'l');")
rep("wash(g,MP(P,inn),.22);","wash(g,MP(P,inn),.22,'b');")
# 4 缠枝花可换花型
rep("function chanzhi(g,P,L,h){","function chanzhi0(g,P,L,h){")
rep("lotus(g,P,uk,bw,s,dir,lw*.75);","(FLOWERF||lotus)(g,P,uk,bw,s,dir,lw*.75);")
# 5 纹样带分发
rep("    if(lv.type==='plate'){const Rr=aw/2,cx=Rr,cy=Rr;\n","    if(lv.type==='plate'||lv.type==='lobed'){const Rr=aw/2,cx=Rr,cy=Rr;if(MED[b[0]]){MED[b[0]](g,cx,cy,Rr,b);continue}\n")
rep("if(b[0]==='hs')haishui(g,P,L,h);if(b[0]==='cz')chanzhi(g,P,L,h);if(b[0]==='lb')lianban(g,P,L,h,!!b[3]);if(b[0]==='hw')huiwen(g,P,L,h);",
    "if(b[0]==='hs')haishui(g,P,L,h);if(b[0]==='cz')chanzhi(g,P,L,h,b);if(b[0]==='lb')lianban(g,P,L,h,!!b[3]);if(b[0]==='hw')huiwen(g,P,L,h);if(BAND[b[0]])BAND[b[0]](g,P,L,h,b);")
rep("if(b[0]==='hw')huiwen(g,P,aw,h);if(b[0]==='cz')chanzhi(g,P,aw,h);if(b[0]==='lb')lianban(g,P,aw,h,!!b[3]);if(b[0]==='hs')haishui(g,P,aw,h);",
    "if(b[0]==='hw')huiwen(g,P,aw,h);if(b[0]==='cz')chanzhi(g,P,aw,h,b);if(b[0]==='lb')lianban(g,P,aw,h,!!b[3]);if(b[0]==='hs')haishui(g,P,aw,h);if(BAND[b[0]])BAND[b[0]](g,P,aw,h,b);")
# 6 makeArt 分发
rep("function makeArt(lv,aw){","function makeArt0(lv,aw){")
# 7 碎片泥垢/断面随材质
rep("const col=r()<.5?[110,86,58]:[140,118,84];","const col=r()<.5?SURF.dirt[0]:SURF.dirt[1];")
rep("dx.fillStyle='rgba(120,98,70,.42)';","dx.fillStyle=rgba(SURF.film,SURF.film[3]);")
rep("const shards=[];const body=[250,249,243];","const shards=[];const body=SURF.body;")
rep("if(e===1)col=mixc(col,[214,212,204],.6);","if(e===1)col=mixc(col,SURF.edge,.6);")
# 8 外观切换
src=src.replace("setInk(lv.ink)","setLook(lv)").replace("setInk(0)","setLook(null)")
# 9 流程
rep("step:'clean',flow:['clean','assemble','choose','finish'],","step:'clean',flow:lv.noGold?['clean','assemble','finish']:['clean','assemble','choose','finish'],")
rep("  else if(st==='choose'){const hasMiss=!!S.F.mask;\n",
    "  else if(st==='choose'){const hasMiss=!!S.F.mask,hasPaint=hasMiss&&S.F.holeGuide.length>0;\n    if(S.lv.noGold){S.mode='old';S.flow=['clean','assemble'].concat(hasMiss?(hasPaint?['mix','paint']:['mix']):['glue'],['finish']);setStep(hasMiss?'mix':'glue');if(!hasMiss)glue();return}\n")
rep("S.flow=['clean','assemble','choose'].concat(hasMiss?['mix','paint']:['glue'],['finish']);","S.flow=['clean','assemble','choose'].concat(hasMiss?(hasPaint?['mix','paint']:['mix']):['glue'],['finish']);")
rep("toast(sc>=90?'釉色几乎看不出差别':sc>=70?'颜色很接近了':'色差有点明显……');setStep('paint')};",
    "toast(sc>=90?'颜色几乎看不出差别':sc>=70?'颜色很接近了':'色差有点明显……');if(S.F.holeGuide.length)setStep('paint');else{S.scores.paint=null;glue(true)}};")
rep("<div><i id=\"swT\"></i>周围釉色</div>","<div><i id=\"swT\"></i>${S.lv.mixLbl||'周围釉色'}</div>")
rep('<div class="row"><span style="color:#2c4f8c">青　料</span>','<div class="row"><span style="color:${rgba(MIX.p[0])}">${MIX.n[0]}</span>')
rep('<div class="row"><span style="color:#9a6b2e">赭　石</span>','<div class="row"><span style="color:${rgba(MIX.p[1])}">${MIX.n[1]}</span>')
rep('<div class="row"><span style="color:#555">墨　灰</span>','<div class="row"><span style="color:${rgba(MIX.p[2])}">${MIX.n[2]}</span>')
rep("const grad=[`linear-gradient(90deg,#f3f3ee,#4b6fa6)`,`linear-gradient(90deg,#f3f3ee,#c0935a)`,`linear-gradient(90deg,#f3f3ee,#5a5a5c)`][i];",
    "const vv=[0,0,0];vv[i]=1;const grad='linear-gradient(90deg,'+rgba(MIX.s)+','+rgba(glazeOf(...vv))+')';")
rep("const hs=[];if(v[0]<t[0]-.06)hs.push('还不够青');else if(v[0]>t[0]+.06)hs.push('青料多了');if(v[1]<t[1]-.06)hs.push('再暖一点');else if(v[1]>t[1]+.06)hs.push('太黄了');if(v[2]<t[2]-.06)hs.push('略显亮白');else if(v[2]>t[2]+.06)hs.push('太灰暗');",
    "const hs=[],nm=MIX.n.map(q=>q.replace(/[\\s　]/g,''));for(let i=0;i<3;i++){if(v[i]<t[i]-.06)hs.push(nm[i]+'少了点');else if(v[i]>t[i]+.06)hs.push(nm[i]+'多了')}")
rep("hs.length?'比周围'+hs.slice(0,2).join('，'):","hs.length?hs.slice(0,2).join('，'):")
rep("G.strokeStyle='rgba(40,80,170,.5)';","G.strokeStyle=rgba(COB,.55);")
rep("const inst={clean:'用指尖轻刷碎片，拂去上面的泥垢。',","const inst={clean:S.lv.cleanTxt||'用指尖轻刷碎片，拂去上面的泥垢。',")
rep("mix:'调配补料，让补上的这块和周围的釉色一致。',paint:'沿着淡淡的虚线，补绘缺失的青花纹样。',",
    "mix:'调配补料，让补上的这块和'+(S.lv.mixLbl||'周围釉色').replace('周围','周围的')+'一致。',paint:S.lv.paintTxt||'沿着淡淡的虚线，补绘缺失的青花纹样。',")
rep("glue:'上胶粘合，静待片刻……'}[st]","glue:S.lv.glueTxt||'上胶粘合，静待片刻……'}[st]")
rep("$('gInst').textContent='上胶粘合，静待片刻……';","$('gInst').textContent=S.lv.glueTxt||'上胶粘合，静待片刻……';")
rep("if(S.mode==='old'){if(S.F.mask){parts.push(['调色',sc.mix]);parts.push(['补绘',sc.paint])}",
    "if(S.mode==='old'){if(S.F.mask){parts.push([S.lv.cat&&S.lv.cat!=='ci'?'全色':'调色',sc.mix]);if(sc.paint!=null)parts.push([S.lv.paintName||'补绘',sc.paint])}")
rep("try{SV.thumbs[S.lv.id]=th.toDataURL('image/png')}catch(e){}","if(!S.lv.cat)try{SV.thumbs[S.lv.id]=th.toDataURL('image/png')}catch(e){}")
rep("#拾遗文物修复 #青花瓷 #","#拾遗文物修复 #${f.lv.tag||'青花瓷'} #")
rep("function lvOf(v){if(v.params)return genLevel(v.params);return LV.find(l=>l.id===v.id)}","function lvOf(v){if(v.params)return genLevel(v.params);return ITEM_BY_ID[v.id]||LV.find(l=>l.id===v.id)}")
rep("bench();scatter();$('loading').classList.add('hidden');","maskData=null;bench();scatter();$('loading').classList.add('hidden');")
# 10 多宝阁换成图录
rep("function renderShelf(){","function renderShelf0(){")
rep('<div class="shelf" id="shelf"></div>','<div class="ctabs" id="ctabs"></div><div class="cgrid" id="cgrid"></div>')
CSS='''
/* 3.0 图录 */
.ctabs{display:flex;margin:4px 0 10px;border-bottom:1px solid var(--line)}
.ctabs button{flex:1;background:none;border:0;padding:8px 0 9px;font-family:var(--brush);font-size:18px;letter-spacing:2px;color:var(--muted);position:relative;cursor:pointer}
.ctabs button small{display:block;font-family:inherit;font-size:11px;letter-spacing:0;opacity:.7;margin-top:1px}
.ctabs button.on{color:var(--zhu)}.ctabs button.on:after{content:'';position:absolute;left:28%;right:28%;bottom:-1px;height:2px;background:var(--zhu)}
.cgrid{background:linear-gradient(135deg,#5b3a28,#3d261a);padding:8px;border-radius:6px;box-shadow:0 10px 30px rgba(60,40,20,.35),inset 0 0 0 2px #6e4a33;display:grid;grid-template-columns:1fr 1fr 1fr;grid-gap:8px}
.cn{position:relative;background:radial-gradient(120% 90% at 50% 20%,#efe3c8 0%,#d9c7a3 70%,#c4ad84 100%);border-radius:3px;box-shadow:inset 0 6px 14px rgba(60,35,15,.45),inset 0 -2px 0 rgba(255,255,255,.25);display:flex;flex-direction:column;align-items:center;padding:4px 4px 6px;cursor:pointer;overflow:hidden;height:150px}
.cn canvas{flex:1;width:100%;min-height:0}
.cn .nm{font-size:11px;line-height:1.3;color:#4a3626;text-align:center;height:29px;overflow:hidden;margin-top:2px}
.cn .er{font-size:10px;color:#8a6f52}
.cn .st{position:absolute;top:5px;right:5px;font-size:10px;padding:1px 4px;border:1px solid var(--zhu);color:var(--zhu);border-radius:2px;background:rgba(255,250,240,.6);font-family:var(--brush)}
.cn.lock{cursor:default}.cn.lock .st{border-color:#8a7d68;color:#8a7d68}.cn.lock .nm{color:#7a6a58}
.cn .mini{position:absolute;top:4px;right:4px;width:28px;height:28px}
.arch b{display:block;font-size:16px;letter-spacing:1px;margin-bottom:2px}.arch span{display:block;font-size:12px;color:var(--muted);margin-bottom:6px}
.arch p{font-size:13px;line-height:1.75;color:#3b322a;margin:0 0 6px;text-align:justify}.arch em{font-style:normal;font-size:12px;color:var(--zhu)}
#fNote{white-space:pre-line}
'''
rep("/* 委托函 */",CSS+"/* 委托函 */")
# 11 追加模块与调试钩子
rep("// 调试钩子\n",RND+"\n"+ITM+"\n// 调试钩子\n")
rep("setMix(v){S.mixv=v.slice();updMix()},","setMix(v){S.mixv=v.slice();updMix()},items:ITEMS,go(id){CUR_CAT=ITEM_BY_ID[id].cat;go($('sShelf'),$('sGame'),()=>startLevel(ITEM_BY_ID[id],{kind:'story',id}))},unlockAll(){ITEMS.forEach(l=>SV.done[l.id]=SV.done[l.id]||{score:80,seal:'良工',mode:'old'});save()},art(id,w){const lv=ITEM_BY_ID[id];setLook(lv);const A=makeArt(lv,w||400);setLook(null);return A.c.toDataURL()},")
open('index_v3.html','w').write(src)
print('ok',len(src))
