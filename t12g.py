from tlib2 import session
def run(pg, ev):
    ev("localStorage.setItem('isla-pk-help','1')")
    pg.reload(); pg.wait_for_timeout(4000)
    r=ev("""(()=>{const d=window.__d, H=d.W1.plats.filter(p=>p.help); let bad=[], n=0;
      // recorre la línea central de cada pastelón y comprueba que d.support dé suelo a la altura de la losa
      for (let i=0;i<H.length-1;i++){ const p=H[i], q=H[i+1];
        for (let u=0; u<=1.001; u+=.1){ const x=p.x+(q.x-p.x)*u, z=p.z+(q.z-p.z)*u;
          // la losa i va de su inicio al inicio del siguiente: usar ambos centros no es exacto, usamos support a la altura media
          const y=p.top+(q.top-p.top)*u; const s=d.support(x,z,y+.01,.45); n++; if (!(s.y>=y-.5)) bad.push([i,+u.toFixed(1),+x.toFixed(1),+z.toFixed(1),+y.toFixed(2),+s.y.toFixed(2)]); } }
      return JSON.stringify([n, bad.length, bad.slice(0,6), d.W1.circles.filter(c=>c.rail).length])})()""")
    print(r)
session(run, 800, 500, False, 3000)
