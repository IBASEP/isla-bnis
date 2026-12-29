from tlib2 import session
def run(pg, ev):
    print(ev("(()=>{const d=window.__d; const L=[]; d.scene.traverse(o=>{ if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHexString&&o.material.color.getHexString()==='ff4a4a'){const p=new d.T.Vector3(); o.getWorldPosition(p); L.push([+p.x.toFixed(0),+p.y.toFixed(0),+p.z.toFixed(0)])}}); return JSON.stringify(L.slice(0,40))})()"))
session(run, 960, 540, False, 3000)
