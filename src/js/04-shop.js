// ================= 拾遗 4.0 · 修复工作室（收货 · 鉴定 · 修复 · 出手） =================
// 基准估价（修复后、真品、无款无来历，单位：两）；M=馆藏级（只接委托）G=国宝级
const VAL={bowl:120,plate:180,vase:1500,y_peony_jar:28000,yl_yhc:12000,jj_fish:6000,tianqiu:20000,gaozu:4000,ewer:2400,ylh_yhc:9000,qhylh:5000,doucai:'G',wucai:3500,fencai:8000,falang:'M',huangdi:4500,jiaohuang:6000,jilan:7000,salan:1800,jihong:5500,langyao:4800,jiangdou:6500,kongque:1600,chaye:2800,
 ru:'G',guan:'M',ge:'M',jun:9000,ding:3000,longquan:2600,yaozhou:1400,yue:'M',xing:900,changsha:300,cizhou:280,tuhao:2200,youdi:3500,yaobian:'G',muye:1800,daimao:800,sancai:1200,dehua:260,yingqing:1000,jiaotai:1100,honglv:260,majiayao:'M',heitao:'M',lvyou:280,zisha:240,kraak:450,guangcai:300,linglong:90,
 ding_round:'M',ding_fang:'G',jue:15000,gu:12000,zun:'M',you:'M',gui:'M',gui_wa:18000,ding_ql:'M',hu_hd:16000,ding_ph:14000,zhong:'M',cuojin:'M',dou:9000,jian:'M',jing_shan:1200,jing_rg:260,jing_gj:700,jing_pt:2600,jing_lh:3200,fang:6000,xi:280,xuande:2800,
 h_tuan_ss:22000,h_tuan_hn:26000,h_zhu:9000,h_mei:11000,h_fan_ql:2400,h_fan_lan:220,h_fan_qj:1600,h_he:7000,h_yu:15000,h_shoujuan:'G',h_mogu:3800,h_putao:'M',h_fan_shu:180,h_xing:1200,h_duilian:100,h_nianhua:120,h_zaojing:'M',
 s_song:'M',s_yuan:9000,s_jiajing:6000,s_taoyin:4000,s_dian:3000,s_huozi:2000,s_xiejing:'M',s_jingzhe:900,s_tapian:1500,s_zhujian:'M',s_xinzha:150,s_chatu:2500};
const tierOf=id=>{const v=VAL[id];if(v==='M'||v==='G')return v;return v<=300?1:v<=3000?2:3};
// 鉴定线索（按门类）：t=真品特征 o=旧仿破绽 n=新仿破绽
const GRP={};[['qh','bowl plate vase y_peony_jar yl_yhc jj_fish tianqiu gaozu ewer ylh_yhc qhylh kraak linglong'],['cai','doucai wucai fencai falang huangdi honglv guangcai'],['dan','jiaohuang jilan salan jihong langyao jiangdou kongque chaye dehua xing yingqing'],
 ['qing','ru guan ge jun ding longquan yaozhou yue'],['hei','tuhao youdi yaobian muye daimao'],['tao','sancai majiayao heitao lvyou jiaotai zisha changsha cizhou'],['tong','ding_round ding_fang jue gu zun you gui gui_wa ding_ql hu_hd ding_ph zhong cuojin dou jian fang xuande'],
 ['jing','jing_shan jing_rg jing_gj jing_pt jing_lh xi']].forEach(([g,s])=>s.split(' ').forEach(id=>GRP[id]=g));
const grpOf=lv=>GRP[lv.id]||(lv.cat==='hua'?'hua':lv.cat==='shu'?'shu':'qh');
const CLUE={
 qh:{t:['青花浓重处有自然晕散，钴料凝成黑褐色斑点，摸上去略有凹凸','釉面温润，光泽柔和，像蒙着一层薄雾','底足露胎处泛着火石红，修胎留有跳刀痕','纹饰笔触流畅，同一纹样每处都略有不同','细小的土沁渗进了开片，擦不掉'],
  o:['青花发色纯正，但铁锈斑像是用笔一点点点上去的，分布均匀','纹饰工整规矩，略显拘谨，少了那股随性','胎体比同时期略厚，底款字写得过分端正'],
  n:['釉面贼光刺眼，像刷了一层油','青花颜色发灰发呆，浮在釉面上，没有层次','底足修得极规整，胎土雪白细腻，像机器做的','做旧的土锈一擦就掉，闻着有股酸味','同一纹样每处一模一样，像印上去的']},
 cai:{t:['彩料薄厚自然，边缘过渡柔和','釉上彩摸着微微凸起，老化处有轻微剥落','画工精细，花瓣色阶分明','白地温润，彩面在光下有一层自然的蛤蜊光'],
  o:['彩色鲜艳但略显生硬，画意不足','款识工整，但笔力偏弱'],
  n:['彩色艳得刺目，像刚涂上去的','彩面平滑得没有一点笔触，是贴花纸烧的','金彩亮得发黄，指甲一刮就掉']},
 dan:{t:['釉色深浅有自然变化，口沿和底足处釉层厚薄不同','放大看釉中有细小的棕眼和气泡，像一串串小珍珠','流釉自然，聚釉处颜色更深','底足修胎利落，露胎处有窑红'],
  o:['釉色漂亮，但变化单一','器型标准，但胎质略粗'],
  n:['釉色均匀得像喷漆，毫无变化','釉面玻璃光很强，气泡又大又稀','底足用药水做旧，颜色不自然']},
 qing:{t:['釉层肥厚，温润如玉，开片自然','开片纹路深浅交错，有的里头沁进了土色','釉下气泡密集，大小不一，如聚沫攒珠','支钉痕或垫烧痕和时代特征吻合'],
  o:['釉色接近，但开片过分规整','胎色和原窑口略有出入'],
  n:['开片是药水泡出来的，纹路浮在表面','釉面死板，毫无玉质感','支钉痕的位置和数量对不上']},
 hei:{t:['胎体厚重，胎色铁黑，拿在手里压手','毫纹或斑点是窑火里自然析出的，细看有层次','口沿釉薄呈褐色，外壁挂着釉滴','底足露胎，留有旋削痕'],
  o:['纹理较淡，析出不够自然','胎色偏灰'],
  n:['毫纹粗细一致，像是画上去的','胎体轻薄，胎色发白后再染黑','釉面亮得像镜子，一点老气都没有']},
 tao:{t:['胎土含砂，断面粗中见细','釉色流淌交融，边缘自然','表面的土沁和钙化物深入胎骨','手工成型痕迹明显，器壁厚薄不一'],
  o:['器型纹饰对得上，但土沁较浅','胎土太过细腻，不像那个年代'],
  n:['土锈是胶水粘上去的，泡水就脱落','釉色鲜亮，流淌痕迹呆板','胎体过分规整，像模具压出来的']},
 tong:{t:['锈色层次丰富，红斑绿锈相间，锈下有坚硬的“熟坑”皮壳','锈蚀从里往外长，和铜胎结合紧密','纹饰线条深峻，地纹清晰，留有铸造的垫片痕','铭文笔画随器形起伏，铸后又经修整'],
  o:['纹饰规整，但线条发软，是后世仿铸','锈色浮在表面，层次单一'],
  n:['锈是药水咬出来的，绿得刺眼','火一燎锈层就冒烟发黏，是漆和胶做的','纹饰模糊，像翻砂复制的','掂着发飘，铜质不对']},
 jing:{t:['镜背纹饰清晰，地纹细密','“黑漆古”或“绿漆古”皮壳光润，和铜体浑然一体','镜面打磨痕迹自然，反光柔和','钮孔里残留着土锈和穿绳磨痕'],
  o:['纹饰稍显模糊，像是翻模的','皮壳颜色偏单调'],
  n:['镜面亮得像新的，是现代抛光','锈色鲜绿，浮在表面','分量偏轻，边缘有新的锉痕']},
 hua:{t:['纸（绢）老化自然，颜色由外向内渐深','墨色沉着，入纸不浮，层次丰富','印泥颜色沉稳，印文和画家常用印吻合','题跋书风和画家同期作品一致'],
  o:['笔墨不错，但用笔犹豫，是临本','印章边栏过分完整，像后补的'],
  n:['纸是茶水药水染旧的，颜色均匀','墨色浮在纸面，没吃进纸纤维','印章是电脑刻的，线条光滑得过分','画面是印刷品，放大能看到网点']},
 shu:{t:['纸有帘纹，纤维细长，老化均匀','墨色乌黑有光，字口清晰','版框断口、刻工姓名和著录相符','藏书印层层叠叠，印色新旧不一'],
  o:['版式对得上，但是后世翻刻本','纸张年代比版本晚一些'],
  n:['新纸做旧，帘纹模糊','字迹是复印或电脑排版的','印章印色鲜红，浮在纸面']}};
