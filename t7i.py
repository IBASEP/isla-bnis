from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(3000)
    ev("window.__d.PROG.unl.casstiko=1")
    ids=ev("window.__d.CITY.MIS.map(m=>m.id)")
    print(ids)
    for id in ['chute1','relampago','azoteas','manzana','barriles','letras','cajas','tomates','rey','verdes']:
        i=ids.index(id)
        ev("window.__d.CITY.startMission(%d)"%i); pg.wait_for_timeout(600)
        mo=ev("window.__d.getModalOpen()")
        if id in ('chute1','azoteas'): pg.screenshot(path='/tmp/pv_%s.png'%id)
        if mo:
            ev("document.getElementById('mpGo')&&document.getElementById('mpGo').click()"); pg.wait_for_timeout(1200)
        st=ev("(()=>{const m=window.__d.CITY.ST.cur; return m?[m.def.id,m.pre,Math.round(m.time),Math.round(window.__d.player.x),Math.round(window.__d.player.z)]:null})()")
        print(id, mo, st)
    ev("window.__d.CITY.endMission(false,'',true)")
session(run, 900, 700, False, 3500)
