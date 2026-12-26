import * as T from 'three'
import { human } from './HumanCharacterSystem'
import { identity } from './Identity'
import { createNavigation } from './NavigationSystem'
import { createInteractions } from './WorldInteractionSystem'
import { measure } from './HandInteractionSystem'
const scene = new T.Scene(),
  actors = [],
  nav = createNavigation()
for (let i = 14; i < 23; i++)
  actors[i] = Object.assign(human(scene, i, identity(i), 0), { id: i })
const c = createInteractions(scene, actors, nav)
c.reset(true)
let maxAge = 0,
  collision = 0,
  start = performance.now(),
  seconds = +(process.argv[2] || 60),
  errors = c.jobs.map(() => []),
  initial = scene.getObjectsByProperty('isMesh', true).length
if (!c.request({ id: 14 }) || c.request({ id: 14 }) || !c.cancel(14))
  throw Error('Reserva')
for (let n = 0; n < seconds * 30; n++) {
  c.update(1 / 30)
  for (const j of c.jobs) {
    if(j.i===2&&['recover','depart','idle'].includes(j.stage)&&j.st.item.position.distanceTo(j.st.usedEnd?j.st.end:j.st.base)>0.001) throw Error('Saco sin apoyo')
    if (j.stage !== 'idle') maxAge = Math.max(maxAge, j.age)
    if (!nav.clear(j.a.u, j.a.v, 0.22)) collision++
    if (
      !Number.isFinite(j.a.root.position.y) ||
      (j.st.owner !== null && j.st.owner !== j.a.id)
    )
      throw Error('estado')
    if (j.a.motion?.grasp) errors[j.i].push(...measure(j.a, j.a.motion))
  }
}
console.log(
  JSON.stringify({
    seconds,
    elapsed: (performance.now() - start) / 1000,
    maxAge,
    collision,
    initial,
    final: scene.getObjectsByProperty('isMesh', true).length,
    stats: c.stats,
    errors: errors.map((e) => {
      e.sort((a, b) => a - b)
      return [e.length, e[Math.floor(e.length * 0.95)], e.at(-1)]
    }),
    state: c.jobs.map((j) => [j.stage, j.a.u, j.a.v, j.last]),
  }),
)
