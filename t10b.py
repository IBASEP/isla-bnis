from tlib2 import session
import json
def run(pg, ev):
    r = ev("""(()=>{const d=window.__d,S=d.scene,out=[];
      S.children.forEach(c=>{ const r=Math.hypot(c.position.x,c.position.z); if(r>27&&r<45&&c.visible&&Math.abs(c.position.y)<40) out.push([c.type, c.geometry?c.geometry.type:'', c.children.length, +c.position.x.toFixed(1), +c.position.y.toFixed(1), +c.position.z.toFixed(1), +r.toFixed(1)]); });
      return {out, th0:d.PK.th0, R:d.PK.R, circ:d.W1.circles.filter(c=>Math.hypot(c.x,c.z)>28).map(c=>[+c.x.toFixed(1),+c.z.toFixed(1),c.r])};})()""")
    for o in r['out']: print(o)
    print('th0',r['th0'],'R',r['R'],'circles',r['circ'])
session(run, 960, 540, False, 3500)
