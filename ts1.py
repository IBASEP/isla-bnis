from tlib2 import *
def run(pg, ev):
    pg.mouse.click(300,300); pg.wait_for_timeout(1500)
    print('on', ev("__d.SND.on"))
    for n in ['motos/fz_andando','motos/bobber_andando','juego/jetpack']:
        r=ev("""(async()=>{const b=await __d.sndBuf('%s'); if(!b) return 'nobuf'; const sb=__d.sndSeam(b,'%s'); return [b.duration.toFixed(2), b._ls, b._le, sb?sb.duration.toFixed(2):null]})()"""%(n,n))
        print(n,r)
    ev("__d.sndLoop('motos/fz_andando',1,1.05); 0"); pg.wait_for_timeout(800)
    ev("__d.sndLoop('motos/fz_andando',1,1.1); 0"); pg.wait_for_timeout(300)
    print('loop src', ev("!!__d.SND.loops['motos/fz_andando'].src"), ev("__d.SND.loops['motos/fz_andando'].src && __d.SND.loops['motos/fz_andando'].src.buffer.duration.toFixed(2)"))
    ev("__d.sndLoop('motos/fz_andando',0,1); 0"); pg.wait_for_timeout(500)
    print('after mute src still alive', ev("!!__d.SND.loops['motos/fz_andando'].src"))
session(run, w=800, h=500, wait=2500)
