# paso realismo 1: cámara lejana en la isla y gancho por cuadro
rep("camera.far = v1 ? 500 : 900;", "camera.far = v1 ? 24000 : 900;")
rep("updateWorld(dt, t); stepTod(dt)", "updateWorld(dt, t); stepTod(dt); realFrame(dt, t)")
