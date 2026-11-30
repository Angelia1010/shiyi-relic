"""2.1 新玩法流程：新手捡漏 → 修复 → 入窑 → 开窑；快修；每日委托；明日早市；跨天刷新"""
from playwright.sync_api import sync_playwright
import sys,os
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8774/index.html#debug'
os.makedirs('out',exist_ok=True)
def repair(pg):
    pg.wait_for_timeout(1800);pg.evaluate('DBG.clean()');pg.wait_for_timeout(200);pg.click('#cDone');pg.wait_for_timeout(500)
    pg.evaluate('DBG.snapAll()');pg.wait_for_timeout(2600)
    if pg.locator('#oOld').count():pg.click('#oOld');pg.wait_for_timeout(500)
    if pg.locator('#mGo').count():pg.evaluate('DBG.setMix(DBG.S.lv.glaze)');pg.click('#mGo');pg.wait_for_timeout(500)
    if pg.locator('#pDone').count():pg.evaluate('DBG.tracePaint()');pg.click('#pDone')
    pg.wait_for_timeout(4300)
T=lambda pg,sel:pg.inner_text(sel).replace('\n',' ')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:errs.append('CON '+m.text[:150]) if ('Refused' in m.text or 'rror' in m.text) else None)
    pg.goto(URL);pg.evaluate('localStorage.clear()');pg.reload();pg.wait_for_timeout(600);pg.click('#btnEnter');pg.wait_for_timeout(2500)
    pg.screenshot(path='out/r_bench.png')
    # 1 新手委托
    pg.click('.lot .lbtn .bt');repair(pg);print('fin-com',T(pg,'#fDeal')[:120])
    pg.click('#fBack');pg.wait_for_timeout(1500)
    # 2 市场：今日委托 + 明日早市 + 新手捡漏
    pg.click('#mtabs button[data-k="market"]');pg.wait_for_timeout(1800);pg.screenshot(path='out/r_market.png',full_page=True)
    print('quest',T(pg,'.quest')[:160]);print('next',T(pg,'.nextc')[:120])
    pg.click('.lot.feat');pg.wait_for_timeout(800);pg.screenshot(path='out/r_lot.png');print('nb-lot',T(pg,'#shopBody')[:200])
    pg.click('#shopBtns .zhu');pg.wait_for_timeout(1500);print('wallet',T(pg,'#wallet'))
    # 3 修复 → 入窑（首件 1 分钟）
    pg.click('.lot .lbtn .bt.zhu');repair(pg);pg.screenshot(path='out/r_fin.png',full_page=True);print('fin-own',T(pg,'#fDeal')[:300])
    pg.click('#dKiln');pg.wait_for_timeout(500);pg.click('#fBack');pg.wait_for_timeout(1500)
    pg.click('#mtabs button[data-k="coll"]');pg.wait_for_timeout(1500);pg.screenshot(path='out/r_coll.png',full_page=True);print('coll',T(pg,'#hub')[:160])
    pg.click('.cn.kiln');pg.wait_for_timeout(800);pg.screenshot(path='out/r_kilnwait.png');print('kiln-wait',T(pg,'#shopBody')[:160]);pg.click('#shopBtns .bt >> nth=0');pg.wait_for_timeout(400)
    pg.evaluate('DBG.kiln()');pg.wait_for_timeout(1200);print('tabs',T(pg,'#mtabs'))
    pg.click('.cn.kiln');pg.wait_for_timeout(1800);pg.screenshot(path='out/r_open.png');print('open',T(pg,'#shopBody')[:200])
    pg.click('#shopBtns .zhu');pg.wait_for_timeout(1200);print('after sell',T(pg,'#wallet'))
    # 4 快修 + 运气（窑变）
    pg.click('#mtabs button[data-k="market"]');pg.wait_for_timeout(1000)
    lots=pg.locator('.lot:not(.feat)');lots.nth(0).click();pg.wait_for_timeout(600);pg.click('#shopBtns .zhu');pg.wait_for_timeout(1200)
    pg.click('.lot .lbtn .bt.sm');pg.wait_for_timeout(600);pg.screenshot(path='out/r_quick.png');pg.click('#shopBtns .zhu');pg.wait_for_timeout(1200)
    pg.screenshot(path='out/r_qprompt.png');print('quick',T(pg,'#shopBody')[:220]);pg.click('#shopBtns .bt >> nth=0');pg.wait_for_timeout(400)
    pg.evaluate('DBG.kiln()');pg.evaluate('DBG.luck(0.985)');pg.wait_for_timeout(600);pg.click('.cn.kiln');pg.wait_for_timeout(2000);pg.screenshot(path='out/r_gold.png');print('gold',T(pg,'#shopBody')[:160])
    pg.reload();pg.wait_for_timeout(600);pg.click('#btnEnter');pg.wait_for_timeout(2500)
    # 5 每日委托
    pg.click('#mtabs button[data-k="market"]');pg.wait_for_timeout(1000);pg.click('.qrow >> nth=0');pg.wait_for_timeout(600);pg.screenshot(path='out/r_dq.png');pg.click('#shopBtns .pri');pg.wait_for_timeout(1200)
    pg.click('.lot .lbtn .bt.zhu');repair(pg);print('fin-dq',T(pg,'#fDeal')[:160]);pg.click('#fBack');pg.wait_for_timeout(1500)
    # 6 跨天：早市名品上架
    pg.evaluate('DBG.nextDay()');pg.wait_for_timeout(1500);pg.click('#mtabs button[data-k="market"]');pg.wait_for_timeout(1500);pg.screenshot(path='out/r_day2.png',full_page=True)
    print('day2 feat',pg.locator('.lot.feat').count(),T(pg,'.lot.feat')[:100] if pg.locator('.lot.feat').count() else '')
    for k in ['bench','codex','up']:pg.click(f'#mtabs button[data-k="{k}"]');pg.wait_for_timeout(1200)
    pg.screenshot(path='out/r_up.png',full_page=True)
    print('errors',errs)
