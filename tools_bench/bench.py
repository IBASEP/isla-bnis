import sys, json
from tlib2 import session
tag = sys.argv[1]; LVL = sys.argv[2] if len(sys.argv)>2 else None
PTS = ['isla','parkour','valle','musica']
JS_SETUP = """(()=>{ const d=window.__d, r=d.renderer; if(window.__bm) return; const bm=window.__bm={rt:[],fr:[],calls:0,tris:0};
  const o=r.render.bind(r); r.render=function(s,c){ const t0=performance.now(); o(s,c); bm.rt.push(performance.now()-t0); bm.calls=r.info.render.calls; bm.tris=r.info.render.triangles; };
  let last=performance.now(); const f=()=>{ const n=performance.now(); bm.fr.push(n-last); last=n; requestAnimationFrame(f); }; requestAnimationFrame(f); })()"""
JS_READ = """(()=>{ const d=window.__d, r=d.renderer, bm=window.__bm; const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0; const fr=bm.fr.slice(-30), rt=bm.rt.slice(-30);
  let meshes=0, vis=0, inst=0; d.scene.traverse(o=>{ if(o.isMesh||o.isPoints||o.isLine||o.isSprite){ meshes++; let v=true,p=o; while(p){ if(!p.visible){v=false;break;} p=p.parent;} if(v){vis++; if(o.isInstancedMesh) inst+=o.count;} } });
  return {frameMs:+avg(fr).toFixed(1), renderCpuMs:+avg(rt).toFixed(1), calls:bm.calls, tris:bm.tris, geos:r.info.memory.geometries, texs:r.info.memory.textures, progs:r.info.programs?r.info.programs.length:0, meshes, visible:vis, instances:inst}; })()"""
def go(w,h,mobile,pt):
    out={}
    def run(pg, ev):
        ev(JS_SETUP)
        if LVL is not None: ev('window.__d.PERF.set(%s)'%LVL)
        if pt=='parkour':
            ev("(()=>{const d=window.__d; ['bbazz','edps','url','boveda'].forEach(k=>d.PROG.visited[k]=true); const p=d.PK.pads[10]; d.player.x=p.x; d.player.z=p.z; d.player.y=p.top; d.player.air=false; d.cam.px=p.x; d.cam.pz=p.z;})()")
        elif pt=='valle': ev("window.__d.warpTo('valle',true)")
        elif pt=='musica': ev("window.__d.warpTo('musica',true)")
        pg.wait_for_timeout(6000 if not mobile else 5000)
        ev("window.__bm.rt.length=0; window.__bm.fr.length=0"); pg.wait_for_timeout(5000)
        out.update(ev(JS_READ))
    session(run, w, h, mobile, 3500)
    return out
res={}
for (w,h,m,name) in [(1920,1080,False,'pc'),(390,844,True,'movil')]:
    for pt in PTS:
        res[name+'_'+pt]=go(w,h,m,pt); print(name,pt,res[name+'_'+pt], flush=True)
json.dump(res, open('/home/claude/isla/bench_%s.json'%tag,'w'), indent=1)
