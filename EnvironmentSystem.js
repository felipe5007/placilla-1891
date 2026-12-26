import { r, sin, PI, clamp, h, texture } from './TerrainManager'
import * as T from 'three'
import { valley } from './valley'
export function weather(dt, stage, heat, after, march) {
  heat = clamp(heat + dt * (stage >= 2 ? 0.23 : -0.18), 0, 1)
  after = clamp(after + dt * (stage === 4 ? 0.17 : -0.25), 0, 1)
  march += dt * (0.84 + 1.95 * heat) * (1 - 0.92 * after)
  return { heat, after, march }
}
export function createEnvironment(scene, sun, env, flags) {
  const parade = valley(scene),
    smoke = []
  let dust
  let map = texture(128, (g, n) => {
    let a = g.createRadialGradient(64, 64, 2, 64, 64, 64)
    a.addColorStop(0, '#fff')
    a.addColorStop(0.5, '#ffffff68')
    a.addColorStop(1, '#fff0')
    g.fillStyle = a
    g.fillRect(0, 0, n, n)
  })
  for (let i = 0; i < 72; i++) {
    let f = new T.Sprite(
      new T.SpriteMaterial({
        map,
        color: i % 2 ? 0x615648 : 0x8a8277,
        transparent: true,
        depthWrite: false,
      }),
    )
    scene.add(f)
    smoke.push(f)
  }
  let a = []
  for (let i = 0; i < 1100; i++) a.push(r(56) - 28, r(9) - 2, r(56) - 28)
  dust = new T.Points(
    new T.BufferGeometry().setAttribute(
      'position',
      new T.Float32BufferAttribute(a, 3),
    ),
    new T.PointsMaterial({
      color: 0xffe4ad,
      size: 0.023,
      transparent: true,
      opacity: 0.56,
    }),
  )
  scene.add(dust)
  return function draw(
    cam,
    { t, x, z, stage, heat, after, march, low, smokeLevel, crouch, panic },
  ) {
    sun.position.set(x + 21.12, 18.72, z - 48)
    sun.target.position.set(x, 0, z)
    scene.fog.density =
      0.0078 + smokeLevel * (crouch ? 0.021 : 0.047) + (panic ? 0.008 : 0)
    env(t, cam, low)
    flags(t)
    parade(march, stage, heat, after, low, sun, cam)
    dust.position.x = sin(t * 0.18) * 6
    smoke.forEach((o, i) => {
      let j = i % 6,
        [u, v] = [
          [-23, -26],
          [24, -32],
          [-35, 11],
          [15, -7],
          [-4, -4],
          [2, -1],
        ][j],
        p = (i * 0.117 + t * 0.081) % 1
      o.visible = after < 1 && (j < 2 || heat > 0)
      if (o.visible) {
        o.position.set(
          u + p * 8 + sin(i),
          h(u, v) + p * (j < 4 ? 23 : 5),
          v + sin(i * 12) * 1.7,
        )
        o.scale.setScalar(3 + p * 12)
        o.material.opacity =
          sin(p * PI) * (j < 2 ? 0.22 + 0.23 * heat : 0.41 * heat) * (1 - after)
      }
    })
  }
}
