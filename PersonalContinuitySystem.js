export const factors = [
  'rasgos',
  'temperamento',
  'episodio',
  'emoción',
  'ánimo',
  'preferencias',
  'motivo',
]
export function mark(j, w, type, detail, id = j.uid) {
  let p = j.psy
  p.timeline.unshift({ at: w.time, type, detail, id })
  if (p.timeline.length > 80) p.timeline.pop()
}
export function establish(p) {
  const duty = p.bio.manual ? 'Suministros' : p.bio.care ? 'Reposo' : 'Revisión'
  Object.assign(p, {
    timeline: [],
    groups: {},
    habits: {},
    lost: [],
    threads: {},
    archive: [],
    off: {},
    project: {
      duty,
      steps:
        duty === 'Reposo'
          ? ['Reposo', 'Revisión']
          : ['Revisión', 'Suministros'],
      done: [],
      cycles: 0,
      ready: 0,
    },
    pending: 0,
  })
}
export function remember(j, w, e) {
  const p = j.psy,
    k = [e.key || e.goal, e.cause, e.peer].join('|')
  let g = p.groups[k]
  if (!g) {
    if (Object.keys(p.groups).length >= 48)
      delete p.groups[Object.keys(p.groups)[0]]
    g = p.groups[k] = {
      n: 0,
      first: e.at,
      key: e.key,
      goal: e.goal,
      place: e.place,
      peer: e.peer,
      cause: e.cause,
    }
  }
  g.n++
  g.last = e.at
  if (g.n === 3) {
    w.stats.summaries++
    mark(j, w, 'Resumen', e.cause + ' · ' + e.goal)
  }
  if (
    g.n > 1 &&
    e.intensity < 0.45 &&
    e.peer == null &&
    e.at - (g.individual ?? g.first) < 240
  ) {
    w.stats.grouped++
    return false
  }
  g.individual = e.at
  return true
}
export function filterSignal(p, k, at, strength) {
  let h = p.habits[k]
  if (!h || at - h.at > 90 || strength > h.strength * 1.25) {
    if (!h && Object.keys(p.habits).length >= 64)
      delete p.habits[Object.keys(p.habits)[0]]
    h = p.habits[k] = { n: 0, strength }
  }
  h.n++
  h.at = at
  return Math.max(strength >= 0.8 ? 0.45 : 0.13, 1 / (1 + 0.56 * (h.n - 1)))
}
export function expire(j, w) {
  let p = j.psy
  p.plans = p.plans.filter((e) => {
    if (e.until > w.time) return true
    close(j, w, e, 'vencida')
    return false
  })
}
function close(j, w, e, result) {
  const p = j.psy
  e.status = result
  e.end = w.time
  p.archive.unshift(e)
  if (p.archive.length > 12) p.archive.pop()
  w.stats[result === 'cumplida' ? 'fulfilled' : 'dropped']++
  mark(j, w, 'Intención ' + result, e.key, e.id)
}
export function planLater(j, w, row, reason) {
  let p = j.psy
  if (
    !row ||
    ['Auxilio', 'Alejarse', 'Observar'].includes(row.goal) ||
    row.key === 'aceptar'
  )
    return
  let e = p.plans.find((a) => a.key === row.key)
  if (e) {
    e.status = 'pendiente'
    e.ready = w.time + 12
    return
  }
  if (p.plans.length >= 4) close(j, w, p.plans.pop(), 'sustituida')
  e = {
    id: 'I' + ++p.pending,
    created: w.time,
    reason,
    key: row.key,
    goal: row.goal,
    resource: row.resource,
    peer: row.peer,
    priority: 0.09 + 0.065 * p.traits.perseverancia,
    ready: w.time + 7,
    until: w.time + 180,
    status: 'pendiente',
    condition: 'alternativa conocida, disponible y sin urgencia',
  }
  p.plans.unshift(e)
  w.stats.created++
  mark(j, w, 'Intención', row.key + ' · ' + reason, e.id)
}
export function resume(j, w, row) {
  let e = j.psy.plans.find((e) => e.key === row.key)
  if (e) {
    e.status = 'en curso'
    w.stats.resumed++
    mark(j, w, 'Retoma', row.key + ' · ' + e.id)
  }
  mark(
    j,
    w,
    'Decisión',
    row.key +
      (row.ps?.memory
        ? ' · recuerdo ' +
          row.ps.memory +
          ' (' +
          row.ps.parts.episodio.toFixed(3) +
          ')'
        : ''),
  )
}
export function resolve(j, w, row, ok, why) {
  let p = j.psy,
    q = p.project
  mark(j, w, ok ? 'Completada' : 'Interrupción o fallo', row.key + ' · ' + why)
  if (!ok) return planLater(j, w, row, why)
  let e = p.plans.find((x) => x.key === row.key)
  if (e) {
    close(j, w, e, 'cumplida')
    p.plans = p.plans.filter((x) => x !== e)
  }
  if (
    w.time >= q.ready &&
    q.steps.includes(row.goal) &&
    !q.done.includes(row.goal)
  ) {
    q.done.push(row.goal)
    mark(j, w, 'Proyecto', q.done.join(' + '))
    if (q.done.length === q.steps.length) {
      q.cycles++
      q.done = []
      q.ready = w.time + 80
      w.stats.projects++
      mark(j, w, 'Proyecto terminado', q.steps.join(' + '))
    }
  }
}
export function intent(j, w, key, goal) {
  let p = j.psy,
    q = p.project,
    e = p.plans.find(
      (x) => x.key === key && x.ready <= w.time && x.until > w.time,
    )
  return (
    (j.n.sed > 0.88 || j.n.cansancio > 0.94 ? 0.25 : 1) *
    ((e?.priority || 0) +
      (q.ready <= w.time && q.steps.includes(goal) && !q.done.includes(goal)
        ? 0.052 + q.done.length * 0.03
        : 0))
  )
}
export function lesson(p, s, j, w, ok) {
  let sample = ok ? 1 : -1
  s.n++
  s.success = (s.success || 0) + Number(ok)
  s.rate = (s.success + 1) / (s.n + 2)
  s.recent = sample
  s.duration += 0.16 * (j.age - s.duration)
  s.familiarity = Math.min(1, s.n / 10)
  if (!ok) s.avoid = w.time + 18
  if (s.n >= 3 && s.n % 3 === 0) {
    let next = s.value + 0.14 * (2 * s.rate - 1 - s.value)
    if (Math.abs(next - s.value) > 0.008) {
      s.value = next
      w.stats.learning++
    }
  }
}
