# ---------- Ronda L ----------
R("jctx = jctx || new (window.AudioContext || window.webkitAudioContext)();", "jctx = jctx || jmk();", 2)
R("player.vy = 7.5 + clamp(player.gv || 0, 0, 16) * .35; player.jg = .22;", "sfx('salto1'); player.vy = 7.5 + clamp(player.gv || 0, 0, 16) * .35; player.jg = .22;", 1)
R("player.bj = 1; player.vy = Math.max(player.vy, 0) + 6;", "player.bj = 1; sfx('salto2'); player.vy = Math.max(player.vy, 0) + 6;", 1)
R("idlePoseSafe(dt, t); showPose(dt, t); trickVis();", "idlePoseSafe(dt, t); showPose(dt, t); rrumPose(dt, t); trickVis();", 1)
R("modalBack = document.activeElement;\n    wire && wire(mBody);", "modalBack = document.activeElement; modalLock();\n    wire && wire(mBody);", 1)
