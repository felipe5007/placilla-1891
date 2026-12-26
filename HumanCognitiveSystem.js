import {schedule} from './PopulationScheduler'
import {reserve,releaseGoods} from './PopulationResourceSystem'
import {
  initSociety,
  meet,
  chose,
  tickSocial,
  task,
  preference,
  record,
} from './HumanSocialSystem'
import {
  initP,
  affect,
  selected,
  updateP,
  outcomeP,
  line,
} from './HumanPsychologySystem'
import { coordinator } from './ResourceCoordinationSystem'
import { sample } from './PopulationAnalytics'
import { save, valid, load } from './PersistenceSystem'
import * as T from 'three'
import { campObjects } from './CampObjects'
import { perform } from './WorldInteractionSystem'
import { motion } from './HumanMotionSystem'
import { couple, measure } from './HandInteractionSystem'
import { h } from './Ground'
import { wrap } from './FootIK'
import { route } from './NavigationSystem'
import { createEvents } from './EventSystem'
import { perceive, pos, dist } from './PerceptionSystem'
import { mind, evolve, rank, outcome } from './DecisionSystem'
const clock = () => performance.now(),
  point = (s) => (s.usedEnd ? s.dest : [s.x, s.z])
const phase = (j, stage) => {
  j.stage = stage
  j.elapsed = 0
}
export function cognition(
  scene,
  actors,
  nav,
  bus = createEvents(),
  mode = 'lab',
) {
  const { group, stations } = campObjects(scene, actors, nav, true),
    jobs = actors.filter(Boolean).map((a) => mind(a))
  let serial = 0,
    acc = 0
  const wall = new T.Mesh(
    new T.BoxGeometry(0.92, 2, 0.92),
    new T.MeshStandardMaterial({ color: 0x874727 }),
  )
  group.add(wall)
  let blocker = null
  let w = {
    group,
    jobs,
    stations,
    nav,
    reset,
    update,
    cancel,
    event,
    block,
    toggle,
    snapshot,
    restore,
    active: false,
    time: 0,
    events: [],
    served: new Set(),
    stats: {},
    weather: {},
    caption: '',
    until: 0,
  }
  const turns = coordinator(w, grant, finish, log)
  w.adapt = {
    utility: null,
    observe: null,
    profile: null,
    memory: null,
    relationships: null,
  }
  w.rate = 1
  w.seed = 0
  function grant(j, s) {
    s.expires = w.time + Math.min(75, 24 + dist(pos(j), point(s)) * 2)
    j.dest = point(s)
    j.initialEnd = s.usedEnd
    event('Reserva', j.dest, j.id, 7, 0.5, true, 2)
    if (!plan(j)) finish(j, 'Fallida', 'destino inaccesible')
  }
  bus.on('stimulus', (e) => {
    if (w.active) w.events = [...w.events.slice(-31), e]
  })
  function event(
    type,
    p,
    from = -1,
    radius = 9,
    intensity = 1,
    visual = false,
    duration = 5,
  ) {
    const e = {
      type,
      point: p,
      from,
      id: ++serial,
      radius,
      intensity,
      visual,
      until: w.time + duration,
      duration,
      relevance: type === 'Ayuda' ? 2 : 1,
    }
    bus.emit('stimulus', e)
    return e
  }
  function block(p, restoring = false) {
    if (blocker) blocker.on = false
    blocker = null
    wall.visible = false
    nav.temporary(null)
    if (!p) return
    if (!restoring && jobs.some((j) => dist(pos(j), p) < 0.89)) return false
    const b = (blocker = { p, on: true })
    wall.visible = true
    wall.position.set(p[0], h(...p) + 1, p[1])
    nav.temporary(p, 0.65, () => group.visible && b.on)
    event('Obstáculo', p, -1, 10, 1, true)
    return true
  }
  function reset(on = true) {
    w.active = group.visible = on
    w.time = acc = serial = 0
    w.events = []
    w.transcript = []
    w.trace = []
    w.series = []
    w.sampleAt = 1
    w.served.clear()
    w.weather = { fog: 0.1, smoke: 0, light: 1 }
    w.caption = ''
    w.until = 0
    w.stats = {
      stimuli: 0,
      appraisals: 0,
      summaries: 0,
      grouped: 0,
      created: 0,
      fulfilled: 0,
      dropped: 0,
      resumed: 0,
      projects: 0,
      repeats: 0,
      restGain: 0,
      socialGain: 0,
      psyMs: 0,
      memoryMs: 0,
      emotional: 0,
      memories: 0,
      consolidated: 0,
      forgotten: 0,
      learning: 0,
      recalls: 0,
      influenced: 0,
      flips: 0,
      encounters: 0,
      productive: 0,
      inactive: 0,
      requests: 0,
      duplicate: 0,
      queued: 0,
      grants: 0,
      servedQueue: 0,
      withdrawn: 0,
      lostWait: 0,
      waitSum: 0,
      maxWait: 0,
      releases: 0,
      changes: 0,
      participants: 0,
      shared: 0,
      yields: 0,
      perceptionMs: 0,
      utilityMs: 0,
      motorMs: 0,
      collisionMs: 0,
      historyMs: 0,
      turnMs: 0,
      farScans: 0,
      scans: 0,
      queries: 0,
      decisions: 0,
      replans: 0,
      completed: 0,
      failed: 0,
      cancelled: 0,
      conflicts: 0,
      expired: 0,
      navMs: 0,
      thinkMs: 0,
      goals: {},
      users: {},
      reasons: {},
      maxAge: 0,
    }
    block(null)
    for (let s of stations) {
      Object.assign(s, {
        owner: null,
        used: false,
        uses: 0,
        usedEnd: false,
        enabled: s.id !== 9,
        added: s.id !== 9,
        capacity: 1,
        queue: [],
        mean: 10,
        expires: 0,
      })
      s.group.visible = s.enabled
      restObject(s)
    }
    if (!on) return
    for (const j of jobs) {
      const a = j.a,
        id = a.id
      let start =
        mode === 'world' && !(id >= 14 && id <= 22)
          ? [a.u, a.v]
          : id >= 14 && id <= 22
            ? [
                ((id - 14) % 5) * 2.5 - 5,
                Math.floor((id - 14) / 5) * 4.65 + 19.6,
              ]
            : [(id % 8) * 1.7 - 6, 16 - 1.8 * Math.floor(id / 8)]
      if(id>=24){const slot=id%24
        start=slot>=14&&slot<=22?[((slot-14)%5)*2.5-5,Math.floor((slot-14)/5)*4.65+19.6]:[(slot%8)*1.7-6,16-1.8*Math.floor(slot/8)]
      }
      if (!nav.clear(...start, 0.22)) start = freePoint(start)
      Object.assign(a, {
        u: start[0],
        v: start[1],
        heading: 0,
        motor: null,
        present: true,
        moving: false,
        state: 'espera',
      })
      a.root.position.set(start[0], h(...start), start[1])
      a.root.visible = true
      Object.assign(j, mind(a), {
        id,
        stage: 'idle',
        scan: (id % 5) * 0.05,
        next: 0.27 + (id % 7) * 0.11,
        st: null,
        peer: null,
        goal: null,
        age: 0,
        savedGoal: null,
        uid: null,
        openToTalk: false,
        progress: 0,
        yielding: false,
        changes: 0,
        ticket: null,
        prior: null,
        abandon: null,
        review: 0,
        slot: -1,
        cause: null,
        rays: {},
        side: 0,
        origin: null,
        seenAlert: null,
        coop: null,
        interrupt: false,
        consumed: 0,
        stuck: 0,
        m: null,
        reason: '',
        goalRow: null,
        speed: 0,
        last: 'Disponible',
      })
      initP(j)
      if (w.seed) {
        let v = (w.seed ^ Math.imul(id + 1, 2654435761)) >>> 0
        for (let k of ['sed', 'hambre', 'social', 'deber', 'cansancio'])
          j.n[k] =
            0.12 +
            0.68 *
              ((v = (Math.imul(v, 1664525) + 1013904223) >>> 0) / 4294967296)
      }
      if (a.p.cloth === 4 || a.p.cloth === 8)
        j.known[1] = { point: [-3, 22], at: -10, available: true }
    }
    initSociety(w)
    if(mode==='world'){w.schedule=schedule(w,{nav:12,psych:1,scans:6});for(const j of jobs)j.level=0}
  }
  function freePoint(p) {
    for (let r = 0; r < 5; r += 0.5)
      for (let k = 0; k < 12; k++) {
        let q = [p[0] + r * Math.cos(k * 0.524), p[1] + r * Math.sin(k * 0.524)]
        if (nav.clear(...q, 0.23) && !jobs.some((j) => dist(pos(j), q) < 0.55))
          return q
      }
    return p
  }
  function restObject(s) {
    if (s.base) s.item.position.copy(s.usedEnd ? s.end : s.base)
    if (s.item) s.item.userData.heldBy = null
    if (s.i === 1) s.item.rotation.x = 0
    if (s.i === 8) s.item.position.y = 0.86
    if (s.pivot) s.pivot.rotation.y = 0
  }
  function toggle(id, on) {
    let s = stations[id]
    s.enabled = on
    s.added = true
    s.group.visible = on || s.owner !== null
    if (!on && s.owner !== null) cancel(s.owner, 'recurso retirado')
    event('Disponibilidad', [s.x, s.z], -1, 12, 0.8, true)
  }
  function log(j, result, reason) {
    let mark = clock()
    const entry = {
      time: w.time,
      uid: j.uid,
      npc: j.id,
      goal: j.goal,
      stage: j.stage,
      request: j.ticket?.id,
      resource: j.ticket?.resource,
      peer: j.peer?.id,
      result,
      reason,
    }
    w.trace.push(entry)
    if (w.trace.length > 2048) w.trace.splice(0, 256)
    w.adapt.observe?.({ ...entry })
    j.history.unshift({
      ...entry,
      time: w.time,
      goal: j.goal,
      resource: j.ticket?.resource ?? j.st?.id,
      peer: j.peer?.id,
      result,
      reason,
      n: { ...j.n },
      scores: j.scores.map((x) => ({ ...x })),
    })
    j.history.length = Math.min(32, j.history.length)
    w.stats.historyMs += clock() - mark
  }
  function finish(j, result, reason) {
    if(w.supply) releaseGoods(w,j,result==="Completada")
    let st = j.st,
      partner = j.peer,
      row = j.goalRow
    if (
      partner &&
      result !== 'Completada' &&
      j.coop?.status === 'activa' &&
      w.society.on
    ) {
      record(w, partner, j.id, 'Charla interrumpida', -0.045)
      record(w, j, partner.id, 'Encuentro aplazado', 0)
    }
    if (partner && result === 'Completada' && j.coop?.status === 'activa') {
      let count = 0
      if (w.society.on) count = meet(w, j, partner)
      else
        for (let [src, dst] of [
          [j, partner],
          [partner, j],
        ])
          for (let [id, k] of Object.entries(src.known)) {
            if (
              (k.at > w.time - 30 || src.psy.values.honestidad < 0.5) &&
              (!dst.known[id] || dst.known[id].at + 12 < k.at)
            ) {
              dst.known[id] = { ...k, source: src.id, retry: 0 }
              affect(
                dst,
                w,
                'Información de ' + src.name,
                0.18,
                'Conversar',
                'lugar' + id,
                src.id,
                'conversación',
              )
              count++
            }
          }
      w.stats.shared += count
      j.coop.status = partner.coop.status = 'finalizada'
      log(j, 'Información compartida', count + ' datos')
    }
    if (st?.owner === j.id) {
      st.owner = null
      st.expires = 0
      st.used = false
      restObject(st)
      st.group.visible = st.enabled
      if (result === 'Completada') {
        st.uses++
        const ids = (w.stats.users[st.id] ??= [])
        if (!ids.includes(j.id)) ids.push(j.id)
      }
      event('Liberación', [st.x, st.z], j.id, 8, 0.4, true, 1.5)
    }
    if (result === 'Completada') {
      outcome(j)
      task(w, j)
      w.stats.completed++
      w.stats.goals[j.goal] = (w.stats.goals[j.goal] || 0) + 1
      if (j.goal === 'Auxilio') {
        w.served.add(row.peer)
        if (w.served.size > 64) w.served.delete(w.served.values().next().value)
      }
      j.visited = [...j.visited.slice(-9), pos(j)]
    } else {
      w.stats[result === 'Fallida' ? 'failed' : 'cancelled']++
      w.stats.reasons[reason] = (w.stats.reasons[reason] || 0) + 1
      event('Interrupción', pos(j), j.id, 5, 0.6, true, 2)
    }
    if (row && reason === 'alternativa superior en fila') j.savedGoal = row.goal
    if (row) j.cool[row.key] = w.time + (result === 'Completada' ? 2.2 : 6)
    for (const key of Object.keys(j.cool))
      if (j.cool[key] <= w.time) delete j.cool[key]
    outcomeP(j, w, result, reason)
    log(j, result, reason)
    if (result !== 'Completada') {
      j.abandon = reason
      if (j.goal !== 'Conversar') j.savedGoal = j.goal
    }
    if (j.ticket) {
      let k = j.known[j.ticket.resource]
      if (k)
        k.retry =
          w.time +
          (result === 'Completada'
            ? 4
            : Math.max(11, stations[j.ticket.resource].mean))
      turns.release(j, result)
    }
    j.uid = null
    j.coop = null
    j.cause = null
    Object.assign(j, {
      peer: null,
      st: null,
      last: result,
      reason,
      age: 0,
      goal: null,
      next: w.time + 0.33 + j.traits.ritmo * 0.24,
      interrupt: false,
      path: [],
      dest: null,
      stuck: 0,
      speed: 0,
      goalRow: null,
    })
    phase(j, 'idle')
    if (st && dist(pos(j), point(st)) < 0.55) {
      j.exitPoint = freePoint([j.a.u + 0.64, j.a.v - 1.13])
      phase(j, 'depart')
    }
    if (partner?.peer === j) {
      partner.peer = null
      finish(partner, result, reason)
    }
  }
  function cancel(id, why = 'interrupción manual') {
    const j = jobs.find((b) => b.id === id)
    if (!j || j.stage === 'idle' || j.stage === 'depart') return false
    if (
      j.st &&
      ['use', 'carry', 'lower', 'raise', 'recover'].includes(j.stage)
    ) {
      j.interrupt = true
      j.reason = why
    } else finish(j, 'Interrumpida', why)
    return true
  }
  function plan(j, again = false) {
    if(w.schedule)w.schedule.routes++
    const t = clock(),
      avoid = again
        ? jobs.filter((b) => b !== j && dist(pos(b), pos(j)) > 0.45).map(pos)
        : []
    j.progress = w.time
    j.path = route(nav, pos(j), j.dest, avoid) || []
    if (
      !j.path.length &&
      j.goal === 'Conversar' &&
      j.peer &&
      !again &&
      dist(pos(j), pos(j.peer)) < 1.6
    )
      j.path = [(j.dest = pos(j))]
    w.stats.navMs += clock() - t
    if (again) {
      j.replans++
      w.stats.replans++
      log(j, 'Replanificación', j.path.length ? 'ruta alternativa' : 'sin paso')
    }
    j.stuck = 0
    return j.path.length > 0
  }
  function explore(j) {
    let p = pos(j),
      best,
      score = -Infinity
    for (let i = 0; i < 10; i++) {
      let angle = j.angle + i * 0.628,
        d = 3.2 + 1.8 * j.traits.curiosidad
      let q = [p[0] + Math.sin(angle) * d, p[1] + Math.cos(angle) * d]
      if (!nav.clear(...q, 0.25) || Math.max(...q.map(Math.abs)) > 55) continue
      let value =
        Math.min(6, ...j.visited.map((v) => dist(v, q))) -
        0.48 * dist(q, [0, 23])
      if (j.goal === 'Alejarse' && j.focus) value += dist(j.focus.point, q) * 2
      if (value > score) {
        score = value
        best = q
      }
    }
    j.angle += 1.73
    return best || freePoint(p)
  }
  function begin(j, goal) {
    if (j.prior && j.prior !== goal) {
      j.changes++
      w.stats.changes++
    }
    j.prior = goal
    j.uid = ++w.stats.participants
    j.review = w.time + 3
    j.side = 0
  }
  function start(j, row) {
    w.watch?.(j, row)
    begin(j, row.goal)
    selected(j, w, row)
    chose(w, j, row)
    Object.assign(j, {
      goal: row.goal,
      goalRow: row,
      dest: row.dest,
      age: 0,
      stuck: 0,
      retries: 0,
      evidence: false,
      interrupt: false,
      reason: row.why,
      kind: 'routine',
      exertion: j.n.cansancio,
    })
    j.count++
    w.stats.decisions++
    phase(j, 'approach')
    if(w.supply&&!reserve(w,j,row.goal)){finish(j,'Interrumpida','sin existencias');return}
    if (row.goal === j.savedGoal) j.savedGoal = null
    if (row.goal === 'Explorar' && row.why === 'buscar agua')
      j.savedGoal = 'Agua'
    if (row.resource != null) {
      log(j, 'Elegida', row.why)
      turns.request(j, stations[row.resource])
      return
    }
    if (j.goal === 'Conversar') {
      let b = jobs.find((b) => b.id === row.peer)
      log(j, 'Invitación', 'solicitar conversación a ' + row.peer)
      if (
        b &&
        b.stage === 'idle' &&
        (b.n.sed > 0.94 || b.n.cansancio > 0.95 || b.n.social < 0.18)
      ) {
        finish(
          j,
          'Interrumpida',
          b.n.social < 0.18 ? 'invitación rechazada' : 'encuentro aplazado',
        )
        return
      }
      if (!b || b.stage !== 'idle') {
        finish(j, 'Interrumpida', 'interlocutor ocupado')
        return
      }
      const p = pos(j),
        q = pos(b),
        d = Math.max(0.001, dist(p, q))
      j.dest = [
        q[0] +
          ((p[0] - q[0]) *
            (1.23 - Math.max(0, Math.min(0.1, preference(j, b.id, w))))) /
            d,
        q[1] +
          ((p[1] - q[1]) *
            (1.23 - Math.max(0, Math.min(0.1, preference(j, b.id, w))))) /
            d,
      ]
      // Seek a conversational stand on a clear arc around the listener.
      let radius = dist(j.dest, q),
        theta = Math.atan2(p[0] - q[0], p[1] - q[1])
      for (let offset of [0, 0.42, -0.42, 0.84, -0.84, 1.3, -1.3, 1.9, -1.9]) {
        let candidate = [
          q[0] + radius * Math.sin(theta + offset),
          q[1] + radius * Math.cos(theta + offset),
        ]
        if (
          nav.clear(...candidate, 0.26) &&
          !jobs.some((x) => x !== j && dist(pos(x), candidate) < 0.6) &&
          route(nav, p, candidate)
        ) {
          j.dest = candidate
          break
        }
      }
      begin(b, 'Conversar')
      j.coop = b.coop = {
        participants: [j.id, b.id],
        requires: 'proximidad y conocimiento transferible',
        status: 'acercamiento',
        request: j.uid,
      }
      j.peer = b
      b.peer = j
      b.goal = 'Conversar'
      b.goalRow = { goal: 'Conversar', key: 'aceptar', peer: j.id }
      b.scores = [
        { goal: 'Aceptar', score: b.n.social, why: 'contacto > 0,25' },
      ]
      phase(b, 'meeting')
      b.age = 0
      b.reason = 'invitación aceptada'
      log(b, 'Aceptada', 'disponible')
    }
    if (['Explorar', 'Alejarse'].includes(j.goal)) j.dest = explore(j)
    if (j.goal === 'Auxilio') j.dest = freePoint(j.dest)
    log(j, 'Elegida', row.why)
    if (j.dest) {
      if (!plan(j)) finish(j, 'Fallida', 'destino inaccesible')
    } else phase(j, 'use')
  }
  function think(j) {
    const t = clock()
    perceive(j, w)
    w.stats.perceptionMs += clock() - t
    if(!w.schedule||w.time>=(j.psychAt||0)){
      updateP(j,w)
      if(w.schedule)j.psychAt=w.time+w.schedule.psy*(j.level===0?0:j.level===1?.8:1.7)
    }
    if (j.far) w.stats.farScans++
    j.scan =
      w.time +
      (j.far ? 1.2 : j.stage === 'use' || j.stage === 'queue' ? 0.85 : 0.5) /
        w.rate*(w.schedule?(j.level===0?1:j.level===1?1.55:2.45)*w.schedule.load:1)
    if (j.stage === 'idle' && w.time >= j.next) {
      let t0 = clock()
      j.scores = rank(j, w)
      w.stats.utilityMs += clock() - t0
      start(j, j.scores[0])
    } else if (j.goal && j.age > 1.2 && !j.interrupt) {
      let alert = j.senses.signals.find(
        (e) =>
          e.type === 'Ayuda' &&
          e.id !== j.seenAlert &&
          !w.served.has(e.id) &&
          !jobs.some((b) => b.goal === 'Auxilio' && b.goalRow.peer === e.id),
      )
      if (
        alert &&
        j.goal !== 'Auxilio' &&
        j.goal !== 'Alejarse' &&
        dist(pos(j), alert.point) < 4
      ) {
        j.seenAlert = alert.id
        cancel(j.id, 'petición de ayuda')
      } else if (j.n.seguridad > 0.82 && j.goal !== 'Alejarse')
        cancel(j.id, 'riesgo por humo')
      else if (
        j.goal === 'Conversar' &&
        j.age > 3 &&
        (j.n.sed > 0.985 || j.n.cansancio > 0.99)
      )
        cancel(j.id, 'necesidad crítica')
      else if (j.stage === 'queue' && w.time >= j.review) {
        j.review = w.time + 2.4
        if (stations[j.ticket.resource].queue[0] === j.id) {
          w.stats.thinkMs += clock() - t
          return
        }
        let t0 = clock(),
          rows = rank(j, w),
          best = rows[0]
        w.stats.utilityMs += clock() - t0
        j.scores = rows
        let s = stations[j.ticket.resource],
          i = s.queue.indexOf(j.id)
        let info = (j.known[s.id] ??= { point: [s.x, s.z] })
        Object.assign(info, {
          available: false,
          at: w.time,
          wait: s.mean * (i + 1),
        })
        let value =
          (rows.find((r) => r.key === j.goalRow.key)?.value ??
            j.goalRow.value) - Math.min(1.53, i * 0.51)
        if (
          best.key !== j.goalRow.key &&
          best.score >
            value +
              0.3 +
              0.11 *
                (j.psy.traits.paciencia +
                  j.psy.traits.perseverancia -
                  j.psy.traits.impulsividad -
                  j.psy.traits.flexibilidad) &&
          i > 0
        )
          cancel(j.id, 'alternativa superior en fila')
      }
    }
    w.stats.thinkMs += clock() - t
  }
  function walk(j, q, dt) {
    const a = j.a,
      [x, z] = pos(j),
      d = dist([x, z], q),
      carrying = j.stage === 'carry'
    if (d < 0.002) return true
    j.speed = Math.min(
      j.speed + 2.6 * dt,
      (carrying ? 0.68 : 1.4) *
        j.traits.ritmo *
        (1 - j.n.cansancio * 0.27 + 0.05 * Math.max(0, j.psy.body - 0.2)),
      Math.sqrt(4 * d),
    )
    let step = Math.min(j.speed * dt, d),
      dx = (q[0] - x) / d,
      dz = (q[1] - z) / d,
      u = x + dx * step,
      v = z + dz * step
    a.heading = carrying ? 0 : Math.atan2(dx, dz)
    const start = clock()
    function blocked(X, Z, r) {
      for (let b of (w.schedule?.near(j)??jobs))
        if (b !== j) {
          let du = b.a.u - X,
            dv = b.a.v - Z,
            sq = du * du + dv * dv
          if (sq < r * r && sq < (b.a.u - x) ** 2 + (b.a.v - z) ** 2) return b
        }
    }
    const near = blocked(
      x + dx * Math.min(d, 0.27),
      z + dz * Math.min(d, 0.27),
      carrying
        ? 0.62
        : j.peer
          ? 0.54
          : 0.66 + 0.045 * Math.max(0, j.psy.body - 0.2),
    )
    let barrier = !nav.passable(x, z, u, v, 0.221),
      body = blocked(u, v, 0.51)
    if (near && !carrying && (d > 0.28 || j.path.length > 1) && !barrier) {
      let cross = dx * (near.a.v - z) - dz * (near.a.u - x)
      if (!j.side) j.side = Math.abs(cross) < 0.15 ? 1 : Math.sign(cross)
      for (let side of [j.side, -j.side]) {
        let turn = body ? 1.41 : 0.69,
          X = x + step * Math.sin(a.heading + side * turn),
          Z = z + step * Math.cos(a.heading + side * turn)
        if (!blocked(X, Z, 0.52) && nav.passable(x, z, X, Z, 0.221)) {
          if (!j.yielding) {
            w.stats.yields++
            j.yielding = true
          }
          j.side = side
          u = X
          v = Z
          body = null
          break
        }
      }
    } else {
      j.side = 0
      j.yielding = false
    }
    // Slide along the obstacle only when we can advance toward this waypoint.
    if ((body || barrier) && !carrying && d > 0.18) {
      for (const angle of [0.55, -0.55, 1, -1, 1.36, -1.36, 1.55, -1.55]) {
        const X = x + step * Math.sin(a.heading + angle),
          Z = z + step * Math.cos(a.heading + angle)
        if (
          Math.hypot(X - q[0], Z - q[1]) < d &&
          !blocked(X, Z, 0.51) &&
          nav.passable(x, z, X, Z, 0.221)
        ) {
          u = X
          v = Z
          barrier = false
          body = null
          break
        }
      }
    }
    w.stats.collisionMs += clock() - start
    if (barrier || body) {
      j.blocker = barrier ? null : body.id
      j.cause = barrier
        ? 'obstáculo'
        : body.stage === 'queue'
          ? 'fila'
          : body.st
            ? 'puesto ocupado'
            : 'agente ' + body.id
      j.stuck += dt
      if (j.stuck > 0.49 && j.stuck < 0.49 + dt) log(j, 'Bloqueo', j.cause)
      return false
    }
    if (j.stuck > 0.49) log(j, 'Paso recuperado', j.stuck.toFixed(2) + ' s')
    j.cause = null
    j.stuck = 0
    a.u = u
    a.v = v
    w.schedule?.move(j)
    a.moving = true
    return Math.hypot(u - q[0], v - q[1]) < 0.002
  }
  function face(j, p) {
    j.a.heading = Math.atan2(p[0] - j.a.u, p[1] - j.a.v)
  }
  function execute(j, dt) {
    const { a, st, goal: g, peer: b } = j
    let m = (j.m = {
      ground: h,
      action: 'Reposo',
      expression: 'Neutral',
      fatigue: j.n.cansancio,
    })
    if (j.focus) {
      let [x, z] = j.focus.point
      m.target = [x, h(x, z) + j.focus.y, z]
    }
    a.moving = false
    if (j.stage === 'idle') return
    if (j.stage === 'depart') {
      j.elapsed += dt
      if (walk(j, j.exitPoint, dt) || j.elapsed > 2.3) {
        phase(j, 'idle')
        j.stuck = 0
      }
      return
    }
    j.elapsed += dt
    j.age += dt
    let t = j.elapsed
    w.stats.maxAge = Math.max(w.stats.maxAge, j.age)
    if (j.stage === 'queue') {
      let s = stations[j.ticket.resource],
        i = s.queue.indexOf(j.id)
      if (j.slot !== i || !j.dest || !nav.clear(...j.dest, 0.22)) {
        j.slot = i
        j.retries = 0
        j.dest = turns.anchor(j, s, i)
        j.path = []
        j.stuck = 0
        if (j.dest) plan(j)
      }
      if (j.path.length) {
        if (walk(j, j.path[0], dt)) j.path.shift()
        else if (j.stuck > 0.85) {
          if (++j.retries < 4) plan(j, true)
          else {
            j.path = []
            j.stuck = 0
          }
        }
      } else {
        face(j, [s.x, s.z])
        m.action =
          j.n.cansancio > 0.22 + 0.18 * j.psy.traits.curiosidad
            ? 'Descansar'
            : 'Observar'
        if (m.action === 'Descansar')
          j.n.cansancio = Math.max(0, j.n.cansancio - 0.006 * dt)
        const neighbor = jobs.find(
          (b) => b.id === s.queue[i % 2 ? i - 1 : i + 1],
        )
        if (
          neighbor &&
          !neighbor.path.length &&
          dist(pos(j), pos(neighbor)) < 1.45 &&
          j.n.social > 0.45 - 0.18 * j.psy.traits.sociabilidad &&
          neighbor.n.social > 0.36
        ) {
          face(j, pos(neighbor))
          m.target = [neighbor.a.u, h(...pos(neighbor)) + 1.5, neighbor.a.v]
          m.action = (Math.floor(w.time / 2) + i) % 2 ? 'Conversar' : 'Escuchar'
          j.n.social -= 0.045 * dt
          if (w.society.on) {
            w.stats.soc.socialSeconds += dt
            if (
              m.action === 'Conversar' &&
              w.time >= j.psy.net.next &&
              w.time >= neighbor.psy.net.next
            ) {
              j.psy.net.next = neighbor.psy.net.next = w.time + 35
              w.stats.shared += meet(w, j, neighbor, true)
            }
          }
        }
      }
      let listen = j.psy.net.attend
      if (listen && listen.until > w.time && !j.path.length) {
        let friend = jobs.find((x) => x.id === listen.id)
        if (friend) {
          face(j, pos(friend))
          m.target = [friend.a.u, h(...pos(friend)) + 1.5, friend.a.v]
          m.action = 'Escuchar'
        }
      }
      w.stats[
        !a.moving && ['Descansar', 'Conversar', 'Escuchar'].includes(m.action)
          ? 'productive'
          : 'inactive'
      ] += dt
      if (m.action === 'Descansar') w.stats.restGain += 0.006 * dt
      if (['Conversar', 'Escuchar'].includes(m.action))
        w.stats.socialGain += 0.045 * dt
      if (t > 120) finish(j, 'Interrumpida', 'espera excesiva')
      return
    }
    if ((st && (!a.present || w.time > st.expires)) || j.age > 155) {
      w.stats.expired++
      finish(j, 'Fallida', 'caducidad')
      return
    }
    if (j.stage === 'approach') {
      if (walk(j, j.path[0], dt)) {
        j.path.shift()
        j.progress = w.time
      }
      if (w.time - (j.progress ?? w.time) > 6 && j.path.length) {
        j.progress = w.time
        j.stuck = 1
      }
      if (!j.path.length) {
        if (j.ticket) {
          j.ticket.status = 'ocupación'
          log(j, 'Ocupación', st.name)
        }
        phase(j, 'orient')
        j.speed = 0
      } else if (j.stuck > 0.85) {
        j.obstacles = [...j.obstacles.slice(-5), j.path[0]]
        if (
          ++j.retries > (j.cause?.startsWith('agente') ? 5 : 3) ||
          (!plan(j, true) && !plan(j))
        )
          finish(j, 'Fallida', 'paso bloqueado')
      }
      return
    }
    if (j.stage === 'orient' || j.stage === 'meeting') {
      if (st) a.heading = st.yaw
      if (b) face(j, pos(b))
      if (j.stage === 'meeting') return
      if (
        t > 0.35 &&
        (j.level===2||Math.abs(wrap(a.heading - (a.motor?.yaw ?? a.heading))) < 0.13)
      ) {
        if (b) {
          j.coop.status = b.coop.status = 'activa'
          phase(b, 'use')
          event('Voces', pos(j), j.id, 6, 0.8, false, 6)
        }
        if (j.ticket) {
          j.ticket.status = 'uso'
          log(j, 'Uso', st.name)
        }
        phase(j, 'use')
      }
      return
    }
    if (st) {
      if (j.stage === 'recover') {
        if (t > 0.65) {
          let ok =
            j.evidence &&
            (st.i !== 2 ||
              (st.usedEnd !== j.initialEnd &&
                st.item.position.distanceTo(st.usedEnd ? st.end : st.base) <
                  0.01))
          if (j.interrupt) finish(j, 'Interrumpida', j.reason)
          else if (ok) finish(j, 'Completada', 'uso verificado')
          else finish(j, 'Fallida', 'sin contacto')
        }
        return
      }
      perform(j, m, dt, walk, phase, jobs)
      if (
        (st.i === 5 && t > 3 && dist(pos(j), point(st)) < 0.2) ||
        (m.action === 'Sentarse' &&
          a.motor?.sit > 0.88 &&
          dist(pos(j), point(st)) < 0.2)
      )
        j.evidence = true
      if (j.stage === 'carry' && j.stuck > 0.45) {
        let b = jobs.find(
          (b) =>
            b !== j &&
            Math.abs(b.a.v - a.v) < 0.55 &&
            Math.abs(b.a.u - a.u) < 0.8,
        )
        if (b && b.stage === 'queue') {
          b.dest = [b.a.u, b.a.v - 1.05]
          if (nav.clear(...b.dest, 0.25)) plan(b)
        }
      }
      if (j.stuck > 5) finish(j, 'Fallida', 'transporte bloqueado')
      return
    }
    if (b) {
      face(j, pos(b))
      m.target = [b.a.u, h(...pos(b)) + 1.5, b.a.v]
      const speaking = (Math.floor(t / 2) % 2 === 0) === j.id < b.id
      m.action = speaking ? 'Conversar' : 'Escuchar'
      m.expression =
        speaking || preference(j, b.id, w) > 0.055 ? 'Confianza' : 'Interés'
      if (w.society.on) w.stats.soc.socialSeconds += dt
      if (speaking) {
        w.caption = line(j, w, Math.min(2, Math.floor(t / 2)), b)
        w.until = w.time + 0.45
        w.speaker = pos(j)
      }
      if (t > 5.95)
        finish(
          j,
          dist(pos(j), pos(b)) < 1.8 ? 'Completada' : 'Fallida',
          'fin de diálogo',
        )
      return
    }
    m.action =
      g === 'Comer' ? 'Limpiar rostro' : g === 'Auxilio' ? 'Ayudar' : 'Observar'
    if (g === 'Observar') a.heading += dt * 0.88
    if (g === 'Comer' && t > 1.3) j.evidence = true
    if (t > (g === 'Esperar' ? j.traits.espera : g === 'Comer' ? 3 : 1.4)) {
      if (g === 'Comer' && j.evidence) {
        j.consumed++
        finish(j, 'Completada', 'ración consumida')
      } else if (g === 'Esperar') finish(j, 'Interrumpida', 'fin de espera')
      else if (g === 'Auxilio' && w.served.has(j.goalRow.peer))
        finish(j, 'Interrumpida', 'ayuda ya atendida')
      else
        finish(
          j,
          'Completada',
          j.dest ? 'destino alcanzado' : 'actividad realizada',
        )
    }
  }
  function update(dt, view = {}) {
    if (!w.active) return
    acc += dt
    while (acc >= 0.05 - 1e-9) {
      acc -= 0.05
      w.time += 0.05
      w.events = w.events.filter((e) => e.until > w.time)
      let tick = clock()
      if(w.schedule)w.schedule.begin(w)
      turns.poll()
      tickSocial(w)
      w.stats.turnMs += clock() - tick
      if (w.time >= w.sampleAt) {
        w.sampleAt++
        w.series.push(sample(w))
        if (w.series.length > 180) w.series.shift()
      }
      for (let j of jobs) {
        if(j.abstract){w.schedule.bridge(w,j);continue}
        j.far = view.dist && view.dist(...pos(j)) > 30
        if(mode==='world')j.level=j.far?1:0
        evolve(j, 0.05)
        j.openToTalk =
          j.stage === 'idle' &&
          j.n.social > 0.21 &&
          j.n.sed < 0.9 &&
          j.n.cansancio < 0.9
        if (w.time >= j.scan&&(!w.schedule||w.schedule.admit(j))) think(j)
        execute(j, 0.05)
      }
    }
    let tm = clock()
    let fire = stations[5]
    fire.fire.scale.y = 1 + 0.19 * Math.sin(w.time * 13)
    for (let j of jobs) {
      if(mode!=='world'&&w.schedule&&!w.schedule.animate(j,w))continue
      const { a, st } = j,
        m = {
          ...view,
          ...j.m,
          dt: mode!=='world'&&w.schedule?Math.max(.001,Math.min(.35,w.time-(j.lastPose??(w.time-dt)))):dt,
          t: w.time,
          x: a.u,
          z: a.v,
          moving: a.moving,
          yaw: a.heading,
          task: !!st,
        }
      a.state = a.moving ? 'camino' : m.action || 'espera'
      let P = j.psy
      m.tension = P.body
      m.arms = 1 - 0.18 * P.body
      m.lookAround = P.em.curiosidad.v > 0.12
      if (!m.grasp && P.body > 0.28) m.expression = 'Preocupación'
      else if (P.em.alivio.v > 0.23 && !m.grasp) m.expression = 'Alivio'
      P.face = m.expression || 'Neutral'
      if(w.schedule)j.lastPose=w.time
      motion(a, m)
      if (m.grasp && st) {
        if ([1, 2].includes(st.i)) couple(a, st.item, m, m.load)
        const errors = measure(a, m)
        if (
          errors.length &&
          Math.max(...errors) < 0.055 &&
          (st.i === 1
            ? m.load > 0.87
            : st.i === 2
              ? m.load > 0.6
              : st.i === 6
                ? Math.abs(st.pivot.rotation.y) > 0.08
                : st.item.position.y > 0.94)
        )
          j.evidence = true
      }
    }
    w.stats.motorMs += clock() - tm
  }
  function snapshot() {
    return save(w, serial, acc, blocker?.p)
  }
  function restore(data) {
    if (!valid(w, data)) return false
    reset()
    if (data.wall) block(data.wall, true)
    serial = data.serial
    acc = data.acc
    load(w, structuredClone(data))
    if(mode==='world')for(const j of jobs)w.schedule.move(j)
    return true
  }
  return w
}
