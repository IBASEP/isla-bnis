from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    pg.screenshot(path='m0.png')
    ev("__d.mpLoad&&0"); ev("__d.warpTo('musica')"); pg.wait_for_timeout(2500); pg.screenshot(path='m1.png')
    ev("__d.warpTo('edps')"); pg.wait_for_timeout(2500); ev("__d.craneStart()"); pg.wait_for_timeout(800); pg.screenshot(path='m2.png')
session(run, w=390,h=760, mobile=True)
