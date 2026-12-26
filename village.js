import * as T from 'three'
import { grain } from './Surface'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { h, r, PI, texture, sin, cos } from './TerrainManager'
const wood = 0x64462f,
  dark = 0x352c25,
  linen = 0xc6b899,
  skin = 0xb07a56,
  cloth = 0x303c49
let material = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
})
const weave = grain(true)
weave.wrapS = weave.wrapT = T.RepeatWrapping
weave.repeat.set(1.1, 2)
const worn = new T.MeshStandardMaterial({
  map: weave,
  roughnessMap: weave,
  roughness: 1,
  bumpMap: weave,
  bumpScale: 0.008,
  vertexColors: true,
  side: T.DoubleSide,
})
function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
function shape(g, geo, c, x, y, z, w, l, d, rx = 0, rz = 0) {
  let o = new T.Mesh(geo)
  o.position.set(x, y, z)
  o.scale.set(w, l, d)
  o.rotation.set(rx, 0, rz)
  o.userData.c = c
  g.add(o)
  return o
}
let ball = new T.SphereGeometry(1, 10, 8),
  box = new T.BoxGeometry(),
  rod = new T.CylinderGeometry(0.78, 1, 1, 9)
const B = (g, ...a) => shape(g, box, ...a),
  O = (g, ...a) => shape(g, ball, ...a),
  C = (g, ...a) => shape(g, rod, ...a)
