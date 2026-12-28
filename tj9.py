from tlib2 import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    print('allDone?', ev("__d.allDone()"))
    ev("__d.finalModal()"); pg.wait_for_timeout(700)
    pg.screenshot(path='j9-final.png')
    pg.click('#fnS'); pg.wait_for_timeout(300); print(ev("document.getElementById('fnOut').textContent"))
    pg.fill('#fnM','Muy buena isla, me encantó el escenario'); pg.click('#fnR [data-v=si]'); pg.click('#fnS'); pg.wait_for_timeout(1500)
    print(ev("document.getElementById('fnOut')?document.getElementById('fnOut').textContent:'(cerrado)'"), ev("localStorage.getItem('isla-final')"), ev("localStorage.getItem('isla-mail-local')"))
session(run, w=1000, h=700, wait=3500)
