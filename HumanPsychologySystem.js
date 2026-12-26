import { record } from './HumanSocialSystem'
import {
  establish,
  mark,
  remember,
  filterSignal,
  expire,
  resolve,
  lesson,
  resume,
  intent,
  factors,
} from './PersonalContinuitySystem'
import { profile } from './BiographySystem'
const clamp = (x, l = 0, h = 1) => Math.max(l, Math.min(h, x)),
  now = () => performance.now()
const emotions =
  'calma alegría preocupación miedo tristeza frustración alivio curiosidad confianza incomodidad gratitud esperanza'.split(
    ' ',
  )
export function initP(j) {
  const p = (j.psy = {
    ...profile(j),
    mood: 0,
    body: 0,
    last: 0,
    serial: 0,
    episodes: [],
    life: [],
    plans: [],
    social: {},
    beliefs: {},
    learn: {},
    lines: [],
    trend: [],
    seen: [],
    recent: [],
    working: null,
    forgot: 0,
    retrieved: [],
    trace: [],
    em: Object.fromEntries(
      emotions.map((k, i) => [
        k,
        {
          v: i ? 0 : 0.36,
          cause: 'inicio',
          at: 0,
          decay: 0.018 + ((0.05 * i) % 0.043),
        },
      ]),
    ),
  })
  establish(p)
  j.name = p.bio.name
  if (p.bio.local) j.known[1] = { point: [-3, 22], available: true, at: -5 }
}
export function affect(
  j,
  w,
  cause,
  val,
  goal = j.goal,
  key = null,
  peer = null,
  origin = 'propia',
) {
  const t = now(),
    p = j.psy,
    T = p.temp,
    R = p.traits,
    S = w.stats
  let intensity = clamp(
    Math.abs(val) *
      (0.4 +
        T.intensidad * 0.48 +
        R.sensibilidad * 0.25 +
        T.sensibilidad * 0.18 +
        T.rapidez * 0.15 -
        T.estabilidad * 0.2) *
      (1 +
        (goal === j.goal ? 0.14 : 0) +
        0.13 * j.n.sed -
        0.1 * p.mood +
        0.1 * (p.learn[key]?.value || 0)),
  )
  S.appraisals++
  const novelty = filterSignal(
    p,
    cause + '|' + (key || ''),
    w.time,
    Math.abs(val),
  )
  intensity *= novelty
  if (val > 0) {
    p.em.frustración.v *= 1 - 0.23 * intensity
    p.em.preocupación.v *= 1 - 0.17 * intensity
  }
  function pulse(k, a) {
    if (intensity * a < 0.115) return
    let e = p.em[k]
    e.v = clamp(e.v + a * intensity * (1 - e.v))
    e.at = w.time
    e.cause = cause
    S.emotional++
  }
  if (val < 0) {
    pulse('frustración', 1 - T.tolerancia * 0.65)
    pulse('preocupación', 0.55)
    pulse('incomodidad', 0.4)
    if (/Humo|alarma/.test(cause)) pulse('miedo', 0.8 + R.prudencia * 0.3)
    if (/retirado|Fallida/.test(cause)) pulse('tristeza', 0.36)
  } else if (cause === 'Descubrimiento') pulse('curiosidad', R.curiosidad + 0.3)
  else {
    pulse('alegría', 0.55)
    pulse('alivio', goal === 'Agua' || goal === 'Reposo' ? 0.95 : 0.34)
    if (goal === 'Reposo') pulse('calma', 0.45)
    if (peer != null) pulse('confianza', 0.45)
    if (p.plans.length) pulse('esperanza', 0.4)
    if (cause === 'Ayuda recibida') pulse('gratitud', 1)
  }
  p.mood = clamp(p.mood + 0.08 * Math.sign(val) * intensity, -1, 1)
  const m = now(),
    link = p.episodes.find(
      (e) =>
        (key != null && e.key === key) || (peer != null && e.peer === peer),
    )
  let e = {
    id: j.id + '-' + ++p.serial,
    at: w.time,
    place: [j.a.u, j.a.v],
    cause,
    goal,
    key,
    peer,
    origin,
    certainty: origin === 'propia' ? 1 : 0.65,
    intensity,
    relevance: clamp(intensity + 0.13 * (peer != null) + 0.12 * (key != null)),
    result: Math.sign(val),
    access: w.time,
    hits: 0,
    link: link?.id,
  }
  if (!remember(j, w, e)) {
    S.memoryMs += now() - m
    S.psyMs += now() - t
    return
  }
  p.episodes.unshift(e)
  p.index = null
  if (e.relevance > 0.55) mark(j, w, 'Experiencia', e.id + ' · ' + cause)
  S.memories++
  if (e.relevance > 0.68 || cause === 'Ayuda recibida') {
    p.life.unshift({ ...e })
    p.life.length = Math.min(12, p.life.length)
    S.consolidated++
  }
  if (p.episodes.length > 48) {
    p.lost.unshift(p.episodes.pop().id)
    p.lost.length = Math.min(20, p.lost.length)
    p.forgot++
    S.forgotten++
  }
  if (peer != null) {
    p.social[peer] = clamp((p.social[peer] || 0) + 0.16 * val)
    S.encounters++
  }
  S.memoryMs += now() - m
  S.psyMs += now() - t
}
export function updateP(j, w) {
  let t = now(),
    p = j.psy,
    dt = w.time - p.last,
    T = p.temp,
    E = p.em
  p.last = w.time
  const duration = -dt,
    resting = j.goal === 'Reposo' && j.stage === 'use' ? 1.7 : 1,
    recovery = 0.5 + T.recuperación
  for (let k of emotions)
    if (E[k].v) E[k].v *= Math.exp(duration * E[k].decay * resting * recovery)
  p.mood +=
    (j.n.bienestar -
      0.55 -
      0.12 * j.n.cansancio -
      0.12 * w.weather.smoke -
      p.mood) *
    Math.min(1, dt / 65)
  p.body +=
    (clamp(
      0.1 * T.activación +
        0.07 * T.inquietud +
        E.miedo.v +
        0.46 * E.frustración.v +
        0.34 * E.preocupación.v -
        0.3 * E.alivio.v,
    ) -
      p.body) *
    Math.min(1, dt * (0.45 + T.rapidez))
  p.recent = j.senses.seen
  for (let s of j.senses.signals)
    if (
      ['Humo', 'Ayuda', 'alarma'].includes(s.type) &&
      !p.seen.includes(s.id)
    ) {
      w.stats.stimuli++
      p.seen.push(s.id)
      if (p.seen.length > 32) p.seen.shift()
      affect(j, w, s.type, (s.type === 'Ayuda' ? -0.25 : -0.85) * s.intensity)
    }
  for (let id in j.known) {
    const k = j.known[id]
    let b = p.beliefs[id]
    if (!b && p.recent.includes(+id))
      affect(j, w, 'Descubrimiento', 0.22, 'Explorar', 'lugar' + id)
    if (b && b.at !== k.at && k.source == null && b.origin === 'observada') {
      b.available = k.available
      b.at = k.at
      b.certainty = 0.97
    } else if (!b || b.at !== k.at)
      p.beliefs[id] = {
        at: k.at,
        available: k.available,
        origin:
          k.source != null
            ? 'comunicada por ' + k.source
            : k.at < 0
              ? 'antecedente'
              : 'observada',
        certainty: k.source != null ? 0.62 : 0.97,
      }
    else b.certainty = Math.max(0.12, b.certainty - 0.003 * dt)
  }
  if (!p.trend.length || w.time - p.trend[0].at >= 3) {
    p.trend.unshift({ at: w.time, mood: p.mood, body: p.body })
    if (p.trend.length > 60) p.trend.pop()
    let n = p.episodes.length
    let old = p.episodes
    p.episodes = p.episodes.filter(
      (e) =>
        w.time - e.access < 30 + 180 * e.relevance + Math.min(60, e.hits * 8),
    )
    p.forgot += n - p.episodes.length
    w.stats.forgotten += n - p.episodes.length
    if (n !== p.episodes.length) {
      p.index = null
      p.lost = [
        ...old.filter((e) => !p.episodes.includes(e)).map((e) => e.id),
        ...p.lost,
      ].slice(0, 20)
    }
    expire(j, w)
  }
  w.stats.psyMs += now() - t
}
function recall(p, key, id, peer, goal) {
  if (!p.index) {
    p.index = {}
    p.episodes.forEach((e, i) => {
      if (e.key) p.index[e.key] ??= i
      if (e.peer != null) p.index['person' + e.peer] ??= i
    })
  }
  return p.episodes[
    p.index[key] ??
      (goal === 'Conversar'
        ? p.index['person' + peer]
        : id != null
          ? p.index['lugar' + id]
          : undefined)
  ]
}
function traitBonus(r, goal) {
  switch (goal) {
    case 'Explorar':
      return (
        0.34 * (r.curiosidad - 0.5) +
        0.09 * (r.incertidumbre - r.familiaridad) +
        0.05 * (r.autonomía - 0.5)
      )
    case 'Conversar':
      return 0.2 * (r.sociabilidad - 0.5) + 0.06 * (r.confianza - 0.5)
    case 'Auxilio':
      return 0.18 * (r.empatía + r.cooperación - 1)
    case 'Suministros':
      return 0.1 * (r.responsabilidad - 0.5)
    case 'Alejarse':
      return 0.12 * r.prudencia
    case 'Observar':
      return 0.09 * (r.prudencia - 0.5)
    default:
      return 0
  }
}
export function influence(j, w, goal, key, id, peer) {
  let p = j.psy
  if (!p) return { sum: 0 }
  let t = now(),
    r = p.traits,
    E = p.em,
    s = p.learn[key],
    m = recall(p, key, id, peer, goal),
    belief = p.beliefs[id]
  let parts = {
    rasgos: traitBonus(r, goal),
    motivo: 0.12 * ((p.motives[goal] ?? 0.5) - 0.5),
    emoción:
      goal === 'Explorar'
        ? 0.1 * (E.curiosidad.v - E.miedo.v)
        : goal === 'Reposo'
          ? 0.09 * (p.body - E.alivio.v)
          : goal === 'Conversar'
            ? 0.06 * (E.confianza.v + E.gratitud.v - E.tristeza.v)
            : 0,
    ánimo:
      goal === 'Explorar'
        ? 0.04 * p.mood
        : goal === 'Reposo'
          ? -0.05 * p.mood
          : 0,
    temperamento: goal === 'Explorar' ? 0.045 * (p.temp.inquietud - 0.5) : 0,
    preferencias: (s?.value || 0) * 0.09 - (s?.avoid > w.time ? 0.08 : 0),
    tiempo: s ? -0.0015 * Math.min(30, s.duration) : 0,
    episodio: m?.result * m?.relevance * 0.06 || 0,
    certeza: belief ? -0.055 * (1 - belief.certainty) * r.prudencia : 0,
    encuentro: goal === 'Conversar' ? 0.09 * (p.social[peer] || 0) : 0,
    intención: intent(j, w, key, goal),
  }
  for (let k of factors) if (p.off[k]) parts[k] = 0
  if (p.off.preferencias) parts.tiempo = 0
  if (p.off.motivo) parts.intención = 0
  if (p.off.episodio) m = null
  let sum = clamp(
    parts.rasgos +
      parts.motivo +
      parts.emoción +
      parts.ánimo +
      parts.temperamento +
      parts.preferencias +
      parts.tiempo +
      parts.episodio +
      parts.certeza +
      parts.encuentro +
      parts.intención,
    -0.28,
    0.28,
  )
  w.stats.psyMs += now() - t
  return { parts, sum, memory: m?.id }
}
export function selected(j, w, row) {
  let p = j.psy
  resume(j, w, row)
  p.working = { uid: j.uid, goal: row.goal, at: w.time, key: row.key }
  let counter = j.scores.reduce(
    (a, b) =>
      b.score - (b.ps?.parts?.episodio || 0) >
      a.score - (a.ps?.parts?.episodio || 0)
        ? b
        : a,
    row,
  )
  if (counter.key !== row.key) w.stats.flips++
  p.retrieved = []
  for (let r of j.scores) {
    if (!r.ps?.memory || (r !== row && row.score - r.score > 0.15)) continue
    let e = recall(p, r.key, r.resource, r.peer, r.goal)
    if (!e) continue
    e.access = w.time
    e.hits++
    w.stats.recalls++
    p.retrieved.push(e.id)
    p.trace.unshift({
      at: w.time,
      id: e.id,
      key: r.key,
      delta: r.ps.parts.episodio,
      chosen: r === row,
      flip: counter.key !== row.key,
    })
    p.trace.length = Math.min(16, p.trace.length)
  }
  if (p.retrieved.length) w.stats.influenced++
}
export function outcomeP(j, w, result, why) {
  let p = j.psy,
    row = j.goalRow,
    ok = result === 'Completada',
    peer = j.peer?.id ?? (j.goal === 'Conversar' ? row?.peer : null)
  if (!row) return
  let s = (p.learn[row.key] ??= { value: 0, duration: 10, n: 0 })
  let v = ok ? 0.33 + Math.min(0.18, j.age / 100) : -0.55 - 0.18 * s.value
  affect(j, w, result + ' · ' + why, v, j.goal, row.key, peer)
  lesson(p, s, j, w, ok)
  p.working = null
  resolve(j, w, row, ok, why)
  if (ok && j.goal === 'Auxilio') {
    let e = w.events.find((e) => e.id === row.peer),
      b = w.jobs.find((x) => x.id === e?.from)
    if (b && Math.hypot(b.a.u - j.a.u, b.a.v - j.a.v) < 2) {
      affect(b, w, 'Ayuda recibida', 0.9, 'Auxilio', null, j.id)
      record(w, b, j.id, 'Ayuda recibida', 0.31)
      record(w, j, b.id, 'Servicio prestado', 0.12)
    }
  }
}
export { dialogue as line } from './ConversationSystem'
