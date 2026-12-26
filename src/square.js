// A stop has a walk target in its neighborhood and an entry in the travel map.
// Future neighborhoods can add their own exits without changing puzzle data.
const stops = [
  {
    id: 'factory',
    name: 'Widget Factory',
    friend: 'Waffles',
    key: 'f',
    color: '#c64729',
    score: () => [stamps, orders.length],
  },
  {
    id: 'bakery',
    name: 'Bakery',
    friend: 'Biscuit',
    key: 'b',
    color: '#b14d63',
    score: () => [bakery.progress, bakery.total],
  },
  {
    id: 'lab',
    name: 'Robot Lab',
    friend: 'Mochi',
    key: 'l',
    color: '#16675d',
    score: () => [lab.progress, lab.total],
  },
]
const stopFor = (id) => stops.find((s) => s.id === id)
function localStops() {
  return districts.outside() ? districts.stops : stops
}
function mapPage() {
  label(districts.outside() ? districts.name : 'Town Square', 724, 267, 63, red)
  label('Tap a job to visit!', 724, 345, 41)
  localStops().forEach(({ name, id, key, score, color }, i) => {
    const x = 430 + i * 294
    const [count, total] = score()
    const hot = hit(pointer.x, pointer.y) === id
    at(x, 548 - (hot ? 8 : 0), 1, 0, () => {
      rect(-133, -144, 272, 296, 13, ink)
      rect(-137, -150, 272, 296, 13, hot ? '#ffe798' : '#fff9e5')
      label(name, 0, -105, 37, color, 249)
      if (districts.outside()) districts.icon(id)
      if (id === 'factory') toy(['yellow', 'duck'], 0, -14, 0.93)
      if (id === 'bakery') bakery.cookie(0, 0, -14, 1.02)
      if (id === 'lab') lab.portrait()
      label(activities[id], 0, 68, 34, ink, 249)
      label(
        count === total ? 'Stamped!' : key.toUpperCase() + '   •   ' + count + ' / ' + total,
        0,
        112,
        40,
        color,
        231,
        'pixel'
      )
    })
  })
  if (scene === 'town') {
    button('Stay', 363, 195, 'next')
    button('Fair', 568, 195, 'toFair')
    button('Park', 773, 195, 'toPark')
    button('Harbor', 1004, 245, 'cross')
    return
  }
  button('Stay here', 493, 389, 'next')
  button('Town Square', 950, 389, 'cross')
}

