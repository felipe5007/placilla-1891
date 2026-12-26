import { factors } from './PersonalContinuitySystem'
import { cognition } from './HumanCognitiveSystem'
import { human, release } from './HumanCharacterSystem'
import { Scene } from 'three'
import { createNavigation } from './NavigationSystem'
export function trial(c, j, off, physical, seconds = 60) {
  const scene = new Scene(),
    actors = []
  for (const b of c.jobs)
    actors[b.id] = Object.assign(human(scene, b.id, { ...b.a.p }, 1), {
      id: b.id,
    })
  const copy = cognition(scene, actors, createNavigation()),
    seed = c.snapshot()
  copy.reset()
  let result = []
  try {
    for (let variant of [0, 1]) {
      if (!copy.restore(seed)) throw Error('No se pudo copiar el estado')
      let x = copy.jobs.find((a) => a.id === j.id),
        p = x.psy,
        beg = copy.stats.completed,
        initial = p.serial
      if (variant) {
        for (let k of off) p.off[k] = true
        if (physical) p.n.sed = 1
      }
      let series = []
      for (let i = 0; i < seconds * 10; i++) {
        copy.update(0.1)
        if (i % 10 === 0)
          series.push({
            t: i / 10 + 0.1,
            uid: x.uid,
            goal: x.goal,
            stage: x.stage,
            pos: [x.a.u, x.a.v],
            mood: p.mood,
            body: p.body,
            mem: p.serial,
            learning: Object.values(p.learn).map((s) => s.value),
            social: { ...p.social },
            completed: copy.stats.completed - beg,
          })
      }
      result.push({
        variant,
        off: variant ? off : [],
        physical: !!variant && physical,
        initial: seed.time,
        actor: x.name,
        completed: copy.stats.completed - beg,
        episodes: p.serial - initial,
        goals: series
          .filter((a, i) => a.goal && (!i || a.uid !== series[i - 1].uid))
          .map((a) => a.goal),
        series,
        timeline: p.timeline,
      })
    }
  } finally {
    actors.forEach(release)
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
  }
  return result
}
export function observer(c, panel, chosen, auto, pause) {
  const d = document.createElement('details')
  d.open = auto
  d.id = 'life'
  panel.querySelector('#readout').prepend(d)
  d.innerHTML = `<summary style="color:#f2ca89;font-weight:bold">NPC LIFE OBSERVER</summary>
 <select id="lifeMode"><option>Jornada personal</option><option>Life Timeline</option><option>Proyecto e intenciones</option><option>Memoria agrupada</option><option>Encuentros</option><option>Comparar trayectorias</option></select>
 <div id="lifeData" style="white-space:pre-line;line-height:1.52;overflow-wrap:anywhere;padding:9px 0"></div>
 <div id="twin" hidden>Excluir aportes de utilidad en B
 ${factors.map((k) => '<label><input type=checkbox value="' + k + '">' + k + '</label>').join(' ')}
 <label><input type=checkbox value="sed">Sed máxima en B</label>
 <button id="pair">Simular 60 s A/B</button><button id="pairJSON">JSON</button><button id="off">Aplicar exclusiones al NPC</button>
 <div id="comparison" style="white-space:pre-line"></div></div>`
  let q = (k) => d.querySelector('#' + k),
    get = () => c.jobs[chosen()],
    list = () => [...d.querySelectorAll('input:checked')].map((e) => e.value),
    data
  q('pair').onclick = () => {
    pause(true)
    try {
      data = trial(
        c,
        get(),
        list().filter((k) => k !== 'sed'),
        list().includes('sed'),
      )
      q('comparison').innerText = data
        .map(
          (x) =>
            (x.variant ? 'B' : 'A') +
            ' · ' +
            x.actor +
            ' · ' +
            x.completed +
            ' completadas en la población · ' +
            x.episodes +
            ' recuerdos\n' +
            x.goals.join(' → '),
        )
        .join('\n')
    } catch (e) {
      q('comparison').innerText = e.message
    }
  }
  q('pairJSON').onclick = () => {
    if (!data) return
    const a = document.createElement('a')
    a.download = 'Trayectorias.json'
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)]))
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 500)
  }
  q('off').onclick = () => {
    get().psy.off = Object.fromEntries(list().map((k) => [k, true]))
    if (list().includes('sed')) get().n.sed = 1
  }
  return () => {
    if (!d.open) return
    let j = get(),
      p = j.psy,
      m = q('lifeMode').selectedIndex,
      b = p.project
    let lines = [
      j.name +
        ' · ' +
        Math.floor(c.time / 60) +
        ' min ' +
        Math.floor(c.time % 60) +
        ' s',
    ]
    q('twin').hidden = m !== 5
    if (m === 0)
      lines.push(
        p.bio.job + ' · ' + p.bio.origin,
        'Ahora · ' + (j.goal || j.stage) + ' / ' + j.stage,
        'Sed ' + j.n.sed.toFixed(2) + ' · fatiga ' + j.n.cansancio.toFixed(2),
        p.face + ' · ánimo ' + p.mood.toFixed(2),
        'Proyecto · ' + b.steps.join(' + ') + ' · ' + b.cycles + ' ciclos',
        'Pendiente · ' + (p.plans.map((e) => e.goal).join(', ') || '—'),
        'Recuerdos ' + p.episodes.length + ' · hitos ' + p.life.length,
        'Visitas · ' +
          j.visited
            .slice(-3)
            .map((x) => x.map(Math.round).join(','))
            .join(' / '),
        ...p.timeline.slice(0, 4).map((e) => e.type + ' · ' + e.detail),
      )
    if (m === 1)
      lines.push(
        ...p.timeline.map(
          (e) =>
            e.at.toFixed(1) +
            ' s · ' +
            e.type +
            ' #' +
            (e.id ?? '—') +
            '\n' +
            e.detail,
        ),
      )
    if (m === 2)
      lines.push(
        'Responsabilidad · ' + b.duty,
        'Proyecto · ' + b.steps.join(' + '),
        'Hecho · ' + b.done.join(', ') + ' · ciclos ' + b.cycles,
        ...[...p.plans, ...p.archive].map(
          (e) =>
            e.id +
            ' · ' +
            e.key +
            ' · ' +
            e.status +
            '\n' +
            e.reason +
            ' · desde ' +
            Math.round(e.created) +
            ' hasta ' +
            Math.round(e.until),
        ),
      )
    if (m === 3)
      lines.push(
        'Olvidados · ' + p.lost.join(', '),
        ...Object.values(p.groups)
          .filter((g) => g.n > 1)
          .map((g) => g.n + ' × ' + (g.key || g.goal) + ' · ' + g.cause),
        ...Object.entries(p.learn).map(
          ([k, s]) =>
            k + ' · ' + s.n + ' intentos · expectativa ' + s.rate.toFixed(2),
        ),
      )
    if (m === 4)
      lines.push(
        ...Object.entries(p.threads).map(
          ([id, h]) =>
            'NPC ' +
            id +
            ' · ' +
            h.visits +
            ' encuentros · ' +
            h.topic +
            '\n' +
            h.lines.join('\n'),
        ),
      )
    if (m === 5)
      lines.push(
        'Dos copias del estado actual. Solo B recibe los cambios. Activos en vivo · ' +
          Object.keys(p.off).join(', '),
      )
    q('lifeData').innerText = lines.join('\n')
  }
}

// El observador clásico conserva la simulación A/B. La vista territorial
// recibe la misma selección activa del World Observer y sus cortes diarios.
export {atlas as longitudinalObserver} from './HumanLifeAtlas'
