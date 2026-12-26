import { cos, sin, hypot, clamp, min, max } from './TerrainManager'
export function movePlayer(
  dt,
  down,
  navigation,
  { x, z, yaw, pitch, exhausted, stamina, role, stage, choice, injury },
) {
  yaw += (+down('ArrowLeft') - down('ArrowRight')) * dt * 1.8
  pitch = clamp(
    pitch + (+down('ArrowUp') - down('ArrowDown')) * dt * 1.3,
    -1.44,
    1.44,
  )
  let crouch = down('ControlLeft', 'ControlRight', 'KeyC'),
    f = +down('KeyW') - down('KeyS'),
    s = +down('KeyD') - down('KeyA'),
    walking = hypot(f, s),
    run = walking && !crouch && !exhausted && down('ShiftLeft', 'ShiftRight')
  stamina = clamp(stamina + dt * (run ? -16 : walking ? 6 : 15), 0, 100)
  if (!stamina) exhausted = true
  if (stamina > 23) exhausted = false
  let speed =
      (run ? 5.25 : crouch ? 1.32 : 2.8) *
      (1 - injury * 0.004) *
      (choice === 'help' && stage === 3 ? 0.76 : 1) *
      [1, 1.04, 0.98, 0.94, 1.07][role],
    l = (speed * dt) / max(1, walking)
  let [u, v] = navigation.move(
    x,
    z,
    (s * cos(yaw) - f * sin(yaw)) * l,
    (-s * sin(yaw) - f * cos(yaw)) * l,
  )
  let traveled = hypot(u - x, v - z)
  return {
    x: u,
    z: v,
    yaw,
    pitch,
    stamina,
    exhausted,
    walking: traveled > 0,
    speed,
    crouch,
    traveled,
  }
}
export function exposure(
  dt,
  { panic, x, z, age, stage, stress, crouch, injury, role },
) {
  let smokeLevel = panic
    ? min(1, age * 0.24 + (stage === 3 ? 1 : 0)) *
      max(0, 1 - hypot(x + 1, z + 3) / 13)
    : 0
  stress = clamp(
    stress + dt * (panic ? (smokeLevel * 19 + 2) * (crouch ? 0.26 : 1) : -16),
    0,
    100,
  )
  if (panic && stress > 64)
    injury +=
      dt * (crouch ? 0.1 : 1.65) * (0.3 + smokeLevel) * (role === 2 ? 0.75 : 1)
  return { stress, injury, smokeLevel }
}
