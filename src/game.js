'use strict'
const canvas = document.querySelector('canvas'),
  c = canvas.getContext('2d')
const W = 1448,
  H = 1086,
  ink = '#201d20',
  paper = '#fff0c8',
  red = '#b63326',
  teal = '#116051',
  gold = '#ffd347'
const imgs = {},
  music = document.querySelector('#music'),
  effects = document.querySelector('#effects')
const live = document.querySelector('#announce')
const clamp = (n, a, b) => Math.min(b, Math.max(a, n)),
  pi = Math.PI
let clock = 0,
  scene = 'town',
  modal = '',
  pointer = { x: -1, y: -1 },
  pressed = '',
  drag = null,
  notice = '',
  until = 0,
  fade = 0
let level = 0,
  round = 0,
  stamps = 0,
  choice = '',
  running = false,
  elapsed = 0,
  step = 0
const discoveries = new Set(),
  keys = new Set()
const cat = { x: 553, y: 894, dir: -1, walking: false, stride: 0, route: [], target: '' }
const operators = {
  AND: [(a, b) => a && b, 'Both clues must match.'],
  OR: [(a, b) => a || b, 'One clue is enough. Both work too!'],
  'AND NOT': [(a, b) => a && !b, 'Only the first clue fits. Skip the rest.'],
  XOR: [(a, b) => a !== b, 'Exactly one clue must match.'],
}
const colors = { red: ['#f54127', '#ac1a19'], blue: ['#3593ec', '#1e4baf'], yellow: ['#ffda24', '#e98a13'] }
function makeOrders() {
  const names = Object.keys(colors),
    [a, b, d] = [0, 1, 2].map((i) => names[(i + round) % 3])
  // Each set includes one example of each possible pair of truth values.
  const jobs = [
    [
      'AND',
      a,
      'ball',
      'Only ' + a + ' balls!',
      [
        [d, 'duck'],
        [b, 'ball'],
        [a, 'box'],
        [a, 'ball'],
      ],
      'Check both the shape and the color.',
    ],
    [
      'OR',
      b,
      'duck',
      'All ducks and all ' + b + ' toys!',
      [
        [b, 'ball'],
        [d, 'box'],
        [b, 'duck'],
        [a, 'duck'],
      ],
      'A duck gets in even if the color is wrong.',
    ],
    [
      'AND NOT',
      'box',
      d,
      'Boxes, please! Skip the ' + d + ' ones.',
      [
        [b, 'box'],
        [d, 'duck'],
        [a, 'ball'],
        [d, 'box'],
      ],
      'Start with boxes. Then take away one color.',
    ],
    [
      'XOR',
      a,
      'duck',
      'Send ' + a + ' toys and ducks. Skip ' + a + ' ducks!',
      [
        [d, 'duck'],
        [a, 'duck'],
        [a, 'box'],
        [b, 'ball'],
      ],
      'A ' + a + ' duck matches twice. Leave it behind!',
    ],
  ].map(([answer, left, right, title, toys, hint], i) => ({
    answer,
    left,
    right,
    title,
    toys: round % 2 ? toys.reverse() : toys,
    hint,
    options: Object.keys(operators).slice(0, round ? 4 : Math.max(2, i + 1)),
  }))
  if (round) jobs.push(...jobs.splice(0, round % 4))
  return jobs
}
let orders = makeOrders()
const order = () => orders[level]
function accepts(op, toy) {
  return operators[op][0](toy.includes(order().left), toy.includes(order().right))
}
const mismatch = () => order().toys.find((t) => accepts(choice, t) !== accepts(order().answer, t))
const solved = () => stamps === orders.length

