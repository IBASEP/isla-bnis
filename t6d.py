from tlib2 import session
def run(pg, ev):
    ev("window.__d.SND.on=true;window.__s6dbg=1")
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    r=ev("""(()=>{const d=window.__d,C=d.CITY; const i=C.MIS.findIndex(m=>m.id==='tomates'); C.startMission(i); return 'start '+d.player.x.toFixed(1)+','+d.player.z.toFixed(1)+' open='+C.isOpen(0,-36)+' free='+C.free(0,-36,1,2);})()""")
    print(r); pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/tm1.png')
    # throw many
    for k in range(14):
        ev("window.__d.CITY.EQ.cd=0; window.__d.CITY.tryFire()"); pg.wait_for_timeout(450)
    r=ev("""(()=>{const C=window.__d.CITY,m=C.ST.cur; return 'p='+(m?m.p:'ended')+' tg='+C.TG.map(t=>t.k+':'+t.st+'@'+t.x.toFixed(0)).join(' ');})()""")
    print(r); pg.screenshot(path='/tmp/tm2.png')
session(run, 900, 560, False, 4000)