const MOTIFS=[{k:'cz',f:'lotus',n:'缠枝莲纹',m:1},{k:'cz',f:'peony',n:'缠枝牡丹纹',m:1.2},{k:'cz',f:'ju',n:'缠枝菊纹',m:1.1},{k:'zz',f:'peony',n:'折枝花卉纹',m:1},{k:'yz',n:'鱼藻纹',m:1.4},{k:'hs',n:'海水纹',m:.9}];
const MOTIF_RE=/(缠枝莲纹|缠枝牡丹纹|缠枝花卉纹|缠枝花纹|缠枝菊纹|折枝花卉纹|折枝花纹|鱼藻纹|海水纹|花卉纹)/;
const MARKS={ci:[['无款',1],['寄托款',1.1],['官窑年款',2.2]],tong:[['无铭',1],['有铭文',2]],hua:[['无款',1],['有款印',1.4],['名家题跋',2]],shu:[['无藏印',1],['名家藏印',1.6]]};
const PROV=[['',1],['老藏家旧藏',1.25],['海外回流',1.4],['著录在册',1.8]];
const CONDS=[{n:'小残',pc:[3,4],miss:0,rot:0,f:.45},{n:'碎成数片',pc:[5,6],miss:0,rot:1.6,f:.35},{n:'碎裂且有缺',pc:[6,8],miss:1,rot:1.6,f:.25},{n:'残损严重',pc:[8,10],miss:1,rot:3.14,f:.18}];
const AUTHN=['真品','旧仿','现代仿品'],AUTHF=[1,.35,.03];
const VENUES=[{k:'tan',n:'地摊',tier:1,w:0,auth:[.58,.12,.3],rf:10,say:['摊主说是老宅里翻出来的','摊主一口咬定是老物件','说是前几天刚从乡下收上来']},
 {k:'dian',n:'古玩店',tier:2,w:1000,auth:[.66,.2,.14],rf:80,say:['掌柜说这件压箱底好些年了','店里伙计说是一位老主顾寄卖的','掌柜神秘兮兮地从里屋拿出来']},
 {k:'pai',n:'拍卖行',tier:3,w:10000,auth:[.76,.14,.1],rf:600,say:['图录上写着“来源可靠”','拍卖行预展时不少行家看过','估价单上盖着鉴定章']},
 {k:'guan',n:'博物馆委托',tier:'M',r:30},{k:'bao',n:'国宝修复',tier:'G',r:300}];
const RANKS=[[0,'学徒'],[30,'匠人'],[100,'名匠'],[300,'大师'],[1000,'国手']];
const UPG=[{k:'brush',n:'软毛排刷',d:'清理时一刷更宽',c:[150,600,2400]},{k:'clamp',n:'吸附夹具',d:'碎片更容易吸附归位',c:[300,1200,4800]},{k:'pal',n:'调色盘',d:'调色判定更宽容',c:[400,1600,6400]},
 {k:'pen',n:'狼毫细笔',d:'补绘、描金判定更宽容',c:[600,2400,9600]},{k:'lens',n:'放大镜',d:'看货时标出一条可疑之处',c:[800]}];
const SETS=[{n:'五大名窑',ids:['ru','guan','ge','jun','ding'],rep:40},{n:'建盏三绝',ids:['tuhao','youdi','yaobian'],rep:30},{n:'南青北白',ids:['yue','xing'],m:500},{n:'青花三代',ids:['y_peony_jar','yl_yhc','jj_fish'],m:3000},
 {n:'彩瓷四品',ids:['doucai','wucai','fencai','falang'],rep:30},{n:'商周酒器',ids:['jue','gu','zun','you'],rep:30},{n:'铜镜五鉴',ids:['jing_shan','jing_rg','jing_gj','jing_pt','jing_lh'],m:2000},
 {n:'梅兰竹',ids:['h_mei','h_fan_lan','h_zhu'],m:1500},{n:'宋元善本',ids:['s_song','s_yuan'],rep:20},{n:'碑简写经',ids:['s_tapian','s_zhujian','s_xiejing'],rep:20}];
