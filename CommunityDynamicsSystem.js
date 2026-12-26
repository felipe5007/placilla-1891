// Mutual ties, not physical adjacency. Test only the strongest few neighbours.
export function story(w, type, ids, detail, ref, weight = 1) {
  const u = w.society
  const e = {
    id: ++u.serial,
    at: w.time,
    type,
    ids: [...ids],
    detail,
    ref,
    weight,
  }
  // Keep a small contemporary record even after the working queue expires.
  e.context = ids.map((id) => {
    const j = w.jobs.find((x) => x.id === id)
    if (!j) return { id }
    const links = ids
      .filter((x) => x !== id)
      .map((x) => j.psy.net.edges[x])
      .filter(Boolean)
    return {
      id,
      x: +j.a.u.toFixed(2),
      z: +j.a.v.toFixed(2),
      goal: j.goal,
      role: j.psy.net.role,
      uid: j.uid,
      changes: links.flatMap((edge) =>
        edge.history
          .filter(
            (item) =>
              item.at === w.time &&
              ((type === 'Confianza recuperada' && item.type === detail) ||
                (type === 'Reenvío' && item.source === '#' + ref) ||
                (type !== 'Reenvío' &&
                  item.type === 'Encargo conjunto' &&
                  u.groups.some(
                    (g) => g.id === ref && g.members.includes(id),
                  ))),
          )
          .map((item) => [item.to, item.before, item.after]),
      ),
    }
  })
  e.provenance = u.interventionAt != null ? 'entorno intervenido' : u.scenario
  u.journal.unshift(e)
  if (u.journal.length > 96) u.journal.pop()
  w.stats.soc.stories++
  w.observer?.('diario', e)
}
export function circles(w) {
  let u = w.society
  if (w.time < u.check) return
  u.check = w.time + 30
  let links = {},
    active = new Set()
  for (const j of w.jobs) {
    let edges = Object.values(j.psy.net.edges).filter(
      (e) =>
        e.id >= 0 &&
        e.n >= 3 &&
        e.f > 0.14 &&
        e.trust >= 0.49 &&
        w.time - e.last < 360,
    )
    links[j.id] = edges
      .sort((a, b) => b.f + 0.15 * b.shared - (a.f + 0.15 * a.shared))
      .slice(0, 5)
      .map((e) => e.id)
  }
  for (let x in links)
    for (let y of links[x])
      if (y > +x && links[y]?.includes(+x))
        for (let z of links[y])
          if (
            z > y &&
            links[x].includes(z) &&
            links[z]?.includes(+x) &&
            links[z].includes(y)
          ) {
            let ids = [+x, y, z],
              key = ids.join('-')
            active.add(key)
            let a = (u.circles[key] ??= { ids, start: w.time, hits: 0 })
            a.last = w.time
            if (++a.hits === 3) {
              w.stats.soc.communities++
              story(
                w,
                'Círculo recurrente',
                ids,
                'Tres controles con vínculos mutuos',
                key,
              )
            }
          }
  for (let [key, a] of Object.entries(u.circles))
    if (!active.has(key) && (a.hits < 3 || w.time - a.last > 90)) {
      if (a.hits >= 3)
        story(
          w,
          'Distanciamiento',
          a.ids,
          'Sin renovar el vínculo triangular durante 90 s',
          key,
        )
      delete u.circles[key]
    }
}
