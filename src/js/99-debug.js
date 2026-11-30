// 调试钩子
if(location.hash==='#debug')window.DBG={get S(){return S},snapAll(){S.F.shards.forEach(s=>{s.x=S.ox+s.cx+2;s.y=S.oy+s.cy+2;s.a=.05;trySnap(s)})},clean(){S.F.shards.forEach(s=>s.dirt.getContext('2d').clearRect(0,0,s.bw,s.bh));updClean();draw()},
  tracePaint(){for(const seg of S.F.holeGuide)for(let i=1;i<seg.length;i++)stroke([seg[i-1][0]+S.ox,seg[i-1][1]+S.oy],[seg[i][0]+S.ox,seg[i][1]+S.oy]);draw()},
  traceGold(){const g=S.F.guide;for(let i=0;i<g.length;i++){const p=g[i];stroke([p[0]+S.ox,p[1]+S.oy],[p[0]+S.ox+1,p[1]+S.oy+1])}draw()},
  setMix(v){S.mixv=v.slice();updMix()},items:ITEMS,shop(){return SH()},money(n){SH().money+=n;save();renderShelf()},rep(n){SH().rep+=n;save();renderShelf()},go(id){CUR_CAT=ITEM_BY_ID[id].cat;go($('sShelf'),$('sGame'),()=>startLevel(ITEM_BY_ID[id],{kind:'story',id}))},unlockAll(){ITEMS.forEach(l=>SV.done[l.id]=SV.done[l.id]||{score:80,seal:'良工',mode:'old'});save()},art(id,w){const lv=ITEM_BY_ID[id];setLook(lv);const A=makeArt(lv,w||400);setLook(null);return A.c.toDataURL()},unlock(){LV.forEach(l=>SV.done[l.id]=SV.done[l.id]||{score:80,seal:'良工',mode:'old'});save()}};
})();