const fmtM=n=>{n=Math.round(n);return n>=100000?Math.round(n/10000)+'万':n>=10000?(n/10000).toFixed(1).replace(/\.0$/,'')+'万':String(n)};
const nice=n=>{if(n<100)return Math.max(1,Math.round(n));const p=Math.pow(10,Math.floor(Math.log10(n))-1);return Math.round(n/p)*p};
function SH(){if(!SV.shop)SV.shop={money:200,rep:0,lots:{},bench:[],coll:[],up:{},day:'',uid:1,sets:{},venue:'tan',tab:'bench',st:{buy:0,sell:0,don:0,fake:0,earn:0}};return SV.shop}
const upl=k=>(CTX&&CTX.kind==='shop'&&SV.shop&&SV.shop.up[k])||0;
const rankName=r=>{let n=RANKS[0][1];RANKS.forEach(x=>{if(r>=x[0])n=x[1]});return n};
function wealth(){const s=SH();return s.money+s.coll.reduce((a,i)=>a+(i.v||0),0)+s.bench.reduce((a,i)=>a+(i.p||0),0)}
function venueOpen(v){const s=SH();return v.r?s.rep>=v.r:wealth()>=v.w}
function estOf(i){const b=VAL[i.t];if(typeof b!=='number')return 0;const lv=ITEM_BY_ID[i.t];return nice(b*(i.mo>=0?MOTIFS[i.mo].m:1)*((MARKS[lv.cat]||MARKS.ci)[i.mk]||['',1])[1]*PROV[i.pv][1])}
const qF=se=>se==='妙手'?1:se==='良工'?.8:se==='快修'?.6:.55;
// ---------- 2.1：入窑/装裱等待、开窑运气、每日委托、明日早市 ----------
const KILN={ci:['入窑复烧','开窑','窑中'],tong:['做旧养护','出缸','养护中'],hua:['装裱晾干','揭裱','晾裱中'],shu:['托裱晾干','揭裱','晾裱中']};
const kilnOf=i=>KILN[ITEM_BY_ID[i.t].cat]||KILN.ci;
const KDUR=t=>t===1?15*60e3:t===2?2*3600e3:8*3600e3;
const LUCK=[[.70,1],[.20,1.2],[.08,1.5],[.02,3]];
const LUCKN={ci:['火候正好','釉色更润','窑变！','天成之品'],tong:['皮壳如旧','皮壳更熟','包浆天成','宝光内蕴'],hua:['裱工妥帖','裱工精良','神采焕然','如新出笔'],shu:['平整如初','纸色温润','墨光焕发','宛若初印']};
const fmtDur=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000),h=(s/3600)|0,m=((s%3600)/60)|0,x=s%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(x).padStart(2,'0')}`:`${m}:${String(x).padStart(2,'0')}`};
const durTxt=ms=>ms>=3600e3?Math.round(ms/3600e3)+' 小时':Math.max(1,Math.round(ms/60e3))+' 分钟';
const rushCost=i=>Math.max(20,nice(i.v*.1));
const buzz=ms=>vib(Array.isArray(ms)?'heavy':'light');  // 用平台 vibrateShort，不用 navigator.vibrate
const msToMidnight=()=>{const d=bjNow();return 86400e3-((d.getUTCHours()*3600+d.getUTCMinutes()*60+d.getUTCSeconds())*1000+d.getUTCMilliseconds())};
const kilnReady=()=>SH().coll.filter(i=>i.kz&&i.kz<=Date.now()).length;
// 生成一件
function mkInst(t,o){const s=SH(),lv=ITEM_BY_ID[t],r=mulberry32((Date.now()%1e9)+s.uid*7919);const i={u:s.uid++,t,s:1000+((r()*8e5)|0),c:(r()*4)|0,mo:-1,mk:0,pv:0,a:0,k:'lot',p:0};
  if(lv.cat==='ci'&&lv.bands&&MOTIF_RE.test(lv.name)&&lv.bands.some(b=>['cz','zz','yz','hs'].indexOf(b[0])>=0)&&r()<.7)i.mo=(r()*MOTIFS.length)|0;
  const mks=(MARKS[lv.cat]||MARKS.ci).map((m,k)=>k).filter(k=>!(lv.cat==='ci'&&k===2&&!(/明|清/.test(lv.era)&&!/民窑/.test(lv.place))));const x=r();i.mk=mks[x<.62?0:x<.88?Math.min(1,mks.length-1):mks.length-1];
  const y=r();i.pv=y<.55?0:y<.8?1:y<.94?2:3;
  return Object.assign(i,o||{})}
function instLv(i){const base=ITEM_BY_ID[i.t];if(!base.glaze)base.glaze=solveMix(base.rgb,PALS[base.pal]||PALS.w);const lv=Object.assign({},base);const r=mulberry32(i.s);const C=CONDS[i.c];
  lv.uid='u'+i.u;lv.seed=i.s;lv.pieces=C.pc[0]+((r()*(C.pc[1]-C.pc[0]+1))|0);lv.missing=!!C.miss;lv.rot=C.rot;
  if(i.mo>=0&&base.bands){const M=MOTIFS[i.mo];let bi=-1,bs=-1;base.bands.forEach((b,k)=>{if(['cz','zz','yz','hs'].indexOf(b[0])>=0&&b.length>2){const sp=Math.abs(b[2]-b[1]);if(sp>bs){bs=sp;bi=k}}});
    if(bi>=0){lv.bands=base.bands.map(b=>b.slice());const ob=lv.bands[bi];lv.bands[bi]=[M.k,ob[1],ob[2],M.f]}lv.name=base.name.replace(MOTIF_RE,M.n)}
  return lv}
function lotName(i){return instLv(i).name}
function lotTags(i){const lv=ITEM_BY_ID[i.t],mk=(MARKS[lv.cat]||MARKS.ci)[i.mk];return[CONDS[i.c].n,mk&&i.mk>0?mk[0]:'',PROV[i.pv][0]].filter(Boolean)}
function genLot(v,opt){opt=opt||{};const s=SH();const pool=opt.pool||ITEMS.filter(l=>tierOf(l.id)===v.tier);const r=mulberry32((Date.now()%1e9)+s.uid*131);const t=opt.t||pool[(r()*pool.length)|0].id;
  if(v.tier==='M'||v.tier==='G'){const i=mkInst(t,{k:'com'});i.c=1+((r()*3)|0);i.fee=v.tier==='G'?nice(1500+r()*1500):nice(150+r()*350);i.rep=v.tier==='G'?80:20;i.v0=v.k;return i}
  const i=mkInst(t,opt.inst);const au=opt.auth||v.auth;const x=r();i.a=opt.a!=null?opt.a:x<au[0]?0:x<au[0]+au[1]?1:2;const est=estOf(i);
  let p=est*CONDS[i.c].f*(.85+r()*.3);if(opt.price!=null){p=est*opt.price;i.jl=1}else if(i.a===0&&r()<.12){p*=.35;i.jl=1}if(opt.disc)p*=opt.disc;i.p=nice(p);
  const G=CLUE[grpOf(ITEM_BY_ID[t])];const pick=(arr,n,kind,used)=>{const out=[];const idx=arr.map((_,k)=>k).sort(()=>r()-.5);for(const k of idx){if(out.length>=n)break;out.push([kind,k])}return out};
  i.cl=(i.a===0?pick(G.t,3,'t'):i.a===1?pick(G.t,2,'t').concat(pick(G.o,1,'o')):pick(G.t,1,'t').concat(pick(G.n,2,'n'))).sort(()=>r()-.5);
  i.say=v.say[(r()*v.say.length)|0];i.v0=v.k;return i}
function stockMarket(full){const s=SH(),today=dayKey();let newDay=false;if(s.day!==today){s.day=today;full=true;newDay=true}
  VENUES.forEach(v=>{if(!venueOpen(v)&&!full)return;const n=v.tier==='G'?1:v.tier==='M'?2:4;if(full||!s.lots[v.k])s.lots[v.k]=[];const L=s.lots[v.k];while(L.length<n)L.push(genLot(v))});
  if(newDay&&s.nx){const f=s.nx;const vk=VENUES.some(v=>v.k===f.v0&&venueOpen(v))?f.v0:'tan';f.v0=vk;(s.lots[vk]=s.lots[vk]||[]).unshift(f);s.nx=null;if(!s.venue||s.venue==='tan')s.venue=vk}
  if(!s.nx)s.nx=genFeat();
  if(!s.dq||s.dq.day!==today)genQuests();save()}
// 明日早市名品：在已解锁的最高一级货源出现，更可能是真品，要价七折
function genFeat(){const tv=VENUES.filter(v=>typeof v.tier==='number'&&venueOpen(v));const v=tv[tv.length-1]||VENUES[0];
  const up=VENUES[VENUES.indexOf(v)+1];const pool=ITEMS.filter(l=>tierOf(l.id)===v.tier||(up&&typeof up.tier==='number'&&tierOf(l.id)===up.tier&&VAL[l.id]<=(v.tier===1?1200:12000)));
  const i=genLot(v,{pool,auth:[.8,.12,.08],disc:.7});i.ft=1;i.say='早市名品，行家都盯着';return i}
// 每日三件委托
function genQuests(){const s=SH();const r=mulberry32((Date.now()%1e9)+s.uid*977);const pool=ITEMS.filter(l=>{const t=tierOf(l.id);return t===1||t===2});const L=[];
  for(let k=0;k<3;k++){const lv=pool[(r()*pool.length)|0];const t=tierOf(lv.id);const i=mkInst(lv.id,{k:'com',a:0});i.c=(r()*3)|0;
    i.fee=t===1?nice(60+r()*60):nice(160+r()*160);i.rep=t===1?2:3;const cl=CLI[lv.cat][(r()*CLI[lv.cat].length)|0];i.from=cl[0];i.story=cl[1].replace('{n}',lotName(i));i.dq=1;i.v0='dq';i.qs=0;L.push(i)}
  s.dq={day:dayKey(),list:L,n:0,got:0}}
const DQ_BONUS={m:200,rep:5};
let WT=0;function pushWealth(){clearTimeout(WT);WT=setTimeout(async()=>{try{await rankCall('submitScore',{board:2,score:Math.round(wealth())});Object.keys(RANKC).forEach(k=>delete RANKC[k])}catch(e){}},2500)}
function initShop(){const fresh=!SV.shop;const s=SH();
  if(fresh){const b=ITEM_BY_ID.bowl;const i=mkInst('bowl',{k:'com',c:0,a:0,mo:-1,mk:0,pv:0});i.fee=50;i.rep=3;i.story=b.story;i.from=b.from;s.bench.push(i);s.tab='bench';
    setTimeout(()=>toast('林奶奶送来一只摔碎的碗<br>去「工作台」开修吧',3200),600)}
  stockMarket(false);
  // 新手第一单：地摊上一件被摊主看走眼的好东西，修好能翻十几倍
  if(fresh){const pool=['xing','yingqing','jiaotai','sancai','yaozhou'];const t=pool[(Math.random()*pool.length)|0];
    const i=genLot(VENUES[0],{t,a:0,price:.06,inst:{c:0,mk:0,pv:0,mo:-1}});i.say='摊主不识货，当普通碗碟在卖';i.nb=1;(s.lots.tan=s.lots.tan||[]).unshift(i);s.tut=1;save()}
  if(!$('mShop')){document.body.insertAdjacentHTML('beforeend','<div class="modal hidden" id="mShop"><div class="sheet shopm"><div id="shopBody"></div><div class="btns" id="shopBtns"></div></div></div>');$('mShop').addEventListener('click',e=>{if(e.target.id==='mShop')closeShop()})}
  if(!TICK)TICK=setInterval(tickTimers,1000)}
let CLOSE_T=0,TICK=0;
function closeShop(){const m=$('mShop');if(!m||m.classList.contains('hidden'))return;m.classList.add('closing');clearTimeout(CLOSE_T);CLOSE_T=setTimeout(()=>{m.classList.add('hidden');m.classList.remove('closing')},170)}
function shopModal(html,btns){clearTimeout(CLOSE_T);const m=$('mShop');m.classList.remove('closing');$('shopBody').innerHTML=html;const bb=$('shopBtns');bb.innerHTML='';btns.forEach(([t,cls,fn])=>{const b=document.createElement('button');b.className='bt '+(cls||'');b.textContent=t;b.onclick=fn||closeShop;bb.appendChild(b)});m.classList.remove('hidden');$('shopBody').scrollTop=0}
// 每秒刷新所有倒计时
function tickTimers(){const now=Date.now();document.querySelectorAll('[data-kz]').forEach(el=>{const left=+el.getAttribute('data-kz')-now;const k=el.getAttribute('data-k')||'';
    if(left<=0){if(!el.classList.contains('ready')){el.classList.add('ready');el.innerHTML=`可${k}`;const b=$('mtabs');if(b&&SH().tab!=='coll')renderTabs()}}else el.innerHTML=(el.getAttribute('data-p')||'')+fmtDur(left)});
  document.querySelectorAll('[data-mid]').forEach(el=>el.textContent=fmtDur(msToMidnight()));
  if(SV.shop&&SV.shop.day&&SV.shop.day!==dayKey()&&!$('sShelf').classList.contains('hidden')&&$('mShop').classList.contains('hidden')){stockMarket(false);renderShelf();toast('新的一天，早市开张了')}}

// ---------- 主界面 ----------
const MTABS=[['market','市场'],['bench','工作台'],['coll','藏馆'],['codex','图鉴'],['up','工坊']];
let LAST_TAB='',WAL=null,IND=null,GREETED=false;
function countUp(el,from,to,fmt){if(from===to||from==null){el.textContent=fmt(to);return}el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');const t0=performance.now(),d=650;
  const step=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=fmt(from+(to-from)*e);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function renderWallet(){const s=SH(),w=wealth(),now={m:s.money,r:s.rep,w};const box=$('wallet');
  if(!box.querySelector('[data-w]'))box.innerHTML=`<div><b data-w="m"></b><span>银两</span></div><div><b data-w="r"></b><span id="wRank"></span></div><div><b data-w="w"></b><span>身家</span></div>`;
  const P=WAL||{};countUp(box.querySelector('[data-w="m"]'),P.m,now.m,fmtM);countUp(box.querySelector('[data-w="r"]'),P.r,now.r,v=>String(Math.round(v)));countUp(box.querySelector('[data-w="w"]'),P.w,now.w,fmtM);
  $('wRank').textContent='声望 · '+rankName(s.rep);WAL=now}
function renderTabs(){const s=SH(),kr=kilnReady();const q=s.dq?s.dq.list.filter(x=>!x.qs).length:0;
  const badge={bench:s.bench.length,coll:kr,market:q};
  $('mtabs').innerHTML=MTABS.map(([k,n])=>`<button data-k="${k}" class="${s.tab===k?'on':''}">${n}${badge[k]?`<i class="${k==='coll'?'hot':''}">${badge[k]}</i>`:''}</button>`).join('')+'<span class="ind"></span>';
  $('mtabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.getAttribute('data-k');if(k===s.tab)return;s.tab=k;save();renderShelf();qin(SCALE[5],0,1,.05)});
  const on=$('mtabs').querySelector('button.on'),ind=$('mtabs').querySelector('.ind');if(!on)return;const to={x:on.offsetLeft+on.offsetWidth*.22,w:on.offsetWidth*.56};
  if(IND){ind.style.transition='none';ind.style.transform=`translateX(${IND.x}px)`;ind.style.width=IND.w+'px';void ind.offsetWidth;ind.style.transition=''}
  ind.style.transform=`translateX(${to.x}px)`;ind.style.width=to.w+'px';IND=to}
function renderShelf(){
  try{renderDaily()}catch(e){console.log(e)}initShop();const s=SH();
  renderWallet();renderTabs();
  const n=ITEMS.filter(l=>SV.done[l.id]).length;$('shelfSub').textContent=`图鉴 ${n} / ${ITEMS.length} · ${rankName(s.rep)}`;
  const hub=$('hub');hub.innerHTML='';thumbQ=[];$('shelfNote').innerHTML='';
  if(LAST_TAB!==s.tab){hub.classList.remove('in');void hub.offsetWidth;hub.classList.add('in');LAST_TAB=s.tab}
  ({market:renderMarket,bench:renderBench,coll:renderColl,codex:renderCodexView,up:renderUp})[s.tab]();pumpThumbs();
  if(!GREETED){GREETED=true;const kr=kilnReady();if(kr)setTimeout(()=>toast(`${kr} 件文物可以${kilnOf(s.coll.find(i=>i.kz&&i.kz<=Date.now()))[1]}了<br>去「藏馆」看看`,2600),700)}}
function lotCard(i,btn,fn,sub,extra){const el=document.createElement('div');el.className='lot'+(i.ft?' feat':'')+(i.nb?' feat':'');const cv=document.createElement('canvas');el.appendChild(cv);
  el.insertAdjacentHTML('beforeend',`${i.ft||i.nb?`<span class="ribbon">${i.nb?'有点意思':'早市名品'}</span>`:''}<div class="li"><b>${lotName(i)}</b><span>${ITEM_BY_ID[i.t].era} · ${lotTags(i).join(' · ')}</span>${sub}</div><div class="lbtn"><button class="bt ${btn[1]||''}">${btn[0]}</button>${extra?`<button class="bt sm">${extra[0]}</button>`:''}</div>`);
  const bs=el.querySelectorAll('.lbtn button');bs[0].onclick=e=>{e.stopPropagation();fn()};if(extra)bs[1].onclick=e=>{e.stopPropagation();extra[1]()};el.onclick=fn;$('hub').appendChild(el);thumbQ.push([cv,instLv(i),i.st==='done',true]);return el}
function questBox(){const s=SH();if(!s.dq)return;const d=s.dq;const box=document.createElement('div');box.className='quest';
  box.innerHTML=`<div class="qh"><b>今日委托</b><span>${d.n}/3</span><em>${d.got?'今日奖励已领取':`全部完成再得 ${DQ_BONUS.m} 两 · 声望 +${DQ_BONUS.rep}`}</em></div><div class="qbar"><div style="width:${d.n/3*100}%"></div></div>`;
  d.list.forEach(i=>{const row=document.createElement('div');row.className='qrow'+(i.qs===2?' done':'');const cv=document.createElement('canvas');row.appendChild(cv);
    row.insertAdjacentHTML('beforeend',`<div class="qi"><b>${lotName(i)}</b><span>${i.from}</span></div><em>${fmtM(i.fee)} 两</em><button class="bt ${i.qs?'':'pri'} sm">${i.qs===2?'已完成':i.qs===1?'在台上':'接下'}</button>`);
    row.onclick=()=>{if(i.qs===2)return;if(i.qs===1){s.tab='bench';renderShelf();return}openLot(i)};box.appendChild(row);thumbQ.push([cv,instLv(i),i.qs===2,true])});
  $('hub').appendChild(box)}
function nextBox(){const s=SH(),i=s.nx;if(!i)return;const lv=ITEM_BY_ID[i.t],v=VENUES.find(x=>x.k===i.v0)||VENUES[0];const nm=lotName(i);
  const el=document.createElement('div');el.className='nextc';const cv=document.createElement('canvas');el.appendChild(cv);
  el.insertAdjacentHTML('beforeend',`<div class="ni"><div class="tg">明日早市 · ${v.n}</div><b>${nm.slice(0,2)}<i>${'·'.repeat(Math.max(2,Math.min(5,nm.length-2)))}</i></b><span>${lv.era} · ${CATN[lv.cat]} · 估值约 <em>${fmtM(estOf(i))}</em> 两</span><span class="cd">开市倒计时 <i data-mid>${fmtDur(msToMidnight())}</i></span></div>`);
  el.onclick=()=>toast('明早零点开市<br>名品更可能是真货，要价七折',2400);$('hub').appendChild(el);thumbQ.push([cv,instLv(i),false,false])}
function renderMarket(){const s=SH();if(!venueOpen(VENUES.find(v=>v.k===s.venue)))s.venue='tan';
  questBox();nextBox();
  const ch=document.createElement('div');ch.className='chips2';VENUES.forEach(v=>{const o=venueOpen(v);const b=document.createElement('button');b.className='chip'+(s.venue===v.k?' on':'')+(o?'':' off');b.textContent=(o?'':'🔒')+v.n;
    b.onclick=()=>{if(!o){toast(v.r?`声望达到 ${v.r} 解锁「${v.n}」<br>捐赠文物、完成委托可得声望`:`身家达到 ${fmtM(v.w)} 两解锁「${v.n}」`);return}s.venue=v.k;renderShelf()};ch.appendChild(b)});$('hub').appendChild(ch);
  const v=VENUES.find(x=>x.k===s.venue);stockMarket(false);const L=s.lots[v.k]||[];
  if(!L.length)$('hub').insertAdjacentHTML('beforeend','<div class="empty">今天的货看完了。修好一件，就会有新货上门。</div>');
  L.forEach(i=>i.k==='com'?lotCard(i,['看委托','pri'],()=>openLot(i),`<em>酬金 ${fmtM(i.fee)} 两 · 声望 +${i.rep}</em>`):lotCard(i,['看货','pri'],()=>openLot(i),`<em>要价 <b>${fmtM(i.p)}</b> 两</em>`));
  if(v.rf){const b=document.createElement('button');b.className='flink';b.textContent=`换一批货（${v.rf} 两）`;b.onclick=()=>{if(s.money<v.rf)return toast('银两不够');s.money-=v.rf;s.lots[v.k]=[];stockMarket(false);renderShelf()};$('hub').appendChild(b)}
  $('shelfNote').innerHTML=v.tier==='M'||v.tier==='G'?'馆藏级文物不能买卖，只能接受委托修复<br>修好交还博物馆，换声望和酬金':'看货时仔细读「鉴定」——每件都可能是仿品<br>每天零点换一批新货'}
function clueHTML(i){const G=CLUE[grpOf(ITEM_BY_ID[i.t])];const lens=SH().up.lens;let flagged=false;
  return '<ul class="clues">'+i.cl.map(([k,x])=>{let sus=false;if(lens&&k!=='t'&&!flagged){sus=true;flagged=true}return`<li class="${sus?'sus':''}">${G[k][x]}${sus?'<i>🔍 可疑</i>':''}</li>`}).join('')+'</ul>'}
function openLot(i){const lv=ITEM_BY_ID[i.t],s=SH();const big=`<canvas class="lotbig" id="lotC"></canvas>`;
  if(i.k==='com'){shopModal(`${big}<h3>${lotName(i)}</h3><div class="from">${i.dq?i.from:lv.era+' · '+lv.place}</div><div class="body2">${(i.story||lv.story).replace(/<[^>]+>/g,'')}</div><div class="kv"><span>${lotTags(i).join(' · ')}</span><span>${i.dq?lv.era+' · '+lv.place:'馆藏级 · 不可买卖'}</span></div><div class="kv"><span>酬金</span><b>${fmtM(i.fee)} 两 · 声望 +${i.rep}</b></div><p class="hint2">${i.dq?'委托只付酬金，修好物归原主。':'博物馆要求「修旧如旧」。用金缮，声望只得一半。'}</p>`,
    [['改日再说'],['接下委托','pri',()=>{if(i.dq){const q=s.dq&&s.dq.list.find(x=>x.u===i.u);if(q)q.qs=1;const c=JSON.parse(JSON.stringify(i));s.bench.push(c)}else{s.lots[i.v0]=(s.lots[i.v0]||[]).filter(x=>x.u!==i.u);i.k='com';s.bench.push(i)}save();closeShop();buzz();toast('已放上工作台');s.tab='bench';renderShelf()}]])}
  else{const est=estOf(i);shopModal(`${big}<h3>${lotName(i)}</h3><div class="from">${lv.era} · ${lv.place} · ${i.say}</div><div class="kv"><span>${lotTags(i).join(' · ')}</span><span>碎片 ${instLv(i).pieces} 片${instLv(i).missing?'，有缺':''}</span></div>
    <div class="sect">鉴定 · 你看到的</div>${clueHTML(i)}<div class="kv"><span>若为真品，修好约值</span><b>${fmtM(est)} 两</b></div><div class="kv big"><span>要价</span><b>${fmtM(i.p)} 两</b></div><p class="hint2">读一读每条线索：真品特征越多越可靠。拿不准，可以去「图鉴」翻翻这一类的鉴定要点。</p>`,
    [['不要了'],[`买下 · ${fmtM(i.p)} 两`,'zhu',()=>buyLot(i)]])}
  requestAnimationFrame(()=>{const c=$('lotC');if(c)thumb3(c,instLv(i),false,true)})}
function buyLot(i){const s=SH();if(s.money<i.p){toast('银两不够');return}s.money-=i.p;s.lots[i.v0]=(s.lots[i.v0]||[]).filter(x=>x.u!==i.u);i.k='own';s.bench.push(i);s.st.buy++;save();pushWealth();closeShop();ding();buzz();toast(i.nb?'好眼力！<br>修好看看它到底值多少':'收下了，放在工作台',i.nb?2600:0);s.tab='bench';renderShelf()}
function renderBench(){const s=SH();if(!s.bench.length){$('hub').insertAdjacentHTML('beforeend','<div class="empty">工作台空着。去「市场」收一件残器吧。</div>');return}
  s.bench.forEach(i=>lotCard(i,['开修','zhu'],()=>startShop(i),i.k==='com'?`<em>${i.dq?i.from.split(' · ').pop()+'的委托':'委托'} · 酬金 ${fmtM(i.fee)} 两</em>`:`<em>收价 ${fmtM(i.p)} 两</em>`,i.k==='com'?null:['快修',()=>quickAsk(i)]));
  $('shelfNote').innerHTML='修复品级越高，成交价越高<br>妙手 100% · 良工 80% · 快修 60%'}
function quickAsk(i){const lv=instLv(i);shopModal(`<canvas class="lotbig" id="lotC"></canvas><h3>快修</h3><div class="from">${lotName(i)}</div><p class="body2">交给伙计按部就班修好，省时省力，但品相只算「快修」，估价按六成计。<br>值钱的东西，还是亲手精修划算。</p>`,
  [['我自己修','',()=>startShop(i)],['交给伙计','zhu',()=>{const d=finishInst(i,60,'快修','n');closeShop();buzz();save();renderShelf();if(d)setTimeout(()=>kilnPrompt(d.i),200)}]]);
  requestAnimationFrame(()=>{const c=$('lotC');if(c)thumb3(c,lv,false,true)})}
function startShop(i){closeShop();const lv=instLv(i);go($('sShelf'),$('sGame'),()=>startLevel(lv,{kind:'shop',u:i.u}))}
function renderColl(){const s=SH();const tot=s.coll.reduce((a,i)=>a+(i.v||0),0);$('hub').insertAdjacentHTML('beforeend',`<div class="vstat">藏馆 ${s.coll.length} 件 · 总值 <b>${fmtM(tot)}</b> 两</div>`);
  if(!s.coll.length){$('hub').insertAdjacentHTML('beforeend','<div class="empty">修好的东西会先放在这里，可以随时出售或捐赠。</div>');return}
  const g=document.createElement('div');g.className='cgrid';$('hub').appendChild(g);
  const now=Date.now();const list=s.coll.slice().reverse().sort((a,b)=>(b.kz&&b.kz<=now?1:0)-(a.kz&&a.kz<=now?1:0));
  list.forEach(i=>{const el=document.createElement('div');el.className='cn'+(i.kz?' kiln':'')+(i.lk>1?' lucky':'');const cv=document.createElement('canvas');el.appendChild(cv);const K=kilnOf(i);
    el.insertAdjacentHTML('beforeend',`<div class="nm">${lotName(i)}</div><div class="er">${i.a?AUTHN[i.a]+' · ':''}${i.kz?'约 ':''}${fmtM(i.v)} 两</div>${i.kz?`<div class="kz${i.kz<=now?' ready':''}" data-kz="${i.kz}" data-k="${K[1]}" data-p="${K[2]} ">${i.kz<=now?'可'+K[1]:K[2]+' '+fmtDur(i.kz-now)}</div>`:''}`);
    if(i.se&&!i.kz){const sc=document.createElement('canvas');sc.className='mini';sc.width=sc.height=60;drawSeal(sc.getContext('2d'),30,30,46,i.se,'zhu',-.1);el.appendChild(sc)}
    el.onclick=()=>i.kz?kilnModal(i):dealModal(i);g.appendChild(el);thumbQ.push([cv,instLv(i),true,true])});
  $('shelfNote').innerHTML='修好的东西要先'+'入窑/装裱，到时间再来揭晓成色<br>出售换银两，捐赠换声望'}
// ---------- 入窑 · 开窑 ----------
function kilnModal(i){const K=kilnOf(i),now=Date.now(),ready=i.kz<=now;
  if(ready){openKiln(i);return}
  shopModal(`<div class="kwrap"><canvas class="lotbig dim" id="lotC"></canvas><div class="kcover"><b>${K[2]}</b><span data-kz="${i.kz}" data-k="${K[1]}">${fmtDur(i.kz-now)}</span></div></div><h3>${lotName(i)}</h3><div class="from">${K[0]} · 到时间回来${K[1]}，揭晓最终成色</div>
    <div class="kv"><span>目前预估</span><b>约 ${fmtM(i.v)} 两</b></div><p class="hint2">运气好会出「${LUCKN[ITEM_BY_ID[i.t].cat][2]}」，估价翻一倍半；极少数能成「${LUCKN[ITEM_BY_ID[i.t].cat][3]}」，翻三倍。</p>`,
    [['等等再来'],[`急售 · ${fmtM(nice(i.v*.7))} 两`,'',()=>{quickSell(i);closeShop();renderShelf()}],[`加急 · ${fmtM(rushCost(i))} 两`,'zhu',()=>{const s=SH(),c=rushCost(i);if(s.money<c)return toast('银两不够');s.money-=c;i.kz=Date.now();save();openKiln(i)}]]);
  requestAnimationFrame(()=>{const c=$('lotC');if(c)thumb3(c,instLv(i),true,true)})}
function quickSell(i){const s=SH();const v=nice(i.v*.7);s.money+=v;s.st.sell++;s.st.earn+=v-(i.p||0);s.coll=s.coll.filter(x=>x.u!==i.u);save();pushWealth();ding();buzz();toast(`急售成交，进账 ${fmtM(v)} 两`)}
function openKiln(i){const s=SH();const lv=ITEM_BY_ID[i.t];let k=0;if(i.nb)k=1;else if(!i.a){const x=Math.random();let acc=0;for(let j=0;j<LUCK.length;j++){acc+=LUCK[j][0];if(x<acc){k=j;break}}}
  const base=i.v;i.v=nice(base*LUCK[k][1]);i.lk=k;delete i.kz;save();pushWealth();const K=kilnOf(i),nm=LUCKN[lv.cat][k];
  shopModal(`<div class="kwrap rev ${k>=2?'gold':k?'good':''}"><canvas class="lotbig" id="lotC"></canvas><div class="burst"></div><div class="lkt">${nm}</div></div><h3>${lotName(i)}</h3><div class="from">${lv.era} · ${lv.place} · ${AUTHN[i.a]}</div>
    <div class="bigv"><span>${K[1]}定价</span><b id="kV">${fmtM(base)}</b><em>两</em>${k?`<i>×${LUCK[k][1]}</i>`:''}</div>${dealRatio(i)}`,
    [['先留着','',()=>{closeShop();renderShelf()}],[`捐赠 · 声望+${repOf(i)}`,'',()=>{donateIt(i);closeShop();renderShelf()}],[`出售 · ${fmtM(i.v)} 两`,'zhu',()=>{sellIt(i);closeShop();renderShelf()}]]);
  requestAnimationFrame(()=>{const c=$('lotC');if(c)thumb3(c,instLv(i),true,true);setTimeout(()=>{countUp($('kV'),base,i.v,fmtM)},350)});
  if(k>=2){shimmer();buzz([20,40,30])}else{ding();buzz()}}
function kilnPrompt(i){const K=kilnOf(i),left=i.kz-Date.now();
  shopModal(`<canvas class="lotbig" id="lotC"></canvas><h3>${lotName(i)}</h3><div class="from">「${i.se}」· ${AUTHN[i.a]}</div>${dealTable(i)}<p class="hint2">已${K[0]}，${durTxt(left)}后可以${K[1]}，那时才揭晓最终成色。等不及，也可以按七成价急售。</p>`,
    [['好，晚点来',''],[`急售 · ${fmtM(nice(i.v*.7))} 两`,'',()=>{quickSell(i);closeShop();renderShelf()}]]);
  requestAnimationFrame(()=>{const c=$('lotC');if(c)thumb3(c,instLv(i),true,true)})}
function dealRatio(i){if(!i.p)return'';const ratio=i.v/i.p;return`<div class="ratio ${ratio>=1?'up':'down'}">收价 ${fmtM(i.p)} 两 → ${ratio>=1?'翻了 '+(ratio>=10?Math.round(ratio):ratio.toFixed(1))+' 倍':'亏了 '+fmtM(i.p-i.v)+' 两'}</div>`}
function repOf(i){return Math.max(1,Math.ceil(i.v/150))}
function sellIt(i){const s=SH();s.money+=i.v;s.st.sell++;s.st.earn+=i.v-(i.p||0);s.coll=s.coll.filter(x=>x.u!==i.u);save();pushWealth();ding();toast(`成交，进账 ${fmtM(i.v)} 两`)}
function donateIt(i){const s=SH();const r=repOf(i);s.rep+=r;s.st.don++;s.coll=s.coll.filter(x=>x.u!==i.u);save();pushWealth();shimmer();toast(`捐给了博物馆<br>声望 +${r}`)}
function dealModal(i){const lv=ITEM_BY_ID[i.t];shopModal(`<canvas class="lotbig" id="lotC"></canvas><h3>${lotName(i)}</h3><div class="from">${lv.era} · ${lv.place} · ${AUTHN[i.a]}</div>${dealTable(i)}`,
  [['先留着'],[`捐赠 · 声望+${repOf(i)}`,'',()=>{donateIt(i);closeShop();renderShelf()}],[`出售 · ${fmtM(i.v)} 两`,'zhu',()=>{sellIt(i);closeShop();renderShelf()}]]);
  requestAnimationFrame(()=>{const c=$('lotC');if(c)thumb3(c,instLv(i),true,true)})}
function dealTable(i){const lv=ITEM_BY_ID[i.t],est=estOf(i),mk=(MARKS[lv.cat]||MARKS.ci)[i.mk];const rows=[['品类基准',fmtM(VAL[i.t])+' 两']];
  if(i.mo>=0)rows.push(['纹饰 · '+MOTIFS[i.mo].n,'×'+MOTIFS[i.mo].m]);if(i.mk>0)rows.push(['款识 · '+mk[0],'×'+mk[1]]);if(i.pv>0)rows.push(['来历 · '+PROV[i.pv][0],'×'+PROV[i.pv][1]]);
  rows.push(['真伪 · '+AUTHN[i.a],'×'+AUTHF[i.a]]);rows.push(['修复 · '+(i.se||''),'×'+qF(i.se)]);if(i.md==='gold'&&lv.cat==='ci')rows.push(['金缮','×0.9']);
  const ratio=i.p?i.v/i.p:0;return `<div class="dtab">${rows.map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}<div class="tot"><span>${i.kz?'目前预估':'估价'}</span><b>${fmtM(i.v)} 两</b></div></div>${i.p?`<div class="ratio ${ratio>=1?'up':'down'}">收价 ${fmtM(i.p)} 两 → ${ratio>=1?'翻了 '+(ratio>=10?Math.round(ratio):ratio.toFixed(1))+' 倍':'亏了 '+fmtM(i.p-i.v)+' 两'}</div>`:''}`}
// ---------- 修复完成 ----------
function shopFinish(total,seal,mode){const s=SH();const i=s.bench.find(x=>x.u===CTX.u);if(!i)return null;return finishInst(i,total,seal,mode)}
function finishInst(i,total,seal,mode){const s=SH();s.bench=s.bench.filter(x=>x.u!==i.u);
  i.st='done';i.sc=total;i.se=seal;i.md=mode;const lv=ITEM_BY_ID[i.t];let deal={i};
  const rec=()=>{const d=SV.done[i.t];if(!d||(seal!=='快修'&&(d.seal==='快修'||total>=d.score)))SV.done[i.t]={score:total,seal,mode}};
  if(i.k==='com'){let rep=i.rep;if(mode==='gold')rep=Math.ceil(rep/2);s.money+=i.fee;s.rep+=rep;deal.com=1;deal.rep=rep;deal.fee=i.fee;rec();
    if(i.dq){const q=s.dq&&s.dq.list.find(x=>x.u===i.u);if(q&&q.qs!==2){q.qs=2;s.dq.n++;deal.dq=s.dq.n;
      if(s.dq.n>=3&&!s.dq.got){s.dq.got=1;s.money+=DQ_BONUS.m;s.rep+=DQ_BONUS.rep;deal.dqb=1;setTimeout(()=>toast(`今日委托全部完成！<br>奖励 ${DQ_BONUS.m} 两 · 声望 +${DQ_BONUS.rep}`,3000),2400)}}}}
  else{i.v=nice(estOf(i)*AUTHF[i.a]*qF(seal)*(mode==='gold'&&lv.cat==='ci'?.9:1));if(i.a===0)rec();else s.st.fake++;
    const first=!s.k1;i.kz=Date.now()+(first?60e3:KDUR(tierOf(i.t)));s.k1=1;deal.first=first;s.coll.push(i)}
  if(s.tut===1&&deal.com&&!i.dq){s.tut=2;setTimeout(()=>toast('地摊上好像有件好东西<br>去「市场」看看',3000),2600)}
  s.tab=deal.com?'market':'coll';checkSets();stockMarket(false);save();pushWealth();return deal}
function checkSets(){const s=SH();SETS.forEach(st=>{if(s.sets[st.n])return;if(st.ids.every(id=>SV.done[id])){s.sets[st.n]=1;if(st.rep)s.rep+=st.rep;if(st.m)s.money+=st.m;setTimeout(()=>toast(`集齐「${st.n}」！<br>${st.rep?'声望 +'+st.rep:'奖励 '+fmtM(st.m)+' 两'}`,3000),2600)}})}
function renderDeal(f){const d=f.deal;if(!d)return;let box=$('fDeal');if(!box){$('fBanner').insertAdjacentHTML('afterend','<div class="deal" id="fDeal"></div>');box=$('fDeal')}
  $('fChallenge').style.display='none';const i=d.i;
  if(d.com){box.innerHTML=`<div class="dhd">委托完成</div><div class="ratio up">酬金 ${fmtM(d.fee)} 两 · 声望 +${d.rep}${f.mode==='gold'?'（金缮减半）':''}</div>${d.dq?`<div class="qline">今日委托 ${d.dq}/3${d.dqb?` · 全部完成，再得 ${DQ_BONUS.m} 两、声望 +${DQ_BONUS.rep}`:''}</div>`:''}`;return}
  const verdict=i.a===0?`<div class="dhd">专家鉴定：<b>真品</b>${i.jl?' · 捡漏了！':''}</div>`:i.a===1?`<div class="dhd warn">专家鉴定：<b>旧仿</b> · 是后世仿制的老东西，也有一定价值</div>`:`<div class="dhd bad">专家鉴定：<b>现代仿品</b> · 打眼了……</div>`;
  const K=kilnOf(i),left=i.kz-Date.now();
  box.innerHTML=verdict+dealTable(i)+`<div class="kline">${d.first?`第一次${K[0]}，师傅帮你看着火，<b>1 分钟</b>后就能${K[1]}`:`接下来${K[0]}，<b>${durTxt(left)}</b>后${K[1]}，揭晓最终成色`}<br><small>运气好会出「${LUCKN[ITEM_BY_ID[i.t].cat][2]}」，估价翻一倍半</small></div><div class="dbtn"><button class="bt" id="dQuick">急售 · ${fmtM(nice(i.v*.7))} 两</button><button class="bt zhu" id="dKiln">${K[0]}</button></div>`;
  const done=t=>{box.querySelector('.dbtn').innerHTML=`<div class="ratio up">${t}</div>`};
  $('dKiln').onclick=()=>{done(`已${K[0]} · ${durTxt(i.kz-Date.now())}后${K[1]}`);buzz();toast(`放进藏馆了<br>到时间回来${K[1]}`)};$('dQuick').onclick=()=>{quickSell(i);done('已急售 · 进账 '+fmtM(nice(i.v*.7))+' 两')};
  if(i.a===2){$('fReply').innerHTML='这一件是现代仿品。下次看货时，留意那些“太新”的地方。<small>—— 拾遗</small>'}else if(i.a===1){$('fReply').innerHTML='是件旧仿，手艺不差，只是年代对不上。<small>—— 拾遗</small>'}}
// ---------- 图鉴 ----------
function renderCodexView(){const s=SH();const sets=document.createElement('div');sets.className='sets';
  sets.innerHTML='<div class="sect">套组</div>'+SETS.map(st=>{const n=st.ids.filter(id=>SV.done[id]).length;return`<div class="setrow ${s.sets[st.n]?'ok':''}"><b>${st.n}</b><span>${n}/${st.ids.length}</span><em>${st.rep?'声望+'+st.rep:fmtM(st.m)+' 两'}</em></div>`}).join('');
  $('hub').appendChild(sets);$('hub').insertAdjacentHTML('beforeend','<div class="ctabs" id="ctabs"></div><div class="cgrid" id="cgrid"></div>');renderCodex()}
function valTxt(id){const v=VAL[id];return v==='G'?'国宝级':v==='M'?'馆藏级':'估价 '+fmtM(v)+' 两'}
const valKey=id=>{const v=VAL[id];return v==='M'?1e6:v==='G'?1e7:v};
function openArchive(lv){const d=SV.done[lv.id],G=CLUE[grpOf(lv)];const set=SETS.filter(st=>st.ids.indexOf(lv.id)>=0).map(st=>st.n);
  shopModal(`<canvas class="lotbig" id="lotC"></canvas><h3>${lv.name}</h3><div class="from">${lv.era} · ${lv.place} · ${valTxt(lv.id)}</div>
  <div class="sect">档案</div><p class="body2">${lv.intro}</p><div class="sect">鉴定要点</div><ul class="clues">${G.t.slice(0,3).map(t=>`<li>${t}</li>`).join('')}</ul>
  <div class="sect">常见仿品破绽</div><ul class="clues bad">${G.n.slice(0,3).map(t=>`<li>${t}</li>`).join('')}</ul><div class="sect">小知识</div><p class="body2">${lv.tip}</p>
  ${set.length?`<div class="kv"><span>所属套组</span><b>${set.join('、')}</b></div>`:''}<div class="kv"><span>最佳修复</span><b>${d?d.score+' 分「'+d.seal+'」':'尚未修过真品'}</b></div>`,[['合上']]);
  requestAnimationFrame(()=>{const c=$('lotC');if(c)thumb3(c,lv,!!d,true)})}
// ---------- 工坊 ----------
function renderUp(){const s=SH();UPG.forEach(u=>{const lvl=s.up[u.k]||0,max=u.c.length,cost=u.c[lvl];const el=document.createElement('div');el.className='upg';
  el.innerHTML=`<div><b>${u.n}</b>${'●'.repeat(lvl)}${'○'.repeat(max-lvl)}<span>${u.d}</span></div>`;const b=document.createElement('button');b.className='bt '+(lvl<max?'zhu':'');b.textContent=lvl<max?`${fmtM(cost)} 两`:'已满级';
  b.onclick=()=>{if(lvl>=max)return;if(s.money<cost)return toast('银两不够');s.money-=cost;s.up[u.k]=lvl+1;save();pushWealth();ding();renderShelf()};el.appendChild(b);$('hub').appendChild(el)});
  const st=s.st;$('hub').insertAdjacentHTML('beforeend',`<div class="vstat">收货 ${st.buy} · 出售 ${st.sell} · 捐赠 ${st.don} · 打眼 ${st.fake}<br>累计赚了 <b>${fmtM(Math.max(0,st.earn))}</b> 两</div>`);
  $('shelfNote').innerHTML='工具只在工作室修复时生效<br>「今日一件」排行榜仍然公平比拼'}