function pack(g) {
  let all = []
  for (let o of [...g.children])
    if (o.isMesh && o.userData.c != null) {
      o.updateMatrix()
      let a = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      a.applyMatrix4(o.matrix)
      let colors = [],
        c = new T.Color(o.userData.c)
      for (let i = 0; i < a.attributes.position.count; i++)
        colors.push(c.r, c.g, c.b)
      a.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      all.push(a)
      g.remove(o)
    }
  if (all.length) {
    let m = new T.Mesh(mergeGeometries(all), g.userData.rural ? worn : material)
    m.castShadow = m.receiveShadow = true
    g.add(m)
  }
  return g
}
export function village(scene, block) {
  let flags = [],
    camp = (x, z) => {
      let g = group(scene, x, h(x, z), z)
      g.userData.rural = true
      return g
    }
  let flag = texture(384, (g, n) => {
    g.fillStyle = '#ece3cb'
    g.fillRect(0, 0, n, n)
    g.fillStyle = '#ae3228'
    g.fillRect(0, n / 2, n, n)
    g.fillStyle = '#223963'
    g.fillRect(0, 0, 128, 192)
    g.fillStyle = 'white'
    g.beginPath()
    for (let j = 0; j < 10; j++) {
      let a = (j * PI) / 5,
        d = j % 2 ? 16 : 39
      g.lineTo(64 + sin(a) * d, 96 - cos(a) * 1.5 * d)
    }
    g.fill()
  })
  for (let [x, z] of [
    [5, 5],
    [-6, -15],
  ]) {
    let g = camp(x, z)
    C(g, wood, 0, 2.6, 0, 0.057, 5.5, 0.057)
    pack(g)
    block(x, z, 0.16)
    let f = new T.Mesh(
      new T.PlaneGeometry(1.95, 1.3, 22, 5).translate(0.975, 4.58, 0),
      new T.MeshLambertMaterial({ map: flag, side: T.DoubleSide }),
    )
    flags.push(f)
    g.add(f)
  }
  for (let [x, z] of [
    [8, 9],
    [9, 4],
    [9, -1],
    [-10, -14],
    [-10, -19],
    [-16, -14],
    [-16, -19],
    [14, 6],
  ]) {
    let g = camp(x, z)
    for (let j of [-1, 1]) {
      B(
        g,
        x === 8 ? 0xeedab0 : z < 0 ? 0xb9ad90 : 0xd1c9b1,
        j * 0.87,
        0.94,
        0,
        0.06,
        3.18,
        4.5,
        0,
        j * 0.61,
      )
      C(g, wood, 0, 1, j * 2.24, 0.055, 2.53, 0.055)
      for (let i = -2; i <= 2; i++)
        B(g, 0x8c7c60, j * 0.9, 0.97, i, 0.07, 3.22, 0.033, 0, j * 0.61)
    }
    B(g, wood, 0, 2.27, 0, 0.13, 0.13, 4.8)
    pack(g)
    for (let i of [-1, 1])
      for (let j = -4; j <= 4; j++)
        block(x + i * 1.34, z + j * 0.52, 0.36, 'carpa')
  }
  for (let [x, z] of [
    [-14, 7],
    [-24, 6],
    [16, -20],
  ]) {
    let g = camp(x, z)
    B(
      g,
      x === -14 ? 0xffe7c0 : x === 16 ? 0xdfcbb0 : 0xccaa84,
      0,
      1,
      0,
      8,
      4,
      5,
    )
    B(g, 0x92634a, 0, 0.13, 0, 8.04, 0.5, 5.08)
    for (let n = 0; n < 34; n++)
      B(
        g,
        n % 2 ? 0xb17a57 : 0x9e694e,
        n * 0.237 - 3.91,
        0.27 + 0.055 * sin(n * 61),
        2.555,
        0.224,
        0.21 + 0.072 * cos(n),
        0.046,
      )
    for (let edge of [-1, 1]) {
      for (let n = 0; n < 14; n++)
        B(
          g,
          0x955633,
          edge * 4.021,
          3 + n * 0.068,
          0,
          0.09,
          0.076,
          4.95 - n * 0.341,
        )
      for (let n = -2; n <= 2; n++)
        B(g, 0x926343, edge * 4.048, 1.57, n * 0.16, 0.085, 1.02, 0.14)
      for (let n of [-1, 1])
        B(g, dark, edge * 4.102, 1.57 + n * 0.29, 0, 0.066, 0.07, 0.94)
    }
    if (x !== -24) {
      B(g, 0x86503b, 0, 2.65, 3.43, 8.8, 0.15, 2.41, 0.21)
      for (let n = -22; n <= 22; n++)
        C(
          g,
          n % 2 ? 0xb66042 : 0x924831,
          n * 0.195,
          2.74,
          3.43,
          0.104,
          2.41,
          0.104,
          PI / 2 + 0.21,
        )
      B(g, wood, 0, 2.35, 4.37, 8.41, 0.18, 0.16)
      for (let n of [-3.91, -1.44, 1.44, 3.91]) {
        C(g, wood, n, 1.14, 4.36, 0.105, 2.83, 0.105)
        B(
          g,
          wood,
          n - Math.sign(n) * 0.25,
          2.04,
          4.35,
          0.095,
          0.82,
          0.105,
          0,
          Math.sign(n) * 0.75,
        )
        block(x + n, z + 4.36, 0.15, 'corredor')
      }
    } else
      for (let n = -20; n <= 20; n++)
        B(
          g,
          n % 3 === 0 ? 0x875337 : 0x9e6d46,
          n * 0.19,
          1.49,
          2.56,
          0.174,
          2.99,
          0.11,
        )
    for (let n = 0; n < 8; n++)
      B(
        g,
        n % 2 ? 0x7e5137 : 0x745037,
        n * 0.17 - 0.59,
        1.11,
        2.65,
        0.159,
        2.23,
        0.08,
      )
    for (let n of [0.25, 1.75]) B(g, dark, 0, n, 2.72, 1.43, 0.09, 0.05)
    O(g, 0xb49b57, 0.42, 1.1, 2.77, 0.042, 0.042, 0.042)
    for (let n of [-2.6, 2.6]) {
      B(g, wood, n, 0.93, 2.67, 1.53, 0.11, 0.26)
      for (let k of [-1, 1])
        for (let l = 0; l < 4; l++)
          B(
            g,
            0x466459,
            n + k * (0.72 + l * 0.115),
            1.56,
            2.59,
            0.105,
            1.22,
            0.092,
          )
    }
    for (let j of [-1, 1]) {
      B(g, 0x794634, 0, 3.43, j * 1.53, 9, 0.21, 3.37, j * 0.36)
      for (let i = -22; i <= 22; i++)
        C(
          g,
          i % 2 ? 0x94523d : 0x834a34,
          i * 0.196,
          3.53,
          j * 1.53,
          0.108,
          3.4,
          0.108,
          PI / 2 + j * 0.36,
        )
      B(g, wood, 0, 1, j * 2.53, 1.36, 2.5, 0.1)
      for (let i of [-2.6, 2.6]) {
        B(g, dark, i, 1.57, j * 2.53, 1.25, 1.25, 0.1)
        B(g, wood, i, 1.57, j * 2.62, 0.075, 1.27, 0.08)
        B(g, wood, i, 1.57, j * 2.62, 1.3, 0.08, 0.08)
      }
    }
    B(g, 0x9a7759, 2, 3.96, 0, 0.6, 2.2, 0.65)
    pack(g)
    for (let i = -3; i <= 3; i++)
      for (let j of [-1.55, 0, 1.55]) block(x + i, z + j, 1.14, 'edificio')
    for (let i = -4; i <= 4; i++)
      for (let side of [-1, 1]) block(x + i, z + side * 2.39, 0.49, 'edificio')
    for (let i = -2; i <= 2; i++)
      for (let side of [-1, 1]) block(x + side * 3.91, z + i, 0.5, 'edificio')
  }
  for (let [x, z] of [
    [-5, 2],
    [6, -13],
  ]) {
    let g = camp(x, z)
    B(g, wood, 0, 0.87, 0, 1.55, 0.18, 2.5)
    for (let j of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        B(g, 0x90643a, j * 0.76, 1.02 + i * 0.21, 0, 0.09, 0.18, 2.55)
      B(g, wood, j * 0.56, 0.8, -2, 0.1, 0.11, 3)
      shape(
        g,
        new T.TorusGeometry(0.72, 0.066, 6, 30),
        dark,
        j * 0.93,
        0.74,
        0,
        1,
        1,
        1,
      ).rotation.y = PI / 2
      for (let i = 0; i < 7; i++)
        B(g, wood, j * 0.93, 0.74, 0, 0.07, 1.44, 0.06, (i * PI) / 7)
      C(g, dark, j * 0.93, 0.74, 0, 0.15, 0.32, 0.15, 0, PI / 2)
    }
    for (let j of [-0.5, 0.5]) {
      O(g, linen, j, 1.17, 0, 0.39, 0.33, 0.79)
      block(x, z + j, 1)
    }
    pack(g)
    let a = camp(x, z - 4.35),
      brown = 0x663b25
    O(a, brown, 0, 1.31, 0, 0.42, 0.53, 1.11)
    O(a, brown, 0, 1.76, -0.89, 0.32, 0.81, 0.35, -0.52)
    O(a, brown, 0, 2.2, -1.4, 0.24, 0.3, 0.52, 0.57)
    O(a, dark, 0, 1.99, -1.77, 0.2, 0.2, 0.21)
    O(a, dark, 0, 1.66, -0.67, 0.17, 0.87, 0.23, -0.59)
    O(a, dark, 0, 0.99, 1.05, 0.12, 0.72, 0.14, -0.22)
    B(a, wood, 0, 1.82, 0, 0.86, 0.1, 0.83)
    for (let j of [-1, 1]) {
      C(a, brown, j * 0.14, 2.57, -1.21, 0.068, 0.22, 0.07)
      O(a, 0x191615, j * 0.22, 2.29, -1.39, 0.033, 0.04, 0.047)
      for (let k of [-1, 1]) {
        C(a, brown, j * 0.24, 0.69, k * 0.71, 0.102, 1.25, 0.12, k * 0.085)
        O(a, dark, j * 0.24, 0.12, k * 0.74, 0.124, 0.12, 0.17)
      }
    }
    pack(a)
    block(x, z - 4.35, 0.87)
    block(x, z - 5.42, 0.55)
  }
  for (let [x, z] of [
    [-6, -9],
    [5, 9],
    [3, -16],
    [-8, 1],
  ]) {
    let g = camp(x, z)
    for (let j = 0; j < 2; j++) {
      B(g, wood, j * 0.87, 0.36, 0, 0.84, 0.8, 0.88)
      for (let k of [-1, 1])
        B(g, dark, j * 0.87 + k * 0.31, 0.36, 0, 0.072, 0.84, 0.91)
    }
    pack(g)
    block(x + 0.4, z, 0.91)
  }
  for (let j of [-1, 1]) {
    let g = camp(0, 0)
    for (let i = 0; i < 18; i++) {
      let x = j * (21 + i * 1.8),
        z = 14 + sin(x * 0.15) * 3,
        y = h(x, z) - h(0, 0)
      C(g, wood, x, y + 0.43, z, 0.09, 1.4, 0.09)
      if (i < 17) {
        const X = x + 1.8 * j,
          Z = 14 + sin(0.15 * X) * 3,
          Y = h(X, Z) - h(0, 0),
          dx = X - x,
          dz = Z - z,
          dy = Y - y
        for (let k of [0.36, 0.81]) {
          let rail = B(
            g,
            wood,
            (x + X) / 2,
            (y + Y) / 2 + k,
            (z + Z) / 2,
            Math.hypot(dx, dy, dz) + 0.05,
            0.11,
            0.075,
          )
          rail.quaternion.setFromUnitVectors(
            new T.Vector3(1, 0, 0),
            new T.Vector3(dx, dy, dz).normalize(),
          )
        }
      }
      block(x, z, 0.18, 'cerco')
      if (i < 17) {
        for (let m = 1; m <= 4; m++) {
          let u = x + j * m * 0.36
          block(u, 14 + sin(u * 0.15) * 3, 0.13, 'cerco')
        }
      }
    }
    pack(g)
  }
  const fire = settlement(scene, camp, block)
  return (t) => {
    fire(t)
    flags.forEach((f) => {
      let a = f.geometry.attributes.position
      for (let i = 0; i < a.count; i++) {
        let x = a.getX(i)
        a.setZ(i, x * 0.12 * sin(x * 5 - t * 4 + a.getY(i)))
      }
      a.needsUpdate = true
      f.geometry.computeVertexNormals()
    })
  }
}
// Repetir un uniforme conserva la geometría compartida y crea articulaciones independientes.
const templates = new WeakMap()
export function person(scene, i) {
  let cache = templates.get(scene)
  if (!cache) {
    cache = new Map()
    templates.set(scene, cache)
  }
  const key = i < 2 ? i : (i % 12) + 2
  if (!cache.has(key)) {
    const actor = makePerson(scene, i)
    cache.set(key, actor)
    return actor
  }
  const src = cache.get(key)
  const root = src.root.clone(),
    body = root.children[0]
  scene.add(root)
  return {
    root,
    body,
    limbs: src.limbs.map(
      (limb) => body.children[src.body.children.indexOf(limb)],
    ),
  }
}
function makePerson(scene, i) {
  let root = group(scene),
    body = group(root, 0, 0.9),
    coat = i === 0 ? 0x77533d : i === 1 ? linen : i % 3 ? cloth : 0x55534a,
    pants = i % 2 ? 0x514d43 : 0x484751,
    limbs = []
  C(body, coat, 0, 0.25, 0, 0.238, 0.69, 0.166)
  O(body, coat, 0, 0.51, 0, 0.25, 0.124, 0.153)
  C(body, dark, 0, 0.126, 0, 0.244, 0.078, 0.177)
  B(body, 0xb79757, 0, 0.126, 0.167, 0.078, 0.06, 0.018)
  B(body, 0x77543b, 0, 0.364, 0.156, 0.079, 0.59, 0.035, 0, -0.67)
  for (let j = 0; j < 4; j++)
    O(body, 0xc29d5e, 0, 0.23 + j * 0.086, 0.161, 0.012, 0.012, 0.011)
  C(body, skin, 0, 0.625, 0, 0.078, 0.15, 0.076)
  O(body, skin, 0, 0.762, 0, 0.114, 0.158, 0.123)
  O(body, dark, 0, 0.81, -0.034, 0.125, 0.133, 0.12)
  O(body, skin, 0, 0.747, 0.118, 0.023, 0.035, 0.027)
  if (i >= 2 && i % 4 !== 3) O(body, dark, 0, 0.703, 0.107, 0.061, 0.016, 0.019)
  O(body, 0x734431, 0, 0.686, 0.099, 0.038, 0.007, 0.015)
  if (i < 2) {
    C(body, coat, 0, -0.344, 0, 0.33, 0.86, 0.247)
    O(body, dark, 0, 0.759, -0.137, 0.126, 0.134, 0.075)
    O(body, linen, 0, 0.589, 0, 0.18, 0.06, 0.177)
  } else {
    B(body, 0x6a4b34, 0, 0.321, -0.208, 0.355, 0.395, 0.168)
    B(body, 0x958266, 0, 0.534, -0.217, 0.408, 0.112, 0.189)
    for (let m of [-1, 1]) {
      B(body, dark, m * 0.126, 0.353, -0.299, 0.034, 0.464, 0.02)
      B(body, wood, m * 0.132, 0.098, 0.151, 0.108, 0.119, 0.073)
    }
  }

  C(body, i === 1 ? linen : coat, 0, 0.91, 0, 0.145, 0.127, 0.142)
  C(body, i > 1 ? 0x85382c : dark, 0, 0.87, 0, 0.144, 0.041, 0.146)
  O(
    body,
    dark,
    0,
    0.849,
    0.113,
    i === 0 ? 0.27 : 0.14,
    0.016,
    i === 0 ? 0.26 : 0.106,
  )
  for (let j of [-1, 1]) {
    O(body, dark, j * 0.045, 0.781, 0.113, 0.015, 0.008, 0.009)
    O(body, skin, j * 0.114, 0.746, 0, 0.02, 0.035, 0.024)
    B(body, dark, j * 0.045, 0.804, 0.109, 0.047, 0.009, 0.011, 0, -j * 0.08)
    let leg = group(body, j * 0.112, 0),
      arm = group(body, j * 0.238, 0.518)
    C(leg, pants, 0, -0.24, 0, 0.107, 0.53, 0.113)
    C(leg, dark, 0, -0.665, 0, 0.083, 0.409, 0.085)
    O(leg, dark, 0, -0.845, 0.047, 0.089, 0.067, 0.166)
    C(arm, coat, 0, -0.251, 0, 0.086, 0.595, 0.087)
    O(arm, skin, 0, -0.592, 0, 0.055, 0.103, 0.066)
    arm.rotation.z = j * 0.09
    limbs.push(pack(leg), pack(arm))
  }
  pack(body)
  return { root, body, limbs }
}

