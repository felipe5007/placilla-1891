import { pos, dist } from './PerceptionSystem'
export function coordinator(w, grant, finish, log) {
  const find = (id) => w.jobs.find((j) => j.id === id)
  function request(j, s) {
    if (j.ticket) {
      w.stats.duplicate++
      return
    }
    const t = (j.ticket = {
      id: ++w.stats.requests,
      resource: s.id,
      at: w.time,
      priority:
        w.time -
        1.8 * (s.i === 1 ? j.n.sed : s.i === 2 ? j.n.deber : j.n.cansancio),
      status: 'solicitud',
    })
    log(j, 'Solicitud', s.name)
    if (!s.enabled || !s.capacity) {
      w.stats.conflicts++
      Object.assign(j.known[s.id], {
        available: false,
        disabled: true,
        at: w.time,
      })
      t.status = 'rechazada'
      finish(j, 'Interrumpida', 'reserva rechazada')
      return
    }
    if (s.owner == null && !s.queue.length) return admit(j, s)
    s.queue.push(j.id)
    s.queue.sort(
      (a, b) => find(a).ticket.priority - find(b).ticket.priority || a - b,
    )
    t.status = 'pendiente'
    w.stats.queued++
    j.stage = 'queue'
    j.path = []
    j.dest = null
    j.slot = -1
    log(j, 'En fila', s.name)
  }
  function admit(j, s) {
    let t = j.ticket
    t.status = 'concedida'
    t.since = w.time
    w.stats.grants++
    if (j.stage === 'queue') {
      w.stats.servedQueue++
      w.stats.waitSum += w.time - t.at
      w.stats.maxWait = Math.max(w.stats.maxWait, w.time - t.at)
    }
    s.owner = j.id
    j.st = s
    j.i = s.i
    j.stage = 'approach'
    j.elapsed = 0
    j.retries = 0
    j.stuck = 0
    log(j, 'Concedida', s.name)
    grant(j, s)
  }
  function release(j, result) {
    let t = j.ticket
    if (!t) return
    let s = w.stations[t.resource]
    if (t.status === 'pendiente') {
      s.queue = s.queue.filter((id) => id !== j.id)
      w.stats.withdrawn++
      w.stats.lostWait += w.time - t.at
    }
    if (t.since != null) {
      w.stats.releases++
      s.mean = 0.82 * s.mean + 0.18 * (w.time - t.since)
    }
    log(
      j,
      t.status === 'rechazada'
        ? 'Rechazada'
        : result === 'Completada'
          ? 'Liberación'
          : 'Cancelación',
      s.name,
    )
    j.ticket = null
  }
  function poll() {
    for (let s of w.stations) {
      if (!s.queue.length) continue
      if (!s.enabled) {
        for (let id of [...s.queue])
          finish(find(id), 'Interrumpida', 'recurso retirado')
        continue
      }
      if (s.owner == null) admit(find(s.queue.shift()), s)
    }
  }
  function anchor(j, s, i) {
    let side = s.x < 0 ? -1 : 1
    for (let n = 0; n < 15; n++) {
      let p = [
        s.x + side * (0.73 + Math.floor(n / 3) * 0.65),
        s.z - 1 - i * 0.92 + ((n % 3) - 1) * 0.18,
      ]
      if (
        w.nav.clear(...p, 0.28) &&
        !w.jobs.some(
          (b) =>
            b !== j && b.stage === 'queue' && b.dest && dist(b.dest, p) < 0.65,
        )
      )
        return p
    }
    return null
  }
  return { request, poll, release, anchor }
}
