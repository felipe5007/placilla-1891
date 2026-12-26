import { mark } from './PersonalContinuitySystem'
import { story } from './CommunityDynamicsSystem'
import { preference, record } from './HumanSocialSystem'
const who = (w, id) => w.jobs.find((j) => j.id === id)
const activities = [
  'Suministros',
  'Revisión',
  'Agua',
  'Reposo',
  'Revisión',
  'Agua',
]
const deps = [[], [0], [], [1], [0], [4]]
export function inventory(w) {
  const u = w.society
  let stock = {
    initial: u.initial,
    available: u.stock,
    reserved: 0,
    carried: 0,
    delivered: 0,
    personal: 0,
    consumed: w.stats.soc.meals,
  }
  for (let g of u.groups) {
    let j = who(w, g.members[0])
    stock[
      g.done[g.members[0]]
        ? 'delivered'
        : j?.stage === 'carry' && j.uid > g.after
          ? 'carried'
          : 'reserved'
    ] += g.lot
  }
  for (let j of w.jobs) stock.personal += j.psy.net.food
  stock.balance =
    stock.initial -
    stock.available -
    stock.reserved -
    stock.carried -
    stock.delivered -
    stock.personal -
    stock.consumed
  return stock
}
function aptitude(j, role) {
  const p = j.psy
  return (
    0.28 * (p.motives[role] || 0) +
    0.16 *
      (role === 'Suministros'
        ? Number(!!p.bio.manual && !!j.known[2])
        : role === 'Agua'
          ? j.n.sed
          : role === 'Reposo'
            ? j.n.cansancio
            : j.n.deber) +
    0.1 * Math.min(1, (p.net.skill[role] || 0) / 5) +
    0.1 * (j.goal === role)
  )
}
function accepts(w, j, b, role) {
  return (
    j.psy.traits.cooperación * 0.32 +
    j.psy.values.solidaridad * 0.19 +
    preference(j, b.id, w) +
    aptitude(j, role) -
    0.21 * j.n.cansancio -
    0.1 * j.n.sed
  )
}
function assign(w, g, j, i) {
  g.members[i] = j.id
  Object.assign(j.psy.net, {
    group: g.id,
    role: g.roles[i],
    done: false,
    ready: false,
  })
  mark(j, w, 'Compromiso', g.roles[i] + ' · equipo ' + g.id)
  w.stats.soc.pledges++
}
function refresh(w, g) {
  for (let [i, id] of g.members.entries())
    if (id != null) {
      let n = who(w, id).psy.net
      let ready = g.deps[i].every((k) => !!g.done[g.members[k]])
      if (ready && !n.ready) n.after = w.stats.participants
      n.ready = ready
    }
}
function available(j) {
  return j && !j.abstract && !j.psy.net.group && j.n.sed < 0.94 && j.n.cansancio < 0.93
}
export function recruit(w, g, j, host) {
  if (!available(j) || g.exits.some((x) => x.id === j.id)) return
  let slots = g.roles.map((r, i) => i).filter((i) => g.members[i] == null)
  slots.sort((a, b) => aptitude(j, g.roles[b]) - aptitude(j, g.roles[a]))
  let i = slots[0]
  if (
    i == null ||
    accepts(w, j, host, g.roles[i]) < (w.society.initiative ? 0.02 : 0.12)
  )
    return
  assign(w, g, j, i)
  refresh(w, g)
  let exit = g.exits.find((e) => e.slot === i && e.by == null)
  if (exit) {
    exit.by = j.id
    exit.filled = w.time
    w.stats.soc.replaced++
    story(
      w,
      'Relevo',
      [exit.id, j.id],
      g.roles[i] + ' · ' + exit.reason,
      g.id,
      2,
    )
  }
  return g
}
export function offer(w, a, b, explicit = false) {
  const u = w.society
  if (!u.on || u.off.grupos || !a || !b || a === b) return
  if (b.psy.net.group) [a, b] = [b, a]
  if (a.psy.net.group)
    return recruit(
      w,
      u.groups.find((g) => g.id === a.psy.net.group),
      b,
      a,
    )
  if (
    u.groups.length >= u.limit ||
    (!explicit && (!available(a) || !available(b)))
  )
    return
  if (aptitude(b, 'Suministros') > aptitude(a, 'Suministros')) [a, b] = [b, a]
  let score = accepts(w, a, b, activities[0]) + accepts(w, b, a, activities[1])
  if (!explicit && !u.initiative && score < 0.39) return
  let demand = w.jobs.filter(
    (x) => a.senses.people.includes(x.id) && available(x) && x !== b,
  ).length
  let size = Math.min(
    u.max,
    u.initiative
      ? Math.max(3, 2 + demand)
      : 2 +
          Number(score > 0.73 && demand > 0) +
          Number(score > 0.96 && demand > 1),
  )
  let lot = u.stock >= size ? size : 0
  let g = {
    id: ++u.serial,
    after: w.stats.participants,
    start: w.time,
    until: w.time + 195 + size * 18,
    leader: a.id,
    purpose: lot ? 'Abastecer la mesa' : 'Traslado y control de suministros',
    state: 'en curso',
    members: Array(size).fill(null),
    roles: activities.slice(0, size),
    deps: deps.slice(0, size),
    done: {},
    lot,
    exits: [],
  }
  u.stock -= lot
  u.groups.push(g)
  w.stats.soc.formed++
  assign(w, g, a, 0)
  assign(w, g, b, 1)
  refresh(w, g)
  return g
}
function release(j) {
  Object.assign(j.psy.net, {
    group: null,
    role: null,
    done: false,
    ready: false,
  })
}
export function leave(w, g, id, reason) {
  let i = g.members.indexOf(id)
  if (i < 0 || id == null || g.done[id]) return false
  let j = who(w, id)
  release(j)
  mark(j, w, 'Retiro', reason)
  g.members[i] = null
  g.exits.push({ slot: i, id, reason, at: w.time })
  w.stats.soc.cancelled++
  if (g.leader === id) g.leader = g.members.find((x) => x != null)
  if (g.leader == null) closeGroup(w, g, 'sin integrantes')
  else refresh(w, g)
  return true
}
export function manage(w) {
  let u = w.society
  for (let g of [...u.groups]) {
    if (w.time >= g.until) {
      closeGroup(
        w,
        g,
        g.members.includes(null) ? 'faltan integrantes' : 'plazo agotado',
      )
      continue
    }
    if (u.off.grupos) continue
    for (let id of g.members.filter((x) => x != null)) {
      let a = who(w, id)
      if (
        !g.done[id] &&
        ((a.n.cansancio > 0.985 &&
          a.goal !== 'Reposo' &&
          a.goal !== a.psy.net.role &&
          w.time - g.start > 95) ||
          (a.stage === 'approach' && a.retries >= 3))
      )
        leave(w, g, id, a.retries >= 3 ? 'ruta obstruida' : 'agotamiento')
      else if (g.members.includes(null)) {
        for (let b of a.senses.people
          .map((x) => who(w, x))
          .filter(
            (x) =>
              available(x) && Math.hypot(x.a.u - a.a.u, x.a.v - a.a.v) < 2.8,
          )
          .sort((x, y) => preference(a, y.id, w) - preference(a, x.id, w))) {
          if (recruit(w, g, b, a)) break
        }
      }
    }
  }
}
export function closeGroup(w, g, why) {
  if (!g || g.state !== 'en curso') return
  let u = w.society,
    s = w.stats.soc,
    ok = why === 'cumplido'
  if (ok && !g.members.every((id) => g.done[id])) return
  g.state = why
  g.end = w.time
  let ids = g.members.filter((id) => id != null)
  for (let id of ids) {
    let j = who(w, id),
      n = j.psy.net
    if (ok) {
      if (g.lot) n.food++
      for (let other of ids)
        if (other !== id) record(w, j, other, 'Encargo conjunto', 0.23)
      let partner = ids.find((x) => x !== id)
      record(
        w,
        j,
        partner,
        id === g.members[0] ? 'Servicio prestado' : 'Ayuda recibida',
        0.1,
      )
    } else if (!g.done[id]) s.cancelled++
    else
      for (let peer of ids)
        if (!g.done[peer]) record(w, j, peer, 'Compromiso pendiente', -0.085)
    release(j)
    mark(j, w, 'Equipo', why + ' · ' + g.id)
  }
  if (ok) {
    s.success++
    s['size' + ids.length]++
    story(
      w,
      g.purpose,
      ids,
      g.roles.join(' → ') + ' · ' + g.lot + ' raciones asignadas',
      g.id,
      ids.length,
    )
  } else u.stock += g.lot
  s.dissolved++
  u.archive.unshift(g)
  u.archive.length = Math.min(32, u.archive.length)
  u.groups = u.groups.filter((x) => x !== g)
  w.observer?.('equipo', g)
}
export function task(w, j) {
  if (!w.society.on) return
  let n = j.psy.net,
    s = w.stats.soc
  if (n.food && j.goal === 'Comer') {
    n.food--
    j.n.bienestar = Math.min(1, j.n.bienestar + 0.13)
    s.meals++
    mark(j, w, 'Comida', 'Ración compartida')
  }
  if (!n.group || n.done || j.goal !== n.role || w.society.off.grupos) return
  let t = performance.now(),
    g = w.society.groups.find((x) => x.id === n.group)
  if (!g || w.time > g.until || !n.ready || j.uid <= n.after || !j.st) {
    s.deferred++
    return
  }
  n.done = true
  g.done[j.id] = {
    at: w.time,
    uid: j.uid,
    resource: j.goalRow.resource,
    role: n.role,
    after: n.after,
  }
  n.skill[n.role] = (n.skill[n.role] || 0) + 1
  s.honored++
  refresh(w, g)
  if (g.members.every((id) => g.done[id])) closeGroup(w, g, 'cumplido')
  s.coopMs += performance.now() - t
}
