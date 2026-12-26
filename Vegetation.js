import * as T from 'three'
import { h, path, ravine, ease, gradient } from './Ground'
import { canvasMap, random } from './Surface'
const { hypot, sin, cos, abs, max, min, PI } = Math
// Procedural botanical silhouettes. Each patch grows from a branched skeleton.
function crown() {
  const r = random(228)
  return canvasMap(384, (g, n) => {
    g.lineCap = 'round'
    function twig(x, y, ang, len, level) {
      let a = x + cos(ang) * len,
        b = y + sin(ang) * len
      g.strokeStyle = '#45392a'
      g.lineWidth = 0.7 + level * 0.58
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(a, b)
      g.stroke()
      if (level > 0)
        for (let k = -1; k <= 1; k++)
          twig(
            a,
            b,
            ang + k * (0.51 + r(0.48)) + r(0.54) - 0.27,
            len * (0.55 + r(0.29)),
            level - 1,
          )
      if (level < 2)
        for (let k = 0; k < 17; k++) {
          let u = a + r(32) - 16,
            v = b + r(24) - 12,
            c = 72 + r(125) + max(0, (254 - v) * 0.26)
          g.fillStyle = 'rgb(' + c + ',' + c + ',' + c * 0.91 + ')'
          g.beginPath()
          g.ellipse(u, v, 3 + r(5), 1.7 + r(2.3), r(PI), 0, 7)
          g.fill()
        }
    }
    for (let i = 0; i < 15; i++) twig(192, 220, r(6.28), 35 + r(19), 3)
  })
}
function tuft() {
  const r = random(72)
  return canvasMap(192, (g, n) => {
    let fill = g.createLinearGradient(0, n, 0, 0)
    fill.addColorStop(0, '#454535')
    fill.addColorStop(0.55, '#cac798')
    fill.addColorStop(1, '#fffeeb')
    g.fillStyle = fill
    for (let i = 0; i < 39; i++) {
      let x = 60 + r(72),
        y = 192,
        w = 0.47 + r(1.2),
        bend = r(117) - 58,
        top = 18 + r(139)
      g.beginPath()
      g.moveTo(x - w, y)
      g.quadraticCurveTo(x, top + 48, x + bend, top)
      g.quadraticCurveTo(x + 3, top + 60, x + w, y)
      g.fill()
      if (i % 8 === 0) {
        g.beginPath()
        g.ellipse(x + bend, top, 1.3, 8, bend * 0.013, 0, 7)
        g.fill()
      }
    }
  })
}
export function plant(scene, block) {
  const r = random(189119),
    clock = { value: 0 },
    scratch = new T.Object3D(),
    up = new T.Vector3(0, 1, 0)
  let groups = []
  function set(geom, mat, wind = 0) {
    if (wind) {
      mat.onBeforeCompile = (s) => {
        s.uniforms.clock = clock
        s.vertexShader =
          'uniform float clock;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
 transformed.x+=${wind}*uv.y*uv.y*sin(clock*1.75+instanceMatrix[3].z*.68+instanceMatrix[3].x*.42);`,
          )
      }
      mat.customProgramCacheKey = () => String(wind)
    }
    const items = []
    groups.push({ geom, mat, items })
    return (x, y, z, w, H, d, col, yaw, tilt = 0, q = null) => {
      scratch.position.set(x, y, z)
      scratch.scale.set(w, H, d)
      if (q) scratch.quaternion.copy(q)
      else scratch.rotation.set(tilt, yaw, 0, 'YXZ')
      scratch.updateMatrix()
      items.push([scratch.matrix.clone(), new T.Color(col)])
    }
  }
  const bough = set(
      new T.CylinderGeometry(0.5, 1, 1, 6),
      new T.MeshLambertMaterial(),
    ),
    stone = set(
      new T.DodecahedronGeometry(1),
      new T.MeshStandardMaterial({ roughness: 0.97, flatShading: true }),
    ),
    leaves = set(
      new T.PlaneGeometry(),
      new T.MeshLambertMaterial({
        map: crown(),
        side: T.DoubleSide,
        alphaTest: 0.39,
      }),
      0.028,
    ),
    grass = set(
      new T.PlaneGeometry().translate(0, 0.5, 0),
      new T.MeshBasicMaterial({
        map: tuft(),
        side: T.DoubleSide,
        alphaTest: 0.39,
      }),
      0.083,
    )
  function limb(x, y, z, a, b, c, w) {
    const delta = new T.Vector3(a - x, b - y, c - z),
      L = delta.length()
    bough(
      (x + a) / 2,
      (y + b) / 2,
      (z + c) / 2,
      w,
      L,
      w,
      0x514436,
      0,
      0,
      new T.Quaternion().setFromUnitVectors(up, delta.normalize()),
    )
  }
  const occupied = []
  function tree(x, z, s, type) {
    let y = h(x, z) - 0.12,
      d = hypot(x, z),
      dry = type === 0,
      shrub = type === 3,
      near = d < 77,
      dx = (r(0.38) - 0.19) * s,
      dz = (r(0.38) - 0.19) * s
    let height = s * (shrub ? 0.45 : dry ? 1.24 : 2.1),
      top = y + height
    if (!shrub) {
      limb(x, y - 0.24, z, x + dx, top, z + dz, s * 0.19)
      if (d < 95) block(x, z, 0.32 * s + 0.12, 'árbol')
    }
    const n = near ? (shrub ? 3 : 5) : 2
    for (let i = 0; i < n; i++) {
      let k = i * 2.4 + r(0.87),
        l = s * (0.57 + r(0.91)) * (shrub ? 0.67 : 1),
        a = x + dx + cos(k) * l,
        b = top + s * (dry ? 0.42 + r(0.48) : 0.66 + r(1.35)),
        c = z + dz + sin(k) * l
      if (near && !shrub)
        limb(x + dx * 0.72, top - 0.29 * s, z + dz * 0.72, a, b, c, 0.091 * s)
      const shade = new T.Color(
        [0x8e914a, 0x678049, 0x455f38, 0x7a8039][type],
      ).multiplyScalar(0.75 + r(0.56))
      const width = (near ? 2.9 : 5.7) * s * (0.87 + r(0.46)),
        high = width * (dry ? 0.55 : shrub ? 0.83 : 0.95)
      for (let m = 0; m < (near ? 3 : 2); m++)
        leaves(
          a,
          b,
          c,
          width,
          high,
          1,
          shade,
          k + (m * PI) / (near ? 3 : 2),
          r(0.78) - 0.45,
        )
    }
  }
  const excluded = (x, z) =>
    (abs(x) < 18 && z > -24 && z < 24) ||
    (abs(x) < 42 && z > -44 && z < -22) ||
    (abs(x + 22) < 11 && abs(z - 7) < 9) ||
    (abs(x + 22) < 9 && abs(z - 22) < 7) ||
    (abs(x - 17) < 8 && abs(z + 20) < 8) ||
    abs(z - 14 - 3 * sin(0.15 * x)) < 2 ||
    hypot(x - 47, z - 32) < 5 ||
    hypot(x + 37, z - 3) < 5
  for (let [x, z, s, t] of [
    [-9, 16, 1.49, 1],
    [-18, 12, 1.67, 2],
    [18, 12, 1.23, 0],
    [20, 2, 1.78, 1],
    [12, 19, 1.53, 1],
    [-13, -5.5, 1.15, 0],
    [-21, -5, 1.38, 2],
    [-27, 14, 1.55, 1],
  ]) {
    occupied.push([x, z])
    tree(x, z, s, t)
  }
  for (let i = 0; i < 2200; i++) {
    let x = r(272) - 136,
      z = r(272) - 136,
      d = hypot(x, z)
    if (excluded(x, z) || path(x, z) < 3 || d > 137) continue
    let wet = abs(x - ravine(z)) < 10,
      patch = sin(0.146 * x + 0.083 * z) + cos(0.234 * z - 0.091 * x)
    if (!wet && r(2.7) > 1.04 + patch * 0.7) continue
    if (
      occupied.some(
        ([u, v]) => (u - x) ** 2 + (v - z) ** 2 < (d < 78 ? 12 : 27),
      )
    )
      continue
    occupied.push([x, z])
    let kind = wet ? 2 : r() < 0.38 ? 3 : patch > 0.6 ? 1 : 0
    tree(x, z, (kind === 3 ? 0.37 : 1) * (0.86 + r(1.02)), kind)
  }
  for (let i = 0; i < 132; i++) {
    let u = r(139) - 70,
      v = r(139) - 70
    if (excluded(u, v) || path(u, v) < 3.8) continue
    for (let j = 0; j < 6; j++) {
      let x = u + r(4) - 2,
        z = v + r(4) - 2,
        s = (0.18 + r(0.8)) * (j === 0 ? 1.36 : 0.66)
      if (excluded(x, z) || path(x, z) < 2) continue
      stone(
        x,
        h(x, z) - 0.15 * s,
        z,
        s,
        s * 0.82,
        s * 0.83,
        new T.Color(0x867766).multiplyScalar(0.72 + r(0.61)),
        r(PI),
        r(0.6),
      )
      block(x, z, s * 0.96, 'roca')
    }
  }
  for (let i = 0; i < 820; i++) {
    let z = r(70) - 35,
      x = r() < 0.54 ? r(66) - 33 : 1.9 * sin(z * 0.14) + r(4) - 2,
      s = 0.014 + r(0.055)
    stone(x, h(x, z) - 0.004, z, s, s * 0.42, s * 0.86, 0x887962, r(PI), 0.12)
  }
  for (let i = 0; i < 38700; i++) {
    let x = r(123) - 61,
      z = r(123) - 61,
      d = path(x, z),
      patch =
        0.5 + 0.23 * cos(x * 0.56 + z * 0.4) + 0.19 * sin(x * 1.54 - z * 0.39)
    let size = (0.2 + r(0.42)) * (0.5 + patch) * ease((d - 0.99) / 1.15)
    if (
      size < 0.08 ||
      r() > 0.5 + patch ||
      (abs(x + 19) < 10 && abs(z - 7) < 5) ||
      (abs(z - 22) < 5 && abs(x + 22) < 6) ||
      (abs(x - 9) < 3.3 && abs(z - 4) < 7)
    )
      continue
    let tint = new T.Color(0x646838)
      .lerp(new T.Color(0xb5a462), r(0.78))
      .multiplyScalar(0.74 + r(0.55))
    grass(x, h(x, z) - 0.06, z, size * 1.17, size, 1, tint, r(PI))
  }
  const batches = []
  for (let [j, { geom, mat, items }] of groups.entries()) {
    // Stable ordering keeps both density profiles tied to the same obstacles.
    if (mat.map) mat.map.anisotropy = 1
    // Additional cuts for distant foliage, reusing the same instance buffers.
    let b = new T.InstancedMesh(geom, mat, items.length)
    for (let i = 0; i < items.length; i++) {
      b.setMatrixAt(i, items[i][0])
      b.setColorAt(i, items[i][1])
    }
    b.castShadow = j < 3
    b.receiveShadow = j < 3
    if (j === 2)
      b.customDepthMaterial = new T.MeshDepthMaterial({
        depthPacking: T.RGBADepthPacking,
        map: mat.map,
        alphaTest: 0.45,
        side: T.DoubleSide,
      })
    scene.add(b)
    batches.push({ b, items })
  }

  let lastX = Infinity,
    lastZ = Infinity,
    profile
  return (t, cam, low) => {
    clock.value = t
    let x = cam.position.x,
      z = cam.position.z
    if (low === profile && hypot(x - lastX, z - lastZ) < 3) return
    lastX = x
    lastZ = z
    profile = low
    for (let j = 0; j < batches.length; j++) {
      const { b, items } = batches[j]
      let count = 0
      for (let i = 0; i < items.length; i++) {
        let [m, c] = items[i],
          d = (m.elements[12] - x) ** 2 + (m.elements[14] - z) ** 2
        if (
          j === 3 &&
          (d > (low ? 27 : 44) ** 2 || (d > 18 * 18 && i % 3) || (low && i % 2))
        )
          continue
        if (
          j === 2 &&
          (d > (low ? 80 : 131) ** 2 || (d > (low ? 25 : 51) ** 2 && i % 2))
        )
          continue
        if (j === 1 && d > 54 * 54) continue
        b.setMatrixAt(count, m)
        b.setColorAt(count++, c)
      }
      b.count = count
      b.instanceMatrix.needsUpdate = b.instanceColor.needsUpdate = true
      b.boundingSphere = null
    }
  }
}
