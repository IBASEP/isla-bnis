from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.warpTo('valle')"); pg.wait_for_timeout(2500)
    r=ev("""(()=>{const d=__d;const out=[];d.scene.children.forEach((o,i)=>{ if(!o.visible||o===d.hero||o.isLight||o.type!=='Group'||o.children.length!==5) return; const c=o.children[0]; out.push([i,o.position.toArray().map(v=>Math.round(v)), c.geometry.type, c.material.color.getHexString(), c.material.emissive&&c.material.emissive.getHexString(), +o.scale.x.toFixed(2), d.w1Late.includes(o)])});return JSON.stringify(out.slice(0,6))})()""")
    print(r, ev("__d.getW().id"))
session(run, w=900,h=560)