function settlement(scene, camp, block) {
  function barrel(g, x, z, water = false) {
    C(g, 0xa2683b, x, 0.44, z, 0.39, 0.91, 0.39)
    for (let i = 0; i < 14; i++)
      C(
        g,
        0x71422a,
        x + 0.338 * cos(i * 0.449),
        0.44,
        z + 0.338 * sin(i * 0.449),
        0.018,
        0.87,
        0.018,
      )
    for (let y of [0.12, 0.72, 0.88])
      shape(
        g,
        new T.TorusGeometry(0.39 - y * 0.071, 0.032, 5, 18),
        dark,
        x,
        y,
        z,
        1,
        1,
        1,
        PI / 2,
      )
    if (water) C(g, 0x668a8b, x, 0.91, z, 0.315, 0.016, 0.315)
    block(x + g.position.x, z + g.position.z, 0.4, 'barril')
  }
  for (let [x, z] of [
    [-14, 7],
    [16, -20],
    [-24, 6],
    [10, 10],
    [6, -6],
  ]) {
    let g = camp(x, z)
    barrel(g, -2.7, 3.36, true)
    barrel(g, -3.38, 3.2)
    for (let i = 0; i < 3; i++)
      O(g, 0xe3caa0, -1.84, 0.31 + i * 0.18, 3.31, 0.46, 0.24, 0.34, i * 0.17)
    block(x - 1.84, z + 3.31, 0.45, 'sacos')
    B(g, 0x905d33, 2.42, 0.77, 3.28, 1.68, 0.09, 0.73)
    for (let d of [-1, 1])
      for (let k of [-1, 1])
        B(g, wood, 2.42 + d * 0.68, 0.35, 3.28 + k * 0.28, 0.088, 0.83, 0.08)
    for (let i = 0; i < 3; i++)
      C(g, 0xbd7046, 2.1 + i * 0.27, 0.94, 3.25, 0.097, 0.25, 0.097)
    B(g, wood, 2.85, 0.87, 3.43, 0.54, 0.07, 0.23)
    for (let k of [2, 2.72]) block(x + k, z + 3.28, 0.49, 'mesa')
    if (x < 0) {
      C(g, wood, 0.78, 1.01, 2.95, 0.041, 1.9, 0.041, 0.24)
      B(g, wood, 0.78, 0.14, 2.74, 0.59, 0.082, 0.093)
      for (let k = -3; k < 4; k++)
        B(g, 0x484038, 0.78 + k * 0.084, 0.075, 2.74, 0.025, 0.145, 0.05)
    }
    pack(g)
  }
  const cor = camp(-23, 22)
  for (let s of [-1, 1]) {
    for (let i = -5; i <= 5; i++) {
      if (i < 2 || i > 4) {
        C(cor, wood, i, 0.61, 4 * s, 0.091, 1.55, 0.091)
        for (let n of [0.48, 1.06]) B(cor, wood, i, n, 4 * s, 1.07, 0.12, 0.082)
        for (let k of [-0.3, 0.15, 0.42])
          block(-23 + i + k, 22 + 4 * s, 0.15, 'corral')
      }
    }
    for (let n = -4; n <= 4; n++) {
      C(cor, wood, 5 * s, 0.61, n, 0.095, 1.55, 0.095)
      for (let j of [0.48, 1.06]) B(cor, wood, 5 * s, j, n, 0.08, 0.12, 1.05)
      for (let k of [-0.3, 0.15, 0.42])
        block(-23 + 5 * s, 22 + n + k, 0.16, 'corral')
    }
  }
  B(cor, wood, -3, 0.31, 0, 1.14, 0.58, 3.07)
  B(cor, 0x768d87, -3, 0.61, 0, 0.92, 0.032, 2.83)
  for (let i of [-1, 0, 1]) block(-26, 22 + i, 0.68, 'bebedero')
  pack(cor)
  let hearth = camp(4, 1.5)
  for (let i = 0; i < 13; i++)
    O(
      hearth,
      0x63564c,
      0.64 * cos(i * 0.484),
      0.11,
      0.64 * sin(i * 0.484),
      0.19,
      0.14,
      0.16,
    )
  for (let i = 0; i < 5; i++)
    B(hearth, 0x432e21, 0, 0.14 + i * 0.04, 0, 0.11, 0.11, 1.1).rotation.y =
      i * 1.93
  for (let d of [-1, 1]) C(hearth, wood, 0.68 * d, 0.67, 0, 0.043, 1.38, 0.043)
  B(hearth, dark, 0, 1.24, 0, 1.56, 0.04, 0.05)
  C(hearth, dark, 0, 1.09, 0, 0.023, 0.32, 0.023)
  O(hearth, 0x322a25, 0, 0.82, 0, 0.35, 0.29, 0.35)
  pack(hearth)
  block(4, 1.5, 0.82, 'fogata')
  let glow = new T.PointLight(0xff913d, 2.3, 4)
  glow.position.y = 0.52
  hearth.add(glow)
  const embers = []
  for (let i = 0; i < 8; i++) {
    let flame = new T.Mesh(
      new T.ConeGeometry(0.096, 0.33, 6),
      new T.MeshBasicMaterial({
        color: i % 2 ? 0xfd862d : 0xffcb62,
        transparent: true,
        opacity: 0.78,
      }),
    )
    flame.position.set(0.28 * cos(i * 0.79), 0.4, 0.28 * sin(i * 0.79))
    hearth.add(flame)
    embers.push(flame)
  }
  return (t) => {
    glow.intensity = 2.2 + 0.42 * sin(13 * t)
    embers.forEach((m, i) => {
      m.scale.y = 0.8 + 0.39 * sin(t * 9 + i * 4)
      m.rotation.z = 0.25 * sin(t * 7 + i)
    })
  }
}
