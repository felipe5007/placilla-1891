import * as T from 'three'
import { h } from './Ground'
import { furniture } from './Props'
import { sockets } from './HandInteractionSystem'
const V = T.Vector3
export const layout = [
  ['Banco', -6, 22, 'Sentarse'],
  ['Agua', -3, 22, 'Beber'],
  ['Suministros', 0.1, 22, 'Transportar'],
  ['Diálogo A', 4.5, 22, 'Conversar'],
  ['Diálogo B', 5.82, 22, 'Conversar'],
  ['Fogata', -6, 27, 'Descansar'],
  ['Puerta', -3, 27, 'Manipular'],
  ['Silla', 0.3, 27, 'Sentarse'],
  ['Barril', 3.5, 27, 'Observar'],
]
export function campObjects(scene, actors, nav, dynamic = false) {
  const group = new T.Group()
  scene.add(group)
  const wood = 0x74482f,
    oak = 0x94623b,
    iron = 0x403937,
    linen = 0xb69966
  function mesh(g, geometry, color, x, y, z) {
    const o = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ color, roughness: 0.88 }),
    )
    o.position.set(x, y, z)
    o.castShadow = true
    o.receiveShadow = true
    g.add(o)
    return o
  }
  function box(g, x, y, z, w, H, d, c = wood) {
    return mesh(g, new T.BoxGeometry(w, H, d), c, x, y, z)
  }
  function drum(g, x, y, z, r, H, c) {
    return mesh(g, new T.CylinderGeometry(r, r * 0.97, H, 14), c, x, y, z)
  }
  function barrel(g, x, z) {
    drum(g, x, 0.385, z, 0.295, 0.86, oak)
    for (const y of [0.09, 0.62, 0.79]) drum(g, x, y, z, 0.306, 0.05, iron)
    drum(g, x, 0.824, z, 0.266, 0.015, wood)
  }
  const stations = (
    dynamic ? [...layout, ['Agua norte', 6, 27, 'Beber']] : layout
  ).map(([name, x, z, action], id) => {
    const i = id === 9 ? 1 : id
    const a = actors[14 + i],
      k = dynamic ? 1 : a.root.scale.x
    const station = {
      id,
      i,
      name,
      x,
      z,
      k,
      action,
      owner: null,
      home: [x, z - 1.75],
      yaw:
        i === 0 || i === 7
          ? Math.PI
          : i === 3
            ? Math.PI * 0.5
            : i === 4
              ? -Math.PI * 0.5
              : 0,
    }
    const { group: g, item } = furniture(
      group,
      i === 1 ? 'Beber' : i === 0 || i === 7 ? 'Sentarse' : 'Reposo',
      x,
      h(x, z),
      z,
      k,
    )
    station.group = g
    const block = (u, v, r) =>
      nav.block(
        x + u * k,
        z + v * k,
        r * k,
        'campamento',
        () => group.visible && g.visible,
      )
    if (i === 0 || i === 7) {
      g.rotation.y = Math.PI
      if (i === 7) {
        g.children[0].scale.x = 0.61
        for (let j = 1; j <= 2; j++) g.children[j].position.x *= 0.63
        for (let j of [-1, 1]) box(g, j * 0.24, 0.68, -0.54, 0.046, 0.61, 0.046)
        box(g, 0, 0.925, -0.54, 0.54, 0.139, 0.05, oak)
      }
      for (let u of [-0.22, 0, 0.22]) block(u, 0.455, 0.134)
      station.anchor = new V(x, h(x, z) + 0.427 * k, z + 0.348 * k)
    }
    if (i === 1) {
      station.item = item
      station.grips = sockets(item, 'asa')
      station.base = new V(0.31, 0.907, 0.32)
      item.position.copy(station.base)
      barrel(g, -0.62, 0.53)
      box(g, -0.34, 0.35, 0.95, 1.46, 0.56, 0.39, wood)
      box(g, -0.34, 0.64, 0.95, 1.34, 0.018, 0.31, 0x546967)
      for (let j of [-1, 1])
        box(g, -0.34, 0.648, 0.95 + j * 0.195, 1.46, 0.08, 0.038, oak)
      block(0.45, 0.41, 0.258)
      block(-0.62, 0.53, 0.31)
      block(-0.2, 0.96, 0.37)
    }
    if (i === 2) {
      const bag = new T.Group()
      g.add(bag)
      mesh(bag, new T.SphereGeometry(1, 18, 10), linen, 0, 0, 0).scale.set(
        0.177,
        0.111,
        0.143,
      )
      for (let s of [-1, 1])
        box(bag, s * 0.156, 0.01, 0, 0.031, 0.096, 0.135, 0x916e48)
      station.item = bag
      station.grips = sockets(bag, 'saco')
      station.base = new V(0, 0.636, 0.415)
      station.end = new V(2 / k, 0.636 + (h(x + 2, z) - h(x, z)) / k, 0.415)
      bag.position.copy(station.base)
      for (const p of [station.base, station.end]) {
        box(g, p.x, p.y - 0.141, 0.415, 0.59, 0.06, 0.4, oak)
        for (let j of [-1, 1])
          box(g, p.x + j * 0.234, p.y - 0.43, 0.415, 0.069, 0.55, 0.33)
        block(p.x, 0.51, 0.203)
      }
      station.dest = [x + 2, z]
    }
    if (i === 5) {
      for (let j = 0; j < 10; j++)
        mesh(
          g,
          new T.DodecahedronGeometry(0.137),
          0x665848,
          0.45 * Math.cos(j * 0.628),
          0.055,
          0.99 + 0.45 * Math.sin(j * 0.628),
        )
      for (let s of [-1, 1])
        box(g, 0, 0.135, 0.99, 0.75, 0.092, 0.116, 0x352822).rotation.y =
          s * 0.74
      station.fire = mesh(
        g,
        new T.ConeGeometry(0.228, 0.47, 8),
        0xff8e36,
        0,
        0.377,
        0.99,
      )
      station.fire.material.emissive.setHex(0xf36116)
      station.glow = new T.PointLight(0xffa448, 1.3, 3.4)
      g.add(station.glow)
      station.glow.position.set(0, 0.58, 0.99)
      block(0, 0.99, 0.59)
    }
    if (i === 6) {
      const pivot = new T.Group()
      g.add(pivot)
      pivot.position.set(-0.57, 0, 0.49)
      station.pivot = pivot
      for (let n = 0; n < 7; n++)
        box(pivot, 0.064 + 0.128 * n, 1, 0, 0.125, 2, 0.051, n % 2 ? wood : oak)
      for (let j of [0.25, 1.76])
        box(pivot, 0.45, j, -0.044, 0.914, 0.081, 0.045, iron)
      const knob = mesh(
        pivot,
        new T.SphereGeometry(0.037, 10, 8),
        0xbb9451,
        0.788,
        1.086,
        -0.069,
      )
      station.item = knob
      station.grips = sockets(knob, 'manilla')
      for (let j of [-0.64, 0.4]) box(g, j, 1, 0.49, 0.096, 2.26, 0.16)
      box(g, -0.12, 2.09, 0.49, 1.12, 0.13, 0.151)
      for (const side of [-1, 1]) {
        box(g, -0.12 + side * 1.02, 1, 0.57, 1, 2.11, 0.14, 0xc39c6e)
        box(g, -0.12 + side * 1.47, 1, 1.25, 0.15, 2.11, 1.55, 0xb78b5f)
        block(-0.12 + side * 1.47, 1.35, 0.67)
      }
      box(g, -0.12, 2.19, 1.26, 3.35, 0.145, 1.95, 0x854c35).rotation.x = 0.135
      for (let j = -3; j <= 3; j++) block(j * 0.42 - 0.12, 0.66, 0.31)
    }
    if (i === 8) {
      barrel(g, 0.1, 0.55)
      block(0.1, 0.55, 0.29)
      const lid = drum(g, 0.1, 0.86, 0.55, 0.291, 0.043, wood)
      station.item = lid
      station.grips = sockets(lid, 'tapa')
      station.grips[0].position.set(0.12, 0.045, -0.219)
      box(lid, 0.12, 0.045, -0.219, 0.102, 0.065, 0.043, iron)
    }
    return station
  })
  return { group, stations }
}