// Use everyday names until the child has used a rule successfully.
const plain = { AND: 'Both', OR: 'One or both', 'AND NOT': 'First only', XOR: 'Just one' }
const practiced = new Set()
let prediction = null
function practice() {
  const job = order()
  // Pick examples by which clues they match, even when a later shift reorders the belt.
  const patterns = {
    AND: ['11', '01', '10'],
    OR: ['10', '00', '11'],
    'AND NOT': ['00', '11', '10'],
    XOR: ['10', '01', '11'],
  }
  const examples = patterns[job.answer].map((key) =>
    job.toys.find((t) => [job.left, job.right].map((w) => Number(t.includes(w))).join('') === key)
  )
  // Show two different boxes, then let the child decide about a third color.
  if (job.answer === 'AND NOT') examples[0] = [examples[0][0], 'box']
  return examples
}
function ruleFor(op) {
  const { left: a, right: b } = order()
  switch (op) {
    case 'AND':
      return 'Find a ' + b + ' that is ' + a + '.'
    case 'OR':
      return 'Send every ' + b + ' and every ' + a + ' toy.'
    case 'AND NOT':
      return 'Send boxes. Skip the ' + b + ' ones.'
    case 'XOR':
      return 'Send ' + a + ' toys and ducks. Skip ' + a + ' ducks.'
  }
}
function explanation(t) {
  const { left: a, right: b, answer } = order(),
    first = t.includes(a),
    second = t.includes(b)
  if (answer === 'AND') {
    if (first && second) return 'It’s ' + a + ' and it’s a ' + b + '. Both match!'
    return first
      ? 'It’s ' + a + ', but it’s a ' + t[1] + '. We need a ' + b + '.'
      : second
      ? 'It’s a ' + b + ', but we need a ' + a + ' one.'
      : 'We need a ' + a + ' ' + b + '. This is a ' + t.join(' ') + '.'
  }
  if (answer === 'OR') {
    if (first && second) return 'It matches both. That works too!'
    if (first) return 'It’s ' + a + '. Any ' + a + ' toy can go!'
    if (second) return 'It’s a duck. Every duck can go!'
    return 'It’s a ' + t.join(' ') + '. Neither clue fits.'
  }
  if (answer === 'AND NOT') {
    if (!first) return 'We only need boxes. This is a ' + t[1] + '.'
    return second
      ? 'It’s a box, but we skip ' + b + ' boxes.'
      : 'A ' + t[0] + ' box can go. We only skip ' + b + ' ones.'
  }
  if (first && second) return 'It’s ' + a + ' and it’s a duck. That makes two!'
  if (first || second) return 'Only the ' + (first ? 'color' : 'shape') + ' matches. One is just right!'
  return 'Neither clue fits. We need one match.'
}
function outcome(t) {
  return accepts(order().answer, t) ? 'Goes!' : 'Stays!'
}
function startPractice() {
  prediction = null
  screen('practice')
  live.textContent = narration()
}
function startOrder() {
  if (!round && !practiced.has(level)) startPractice()
  else live.textContent = narration()
}
function ruleReminder() {
  return {
    AND: 'Look for both clues.',
    OR: 'One or both clues can fit.',
    'AND NOT': 'Only the first clue should fit.',
    XOR: 'We want just one clue to fit.',
  }[order().answer]
}
function finishPractice() {
  practiced.add(level)
  screen()
  tell('Pick a card. ' + ruleReminder(), 6)
}
function predict(yes) {
  if (prediction !== null) return
  prediction = yes
  const good = accepts(order().answer, practice()[2]) === yes
  if (good) chirp(510, 1140, 0.28)
  else chirp(420, 345, 0.2)
  live.textContent = narration()
}
// Use an installed voice only. The game is still playable without speech support.
const speech = window.speechSynthesis
let voice
function findVoice() {
  voice = speech?.getVoices().find((v) => v.localService && /^en([-_]|$)/i.test(v.lang))
}
findVoice()
speech?.addEventListener?.('voiceschanged', findVoice)
function narration() {
  if (modal === 'guide') return coach.words()
  if (scene === 'town')
    return 'Tap a building to try a job. Tap a sign to travel. Choose Show me for a tour.'
  if (districts.here()) return districts.words()
  if (scene === 'bakery') return bakery.words()
  if (scene === 'lab') return lab.words()
  const job = order()
  if (modal === 'practice') {
    const [a, b, t] = practice()
    if (prediction !== null)
      return (
        'The ' +
        t.join(' ') +
        ' ' +
        outcome(t) +
        ' ' +
        explanation(t) +
        ' ' +
        ruleReminder() +
        ' Let’s try the machine.'
      )
    return (
      ruleFor(job.answer) +
      ' The ' +
      a.join(' ') +
      ' ' +
      outcome(a) +
      ' The ' +
      b.join(' ') +
      ' ' +
      outcome(b) +
      ' Does the ' +
      t.join(' ') +
      ' go?'
    )
  }
  if (modal === 'retry') {
    const bad = mismatch()
    return 'The ' + bad.join(' ') + ' ' + outcome(bad) + ' ' + explanation(bad) + ' Try another card.'
  }
  if (modal === 'pass' || modal === 'finish')
    return (
      'You got it! ' +
      plain[choice] +
      ' is called ' +
      (choice === 'XOR' ? 'X O R. That stands for exclusive or' : choice.toLowerCase()) +
      '. ' +
      operators[choice][1]
    )
  return (
    job.title +
    ' ' +
    (choice
      ? plain[choice] + '. ' + operators[choice][1] + ' Check marks go. Pull to try!'
      : 'Pick a card. ' +
        job.options.map((op, i) => i + 1 + '. ' + plain[op]).join('. ') +
        '. Then pull the lever.')
  )
}
function readAloud() {
  if (!voice) {
    if (!modal) tell('Read aloud needs an English voice on this device.')
    return
  }
  speech.cancel()
  const u = new SpeechSynthesisUtterance(narration())
  u.voice = voice
  u.lang = voice.lang
  u.rate = 0.87
  speech.speak(u)
}
function speaker(x, y) {
  if (!voice) return
  at(x, y, 1, 0, () => {
    oval(0, 0, 40, 40, hit(pointer.x, pointer.y) === 'listen' ? gold : '#ffdc8c', ink, 4)
    path('M-24 -9 L-15 -9 L-2 -21 L-2 21 L-15 9 L-24 9 Z', ink, null)
    path('M7 -10 Q17 0 7 10 M14 -19 Q33 0 14 19', null, ink, 5)
  })
}
function simpleLabel(op, x, y, max) {
  const lines = op === 'OR' ? ['One or', 'both'] : op === 'AND NOT' ? ['First', 'only'] : [plain[op]]
  lines.forEach((s, i) =>
    label(
      s,
      x,
      y + (i - (lines.length - 1) / 2) * 32,
      lines.length === 1 ? 43 : 35,
      op === choice ? teal : ink,
      max
    )
  )
}
function example(t, x, y, show) {
  const job = order()
  toy(t, x - 112, y, 1.02)
  ;[job.left, job.right].forEach((word, i) => {
    const row = y - 31 + i * 64
    at(x - 17, row, 0.83, 0, () => mark(t.includes(word)))
    label(word, x + 20, row + 2, 39, ink, 157, 'round', 'left')
  })
  if (show) {
    const goes = accepts(job.answer, t)
    rect(x - 128, y + 86, 256, 59, 24, goes ? teal : '#49556e', ink, 4)
    label(outcome(t), x, y + 118, 39, 'white')
  }
}
function practiceSheet() {
  const [a, b, test] = practice()
  const answered = prediction !== null,
    ok = prediction === accepts(order().answer, test)
  rect(402, 55, 974, 885, 22, '#291c22a6', null)
  rect(390, 42, 974, 885, 22, paper, ink, 7)
  rect(408, 60, 938, 849, 14, null, '#c07836', 3)
  rect(642, 21, 467, 73, 10, '#455a6d')
  label('PRACTICE WITH WAFFLES', 876, 60, 45, paper, 430, 'pixel')
  speaker(466, 109)
  oval(1285, 109, 39, 39, hit(pointer.x, pointer.y) === 'skip' ? gold : '#f4ce89', ink)
  path('M1271 95 L1299 123 M1299 95 L1271 123', null, ink, 7)
  label(ruleFor(order().answer), 876, 181, 50, red, 883)
  example(a, 644, 311, true)
  example(b, 1105, 311, true)
  path('M871 240 L871 447 M444 489 L1303 489', null, '#d29852', 4)
  if (!answered) {
    label('Does the ' + test.join(' ') + ' go?', 875, 552, 49, ink, 871)
    example(test, 875, 662, false)
    button('Yes!', 669, 320, 'yes', 799)
    button('No', 1075, 320, 'no', 799)
  } else {
    const goes = accepts(order().answer, test)
    toy(test, 581, 602, 1.03)
    label(
      (ok ? 'You got it! ' : 'Let’s look! ') + (goes ? 'It goes.' : 'It stays.'),
      969,
      599,
      47,
      ok ? teal : red,
      620
    )
    label(explanation(test), 875, 689, 41, ink, 868)
    label(ruleReminder(), 875, 747, 40, teal, 868)
    button('Try the machine!', 875, 535, 'next', 799)
  }
}

