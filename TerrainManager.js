import * as T from 'three'
export const { sin, cos, abs, hypot, PI, max, min } = Math,
  clamp = (x, a, b) => min(b, max(a, x))
let seed = 1891
export function randomState(value = seed) {
  seed = value
  return seed
}
export const r = (n = 1) =>
  ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n

import { axis, heights, path, road, h, ravine, ease, gradient } from './Ground'
export { h, road, path } from './Ground'
import { grain, random } from './Surface'
import { plant } from './Vegetation'
export function texture(n, draw) {
  let c = document.createElement('canvas')
  c.width = c.height = n
  draw(c.getContext('2d'), n)
  let t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}

export function land(scene, block) {
  const map = grain(),
    rng = random(834)
  const geo = new T.PlaneGeometry(1, 1, 240, 240),
    a = geo.attributes.position,
    colors = []
  for (let j = 0; j < 241; j++)
    for (let i = 0; i < 241; i++) {
      let x = axis[i],
        z = axis[j],
        y = heights[j][i],
        k = j * 241 + i
      a.setXYZ(k, x, y, z)
      geo.attributes.uv.setXY(k, x / 4, z / 4)
      let d = path(x, z),
        wet = Math.exp(-(((x - ravine(z)) / 10) ** 2)),
        dist = hypot(x, z)
      let c = new T.Color(0x77713e).lerp(
        new T.Color(0xb7a15c),
        clamp(
          0.53 +
            0.22 * cos(0.42 * x + 0.21 * z) +
            0.29 * sin(0.16 * z) +
            0.14 * sin(0.9 * x + 0.75 * z),
          0,
          1,
        ),
      )
      c.lerp(new T.Color(0x465736), wet * 0.9)
        .lerp(new T.Color(0x6e7352), ease((dist - 46) / 50))
        .lerp(new T.Color(0x626b64), ease((dist - 92) / 60))
      c.lerp(new T.Color(0x98744f), ease((gradient(x, z) - 0.26) * 2) * 0.68)
      c.lerp(
        new T.Color(0xb88c61),
        ease((2.2 - d + 0.38 * sin(0.75 * z + 0.52 * x)) / 0.98),
      )
      c.multiplyScalar(0.8 + rng(0.27))
      colors.push(c.r, c.g, c.b)
    }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const soil = new T.MeshStandardMaterial({
    map,
    roughnessMap: map,
    roughness: 1,
    bumpMap: map,
    bumpScale: 0.035,
    vertexColors: true,
  })
  soil.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
 #include <color_fragment>
 vec2 p=vMapUv*4.;
 float center=2.*sin(p.y*.14)+smoothstep(16.,30.,abs(p.y))*3.4*sin(.074*p.y);
 float d=min(abs(p.x-center),abs(p.y+8.+.21*p.x)+.48);
 float grit=texture2D(map,p*.72).g-.59;
 float wheel=1.-smoothstep(.07,.27,abs(d-.77+grit*.2+.033*sin(p.y*3.)));
 float wet= smoothstep(.28,.69,.44+.21*sin(.85*p.y+.55*p.x)+grit);
 diffuseColor.rgb*=1.-(.18+.39*wet)*wheel;
 diffuseColor.rgb*=1.+grit*.46;
 `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.28-.52*wheel*wet,.32,1.);',
      )
  }
  const ground = new T.Mesh(geo, soil)
  ground.receiveShadow = true
  scene.add(ground)
  const grow = plant(scene, block)
  let sky = new T.Mesh(
    new T.SphereGeometry(380, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;
float noise(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 a=floor(p);vec4 q=fract(sin(dot(a,vec2(41.,289.))+vec4(0.,41.,289.,330.))*43758.54);return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);}
void main(){vec3 d=normalize(v);float y=max(d.y,0.),sun=max(dot(d,normalize(vec3(.44,.39,-1.))),0.);vec2 p=d.xz/(y+.11)*2.;float n=noise(p)*.54+noise(p*2.)*.25+noise(p*4.)*.12+noise(p*8.)*.06+noise(p*16.)*.03;
vec3 c=mix(vec3(.88,.795,.683),vec3(.18,.33,.47),pow(y,.48));c=mix(c,vec3(.81,.765,.7),smoothstep(.37,.72,n)*.76);c+=vec3(.44,.31,.14)*pow(sun,12.)+vec3(.45)*pow(sun,800.)+vec3(.8)*smoothstep(.99981,.99989,sun);gl_FragColor=vec4(c,1.);}`,
    }),
  )
  scene.add(sky)

  const update = (t, cam, low) => {
    grow(t, cam, low)
    sky.position.copy(cam.position)
  }
  update.resources = []
  return update
}
