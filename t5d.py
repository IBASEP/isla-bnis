from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    ev("window.__d.PROG.unl.bike=true")
    def st(): return ev("(()=>{const C=window.__d.CITY,m=C.ST.cur;return m?JSON.stringify({id:m.def.id,p:m.p,cpi:m.cpi,ph:m.ph,t:Math.round(m.time)}):'none'})()")
    def goto(x,y,z): ev("(()=>{const p=window.__d.player;p.x=%f;p.y=%f;p.z=%f;p.vx=p.vz=p.vy=0;p.air=false;})()"%(x,y,z)); pg.wait_for_timeout(350)
    # circuit
    ev("window.__d.CITY.startMission(7)"); pg.wait_for_timeout(300)
    for q in [[-30,30],[-30,-30],[30,-30],[30,30]]:
        goto(q[0],0,q[1])
    print('manzana', st(), ev("JSON.stringify(window.__d.CITY.ST.done)"))
    # roofs
    ev("window.__d.CITY.startMission(17)"); pg.wait_for_timeout(300)
    pts = ev("JSON.stringify(window.__d.CITY.ST.cur.pts)"); print('roof pts', pts)
    import json
    for q in json.loads(pts): goto(q[0],q[2]+.2,q[1])
    print('azoteas', st(), ev("JSON.stringify(window.__d.CITY.ST.done)"))
    # chute
    ev("window.__d.CITY.startMission(26)"); pg.wait_for_timeout(300)
    info = ev("(()=>{const m=window.__d.CITY.ST.cur;return JSON.stringify({pk:m.packAt,tg:m.tg,R:m.R})})()"); print('chute', info)
    j=json.loads(info); goto(j['pk'][0],j['pk'][2],j['pk'][1]); print(st())
    ev("(()=>{const p=window.__d.player;p.air=true;p.vy=-30;p.y+=1;})()"); pg.wait_for_timeout(1000)
    print('vy', ev("window.__d.player.vy"))
    goto(j['tg'][0]+1,0,j['tg'][1]); ev("(()=>{const p=window.__d.player;p.air=true;p.y=2;p.vy=-3;})()"); pg.wait_for_timeout(900); print('chute end', st(), ev("JSON.stringify(window.__d.CITY.ST.done)"))
    # smash crates
    ev("window.__d.CITY.startMission(24)"); pg.wait_for_timeout(300)
    bs = ev("JSON.stringify(window.__d.CITY.ST.cur.nb)"); print('crates', bs)
session(run, 900, 560, False, 4500)
