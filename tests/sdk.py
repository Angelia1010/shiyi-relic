"""平台接口调用检查：模拟 9.55 胶囊容器，记录所有 SDK 调用；再模拟 9.48 老客户端确认高版本接口不被调用"""
from playwright.sync_api import sync_playwright
import sys,json
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8775/index.html#debug'
MOCK="""(function(bv){window.__calls=[];var K='__mockstore';function db(){try{return JSON.parse(sessionStorage.getItem(K)||'{}')}catch(e){return {}}}
 function ok(n,extra){return function(o){window.__calls.push(n);return Promise.resolve(Object.assign({errMsg:n+':ok'},extra||{}))}}
 var cap={left:290,top:48,right:380,bottom:80,width:90,height:32};
 window.xhs={launchOptions:{miniToolEnv:{buildVersion:bv}},miniTool:{
  setStorage:function(o){window.__calls.push('setStorage');var d=db();d[o.key]=o.data;sessionStorage.setItem(K,JSON.stringify(d));return Promise.resolve({errMsg:'setStorage:ok'})},
  getStorage:function(o){var d=db();return Promise.resolve({errMsg:'getStorage:ok',data:d[o.key]===undefined?'':d[o.key]})},
  getWindowInfo:ok('getWindowInfo',{safeArea:{top:44},menuButtons:{capsule:cap,back:null,me:null,share:null}}),
  setKeepScreenOn:ok('setKeepScreenOn'),vibrateShort:ok('vibrateShort'),vibrateLong:ok('vibrateLong'),share:ok('share'),
  submitScore:ok('submitScore',{score:1}),getRankList:ok('getRankList',{data:[]}),getMyRank:ok('getMyRank',{status:'NO_SCORE'}),
  queryCloudStorage:ok('queryCloudStorage',{items:[]}),addCloudStorage:function(o){window.__calls.push('addCloudStorage:'+JSON.stringify(o).length);return Promise.resolve({errMsg:'ok',data:[{status:'SUCCESS',id:'x1'}]})},
  updateCloudStorage:function(o){window.__calls.push('updateCloudStorage:'+JSON.stringify(o).length);return Promise.resolve({errMsg:'ok'})}}}})(%d);"""
def repair(pg):
    pg.wait_for_timeout(1800);pg.evaluate('DBG.clean()');pg.wait_for_timeout(200);pg.click('#cDone');pg.wait_for_timeout(500)
    pg.evaluate('DBG.snapAll()');pg.wait_for_timeout(2600)
    if pg.locator('#oOld').count():pg.click('#oOld');pg.wait_for_timeout(500)
    if pg.locator('#mGo').count():pg.evaluate('DBG.setMix(DBG.S.lv.glaze)');pg.click('#mGo');pg.wait_for_timeout(500)
    if pg.locator('#pDone').count():pg.evaluate('DBG.tracePaint()');pg.click('#pDone')
    pg.wait_for_timeout(4300)
def run(b,bv,shot=None):
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2);pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.add_init_script(MOCK%bv);pg.goto(URL);pg.evaluate('sessionStorage.clear()');pg.reload();pg.wait_for_timeout(800);pg.click('#btnEnter');pg.wait_for_timeout(2500)
    if shot:pg.screenshot(path=shot)
    pad=pg.evaluate('getComputedStyle(document.body).paddingTop');mute=pg.evaluate('JSON.stringify(document.getElementById("btnMute1").getBoundingClientRect())')
    pg.click('#hub .lot .lbtn .bt');repair(pg);pg.click('#fBack');pg.wait_for_timeout(1500)
    calls=pg.evaluate('window.__calls');ctx.close()
    from collections import Counter
    return pad,mute,Counter(c.split(':')[0] for c in calls),[c for c in calls if 'Cloud' in c],errs
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    print('9.55:',run(b,9550000,'out/sdk_955.png'))
    print('9.48:',run(b,9480000))
