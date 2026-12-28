from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.PROG.unl.bike=true; __d.setBikeGhost(false); __d.PROG.unl.bobber=true")
    ev("(()=>{const b=document.getElementById('btnMenu'); b&&b.click()})()"); pg.wait_for_timeout(600)
    print(ev("JSON.stringify([...document.querySelectorAll('nav button')].map(b=>[b.id,b.hidden]))"))
    ev("__d.unlockSkin&&0"); ev("document.getElementById('btnBike').hidden=false")
    pg.screenshot(path='h18-mobile-menu.png')
    ev("document.getElementById('btnPause').click()"); pg.wait_for_timeout(500); pg.screenshot(path='h18-mobile-pause.png')
    ev("document.getElementById('pzGo').click()"); pg.wait_for_timeout(300)
    ev("document.getElementById('btnBike').click()"); pg.wait_for_timeout(500); pg.screenshot(path='h18-mobile-garage.png')
session(run, w=390,h=780, mobile=True, wait=3000)
