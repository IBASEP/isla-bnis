import sys, json
from tlib2 import session
tag=sys.argv[1]; LVL = sys.argv[2] if len(sys.argv)>2 else None
SET="""(()=>{ if(window.__fc!==undefined) return; window.__fc=0; const f=()=>{window.__fc++; requestAnimationFrame(f)}; requestAnimationFrame(f); })()"""
def run_for(w,h,mobile):
    out={}
    def run(pg, ev):
        ev(SET)
        if LVL is not None: ev('window.__d.PERF.set(%s)'%LVL)
        cdp=pg.context.new_cdp_session(pg)
        ev("['bbazz','edps','url','boveda'].forEach(k=>window.__d.PROG.visited[k]=true)")
        for pt in ['isla','parkour','valle','musica']:
            if pt=='parkour': ev("(()=>{const d=window.__d; const p=d.PK.pads[10]; d.player.x=p.x; d.player.z=p.z; d.player.y=p.top; d.player.air=false;})()")
            elif pt!='isla': ev("window.__d.warpTo('%s',true)"%pt)
            pg.wait_for_timeout(5000)
            f0=ev("window.__fc"); cdp.send('Profiler.enable'); cdp.send('Profiler.start'); pg.wait_for_timeout(6000); prof=cdp.send('Profiler.stop')['profile']; f1=ev("window.__fc")
            nodes={n['id']:n for n in prof['nodes']}; agg={}
            for s,dt in zip(prof['samples'],prof['timeDeltas']):
                cf=nodes[s]['callFrame']; k=cf['functionName'] or '(anon)'; agg[k]=agg.get(k,0)+dt
            js=sum(v for k,v in agg.items() if k not in('(program)','(idle)','(garbage collector)'))/1000
            fr=max(1,f1-f0); out[pt]={'frames':fr,'jsMsPerFrame':round(js/fr,2),'gcMs':round(agg.get('(garbage collector)',0)/1000)}
            print(w,pt,out[pt],flush=True)
    session(run,w,h,mobile,3000); return out
res={'pc':run_for(1920,1080,False),'movil':run_for(390,844,True)}
json.dump(res,open('prof_%s.json'%tag,'w'),indent=1)
