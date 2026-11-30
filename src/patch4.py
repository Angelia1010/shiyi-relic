import sys,subprocess
subprocess.check_call(['python3','patch3.py'])
src=open('index_v3.html').read()
def rep(old,new):
    global src
    n=src.count(old)
    if n!=1: print('PATCH FAIL',n,repr(old[:100]));sys.exit(1)
    src=src.replace(old,new)
SHOP=open('v4_shop.js').read()
rep('<div class="secttl2">委托</div>\n    <div class="ctabs" id="ctabs"></div><div class="cgrid" id="cgrid"></div>','<div class="wallet" id="wallet"></div><div class="mtabs" id="mtabs"></div><div id="hub"></div>')
rep('<div class="tfoot">青花瓷修复 · 第一卷</div>','<div class="tfoot">文物修复工作室 · 第二卷</div>')
rep("ctx:CTX};setLook(null);","ctx:CTX};FIN.deal=CTX.kind==='shop'?shopFinish(total,seal,S.mode):null;setLook(null);")
rep("setupCmp();setTimeout(thud,1000);setTimeout(()=>phrase([5,7,8,10],.3),300);","setupCmp();setTimeout(thud,1000);setTimeout(()=>phrase([5,7,8,10],.3),300);{const dd=$('fDeal');if(dd)dd.innerHTML=''}if(f.deal)renderDeal(f);")
# 工具升级生效（仅工作室修复）
rep("function scrub(px,py){const br=W*.045;","function scrub(px,py){const br=W*.045*(1+.35*upl('brush'));")
rep("if(Math.hypot(s.x-tx,s.y-ty)<W*.045&&Math.abs(da)<.28){","if(Math.hypot(s.x-tx,s.y-ty)<W*.045*(1+.4*upl('clamp'))&&Math.abs(da)<.28*(1+.3*upl('clamp'))){")
rep("return Math.round(clamp(100-d*3.2,0,100))}","return Math.round(clamp(100-d*3.2/(1+.35*upl('pal')),0,100))}")
rep("const tol=S.A.aw*.022;","const tol=S.A.aw*.022*(1+.3*upl('pen'));")
# 身家榜
rep('<h3>排行榜 · 今日一件</h3>','<h3>排行榜</h3>')
rep('<button data-period="all">总榜</button></div>','<button data-period="all">总榜</button><button data-period="wealth">身家榜</button></div>')
rep("const r=await rankCall('getRankList',{board:1,period});","const W2=period==='wealth';const r=await rankCall('getRankList',{board:W2?2:1,period:W2?'all':period});")
rep("try{mine=await rankCall('getMyRank',{board:1,period})}","try{mine=await rankCall('getMyRank',{board:W2?2:1,period:W2?'all':period})}")
rep("<b>${s.total}</b><em>${fmtSec(s.secs)}</em></div>`","${period==='wealth'?`<b>${fmtM(d.score)}</b><em>两</em>`:`<b>${s.total}</b><em>${fmtSec(s.secs)}</em>`}</div>`")
rep("if(mine){me.textContent=mine.status==='EXACT'?`我的名次：第 ${mine.rank} 名（${decScore(mine.score).total} 分）`","if(mine){me.textContent=mine.status==='EXACT'?`我的名次：第 ${mine.rank} 名（${period==='wealth'?fmtM(mine.score)+' 两':decScore(mine.score).total+' 分'}）`")
# 报告与笔记：身价翻倍
rep("const b=f.bef.c,s2=Math.min(190/b.width,170/b.height);",
    "if(f.deal&&!f.deal.com&&f.deal.i.p){const di=f.deal.i,ra=di.v/di.p;g.textAlign='center';g.font=`24px ${SO}`;g.fillStyle=ra>=1?'#b5342a':'#5a4f40';g.fillText(`收价 ${fmtM(di.p)} 两 → 估价 ${fmtM(di.v)} 两${ra>=1?' · 翻了 '+(ra>=10?Math.round(ra):ra.toFixed(1))+' 倍':''}`,w/2,786)}const b=f.bef.c,s2=Math.min(190/b.width,170/b.height);")
