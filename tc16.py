from tlib import *
def run(pg, ev):
    ev("document.getElementById('help').style.display='none'")
    ev("__d.JET.has=true;document.getElementById('btnJet').hidden=false;__d.setJet(true,true)")
    pg.wait_for_timeout(600); pg.screenshot(path='m3-jet.png')
    ev("document.getElementById('btnMail').click()"); pg.wait_for_timeout(500); pg.screenshot(path='m4-contact.png')
session(run, w=390, h=844, mobile=True)
