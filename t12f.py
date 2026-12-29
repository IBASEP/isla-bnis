from tlib2 import session
def run(pg, ev):
    ev("localStorage.setItem('isla-pk-help','1')")
    pg.reload(); pg.wait_for_timeout(4000)
    print(ev("""(()=>{const d=window.__d; const L=(d.W1||d.W||{}).plats; if(!L) return 'noplats '+Object.keys(d).join(',');
      const H=L.filter(p=>p.help); let out=[]; for(let i=0;i<H.length;i++){const p=H[i], q=H[i+1]; out.push([+p.x.toFixed(1),+p.z.toFixed(1),+p.top.toFixed(2),p.r, q?+Math.hypot(q.x-p.x,q.z-p.z).toFixed(2):0, q?+(q.top-p.top).toFixed(2):0]);}
      return JSON.stringify([H.length, out.slice(0,3), out.slice(-6)])})()"""))
session(run, 800, 500, False, 3000)
