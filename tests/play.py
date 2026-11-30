from playwright.sync_api import sync_playwright
import sys
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8770/index_v3.html#debug'
IDS=['y_peony_jar','gu','jue','h_zhu','s_tapian','ru','h_fan_shu','jing_rg']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:errs.append('CON '+m.text[:150]) if ('Refused' in m.text or 'rror' in m.text) else None)
    pg.goto(URL);pg.wait_for_timeout(600);pg.click('#btnEnter');pg.wait_for_timeout(1500)
    pg.screenshot(path='out/p_shelf.png',full_page=True)
    for i in IDS:
        pg.evaluate(f'DBG.go("{i}")');pg.wait_for_timeout(1800)
        st=pg.evaluate('DBG.S&&DBG.S.step');pg.evaluate('DBG.clean()');pg.wait_for_timeout(200);pg.click('#cDone');pg.wait_for_timeout(500)
        pg.evaluate('DBG.snapAll()');pg.wait_for_timeout(2600)
        if pg.locator('#oOld').count():pg.click('#oGold' if i=='y_peony_jar' else '#oOld');pg.wait_for_timeout(500)
        if pg.locator('#mGo').count():
            pg.evaluate('DBG.setMix(DBG.S.lv.glaze)');pg.screenshot(path=f'out/p_{i}_mix.png');pg.click('#mGo');pg.wait_for_timeout(500)
        if pg.locator('#pDone').count():pg.evaluate('DBG.tracePaint()');pg.click('#pDone')
        if pg.locator('#gDone').count():pg.evaluate('DBG.traceGold()');pg.click('#gDone')
        pg.wait_for_timeout(4200)
        txt=pg.inner_text('#fScores') if pg.locator('#sFinish:not(.hidden)').count() else 'NOT FINISHED step='+str(pg.evaluate('DBG.S&&DBG.S.step'))
        print(i,'|',txt.replace('\n',' '))
        pg.screenshot(path=f'out/p_{i}_fin.png')
        pg.click('#fBack');pg.wait_for_timeout(1300)
    pg.screenshot(path='out/p_shelf2.png',full_page=True)
    pg.click('#tVault');pg.wait_for_timeout(1200);pg.screenshot(path='out/p_vault.png')
    print('errors',errs);b.close()
