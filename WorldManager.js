import * as T from 'three'
import { land } from './TerrainManager'
import { village } from './village'
import { createEnvironment } from './EnvironmentSystem'
import { createNPCManager } from './NPCManager'
import { createNavigation } from './NavigationSystem'
export function buildWorld(canvas, scene, cam, events, perf, low) {
  const navigation = createNavigation(),
    block = navigation.block
  let render, sun
  render = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  render.shadowMap.type = T.PCFSoftShadowMap
  perf.resize(render, low)
  scene.background = new T.Color(0xd9c7ac)
  scene.fog = new T.FogExp2(0xdac8ae, 0.013)
  scene.add(new T.HemisphereLight(0xfff4e2, 0x938575, 1.68))
  sun = new T.DirectionalLight(0xffddab, 2.15)
  scene.add(sun, sun.target)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, {
    left: -26,
    right: 26,
    top: 26,
    bottom: -26,
    near: 1,
    far: 120,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.035
  sun.shadow.bias = -0.00025

  const env = land(scene, block),
    flags = village(scene, block)
  const npcs = createNPCManager(scene, navigation, events)
  const draw = createEnvironment(scene, sun, env, flags)
  let current = false
  const alternatives = new Map(),
    surfaces = []
  scene.traverse((node) => {
    if (!node.isSkinnedMesh && node.material?.isMeshStandardMaterial) {
      const m = node.material
      if (!alternatives.has(m))
        alternatives.set(
          m,
          new T.MeshLambertMaterial({
            map: m.map,
            side: m.side,
            vertexColors: m.vertexColors,
            color: m.color,
          }),
        )
      surfaces.push([node, m, alternatives.get(m)])
    }
  })
  function environment(camera, state) {
    if (current !== state.low) {
      for (let [node, normal, compact] of surfaces)
        node.material = state.low ? compact : normal
      current = state.low
    }
    draw(camera, state)
  }
  function dispose() {
    for (const a of npcs.actors) {
      a.mesh.skeleton.dispose()
      a.mat.dispose()
      a.cheap.dispose()
      for (const g of a.cache.values()) g.dispose()
    }
    const resources = new Set([
      ...env.resources,
      ...alternatives.keys(),
      ...alternatives.values(),
    ])
    scene.traverse((o) => {
      if (o.isInstancedMesh) resources.add(o)
      if (o.geometry) resources.add(o.geometry)
      if (o.customDepthMaterial) resources.add(o.customDepthMaterial)
      if (o.shadow) resources.add(o.shadow)
      if (o.material)
        for (let mat of [o.material].flat()) {
          resources.add(mat)
          for (let v of Object.values(mat)) if (v?.isTexture) resources.add(v)
        }
    })
    for (let resource of resources) resource.dispose()
    render.dispose()
  }
  return { render, navigation, npcs, environment, dispose }
}
