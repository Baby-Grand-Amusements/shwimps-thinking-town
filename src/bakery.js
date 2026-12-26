// A recipe is a short list of cookie shapes, repeated as a whole.
const bakery = (() => {
  const names = ['heart', 'star', 'chocolate chip']
  const recipes = [
    { group: [0], copies: 3, lesson: 'Doing the same thing again is a loop.' },
    { group: [1, 2], copies: 2, lesson: 'A loop can repeat a whole pair.' },
    { group: [2, 0], copies: 3, lesson: 'The number tells the oven how many times.' },
    { group: [1, 1, 0], copies: 2, lesson: 'Three cookies can go in one group.' },
    { group: [0, 2, 1], copies: 2, lesson: 'You found the pattern and made a loop!' },
  ]
  const repeat = (group, count) => Array.from({ length: count }, () => group).flat()
  let job = 0,
    round = 0,
    earned = 0,
    group = [],
    copies = 1,
    focus = 0,
    mode = 'ready',
    time = 0,
    produced = 0,
    miss = -1,
    tip = false,
    mouse = -10,
    ordered = [],
    target = []
  const locked = () => job < 2 && round === 0
  const busy = () => mode === 'baking'
  const complete = () => group.every((n) => n !== null)
  const sequence = () => repeat(group, copies)
  const slotX = (i) => 663 + (i - (group.length - 1) / 2) * 125
  const stampX = (i) => 104 + i * 135
  function load() {
    const recipe = recipes[job]
    ordered = recipe.group.map((n) => (n + round) % 3)
    if (round % 2) ordered.reverse()
    target = repeat(ordered, recipe.copies)
    group = ordered.map(() => null)
    if (job === 1 && !round) group[0] = ordered[0]
    if (job === 4 && !round) group = [ordered[0], ordered[2], ordered[1]]
    copies = locked() || job === 4 ? recipe.copies : 1
    focus = Math.max(0, group.indexOf(null))
    mode = 'ready'
    miss = -1
    produced = 0
    tip = false
    notice = ''
    live.textContent = words()
  }
  function enter() {
    if (!group.length) load()
    if (earned === recipes.length) screen('bakeFinish')
  }
  function next() {
    if (modal === 'bakeFinish') {
      round++
      job = earned = 0
    } else job++
    screen()
    clearBurst()
    load()
  }
  function changed() {
    mode = 'ready'
    miss = -1
    produced = 0
    tip = false
    notice = ''
    live.textContent = words()
  }
  function stamp(n, i = focus) {
    group[i] = n
    const open = group.indexOf(null)
    focus = open === -1 ? (i + 1) % group.length : open
    changed()
    chirp(260 + n * 70, 580 + n * 85, 0.12)
  }
  function choose(i) {
    focus = i
    chirp(330, 440, 0.09)
    tell('Pick a new cookie for spot ' + (i + 1) + '.', 3)
  }
  function adjust(delta) {
    if (locked()) {
      tell('Biscuit set the number for this batch!')
      return
    }
    if (copies + delta < 1 || copies + delta > 3) {
      tell('Choose one, two or three groups.')
      return
    }
    copies = clamp(copies + delta, 1, 3)
    changed()
    chirp(275, 235 + copies * 110)
  }
  function firstWrong() {
    return group.findIndex((v, i) => v !== ordered[i])
  }
  function help() {
    tip = true
    const bad = firstWrong()
    if (bad >= 0) {
      focus = bad
      tell('Try a ' + names[ordered[bad]] + ' in spot ' + (bad + 1) + '.', 6)
    } else if (copies !== recipes[job].copies) {
      tell('Count the groups above. Try ' + recipes[job].copies + ' groups.', 6)
    } else tell('That looks tasty! Press Bake.', 5)
    chirp(430, 840)
  }
  function bake() {
    if (!complete()) {
      focus = group.indexOf(null)
      tell('Fill the empty spot with a cookie first.')
      chirp(290, 140)
      return
    }
    mode = 'baking'
    time = 0
    produced = 0
    notice = ''
    tip = false
    miss = -1
    chirp(145, 280, 0.26)
  }
  function tick(dt) {
    if (!busy()) return
    time += dt
    const result = sequence()
    if (produced < result.length && time >= 0.2 + 0.31 * produced) {
      chirp(300 + result[produced] * 105, 780, 0.15)
      produced++
    }
    if (time < 0.65 + 0.31 * result.length) return
    miss = Array.from({ length: Math.max(target.length, result.length) }, (_, i) => i).findIndex(
      (i) => target[i] !== result[i]
    )
    if (miss === -1) {
      earned = job + 1
      mode = 'won'
      chirp(720, 1260, 0.29)
      chirp(870, 1690, 0.3, 0.2)
      burst(true)
      screen(earned === recipes.length ? 'bakeFinish' : 'bakePass')
    } else {
      mode = 'fix'
      const bad = firstWrong()
      if (bad !== -1) focus = bad
      chirp(460, 150, 0.34)
    }
    live.textContent = words()
  }
  function guide() {
    if (mode === 'won') return 'Ding! Fresh cookies!'
    if (busy())
      return 'Baking group ' + Math.max(1, Math.ceil(produced / group.length)) + ' of ' + copies + '…'
    if (mode === 'fix') {
      const bad = firstWrong()
      if (bad !== -1) return 'Spot ' + (bad + 1) + ' needs a ' + names[ordered[bad]] + '. Try again!'
      return copies < recipes[job].copies
        ? 'Too few! Press + to make one more group.'
        : 'Too many! Press minus for one less group.'
    }
    if (!complete()) {
      if (!job && !round) return 'Tap the heart. Watch it make three!'
      if (job === 1 && !round && group[0] === 1) return 'What comes after each star? Tap a cookie.'
      return 'Copy the first group from left to right.'
    }
    if (job === 4 && !round && firstWrong() !== -1) return 'A mix-up! Tap a spot, then a new cookie.'
    if (!locked() && copies === 1) return 'Tap + to repeat the whole group.'
    return 'Match the order above, then press Bake!'
  }
  function words() {
    if (modal === 'bakePass' || modal === 'bakeFinish')
      return 'You baked ' + target.length + ' cookies! ' + summary() + ' ' + recipes[job].lesson
    const ask = 'Biscuit needs ' + target.map((n) => names[n]).join(', ') + '. '
    return (
      ask +
      (notice && until > clock ? notice : guide()) +
      ' ' +
      (complete()
        ? 'Your recipe is ' + group.map((n) => names[n]).join(', ') + ', ' + copies + ' times.'
        : '')
    )
  }
  function status(hover) {
    if (notice && until > clock) return notice
    if (hover === 'map') return 'Back to Town Square'
    if (hover === 'help' || hover === 'book' || hover === 'listen') return barLabels[hover]
    if (hover === 'hint' || hover === 'baker') return 'Ask Biscuit for a clue!'
    if (hover === 'more') return 'Make one more group.'
    if (hover === 'less') return 'Make one less group.'
    if (hover === 'mouse') return 'Meet the official taste tester.'
    return guide()
  }
  function hitTest(x, y) {
    if (voice && Math.hypot(x - 1254, y - 354) < 55) return 'listen'
    if (
      x > 1250 &&
      x < 1371 &&
      y > 711 &&
      y < 805 &&
      complete() &&
      copies === recipes[job].copies &&
      firstWrong() === -1
    )
      return 'bake'
    if (x > 1284 && y > 444 && y < 771) return 'mouse'
    if (x < 406 && y > 317 && y < 793) return 'baker'
    if (y >= 802 && y < 980) {
      if (x > 1192 && x < 1433) return 'bake'
      if (!locked() && y >= 831 && y <= 960) {
        if (copies > 1 && Math.abs(x - 944) <= 60) return 'less'
        if (copies < 3 && Math.abs(x - 1128) <= 60) return 'more'
      }
      for (let i = 0; i < 3; i++) if (Math.abs(x - stampX(i)) <= 66) return 'stamp' + i
      for (let i = 0; i < group.length; i++) if (Math.abs(x - slotX(i)) <= 62) return 'slot' + i
    }
    if (x > 413 && x < 1226 && y > 465 && y < 683) {
      const i = nearest(x, sequence().length)
      if (i !== -1) return 'slot' + (i % group.length)
    }
    return ''
  }
  function actOn(id) {
    if (id === 'baker' || id === 'hint') help()
    else if (id === 'bake') bake()
    else if (id === 'mouse') {
      mouse = clock
      chirp(810, 1340, 0.16)
      tell('Crumb inspected the entire cookie. Twice.')
    } else if (id === 'less' || id === 'more') adjust(id === 'less' ? -1 : 1)
    else if (id.startsWith('stamp')) stamp(+id[5])
    else if (id.startsWith('slot')) choose(+id[4])
  }
  function key(k) {
    if (/^[123]$/.test(k)) stamp(+k - 1)
    else if (k === 'arrowleft' || k === 'arrowright')
      choose((focus + group.length + (k === 'arrowleft' ? -1 : 1)) % group.length)
    else if (['arrowup', '+', '='].includes(k)) adjust(1)
    else if (['arrowdown', '-'].includes(k)) adjust(-1)
    else if (k === 'enter' || k === ' ') bake()
    else if (k === 'c') help()
  }
  // The outline and the filling make each shape recognizable without reading or color.
  function cookie(kind, x, y, s = 1, r = 0) {
    const outlines = [
      'M0 47 C-18 28 -61 -4 -47 -31 Q-29 -62 0 -31 Q28 -62 47 -31 C61 -4 18 28 0 47Z',
      'M0 -54 L17 -19 L54 -15 L28 12 L34 48 L0 32 L-34 48 L-28 12 L-54 -15 L-17 -19 Z',
      'M-47 -9 Q-45 -45 -10 -48 Q20 -56 43 -25 Q59 9 35 37 Q13 55 -22 44 Q-56 28 -47 -9Z',
    ]
    at(x, y, s, r, () => {
      const d = outlines[kind]
      at(0, 6, 1, 0, () => path(d, '#b3612b', ink, 5))
      path(d, '#ffc469', ink, 4)
      if (kind === 2) {
        for (const [u, v] of [
          [-22, -16],
          [13, -25],
          [28, 5],
          [-5, 6],
          [-22, 24],
          [9, 30],
        ]) {
          oval(u, v, 7, 7, '#683425', '#482720', 2)
          oval(u - 1, v - 2, 3, 2, '#b47446')
        }
      } else {
        at(0, 0, 0.77, 0, () =>
          path(d, kind === 0 ? '#ef6474' : '#ffda31', kind === 0 ? '#a33a38' : '#bf702a', 3)
        )
        if (kind === 0) path('M-29 -12 Q-31 -25 -20 -25', null, '#fff5d0', 6)
        else {
          oval(-10, 1, 3, 6, ink)
          oval(10, 1, 3, 6, ink)
          path('M-5 11 Q0 18 5 11', null, ink, 3)
        }
      }
    })
  }
  const space = (n) => Math.min(123, 696 / n)
  const col = (i, n) => 822 + (i - (n - 1) / 2) * space(n)
  function nearest(x, n) {
    const i = Math.round((x - 822) / space(n) + (n - 1) / 2)
    return i >= 0 && i < n ? i : -1
  }
  function targetRow() {
    label('BISCUIT’S ORDER    ' + (job + 1) + ' / ' + recipes.length, 819, 291, 42, red, 523, 'pixel')
    speaker(1254, 354)
    const n = target.length
    for (let i = 0; i < n; i++) {
      const x = col(i, n)
      if (mode === 'fix' && i === miss) oval(x, 364, 55, 54, '#ffd088', red, 4)
      cookie(target[i], x, 364, 0.78, i % 2 ? 0.045 : -0.05)
      if (((job < 3 && !round) || tip || mode === 'fix') && i % group.length === 0) {
        const end = col(i + group.length - 1, n)
        rect(x - 47, 415, end - x + 94, 8, 4, (i / group.length) % 2 ? '#ae4e41' : teal, null)
      }
    }
  }
  function tray() {
    const row = sequence(),
      n = row.length
    const lit = busy() || mode === 'won' || mode === 'fix'
    if (busy())
      rect(431, 479, 778, 182, 32, 'rgba(255,136,23,' + (0.19 + 0.07 * Math.cos(time * 7)) + ')', null)
    for (let i = 0; i < n; i++) {
      const x = col(i, n),
        s = Math.min(0.98, space(n) / 117),
        baked = lit && i < produced
      const p = baked ? clamp((time - 0.2 - i * 0.31) / 0.22, 0, 1) : 1
      const y = 585 - 31 * Math.sin(p * Math.PI)
      if (i === miss && mode === 'fix') oval(x, y, 57 * s, 60 * s, '#ffcf7d', red, 5)
      if (row[i] === null || (!baked && busy())) {
        c.save()
        c.setLineDash([8, 9])
        oval(x, 587, 42 * s, 42 * s, '#ffffff13', '#e4cc92', 4)
        c.restore()
        label('?', x, 591, 56 * s, paper)
      } else {
        oval(x, 637, 52 * s, 9, '#34232a88')
        c.save()
        c.globalAlpha = baked ? 1 : 0.68
        cookie(row[i], x, y, s * (baked ? 0.55 + 0.45 * p : 0.88), i % 2 ? 0.08 : -0.07)
        c.restore()
      }
      if (i % group.length === 0) {
        const end = col(i + group.length - 1, n)
        const active = busy() && Math.floor(Math.max(0, produced - 1) / group.length) === i / group.length
        rect(x - space(n) * 0.39, 652, end - x + space(n) * 0.78, 8, 4, active ? gold : '#fff0bc', null)
      }
    }
    if (mode === 'fix' && miss >= n) label('More groups!', 822, 507, 39, paper, 526, 'pixel')
  }
  function counter(hover) {
    function block(x, w, title) {
      rect(x + 4, 805, w, 157, 19, '#622d21')
      rect(x, 797, w, 157, 19, '#ffe3ad', ink, 5)
      label(title, x + w / 2, 827, 36, '#73351e', w - 18, 'pixel')
    }
    for (let i = 0; i < 3; i++) {
      const x = stampX(i)
      const hot =
        hover === 'stamp' + i ||
        (tip && firstWrong() === focus && ordered[focus] === i) ||
        (!job && !round && group[0] === null && i === 0)
      oval(x, 903, 63, 60, '#683f30', ink, 4)
      oval(x, 894, 63, 60, hot ? gold : '#ecede4', ink, 5)
      oval(x, 894, 52, 49, hot ? '#fff2c7' : '#cad1c7', '#928369', 3)
      cookie(i, x, hot ? 879 : 891, 0.84, [0.09, -0.08, 0.1][i])
    }
    block(457, 412, 'ONE GROUP')
    group.forEach((n, i) => {
      const x = slotX(i),
        lit = busy() ? i === (produced - 1) % group.length : focus === i
      rect(x - 55, 850, 110, 92, 12, lit ? '#fff8cc' : '#dcb47c', lit ? teal : '#844a27', lit ? 6 : 3)
      if (n === null) label('?', x, 901, 57, lit ? teal : '#77411b')
      else cookie(n, x, 893, 0.75)
    })
    block(888, 296, 'HOW MANY GROUPS?')
    label(String(copies), 1036, 899, 68, ink)
    for (const i of [-1, 1]) {
      const x = 1036 + i * 92,
        enabled = !locked() && copies + i >= 1 && copies + i <= 3
      oval(x, 901, 41, 40, '#532819', ink, 4)
      oval(
        x,
        895,
        41,
        40,
        !enabled
          ? '#d2bb92'
          : hover === (i === 1 ? 'more' : 'less') ||
            ((mode === 'fix' || tip || (job === 2 && copies === 1)) &&
              firstWrong() === -1 &&
              Math.sign(recipes[job].copies - copies) === i)
          ? gold
          : teal,
        ink
      )
      rect(x - 20, 891, 40, 8, 2, enabled ? 'white' : '#926f4e', null)
      if (i > 0) rect(x - 4, 875, 8, 40, 2, enabled ? 'white' : '#926f4e', null)
    }
    rect(1205, 831, 215, 122, 23, '#7b2e1f')
    rect(1202, 821, 215, 120, 23, hover === 'bake' ? gold : '#ee643b')
    label('Bake!', 1309, 885, 56, hover === 'bake' ? ink : paper, 190)
    if (!busy() && complete() && copies === recipes[job].copies && firstWrong() === -1) arrow(1307, 766)
  }
  function draw(hover) {
    targetRow()
    tray()
    counter(hover)
    const t = clock - mouse
    if (t < 1.5)
      cookie(
        2,
        1358 + 36 * Math.sin(6 * t),
        557 - 166 * Math.sin((Math.PI * t) / 1.5),
        0.42 + Math.sin(t * 2) * 0.2,
        t * 7
      )
  }
  function summary() {
    if (group.length === 1) return 'You picked one cookie. It baked ' + copies + ' times!'
    return 'You made ' + copies + ' groups of ' + group.length + '.'
  }
  function result(head, line) {
    const done = modal === 'bakeFinish'
    speaker(305, 266)
    head(done ? 'Bakery stamp earned!' : 'Fresh from the oven!')
    line(summary(), 373, 44)
    target.forEach((n, i) => cookie(n, col(i, target.length) - 98, 479, 0.89, i % 2 ? 0.07 : -0.08))
    line(recipes[job].lesson, 606, 41)
    line(
      done ? 'Biscuit saved a cookie for the pigeon.' : '“Smells like a good day!” says Biscuit.',
      676,
      34
    )
    if (done) {
      button('Town Square', 494, 400, 'home')
      button('Bake again', 952, 400, 'next')
    } else button('Next order', 724, 482, 'next')
  }
  return {
    enter,
    next,
    draw,
    status,
    words,
    actOn,
    hitTest,
    key,
    busy,
    tick,
    result,
    cookie,
    fixedCount: locked,
    get progress() {
      return earned
    },
    get total() {
      return recipes.length
    },
  }
})()
