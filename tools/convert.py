import re,sys,os,zipfile,shutil
def convert(src,outdir):
    s=open(src,encoding='utf-8').read()
    css=re.search(r'<style>(.*?)</style>',s,re.S).group(1)
    js=re.search(r'<script>(.*?)</script>',s,re.S).group(1)
    s=re.sub(r'<style>.*?</style>','<link rel="stylesheet" href="./style.css">',s,flags=re.S)
    s=re.sub(r'<script>.*?</script>','<script src="./main.js"></script>',s,flags=re.S)
    s=s.replace('<meta charset="utf-8">','<meta charset="UTF-8">')
    s=re.sub(r'user-scalable=no(,viewport-fit=cover)?"','user-scalable=no,viewport-fit=cover"',s)
    # 静态 style 属性 -> class
    n=[0];extra=[]
    def rep(m):
        n[0]+=1;cls='sx%d'%n[0];extra.append('.%s{%s}'%(cls,m.group(2)))
        tag=m.group(1)
        if 'class="' in tag: return tag.replace('class="','class="%s '%cls,1)+m.group(3)
        return tag+' class="%s"'%cls+m.group(3)
    s=re.sub(r'(<[a-zA-Z][^<>]*?)\s+style="([^"]*)"([^<>]*>)',rep,s)
    # 合并重复 class 属性
    s=re.sub(r'class="([^"]*)"([^<>]*?)\s+class="([^"]*)"',lambda m:'class="%s %s"%s'%(m.group(1),m.group(3),m.group(2)),s)
    css+='\n/* safe area */\nbody{padding-top:env(safe-area-inset-top);padding-top:var(--top-inset,env(safe-area-inset-top));padding-bottom:env(safe-area-inset-bottom)}#sFinish{padding-top:var(--top-inset,0px)}\n'+'\n'.join(extra)
    os.makedirs(outdir,exist_ok=True)
    open(os.path.join(outdir,'index.html'),'w',encoding='utf-8').write(s)
    open(os.path.join(outdir,'style.css'),'w',encoding='utf-8').write(css)
    open(os.path.join(outdir,'main.js'),'w',encoding='utf-8').write(js)
def check(d):
    html=open(d+'/index.html',encoding='utf-8').read();allf=''.join(open(os.path.join(d,f),encoding='utf-8').read() for f in os.listdir(d))
    r=[]
    r.append(('1 包结构 index.html 在根目录',os.path.exists(d+'/index.html')))
    r.append(('2 DOCTYPE/lang/charset/viewport', all(x in html for x in ['<!DOCTYPE html>','lang="zh-CN"','charset="UTF-8"','viewport-fit=cover'])))
    inline=re.search(r'<script(?![^>]*src=)[^>]*>',html)
    bad=[p for p in ['onclick=','javascript:','eval(','new Function(','<iframe','<base href'] if p in allf]
    r.append(('3 禁用项（内联script/onclick/eval等）',not inline and not bad))
    r.append(('4 无外链 https:// 资源',not re.search(r'(src|href)\s*=\s*["\']https?://|url\(\s*["\']?https?://|@import',allf)))
    r.append(('5 无 / 开头绝对路径',not re.search(r'(src|href)\s*=\s*["\']/',html)))
    size=sum(os.path.getsize(os.path.join(d,f)) for f in os.listdir(d))
    r.append(('6 体积 <2MB (%dKB)'%(size//1024),size<2*1024*1024))
    for k,v in r: print(('✅' if v else '❌'),k)
    if bad: print('  禁用项:',bad)
def pack(d,zname):
    with zipfile.ZipFile(zname,'w',zipfile.ZIP_DEFLATED) as z:
        for f in sorted(os.listdir(d)): z.write(os.path.join(d,f),f)
if False:
    for src,name,z in [('/home/claude/jade/v2/index.html','jade','翡翠开石模拟器-小红书版.zip'),('/home/claude/jade/relic/index.html','relic','拾遗-文物修复室-小红书版.zip')]:
        convert(src,name);print('==',name);check(name);pack(name,z)
    os.system('ls -la *.zip; unzip -l "拾遗-文物修复室-小红书版.zip"')
