import { h, gradient } from './Ground'
// Rejilla estática. Cada círculo se indexa en todas las celdas que toca.
export function createNavigation(size = 3) {
  const cells = new Map(),
    obstacles = []
  const cell = (v) => Math.floor(v / size)
  const key = (i, j) => i * 65536 + j
  function block(x, z, r, kind = 'objeto', enabled, height) {
    const o = [x, z, r, kind]
    o.enabled = enabled
    o.height =
      height ?? (kind === 'campamento' ? 1.02 : kind === 'roca' ? 1.2 : 3)
    obstacles.push(o)
    for (let i = cell(x - r); i <= cell(x + r); i++)
      for (let j = cell(z - r); j <= cell(z + r); j++) {
        let k = key(i, j)
        if (!cells.has(k)) cells.set(k, [])
        cells.get(k).push(o)
      }
  }
  let checks = 0,
    transient = null
  function temporary(p, r, enabled) {
    transient = p ? { p, r, enabled } : null
  }
  function clear(x, z, r = 0.25) {
    if (
      transient &&
      transient.enabled() &&
      Math.hypot(x - transient.p[0], z - transient.p[1]) < transient.r + r
    )
      return false
    for (let i = cell(x - r); i <= cell(x + r); i++)
      for (let j = cell(z - r); j <= cell(z + r); j++) {
        let bucket = cells.get(key(i, j))
        if (!bucket) continue
        for (const o of bucket) {
          if (o.enabled && !o.enabled()) continue
          const [u, v, w] = o
          checks++
          if ((x - u) ** 2 + (z - v) ** 2 < (w + r) ** 2) return false
        }
      }
    return true
  }
  function passable(x, z, u, v, r = 0.24) {
    if (!clear(u, v, r)) return false
    const d = Math.hypot(u - x, v - z)
    return (
      d < 0.00001 ||
      Math.abs(h(x, z) - h(u, v)) <= 0.81 * d + 0.003 ||
      gradient(u, v) < gradient(x, z)
    )
  }
  function move(x, z, dx, dz) {
    let n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.13))
    for (let k = 0; k < n; k++) {
      let X = Math.max(-59, Math.min(59, x + dx / n)),
        Z = Math.max(-59, Math.min(59, z + dz / n))
      if (passable(x, z, X, z, 0.25)) x = X
      if (passable(x, z, x, Z, 0.25)) z = Z
    }
    return [x, z]
  }
  function steer(a, actors, angle, step) {
    for (const offset of [0, 0.7, -0.7, 1.45, -1.45]) {
      let v = angle + offset,
        u = a.u + Math.sin(v) * step,
        z = a.v + Math.cos(v) * step
      if (
        passable(a.u, a.v, u, z, 0.24) &&
        passable(a.u, a.v, (a.u + u) / 2, (a.v + z) / 2, 0.24) &&
        !actors.some(
          (b) =>
            b !== a && b.present && (b.u - u) ** 2 + (b.v - z) ** 2 < 0.3025,
        )
      ) {
        a.u = u
        a.v = z
        a.heading = v
        return true
      }
    }
    return false
  }
  return {
    occludes(x, z, Y) {
      if (
        transient &&
        transient.enabled() &&
        Math.abs(x - transient.p[0]) <= 0.46 &&
        Math.abs(z - transient.p[1]) <= 0.46 &&
        Y < h(...transient.p) + 2
      )
        return true
      return cells
        .get(key(cell(x), cell(z)))
        ?.some(
          (o) =>
            (x - o[0]) ** 2 + (z - o[1]) ** 2 < o[2] ** 2 &&
            (!o.enabled || o.enabled()) &&
            Y < h(o[0], o[1]) + o.height,
        )
    },
    temporary,
    passable,
    clear,
    block,
    move,
    steer,
    obstacles,
    checks: () => checks,
  }
}

// A* in local world coordinates. Test the final short segment too.
export function route(nav, start, end, avoid = [], limit = 1050) {
  const valid = (x, z) =>
    Math.max(Math.abs(x), Math.abs(z)) < 59 &&
    nav.clear(x, z, 0.221) &&
    !avoid.some((p) => (p[0] - x) ** 2 + (p[1] - z) ** 2 < 0.48 ** 2)
  const line = (a, b) => {
    let [x, z] = a,
      n = Math.ceil(Math.hypot(x - b[0], z - b[1]) / 0.16)
    for (let i = 1; i <= n; i++) {
      let u = a[0] + ((b[0] - a[0]) * i) / n,
        v = a[1] + ((b[1] - a[1]) * i) / n
      if (!valid(u, v) || Math.abs(h(u, v) - h(x, z)) > 0.125) return false
      x = u
      z = v
    }
    return true
  }
  if (!valid(...end)) return null
  if (line(start, end)) return [end]
  const open = [],
    cost = new Map()
  function insert(i, j, parent) {
    const key = i * 10000 + j,
      p = [start[0] + i * 0.45, start[1] + j * 0.45],
      g = parent ? parent.g + Math.hypot(i - parent.i, j - parent.j) * 0.45 : 0
    if ((cost.get(key) ?? Infinity) <= g || (parent && !line(parent.p, p)))
      return
    cost.set(key, g)
    let d = Math.hypot(p[0] - end[0], p[1] - end[1]),
      f = g + d * 1.14,
      l = 0,
      r = open.length
    while (l < r) {
      let m = (l + r) >> 1
      if (open[m].f > f) l = m + 1
      else r = m
    }
    open.splice(l, 0, { p, i, j, g, d, f, parent, key })
  }
  insert(0, 0, null)
  while (open.length && limit-- > 0) {
    let q = open.pop()
    if (cost.get(q.key) < q.g) continue
    if (q.d < 1.6 && line(q.p, end)) {
      let path = [end]
      while (q.parent) {
        path.unshift(q.p)
        q = q.parent
      }
      return path
    }
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) if (i || j) insert(q.i + i, q.j + j, q)
  }
  return null
}
