from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    r = ev("""(()=>{const d=window.__d,C=d.CITY,out=[]; 
      for(let z=-30;z<=40;z+=5){ let row=''; for(let x=-40;x<=40;x+=4){ row+= C.free(x,z,1.2,4)?'.':'#'; } out.push(String(z).padStart(4)+' '+row); } return out.join('\\n');})()""")
    print(r)
session(run, 900, 560, False, 4000)
