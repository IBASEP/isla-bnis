from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(800)
    ev("__d.warpTo('valle', true)"); pg.wait_for_timeout(3000)
    ev("""(()=>{const C=__d.CITY; const c=C.cre.find(c=>c.state==='on'); c.still=true; c.yaw=Math.PI; const p=__d.player; p.x=c.x; p.z=c.z-5.5; p.y=0; p.air=false; __d.cam.yaw=Math.PI; __d.cam.pitch=.05; __d.cam.zoom=.32; __d.CITY.ST.fx.freeze=0; window.__c=c;})(); 0""")
    pg.wait_for_timeout(1200); pg.screenshot(path='/tmp/c12.png')
    ev("""(()=>{const c=window.__c; c.still=false; c.state='on'; })(); 0""")
session(run, w=1000, h=600, wait=3000)
