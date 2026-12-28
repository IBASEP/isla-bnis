from tlib2 import *
def run(pg, ev):
    pg.wait_for_timeout(1500)
    ev("__d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.mount(); 0"); pg.wait_for_timeout(2500)
    for i in range(30):
        pg.wait_for_timeout(1000)
        m=ev("JSON.stringify([__d.HI.mode, __d.IDL.hb|0, __d.IDL.gt|0, __d.player.riding])")
        if i%5==0 or 'rev' in m: print(i,m)
        if 'rev' in m: break
    print('RV after idle', ev("__d.RV.t"))
session(run, w=900, h=600, wait=2500)
