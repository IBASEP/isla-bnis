from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(5000)
    ev("""(()=>{const d=window.__d,C=d.CITY;d.player.x=0;d.player.z=0;window.__bl=C.cre.filter(q=>q.kind===5&&!q.special);const pads=C.PADS.filter(p=>p.y===0&&p.tx!==undefined&&Math.hypot(p.x,p.z)>60).slice(0,8);window.__pads=pads;window.__bl.forEach((c,i)=>{const p=pads[i];c.x=p.x+.2;c.z=p.z;c.y=0;c.h=0;c.state='on';c.air=false;c.roof=null;c.padcd=0;c.g.visible=true;c.g.scale.setScalar(1);c.padGo=null;});})()""")
    for i in range(6):
        pg.wait_for_timeout(1500)
        print(ev("JSON.stringify(window.__bl.map(c=>[c.air?'A':c.roof?'R':'G',+(c.y+c.h).toFixed(1)]))"))
    print(ev("JSON.stringify(window.__bl.map((c,i)=>[+(window.__pads[i].vy).toFixed(1), c.roof?+c.roof.h.toFixed(1):null]))"))
session(run, 800, 500, False, 3500)