// Music starts on the first gesture. Nothing is fetched at runtime.
let ctx, bgm, sfx
function volumes() {
  if (!ctx) return
  bgm.gain.setTargetAtTime(music.value / 100, ctx.currentTime, 0.02)
  sfx.gain.setTargetAtTime(effects.value / 100, ctx.currentTime, 0.02)
}
function unlock() {
  if (!window.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    bgm = ctx.createGain()
    sfx = ctx.createGain()
    bgm.connect(ctx.destination)
    sfx.connect(ctx.destination)
    volumes()
    const buf = Uint8Array.from(atob(art.theme.split(',')[1]), (ch) => ch.charCodeAt(0))
    ctx
      .decodeAudioData(buf.buffer)
      .then((audio) => {
        const node = ctx.createBufferSource()
        node.buffer = audio
        node.loop = true
        node.connect(bgm)
        node.start()
      })
      .catch(() => {
        music.disabled = true
      })
  }
  if (ctx.state === 'suspended') ctx.resume()
}
function chirp(freq = 440, end = 740, len = 0.14, delay = 0) {
  if (!ctx) return
  const t = ctx.currentTime + delay,
    osc = ctx.createOscillator(),
    g = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(freq, t)
  osc.frequency.exponentialRampToValueAtTime(end, t + len)
  g.gain.setValueAtTime(0.001, t)
  g.gain.linearRampToValueAtTime(0.17, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.001, t + len)
  osc.connect(g)
  g.connect(sfx)
  osc.start(t)
  osc.stop(t + len + 0.01)
}
music.oninput = effects.oninput = volumes
effects.onchange = () => chirp()
function tell(str, duration = 4) {
  notice = str
  until = clock + duration
  live.textContent = str
}
function screen(name = '') {
  if (voice && (speech.speaking || speech.pending)) speech.cancel()
  modal = name
  drag = null
  pressed = ''
  keys.clear()
  music.hidden = effects.hidden = modal !== 'help'
  pointer = { x: -1, y: -1 }
}
function visit(place) {
  screen()
  districts.swap(scene, place)
  scene = place
  fade = 0.32
  cat.route = []
  cat.walking = false
  cat.target = ''
  notice = ''
  clearBurst()
  chirp(325, 660)
  if (districts.active()) districts.enter()
  else if (place === 'bakery') bakery.enter()
  else if (place === 'lab') lab.enter()
  else if (place === 'factory' && solved()) screen('finish')
  else if (place === 'factory') startOrder()
}
function next() {
  if (modal === 'portFinish' || modal === 'portPass') {
    districts.nextJob()
    return
  }
  if (['bakePass', 'bakeFinish'].includes(modal)) {
    bakery.next()
    return
  }
  if (['labPass', 'labFinish'].includes(modal)) {
    lab.nextJob()
    return
  }
  if (modal === 'practice') {
    finishPractice()
    return
  }
  if (modal === 'finish') {
    round++
    level = stamps = 0
    orders = makeOrders()
  } else if (modal === 'pass') level++
  else if (modal === 'retry') {
    screen()
    tell(order().hint)
    return
  } else {
    screen()
    return
  }
  choice = ''
  notice = ''
  clearBurst()
  screen()
  startOrder()
}
function select(op) {
  if (!order().options.includes(op)) return
  choice = op
  chirp(450, 780)
  tell(operators[op][1], 3)
}
function run() {
  if (!choice) {
    tell('Choose a card on the bench first!')
    chirp(240, 100)
    return
  }
  running = true
  elapsed = step = 0
  notice = ''
  chirp(170, 56, 0.28)
}
function tickMachine(dt) {
  elapsed += dt
  if (step < 4 && elapsed >= (step + 1) * 0.59) {
    const toy = order().toys[3 - step++]
    const sent = accepts(choice, toy),
      right = sent === accepts(order().answer, toy)
    if (!right) {
      chirp(320, 75, 0.36)
      burst(false)
    } else if (sent) chirp(580, 1150, 0.22)
    else chirp(300, 210, 0.12)
  }
  if (elapsed > 3.05) {
    running = false
    if (mismatch()) {
      screen('retry')
      chirp(350, 130, 0.42)
    } else {
      stamps = level + 1
      screen(solved() ? 'finish' : 'pass')
      chirp(480, 980, 0.26)
      chirp(790, 1400, 0.3, 0.19)
      burst(true)
    }
  }
}
const engine = Matter.Engine.create()
const world = engine.world
const floor = Matter.Bodies.rectangle(724, 1016, 1800, 76, { isStatic: true })
Matter.Composite.add(world, floor)
let debris = []
function clearBurst() {
  Matter.Composite.clear(world, true)
  debris = []
}
function burst(success) {
  for (let i = 0; i < (success ? 46 : 12); i++) {
    const b = Matter.Bodies.circle(
      success ? (i % 2 ? 1330 : 115) : 1160,
      success ? 790 : 245,
      success ? 10 : 28,
      { restitution: 0.6, frictionAir: 0.008 }
    )
    Matter.Body.setVelocity(b, {
      x: (Math.random() - 0.5) * (success ? 46 : 31) - (success ? 0 : 6),
      y: -6 - Math.random() * (success ? 29 : 14),
    })
    Matter.Body.setAngularVelocity(b, Math.random() * 0.48 - 0.24)
    b.confetti = success
    b.tint = ['#ffbf11', '#ff6c42', '#6fcace', '#89ba59'][i % 4]
    b.life = success ? 2.6 : 2.1
    debris.push(b)
    Matter.Composite.add(world, b)
  }
}
function updateDebris(dt) {
  if (!debris.length) return
  const n = Math.ceil(dt * 60)
  for (let i = 0; i < n; i++) Matter.Engine.update(engine, (dt * 1000) / n)
  debris = debris.filter((b) => {
    b.life -= dt
    if (b.life > 0) return true
    Matter.Composite.remove(world, b)
    return false
  })
}

