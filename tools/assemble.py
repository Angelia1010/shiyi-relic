"""把 src/ 下的 index.html + css + js 合成单文件 dist/game.html（可直接用浏览器打开）"""
import os,glob
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));S=os.path.join(ROOT,'src')
def build(out=os.path.join(ROOT,'dist','game.html')):
    h=open(os.path.join(S,'index.html'),encoding='utf-8').read()
    css=''.join(open(f,encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(S,'css','*.css'))))
    js=''.join(open(f,encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(S,'js','*.js'))))
    h=h.replace('/*@CSS*/',css,1).replace('/*@JS*/',js,1)
    os.makedirs(os.path.dirname(out),exist_ok=True);open(out,'w',encoding='utf-8').write(h);return out
if __name__=='__main__': print(build())
