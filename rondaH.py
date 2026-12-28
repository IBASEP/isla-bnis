# ---------- Ronda H ----------
FLAG = '<svg viewBox="0 0 30 20" width="21" height="14" role="img" aria-label="Chile" style="vertical-align:-2px;border:1px solid #14213d;border-radius:2px"><rect width="30" height="20" fill="#fff"/><rect y="10" width="30" height="10" fill="#d52b1e"/><rect width="10" height="10" fill="#0039a6"/><polygon points="5,1.6 5.9,4.1 8.5,4.1 6.4,5.7 7.2,8.2 5,6.7 2.8,8.2 3.6,5.7 1.5,4.1 4.1,4.1" fill="#fff"/></svg>'
R("Desarrollador full stack en Villa Alemana, V Región. Instructor en AIEP, sede San Felipe. Fuera del código hago música como BBazz.", "Desarrollador full stack. Chile " + FLAG + " Coordinador de Especialidad IET y Docente en AIEP. Fuera del código hago música como BBazz.", 1)
R("Desarrollador full stack en Villa Alemana, V Región. Instructor en AIEP, sede San Felipe. Esta es la versión en texto de la isla.", "Desarrollador full stack. Chile " + FLAG + " Coordinador de Especialidad IET y Docente en AIEP. Esta es la versión en texto de la isla.", 1)
R("['Qué hago', 'Sistemas web de punta a punta: base de datos, API e interfaz.']", "['Qué hago', 'Sistemas web de punta a punta: frontend, backend, base de datos y APIs.']", 1)
R("plane(2, .62, signTex(512, 156, '#fffaf0', '#14213d', 'Instructor AIEP', null, '#14213d'), g, -2.3, 1.35, 3.53);", "plane(3.3, 1.05, signTex(900, 286, '#fffaf0', '#14213d', 'Coordinador de Especialidad IET', 'en Instituto Profesional AIEP', '#14213d'), g, -2.3, 1.62, 3.53);", 1)
# buzón -> formulario de contacto único
_a = _s.index("  function showMailbox() {"); _b = _s.index("  /* ---------- Lugares con teletransporte ---------- */")
_s = _s[:_a] + "  function showMailbox() { contactModal(); }\n" + _s[_b:]
R("sessionStorage.removeItem('isla-vis'); } catch (e) {} location.reload();", "sessionStorage.removeItem('isla-vis'); window.__rst = 1; } catch (e) {} location.reload();", 1)
exec(open('rondaI.py').read())
