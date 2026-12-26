function territoryChecks() {
  const nav = world.navigation
  let flightSamples = 0,
    stopsSeen = 0,
    types = {},
    samples = 0,
    maxGap = 0,
    errors = [],
    elevation = 0,
    jumps = 0
  for (const obstacle of nav.obstacles) {
    if (obstacle.enabled && !obstacle.enabled()) continue
    const [u, v, w, type] = obstacle
    types[type] = (types[type] || 0) + 1
    if (nav.clear(u, v, 0.01)) throw Error('Obstáculo no indexado ' + type)
  }
  // Independent ray crossings of the actual terrain triangle mesh.
  const ground = scene.children.find(
    (o) => o.geometry?.attributes.position?.count === 241 * 241,
  )
  if (!ground) throw Error('No ground')
  const ray = new T.Raycaster(),
    downward = new T.Vector3(0, -1, 0)
  ground.updateMatrixWorld()
  function surface(u, v) {
    ray.set(new T.Vector3(u, 100, v), downward)
    const hit = ray.intersectObject(ground, false)[0]
    if (!hit) throw Error('Sin suelo')
    return hit.point.y
  }
  for (let i = 0; i < 4; i++) {
    let [u, v, label] = stops[i]
    x = u
    z = v + (i === 3 ? 1.2 : 0)
    if (!nav.clear(x, z, 0.24)) throw Error('Parada bloqueada ' + label)
    tick(0.05)
    interact()
    if (
      page !== 'station' ||
      !document.querySelector('#panel').innerText.includes(label)
    )
      throw Error('Parada ' + label)
    stopsSeen++
    resume()
  }
  let a = [47, 32],
    startHeight = h(...a)
  for (let j = 0; j < 14; j++) {
    a = nav.move(...a, -0.16, 0.08)
    elevation = Math.max(elevation, Math.abs(h(...a) - startHeight))
  }
  if (elevation < 0.05) throw Error('Movimiento irregular')
  for (let p of [[47, 32], [-37, 3], [0, 17], [-22, 22], a, [26.4, -16.35]]) {
    const diff = Math.abs(surface(...p) - h(...p))
    if (diff > 0.001) throw Error('Malla no coincide con altura ' + diff)
  }
  // A lone agent steers past a real trunk and gains ground.
  let avoided = false
  for (let [u, v, w, type] of nav.obstacles) {
    if (
      type !== 'árbol' ||
      Math.abs(u) > 55 ||
      Math.abs(v) > 55 ||
      !nav.clear(u - w - 1, v)
    )
      continue
    let actor = { u: u - w - 1, v, present: true },
      safe = true
    for (let j = 0; j < 90; j++) {
      nav.steer(actor, [], Math.atan2(u + w + 1 - actor.u, v - actor.v), 0.072)
      if (!nav.clear(actor.u, actor.v, 0.24)) safe = false
    }
    if (safe && actor.u > u + w + 0.35) {
      avoided = true
      break
    }
  }
  if (!avoided) throw Error('No consiguió rodear tronco')
  home()
  role = 0
  start(false)
  $('panel').querySelector('button').click()
  const previous = actors.map((a) => [a.u, a.v])
  for (let f = 0; f < 350; f++) {
    if (f === 90) {
      advance(1)
      advance(2)
    }
    if (f === 135) decide('help')
    tick(0.06)
    for (let a of actors) {
      if (!a.present) continue
      samples++
      const step = Math.hypot(a.u - previous[a.id][0], a.v - previous[a.id][1])
      if (step > 0.24) jumps++
      previous[a.id] = [a.u, a.v]
      if (!nav.clear(a.u, a.v, 0.16) && errors.length < 5)
        errors.push([a.id, f, a.u, a.v])
      if (f === 112 || f === 345) {
        const c = a.contact
        if (c.flight && c.gap >= 0 && c.gap < 0.2) {
          flightSamples++
          continue
        }
        maxGap = Math.max(maxGap, Math.abs(surface(c.x, c.z) - c.y))
      }
    }
  }
  if (errors.length || jumps || maxGap > 0.002)
    throw Error(JSON.stringify({ errors, jumps, maxGap }))
  const reached = []
  const queue = [[0, 17, 0]],
    seen = new Set(['0,17'])
  for (let n = 0; n < queue.length; n++) {
    const [a, b, cost] = queue[n]
    for (let [u, v, n] of stops)
      if (
        Math.hypot(a - u, b - v) < 2.7 &&
        !reached.some((row) => row.name === n)
      )
        reached.push({ name: n, steps: cost })
    if (reached.length === 4) break
    for (let [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const key = [a + dx, b + dz].join(',')
      if (seen.has(key)) continue
      let [X, Z] = nav.move(a, b, dx, dz)
      if (Math.hypot(X - a - dx, Z - b - dz) > 0.001) continue
      seen.add(key)
      queue.push([X, Z, cost + 1])
    }
  }
  if (reached.length !== 4) throw Error('Ruta interrumpida')
  return {
    reached,
    stopsSeen,
    types,
    samples,
    jumps,
    maxGap,
    flightSamples,
    elevation,
    avoided,
  }
}
