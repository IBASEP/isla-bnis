from tlib2 import session
def run(pg, ev):
    ev("['bbazz','url','edps','boveda'].forEach(k=>window.__d.PROG.visited[k]=1)")
    ev("window.__d.warpTo('boveda',false)"); pg.wait_for_timeout(3500)
    ev("window.__d.vaultStart()"); pg.wait_for_timeout(1500)
    print('vault', ev("JSON.stringify({st:window.__d.VLT.st,lives:window.__d.VLT.lives,cd:window.__d.VLT.cd})"), ev("document.getElementById('mgEnd').hidden"))
    pg.screenshot(path='/tmp/vlt1.png')
    pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/vlt2.png')
    print(ev("JSON.stringify({st:window.__d.VLT.st})"))
    pg.click('#mgEnd'); pg.wait_for_timeout(800)
    print('after quit', ev("JSON.stringify({st:window.__d.VLT.st})"), ev("document.getElementById('mgEnd').hidden"), ev("window.__d.getModalOpen()"))
session(run, 900, 560, False, 4500)
