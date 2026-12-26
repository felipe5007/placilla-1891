import * as T from 'three'
import { workshop } from './Tailor'
import { portrait } from './Portrait'
export function rig(p) {
  const bones = [],
    b = {},
    rest = {},
    W = p.build / 100,
    S = 0.193 * p.shoulder * (0.55 + 0.45 * W) * (p.female ? 0.92 : 1)
  function joint(name, parent, x, y, z = 0) {
    const a = new T.Bone()
    a.name = name
    rest[name] = new T.Vector3(x, y, z)
    a.position.copy(rest[name])
    if (parent) {
      bones[b[parent]].add(a)
      a.position.sub(rest[parent])
    }
    b[name] = bones.length
    bones.push(a)
  }
  joint('pelvis', null, 0, 0.91)
  joint('spine', 'pelvis', 0, 1.035)
  joint('chest', 'spine', 0, 1.22)
  joint('neck', 'chest', 0, 1.425)
  joint('head', 'neck', 0, 1.54)
  joint('jaw', 'head', 0, 1.565)
  for (let s of [-1, 1]) {
    joint('eye' + s, 'head', (s * 0.032 * p.face) / 100, 1.603, 0.081)
    joint('clavicle' + s, 'chest', s * 0.062, 1.393)
    joint('shoulder' + s, 'clavicle' + s, s * S, 1.36)
    joint('elbow' + s, 'shoulder' + s, s * S, 1.055)
    joint('wrist' + s, 'elbow' + s, s * S, 0.795)
    joint('hip' + s, 'pelvis', s * 0.094, 0.91)
    joint('knee' + s, 'hip' + s, s * 0.094, 0.48, 0.012)
    joint('ankle' + s, 'knee' + s, s * 0.094, 0.092)
    joint('foot' + s, 'ankle' + s, s * 0.094, 0.047, 0.064)
  }
  // Keep all original joint indices stable.
  for (let s of [-1, 1]) {
    joint('lid' + s, 'head', (s * 0.032 * p.face) / 100, 1.6086, 0.082)
    joint('brow' + s, 'head', (s * 0.032 * p.face) / 100, 1.619, 0.088)
    joint('grip' + s, 'wrist' + s, s * S, 0.705)
  }
  joint('hem', 'pelvis', 0, 0.98)
  joint('pack', 'chest', 0, 1.365, -0.184)
  return { bones, b, rest, W, S }
}
export function geometry(p, r, lod, mode) {
  const w = workshop(lod, p, mode),
    { loft, oval, colors, N } = w,
    { b, W, S } = r
  const digital=mode==='digital',bare = mode === 'anatomy',
    k = p.cloth,
    skirt = k < 2 && !bare,
    off = k === 4,
    med = k === 1 || k === 8,
    rural = k === 6
  colors[0] = [0xb87d5b, 0x935f46, 0xd9a281, 0xc58c68, 0xa66d53][p.tone]
  colors[1] =
    p.age > 49
      ? [0x54453c, 0x78716a, 0x483e36, 0x716659][p.hair]
      : [0x251b18, 0x432c21, 0x312520, 0x593d29][p.hair]
  colors[2] = [
    0x805042, 0x485866, 0x2c4057, 0x575854, 0x22242b, 0x674936, 0xd0b994,
    0x41413b, 0xd0c6b5,
  ][k]
  colors[7] = p.seed % 2 ? 0x4e4b43 : 0x464455
  colors[14] = off ? 0x25232a : colors[2]
  colors[15] = k === 6 ? 0xc09d63 : k === 5 ? 0x544739 : 0x493530
  if(digital){
   colors[2]=[0x744439,0x516772,0x3c5162,0x594d47,0x354045,0x786149,0xb9a17a,0x51504a,0xc2b9a2][k]
   colors[14]=[0x563931,0x304448,0x354153,0x343e38,0x3e3028][p.seed%5]
  }
  const shirt = bare ? 3 : 2,
    pants = bare ? 14 : 7,
    boot = bare ? 0 : 13
  const P = b.pelvis,
    C = b.chest,
    A = b.spine
  const fold = (q, s, f, j, a) => {
    if (!bare) {
      let u = Math.sin(a * 9 + j * 0.67)
      if(digital){
       const wave=Math.sin(13*a+q[1]*22+1.2*Math.sin(5*a+p.seed))*.0028+Math.cos(8*a-q[1]*17)*.0019
       q[0]+=wave*s;q[2]+=wave*f;q[1]+=.0015*u
     }
     q[2] += 0.003 * u
      q[3] = 0.95 + 0.08 * u
    }
  }
  loft(b.neck, 0, [
    [1.37, 0.079, 0.077],
    [1.455, digital?.053:0.056, 0.059],
    [1.54, digital?.047:0.051, digital?.05:0.056],...(digital?[[1.574,.05,.046,0,-.02,[b.neck,b.head,.7]]]:[]),
  ])
  const hem = k === 5 || off ? 0.755 : 0.827
  loft(
    P,
    shirt,
    [
      [
        bare ? 0.884 : hem,
        0.224 * Math.sqrt(W),
        0.177 * W,
        0,
        0,
        bare ? P : [P, b.hem, 0.32],
      ],
      [0.94, 0.207 * Math.sqrt(W), 0.158 * W],
      [1.012, 0.154 * W, 0.119 * W, 0, 0, [P, A, 0.65]],
      [1.073, 0.155 * W, 0.122 * W, 0, 0.003, A],
      [1.16, 0.168 * W, 0.123 * W, 0, 0.005, [A, C, 0.65]],
      [1.26, S, 0.13 * W, 0, 0.006, C],
      [1.341, S + (digital?.006:.027), 0.118 * W, 0, 0, C],
      [1.39, digital?S*.83:S, 0.092, 0, 0, C],
      [1.427, 0.09, 0.078, 0, 0, C],
      [1.434, 0.063, 0.071, 0, 0, C],
    ],
    N,
    fold,
    0.88,
  )
  if (skirt) {
    loft(
      P,
      2,
      [
        [0.11, 0.329, 0.32, 0, 0, b.hem],
        [0.16, 0.331, 0.326, 0, 0, b.hem],
        [0.56, 0.268, 0.24, 0, 0, b.hem],
        [0.92, 0.205 * W, 0.171 * W],
        [1.027, 0.156 * W, 0.123 * W],
      ],
      N * 2,
      (q, s, f, j, a) => {
        let u = Math.sin(15 * a)
        q[2] += 0.014 * f * u
        q[0] += 0.014 * s * u
        q[3] = 0.88 + 0.19 * u
      },
    )
    if (med)
      loft(
        P,
        3,
        [
          [0.19, 0.355, 0.351, 0, 0, b.hem],
          [0.57, 0.29, 0.267, 0, 0, b.hem],
          [0.94, 0.224 * W, 0.19 * W],
          [1.02, 0.167 * W, 0.133 * W],
        ],
        N * 2,
        (q, s, f) => {
          if (f < 0.32) q[2] *= 0.62
        },
      )
  }
  if (!bare) {
    const trim = off ? 9 : med || k < 2 || k >= 5 ? 3 : 8
    loft(C, trim, [
      [1.402, 0.101, 0.096],
      [1.445, 0.083, 0.084],
    ])
    loft(
      P,
      4,
      [
        [0.995, 0.184 * W, 0.15 * W],
        [1.049, 0.167 * W, 0.138 * W],
      ],
      N,
      null,
      0.86,
    )
    if (lod < 2) {
      oval(P, 5, 0, 1.021, 0.148 * W, 0.034, 0.024, 0.008)
      for (let j = 0; j < 7; j++) {
        let y = 1.073 + j * 0.05,
          z = [0.128, 0.13, 0.134, 0.14, 0.14, 0.133, 0.119][j] * W
        oval(j < 2 ? A : C, med || rural ? 9 : 5, 0, y, z, 0.009, 0.009, 0.008)
      }
      if (off || rural || k === 5)
        for (let s of [-1, 1])
          oval(
            C,
            off ? 5 : 3,
            s * 0.065,
            1.374,
            0.105,
            0.033,
            0.056,
            0.011,
            -s * 0.7,
          )
      if (med) {
        oval(C, 8, 0.089, 1.295, 0.133 * W, 0.023, 0.007, 0.006)
        oval(C, 8, 0.089, 1.295, 0.133 * W, 0.007, 0.023, 0.006)
      }
    }
    if (!digital&&!rural && k !== 0 && mode !== 'clothes') {
      const side = k === 5 || med
      if (!side) {
        loft(
          b.pack,
          4,
          [
            [1.036, 0.143, 0.06, 0, -0.184],
            [1.055, 0.165, 0.078, 0, -0.184],
            [1.364, 0.165, 0.078, 0, -0.184],
            [1.38, 0.15, 0.065, 0, -0.184],
          ],
          N,
          null,
          0.32,
        )
        oval(b.pack, 15, 0, 1.396, -0.19, 0.2, 0.063, 0.072)
      }
      for (let s of side ? [1] : [-1, 1]) {
        loft(
          C,
          4,
          [
            [1.012, 0.021, 0.011, s * 0.108, 0.12 * W, P],
            [1.21, 0.023, 0.011, s * 0.125, 0.117 * W, C],
            [1.36, 0.023, 0.013, s * 0.142, 0.099 * W],
            [1.419, 0.024, 0.017, s * 0.139, 0],
          ],
          8,
          null,
          0.4,
        )
        loft(
          C,
          4,
          [
            [1.345, 0.022, 0.014, s * 0.14, -0.113],
            [1.39, 0.024, 0.014, s * 0.139, -0.08],
            [1.419, 0.024, 0.017, s * 0.139, 0],
          ],
          8,
          null,
          0.4,
        )
        if (lod < 3) {
          const x = s * 0.126,
            z = 0.155 * W
          loft(
            P,
            side ? 15 : 4,
            [
              [0.854, 0.057, 0.034, x, z],
              [0.963, 0.057, 0.035, x, z],
              [0.989, 0.063, 0.04, x, z],
            ],
            8,
            null,
            0.38,
          )
          if (lod === 0) oval(P, 6, x, 0.961, z + 0.039, 0.009, 0.009, 0.005)
        }
      }
    }
  }
  for (let s of [-1, 1]) {
    const hip = b['hip' + s],
      knee = b['knee' + s],
      ankle = b['ankle' + s],
      foot = b['foot' + s],
      arm = b['shoulder' + s],
      elbow = b['elbow' + s],
      hand = b['wrist' + s]
    const x = s * 0.094,
      u = S * s,
      n = lod === 0 ? 16 : N
    function tube(c, joint, rows, X) {
      loft(
        joint,
        c,
        rows.map(([y, a, d, z = 0, B = joint]) => [
          y,
          a * Math.sqrt(W),
          d * Math.sqrt(W),
          digital&&joint===arm?X*(1-.29*Math.max(0,Math.min(1,(y-1.33)/.09))):X,
          z,
          B,
        ]),
        n,
        fold,
      )
    }
    tube(
      pants,
      hip,
      [
        [0.08, 0.057, 0.063, 0, ankle],
        [0.21, 0.061, 0.069, -0.005, knee],
        [0.32, 0.076, 0.083, -0.015, knee],
        [0.416, 0.069, 0.078, 0, knee],
        ...(digital?[[.454,.075,.079,.01,[hip,knee,.84]]]:[]),[0.48, 0.077, 0.082, 0.011, [hip, knee, 0.5]],
        ...(digital?[[.513,.074,.081,.008,[hip,knee,.16]]]:[]),[0.54, 0.075, 0.084, 0.005],
        [0.7, 0.091, 0.102],
        [0.824, 0.09, 0.109],
        [0.933, 0.079, 0.088, 0, [hip, P, 0.6]],
      ],
      x,
    )
    if (!bare)
      tube(
        13,
        ankle,
        [
          [0.059, 0.063, 0.078],
          [0.133, 0.056, 0.067],
          [0.24, 0.075, 0.081, -0.009, knee],
          [0.264, 0.077, 0.083, -0.01, knee],
        ],
        x,
      )
    loft(
      foot,
      boot,
      [
        [0, 0.061, 0.135, x, 0.054],
        [0.025, 0.066, 0.14, x, 0.054],
        [0.064, 0.065, 0.134, x, 0.052],
        [0.087, 0.056, 0.093, x, 0.017],
        [0.124, 0.052, 0.062, x, 0, ankle],
      ],
      n,
      null,
      0.76,
    )
    tube(
      shirt,
      arm,
      [
        [0.782, 0.043, 0.047, 0, elbow],
        [0.878, 0.048, 0.055, 0, elbow],
        [0.992, 0.064, 0.068, 0, elbow],
        ...(digital?[[1.025,.059,.061,.002,[arm,elbow,.82]]]:[]),[1.052, 0.056, 0.06, 0, [arm, elbow, 0.5]],
        ...(digital?[[1.078,.059,.063,0,[arm,elbow,.18]]]:[]),[1.104, 0.061, 0.065],
        [1.236, 0.071, 0.074],
        [1.334, 0.079, 0.082],
        [1.386, 0.067, 0.07, 0, [arm, b['clavicle' + s], 0.32]],
        [1.406, digital?.052:.036, 0.04, 0, [arm, b['clavicle' + s], 0.65]],
      ],
      u,
    )
    if (!bare && lod < 3)
      tube(
        off ? 9 : med || rural ? 3 : 14,
        elbow,
        [
          [0.78, 0.046, 0.05],
          [0.837, 0.05, 0.056],
        ],
        u,
      )
    tube(
      0,
      hand,
      [
        [0.692, 0.022, 0.037],
        [0.736, 0.027, 0.045],
        [0.777, 0.022, 0.032],
        [0.81, 0.025, 0.032],
      ],
      u,
    )
    if (!lod) {
      for (let j = 0; j < 4; j++) {
        let z = 0.029 - j * 0.019,
          l = [0.073, 0.081, 0.076, 0.061][j]
        loft(
          hand,
          0,
          [
            [0.697 - l, 0.005, 0.005, u - 0.019 * s, z, b['grip' + s]],
            [0.707 - l, 0.008, 0.008, u - 0.016 * s, z, b['grip' + s]],
            [0.67, 0.009, 0.009, u - 0.005 * s, z, b['grip' + s]],
            [0.712, 0.011, 0.01, u, z],
          ],
          9,
        )
      }
      loft(
        hand,
        0,
        [
          [0.674, 0.008, 0.008, u - 0.022 * s, 0.048],
          [0.695, 0.012, 0.012, u - 0.016 * s, 0.052],
          [0.728, 0.016, 0.016, u, 0.038],
          [0.751, 0.012, 0.013, u, 0.026],
        ],
        10,
      )
    } else oval(hand, 0, u, 0.686, 0, 0.022, 0.063, 0.04)
  }
  if(digital){
    if(lod>=2)portrait(w,b)
    if(lod<3){
     const V=[A,C,.56]
     loft(C,14,[[1.026,.174*W,.138*W,0,0,A],[1.065,.167*W,.135*W,0,.004,A],[1.14,.174*W,.133*W,0,.006,V],[1.24,S+.006,.142*W,0,.005,C],[1.335,S+.016,.129*W,0,0,C],[1.395,S*.83,.098*W,0,0,C],[1.421,.093,.088,0,0,C]],N*2,(q,s,f,j,a)=>{
      const l=Math.max(0,(q[1]-1.14)/.28)
      if(f>.3&&Math.abs(s)<.57*l)q[2]-=.064
      q[3]=.87+.09*Math.sin(a*14+j*.7)
     })
     for(let s of [-1,1])loft(C,3,[[1.323,.003,.006,.037*s,.143*W],[1.388,.032,.012,s*.068,.111*W],[1.443,.023,.014,s*.048,.068]],10)
     for(let i=0;i<5;i++)oval(i<2?A:C,5,0,1.071+i*.054,W*(i<1?.142:.154),.007,.007,.006)
    }
   }else portrait(w, b)
  return w.done()
}
