import sys, os, io, json
sys.path.insert(0,'/home/claude/isla')
from tlib2 import session
from PIL import Image
import colorsys
page=os.environ['PAGE']; tag=sys.argv[1]; pts=sys.argv[2].split(',')
def stats(im):
    w,h=im.size; c=im.crop((int(w*.25),int(h*.2),int(w*.75),int(h*.8))).convert('RGB').resize((160,90))
    px=list(c.getdata()); L=S=0
    for r,g,b in px:
        L+=(.2126*r+.7152*g+.0722*b)/255; S+=colorsys.rgb_to_hsv(r/255,g/255,b/255)[1]
    n=len(px); return round(L/n,3), round(S/n,3)
def run(pg,ev):
    ev("window.__d.PERF&&window.__d.PERF.set(2)"); ev("['bbazz','edps','url','boveda'].forEach(k=>window.__d.PROG.visited[k]=true)")
    out={}
    for pt in pts:
        if pt in('day','dusk','night'):
            ev("(()=>{const d=window.__d; if(d.setTod){ d.setTod(%d,true); if(d.AMB) d.AMB.init=false; } else document.getElementById('btnTod').click();})()"%['day','dusk','night'].index(pt)); pg.wait_for_timeout(5000)
        else:
            ev("window.__d.warpTo('%s',true)"%pt); pg.wait_for_timeout(7000)
        b=pg.screenshot(); open('/tmp/k_%s_%s.png'%(tag,pt),'wb').write(b); out[pt]=stats(Image.open(io.BytesIO(b)))
        print(tag,pt,out[pt],flush=True)
session(run,1280,720,False,3500)
