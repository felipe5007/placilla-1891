import * as T from 'three'
import { rig, geometry } from './Anatomy'
import { surface } from './Tailor'
import { read } from './Identity'
import { h } from './Ground'
export function human(scene, i, p = read(i), lod = 2, mode = 'normal') {
  const root = new T.Group(),
    r = rig(p),
    cache = new Map(),
    mat = surface(),
    cheap = new T.MeshLambertMaterial({ vertexColors: true })
  const mesh = new T.SkinnedMesh(geometry(p, r, lod, mode), mat)
  cache.set(lod, mesh.geometry)
  const joint = (k) => r.bones[r.b[k]]
  const body = joint('pelvis')
  root.add(mesh)
  mesh.add(body)
  mesh.bind(new T.Skeleton(r.bones))
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.87, 0), 1.7)
  mesh.receiveShadow = true
  root.scale.setScalar(p.height / 173)
  scene.add(root)
  const a = { root, body, mesh, r, joint, p, lod, mode, cache, mat, cheap }
  setLevel(a, lod)
  return a
}
export function setLevel(a, l) {
  if (!a.cache.has(l)) a.cache.set(l, geometry(a.p, a.r, l, a.mode))
  a.mesh.geometry = a.cache.get(l)
  a.lod = l
  a.mesh.material = l < 2 ? a.mat : a.cheap
  a.mesh.castShadow = l < 2
}
export function release(a) {
  a.root.removeFromParent()
  a.mat.dispose()
  a.cheap.dispose()
  a.mesh.skeleton.dispose()
  for (let g of a.cache.values()) g.dispose()
}
export function replace(a, p) {
  const scene = a.root.parent,
    prev = a.root
  const newer = human(scene, a.id, p, a.lod)
  newer.root.position.copy(prev.position)
  newer.root.rotation.copy(prev.rotation)
  newer.root.visible = prev.visible
  release(a)
  Object.assign(a, newer)
  animateHuman(a, a.motion || {})
}
export function level(distance, low, old) {
  const cuts = low ? [2.15, 6, 15] : [3.25, 9, 22]
  let l = old
  while (l < 3 && distance > cuts[l] * 1.08) l++
  while (l > 0 && distance < cuts[l - 1] * 0.92) l--
  return l
}
const v = new T.Vector3(),
  hit = new T.Vector3()
export function animateHuman(a, m = {}, flat = false) {
  const {
    t = 0,
    fallen = false,
    moving = false,
    close = false,
    speed = 0,
    dist,
    low,
  } = m
  const { joint: J, root, body, p, mesh } = a
  a.motion = m
  if (dist) {
    let d = dist(a.u, a.v)
    root.visible = a.present && d < (low ? 32 : 68)
    root.rotation.y = a.heading
    root.position.set(a.u, h(a.u, a.v), a.v)
    const l = level(d, low, a.lod)
    if (a.lod !== l) setLevel(a, l)
  }
  const crouch =
      !moving &&
      ['miedo', 'agotamiento', 'refugio', 'auxilio'].includes(a.state),
    up = a.state === 'rendición'
  const swing =
    Math.sin((a.phase || 0) + t * (speed > 2 ? 11 : 6)) *
    (moving ? 0.48 : 0.012)
  body.position.y = 0.91
  body.rotation.x = fallen ? -1.49 : 0
  J('spine').rotation.x = fallen
    ? 0.05
    : crouch
      ? p.cloth < 2
        ? 0.62
        : 0.48
      : moving
        ? 0.12
        : p.posture * 0.015
  J('chest').rotation.x = 0.012 * Math.sin(t * 2)
  J('neck').rotation.x = -J('spine').rotation.x * 0.53
  for (let s of [-1, 1]) {
    const long = p.cloth < 2 && a.mode !== 'anatomy',
      step = s * swing * (long ? 0.43 : 1),
      H = J('hip' + s),
      K = J('knee' + s),
      A = J('ankle' + s),
      U = J('shoulder' + s)
    H.scale.y = p.leg
    U.scale.y = p.arm
    H.rotation.x = fallen
      ? -0.09
      : crouch
        ? long
          ? -0.33
          : -0.94
        : step - 0.05
    K.rotation.x = fallen
      ? 0.12
      : crouch
        ? long
          ? 0.56
          : 1.56
        : 0.09 + (moving ? Math.max(step, 0) * 0.75 : 0)
    A.rotation.x = -H.rotation.x - K.rotation.x
    U.rotation.set(
      up
        ? -2.53
        : crouch
          ? -1.07
          : close && s < 0
            ? -0.43 + 0.16 * Math.sin(t * 4)
            : -0.08 - step,
      0,
      s * (up ? 0.4 : 0.132),
    )
    J('elbow' + s).rotation.x = up ? -0.46 : close && s < 0 ? -0.63 : -0.16
  }
  root.updateMatrixWorld(true)
  let delta = Infinity
  const g = mesh.geometry
  function test(i) {
    v.fromBufferAttribute(g.attributes.position, i)
    mesh.applyBoneTransform(i, v).applyMatrix4(mesh.matrixWorld)
    const d = v.y - (flat ? 0 : (m.ground || h)(v.x, v.z))
    if (d < delta) {
      delta = d
      hit.copy(v)
    }
  }
  if (fallen) {
    for (let i = 0; i < g.attributes.position.count; i++) test(i)
  } else for (let i of g.userData.sole) test(i)
  body.position.y -= delta / root.scale.y
  a.contact = {
    x: hit.x,
    y: hit.y - delta,
    z: hit.z,
    gap: hit.y - delta - (flat ? 0 : (m.ground || h)(hit.x, hit.z)),
    adjustment: -delta,
  }
}
