from tlib2 import session
import math, json
def run(pg, ev):
    r = ev("""(()=>{const d=window.__d,S=d.scene; const z=[];
      d.scene.children.forEach(c=>{ if(c.userData&&c.userData.zone) z.push([c.userData.zone, +c.position.x.toFixed(1), +c.position.z.toFixed(1)]); });
      return {th0:d.PK.th0, z, coins:d.W1.coins.filter(c=>Math.hypot(c.x,c.z)>30).map(c=>[+c.x.toFixed(1),+c.z.toFixed(1),+c.y.toFixed(1)])};})()""")
    print(json.dumps(r))
    th0=r['th0']; print('th0 deg', math.degrees(th0))
    for zz in r['z']: print(zz[0], round(math.degrees(math.atan2(zz[2],zz[1]))), round(math.hypot(zz[1],zz[2]),1))
session(run, 960, 540, False, 3500)
