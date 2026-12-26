import {
  offer,
  closeGroup,
  task,
  manage,
  inventory,
} from './CollectivePlanningSystem'
export { offer, closeGroup, task }
import { circles, story } from './CommunityDynamicsSystem'
import { mark } from './PersonalContinuitySystem'
const now = () => performance.now(),
  clip = (x) => Math.min(1, Math.max(0, x))
const push = (a, v, n) => {
  a.unshift(v)
  if (a.length > n) a.pop()
}
const find = (w, id) => {
  const x = w.jobs[id - w.jobs[0].id]
  return x?.id === id ? x : w.jobs.find((j) => j.id === id)
}
export function initSociety(w) {
  w.society = {
    on: true,
    off: {},
    max: 4,
    limit: 6,
    delay: 22,
    budget: 3,
    initial: w.jobs.length,
    stock: w.jobs.length,
    journal: [],
    circles: {},
    check: 0,
    archived: 0,
    serial: 0,
    groups: [],
    archive: [],
    mail: [],
    events: [],
    next: 0,
    scenario: 'Desconocidos',
    initiative: false,
  }
  w.stats.soc = {
    first: 0,
    stories: 0,
    communities: 0,
    size2: 0,
    size3: 0,
    size4: 0,
    size5: 0,
    size6: 0,
    coopMs: 0,
    communityMs: 0,
    flips: 0,
    replaced: 0,
    deferred: 0,
    voices: 0,
    stronger: 0,
    weaker: 0,
    lost: 0,
    circles: 0,
    chats: 0,
    assists: 0,
    pledges: 0,
    honored: 0,
    cancelled: 0,
    formed: 0,
    dissolved: 0,
    success: 0,
    meals: 0,
    sent: 0,
    relays: 0,
    confirmed: 0,
    stale: 0,
    informed: 0,
    socialSeconds: 0,
    relationsMs: 0,
    groupsMs: 0,
    infoMs: 0,
    talkMs: 0,
  }
  for (const j of w.jobs)
    j.psy.net = {
      edges: {},
      skill: {},
      tips: {},
      say: 0,
      inbox: {},
      next: 0,
      group: null,
      food: 0,
      pledge: null,
    }
}
const active = (w, key) => w.society?.on && !w.society.off[key]
export function record(w, j, id, type, q, kind = 'tarea', source = 'directa') {
  if (!Number.isInteger(id)) throw Error('Identificador social inválido')
  if (!active(w, 'vínculos') || id === j.id) return
  const t = now(),
    p = j.psy,
    N = p.net,
    S = w.stats.soc
  let e = N.edges[id]
  if (!e) {
    e = N.edges[id] = {
      id,
      first: w.time,
      last: w.time,
      age: w.time,
      f: 0,
      trust: 0.5,
      info: 0.5,
      affinity: 0,
      thanks: 0,
      shared: 0,
      n: 0,
      history: [],
    }
    S.first++
  }
  const k = kind === 'dato' ? 'info' : 'trust',
    old = e[k]
  e.n++
  e.last = e.age = w.time
  e.f += (0.055 + 0.048 * p.traits.sociabilidad) * (1 - e.f)
  e[k] = clip(
    old + q * (q > 0 ? 1 - old : old) * (0.45 + 0.48 * p.traits.confianza),
  )
  let other = find(w, id)?.psy
  e.compatibility = other
    ? 1 -
      (Math.abs(other.traits.sociabilidad - p.traits.sociabilidad) +
        Math.abs(other.traits.cooperación - p.traits.cooperación) +
        Math.abs(other.motives.Suministros - p.motives.Suministros)) /
        3
    : 0.5
  e.respect = clip((e.respect ?? 0.5) + q * 0.18)
  e.expectation = 0.8 * (e.expectation ?? 0.5) + 0.2 * e[k]
  e.affinity = clip(
    e.affinity + (q < 0 ? q * 0.18 : q * (e.compatibility - 0.48) * 0.55),
  )
  if (q < 0) e.caution = w.time + 35
  if (q > 0 && old < 0.47 && e[k] >= 0.47)
    story(w, 'Confianza recuperada', [j.id, id], type, source)
  if (type === 'Ayuda recibida') {
    e.thanks += 0.32 * (1 - e.thanks)
    S.assists++
  }
  if (type === 'Servicio prestado') e.thanks *= 0.55
  if (type === 'Encargo conjunto') e.shared++
  if (e[k] > old) S.stronger++
  if (e[k] < old) S.weaker++
  let item = {
    at: w.time,
    from: j.id,
    to: id,
    type,
    source,
    kind,
    before: old,
    after: e[k],
    f: e.f,
  }
  push(e.history, item, 16)
  push(w.society.events, item, 120)
  mark(j, w, 'Relación', type + ' · ' + (find(w, id)?.name || 'viajero'))
  S.relationsMs += now() - t
  return e
}
export function preference(j, id, w) {
  if (!active(w, 'vínculos')) return 0
  let e = j.psy.net.edges[id]
  return e?.n
    ? 0.045 * e.f +
        0.13 * (e.trust - 0.5) +
        0.04 * e.affinity +
        Math.min(0.024, e.shared * 0.005) +
        0.025 * ((e.respect ?? 0.5) - 0.5) -
        (e.caution > w.time ? 0.03 : 0) +
        (active(w, 'reciprocidad') ? 0.13 * e.thanks : 0)
    : 0
}
export function socialScore(j, w, goal, peer, resource) {
  if (!w.society?.on) return 0
  let net = j.psy.net,
    a = 0
  if (goal === 'Conversar') a += preference(j, peer, w)
  if (goal === 'Auxilio')
    a +=
      preference(j, w.events.find((x) => x.id === peer)?.from, w) +
      0.04 * j.psy.traits.empatía
  if (
    active(w, 'grupos') &&
    net.group &&
    net.ready &&
    net.role === goal &&
    !net.done
  )
    a +=
      j.n.sed > 0.92 || j.n.cansancio > 0.95
        ? 0.01
        : j.known[resource]?.available
          ? 0.19 + 0.07 * j.psy.traits.responsabilidad
          : 0.025
  let m = net.inbox[resource]
  if (active(w, 'información') && m && m.until > w.time)
    a += 0.065 * (m.available ? 1 : -1) * m.certainty
  return a
}
export function transmit(w, a, b, id, tip = null, utility = null) {
  if (!active(w, 'información') || !a || !b || a === b) return
  let t = now(),
    k = tip?.fact || a.known[id],
    prev = b.known[id],
    net = b.psy.net,
    root = tip || (k?.source != null ? a.psy.net.inbox[id] : null)
  if (
    (root && w.time - root.at < 1.5) ||
    !k ||
    k.at < 0 ||
    w.time - k.at > 65 ||
    (prev && prev.at + 12 >= k.at) ||
    (k.source != null && (!root || k.message !== root.id)) ||
    (root && (root.path.includes(b.id) || root.path.length >= 4))
  )
    return
  let trust = net.edges[a.id]?.info ?? 0.5
  let certainty = (root?.certainty ?? 0.98) * (0.55 + 0.42 * trust)
  if (certainty < 0.22 || trust < 0.2) return
  let m = {
    id: ++w.society.serial,
    resource: +id,
    from: a.id,
    to: b.id,
    at: w.time,
    observed: k.at,
    until: k.at + 65,
    available: k.available,
    disabled: !!k.disabled,
    certainty,
    parent: root?.id ?? null,
    path: [...(root?.path || [a.id]), b.id],
    source: root ? 'referida' : 'observación del emisor',
    status: 'provisional',
    uses: 0,
    utility,
    trail: [
      ...(root?.trail || []),
      { at: w.time, from: a.id, to: b.id, certainty },
    ],
    previous: prev?.at ?? null,
  }
  b.known[id] = { ...k, source: a.id, retry: 0, message: m.id }
  net.inbox[id] = m
  net.tips[id] = { ...m, fact: { ...b.known[id] }, forwarded: false }
  if (tip) tip.forwarded = true
  w.observer?.('mensaje', m)
  if (root)
    story(
      w,
      'Reenvío',
      m.path,
      w.stations[id].name + ' · ' + m.path.length + ' personas',
      m.id,
      2,
    )
  push(w.society.mail, m, 128)
  w.stats.soc.sent++
  if (root) w.stats.soc.relays++
  mark(
    b,
    w,
    'Noticia',
    '#' + m.id + ' · ' + a.name + ' · ' + w.stations[id].name,
  )
  w.stats.soc.infoMs += now() - t
  return m
}
function sync(w, m) {
  const copy = w.society.mail.find((x) => x.id === m.id)
  if (copy && m !== copy) Object.assign(copy, m)
}
export function verify(w, j, id, observed) {
  let m = j.psy.net.inbox[id]
  if (!m) return
  const t = now(),
    ok = observed.disabled === m.disabled && m.available === observed.available
  m.checked = w.time
  m.status = ok ? 'confirmada' : 'discrepancia'
  w.stats.soc[ok ? 'confirmed' : 'stale']++
  record(
    w,
    j,
    m.from,
    ok ? 'Dato confirmado' : 'Dato discrepante',
    ok
      ? 0.15 * m.certainty
      : (w.time - m.observed > 22 ? -0.015 : -0.095) * m.certainty,
    'dato',
    '#' + m.id,
  )
  sync(w, m)
  if (!ok) delete j.psy.net.tips[id]
  delete j.psy.net.inbox[id]
  w.stats.soc.infoMs += now() - t
}
export function chose(w, j, row) {
  const m = j.psy.net.inbox[row.resource]
  if (
    !m ||
    m.until < w.time ||
    !active(w, 'información') ||
    j.known[row.resource]?.message !== m.id
  )
    return
  m.uses++
  m.lastChoice = {
    at: w.time,
    uid: j.uid,
    key: row.key,
    bonus: 0.065 * (m.available ? 1 : -1) * m.certainty,
    flip: false,
  }
  // Compare the same ranking without the explicit message bonus only.
  m.lastChoice.flip = j.scores.some(
    (r) =>
      r.key !== row.key &&
      r.score > row.score - 0.065 * (m.available ? 1 : -1) * m.certainty,
  )
  sync(w, m)
  if (m.lastChoice.flip) {
    w.stats.soc.flips++
    story(w, 'Cambio de prioridad', m.path, row.key, m.id, 3)
  }
  w.observer?.('elección', m)
  w.stats.soc.informed++
  mark(j, w, 'Noticia usada', '#' + m.id + ' · ' + row.key)
}
const places = [
  'el banco',
  'el bebedero',
  'el puesto de suministros',
  '',
  '',
  'la fogata',
  'la puerta',
  'la silla',
  'el barril',
  'el bebedero del norte',
]
function report(m) {
  return (
    (m.parent ? 'Me dijeron que ' : 'Vi que ') +
    places[m.resource] +
    (m.available ? ' estaba libre.' : ' no estaba libre.')
  )
}
export function meet(w, a, b, brief = false) {
  if (!w.society.on) return 0
  let t = now(),
    s = w.stats.soc,
    count = 0
  s.chats++
  for (let [x, y] of [
    [a, b],
    [b, a],
  ]) {
    record(
      w,
      x,
      y.id,
      brief ? 'Charla en fila' : 'Conversación',
      brief ? 0.04 : 0.085,
    )
    const keys = Object.keys(x.known).sort(
      (i, k) => x.known[k].at - x.known[i].at,
    )
    for (let id of keys) {
      if (transmit(w, x, y, id)) {
        count++
        break
      }
    }
  }
  let group = offer(w, a, b)
  if (brief || group || count) {
    let m = count ? w.society.mail[0] : null
    if (m && m.from === b.id) [a, b] = [b, a]
    if (count === 2) {
      const previous = w.society.mail[1]
      w.transcript.push({
        speaker: b.id,
        listener: a.id,
        text: b.name + ' · ' + report(previous),
        at: w.time,
      })
    }
    const text =
      a.name +
      ' · ' +
      (m ? report(m) : 'Buenos días, ' + b.name.split(' ')[0] + '.') +
      (group
        ? ' Trabajemos juntos. Me encargo de ' +
          a.psy.net.role.toLowerCase() +
          '.'
        : '')
    w.transcript.push({ speaker: a.id, listener: b.id, text, at: w.time })
    w.caption = text
    w.until = w.time + 2.5
    w.speaker = [a.a.u, a.a.v]
  }
  if (brief && count && active(w, 'tertulias')) {
    const third = a.senses.people
      .map((id) => find(w, id))
      .find(
        (x) =>
          x &&
          x !== b &&
          x.stage === 'queue' &&
          !x.path.length &&
          x.psy.net.next <= w.time &&
          x.n.social > 0.4 &&
          Math.hypot(x.a.u - a.a.u, x.a.v - a.a.v) < 1.65,
      )
    const sent = w.society.mail[0]
    if (third && sent.from === a.id && transmit(w, a, third, sent.resource)) {
      count++
      s.circles++
      third.psy.net.next = w.time + 35
      const text =
        third.name +
        ' · Gracias, ' +
        a.name.split(' ')[0] +
        '. Me servirán esas señas.'
      w.transcript.push({
        at: w.time,
        speaker: third.id,
        listener: a.id,
        text,
        others: [b.id],
      })
      w.caption += '  /  ' + text
      record(w, third, a.id, 'Tertulia', 0.05)
      record(w, a, third.id, 'Tertulia', 0.04)
      third.psy.net.attend = { id: a.id, until: w.time + 1.6 }
    }
  }
  s.talkMs += now() - t
  return count
}
export function relation(e) {
  return !e
    ? 'Desconocidos'
    : Math.min(e.trust, e.info) < 0.36
      ? 'En tensión'
      : e.f < 0.06
        ? 'Distantes'
        : e.shared >= 3 && e.affinity > 0.45 && e.f > 0.58
          ? 'Amistad modelada'
          : e.trust > 0.76
            ? 'De confianza'
            : e.shared >= 2
              ? 'Colaboradores habituales'
              : e.shared
                ? 'Colaboradores'
                : 'Conocidos'
}
// A receiver can decline redundant evidence. Offers use visible context only.
function communicate(w, j) {
  const n = j.psy.net,
    u = w.society
  if (
    n.say > w.time ||
    j.peer ||
    j.stage === 'carry' ||
    !j.senses.people.length
  )
    return
  let peers = []
  for (let id of j.senses.people) {
    let b = find(w, id)
    if (
      !b ||
      Math.abs(b.a.u - j.a.u) >= 2.6 ||
      Math.abs(b.a.v - j.a.v) >= 2.6 ||
      b.peer ||
      b.stage === 'carry' ||
      b.psy.net.hear > w.time ||
      w.time - j.people[id].at > 1
    )
      continue
    let d = Math.hypot(b.a.u - j.a.u, b.a.v - j.a.v)
    if (d < 2.6) peers.push([b, d, preference(j, b.id, w)])
  }
  if (!peers.length) return
  let options = [],
    candidates = 0
  for (let id in j.known) {
    let k = j.known[id],
      tip = n.tips[id]
    if (
      tip &&
      (tip.until < w.time ||
        tip.forwarded ||
        tip.path.length >= 4 ||
        w.time - tip.at < 2)
    )
      tip = null
    if (!tip && (k.at < 0 || k.source != null || w.time - k.at > 16)) continue
    for (let [b, d, bias] of peers) {
      if (tip?.path.includes(b.id)) continue
      let same = n.group && n.group === b.psy.net.group,
        waiting = b.stage === 'queue'
      let relevance =
        (same ? 0.28 : 0) +
        (waiting ? 0.13 : 0) +
        (+id === 1 ? 0.16 : 0) +
        (k.disabled ? 0.25 : 0) +
        (tip ? 0.21 : 0)
      let value =
        relevance +
        0.19 * j.psy.traits.cooperación +
        0.14 * j.psy.traits.sociabilidad +
        bias -
        d * 0.07 -
        0.14 * j.n.cansancio
      if (value > 0.36) {
        candidates++
        // Apply the recipient freshness filter before sorting. It changes no sender utility.
        if (!b.known[id] || b.known[id].at + 12 < (tip?.fact || k).at)
          options.push({ b, id, tip, value, relevance })
      }
    }
  }
  for (let o of options.sort((a, b) => b.value - a.value)) {
    let m = transmit(w, j, o.b, o.id, o.tip, {
      value: o.value,
      relevance: o.relevance,
      candidates,
    })
    if (!m) continue
    n.say = w.time + u.delay
    o.b.psy.net.hear = w.time + 8
    w.stats.soc.voices++
    let text = j.name + ' · ' + o.b.name.split(' ')[0] + ', ' + report(m)
    w.transcript.push({ at: w.time, speaker: j.id, listener: o.b.id, text })
    w.caption = text
    w.until = w.time + 2.5
    w.speaker = [j.a.u, j.a.v]
    o.b.psy.net.attend = { id: j.id, until: w.time + 1.6 }
    break
  }
}
export function tickSocial(w) {
  let u = w.society
  if (!u.on || w.time < u.next) return
  u.next = w.time + u.budget
  let t = now()
  manage(w)
  if (w.transcript.length > 1024)
    u.archived += w.transcript.splice(0, w.transcript.length - 900).length
  w.stats.soc.groupsMs += now() - t
  t = now()
  circles(w)
  w.stats.soc.communityMs += now() - t
  t = now()
  if (!u.off.información) for (let j of w.jobs) communicate(w, j)
  w.stats.soc.infoMs += now() - t
  t = now()
  for (let j of w.jobs) {
    let n = j.psy.net
    for (let id in n.inbox) {
      let m = n.inbox[id]
      if (w.time > m.until || j.known[id]?.message !== m.id) {
        m.status = w.time > m.until ? 'vencida' : 'reemplazada'
        if (m.status === 'vencida') w.stats.soc.stale++
        sync(w, m)
        delete n.inbox[id]
        if (j.known[id]?.message === m.id && j.ticket?.resource != id) {
          delete j.known[id]
          delete j.psy.beliefs[id]
        }
      }
    }
    if (n.pledge && w.time > n.pledge) {
      n.pledge = null
      mark(j, w, 'Vencido', 'Aviso del viajero')
    }
    for (let id in n.tips) if (n.tips[id].until < w.time) delete n.tips[id]
    if (w.time < (n.review || 0)) continue
    n.review = w.time + 45
    for (let id in n.edges) {
      let e = n.edges[id],
        dt = w.time - e.age
      if (dt < 45) continue
      e.age = w.time
      let z = Math.exp(-dt / (700 + Math.min(10, e.shared) * 90))
      e.f *= z
      e.affinity *= z
      e.thanks *= z
      e.info = 0.5 + (e.info - 0.5) * z
      e.trust = 0.5 + (e.trust - 0.5) * z
      if (e.f < 0.012 && w.time - e.last > 900) {
        delete n.edges[id]
        w.stats.soc.lost++
      }
    }
  }
  w.stats.soc.relationsMs += now() - t
}
export function validSociety(d) {
  const u = d.society,
    ids = new Set(d.jobs.map((j) => j.id)),
    person = (id) => id === -1 || ids.has(id)
  if (
    !u ||
    ids.size !== d.jobs.length ||
    new Set(u.groups.map((g) => g.id)).size !== u.groups.length ||
    u.mail.some(
      (m) =>
        !person(m.from) ||
        !person(m.to) ||
        !d.stations[m.resource] ||
        !m.path.every(person),
    )
  )
    return false
  if (
    u.archive.length > 32 ||
    u.events.length > 120 ||
    u.mail.length > 128 ||
    new Set(u.mail.map((m) => m.id)).size !== u.mail.length ||
    u.events.some((e) => !person(e.from) || !person(e.to))
  )
    return false
  for (let g of [...u.groups, ...u.archive])
    if (
      !g.members.every((id) => id === null || ids.has(id)) ||
      Object.entries(g.done).some(
        ([id, v]) =>
          !g.members.includes(+id) ||
          !d.stations[v.resource] ||
          v.role !== g.roles[g.members.indexOf(+id)],
      )
    )
      return false
  for (let g of u.groups)
    if (
      g.members.length < 2 ||
      g.members.length > 6 ||
      g.members.length !== g.roles.length ||
      g.deps.length !== g.members.length ||
      new Set(g.members.filter((x) => x != null)).size !==
        g.members.filter((x) => x != null).length ||
      !g.members.includes(g.leader) ||
      g.members.some(
        (id, i) =>
          id != null &&
          !d.jobs.some(
            (j) =>
              j.id === id &&
              j.psy.net.group === g.id &&
              j.psy.net.role === g.roles[i] &&
              j.psy.net.done === !!g.done[id],
          ),
      )
    )
      return false
  if (
    !Number.isInteger(u.stock) ||
    !Number.isInteger(d.stats.soc.meals) ||
    d.stats.soc.meals < 0 ||
    u.max < 2 ||
    u.max > 6 ||
    u.budget < 1 ||
    u.budget > 9 ||
    u.journal.some((e) => !e.ids.every(person)) ||
    u.mail.some(
      (m) =>
        m.path.length > 4 ||
        m.path.at(-1) !== m.to ||
        m.path.at(-2) !== m.from ||
        new Set(m.path).size !== m.path.length ||
        m.trail.length !== m.path.length - 1 ||
        m.trail.some((t, i) => t.from !== m.path[i] || t.to !== m.path[i + 1]),
    ) ||
    u.groups.some(
      (g) =>
        g.exits.some(
          (x) => !ids.has(x.id) || (x.by != null && !ids.has(x.by)),
        ) ||
        g.members.some(
          (id, i) =>
            id != null &&
            d.jobs.find((j) => j.id === id).psy.net.ready !==
              g.deps[i].every((k) => !!g.done[g.members[k]]),
        ),
    )
  )
    return false
  if (
    u.initial !== ids.size ||
    inventory(d).balance !== 0 ||
    u.stock < 0 ||
    u.journal.length > 96 ||
    Object.values(u.circles).some((a) => !a.ids.every(person)) ||
    u.groups.some(
      (g) =>
        ![0, g.members.length].includes(g.lot) ||
        g.deps.some((ds, i) =>
          ds.some(
            (k) =>
              k >= i ||
              k < 0 ||
              (g.done[g.members[i]] && !g.done[g.members[k]]),
          ),
        ),
    )
  )
    return false
  return d.jobs.every((j) => {
    let n = j.psy.net
    return (
      Number.isInteger(n.food) &&
      n.food >= 0 &&
      Object.values(n.tips).every(
        (m) => m.path.every(person) && m.to === j.id && d.stations[m.resource],
      ) &&
      (!n.group ||
        u.groups.some((g) => g.id === n.group && g.members.includes(j.id))) &&
      Object.entries(n.edges).every(
        ([k, e]) =>
          +k === e.id &&
          person(e.id) &&
          e.id !== j.id &&
          [e.f, e.info, e.trust, e.thanks].every((x) => x >= 0 && x <= 1),
      ) &&
      Object.values(n.inbox).every(
        (m) => m.to === j.id && person(m.from) && d.stations[m.resource],
      )
    )
  })
}