// Hotspots, walking routes and the town's small discoveries.
const town = {
  fair: [0, 711, 298, 855, 'Visit Shwimp County Fair', 343, 811],
  park: [1147, 535, 1447, 696, 'Hike to Pinecone National Park', 1139, 691],
  harbor: [1120, 733, 1444, 958, 'Walk to Shwimp Harbor', 1060, 820],
  lamp: [174, 333, 333, 415, 'Switch the lamp', 460, 586],
  chimney: [326, 0, 447, 159, 'Check the chimney', 473, 434],
  flowers: [0, 785, 283, 982, 'Smell the flowers', 370, 893],
  antenna: [1220, 12, 1365, 124, 'Listen to the sky', 1170, 524],
  factory: [0, 165, 398, 717, 'Visit the Widget Factory', 351, 764],
  bicycle: [482, 264, 616, 359, 'Ring the bell', 630, 455],
  bakery: [430, 29, 803, 357, 'Visit Biscuit’s Bakery', 738, 380],
  mailbox: [831, 263, 925, 390, 'Read the mail', 783, 442],
  lab: [1048, 100, 1410, 461, 'Visit Mochi’s Robot Lab', 1204, 504],
  pigeon: [968, 610, 1170, 718, 'Investigate the French fry', 884, 811],
  fountain: [687, 422, 1098, 661, 'Inspect the fountain', 689, 711],
}
function walk(x, y, id = '') {
  y = clamp(y, 380, 932)
  x = clamp(x, 390, y > 818 ? 965 : y > 720 ? 1190 : 1270)
  if (y < 454) x = clamp(x, 465, 933)
  if (id) [x, y] = town[id].slice(-2)
  if (x > 656 && x < 1130 && y > 494 && y < 688) y = y < 580 ? 486 : 697
  const route = []
  // Route both sides of the fountain via the same outer lane.
  const lane = cat.x + x < 1786 ? 650 : 1140
  if ((cat.y <= 494 && y >= 688) || (y <= 494 && cat.y >= 688)) {
    route.push([lane, cat.y <= 494 ? 484 : 701], [lane, y <= 494 ? 484 : 701])
  } else if ((cat.x <= 656 && x >= 1130) || (cat.x >= 1130 && x <= 656)) {
    const line = cat.y + y < 1140 ? 484 : 701
    route.push([cat.x, line], [x, line])
  } else if ((cat.y < 688 && cat.y > 494) || (y < 688 && y > 494)) {
    const [side, line] = cat.y > 494 && cat.y < 688 ? [cat.x, y] : [x, cat.y]
    route.push([side, line])
  }
  cat.route = [...route, [x, y]]
  cat.target = id
  notice = ''
}
// Keep the paw cycle in step with the distance covered at either pace.
function walkStep(dt, dx, dy) {
  const distance = dt * (dx || dy ? 610 : 520)
  if (dx || dy || cat.route.length) cat.stride = (cat.stride + distance / 61) % 4
  else cat.stride = 0
  return distance
}
function updateTown(dt) {
  let dx = Number(keys.has('right')) - Number(keys.has('left')),
    dy = Number(keys.has('down')) - Number(keys.has('up'))
  const speed = walkStep(dt, dx, dy)
  if (dx || dy) {
    cat.target = ''
    cat.route = []
    cat.walking = true
    const length = Math.hypot(dx, dy)
    let x = clamp(cat.x + (speed * dx) / length, 345, 1230),
      y = clamp(cat.y + (speed * dy) / length, 390, 940)
    if (x > 656 && x < 1130 && y > 494 && y < 688) {
      if (cat.y <= 494 || cat.y >= 688) y = cat.y
      else x = cat.x
    }
    if (x < 440 && y < 720) {
      if (cat.y >= 720) y = cat.y
      else x = 440
    }
    if (x > 998 && y < 450) {
      if (cat.y >= 450) y = cat.y
      else x = 998
    }
    if (y > 850 && x > 1060) {
      if (cat.y <= 850) y = cat.y
      else x = 1060
    }
    cat.x = x
    cat.y = y
  } else if (cat.route.length) {
    const [x, y] = cat.route[0]
    dx = x - cat.x
    dy = y - cat.y
    const distance = Math.hypot(dx, dy)
    cat.walking = true
    if (distance <= speed) {
      cat.x = x
      cat.y = y
      cat.route.shift()
      if (!cat.route.length) {
        const id = cat.target
        cat.target = ''
        cat.walking = false
        if (id === 'harbor' || id === 'park' || id === 'fair') {
          visit(id)
          return
        }
        if (stopFor(id)) {
          cat.dir = id === 'lab' ? -1 : 1
          visit(id)
        } else if (id) square.arrive(id)
      }
    } else {
      cat.x += (speed * dx) / distance
      cat.y += (speed * dy) / distance
    }
  } else cat.walking = false
  if (Math.abs(dx) > 0.01) cat.dir = Math.sign(dx)
}
function travel(id) {
  if (districts.outside()) districts.actOn(id)
  else go(id)
}
function go(id) {
  walk(0, 0, id)
}
function near() {
  return (
    Object.keys(town)
      .sort((a, b) => dist(a) - dist(b))
      .find((id) => dist(id) < 88) || 'factory'
  )
}
function dist(id) {
  return Math.hypot(cat.x - town[id][5], cat.y - town[id][6])
}
function hit(x, y) {
  const inside = (a, b, r, d) => x >= a && y >= b && x <= r && y <= d
  if (x < 0 || x >= W || y < 0 || y >= H) return ''
  if (modal === 'guide') return coach.hitTest(x, y)
  if (modal === 'travel' && scene === 'town' && y >= 724 && y < 848)
    return (
      ['next', 'toFair', 'toPark', 'cross'].find(
        (_, i) => Math.abs(x - [363, 568, 773, 1004][i]) < (i === 3 ? 125 : 101)
      ) || ''
    )
  if (modal === 'travel' && y >= 724 && y < 848)
    return inside(282, 724, 700, 848) ? 'next' : inside(737, 724, 1161, 848) ? 'cross' : ''
  if (modal === 'travel' && y > 383 && y < 708) {
    const dest = localStops().find((_, i) => Math.abs(x - (430 + i * 294)) < 143)
    if (dest) return dest.id
  }
  if (modal === 'travel') return ''
  if (modal === 'help') {
    if (inside(282, 719, 670, 845)) return 'show'
    return inside(700, 719, 1168, 845) ? 'next' : ''
  }
  if (modal === 'practice') {
    if (voice && inside(413, 61, 520, 158)) return 'listen'
    if (inside(1227, 61, 1340, 158)) return 'skip'
    if (prediction === null) {
      if (inside(502, 790, 838, 902)) return 'yes'
      if (inside(907, 790, 1244, 902)) return 'no'
    } else if (inside(586, 790, 1164, 902)) return 'next'
    return ''
  }
  if (modal) {
    if (
      voice &&
      [
        'retry',
        'pass',
        'finish',
        'labPass',
        'labFinish',
        'bakePass',
        'bakeFinish',
        'portPass',
        'portFinish',
      ].includes(modal) &&
      inside(249, 209, 366, 327)
    )
      return 'listen'
    const finalScreen = ['finish', 'labFinish', 'bakeFinish', 'portFinish'].includes(modal)
    if (finalScreen && inside(288, 730, 699, 840)) return 'home'
    if (inside(finalScreen ? 745 : 470, 730, finalScreen ? 1160 : 978, 840)) return 'next'
    return ''
  }
  if (isBusy()) return ''
  if (y >= 991) return toolAt(x, y)
  if (scene === 'town') {
    return (
      Object.keys(town).find((id) => inside(...town[id].slice(0, 4))) ||
      (inside(315, 360, 1325, 959) ? 'walk' : '')
    )
  }
  if (districts.here()) return districts.hitTest(x, y)
  if (scene === 'bakery') return bakery.hitTest(x, y)
  if (scene === 'lab') return lab.hitTest(x, y)
  if (voice && inside(673, 41, 770, 139)) return 'listen'
  if (inside(0, 355, 425, 928)) return 'practice'
  if (inside(1220, 237, 1420, 640) || (choice && inside(1300, 158, 1410, 258))) return 'lever'
  if (inside(681, 348, 907, 523)) return 'slot'

  if (inside(835, 25, 1060, 162)) return 'snooze'
  if (inside(423, 541, 1070, 709)) return 'toy' + clamp(Math.floor((x - 400) / 170), 0, 3)
  return order().options.find((op, i) => inside(cardX(i) - 93, 774, cardX(i) + 93, 911)) || ''
}
function cardX(i) {
  return 727 + (i - (order().options.length - 1) / 2) * 192
}
function act(id, x, y) {
  if (!id || running) return
  if (id === 'listen') {
    readAloud()
    return
  }
  if (voice && (speech.speaking || speech.pending)) speech.cancel()
  if (id === 'show') return coach.open()
  if (modal === 'guide') return coach.act(id)
  if (id === 'practice') {
    startPractice()
    return
  }
  if (modal === 'practice') {
    if (id === 'yes' || id === 'no') predict(id === 'yes')
    else if (id === 'skip' || id === 'next') finishPractice()
    return
  }
  if (modal === 'travel' && (id === 'cross' || id === 'toPark' || id === 'toFair')) {
    screen()
    travel(scene !== 'town' ? 'town' : id === 'toPark' ? 'park' : id === 'toFair' ? 'fair' : 'harbor')
    return
  }
  if (modal === 'travel' && localStops().some((s) => s.id === id)) {
    screen()
    travel(id)
    return
  }
  if (modal) {
    if (id === 'home') visit(districts.active() ? districts.hub : 'town')
    if (id === 'next') next()
    return
  }
  if (id === 'help' || id === 'book') {
    screen(id)
    chirp()
    return
  }
  if (districts.here()) {
    if (id === 'map') {
      if (districts.outside()) screen('travel')
      else visit(districts.hub)
    } else districts.actOn(id, x, y)
    return
  }
  if (scene === 'bakery' && id !== 'map') {
    bakery.actOn(id)
    return
  }
  if (scene === 'lab' && id !== 'map') {
    lab.actOn(id)
    return
  }
  if (id === 'hint') {
    tell(scene === 'town' ? 'Try the bell, the mailbox or the flowers!' : order().hint, 5)
    chirp(385, 480)
    return
  }
  if (id === 'map') {
    if (scene === 'town') screen('travel')
    else visit('town')
    return
  }
  if (scene === 'town') {
    if (id === 'walk') walk(x, y)
    else go(id)
    return
  }
  if (id === 'lever') run()
  else if (id === 'slot')
    select(order().options[(order().options.indexOf(choice) + 1) % order().options.length])
  else if (id === 'snooze') {
    tell('Union rules. Pigeons get eight naps a shift.')
    chirp(180, 300)
  } else if (id.startsWith('toy')) {
    tell(describeToy(+id[3]))
    if (order().toys[+id[3]][1] === 'duck') cartoon('duck')
    else chirp(600, 330)
  } else select(id)
}
function describeToy(i) {
  const t = order().toys[i]
  return (
    'The ' +
    t.join(' ') +
    (choice ? (accepts(choice, t) ? ' will ship.' : ' will stay here.') : ' is waiting for a rule.')
  )
}
function pos(e) {
  const b = canvas.getBoundingClientRect()
  return { x: ((e.clientX - b.left) * W) / b.width, y: ((e.clientY - b.top) * H) / b.height }
}
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  unlock()
  canvas.setPointerCapture(e.pointerId)
  pointer = pos(e)
  pressed = hit(pointer.x, pointer.y)
  if (scene === 'circus' && pressed.startsWith('cue') && districts.movable(pressed))
    drag = { ...pointer, op: pressed, moved: false }
  if (!modal && scene === 'factory' && order().options.includes(pressed))
    drag = { ...pointer, op: pressed, moved: false }
}
canvas.onpointermove = (e) => {
  if (!e.isPrimary) return
  pointer = pos(e)
  if (drag && Math.hypot(pointer.x - drag.x, pointer.y - drag.y) > (e.pointerType === 'touch' ? 26 : 10))
    drag.moved = true
}
canvas.onpointerup = (e) => {
  if (!e.isPrimary) return
  pointer = pos(e)
  const id = hit(pointer.x, pointer.y)
  if (drag?.moved && scene === 'circus' && id !== pressed) {
    if (id.startsWith('cue')) districts.drop(drag.op, id)
  } else if (drag?.moved && pointer.x > 455 && pointer.x < 1130 && pointer.y > 280 && pointer.y < 555)
    select(drag.op)
  else if (id === pressed) act(id, pointer.x, pointer.y)
  pressed = ''
  drag = null
  if (e.pointerType !== 'mouse') pointer = { x: -1, y: -1 }
}
canvas.onpointercancel = () => {
  pressed = ''
  drag = null
}
canvas.onpointerleave = () => {
  if (!drag) pointer = { x: -1, y: -1 }
}
const directions = {
  arrowup: 'up',
  arrowdown: 'down',
  arrowleft: 'left',
  arrowright: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
}
window.onkeydown = (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  unlock()
  const k = e.key.toLowerCase()
  if (e.target instanceof HTMLInputElement && k.startsWith('arrow')) return
  if (k.startsWith('arrow') || k === ' ') e.preventDefault()
  if (modal === 'guide') {
    if (e.repeat) return
    if (k === 'r') readAloud()
    else if (['escape', 'i', 'h'].includes(k)) coach.act('guideClose')
    else if (['enter', ' ', 'arrowright'].includes(k)) coach.act('advance')
    else if (k === 'arrowleft') coach.act('previous')
    return
  }
  if ((!modal && isBusy()) || e.repeat) return
  if (k === 'i' && (!modal || modal === 'help')) return coach.open()
  if (k === 'c' && !modal) return act('hint')
  if (k === 'r' && !['book', 'travel', 'help'].includes(modal)) {
    readAloud()
    return
  }
  if (modal === 'practice') {
    if (k === 'y' || k === '1') predict(true)
    if (k === 'n' || k === '2') predict(false)
    if (k === 'escape' || (prediction !== null && (k === 'enter' || k === ' '))) finishPractice()
    return
  }
  if (!modal && scene === 'factory' && k === 'w') {
    startPractice()
    return
  }
  if (
    (!modal || modal === 'travel') &&
    (scene === 'town' || districts.outside()) &&
    (k === 'j' || k === 'k' || k === 'g')
  ) {
    screen()
    travel(scene === 'town' ? (k === 'k' ? 'park' : k === 'g' ? 'fair' : 'harbor') : 'town')
    return
  }
  if (
    (((scene === 'town' || districts.outside()) && !modal) || modal === 'travel') &&
    localStops().some((s) => s.key === k)
  ) {
    screen()
    travel(localStops().find((s) => s.key === k).id)
    return
  }
  if (modal) {
    const done = ['finish', 'labFinish', 'bakeFinish', 'portFinish'].includes(modal)
    if (done && (k === 'escape' || k === 'm')) act('home')
    else if (k === 'enter' || k === ' ' || (!done && k === 'escape')) next()
    else if (
      (k === 'm' && modal === 'travel') ||
      (k === 'h' && modal === 'help') ||
      (k === 'p' && modal === 'book')
    )
      screen()
    return
  }
  if (k === 'h' || k === '?' || k === 'p') screen(k === 'p' ? 'book' : 'help')
  else if (k === 'm') act('map')
  else if (k === 'escape') {
    if (!outdoors()) act('map')
    else if (districts.outside()) visit('town')
    else {
      cat.route = []
      cat.target = ''
    }
  } else if (districts.here()) {
    if (k === 'backspace') e.preventDefault()
    districts.key(k)
  } else if (scene === 'lab') {
    if (k === 'backspace') e.preventDefault()
    lab.key(k)
  } else if (scene === 'bakery') bakery.key(k)
  else if (k === 'enter' || k === ' ') {
    if (scene === 'town') go(near())
    else run()
  } else if (scene === 'town' && directions[k]) keys.add(directions[k])
  else if (scene === 'factory' && /^[1-4]$/.test(k)) select(order().options[+k - 1])
}
window.onkeyup = (e) => keys.delete(directions[e.key.toLowerCase()])
window.onblur = () => {
  keys.clear()
  drag = null
  pressed = ''
}

