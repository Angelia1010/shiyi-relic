import re,os,subprocess,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE);sys.path.insert(0,HERE)
import convert
SRC=os.path.join(ROOT,'src','index_v4.html');OUT=os.path.join(ROOT,'dist','xhs');E=os.environ.get('ESBUILD','esbuild')
os.makedirs(OUT,exist_ok=True)
convert.convert(SRC,OUT+'/_tmp')
js=open(OUT+'/_tmp/main.js',encoding='utf-8').read()
shim="""(function(){function ap(el){if(el.nodeType!==1)return;if(el.hasAttribute&&el.hasAttribute('data-s')){el.style.cssText=el.getAttribute('data-s');el.removeAttribute('data-s')}if(el.querySelectorAll)Array.prototype.forEach.call(el.querySelectorAll('[data-s]'),ap)}
new MutationObserver(function(ms){ms.forEach(function(m){Array.prototype.forEach.call(m.addedNodes,ap)})}).observe(document.documentElement,{childList:true,subtree:true});ap(document.body)})();
"""
js=shim+js.replace(' style="',' data-s="')
open(OUT+'/_tmp/src.js','w',encoding='utf-8').write(js)
subprocess.check_call([E,OUT+'/_tmp/src.js','--minify','--target=chrome61','--outfile='+OUT+'/main.js','--log-level=warning'])
subprocess.check_call([E,OUT+'/_tmp/style.css','--minify','--target=chrome61','--outfile='+OUT+'/style.css','--log-level=warning'])
m=open(OUT+'/main.js',encoding='utf-8').read()
m=re.sub(r'\.on(click|input|pointerdown|pointermove|pointerup|load|change)=',lambda x:'["on"+"%s"]='%x.group(1),m)
open(OUT+'/main.js','w',encoding='utf-8').write(m)
import shutil;shutil.copy(OUT+'/_tmp/index.html',OUT+'/index.html');shutil.rmtree(OUT+'/_tmp')
print('onclick' in m,'eval(' in m,'?.' in m, '??' in m, '.flat(' in m)
convert.check(OUT)
