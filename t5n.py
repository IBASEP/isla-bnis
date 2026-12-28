from tlib2 import session
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>window.__d.PROG.visited[k]=1)")
    ev("window.__d.warpTo('musica',false)"); pg.wait_for_timeout(3500)
    ev("window.__d.rhStart(0)"); pg.wait_for_timeout(2500)
    print(ev("JSON.stringify({on:window.__d.RH.on,st:window.__d.RH.st})"))
    pg.wait_for_timeout(6000)
    print(ev("JSON.stringify({on:window.__d.RH.on,st:window.__d.RH.st})"), ev("document.getElementById('mgEnd').hidden"))
    pg.screenshot(path='/tmp/rh1.png')
session(run, 900, 560, False, 4500)
