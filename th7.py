import pathlib, json
from playwright.sync_api import sync_playwright
d = pathlib.Path('.').resolve()
three = (d / 'lib/package/build/three.min.js').read_text()
msgs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1000,'height':620})
    pg.on('pageerror', lambda e: msgs.append(('PAGEERROR', str(e)[:500])))
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=three))
    pg.goto('file://'+str(d/'test-dbg.html')); pg.wait_for_timeout(4500)
    ev = pg.evaluate
    ev("document.getElementById('help').style.display='none'")
    # outfits
    ev("__d.CHARS.forEach(c=>__d.PROG.unl[c.id]=true)")
    for i,c in enumerate([]):
        ev(f"(()=>{{__d.player.x=0;__d.player.z=3;__d.player.y=0;__d.player.yaw=0; __d.setChar({i},true); __d.cam.zoom=.2;__d.cam.pitch=.12;__d.cam.yaw=0.25;__d.cam.px=0;__d.cam.pz=3}})()")
        pg.wait_for_timeout(1800); pg.screenshot(path=f'v-suit{i}.png', clip={'x':250,'y':60,'width':500,'height':500})
    # overview of parkour from outside
    ev("(()=>{__d.setChar(0,true);__d.player.x=-10;__d.player.z=-8;__d.cam.zoom=3.6;__d.cam.pitch=.75;__d.cam.yaw=1.2;__d.cam.px=0;__d.cam.pz=0})()")
    pg.wait_for_timeout(2500); pg.screenshot(path='v-island.png')
    # shushu route
    ev("(()=>{__d.player.x=__d.SHU.x;__d.player.z=__d.SHU.z;__d.player.y=__d.SHU.top+.2;__d.player.air=true;__d.cam.zoom=1.5;__d.cam.pitch=.55;__d.cam.yaw=0.3})()")
    pg.wait_for_timeout(1500); pg.keyboard.press('Escape'); pg.wait_for_timeout(1200); pg.screenshot(path='v-shu.png')
    # mostaza island
    ev("(()=>{__d.player.x=__d.MOS.x;__d.player.z=__d.MOS.z;__d.player.y=__d.TY+.2;__d.player.air=true;__d.cam.zoom=1.6;__d.cam.pitch=.7;__d.cam.yaw=__d.MOS.a+3.0})()")
    pg.wait_for_timeout(1500); pg.keyboard.press('Escape'); pg.wait_for_timeout(1200); pg.screenshot(path='v-mos.png')
    # fork overview
    ev("(()=>{const f=__d.SPUR.pts[0];__d.player.x=f[0];__d.player.z=f[1];__d.player.y=__d.TY+.2;__d.player.air=true;__d.cam.zoom=4.2;__d.cam.pitch=1.2;__d.cam.yaw=3.3;__d.cam.px=f[0]+0;__d.cam.pz=f[1]})()")
    pg.wait_for_timeout(1500); pg.keyboard.press('Escape'); pg.wait_for_timeout(1200); pg.screenshot(path='v-fork.png')
    # board & mailbox
    ev("(()=>{const o=__d.board;__d.player.x=o.x*.7;__d.player.z=o.z*.7;__d.player.y=0;__d.player.air=false;__d.cam.zoom=.9;__d.cam.pitch=.2;__d.cam.yaw=Math.atan2(-o.x,-o.z)+Math.PI;})()")
    pg.wait_for_timeout(2500); pg.screenshot(path='v-board.png')
    ev("(()=>{const o=__d.mailbox;__d.player.x=o.x*.85;__d.player.z=o.z*.85;__d.cam.zoom=.35;__d.cam.pitch=.2;__d.cam.yaw=Math.atan2(-o.x,-o.z)+Math.PI;})()")
    pg.wait_for_timeout(2500); pg.screenshot(path='v-mail.png')
    b.close()
print(msgs or 'ok')
