from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help') && (document.getElementById('help').style.display='none')")
    pg.mouse.click(300,300); pg.wait_for_timeout(1500)
    ev("__d.unlockSuit('cerrajero','descripcion vieja'); 0"); pg.wait_for_timeout(1300)
    print(ev("document.getElementById('mBody').innerText"))
    pg.screenshot(path='/tmp/n5.png')
session(run, w=800, h=500, wait=2500)
