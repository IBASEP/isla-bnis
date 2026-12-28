from tlib import *
import time
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.setChar(0)")
    ev("__d.warpTo('boveda')"); pg.wait_for_timeout(1700)
    ev("(()=>{__d.player.x=0;__d.player.z=30;__d.cam.yaw=0;__d.cam.zoom=1.2;__d.cam.pitch=.6})()")
    ev("__d.vaultStart()")
    t0=time.time(); shot=set(); last=''
    while time.time()-t0<170:
        st=ev("JSON.stringify({st:__d.VLT.st,lvl:__d.VLT.lvl,cd:+__d.VLT.cd.toFixed(1),len:__d.VLT.seq.length,idx:__d.VLT.idx})")
        if st!=last: print(st); last=st
        o=eval(__import__('json').loads(st).__repr__()) if False else __import__('json').loads(st)
        if o['st']=='count' and 'c%d'%o['lvl'] not in shot: shot.add('c%d'%o['lvl']); pg.screenshot(path='h17-count%d.png'%o['lvl'])
        if o['st']=='input':
            ev("__d.vaultPress(__d.VLT.seq[__d.VLT.idx])"); pg.wait_for_timeout(150)
        else: pg.wait_for_timeout(250)
        if o['lvl']>=6: break
    print('suit', ev("JSON.stringify([!!__d.PROG.unl.cerrajero, __d.getModal()])"))
    pg.wait_for_timeout(1200); pg.screenshot(path='h17-suit.png')
    # fail on purpose
session(run, w=900,h=560, wait=3000)
