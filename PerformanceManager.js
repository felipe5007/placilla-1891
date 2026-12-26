import * as T from 'three'
export function createPerformanceManager(camera) {
  let statistics = { calls: 0, triangles: 0, geometries: 0, textures: 0 },
    time = 0,
    frames = 0
  function resize(renderer, low) {
    if (!renderer) return
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, (low ? 720 : 1550) / innerWidth),
    )
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.shadowMap.enabled = !low
  }
  const frustum = new T.Frustum(),
    matrix = new T.Matrix4(),
    point = new T.Vector3()
  function sample(renderer, ms, actors, scene) {
    if (!time) {
      time = ms
      return
    }
    frames++
    if (ms - time < 750) return
    let { calls, triangles } = renderer.info.render
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    )
    let visible = 0,
      active = 0,
      objects = 0
    for (const actor of actors) {
      if (actor.present) active++
      if (
        actor.root.visible &&
        frustum.containsPoint(
          point.copy(actor.root.position).setY(actor.root.position.y + 1),
        )
      )
        visible++
    }
    scene.traverseVisible((o) => {
      if (o.isMesh || o.isPoints || o.isSprite) {
        if (
          !o.frustumCulled ||
          (o.isSprite
            ? frustum.intersectsSprite(o)
            : frustum.intersectsObject(o))
        )
          objects++
      }
    })
    statistics = {
      ms: Math.round((ms - time) / frames),
      objects,
      visible,
      active,
      heap: performance.memory?.usedJSHeapSize,
      calls,
      triangles,
      ...renderer.info.memory,
      fps: Math.round((1000 * frames) / (ms - time)),
    }
    frames = 0
    time = ms
  }
  return {
    resize,
    sample,
    reset() {
      time = 0
      frames = 0
    },
    read: () => statistics,
  }
}
