from tlib2 import *
def run(pg, ev):
    pg.wait_for_timeout(3000)
    ev("(()=>{__d.player.riding=true; 0})()")
    ev("0")
    pg.keyboard.press('r'); pg.wait_for_timeout(300)
    print('R rev', ev('__d.RV? __d.RV.t : "noRV"'))
session(run, w=900, h=600, wait=2500)
