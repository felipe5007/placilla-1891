// Recorridos por el camino despejado entre los dos puestos.
export function rescue(actors, choice, stage, dt, navigation) {
  const mateo = actors[4],
    ines = actors[1]
  function go(actor, path, speed) {
    let dest = path[actor.way]
    if (!dest) return false
    let dx = dest[0] - actor.u,
      dz = dest[1] - actor.v,
      d = Math.hypot(dx, dz)
    let step = Math.min(speed * dt, d)
    if (
      !navigation.passable(
        actor.u,
        actor.v,
        actor.u + (step * dx) / (d || 1),
        actor.v + (step * dz) / (d || 1),
        0.22,
      )
    )
      return false
    actor.u += (step * dx) / (d || 1)
    actor.v += (step * dz) / (d || 1)
    actor.heading = Math.atan2(dx, dz)
    if (d <= speed * dt) actor.way++
    return true
  }
  mateo.routed = ines.routed = false
  if (choice === 'help') {
    mateo.routed = true
    mateo.walk = go(
      mateo,
      [
        [-0.55, -4.8],
        [0.4, -9],
        [1.1, -13.2],
        [1.73, -15.3],
      ],
      1.24,
    )
  } else if (choice === 'call' && stage === 4) {
    ines.routed = true
    ines.walk = go(
      ines,
      [
        [0.15, -8],
        [-0.4, -5],
        [-1.32, -3.43],
      ],
      2.1,
    )
  }
}
