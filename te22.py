from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    for w in ['url','musica','carrera','edps','historia','boveda','valle']:
        ev(f"__d.warpTo('{w}')"); pg.wait_for_timeout(1500)
        r=ev("""(()=>{const d=__d,W=d.getW();const out=[];d.scene.children.forEach(o=>{ if(!o.visible) return; if(o===d.hero||o.isLight) return; if(d.MW.some(w=>w.grp===o)) return; let b=new THREE.Box3().setFromObject(o); const c=b.getCenter(new THREE.Vector3()); out.push([o.type,o.children.length,Math.round(c.x),Math.round(c.y),Math.round(c.z), Math.round(b.max.y-b.min.y)])});return JSON.stringify(out)})()""")
        print(w, r[:1500])
session(run, w=900,h=560)
