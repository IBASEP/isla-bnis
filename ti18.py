from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("document.getElementById('btnQuick').click()"); pg.wait_for_timeout(700)
    pg.screenshot(path='i18-quick.png')
session(run, wait=3000)
def run2(pg, ev):
    ev("document.getElementById('help').style.display='none'; __d.setChar(0)")
    ev("__d.contactModal()"); pg.wait_for_timeout(600); pg.screenshot(path='i18-m-contact.png')
    ev("document.getElementById('modal').hidden=true")
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    pg.screenshot(path='i18-m-main.png')
session(run2, w=390, h=780, mobile=True, wait=3000)