// Illustration helpers. Coordinates match the painted plates.
function at(x, y, s, angle, draw) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(s, s)
  draw()
  c.restore()
}
function paint(fill, stroke = ink, width = 5) {
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke()
  }
}
function rect(x, y, w, h, r, fill, stroke = ink, width = 5) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  paint(fill, stroke, width)
}
function oval(x, y, rx, ry, color, edge = null, width = 4) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, 2 * pi)
  paint(color, edge, width)
}
function path(d, color, edge = ink, width = 5) {
  const p = new Path2D(d)
  if (color) {
    c.fillStyle = color
    c.fill(p)
  }
  if (edge) {
    c.lineWidth = width
    c.strokeStyle = edge
    c.stroke(p)
  }
}
function label(text, x, y, size = 42, color = ink, max = W, font = 'round', align = 'center') {
  c.font = size + 'px ' + font + ', sans-serif'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(text, x, y, max)
}
function sparkle(x, y, s) {
  at(x, y, s, 0, () => path('M0 -19 Q2 -2 15 0 Q2 2 0 19 Q-2 2 -15 0 Q-2 -2 0 -19', '#fffce2', null))
}
function toy([color, type], x, y, scale = 1, rot = 0) {
  const [main, dark] = color === 'neutral' ? ['#eeeae0', '#939ca3'] : colors[color]
  at(x, y, scale, rot, () => {
    if (type === 'ball') {
      oval(0, 0, 52, 52, main, ink, 5)
      path('M-47 12 Q7 66 45 -18 Q53 26 21 43 Q-25 63 -47 12', dark, null)
      oval(-19, -24, 13, 10, '#fff6c4')
      oval(-31, -9, 4, 4, '#fff6c4')
    } else if (type === 'box') {
      path('M-47 -35 L-21 -53 L49 -44 L46 34 L16 51 L-48 40Z', main)
      path('M-47 -35 L18 -27 L49 -44 M18 -27 L16 51 L46 34 L49 -44', dark)
      path('M-39 -24 L-37 16 M-38 -26 L0 -21', null, '#fff1ac', 5)
      path('M-35 -38 L-19 -48 L35 -42 L16 -32Z', '#ffffff57', null)
    } else {
      path('M-62 -4 Q-40 10 -7 -2 C-40 -56 37 -77 39 -21 Q42 -4 29 1 C56 62 -62 72 -62 -4Z', main)
      path('M-54 11 Q0 57 31 10 Q27 42 -15 42 Q-48 41 -54 11', dark, null)
      path('M28 -18 Q44 -14 58 -22 Q60 3 30 -2Z', '#ff9122', ink, 4)
      oval(19, -29, 5, 8, ink)
      path('M-40 9 Q-13 -5 1 6 Q-14 32 -40 9', dark, ink, 3)
      path('M-9 -31 Q-4 -45 7 -44', null, '#fffbd6', 6)
    }
  })
}
function arrow(x, y, dir = 0) {
  at(x, y + Math.sin(clock * 5) * 7, 1, dir, () => {
    path('M-19 -25 L17 -25 L17 0 L36 0 L0 36 L-36 0 L-19 0Z', gold, ink, 5)
    path('M-11 -16 L7 -16', null, '#fff1ad', 5)
  })
}
function townView() {
  for (let i = 0; i < 4; i++) {
    const p = (clock * 0.68 + i * 0.25) % 1
    oval(821 + 64 * p * p, 546 - 158 * p * (1 - p) - 89 * p, 3, 5, '#eaffff')
  }
  sparkle(847, 550, Math.max(0, Math.sin(clock * 2)))
  sparkle(893, 295, Math.max(0, Math.sin(clock * 2.7)))
  square.draw()
  districts.townSign()
  drawCat()
  if (!stamps && !cat.walking) arrow(252, 448)
  if (!lab.progress && !cat.walking) arrow(1232, 281)
  if (!bakery.progress && !cat.walking) arrow(741, 197)
}
function drawCat() {
  const { x, y, dir, walking } = cat
  const scale = 0.26 + 0.00049 * (y - 380)
  const frame = walking ? [1, 2, 3, 2][Math.floor(cat.stride)] : 0
  oval(x, y - 3, scale * 188, scale * 29, '#302d466b')
  c.save()
  c.translate(x, y)
  c.scale(-dir * scale, scale)
  const bob = walking ? Math.abs(Math.sin((cat.stride * pi) / 2)) * 15 : 2 * Math.sin(clock * 3)
  c.drawImage(
    imgs.shwimp,
    (frame % 2) * 627,
    Math.floor(frame / 2) * 627,
    627,
    627,
    -300,
    -550 - bob,
    627,
    627
  )
  c.restore()
  if (cat.route.length && !cat.target) {
    const [xx, yy] = cat.route.at(-1)
    oval(xx, yy, 18, 8, null, '#fff7c5', 4)
  }
}
function clue(word, x) {
  if (colors[word]) {
    oval(x, 411, 30, 29, colors[word][0], ink, 4)
    oval(x - 9, 401, 10, 6, '#fff4bf')
  } else {
    toy(['neutral', word], x, 409, 0.59)
  }
  label(word.toUpperCase(), x, 468, 40, ink, 164)
}
function card(op, x, y, tilt, hover = false) {
  at(x, y, hover ? 1.06 : 1, tilt, () => {
    rect(-85, -39, 174, 87, 8, '#33181390', null)
    rect(-87, -44, 174, 82, 7, op === choice ? '#ffdb60' : hover ? '#fffadc' : paper)
    rect(-78, -35, 156, 64, 4, null, op === choice ? '#ae551c' : '#ce9b55', 2)
    simpleLabel(op, 0, -1, 145)
  })
}
function mark(yes) {
  oval(0, 0, 27, 27, yes ? teal : '#545b6b', ink, 4)
  path(yes ? 'M-14 0 L-4 11 L14 -12' : 'M-12 0 L12 0', null, 'white', 7)
}
function badge(x, y, yes) {
  at(x, y, 1, 0, () => mark(yes))
}
function factoryView(hover) {
  if (modal === 'practice') return
  const job = order()
  at(425, 126, 1, -0.032, () => {
    rect(-351, -70, 709, 157, 5, '#28202799', null)
    rect(-358, -79, 707, 157, 5, paper)
    rect(-314, -93, 94, 26, 1, '#ecce8fe6', null)
    rect(209, -93, 98, 26, 1, '#ecce8fe6', null)
    label('WAFFLES’ ORDER   ' + (level + 1) + ' / ' + orders.length, 0, -39, 43, red, 595, 'pixel')
    path('M-313 -14 L314 -14', null, '#ce9244', 3)
    if (job.answer === 'XOR') {
      label('Send ' + job.left + ' toys and ducks.', 0, 13, 36, ink, 655)
      label('Skip ' + job.left + ' ducks!', 0, 52, 36, ink, 655)
    } else label(job.title, 0, 31, 50, ink, 657)
  })
  speaker(721, 91)
  clue(job.left, 581)
  clue(job.right, 1015)
  if (drag || hover === 'slot') rect(710, 384, 164, 100, 6, '#ffe07e', red, 4)
  if (choice) simpleLabel(choice, 792, 440, 160)
  else label('?', 792, 440, 84, '#976039', 157)
  const t = elapsed / 0.59
  for (let i = 0; i < 4; i++) {
    let progress = running ? t - (3 - i) : 0
    if (progress > 1.6) continue
    const item = job.toys[i],
      send = choice && accepts(choice, item)
    const x = 477 + i * 170 + (running ? Math.min(t, 4 - i) * 170 : 0)
    const f = clamp((progress - 1) / 0.6, 0, 1)
    const scale = 1 - f
    if (!running || progress < 1) oval(x, 670, 62, 11, '#2118245a')
    toy(
      item,
      x - (send ? 0 : 105 * f),
      613 + (send ? -10 * f : 258 * f - 125 * Math.sin(f * pi)) - (hover === 'toy' + i ? 9 : 0),
      scale,
      send ? 0 : f * 3
    )
    if (choice && progress < 1) badge(x, 705, send)
  }
  if (running) {
    const pulse = Math.max(0, 1 - elapsed * 2)
    if (pulse) oval(1363, 310, 32 + pulse * 14, 32 + pulse * 14, '#ffdb76aa', paper, 5)
    const item = job.toys[4 - step]
    if (item) {
      const right = accepts(choice, item) === accepts(job.answer, item)
      oval(right ? 645 : 676, 317, 14, 14, right ? '#cbff76' : '#ff5946', '#fff6af', 3)
    }
    for (const x of [342, 434, 525, 619, 713, 806, 905, 1002, 1110])
      oval(x + 14 * Math.sin(t * 7), 729 + 14 * Math.cos(t * 7), 3, 3, '#242334')
  } else if (choice) arrow(1356, 210)
  else sparkle(792, 386, Math.max(0, Math.sin(clock * 3)))
  job.options.forEach((op, i) => {
    if (drag?.moved && drag.op === op) return
    card(op, cardX(i), 842 - (hover === op ? 9 : 0), [-0.07, 0.037, -0.03, 0.06][i], hover === op)
  })
  if (hover === 'lever') oval(1360, 307, 47, 47, '#ffde5322', gold, 6)
  if (drag?.moved) card(drag.op, pointer.x, pointer.y, -0.1, true)
}
const barLabels = {
  hint: 'Ask for a hint',
  show: 'Show me how to play',
  practice: 'Practice again with Waffles!',
  listen: 'Read it to me',
  book: 'Open Shwimp’s passport',
  help: 'Help & sound',
  lever: 'Pull to test your rule!',
  slot: 'Change the rule card',
  snooze: 'Wake the inspector',
}
function status(hover) {
  if (districts.here()) return districts.status(hover)
  if (scene === 'bakery') return bakery.status(hover)
  if (scene === 'lab') return lab.status(hover)
  if (modal === 'practice')
    return prediction === null ? 'Check marks show which clues fit.' : 'Tap Waffles to practice again!'
  if (scene === 'factory' && !modal && hover === 'practice') return barLabels.practice
  if (running) {
    if (!step) return 'Starting the conveyor…'
    const last = order().toys[4 - step]
    return (
      (accepts(choice, last) ? 'Shipped the ' : 'Kept the ') +
      last.join(' ') +
      (accepts(choice, last) === accepts(order().answer, last) ? '.  Good!' : '.  Oops!')
    )
  }
  if (drag?.moved) return 'Drop your card in the middle slot!'
  if (notice && until > clock) return notice
  if (scene === 'town' && town[hover]) return town[hover][4]
  if (hover === 'map') return scene === 'town' ? 'Choose a place to visit' : 'Back to Town Square'
  if (barLabels[hover]) return barLabels[hover]
  if (scene === 'town')
    return stops.every((s) => {
      const [n, t] = s.score()
      return n === t
    })
      ? 'Three stamps! Explore the square.'
      : 'Tap a building to try a job!'
  if (hover.startsWith('toy')) return describeToy(+hover[3])
  if (operators[hover]) return operators[hover][1]
  return choice ? 'Check marks ship. Dashes stay. Pull to test!' : 'Pick a card below, then pull the lever!'
}
function button(name, x, width, id, top = 738) {
  const hot = hit(pointer.x, pointer.y) === id
  const push = hot && pressed === id ? 6 : 0
  rect(x - width / 2 + 3, top + 8, width, 87, 13, '#271f1a', ink, 4)
  const secondary = ['previous', 'guideClose', 'home'].includes(id)
  rect(
    x - width / 2,
    top + push,
    width,
    86,
    13,
    hot ? '#ffdf61' : secondary ? '#fff1bf' : '#ffc048',
    ink,
    5
  )
  label(name, x, top + push + 46, 45, ink, width - 38)
}
function dialog() {
  if (modal === 'guide') return coach.draw()
  if (modal === 'practice') {
    practiceSheet()
    return
  }
  rect(0, 0, W, H, 0, '#12152c88', null)
  at(724, 533, 1, 0.014, () => rect(-511, -357, 1022, 720, 17, '#713125'))
  rect(210, 162, 1028, 719, 15, paper, ink, 7)
  rect(232, 182, 984, 676, 9, null, '#bd7734', 3)
  rect(583, 137, 282, 63, 13, '#455a6d')
  label('THINKING TOWN', 724, 170, 41, '#ffebaf', 255, 'pixel')
  const head = (str) => label(str, 724, 278, 67, red, 898)
  const line = (str, y, size = 40) => label(str, 724, y, size, ink, 886)
  if (modal === 'travel') {
    mapPage()
    return
  }
  if (modal === 'portFinish' || modal === 'portPass') {
    districts.result(head, line)
    return
  }
  if (['bakePass', 'bakeFinish'].includes(modal)) {
    bakery.result(head, line)
    return
  }
  let action = 'Got it!'
  if (['labPass', 'labFinish'].includes(modal)) {
    lab.result(head, line)
    return
  }
  if (modal === 'help') {
    head('Help & sound')
    if (districts.here()) districts.help(line)
    else if (scene === 'bakery') {
      line('Tap cookies to fill one group. Match the order!', 369, 37)
      line(
        bakery.fixedCount()
          ? 'Biscuit set the number of groups. Try Bake!'
          : 'Tap a spot to change it. Use + or − for groups.',
        432,
        35
      )
      line('1–3 shapes   •   Arrows adjust   •   Enter bakes   •   C hint', 484, 32)
    } else if (scene === 'lab') {
      line('Tap arrows to plan. GO runs it. STEP moves once.', 369, 37)
      line('Tap a line to change it. Ask Mochi for a hint.', 432, 35)
      line('Arrows plan   •   Enter GO   •   Space STEP   •   Z undo', 486, 32)
    } else if (scene === 'town') {
      line('Tap a building for a job or a sign to travel.', 369)
      line('Tap the gray cat for a clue. The book keeps stamps.', 437, 35)
      line('Arrows walk   •   Enter visit   •   J Harbor   •   K Park  •  G Fair', 484, 32)
    } else {
      line('Pick a card, then tap the red lever.', 369)
      line('Tap Waffles to practice. A check means the toy goes.', 437, 35)
      line('1–4 pick a card    •    Enter tests    •    W practice    •    I tour', 484, 32)
    }
    label('Music', 425, 565, 44)
    label('Effects', 425, 663, 44)
    label(music.value, 1123, 565, 39)
    label(effects.value, 1123, 663, 39)
    button('Show me', 481, 367, 'show')
    button('Done', 925, 430, 'next')
    return
  } else if (modal === 'book') {
    if (districts.here()) {
      head(districts.inFair() ? 'Fair passport' : districts.inPark() ? 'Park passport' : 'Harbor passport')
      districts.stops.forEach(({ id, name, score }, i) => {
        const [n, total] = score()
        at(363, 391 + i * 116, 0.79, 0, () => districts.icon(id))
        label(name, 482, 382 + i * 116, 43, ink, 320, 'round', 'left')
        for (let j = 0; j < total; j++) badge(869 + 75 * j, 381 + i * 116, j < n)
      })
      line(
        (districts.inFair()
          ? 'Midway discoveries   •   '
          : districts.inPark()
          ? 'Trail discoveries   •   '
          : 'Pier discoveries   •   ') +
          districts.found.size +
          ' of 4',
        698,
        35
      )
      button('Got it!', 724, 482, 'next')
      return
    }
    head('Shwimp’s passport')
    line(
      'Widget Factory   •   ' + stamps + ' of 4 orders' + (solved() ? '   •   Stamp earned!' : ''),
      349,
      36
    )
    orders.forEach(({ answer: op }, i) =>
      at(400 + i * 216, 445, 0.86, i % 2 ? 0.055 : -0.06, () => {
        rect(-91, -57, 182, 114, 13, i < stamps ? '#c9e2aa' : '#eed4a0', i < stamps ? teal : '#b98a55', 6)
        label(i < stamps ? op : '?', 0, i < stamps ? -17 : 5, 43, i < stamps ? teal : '#986633', 165)
        if (i < stamps) label(plain[op], 0, 26, 30, ink, 157)
      })
    )
    for (const [i, stop] of stops.slice(1).entries()) {
      const [n, total] = stop.score()
      line(
        stop.name +
          '   •   ' +
          n +
          ' of ' +
          total +
          (stop.id === 'lab' ? ' jobs' : ' orders') +
          (n === total ? '   •   Stamp earned!' : ''),
        553 + i * 67,
        37
      )
    }
    line(
      'Town discoveries   •   ' +
        discoveries.size +
        ' of ' +
        square.total +
        (discoveries.size === square.total ? '   •   Town explorer!' : ''),
      691,
      34
    )
  } else {
    const failed = modal === 'retry',
      done = modal === 'finish'
    speaker(305, 266)
    head(failed ? 'Let’s take a look!' : done ? 'Factory stamp earned!' : 'Order packed!')
    line(order().title, 365, 42)
    if (failed) {
      const bad = mismatch(),
        extra = accepts(choice, bad)
      toy(bad, 724, 476, 1.35, -0.08)
      line('The ' + bad.join(' ') + (extra ? ' should stay.' : ' should go!'), 604, 44)
      line(explanation(bad), 673, 38)
      action = 'Try again'
    } else {
      const sent = order().toys.filter((t) => accepts(choice, t))
      sent.forEach((t, i) => toy(t, 724 + (i - (sent.length - 1) / 2) * 165, 480, 1.25))
      line('“' + plain[choice] + '” is called ' + choice + '!', 601, 46)
      line(
        choice === 'XOR' ? 'XOR means only one clue fits. Two is too many!' : operators[choice][1],
        677,
        37
      )
      action = done ? 'New shift' : 'Next order'
    }
    if (done) {
      button('Town Square', 494, 400, 'home')
      button(action, 952, 400, 'next')
      return
    }
  }
  button(action, 724, 482, 'next')
}
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  clock += dt
  if (!modal) {
    if (districts.here()) districts.tick(dt)
    else if (scene === 'town') updateTown(dt)
    else if (scene === 'lab') lab.tick(dt)
    else if (scene === 'bakery') bakery.tick(dt)
    else if (running) tickMachine(dt)
  }
  updateDebris(dt)
  const hover = hit(pointer.x, pointer.y)
  canvas.style.cursor = drag ? 'grabbing' : hover === 'walk' ? 'crosshair' : hover ? 'pointer' : 'default'
  c.drawImage(scene === 'town' ? imgs.square : imgs[scene], 0, 0, W, H)
  if (districts.here()) districts.draw(hover)
  else if (scene === 'town') townView()
  else if (scene === 'lab') lab.draw(hover)
  else if (scene === 'bakery') bakery.draw(hover)
  else factoryView(hover)
  if (!modal && outdoors()) destinationMark()
  toolbar(hover)
  for (const b of debris) {
    c.globalAlpha = Math.min(1, b.life * 2)
    at(b.position.x, b.position.y, 1, b.angle, () => {
      if (b.confetti) rect(-9, -15, 18, 30, 3, b.tint, ink, 2)
      else toy(['yellow', 'duck'], 0, 0, 0.6)
    })
  }
  c.globalAlpha = 1
  if (modal) dialog()
  if (fade > 0) {
    fade = Math.max(0, fade - dt)
    rect(0, 0, W, H, 0, 'rgba(24,27,38,' + fade * 2.5 + ')', null)
  }
  requestAnimationFrame(frame)
}
let lastTime = 0
async function start() {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  label('Opening Thinking Town…', 724, 543, 46, paper)
  await Promise.all([
    document.fonts.load('40px round'),
    document.fonts.load('50px pixel'),
    ...[
      'shwimp',
      'factory',
      'square',
      'lab',
      'bakery',
      'post',
      'light',
      'ferry',
      'harbor',
      'park',
      'fair',
      'balloons',
      'tickets',
      'circus',
      'ranger',
      'lockers',
      'mill',
    ].map((name) => {
      const image = new Image()
      imgs[name] = image
      image.src = art[name]
      return image.decode()
    }),
  ])
  requestAnimationFrame(frame)
}
start()
