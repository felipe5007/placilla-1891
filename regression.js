// El empaquetador de pruebas introduce esta función únicamente en el entorno de pruebas.
function regression() {
  const nav = world.navigation,
    initial = nav.checks()
  let reference = 0,
    samples = 0
  for (let a = -59; a <= 59; a += 0.75)
    for (let b = -59; b <= 59; b += 0.75) {
      const radius = samples % 2 === 0 ? 0.25 : 0.16
      let before = !nav.obstacles.some((o) => {
        if (o.enabled && !o.enabled()) return false
        const [u, v, r] = o
        reference++
        return (a - u) ** 2 + (b - v) ** 2 < (radius + r) ** 2
      })
      if (before !== nav.clear(a, b, radius))
        throw Error('Discrepancia de colisión')
      samples++
    }
  const indexed = nav.checks() - initial
  if (indexed >= reference) throw Error('Sin reducción de comprobaciones')
  if (decodeSave('{') || decodeSave('{"party":[]}'))
    throw Error('Guardado inválido aceptado')
  let remote = actors[8],
    signals = 0
  const off = events.on('behavior', () => signals++)
  low = true
  x = 58
  z = 58
  const previousClock = world.npcs.camp.time
  remote.state = 'espera'
  tick(0.08)
  if (remote.root.visible || world.npcs.camp.time <= previousClock || !signals)
    throw Error('Simulación lejana')
  off()
  const sceneCount = scene.children.length
  home()
  role = 2
  start(false)
  $('panel').querySelector('button').click()
  if (scene.children.length !== sceneCount) throw Error('Creación duplicada')
  advance(1)
  advance(2)
  injury = 99.99
  stress = 100
  x = -1
  z = -3
  tick(0.08)
  if (page !== 'end' || !$('panel').innerText.includes('conocimiento'))
    throw Error('Final por heridas')
  return {
    samples,
    reference,
    indexed,
    obstacles: nav.obstacles.length,
    signals,
    sceneCount,
  }
}
