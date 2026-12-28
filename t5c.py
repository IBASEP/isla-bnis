from tlib2 import session
def run(pg, ev):
    ev("window.__d.warpTo('valle',true)"); pg.wait_for_timeout(1800)
    ev("window.__d.PROG.unl.bike=true")
    r = ev("""(()=>{const d=window.__d,C=d.CITY,out=[];
      for(let i=0;i<C.MIS.length;i++){ try{ C.startMission(i); }catch(e){ out.push(i+' ERR '+e.message); continue;}
        const p=d.player; const ins=C.BLD.filter(b=>p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1&&p.y<b.h-0.5).length;
        out.push(i+' '+C.MIS[i].id+' @'+p.x.toFixed(0)+','+p.y.toFixed(1)+','+p.z.toFixed(0)+' in='+ins+' cur='+(C.ST.cur?1:0)); }
      return out.join('\\n');})()""")
    print(r)
session(run, 900, 560, False, 4500)
