from tlib2 import session
import json
def run(pg, ev):
    r = ev("""(()=>{const d=window.__d,out=[];
      d.PORTALS.forEach(p=>{ const Wn=p.w; const g=Wn.ground?Wn.ground(p.x,p.z):null; out.push((Wn.id)+' -> '+p.to+(p.home?'(home)':'')+' @'+p.x.toFixed(1)+','+p.z.toFixed(1)+' y='+p.y.toFixed(1)+' gnd='+(g>-1e8?g.toFixed(1):'VOID')+' bound='+Wn.bound+' lbl='+(p.gate?'gated':'')); });
      const WH=d.WH; out.push('WH bound '+WH.bound+' L='+WH.L+' spawn='+WH.spawn+' yaw='+WH.yaw+' hub='+JSON.stringify(d.CITY.HUB));
      ['musica','obra','acortador','boveda','carrera','valle'].forEach(k=>{const w=d.WREG[k]; out.push(k+' spawn='+(w?JSON.stringify(w.spawn)+' yaw='+w.yaw+' bound='+w.bound:'none'));});
      return out.join('\\n');})()""")
    print(r)
session(run, 900, 560, False, 4000)
