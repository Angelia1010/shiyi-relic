from playwright.sync_api import sync_playwright
import base64,json
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto('http://127.0.0.1:8770/index_v3.html#debug');pg.wait_for_timeout(800)
    ids=pg.evaluate('DBG.items.map(l=>l.id)');print(len(ids))
    import time;t=time.time()
    out={}
    for i in ids:
        try:out[i]=pg.evaluate(f'DBG.art("{i}",300)')
        except Exception as e:errs.append(i+' '+str(e)[:200])
    print('time',time.time()-t)
    json.dump(out,open('out/arts.json','w'))
    print('errors',errs[:10]);b.close()
