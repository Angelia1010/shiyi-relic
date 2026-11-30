"""存档合规：用模拟的 window.xhs 验证四种情况
1 容器 Storage（9.55）：存进容器、刷新后还在、不写 localStorage
2 旧数据迁移：localStorage 有旧存档、容器为空 → 迁入容器并删除旧 key
3 版本未知（无 SDK）：不读不写 localStorage
4 明确低版本（9.45）：走兼容路径写 localStorage
"""
from playwright.sync_api import sync_playwright
import sys,json
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8775/index.html'
MOCK="""(function(bv){if(bv===null)return;var K='__mockstore';
 function db(){try{return JSON.parse(sessionStorage.getItem(K)||'{}')}catch(e){return {}}}
 window.xhs={launchOptions:{miniToolEnv:{buildVersion:bv}},miniTool:{
  setStorage:function(o){var d=db();d[o.key]=o.data;sessionStorage.setItem(K,JSON.stringify(d));return Promise.resolve({errMsg:'setStorage:ok'})},
  getStorage:function(o){var d=db();return Promise.resolve({errMsg:'getStorage:ok',data:d[o.key]===undefined?'':d[o.key]})}}}})(%s);"""
def run(b,bv,pre_legacy=None):
    ctx=b.new_context(viewport={'width':390,'height':844});pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.add_init_script(MOCK%('null' if bv is None else bv))
    pg.goto(URL);pg.evaluate('localStorage.clear();sessionStorage.clear()')
    if pre_legacy:pg.evaluate('d=>localStorage.setItem("shiyi_v1",d)',json.dumps(pre_legacy))
    pg.reload();pg.wait_for_timeout(800);pg.click('#btnEnter');pg.wait_for_timeout(2500)
    w1=pg.inner_text('#wallet').replace('\n',' ')
    pg.wait_for_timeout(800);pg.reload();pg.wait_for_timeout(800);pg.click('#btnEnter');pg.wait_for_timeout(2000)
    st=pg.evaluate('({ls:localStorage.getItem("shiyi_v1"),mock:sessionStorage.getItem("__mockstore")})')
    w2=pg.inner_text('#wallet').replace('\n',' ')
    ctx.close();return w1,w2,st,errs
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    w1,w2,st,e=run(b,9550000);print('1 container:',w1,'|',w2,'| ls',st['ls'] is not None,'| mock',bool(st['mock'] and 'shiyi' in st['mock']),e)
    old={'name':'老玩家','done':{'bowl':{'score':95,'seal':'妙手','mode':'old'}},'vault':[],'shop':{'money':8888,'rep':42,'lots':{},'bench':[],'coll':[],'up':{},'day':'','uid':50,'sets':{},'venue':'tan','tab':'bench','st':{'buy':0,'sell':0,'don':0,'fake':0,'earn':0}}}
    w1,w2,st,e=run(b,9550000,old);print('2 migrate:',w1,'| ls left',st['ls'] is not None,'| in container',bool(st['mock'] and '8888' in st['mock']),e)
    w1,w2,st,e=run(b,None);print('3 unknown:',w1,'|',w2,'| ls',st['ls'] is not None,e)
    w1,w2,st,e=run(b,9450000);print('4 legacy:',w1,'|',w2,'| ls',st['ls'] is not None,e)
