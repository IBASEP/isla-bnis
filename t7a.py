import sys, json
from tlib2 import session
JS = """(world)=>{ const d=window.__d, T=d.T; const Wd = world==='isla'?d.W1: world==='valle'?d.W2: d.WORLDS[world]; if(!Wd) return 'nows';
 const root = world==='isla'? d.scene : (Wd.grp|| d.w2g); const out=[]; const boxes=[];
 const skip=o=>{ let p=o; while(p){ if(p===d.hero||(p.userData&&p.userData.nosolid)) return true; p=p.parent; } return false; };
 root.traverse(o=>{ if(!o.isMesh||!o.visible) return; let v=true,p=o; while(p){ if(!p.visible){v=false;break;} p=p.parent;} if(!v) return; if(skip(o)) return;
   if(world==='isla'){ let q=o,inOther=false; while(q){ if(q.parent===d.scene){ if(Object.values(d.WORLDS).some(w=>w.grp===q)||q===d.w2g) inOther=true; break;} q=q.parent;} if(inOther) return; }
   const m=o.material; if(m&&(m.transparent&&m.opacity<.5)) return; if(o.isInstancedMesh) return;
   const b=new T.Box3().setFromObject(o); const sx=b.max.x-b.min.x, sz=b.max.z-b.min.z, sy=b.max.y-b.min.y; if(!isFinite(sx)) return; if(sx>90||sz>90) return; if(sy<.9||Math.max(sx,sz)<.5) return;
   const cx=(b.min.x+b.max.x)/2, cz=(b.min.z+b.max.z)/2; const g=Wd.ground?Wd.ground(cx,cz):0; if(b.max.y<g+.9) return;
   boxes.push({o,b,sx,sz,sy,cx,cz,g}); });
 const covered=(x,z,yTop)=>{ for(const c of Wd.circles){ if(c.yt!==undefined && c.yt<yTop-.3) {} const dx=x-c.x,dz=z-c.z; if(dx*dx+dz*dz<(c.r+.2)*(c.r+.2)) return true;} for(const p of Wd.plats){ try{ if(p.hit(x,z)) return true;}catch(e){} } return false; };
 boxes.forEach(B=>{ let n=0,t=0; for(let i=0;i<=2;i++)for(let j=0;j<=2;j++){ const x=B.b.min.x+(B.b.max.x-B.b.min.x)*(i+.5)/3, z=B.b.min.z+(B.b.max.z-B.b.min.z)*(j+.5)/3; t++; if(covered(x,z,B.b.max.y)) n++; }
   if(n/t<.45) out.push({n:o2n(B.o), x:+B.cx.toFixed(1), z:+B.cz.toFixed(1), sx:+B.sx.toFixed(1), sy:+B.sy.toFixed(1), sz:+B.sz.toFixed(1), y0:+B.b.min.y.toFixed(1), cov:+(n/t).toFixed(2)}); });
 function o2n(o){ let s=o.geometry?o.geometry.type.replace('Geometry',''):'?'; let p=o.parent,k=0; while(p&&k<2){ s+='<'+(p.name||p.type); p=p.parent;k++;} return s; }
 return JSON.stringify({total:boxes.length, bad:out.length, list:out.slice(0,400)}); }"""
def run(pg, ev):
    for w in sys.argv[1:]:
        ev("window.__d.warpTo('%s',true)"%w); pg.wait_for_timeout(2500)
        r = pg.evaluate("("+JS+")('%s')"%w)
        try:
            j=json.loads(r); print(w,'total',j['total'],'bad',j['bad'])
            for e in j['list'][:int(__import__('os').environ.get('N','12'))]: print('  ',e)
        except Exception as e: print(w, r)
session(run, 800, 500, False, 3500)