rep("const content=`${f.ctx.kind==='daily'?'今日一件，':''}","const content=`${f.deal&&!f.deal.com&&f.deal.i.p?'花'+fmtM(f.deal.i.p)+'两收的残件，修好估价'+fmtM(f.deal.i.v)+'两！\\n':''}${f.ctx.kind==='daily'?'今日一件，':''}")
CSS='''
/* 4.0 工作室 */
.wallet{display:flex;background:linear-gradient(135deg,#5b3a28,#3d261a);border-radius:6px;padding:10px 4px;margin:4px 0 10px;box-shadow:inset 0 0 0 2px #6e4a33}
.wallet div{flex:1;text-align:center;color:#efe3c8}.wallet b{display:block;font-family:var(--brush);font-size:22px;font-weight:normal;color:#f6d98e}.wallet span{font-size:11px;opacity:.8;letter-spacing:1px}
.mtabs{display:flex;border-bottom:1px solid var(--line);margin-bottom:10px}
.mtabs button{flex:1;background:none;border:0;padding:8px 0;font-family:var(--brush);font-size:17px;color:var(--muted);position:relative;cursor:pointer}
.mtabs button.on{color:var(--zhu)}.mtabs button.on:after{content:'';position:absolute;left:25%;right:25%;bottom:-1px;height:2px;background:var(--zhu)}
.mtabs i{font-style:normal;position:absolute;top:2px;right:8px;background:var(--zhu);color:#fff;font-size:10px;border-radius:8px;padding:0 5px;font-family:sans-serif;line-height:15px}
.chip.off{opacity:.55}
.lot{display:flex;align-items:center;background:rgba(255,250,240,.65);border:1px solid var(--line);border-radius:6px;padding:8px;margin-bottom:8px;cursor:pointer}
.lot canvas{width:76px;height:76px;flex:none;background:radial-gradient(120% 90% at 50% 20%,#efe3c8 0%,#d9c7a3 80%);border-radius:4px}
.lot .li{flex:1;min-width:0;padding:0 8px}.lot .li b{display:block;font-size:14px;font-weight:normal;color:#3b2c1f;line-height:1.35}
.lot .li span{display:block;font-size:11px;color:var(--muted);margin:2px 0}.lot .li em{font-style:normal;font-size:12px;color:var(--zhu)}.lot .li em b{display:inline;font-size:15px;color:var(--zhu)}
.lot .bt{flex:none;padding:8px 12px}
.empty{text-align:center;color:var(--muted);font-size:13px;padding:30px 10px;line-height:1.8}
.shopm{max-height:86vh;overflow-y:auto}.shopm h3{font-family:var(--brush);font-weight:normal;font-size:22px;text-align:center;margin:6px 0 2px}
.shopm .from{text-align:center;font-size:12px;color:var(--muted);margin-bottom:8px}
.lotbig{display:block;width:100%;height:190px;background:radial-gradient(120% 90% at 50% 20%,#efe3c8 0%,#d9c7a3 80%);border-radius:6px}
.sect{font-family:var(--brush);font-size:15px;color:var(--zhu);margin:12px 0 4px;letter-spacing:2px}
.clues{margin:0;padding-left:18px}.clues li{font-size:13px;line-height:1.7;color:#3b322a;margin-bottom:3px}.clues li.sus{color:#a0291f}.clues li i{font-style:normal;font-size:11px;margin-left:6px;border:1px solid #a0291f;border-radius:3px;padding:0 3px}
.clues.bad li{color:#7a5a48}
.kv{display:flex;justify-content:space-between;font-size:13px;color:var(--muted);padding:6px 0;border-bottom:1px dashed var(--line)}.kv b{font-weight:normal;color:var(--ink)}.kv.big b{font-family:var(--brush);font-size:22px;color:var(--zhu)}
.body2{font-size:13px;line-height:1.8;color:#3b322a;margin:4px 0;text-align:justify}.hint2{font-size:12px;color:var(--muted);line-height:1.7;margin:8px 0 0}
.dtab{font-size:13px;margin:6px 0}.dtab div{display:flex;justify-content:space-between;padding:4px 0;color:#5a4f40;border-bottom:1px dotted var(--line)}.dtab b{font-weight:normal}
.dtab .tot{border:0;padding-top:8px}.dtab .tot b{font-family:var(--brush);font-size:22px;color:var(--zhu)}
.ratio{text-align:center;font-family:var(--brush);font-size:18px;margin:8px 0}.ratio.up{color:var(--zhu)}.ratio.down{color:#6b5a4a}
.deal{background:rgba(255,250,240,.7);border:1px solid var(--line);border-radius:6px;padding:10px 12px;margin:12px 0 0}
.dhd{text-align:center;font-size:14px;color:#3b322a}.dhd b{font-family:var(--brush);font-size:18px;color:var(--zhu);font-weight:normal}.dhd.warn b{color:#9a6b2e}.dhd.bad b{color:#555}
.dbtn{display:flex;margin-top:8px}.dbtn .bt{flex:1;margin:0 3px;padding:9px 2px;font-size:13px}
.sets{margin-bottom:6px}.setrow{display:flex;align-items:center;font-size:13px;padding:5px 2px;border-bottom:1px dotted var(--line);color:#5a4f40}
.setrow b{font-weight:normal;flex:1}.setrow span{width:44px;text-align:center}.setrow em{font-style:normal;font-size:11px;color:var(--muted);width:80px;text-align:right}.setrow.ok b{color:var(--zhu)}.setrow.ok b:after{content:' ✓'}
.upg{display:flex;align-items:center;background:rgba(255,250,240,.65);border:1px solid var(--line);border-radius:6px;padding:10px;margin-bottom:8px;color:var(--zhu)}
.upg div{flex:1;font-size:12px;letter-spacing:2px}.upg b{font-family:var(--brush);font-weight:normal;font-size:17px;color:#3b2c1f;margin-right:6px;letter-spacing:0}.upg span{display:block;color:var(--muted);letter-spacing:0;margin-top:2px}
'''
rep("/* 3.0 图录 */",CSS+"/* 3.0 图录 */")
rep("// 调试钩子\n",SHOP+"\n// 调试钩子\n")
rep("items:ITEMS,","items:ITEMS,shop(){return SH()},money(n){SH().money+=n;save();renderShelf()},rep(n){SH().rep+=n;save();renderShelf()},")
open('index_v4.html','w').write(src)
print('ok',len(src))
