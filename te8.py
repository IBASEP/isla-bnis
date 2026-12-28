from tlib import *
import json
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.warpTo('url',true)"); pg.wait_for_timeout(2000)
    ev("__d.urlStart()"); pg.wait_for_timeout(400)
    pg.screenshot(path='e6-url-start.png')
    for i in range(12):
        ev(f"(()=>{{const l=__d.URG.links[{i}],p=__d.player;p.x=l.x;p.z=l.z;p.y=0;}})()"); pg.wait_for_timeout(250)
        print(i, ev("JSON.stringify([__d.URG.got, +__d.URG.t.toFixed(1), __d.URG.on])"))
        if i==5: pg.screenshot(path='e6-url-mid.png')
    pg.wait_for_timeout(600)
    print('modal', ev("(document.querySelector('#modal h2')||{}).textContent"))
    pg.screenshot(path='e6-url-win.png')
session(run, w=1100,h=650)
