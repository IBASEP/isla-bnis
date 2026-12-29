import sys, io
sys.path.insert(0,'/home/claude/isla')
from tlib2 import session
from PIL import Image
def avg(im,box):
    w,h=im.size; c=im.crop((int(w*box[0]),int(h*box[1]),int(w*box[2]),int(h*box[3]))).resize((1,1)); return c.getpixel((0,0))
def run(pg,ev):
    ev("window.__d.PERF.set(2)"); ev("['bbazz','edps','url','boveda'].forEach(k=>window.__d.PROG.visited[k]=true)")
    pg.wait_for_timeout(5000); a=Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); print('isla day grass/path', avg(a,(.1,.5,.3,.8)), avg(a,(.5,.82,.7,.98)))
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(6500); b=Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); print('valle floor', avg(b,(.1,.55,.4,.8)))
session(run,1920,1080,False,3500)
