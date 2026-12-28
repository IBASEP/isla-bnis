from tlib2 import session
def run(pg, ev):
    print(ev("typeof window.__d"))
    print(ev("(()=>{const d=window.__d;return Object.keys(d).join(',')})()")[:400])
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    print(ev("(()=>{const d=window.__d;return JSON.stringify({w:d.player.x+','+d.player.z, cre:d.CITY&&d.CITY.cre?d.CITY.cre.length:-1, mis:d.CITY&&d.CITY.MIS?d.CITY.MIS.length:-1})})()"))
    pg.screenshot(path='/tmp/v1.png')
session(run, 900, 560, False, 4500)
