import { socialScore } from './HumanSocialSystem'
import { influence } from './HumanPsychologySystem'
import { pos, dist } from './PerceptionSystem'
import { clothes } from './Identity'
export const keys = [
  'sed',
  'hambre',
  'cansancio',
  'descanso',
  'bienestar',
  'social',
  'seguridad',
  'actividad',
  'deber',
]
const clamp = (x) => Math.min(1, Math.max(x, 0))
export function mind(a) {
  let seed = a.p.seed,
    rand = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  let traits = {
    fatiga: 0.7 + 0.6 * rand(),
    recupera: 0.8 + 0.4 * rand(),
    curiosidad: rand(),
    afinidad: rand(),
    ritmo: 0.76 + 0.42 * rand(),
    espera: 1.5 + rand() * 3,
    trabajo: rand(),
    reposo: rand(),
  }
  let n = Object.fromEntries(keys.map((k) => [k, 0.12 + rand() * 0.68]))
  n.seguridad = 0.04
  n.bienestar = 0.88
  return {
    id: a.id,
    a,
    name:
      ['Rosa', 'Inés', 'Tomás', 'Eusebio', 'Mateo'][a.id] ||
      'Soldado ' + (a.id + 1),
    role: clothes[a.p.cloth],
    traits,
    n,
    people: {},
    known: {},
    visited: [],
    heard: [],
    obstacles: [],
    history: [],
    scores: [],
    stage: 'idle',
    next: 0,
    scan: 0,
    hold: 0,
    cool: {},
    path: [],
    replans: 0,
    focus: null,
    senses: { seen: [], people: [], signals: [] },
    eye: 1.6,
    look: 0,
    range: 14,
    age: 0,
    elapsed: 0,
    last: 'Disponible',
    count: 0,
    angle: rand() * 6.28,
  }
}
export function evolve(j, dt) {
  const { n, traits: t, a } = j,
    work = j.stage === 'carry'
  n.sed += dt * (0.009 + (a.moving ? 0.009 : 0))
  n.hambre += dt * 0.004
  n.cansancio += dt * t.fatiga * (work ? 0.044 : a.moving ? 0.017 : 0.002)
  n.descanso += dt * (0.004 + n.cansancio * 0.009)
  n.social += dt * 0.012 * (0.55 + t.afinidad)
  n.actividad += dt * (a.moving ? -0.021 : 0.011 * t.ritmo)
  n.deber += dt * (0.005 + 0.009 * t.trabajo)
  n.seguridad +=
    dt * (j.senses.signals.some((e) => e.type === 'Humo') ? 0.24 : -0.046)
  n.bienestar += dt * (0.004 - 0.005 * (n.hambre + n.sed + n.cansancio))
  for (const k of keys) n[k] = clamp(n[k])
}
export function rank(j, w) {
  const { n, traits: t } = j,
    time = w.time,
    p = pos(j),
    rows = []
  const rest = 0.66 * n.cansancio + 0.34 * n.descanso
  function add(goal, value, dest, resource, peer, why) {
    let d = dest ? dist(p, dest) : 0,
      key = goal + '-' + (resource ?? peer ?? ''),
      cost = d * (0.028 + 0.012 * n.cansancio),
      penalty = (j.cool[key] || 0) > time ? 2 : 0
    let k = j.known[resource],
      wait =
        k && !k.available && time - k.at < 35
          ? Math.max(0, (k.wait || 9) - (time - k.at))
          : 0
    cost += Math.min(1.63, wait * 0.064) + (k && time - k.at > 25 ? 0.075 : 0)
    if (k?.retry > time || (k?.disabled && time - k.at < 25)) penalty += 3
    let score =
      (w.adapt?.utility?.(j.id, goal, value) ?? value) -
      cost -
      penalty +
      (j.savedGoal === goal ? 0.11 : 0)
    const ps = influence(j, w, goal, key, resource, peer)
    const social = socialScore(j, w, goal, peer, resource)
    score += ps.sum + social
    rows.push({
      ps,
      social,
      goal,
      key,
      dest,
      resource,
      peer,
      value,
      cost,
      penalty,
      score,
      why,
    })
  }
  let water = false,
    busy = false
  for (let [id, k] of Object.entries(j.known)) {
    const st = w.stations[id],
      i = st.i
    if (i === 3 || i === 4) continue
    const knownBusy = !k.available && (time - k.at < 10 || time < k.retry)
    if (i === 1) {
      water = true
      if (knownBusy) busy = true
    }
    if (k.disabled && time - k.at < 25) continue
    let dest = i === 2 && k.end ? st.dest : k.point
    if (i === 1)
      add('Agua', 1.65 * n.sed ** 2 + 0.1 * n.sed, dest, +id, null, 'sed')
    if ([0, 7, 5].includes(i))
      add(
        'Reposo',
        rest * (1.02 + 0.26 * t.reposo) +
          (1 - n.bienestar) * 0.23 -
          (i === 5 ? 0.085 : 0),
        dest,
        +id,
        null,
        'fatiga y descanso',
      )
    if (i === 2 || i === 8 || i === 6)
      add(
        i === 2 ? 'Suministros' : 'Revisión',
        n.deber * (0.72 + 0.48 * t.trabajo) +
          (i === 2 ? 0.22 - 0.39 * n.cansancio : i === 6 ? 0.03 : 0.05),
        dest,
        +id,
        null,
        'deber y esfuerzo',
      )
  }

  for (let id of j.senses.people) {
    const b = w.jobs.find((q) => q.id === id)
    if (
      b &&
      b.stage === 'idle' &&
      b.openToTalk &&
      n.sed < 0.9 &&
      n.cansancio < 0.9 &&
      dist(pos(b), p) < 5
    )
      add(
        'Conversar',
        n.social * (0.83 + t.afinidad * 0.57) + 0.09,
        pos(b),
        null,
        id,
        'contacto mutuo',
      )
  }
  for (const e of j.senses.signals)
    if (
      e.type === 'Ayuda' &&
      !w.served.has(e.id) &&
      !w.jobs.some((b) => b.goal === 'Auxilio' && b.goalRow.peer === e.id)
    )
      add('Auxilio', e.intensity * 1.95, e.point, null, e.id, 'llamada cercana')
  add('Comer', n.hambre ** 2 * 0.96, null, null, null, 'ración personal')
  add(
    'Observar',
    0.08 + 0.14 * t.curiosidad + 0.12 * (1 - n.actividad),
    null,
    null,
    null,
    'atención',
  )
  add(
    'Explorar',
    0.1 +
      n.actividad * 0.46 +
      t.curiosidad * 0.12 +
      (!water ? n.sed ** 2 * 1.1 : 0),
    null,
    null,
    null,
    !water ? 'buscar agua' : 'actividad',
  )
  if (n.seguridad > 0.45)
    add('Alejarse', n.seguridad * 1.92, null, null, null, 'seguridad')
  return rows.sort((a, b) => b.score - a.score)
}
export function outcome(j) {
  const { n, goal: g, traits: t } = j
  if (g === 'Agua') n.sed *= 0.08
  if (g === 'Comer') n.hambre *= 0.12
  if (g === 'Reposo') {
    n.cansancio *= 1 - 0.7 * t.recupera
    n.descanso *= 0.1
    n.bienestar = Math.min(1, n.bienestar + 0.22)
  }
  if (g === 'Conversar') n.social *= 0.14
  if (['Revisión', 'Suministros', 'Auxilio'].includes(g)) n.deber *= 0.1
  if (g === 'Alejarse') n.seguridad *= 0.24
  n.actividad *= g === 'Explorar' ? 0.15 : 0.79
}
