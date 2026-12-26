import { Frustum, Matrix4, Vector3 } from 'three'
export function benchmark(panel, renderer, c, cam) {
  const d = document.createElement('div')
  d.innerHTML =
    '<button id="bench">Medir 15 s</button> <button id="export81" disabled>Exportar JSON</button><div id="result81" style="color:#a6d6c2;font-size:13px"></div>'
  panel.querySelector('#cstats').after(d)
  const [start, download] = d.querySelectorAll('button'),
    label = d.lastChild
  let samples = null,
    from,
    report
  const frustum = new Frustum(),
    matrix = new Matrix4(),
    v = new Vector3()
  start.onclick = () => {
    samples = []
    from = null
    start.disabled = true
    download.disabled = true
    label.textContent = 'Midiendo · mantén esta vista activa'
  }
  download.onclick = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
    )
    a.download = 'Placilla-1891-V0.8.1-GPU.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  return (now, sim, anim, draw, paused) => {
    if (!samples) return
    if (from == null) {
      from = now
      return
    }
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
    )
    const count = c.jobs.filter(
      (j) =>
        j.a.root.visible &&
        frustum.containsPoint(v.set(j.a.u, j.a.root.position.y + 0.9, j.a.v)),
    ).length
    const { calls, triangles } = renderer.info.render
    samples.push({
      elapsedMs: now - from,
      simulationMs: sim - anim,
      animationMs: anim,
      renderSubmitMs: draw,
      drawCalls: calls,
      triangles,
      visibleCenters: count,
      paused,
    })
    label.textContent =
      'Muestra ' +
      samples.length +
      ' · ' +
      ((now - from) / 1000).toFixed(1) +
      ' s'
    if (now - from < 15000) return
    const gl = renderer.getContext(),
      ext = gl.getExtension('WEBGL_debug_renderer_info'),
      n = samples.length
    const avg = (k) => samples.reduce((s, x) => s + x[k], 0) / n
    report = {
      build: '0.8.1',
      resolution: [gl.drawingBufferWidth, gl.drawingBufferHeight],
      shadows: renderer.shadowMap.enabled,
      antialias: gl.getContextAttributes().antialias,
      renderer: gl.getParameter(
        ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER,
      ),
      durationMs: now - from,
      active: c.jobs.length,
      visibleCenters: avg('visibleCenters'),
      fps: (1000 * n) / (now - from),
      frameMs: (now - from) / n,
      drawCalls: avg('drawCalls'),
      triangles: avg('triangles'),
      animationMs: avg('animationMs'),
      simulationMs: avg('simulationMs'),
      renderSubmitMs: avg('renderSubmitMs'),
      samples,
    }
    label.textContent =
      report.fps.toFixed(2) +
      ' FPS · ' +
      report.frameMs.toFixed(2) +
      ' ms · ' +
      Math.round(report.triangles) +
      ' triángulos'
    start.disabled = download.disabled = false
    samples = null
  }
}
