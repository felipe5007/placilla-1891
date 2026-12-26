import * as T from 'three'
import { human } from './HumanCharacterSystem'
import { identity } from './Identity'
import { createNavigation, route } from './NavigationSystem'
import { cognition } from './HumanCognitiveSystem'
import { rank } from './DecisionSystem'
import { visible, pos } from './PerceptionSystem'
const scene = new T.Scene(),
  agents = [],
  nav = createNavigation()
for (let i = 14; i <= 22; i++)
  agents[i] = Object.assign(human(scene, i, identity(i), 1), { id: i })
const c = cognition(scene, agents, nav)
c.reset()
const duration = +(process.argv[2] || 60),
  start = performance.now(),
  heap = [],
  samples = []
for (let i = 0; i < duration * 10; i++) {
  c.update(0.1)
  if (i % 600 === 0) {
    heap.push(process.memoryUsage().heapUsed)
    samples.push(c.stations.filter((s) => s.owner !== null).length)
  }
  for (let s of c.stations)
    if (s.owner !== null && !c.jobs.some((j) => j.id === s.owner && j.st === s))
      throw Error('orphan')
}
console.log(
  JSON.stringify({
    duration,
    elapsed: (performance.now() - start) / 1000,
    stats: c.stats,
    heap,
    samples,
    active: c.stations.map((s) => s.owner),
    agents: c.jobs.map((j) => [
      j.id,
      j.goal,
      j.stage,
      j.count,
      j.replans,
      j.stuck,
      Object.keys(j.known),
      j.history.slice(0, 4).map((e) => [e.goal, e.result, e.reason]),
    ]),
  }),
)
