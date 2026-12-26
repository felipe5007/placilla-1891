import { column } from './Crowd'
import * as T from 'three'
import { h, cos, sin, PI, clamp, hypot } from './TerrainManager'

// Los grupos del fondo representan el paso de tropas. Sus trayectos son ficticios.
export function valley(scene) {
  const obj = new T.Object3D(),
    white = new T.Color(),
    units = 84
  function batch(g, n, c, shadow = false) {
    const b = new T.InstancedMesh(
      g,
      new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }),
      n,
    )
    b.castShadow = shadow
    b.receiveShadow = true
    b.frustumCulled = false
    b.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(b)
    return b
  }
  let torso = batch(
      column([
        [-0.36, 0.18, 0.14],
        [-0.19, 0.15, 0.123],
        [0.125, 0.212, 0.13],
        [0.213, 0.156, 0.078],
        [0.29, 0.054, 0.05],
      ]),
      units,
      0xffffff,
      true,
    ),
    heads = batch(
      column([
        [-0.17, 0.048, 0.06, 0.02],
        [-0.095, 0.075, 0.104],
        [-0.035, 0.081, 0.11],
        [0.045, 0.07, 0.09],
      ]),
      units,
      0xa27959,
    ),
    caps = batch(
      column([
        [-0.155, 0.094, 0.119],
        [-0.095, 0.1, 0.115],
        [-0.073, 0.001, 0.001],
      ]),
      units,
      0x30343c,
    ),
    legs = batch(
      column(
        [
          [-0.455, 0.065, 0.136, 0.054],
          [-0.38, 0.061, 0.088],
          [-0.15, 0.074, 0.075],
          [0.03, 0.065, 0.069],
          [0.31, 0.093, 0.105],
          [0.455, 0.08, 0.08],
        ],
        5,
      ),
      units * 2,
      0x373334,
    ),
    arms = batch(
      column(
        [
          [-0.426, 0.027, 0.036],
          [-0.288, 0.044, 0.046],
          [0.013, 0.057, 0.06],
          [0.243, 0.071, 0.073],
          [0.315, 0.041, 0.048],
        ],
        5,
      ),
      units * 2,
      0xffffff,
    ),
    bags = batch(new T.BoxGeometry(0.37, 0.45, 0.19), units, 0x624933),
    wings = batch(new T.ConeGeometry(0.115, 0.61, 3), 38, 0x302e2b),
    list = [torso, heads, caps, arms, legs, bags, wings]
  for (let i = 0; i < units; i++) {
    white
      .setHex(i < 42 ? 0x2d3642 : 0x504b42)
      .multiplyScalar(0.83 + 0.24 * sin(i * 71))
    torso.setColorAt(i, white)
    arms.setColorAt(2 * i, white)
    arms.setColorAt(2 * i + 1, white)
  }
  function set(b, x, y, z, angle = 0, swing = 0, size = 1, roll = 0) {
    obj.position.set(x, y, z)
    obj.rotation.set(swing, angle, roll, 'YXZ')
    obj.scale.setScalar(size)
    obj.updateMatrix()
    b.setMatrixAt(b.count++, obj.matrix)
  }
  let tint = new T.Color(),
    base = new T.Color(0xc6b9a4),
    ash = new T.Color(0x948d80),
    dusk = new T.Color(0xe4b388)
  return (time, stage, heat, after, low, sun, cam) => {
    let intensity = heat * (1 - after)
    scene.fog.color
      .copy(base)
      .lerp(ash, intensity * 0.85)
      .lerp(dusk, after)
    sun.intensity = 2.3 - 1.35 * intensity - 0.42 * after
    sun.color.setHex(0xffdfb4).lerp(tint.setHex(0xffab71), after)
    for (let b of list) b.count = 0
    for (let i = 0; i < units; i++) {
      let j = i % 42,
        k = j % 14,
        row = (j / 14) | 0,
        side = i < 42 ? 1 : -1
      if (low && row > 0) continue
      let q = time * (0.024 + 0.002 * row) + 0.05 * row,
        ang = ((side * PI) / 2) * (cos(q) >= 0 ? 1 : -1)
      let x = side * (sin(q) * 27 + k * 1.52 - 10),
        z =
          (side === 1 ? -29 : -39) +
          row * 1.62 +
          0.23 * sin(i * 13.5) +
          heat * 1.8 * sin(i * 57.6)
      if (hypot(cam.position.x - x, cam.position.z - z) > (low ? 58 : 87))
        continue
      let size = 0.92 + 0.09 * (1 + sin(51 * i)) * 0.5,
        pace =
          sin(time * 5.25 + i * 2.5) * 0.34 * clamp(Math.abs(cos(q)) * 4, 0, 1),
        y = h(x, z) + Math.abs(sin(pace)) * 0.136 * size
      set(torso, x, y + 1.2 * size, z, ang, 0.05, size)
      set(heads, x, y + 1.66 * size, z, ang, 0, size)
      set(caps, x, y + 1.79 * size, z, ang, 0, size)
      set(bags, x - 0.204 * size * sin(ang), y + 1.31 * size, z, ang, 0, size)
      for (let sign of [-1, 1]) {
        set(
          legs,
          x - 0.455 * size * sin(sign * pace) * sin(ang),
          y + 0.455 * size * cos(pace),
          z + 0.094 * sign,
          ang,
          sign * pace,
          size,
        )
        set(
          arms,
          x + 0.32 * sin(sign * pace) * sin(ang),
          y + 1.08 * size,
          z + 0.224 * sign,
          ang,
          -sign * pace,
          size,
        )
      }
    }
    for (let i = 0; i < 19; i++) {
      let a = time * 0.052 + i * 0.43,
        flap = 0.27 + 0.44 * sin(5 * time + i)
      for (let k of [-1, 1])
        set(
          wings,
          -19 + 29 * cos(a) + k * 0.26,
          13 + sin(i * 81) * 4 + heat * 6 + sin(a) + 0.26 * sin(flap),
          -32 + 11 * sin(a) + i * 0.63,
          0,
          0,
          1,
          k * (PI * 0.5 + flap),
        )
    }
    for (let b of list) b.instanceMatrix.needsUpdate = true
  }
}