const square = (() => {
  const hits = {},
    anim = {},
    trail = []
  const clues = [
    'A note says, “Ring the bike bell three times!”',
    '“The pigeon is missing a very fancy hat.”',
    '“Try the lamp when the sun is out.”',
    '“The lab is picking up a signal from space!”',
    '“Look for visitors in the flowers.”',
    '“Someone put hearts in the chimney.”',
  ]
  const secrets = ['bicycle', 'mailbox', 'fountain', 'pigeon', 'chimney', 'lamp', 'flowers', 'antenna']
  let ducks = false,
    tinsel = 0
  function arrive(id) {
    const count = (hits[id] = (hits[id] || 0) + 1)
    anim[id] = clock
    discoveries.add(id)
    let str = ''
    switch (id) {
      case 'bicycle':
        cartoon('bike', ((count - 1) % 3) + 1)
        if (count % 3 === 0) {
          ducks = !ducks
          trail.length = 0
          str = ducks ? 'The duck parade! Take them for a walk.' : 'The ducks are on their lunch break.'
        } else str = count % 3 === 1 ? 'Ding! A duck just looked up.' : 'Ding ding! One more time?'
        break
      case 'mailbox':
        cartoon('mail')
        str = clues[(count - 1) % clues.length]
        break
      case 'pigeon':
        chirp(210, 450, 0.15)
        chirp(280, 120, 0.36, 0.13)
        str = [
          'His Highness has claimed the fry.',
          'Sir Crumbs is on a secret mission.',
          'One fry. No witnesses.',
        ][(count - 1) % 3]
        if (bakery.progress) str = 'A cookie for Sir Crumbs. He still wants fries.'
        break
      case 'fountain':
        cartoon('fountain')
        str = [
          'The fountain sneezed!',
          'That is an awful lot of bath water.',
          'A tiny duck is running the water supply.',
        ][(count - 1) % 3]
        break
      case 'chimney':
        chirp(170, 610, 0.37)
        str = 'Waffles is sending love by air mail.'
        break
      case 'lamp':
        chirp(330, 140, 0.08)
        str = count % 2 ? 'Someone ordered a little sunshine.' : 'The moths have filed a complaint.'
        break
      case 'flowers':
        chirp(520, 1040, 0.22)
        str = 'Butterflies! They were here for the buns.'
        break
      case 'antenna':
        chirp(100, 1500, 0.6)
        chirp(1270, 230, 0.65, 0.41)
        str = 'A message from space! “Send snacks.”'
        break
    }
    tell(str, 5)
    if (discoveries.size === secrets.length && count === 1) {
      tinsel = clock
      burst(true)
    }
  }
  const age = (id) => clock - (anim[id] ?? -100)
  function draw() {
    if (hits.lamp % 2) {
      const glow = c.createRadialGradient(266, 407, 3, 266, 407, 172)
      glow.addColorStop(0, '#ffed80c9')
      glow.addColorStop(1, '#ffda4800')
      oval(266, 407, 175, 175, glow)
      for (let j = 0; j < 3; j++) {
        const t = clock * 2.2 + j * 2.1
        wings(272 + 69 * Math.cos(t), 421 + 25 * Math.sin(t * 1.5), 0.44, '#fff3aa')
      }
    }
    if (age('bicycle') < 1.1) {
      const f = age('bicycle')
      at(539, 247 - 75 * f, 1, -0.12, () => label('DING!', 0, 0, 52, ink, 170, 'pixel'))
      for (let i = 0; i < 3; i++) sparkle(482 + 57 * i, 280 - 36 * Math.sin(f * 4 + i), 0.9)
    }
    if (age('mailbox') < 2.4) {
      const f = Math.min(1, age('mailbox') * 2, (2.4 - age('mailbox')) * 2)
      at(891, 322 - 131 * f, 0.15 + 0.84 * f, -0.15, () => {
        rect(-63, -39, 126, 78, 5, '#fff4db')
        path('M-61 -35 L0 7 L61 -35', null, ink, 4)
        oval(0, 9, 11, 11, '#d94631', ink, 3)
      })
    }
    if (hits.pigeon % 3 === 1) {
      at(1059, 618, 1, -0.22, () => {
        path('M-20 10 L-29 -20 L-9 -9 L0 -30 L10 -10 L27 -22 L19 10 Z', gold, ink, 3)
        oval(0, -5, 4, 5, red)
      })
    } else if (hits.pigeon % 3 === 2) {
      at(1057, 642, 1, 0, () => {
        path('M-20 -7 L22 -7 L17 3 Q12 12 4 3 L1 -2 L-4 5 Q-18 12 -20 -7Z', ink, ink, 3)
        path('M-15 0 L-11 -4 M9 0 L13 -4', null, 'white', 2)
      })
    }
    if (age('pigeon') < 1.7) {
      const f = age('pigeon') / 1.7
      if (bakery.progress)
        bakery.cookie(2, 1010 - 70 * Math.sin(Math.PI * f), 687 - 115 * Math.sin(Math.PI * f), 0.56, f * 7)
      else for (let i = 0; i < 3; i++) sparkle(1001 + 15 * i, 680 - 68 * f - 10 * i, Math.sin(f * Math.PI))
    }
    if (age('fountain') < 2.6) {
      const t = age('fountain')
      for (let i = 0; i < 28; i++) {
        const f = (t - i * 0.035) / 1.55
        if (f < 0 || f > 1) continue
        const x = 903 + Math.sin(i * 2.7) * 138 * f,
          y = 459 + 87 * f - (578 + (i % 5) * 72) * f * (1 - f)
        if (i % 9 === 0) toy(['yellow', 'duck'], x, y, 0.37, f * 6.28)
        else oval(x, y, 5, 8, '#97ecfa', '#fff7cf', 2)
      }
    }
    if (age('chimney') < 2.8) {
      for (let i = 0; i < 5; i++) {
        const f = age('chimney') - i * 0.32
        if (f < 0 || f > 1.35) continue
        at(393 + 130 * f, 38 + 26 * Math.sin(5 * f), 0.4 + 0.45 * Math.sin(f * 2), 0.14, () => {
          path('M0 28 Q-51 -8 -23 -23 Q-9 -31 0 -12 Q12 -34 27 -20 Q47 -3 0 28', '#fff3dc', '#713527', 3)
        })
      }
    }
    if (age('flowers') < 4) {
      for (let i = 0; i < 7; i++) {
        const u = age('flowers') - 0.14 * i
        if (u < 0) continue
        wings(
          94 + u * (74 + i * 31),
          880 - 255 * u + 48 * Math.sin(i + u * 5),
          0.8 + 0.12 * (i % 3),
          ['#fca236', '#c2eade', '#eb87b8'][i % 3]
        )
      }
    }
    if (age('antenna') < 3.2) {
      const f = age('antenna') / 3.2
      at(1510 - 1700 * f, 118 + 72 * Math.sin(10 * f), 0.85, Math.sin(f * 21) * 0.16, () => {
        oval(0, -19, 42, 34, '#b2e3eb', ink, 4)
        oval(0, -12, 23, 19, '#9ccc65', ink, 3)
        oval(-9, -16, 4, 8, ink)
        oval(9, -16, 4, 8, ink)
        oval(0, 3, 77, 19, '#a5a2b7', ink, 5)
        for (let i = -2; i <= 2; i++)
          oval(i * 26, 4, 7, 6, (i + Math.floor(clock * 7)) % 2 ? gold : '#ff7050', ink, 2)
      })
    }
    if (ducks) {
      const prev = trail[0]
      if (!prev || Math.hypot(prev.x - cat.x, prev.y - cat.y) > 6) {
        trail.unshift({ x: cat.x, y: cat.y, dir: cat.dir })
        trail.length = Math.min(50, trail.length)
      }
      for (let i = 1; i <= 3; i++) {
        const p = trail[i * 11]
        if (!p) continue
        at(p.x, p.y - 14 - 4 * Math.sin(clock * 8 + i), 0.27 + 0.00028 * (p.y - 390), 0, () => {
          c.scale(p.dir, 1)
          toy(['yellow', 'duck'], 0, 0)
        })
      }
    }
    if (tinsel && clock - tinsel < 4) {
      rect(523, 42, 390, 80, 17, teal)
      label('Town explorer!', 716, 87, 63, paper, 364, 'pixel')
    }
    const focus = secrets[Math.floor(clock / 3) % secrets.length]
    if (!hits[focus]) {
      const [x, y, r, b] = town[focus]
      sparkle((x + r) / 2, (y + b) / 2, Math.max(0, Math.sin((clock % 3) * Math.PI * 1.6)))
    }
  }
  function wings(x, y, s, fill) {
    at(x, y, s, 0.3 * Math.sin(clock * 5), () => {
      c.scale(0.35 + 0.65 * Math.abs(Math.sin(clock * 11)), 1)
      for (const d of [-1, 1]) {
        oval(d * 12, -5, 12, 13, fill, ink, 3)
        oval(d * 8, 8, 8, 8, fill, ink, 3)
      }
      oval(0, 2, 3, 12, ink)
    })
  }
  return {
    arrive,
    draw,
    get total() {
      return secrets.length
    },
  }
})()
