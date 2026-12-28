from tlib2 import session
def run(pg, ev):
    ev("window.__d.SND.on=true;window.__s6dbg=1")
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    ev("(()=>{const C=window.__d.CITY; C.startMission(C.MIS.findIndex(m=>m.id==='tomates'));})()"); pg.wait_for_timeout(800)
    ev("(()=>{const C=window.__d.CITY; C.ST.cur.p=24;})()"); pg.wait_for_timeout(600)
    print(ev("(()=>{const C=window.__d.CITY; return 'cur='+(C.ST.cur?1:0)+' done='+!!C.ST.done.tomates+' tg='+C.TG.map(t=>t.st).join(',');})()"))
    # morados/amarillos complete by popping
    for id in ['amarillos','morados']:
        ev("(()=>{const C=window.__d.CITY; C.startMission(C.MIS.findIndex(m=>m.id==='%s'));})()"%id); pg.wait_for_timeout(500)
        ev("(()=>{const C=window.__d.CITY; const m=C.ST.cur; const k=m.def.kind; C.cre.filter(c=>c.kind===k&&c.state==='on'&&!c.special).slice(0,m.def.g).forEach(c=>C.popCre(c));})()"); pg.wait_for_timeout(500)
        print(id, ev("!!window.__d.CITY.ST.done['%s']"%id))
    # purple teleport check
    ev("(()=>{const d=window.__d,C=d.CITY; const c=C.cre.find(q=>q.kind===4&&q.state==='on'); d.player.x=c.x+14; d.player.z=c.z; d.player.y=0; c.tp=0; window.__pc=c; window.__p0=[c.x,c.z];})()"); pg.wait_for_timeout(1200)
    print('purple moved', ev("(()=>{const c=window.__pc,p=window.__p0; return Math.hypot(c.x-p[0],c.z-p[1]).toFixed(1)+' dist_to_player='+Math.hypot(c.x-window.__d.player.x,c.z-window.__d.player.z).toFixed(1);})()"))
    ev("(()=>{const d=window.__d,C=d.CITY; const c=C.cre.find(q=>q.kind===3&&q.state==='on'); d.player.x=c.x+10; d.player.z=c.z; d.player.y=0; window.__yc=c; window.__y0=[c.x,c.z];})()"); pg.wait_for_timeout(2000)
    print('yellow moved', ev("(()=>{const c=window.__yc,p=window.__y0; return Math.hypot(c.x-p[0],c.z-p[1]).toFixed(1);})()"))
session(run, 900, 560, False, 4000)
