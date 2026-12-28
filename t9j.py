from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(4500)
    ev("""(()=>{const d=window.__d,C=d.CITY;const cs=C.cre.filter(c=>!c.special&&c.state==='on').slice(0,10);const huts=C.BLD.filter(b=>b.enter&&b.inner);window.__hc=cs;cs.forEach((c,i)=>{const b=huts[(i*3)%huts.length],q=b.inner;c.x=(q.x0+q.x1)/2+1;c.z=(q.z0+q.z1)/2+2;c.y=0;c.h=0;c.roof=null;c.air=false;c.hutT=0;c.hutOut=false;});})()""")
    for i in range(6):
        pg.wait_for_timeout(2500)
        print(ev("""(()=>{const C=window.__d.CITY;const inH=window.__hc.filter(c=>C.hutAt(c.x,c.z)).length;const pl=C.cre.filter(c=>c.state==='on'&&C.inPlaza(c.x,c.z)).length;return JSON.stringify([inH,pl,window.__d.CITY.ST.hp])})()"""))
session(run, 700, 450, False, 3000)
