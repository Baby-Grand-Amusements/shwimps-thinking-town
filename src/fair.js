// Shwimp County Fair. Each booth owns its puzzle and a souvenir for the midway.
function createFair(win) {
  const stops = [
    { id: 'balloons', name: 'Balloons', friend: 'Nugget', key: '1', color: '#b0342c' },
    { id: 'tickets', name: 'Tickets', friend: 'Catherine', key: '2', color: '#126161' },
    { id: 'circus', name: 'Big Top', friend: 'Ringmaster', key: '3', color: '#993951' },
  ]
  const spots = {
    town: [0, 744, 308, 958, 'Back to Town Square', 354, 881],
    duck: [301, 575, 449, 731, 'Squeeze the prize duck', 485, 789],
    candy: [520, 0, 949, 317, 'What’s in the Ferris wheel?', 769, 644],
    hats: [1316, 718, 1447, 974, 'Inspect the hats', 1051, 853],
    bell: [793, 614, 939, 855, 'Ring the big bell', 728, 818],
    balloons: [0, 95, 454, 744, 'Help Nugget sort balloons', 469, 770],
    tickets: [466, 310, 780, 602, 'Work the ticket wagon', 629, 663],
    circus: [948, 0, 1448, 710, 'Direct The Amazing Flying Sandwich', 1038, 780],
  }
  const found = new Set(),
    palette = ['#ffc624', '#398fec', '#ba77df', '#73d5a0', '#fa4531']
  const complete = () => stops.every((s) => s.score()[0] === 4)
  const guide = () =>
    complete() ? 'All three stamps! Ring the bell!' : 'Shwimp County Fair   •   Choose a job!'
  let event = '',
    start = -12,
    rings = 0,
    parade = [],
    riders = [],
    finale = null,
    showtime = false
  function sign() {
    at(156, 782, 1, -0.065, () => {
      rect(47, 19, 36, 129, 3, '#ae6534')
      path('M-144 0L-68 -73V-51L130 -49V49H-68V70Z', '#b52b22')
      label('FAIR', 16, 4, 53, paper, 176)
      for (const x of [-61, -24, 16, 56, 95])
        for (const y of [-40, 40]) oval(x, y, 6, 6, Math.sin(clock * 5 + x) > 0 ? '#fff9cd' : gold, ink, 2)
    })
  }
  function panel(x, y, w, h, str, hot = false, fill = '#ffefbf', size = 40) {
    rect(x - w / 2 + 3, y - h / 2 + 7, w, h, 13, '#4a2b27')
    rect(x - w / 2, y - h / 2, w, h, 13, hot ? gold : fill)
    if (str) label(str, x, y + 2, size, ink, w - 22)
  }
  function stroke(x, y, X, Y, tone = ink, width = 5) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(X, Y)
    paint(null, tone, width)
  }
  function star(x, y, s, color) {
    at(x, y, s, 0, () => path('M0 -26L8 -9L27 -8L13 5L18 25L0 14L-17 25L-13 5L-27 -8L-8 -9Z', color, null))
  }
  function face(x, y, s, who) {
    at(x, y, s, 0, () => {
      path(
        'M-44 -7L-51 -47L-16 -30Q0 -34 16 -30L50 -48L44 -6Q53 38 0 40Q-53 38 -44 -7Z',
        ['#ffae44', '#b4a9bb', '#eee0b8'][who]
      )
      path('M-35 14Q0 -4 35 14Q0 48 -35 14Z', paper, null)
      for (const d of [-1, 1]) {
        oval(d * 16, 0, 15, 17, '#fff9d8', ink, 3)
        oval(d * 14, 0, 5, 8, ink)
        stroke(d * 31, 10, d * 58, 5, ink, 3)
        stroke(d * 33, 16, d * 57, 22, ink, 3)
      }
      path('M-6 11L6 11L0 18Z', ink)
      path('M-8 20Q0 27 9 20', null, ink, 3)
    })
  }
  function balloon(x, y, s, i) {
    at(x, y, s, 0.03 * Math.sin(clock * 4 + i), () => {
      path('M-10 0L0 -19L10 0Q0 5 -10 0', palette[i])
      path(
        'M0 -12C-80 -13 -129 -148 -82 -208C-37 -270 54 -259 89 -194C130 -114 68 -10 0 -12Z',
        palette[i],
        ink,
        6
      )
      path('M-51 -40Q64 -36 99 -155Q100 -61 26 -23Q-15 -4 -51 -40', '#51153336', null)
      path('M-63 -174 Q-54 -204 -32 -209', null, '#fff9dc', 16)
      oval(-70, -153, 5, 8, paper)
    })
  }
  function hat(x, y, s, r = 0) {
    at(x, y, s, r, () => {
      oval(0, 0, 64, 15, '#f7bc4a', ink, 5)
      rect(-43, -47, 86, 46, 9, '#ffd269')
      rect(-43, -23, 86, 17, 3, '#e34335', ink, 3)
    })
  }
  function wheel() {
    const t = riders.length ? clock * 0.35 : 0
    c.save()
    c.clip(new Path2D('M480 0H970V412H771L759 362L655 320L562 354L480 389Z'))
    for (const d of [-1, 1]) {
      stroke(735, 220, 735 + d * 100, 482, ink, 23)
      stroke(735, 220, 735 + d * 100, 482, '#c6412e', 15)
    }
    oval(735, 217, 178, 178, null, ink, 21)
    oval(735, 217, 178, 178, null, '#ffbd44', 13)
    for (let j = 0; j < 10; j++) {
      const a = (j * pi) / 5 + t,
        x = 735 + 179 * Math.cos(a),
        y = 217 + 179 * Math.sin(a)
      stroke(735, 217, x, y, ink, 7)
      at(x, y, 1, 0.08 * Math.sin(a * 6), () => {
        rect(-33, -29, 66, 52, 9, '#a5dded', ink, 4)
        if (j === 8)
          for (let k = 0; k < 5; k++) oval(-28 + k * 14, -13 - 8 * Math.sin(k), 19, 21, '#ffabba')
        else if (riders.length) face(0, -11, 0.48, riders[j % riders.length])
        path('M-38 -3H38L27 29H-26Z', palette[j % 5], ink, 4)
        path('M-43 -26Q0 -72 43 -26Z', paper, ink, 4)
      })
    }
    oval(735, 217, 35, 35, gold, ink, 6)
    star(735, 217, 0.95, red)
    c.restore()
  }
  function discover(id) {
    event = id
    start = clock
    found.add(id)
    if (id === 'bell') {
      if (complete()) {
        cartoon('bell', 2)
        showtime = true
        visit('circus')
        return
      }
      rings = (rings % 3) + 1
      cartoon('bell', rings)
    } else cartoon(id)
    tell(
      {
        duck: '“First prize? I was the judge!”',
        hats: 'Three hats. One very tall mouse.',
        bell: [
          'Ding! Three stamps unlock the finale.',
          'Ding ding! Try one more tap!',
          'Who put a DUCK in the bell?!',
        ][rings - 1],
        candy: 'Cotton candy has eaten a passenger!',
      }[id]
    )
  }
  function drawBell(age) {
    const second = rings > 1 && age >= 0.168
    const since = age - (second ? 0.168 : 0)
    const press = Math.max(0, 1 - since * 7)
    const bounce = Math.exp(-since * 3.8)
    const wobble = bounce ? bounce * Math.sin(since * 35) : 0
    const duck = rings === 3 && age >= 0.33
    if (age < 1.18) {
      const jump = duck ? Math.sin((pi * (age - 0.33)) / 0.85) : 0
      if (duck) toy(['yellow', 'duck'], 865, 763 - 173 * jump, 0.89 * jump, 0.32 * Math.sin(age * 19))
      for (let i = 0; i < 7; i++) {
        const a = (i * pi) / 6
        const r = 63 + 102 * (1 - bounce)
        star(865 + r * Math.cos(a), 750 - r * Math.sin(a), 0.88 * Math.sqrt(bounce), palette[i % 5])
      }
      const size = Math.min(1, 0.58 + since * 7, (1.18 - age) * 5)
      at(885, 550 - jump * 84 - (1 - bounce) * 25, size, -0.12 + 0.09 * wobble, () => {
        const w = duck ? 194 : second ? 253 : 149
        rect(-w / 2, -34, w, 68, 23, paper, ink, 5)
        label(duck ? 'QUACK!' : second ? 'DING DING!' : 'DING!', 0, 3, 55, red, w - 15, 'pixel')
      })
    }
    oval(865, 813, 64, 16, '#54393455')
    at(865, 793, 1 + 0.17 * wobble, 0.26 * wobble, () => {
      c.scale(1 + press * 0.09, 1 - press * 0.14)
      rect(-58, -7, 116, 23, 7, '#bd3a25')
      path('M-53 -11Q-55 -67 0 -67Q55 -67 53 -11Z', '#ffbc29')
      rect(-7, -85 + press * 13, 14, 19 - press * 13, 3, '#835328')
      oval(0, -88 + press * 13, 22, 9, gold, ink)
      path('M-32 -35Q-27 -46 -14 -48', null, paper, 7)
    })
  }
  function draw() {
    wheel()
    const f = clamp((clock - start) / 2.3, 0, 1),
      b = Math.sin(pi * f)
    if (event === 'candy' && b > 0)
      at(735, 191, b, 0, () => {
        for (let i = 0; i < 10; i++) oval(Math.sin(i * 2) * 77, Math.cos(i * 2) * 60, 60, 57, '#ffaabb')
        face(0, 0, 1, 1)
      })
    const jump = event === 'duck' ? b * 155 : 0
    toy(['yellow', 'duck'], 365, 669 - jump, 0.82, jump * 0.02)
    const h = event === 'hats' ? b * 112 : 0
    if (h > 0) {
      for (const d of [-1, 1]) oval(1371 + d * 27, 864, 21, 21, '#997c84', ink)
      oval(1371, 892, 38, 40, '#ae9ea8', ink)
      oval(1361, 889, 6, 9, ink)
      oval(1340, 907, 8, 7, ink)
    }
    for (let j = 0; j < 3; j++) hat(1371, 927 - 37 * j - h * (1 + j * 0.31), 1, j * 0.14 - 0.19)
    drawBell(event === 'bell' ? clock - start : Infinity)
    if (complete()) {
      panel(865, 662, 188, 62, 'Finale!', true)
      sparkle(913, 739, 1.3)
    }
    if (parade.length)
      parade.forEach((n, i) => {
        const x = 68 + i * 73,
          y = 123 + i * 12 + 9 * Math.sin(clock * 2 + i)
        stroke(x, y, 168, 155, ink, 3)
        balloon(x, y, 0.22 + n * 0.079, n)
      })
    if (finale) gull(1174, 857, 0.42, 1, 0, 0, true)
    drawCat()
    if (!cat.walking)
      for (const [i, s] of stops.entries())
        if (!s.score()[0])
          arrow(
            ...[
              [227, 379],
              [635, 435],
              [1132, 477],
            ][i]
          )
  }

  function wrangler() {
    const tasks = [
      ['Nice swap!', 'Two neighbors traded places.', 'Putting things in order is called sorting.'],
      [
        'Ready for the parade!',
        'Each big balloon comes after a smaller one.',
        'You sorted a whole row with little swaps.',
      ],
      [
        'Bubble sort!',
        'Each trip moved the biggest one to the end.',
        'That spot is done. Skip it next time!',
      ],
      [
        'Balloon wrangler!',
        'You slid a new balloon into a sorted row.',
        'This trick is called insertion sort.',
      ],
    ]
    const instructions = [
      'Line them up from small to big.',
      'Tap an arrow to trade neighbors. Try the bell!',
      '1–4 swap   •   Enter checks   •   K keeps a pair',
    ]
    let level, row, move, wait, pass, last, wrong, tip, late, race, initial
    function init(i, r) {
      level = i
      row = (
        r % 2
          ? [
              [3, 1],
              [4, 0, 2],
              [2, 0, 4, 1],
              [0, 1, 3, 4, 2],
            ]
          : [
              [4, 0],
              [2, 4, 0],
              [4, 1, 3, 0],
              [0, 2, 3, 4, 1],
            ]
      )[i]
      initial = row.slice()
      move = null
      wait = 0
      pass = 0
      last = row.length - 1
      wrong = -3
      tip = 0
      late = 4
      race = null
    }
    const first = () => row.findIndex((n, i) => n > row[i + 1])
    const x = (i) => 886 + (i - (row.length - 1) / 2) * Math.min(415, 1025 / row.length)
    const between = (i) => (x(i) + x(i + 1)) / 2
    const need = () => (level === 2 ? pass : level === 3 ? late - 1 : first())
    const sorted = () => first() === -1
    function guide() {
      if (race) return 'Same balloons! Watch both ways sort.'
      if (wait) return 'Small to big. Off they go!'
      if (level === 2)
        return last === row.length - 1 && pass === 0
          ? 'Bigger on the left? Swap!'
          : 'Look inside the frame. Swap or keep?'
      if (sorted()) return 'Ring the bell to check!'
      return [
        'Tap the arrow to trade places!',
        'Small to big. Swap, then ring the bell!',
        '',
        'Slide the new balloon left until it fits!',
      ][level]
    }
    function hint() {
      tip = clock + 4
      tell(
        level === 2
          ? row[pass] > row[pass + 1]
            ? 'Big one first! Tap Swap.'
            : 'Small one first! Tap Keep.'
          : sorted()
          ? 'Ring the bell!'
          : 'Use the glowing arrow to swap neighbors.'
      )
      chirp(501, 831)
    }
    function oops(msg) {
      wrong = clock
      tip = clock + 3
      chirp(225, 720, 0.24)
      chirp(770, 100, 0.38, 0.2)
      tell(msg, 3)
    }
    function hit(X, Y) {
      if (race) return 'skipRace'
      if (X < 350 && Y > 201) return 'coach'
      if (level === 2 && Y > 726 && Y < 924 && X > 485 && X < 1290) return X < 888 ? 'trade' : 'keep'
      if (level !== 2 && level && X > 1216 && (Y > 865 || (Y > 832 && Math.abs(X - 1320) < 56)))
        return 'test'
      if (
        level !== 2 &&
        (!level || tip > clock) &&
        need() >= 0 &&
        Y > 656 &&
        Y <= 720 &&
        Math.abs(X - between(need())) < 62
      )
        return 'pair' + need()
      if (level !== 2 && Y > 720 && Y < 889)
        for (let i = 0; i < row.length - 1; i++) if (Math.abs(X - between(i)) < 96) return 'pair' + i
      if (Y > 156 && Y < 706 && row.some((_, i) => Math.abs(X - x(i)) < 115)) return 'coach'
      return ''
    }
    function act(id) {
      if (race) {
        if (id === 'skipRace') {
          race = null
          win()
        }
        return
      }
      notice = ''
      tip = 0
      if (id === 'test') {
        if (sorted()) {
          wait = 0.94
          cartoon('bike', 2)
        } else oops('These two bump! Swap the big one right.')
        return
      }
      if (level === 2) {
        if (!['keep', 'trade'].includes(id)) return
        const mustSwap = row[pass] > row[pass + 1]
        if ((id === 'trade') !== mustSwap) {
          oops(
            row[pass] > row[pass + 1]
              ? 'Big one on the left! Swap them.'
              : 'Small one first! Keep this pair.'
          )
          return
        }
      } else if (!id.startsWith('pair')) return
      const i = level === 2 ? pass : +id[4]
      if (i < 0 || i >= row.length - 1) return
      if (level === 3 && (i !== late - 1 || sorted())) {
        oops(sorted() ? 'It fits! Ring the bell.' : 'Only slide the balloon with the star.')
        return
      }
      move = { i, t: 0, swap: id !== 'keep' }
      chirp(330, move.swap ? 790 : 523, 0.19)
    }
    // Generate each comparison and its resulting row from the same starting order.
    function trace(insertion) {
      const a = initial.slice(),
        frames = [{ a: a.slice(), swaps: 0 }]
      let swaps = 0
      function compare(i) {
        const exchange = a[i] > a[i + 1]
        if (exchange) {
          ;[a[i], a[i + 1]] = [a[i + 1], a[i]]
          swaps++
        }
        frames.push({ a: a.slice(), swaps, i })
        return exchange
      }
      if (insertion) {
        for (let i = 1; i < a.length; i++) for (let j = i - 1; j >= 0; j--) if (!compare(j)) break
      } else for (let end = a.length - 1; end > 0; end--) for (let j = 0; j < end; j++) compare(j)
      return frames
    }
    function tick(dt) {
      if (move) {
        move.t += dt
        if (move.t < 0.4) return
        const { i, swap } = move
        if (swap) [row[i], row[i + 1]] = [row[i + 1], row[i]]
        move = null
        if (!level) wait = 0.72
        if (level === 3) late--
        if (level === 2) pass++
        if (level === 2 && pass === last) {
          pass = 0
          last--
          chirp(770, 1380, 0.26)
          if (!last) wait = 0.85
          else tell('Biggest parked! Check the shorter row.', 2.4)
        }
      } else if (wait) {
        wait = Math.max(0, wait - dt)
        if (!wait) {
          if (level === 3) {
            parade = row.slice()
            race = { t: 0, rows: [trace(false), trace(true)] }
          } else win()
        }
      } else if (race) {
        race.t += dt
        if (race.t > 6) {
          race = null
          win()
        }
      }
    }
    function drawRace() {
      panel(835, 476, 1040, 735, '', false, paper)
      label('The sorting race', 835, 180, 57, red)
      race.rows.forEach((frames, j) => {
        const index = Math.min(Math.floor(race.t / 0.4), frames.length - 1)
        const { a, swaps, i } = frames[index],
          y = 416 + 233 * j
        label(j ? 'Insertion' : 'Bubble', 492, y - 66, 42, teal, 260)
        a.forEach((n, k) => {
          const X = 674 + k * 139
          if (k === i || k === i + 1) rect(X - 64, y - 153, 128, 165, 16, '#ffd858', null)
          balloon(X, y, 0.23 + n * 0.085, n)
        })
        label(
          index + ' checks    •    ' + swaps + ' swaps' + (index === frames.length - 1 ? '    Done!' : ''),
          916,
          y + 43,
          34
        )
      })
      label('Tap to finish', 837, 781, 36, teal)
    }
    function draw(hover) {
      if (race) {
        drawRace()
        return
      }
      const t = clamp((clock - wrong) / 1.45, 0, 1),
        f = Math.sin(t * pi)
      if (t < 1) hat(184 + 488 * t, 348 - 250 * f, 1.52, 6 * t)
      const n = need(),
        show = tip > clock
      if (level === 2) {
        const a = x(pass) - 120
        rect(a, 193, 241 + x(1) - x(0), 533, 44, '#ffef6e39', '#ffda3b', 10)
        panel(891, 126, 685, 85, 'Put the smaller one on the left!', false, paper, 45)
      }
      row.forEach((v, i) => {
        let X = x(i),
          Y = 564 + 6 * Math.sin(clock * 3 + i)
        const s = (0.55 + v * 0.23) * (row.length === 5 ? 0.72 : row.length === 4 ? 0.83 : 1)
        if (move && move.swap && (i === move.i || i === move.i + 1)) {
          const u = move.t / 0.4,
            d = i === move.i ? 1 : -1
          X += (d * (x(1) - x(0)) * (1 - Math.cos(pi * u))) / 2
          Y -= d * Math.sin(pi * u) * 77
        }
        if (wait) Y -= Math.sin(wait * pi) * 97
        if (f && (i === n || i === n + 1)) {
          X += (i === n ? 1 : -1) * (44 * f + 11 * Math.sin(39 * t))
          Y -= Math.sin(3 * pi * t) * 26 * f
        }
        stroke(X, Y, X, 691, ink, 5)
        rect(X - 28, 663, 56, 54, 9, gold)
        at(X, Y, 1, 0, () => {
          if (f && (i === n || i === n + 1)) c.scale(1 - 0.24 * f, 1 + 0.11 * f)
          balloon(0, 0, s, v)
        })
        if (level === 3 && i === late) star(X, Y - 117 * s, 0.91, ink)
        if (level === 2 && i > last) label('✓', X, 626, 68, teal)
        if (v === 4 && level > 0)
          at(X - 36, Y + 51, 0.56, Math.sin(clock * 7) * 0.24, () => {
            oval(0, 0, 36, 31, '#9196ac', ink, 5)
            oval(4, -33, 22, 27, paper, ink)
            oval(10, -35, 6, 9, ink)
            path('M21 -38L53 -30L24 -21Z', gold)
            path('M-7 -5Q-46 -60 -70 -35Q-49 13 -7 16', '#bcc6d5')
            stroke(24, -5, 61, -22, ink, 7)
            stroke(-8, 29, -15, 49, ink)
            stroke(13, 24, 19, 49, ink)
          })
      })
      if (level === 2) {
        for (let j = 0; j < 2; j++) {
          const X = j ? 1083 : 695,
            yes = row[pass] > row[pass + 1] ? 0 : 1
          panel(
            X,
            820,
            341,
            111,
            j ? 'Keep' : 'Swap',
            hover === (j ? 'keep' : 'trade') || (show && yes === j),
            j ? '#a5de9a' : '#ffcf4c',
            52
          )
        }
      } else {
        for (let i = 0; i < row.length - 1; i++) {
          const X = between(i)
          panel(
            X,
            802,
            164,
            94,
            '',
            hover === 'pair' + i || (show && i === n),
            show && i === n ? '#fff6bf' : '#fec437'
          )
          at(X, 802, 1, 0, () => path('M-54 0L-25 -25V-9H25V-25L54 0L25 25V9H-25V25Z', ink, null))
          if ((show || !level) && i === n) arrow(X, 708)
        }
        if (level) {
          panel(1320, 919, 186, 106, '', hover === 'test', '#98d58a')
          at(1320, 886, 0.89, 0, () => {
            oval(0, 29, 13, 14, gold, ink)
            path('M-43 22Q-21 5 -24 -15Q0 -54 24 -15Q22 7 43 22Z', gold)
            oval(0, -36, 6, 6, ink)
          })
          if (sorted()) arrow(1318, 822)
        }
      }
    }
    return {
      tasks,
      instructions,
      init,
      act,
      tick,
      hit,
      guide,
      hint,
      draw,
      busy: () => !!(move || wait),
      racing: () => !!race,
      words: () => guide() + ' Balloon sizes from left to right. ' + row.map((v) => v + 1).join(', '),
      key(k) {
        if (race) {
          if (k === 'enter') act('skipRace')
          return
        }
        if (level === 2) {
          if (k === '1' || k === 's') act('trade')
          if (k === '2' || k === 'k') act('keep')
        } else if (/^[1-4]$/.test(k)) act('pair' + (+k - 1))
        else if (k === 'enter' && level) act('test')
      },
      prize: (x, y, tiny) => balloon(x, y + (tiny ? 51 : 92), tiny ? 0.48 : 0.82, 4),
    }
  }

  function ticket(x, y, s, r = 0) {
    at(x, y, s, r, () => {
      path('M-79 -47H79V-14Q54 0 79 14V47H-79V14Q-54 0 -79 -14Z', '#ffcf29', ink, 6)
      star(0, 0, 1.32, red)
      for (const d of [-1, 1]) for (let j = 0; j < 6; j++) oval(d * 49, -30 + j * 12, 2.5, 3, ink)
    })
  }
  function ride(i, x, y, s) {
    at(x, y, s, 0, () => {
      if (i === 0) {
        rect(-43, -14, 86, 33, 16, '#ef5436')
        rect(-49, 11, 98, 13, 6, '#605571')
        stroke(27, -8, 28, -39)
        oval(-23, -1, 10, 5, paper)
      }
      if (i === 1) {
        oval(31, -3, 15, 15, null, ink, 7)
        path('M-36 -20H35Q32 30 0 29Q-32 30 -36 -20Z', '#367dbe')
        oval(0, -20, 35, 7, paper, ink)
        star(0, 4, 0.47, gold)
      }
      if (i === 2) {
        path('M-21 35L0 -7L21 35', null, ink, 7)
        oval(0, -5, 30, 30, null, red, 6)
        for (let j = 0; j < 6; j++)
          oval(Math.cos((j * pi) / 3) * 30, Math.sin((j * pi) / 3) * 30 - 5, 8, 8, gold, ink, 3)
      }
    })
  }
  function wagon() {
    const tasks = [
      ['Buckle up!', 'One ticket for each space. You filled two!', 'Each ride has a cost.'],
      ['Two rides!', 'Two tickets plus three fit your book.', 'A budget is what you have to spend.'],
      ['All aboard!', 'Both riders got a ride they like.', 'There can be more than one good plan.'],
      [
        'Ticket boss!',
        'You saved the only seat for the picky rider.',
        'Rules a plan has to fit are called constraints.',
      ],
    ]
    const instructions = [
      'Tap a ride. Tap it again for a refund.',
      'Pick a cat to plan their ride. Stamp to test!',
      '1 car   2 cup   3 wheel   •   Arrows pick a cat   •   Enter stamps',
    ]
    const names = ['car', 'cup', 'wheel'],
      kids = ['Pip', 'Dot']
    let level, budget, book, choice, likes, focus, tip, crash, stamp, from, time
    const X = (i) => 690 + i * 295
    const cost = (i) => (i < 0 ? 0 : i + 2)
    const left = () => budget - choice.reduce((n, i) => n + cost(i), 0)
    function init(i, r) {
      level = i
      budget = [2, 5, 7, 6][i]
      choice = [-1, -1]
      focus = 0
      tip = stamp = 0
      time = crash = -5
      likes =
        i === 2
          ? r % 2
            ? [
                [1, 2],
                [0, 1],
              ]
            : [
                [0, 1],
                [0, 2],
              ]
          : r % 2
          ? [[0], [0, 1]]
          : [[0, 1], [0]]
      book = destinations()
      from = book
    }
    function destinations() {
      const rows = []
      for (let i = 0; i < 3; i++)
        if (choice.includes(i))
          for (let j = 0; j < cost(i); j++) rows.push([X(i) + 56 * (j - (cost(i) - 1) / 2), 662, 0.32])
      for (let j = 0; j < left(); j++)
        rows.push([
          (level >= 2 ? 792 : 592) + (j - (left() - 1) / 2) * (level >= 2 ? 94 : 179),
          866,
          level >= 2 ? 0.55 : 1.06,
        ])
      return rows
    }
    function assign(i) {
      const index = choice.indexOf(i)
      if (index >= 0) {
        choice[index] = -1
        focus = index
      } else {
        const k = level < 2 ? choice.indexOf(-1) : focus
        if (k < 0) {
          hint()
          return
        }
        if (cost(i) > left() + cost(choice[k])) {
          bump(
            choice.some((n) => n >= 0)
              ? 'Not enough! Tap a booked ride to refund.'
              : 'Only two tickets! Look for the 2.'
          )
          return
        }
        if (level >= 2 && !likes[k].includes(i)) {
          bump(kids[k] + ' wants the ' + likes[k].map((j) => names[j]).join(' or ') + '.')
          return
        }
        choice[k] = i
        if (choice[1 - k] === -1) focus = 1 - k
      }
      from = book
      book = destinations()
      time = clock
      chirp(index >= 0 ? 740 : 365, index >= 0 ? 315 : 820, 0.14)
      live.textContent = words()
    }
    const ready = () => (level === 0 ? choice.includes(0) : !choice.includes(-1))
    function guide() {
      if (stamp) return 'Tickets punched! Hang on tight!'
      if (ready()) return 'Press the red stamp!'
      if (!level) return 'Tap the car. It costs two tickets!'
      if (level === 1)
        return choice.includes(2)
          ? 'Only one left! Tap the wheel to undo.'
          : 'Pick two different rides for 5 tickets!'
      if (level === 3 && choice[likes.findIndex((a) => a.length === 2)] === 0)
        return 'Only one car! Tap it to get a refund.'
      return 'Pick a ride for ' + kids[focus] + '! One seat per ride.'
    }
    function bump(s) {
      crash = clock
      chirp(300, 103, 0.32)
      tell(s)
    }
    function suggested() {
      if (ready()) return 3
      if (level === 0) return 0
      if (level === 1) return choice.includes(2) ? 2 : choice.includes(0) ? 1 : 0
      const only = likes.findIndex((a) => a.length === 1)
      if (only >= 0) {
        if (choice[1 - only] === 0) return 0
        return focus === only ? 0 : 1
      }
      return likes[focus].find((i) => !choice.includes(i) && cost(i) <= left() + cost(choice[focus]))
    }
    function hint() {
      tip = clock + 4
      if (level >= 2 && !ready() && choice[focus] !== -1) focus = 1 - focus
      const i = suggested()
      tell(
        i === 3
          ? 'Stamp the tickets!'
          : choice.includes(i)
          ? 'Tap the ' + names[i] + ' to give the tickets back.'
          : 'Try the ' + names[i] + '!'
      )
      chirp(450, 680)
    }
    function act(id) {
      notice = ''
      tip = 0
      if (id.startsWith('ride')) assign(+id[4])
      if (id.startsWith('kid') && level >= 2) {
        focus = +id[3]
        chirp(362, 540)
        tell(kids[focus] + ' likes the ' + likes[focus].map((j) => names[j]).join(' or ') + '.', 2)
      }
      if (id === 'stamp') {
        if (!ready()) {
          crash = clock
          hint()
          return
        }
        stamp = 0.001
        cartoon('stamp')
      }
      if (id === 'fluff') bump('“I ordered a SMALL!”')
    }
    function hit(x, y) {
      if (x > 1142 && y > 677) return 'stamp'
      if (y > 749 && x < 433 && level > 1) return x < 221 ? 'kid0' : 'kid1'
      if (x < 200 && y > 184 && y < 640) return 'fluff'
      if (x < 535 && y > 198 && y < 763) return 'coach'
      if (x < 542 || x > 1426 || y < 111 || y > 685) return ''
      return 'ride' + clamp(Math.round((x - X(0)) / 295), 0, 2)
    }
    function words() {
      return (
        guide() +
        ' ' +
        left() +
        ' tickets left. Car two, cup three, wheel four. ' +
        (level >= 2
          ? kids.map((k, j) => k + ' likes ' + likes[j].map((i) => names[i]).join(' or ')).join('. ')
          : '')
      )
    }
    function draw(hover) {
      const q = clamp((clock - time) * 3, 0, 1),
        u = 1 - (1 - q) ** 3
      const show = tip > clock ? suggested() : -1
      for (let i = 0; i < 3; i++) {
        const x = X(i),
          k = choice.indexOf(i)
        if (k !== -1 || hover === 'ride' + i || show === i)
          rect(x - 130, 175, 260, 464, 32, '#fff6a11c', k >= 0 ? '#63ef96' : gold, 10)
        for (let j = 0; j < cost(i); j++)
          rect(x + 56 * (j - (cost(i) - 1) / 2) - 24, 646, 48, 32, 6, '#612821', paper, 3)
        if (k >= 0) {
          const y = 212 - (stamp ? 66 * Math.abs(Math.sin(stamp * 7)) : 0)
          face(x + Math.sin(stamp * 12) * 27, y, 1.06, level === 0 ? 2 : k)
          if (level >= 2) panel(x, 120, 154, 67, kids[k], false, paper, 38)
        }
        if (i === show || (!level && !ready() && i === 0)) arrow(x, 133)
      }
      for (let j = 0; j < budget; j++) {
        const [x, y, s] = book[j],
          a = from[j]
        ticket(
          a[0] + (x - a[0]) * u,
          a[1] + (y - a[1]) * u - 101 * Math.sin(q * pi),
          a[2] + (s - a[2]) * u,
          0.025 * Math.sin(j * 2)
        )
      }
      if (level >= 2)
        for (let j = 0; j < 2; j++) {
          const x = 122 + 204 * j
          panel(
            x,
            865,
            186,
            195,
            '',
            focus === j || hover === 'kid' + j,
            choice[j] >= 0 ? '#b8e6ad' : paper
          )
          face(x - 47, 823, 0.63, j)
          label(kids[j], x + 31, 821, 34)
          likes[j].forEach((i, k) => ride(i, x + (k - (likes[j].length - 1) / 2) * 82, 907, 0.76))
        }
      if (hover === 'stamp' || ready() || show === 3) arrow(1169, 755, -pi / 2)
      if (clock - crash < 1.6) {
        const f = Math.sin(((clock - crash) * pi) / 1.6)
        at(116, 412, f, 0.08, () => {
          for (let j = 0; j < 15; j++) oval(Math.cos(j) * 170, Math.sin(j) * 190, 109, 109, '#ff99b2')
          oval(0, 0, 192, 164, '#ff9cb9')
          for (const d of [-1, 1]) {
            oval(d * 42, 0, 44, 41, paper, ink)
            oval(d * 42 + 23, 3, 9, 15, ink)
          }
        })
      }
      if (stamp) {
        at(850, 533, Math.min(1, stamp * 5), -0.17, () => {
          rect(-212, -62, 424, 124, 13, paper, red, 12)
          label('ADMIT ' + (level ? 2 : 1), 0, 4, 76, red)
        })
        if (choice.includes(0)) ride(0, 1590 - stamp * 1220, 869, 2.8)
        if (choice.includes(1))
          at(511, 619 - 470 * Math.sin(stamp * 2), 1, stamp * 6, () => hat(0, 0, 1.55))
      }
    }
    function tick(dt) {
      if (stamp && (stamp += dt) > 1.58) {
        stamp = 0
        riders = choice.filter((i) => i !== -1)
        win()
      }
    }
    return {
      tasks,
      instructions,
      init,
      act,
      hit,
      words,
      guide,
      hint,
      tick,
      draw,
      busy: () => stamp > 0,
      key(k) {
        if (/^[1-3]$/.test(k)) act('ride' + (+k - 1))
        if (k === 'enter') act('stamp')
        if (k === 'arrowleft' || k === 'arrowright') act(k === 'arrowleft' ? 'kid0' : 'kid1')
      },
      prize: (x, y, tiny) => ticket(x, y, tiny ? 0.81 : 1.49, -0.16),
    }
  }

  // The same props appear on the cue tiles and on the stage.
  function sandwich(x, y, s, a = 0, kind = 0) {
    at(x, y, s, a, () => {
      if (kind === 1) {
        path('M-83 19Q-70 -9 -64 -36Q-3 -55 63 -36L83 19Q-7 49 -83 19', '#ea4482')
        oval(0, -35, 62, 16, '#ff8fae', ink)
        oval(-38, -10, 10, 14, '#ffd0d5')
        return
      }
      if (kind === 2) {
        path('M-99 0Q-96 -25 -58 -22Q4 -8 62 -36Q99 -43 100 -10Q101 29 -31 34Q-98 37 -99 0', '#8bbb36')
        for (let j = 0; j < 8; j++) oval(j * 21 - 75, Math.cos(j) * 14, 6, 4, '#4d822b')
        return
      }
      rect(-96, 13, 192, 43, 18, '#bd5d2b')
      path('M-94 13L-105 -9L93 -12L97 18L34 12L9 46L-34 13Z', '#ffcf29')
      rect(-91, -18, 185, 23, 11, '#ed472c')
      path(
        'M-91 -29Q-116 -2 -83 0Q-62 -16 -44 -2Q-29 12 -8 -4Q7 -17 29 -5Q50 4 63 -6Q99 5 105 -20L80 -38Z',
        '#77ba43'
      )
      path('M-91 -48Q-102 -68 -74 -69Q0 -81 80 -62Q111 -57 92 -29L87 -18Q-1 -1 -89 -23Z', '#f6bd6e')
      path('M-84 -44Q-90 -61 -55 -60L63 -56Q92 -53 77 -36Q0 -21 -84 -34Z', '#fff0ba', null)
      for (let j = 0; j < 7; j++) oval(-53 + 17 * j, -45 + 6 * Math.cos(j * 2), 4, 2, '#c47e3b')
    })
  }
  function tray(x, y, s, a = 0) {
    at(x, y, s, a, () => {
      oval(0, 7, 98, 21, '#89879c', ink, 6)
      oval(0, -1, 100, 20, '#f1ede1', ink, 6)
      oval(0, 1, 81, 12, '#b8bdc7', ink, 3)
      oval(-32, -2, 24, 4, '#fffbe5')
    })
  }
  function gull(x, y, s, up, jump, panic, lunch = false) {
    at(x, y - jump, s, panic * 0.085, () => {
      for (const d of [-1, 1])
        at(d * 24, -4, 1, d * 0.08, () => {
          path('M0 -68L0 0L-37 4L-18 -11L-38 -12L-9 -19L-12 -68Z', '#f4a823', ink, 5)
        })
      path('M41 -106L148 -157L112 -113L158 -129L70 -61Z', '#434258')
      path(
        'M-55 -149Q-121 -222 -85 -254Q-34 -290 -23 -219Q-23 -167 63 -142L111 -126Q104 -44 14 -49Q-55 -57 -55 -149Z',
        '#fff6d9',
        ink,
        7
      )
      at(-57, -223, 1, -panic * 0.3, () => {
        path('M-21 -28L-87 -46Q-76 -20 -43 -9L-82 -1Q-70 24 -22 9Z', '#ffb22f')
        oval(0, -15, 33, 35, '#fffbde', ink, 5)
        oval(-15, -23, 9, 14, ink)
        path('M-8 -60L4 -77M11 -55L30 -63', null, ink, 6)
      })
      at(31, -123, 1, -panic * 1.8 - 0.3, () =>
        path('M0 0Q51 -22 109 -12L97 0L119 4Q48 81 0 0Z', '#bdbccd', ink, 6)
      )
      path('M-45 -156L-72 -171L-72 -139L-45 -150L-23 -132L-16 -165Z', '#ed4837', ink, 4)
      at(-18, -111, 1, up * 1.02 - 0.73, () =>
        path('M0 0Q-17 -32 -120 -22L-115 -8L-140 -12Q-117 25 -60 28Q-12 23 0 0', '#fff5dc', ink, 6)
      )
      if (up > 0) {
        tray(-167, -168 + 61 * (1 - up), up * 1.14)
        if (lunch) sandwich(-161, -215, 0.81)
      }
    })
  }
  function drape(x, y, w, h) {
    c.save()
    c.beginPath()
    c.rect(x, y, w, h)
    c.clip()
    rect(x, y, w, h, 0, '#9d242d')
    for (let i = 0; i < 9; i++)
      at(x + (i * w) / 9, y, 1, 0, () => {
        path(
          'M0 0H' + w / 9 + 'V' + (h - 22) + 'Q' + w / 18 + ' ' + (h + 10) + ' 0 ' + (h - 20) + 'Z',
          '#d43333',
          ink,
          4
        )
        rect(7, 0, w / 21, h - 33, 6, '#ef5040', null)
      })
    rect(x, y + h - 46, w, 11, 0, gold, ink, 3)
    c.restore()
  }
  function prop(id, x, y, s) {
    at(x, y, s, 0, () => {
      if (id === 'tray') tray(0, 0, 0.7)
      if (id === 'toast') {
        rect(-50, -30, 102, 63, 12, '#f04e33')
        rect(-42, -37, 82, 14, 6, ink)
        path('M-38 13V-12Q-38 -19 -27 -19H2', null, '#ffcca6', 6)
        rect(-52, 27, 107, 11, 4, gold, ink, 4)
        stroke(32, -8, 32, 13)
        stroke(30, -6, 56, -6, gold, 9)
      }
      if (id === 'lamp') {
        path('M-12 0L-67 41H-4L16 0', '#ffcd28', null)
        at(6, -5, 1, 0.56, () => {
          rect(-32, -32, 64, 54, 10, '#444a61')
          oval(0, 20, 35, 16, gold, ink)
          oval(0, 21, 24, 10, paper)
          path('M-43 -13V-43H42V-11', null, ink, 7)
        })
      }
      if (id === 'horn') {
        path('M-57 -10L-12 -12L41 -38V38L-12 10H-57Z', '#ffc532')
        oval(40, 0, 14, 38, '#d77031', ink)
        oval(-50, 0, 18, 21, '#fd4037', ink)
      }
      if (id === 'curtain') {
        rect(-53, -39, 106, 78, 5, '#2a5861')
        for (let d of [-1, 1]) {
          c.save()
          c.scale(d, 1)
          path('M0 -35Q-5 0 -37 9L-18 37H-53V-35Z', '#df362c')
          stroke(-50, 9, -30, 9, gold, 6)
          c.restore()
        }
        stroke(-56, -38, 56, -38, gold, 8)
      }
    })
  }
  function clown(x, y) {
    at(x, y, 1, 0, () => {
      const foot = Math.sin(clock * 24) * 15
      for (const d of [-1, 1]) oval(20 * d + foot * d, 0, 29, 13, red, ink)
      oval(0, -52, 44, 49, '#6a75b8', ink)
      for (const d of [-1, 1]) oval(d * 36, -108, 21, 25, '#f4582f', ink)
      oval(0, -102, 39, 40, paper, ink)
      for (const d of [-1, 1]) oval(d * 13, -113, 4, 8, ink)
      oval(-2, -96, 14, 12, '#e93b33', ink)
      path('M-15 -75Q-1 -84 16 -75', null, ink, 4)
      hat(0, -134, 0.54, 0.15)
      at(50, -49, 1, foot * 0.014 - 0.4, () => {
        stroke(0, -76, 0, 57, ink, 9)
        path('M-21 35H24L38 71H-35Z', gold)
      })
    })
  }
  function bigTop() {
    const tasks = [
      [
        'Lunch is served!',
        'The tray had to be ready before the launch.',
        'When one job needs another, it has to wait.',
      ],
      [
        'In the spotlight!',
        'You raised the tray and lit the stage together.',
        'Doing jobs together is called parallel work.',
      ],
      [
        'Perfect timing!',
        'The horn waited until the sandwich landed.',
        'Timing jobs to work together is synchronization.',
      ],
      [
        'Standing ovation!',
        'The curtain, light and lunch all lined up.',
        'You made a schedule that keeps every promise.',
      ],
    ]
    const instructions = [
      'Tap a picture, then its new spot. Or drag!',
      'Each column plays together. Try STEP or GO.',
      'Arrows choose   •   Space moves   •   Enter runs   •   S steps',
    ]
    const names = { tray: 'tray', toast: 'toaster', lamp: 'light', horn: 'horn', curtain: 'curtain' }
    let level, board, cols, rows, cursor, selected, tip, t, limit, playing, finished, outcome, kind
    const length = () => cols * 1.05
    const beat = (id, plan = board) => plan.indexOf(id) % cols
    const center = (i) => [
      753 + ((i % cols) - (cols - 1) / 2) * Math.min(213, 665 / cols),
      rows === 1 ? 735 : i < cols ? 651 : 825,
    ]
    function init(i, r) {
      level = i
      cols = [2, 2, 3, 4][i]
      rows = i ? 2 : 1
      kind = r % 3
      board = [
        ['toast', 'tray'],
        ['tray', 'toast', null, 'lamp'],
        ['tray', 'toast', null, 'lamp', 'horn', null],
        ['tray', 'lamp', 'toast', 'horn', null, null, null, 'curtain'],
      ][i]
      if (r % 2) {
        if (i === 1) board = ['lamp', 'tray', null, 'toast']
        if (i === 2) board = ['lamp', 'toast', null, 'tray', 'horn', null]
        if (i === 3) board = ['curtain', 'toast', 'lamp', 'horn', 'tray', null, null, null]
      }
      clear()
    }
    function clear() {
      cursor = -1
      selected = -1
      tip = 0
      t = 0
      playing = false
      finished = false
      outcome = null
      limit = 0
    }
    function exchange(a, b) {
      ;[board[a], board[b]] = [board[b], board[a]]
    }
    // A cue is ready on a later beat, never halfway through the current beat.
    function review(plan = board) {
      const door = beat('curtain', plan),
        lamp = beat('lamp', plan),
        tray = beat('tray', plan),
        fire = beat('toast', plan),
        horn = beat('horn', plan)
      const issues = []
      if (door >= 0 && door >= fire) issues.push('wall')
      if (tray >= fire) issues.push('hat')
      if (lamp >= 0 && (lamp >= fire || lamp <= door)) issues.push('dark')
      if (horn >= 0 && horn <= fire) issues.push('scare')
      return issues
    }
    const reasons = {
      wall: 'Splat! Open the curtain first!',
      hat: 'A lunch hat! Raise the tray first.',
      dark: 'Oops! Light the stage before launch.',
      scare: 'Honk! Save the horn for after the catch.',
    }
    function guide() {
      if (showtime) return 'Opening night! Your very own show!'
      if (playing)
        return (
          'Beat ' +
          Math.min(cols, Math.floor(t / 1.05) + 1) +
          '   •   ' +
          actions(Math.min(cols - 1, Math.floor(t / 1.05)))
        )
      if (selected >= 0) return 'Now tap where the ' + names[board[selected]] + ' should go.'
      if (finished) return feedback()
      if (t) return 'Tap STEP again or GO to finish!'
      if (!review().length) return 'Ready for a rehearsal? Press GO!'
      return [
        'Tray before toaster. Try GO!',
        'Light and tray together. Then launch!',
        'Fix the horn. Honk after the catch!',
        'Curtain, light, launch, then horn!',
      ][level]
    }
    function actions(n) {
      return (
        board
          .filter((v, i) => v && i % cols === n)
          .map((v) => names[v])
          .join(' + ') || 'Wait'
      )
    }
    const words = () =>
      guide() +
      ' ' +
      Array.from({ length: cols }, (_, i) => 'Beat ' + (i + 1) + '. ' + actions(i)).join('. ')
    function suggested() {
      if (!review().length) return null
      // Find a working schedule requiring the fewest swaps for these exact tiles.
      const queue = [{ a: board.slice(), first: null }],
        seen = new Set([board.join(',')])
      for (let j = 0; j < queue.length; j++) {
        const { a, first } = queue[j]
        if (!review(a).length) return first
        for (let k = 0; k < a.length; k++)
          if (a[k])
            for (let l = 0; l < a.length; l++) {
              if (k === l || k % cols === l % cols) continue
              const b = a.slice()
              ;[b[l], b[k]] = [b[k], b[l]]
              if (!seen.has(b.join(','))) {
                seen.add(b.join(','))
                queue.push({ a: b, first: first || [k, l] })
              }
            }
      }
      return null
    }
    let suggestion
    function hint() {
      tip = clock + 5
      suggestion = suggested()
      selected = -1
      if (!suggestion) tell('Looks ready! Press GO!')
      else
        tell(
          'Move the ' + names[board[suggestion[0]]] + ' to beat ' + ((suggestion[1] % cols) + 1) + '.',
          5
        )
      chirp(430, 780)
    }
    const movable = (id) => !!board[+id.slice(3)]
    function drop(src, dest) {
      if (playing || !movable(src)) return
      const a = +src.slice(3),
        b = +dest.slice(3)
      if (a === b) {
        selected = a
        return
      }
      exchange(a, b)
      clear()
      notice = ''
      cursor = b
      chirp(350, 560, 0.1)
      live.textContent = words()
    }
    function hit(x, y) {
      if (x > 1120 && x < 1418 && y >= 607 && y <= 902) return 'go'
      if (
        x > 1204 &&
        x < 1317 &&
        y >= 528 &&
        y < 607 &&
        (!level || !review().length) &&
        !t &&
        selected < 0 &&
        tip <= clock
      )
        return 'go'
      if (x <= 299 && y > 830) return 'step'
      if (x < 386 && y > 277) return 'coach'
      if (y >= 542 && y <= 927 && x >= 395 && x < 1110) {
        const i = board.findIndex((v, n) => {
          const [u, w] = center(n)
          return Math.abs(x - u) < Math.min(106, 332 / cols) && Math.abs(y - w) < (rows === 1 ? 122 : 85)
        })
        if (i !== -1) return 'cue' + i
      }
      if (y < 516 && x >= 246) return 'coach'
      return ''
    }
    function act(id) {
      if (playing) return
      notice = ''
      if (id === 'go' || id === 'step') {
        play(id === 'step')
        return
      }
      if (!id.startsWith('cue')) return
      const n = +id.slice(3)
      if (selected === n) {
        selected = -1
        return
      }
      if (selected >= 0) {
        drop('cue' + selected, id)
        return
      }
      if (!board[n]) {
        tell('Tap a picture first. Then tap here.')
        return
      }
      selected = n
      cursor = n
      chirp(405, 715, 0.11)
      live.textContent = words()
    }
    function sound(b) {
      chirp(266, 222, 0.08)
      for (const cue of ['tray', 'curtain', 'horn']) if (beat(cue) === b) cartoon(cue)
      if (beat('lamp') === b) chirp(990, 640, 0.1)
      if (beat('toast') === b) cartoon('launch')
    }
    function play(step) {
      if (finished) clear()
      selected = -1
      tip = 0
      cursor = -1
      playing = true
      outcome = review()
      const b = Math.round(t / 1.05)
      limit = step ? Math.min(length(), (b + 1) * 1.05) : length()
      sound(b)
    }
    function tick(dt) {
      if (!playing) return
      const before = Math.floor(t / 1.05 + 0.00001)
      const impact = beat('toast') * 1.05 + (outcome.includes('wall') ? 0.55 : 0.86)
      if (t < impact && t + dt >= impact) {
        const miss = outcome.some((issue) => issue !== 'dark')
        cartoon(miss ? 'splat' : 'tray')
      }
      t += dt
      const b = Math.floor(t / 1.05 + 0.00001)
      if (b !== before && b < cols && t < limit) sound(b)
      if (limit < length() && t >= limit) {
        t = limit
        playing = false
        return
      }
      if (t < length() + (showtime ? 2.2 : outcome.length > 1 ? 1.65 : 1.04)) return
      playing = false
      finished = true
      if (showtime) {
        showtime = false
        visit('fair')
        tell('Encore! The gull wants seconds.')
        return
      }
      if (outcome.length) {
        chirp(279, 102, 0.39)
        tell(feedback())
        suggestion = suggested()
        tip = clock + 4
      } else {
        if (level === 3) finale = { board: board.slice(), kind }
        win()
      }
    }
    function feedback() {
      if (!outcome.length) return 'Lunch is served!'
      if (outcome[0] === 'dark' && beat('lamp') <= beat('curtain'))
        return 'Open the curtain before the light!'
      return reasons[outcome[0]]
    }
    function encore() {
      if (!showtime) return false
      init(3, 0)
      board = finale.board.slice()
      kind = finale.kind
      play(false)
      return true
    }

    function stage() {
      const now = Math.max(0, t - 0.001)
      const age = (id) => (beat(id) === -1 ? -20 : now - 1.05 * beat(id))
      const lit = age('lamp') >= 0 && t > 0,
        launched = age('toast') >= 0 && t > 0
      const wrong = (type) => outcome?.includes(type)
      const launch = clamp(age('toast') / 0.86, 0, 1)
      const horn = age('horn'),
        jump = horn >= 0 && wrong('scare') ? Math.sin(pi * clamp(horn, 0, 1)) : 0
      const panicked = wrong('scare') && horn >= 0
      const wall = wrong('wall') && launched
      const blocked = beat('curtain') >= 0 ? 1 - clamp(age('curtain') * 1.7, 0, 1) : 0
      const ready = t ? clamp(age('tray') * 2.3, 0, 1) : 0
      const dropped = panicked ? clamp(horn * 1.65, 0, 1) : 0
      if (lit) {
        const target = wrong('dark') ? 717 : 1016
        path('M830 0H931L' + (target + 224) + ' 419H' + (target - 224) + 'Z', '#ffe88477', null)
        oval(target, 421, 224, 33, '#fff2a1a1')
      }
      if (lit && wrong('dark')) {
        at(693, 342, 1, 0, () => {
          oval(0, 10, 79, 80, '#586479', ink)
          face(0, -80, 1.9, 1)
          for (const d of [-1, 1]) oval(30 * d, -82, 32, 24, null, ink, 5)
          sandwich(0, -14 + 7 * Math.sin(clock * 13), 0.7, 0.16)
          label('…', 12, -189, 63, ink)
        })
      }
      if (launched && launch < 1) {
        const spring = 93 * Math.sin(launch * pi)
        for (let i = 0; i < 6; i++) oval(420 - i * 2, 217 - (i * spring) / 5, 49, 11, null, ink, 7)
      }
      oval(1132, 449, 136, 20, '#271d3260')
      gull(1134, 453, 0.98, ready * (1 - dropped), jump * 108, panicked ? 1 : 0)
      if (panicked) tray(945 - 236 * dropped, 281 + 161 * dropped, 0.98, dropped * 3)
      if (horn >= 0 && horn < 1.4 && t > 0) {
        at(1209, 118, 1.7, 0.13 + Math.sin(horn * 32) * 0.09, () => prop('horn', 0, 0, 1))
        label('HONK!', 1050, 93, 59, gold, 218, 'pixel')
      }
      if (launched && !wall) {
        let x = 968,
          y = 243,
          angle = 0.06
        if (wrong('hat')) {
          x = 1085
          y = 149
          angle = 0.28
        } else if (panicked) {
          x = 877
          y = 405
          angle = -0.22
        }
        const u = launch
        if (u < 0.9) path('M431 190Q661 -39 ' + x + ' ' + y, null, '#fffae19c', 10)
        sandwich(
          427 + (x - 427) * u,
          190 + (y - 190) * u - 138 * Math.sin(pi * u) - jump * 57,
          0.68 + 0.2 * u,
          angle + Math.sin(u * pi) * 0.65,
          kind
        )
        if (u > 0.8 && wrong('hat')) {
          for (let j = 0; j < 5; j++)
            star(
              x + 121 * Math.cos(clock * 4 + j * 1.25),
              102 + 36 * Math.sin(clock * 4 + j * 1.25),
              0.48,
              gold
            )
        }
      }
      if (blocked > 0) {
        c.save()
        c.clip(new Path2D('M200 0H1340V480H321L287 404L236 373L214 257Z'))
        drape(219, 0, 554 * blocked, 477)
        drape(1327 - 554 * blocked, 0, 554 * blocked, 477)
        c.restore()
      }
      if (wall) {
        const u = clamp(age('toast') * 1.8, 0, 1)
        at(721, 211 + 188 * clamp((age('toast') - 1) * 0.6, 0, 1), u, 0.16, () => {
          for (let i = 0; i < 15; i++)
            at(0, 0, 1, i * 0.42, () => oval(0, 94, 17, 65, i % 2 ? '#eb4a29' : '#b5d53e', ink, 3))
          sandwich(0, 0, 1.37, -0.51, kind)
          label('SPLAT!', 0, -134, 67, paper, 266, 'pixel')
        })
      }
      if (launched && launch > 0.72 && outcome.length) {
        const z = clamp((age('toast') - 0.62) * 0.74, 0, 1)
        for (let i = 0; i < 31; i++) {
          const x = 884 + Math.cos(i * 5) * z * 425
          const y = 267 - 180 * Math.sin(z * pi) * (1 + Math.cos(i)) + z * (144 + (i % 5) * 10)
          at(x, y, 1, i + z * 5, () => oval(0, 0, 7, 14, ['#9bd03d', '#ffd346', '#fb5139'][i % 3], ink, 2))
        }
      }
      if (outcome?.length > 1 && now > length() - 0.55) {
        const p = clamp((now - length() + 0.55) / 2.18, 0, 1)
        clown(229 + p * 1110, 468)
      }
      if (t && now >= length() && !outcome.length) {
        for (let i = 0; i < 49; i++)
          at(273 + ((i * 253) % 1028), (i * 51 + (now - length()) * 361) % 515, 1, i + clock * 6, () =>
            rect(0, 0, 9, 22, 1, palette[i % 5], null)
          )
      }
    }
    function draw(hover) {
      stage()
      if (showtime) {
        for (let j = 0; j < 5; j++) {
          const x = 439 + j * 160
          stroke(x, 780, x, 910)
          balloon(x, 775 + Math.sin(clock * 3 + j) * 15, 0.35 + parade[j] * 0.11, parade[j])
        }
        for (let i = 0; i < 12; i++)
          face(55 + i * 121, 945 + 18 * Math.sin(clock * 6 + i), 1.32, riders[i % riders.length])
        panel(748, 767, 570, 90, 'The Flying Sandwich!', false, paper, 47)
        return
      }
      const w = Math.min(185, 630 / cols)
      const running = t > 0 && !finished
      const lit = running ? Math.min(cols - 1, Math.floor((t - 0.001) / 1.05)) : -1
      for (let j = 0; j < cols; j++) {
        const x = center(j)[0]
        if (j === lit) rect(x - w / 2 - 7, 517, w + 14, 397, 20, '#fffacb77', gold, 6)
        panel(x, 539, 101, 51, '' + (j + 1), lit === j, '#f2bc46', 41)
      }
      for (const [i, id] of board.entries()) {
        const [x, y] = center(i),
          hot = hover === 'cue' + i || cursor === i
        const point = tip > clock && suggestion?.includes(i)
        const chosen = selected === i
        const h = rows === 1 ? 168 : 139
        rect(x - w / 2, y - h / 2 + 5, w, h, 10, '#202333')
        rect(
          x - w / 2,
          y - h / 2,
          w,
          h,
          10,
          id ? (chosen || hot ? '#ffda6a' : paper) : hot ? '#537180' : '#354662',
          chosen ? '#d93328' : ink,
          chosen ? 8 : 5
        )
        if (id) prop(id, x, y, cols === 4 ? 1.01 : 1.17)
        if (point || chosen) {
          rect(x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10, 12, null, gold, 7)
          sparkle(x + w / 2 - 4, y - h / 2, 1.23)
        }
        if (point && suggestion[0] === i) arrow(x, y - 82)
      }
      panel(154, 911, 222, 93, 'STEP', hover === 'step', paper, 45)
      if (hover === 'go' || (tip > clock && !suggestion)) oval(1261, 741, 125, 106, '#ffef7122', gold, 7)
      if ((!level || !review().length) && !t && selected < 0 && tip <= clock) arrow(1260, 578)
      if (drag?.moved && drag.op.startsWith('cue')) {
        panel(pointer.x, pointer.y, 153, 134, '', true)
        prop(board[+drag.op.slice(3)], pointer.x, pointer.y, 1)
      }
      if (!playing) {
        const message =
          selected >= 0
            ? 'Tap the new spot'
            : finished
            ? 'Change a picture and try again!'
            : t
            ? 'Next beat?'
            : level === 0
            ? 'Tap two pictures to swap'
            : level === 1
            ? 'One column = together'
            : level === 2
            ? 'The horn goes last!'
            : 'Can you fix the show?'
        label(message, 735, 955, 36, paper, 735)
      }
    }
    function key(k) {
      if (k.startsWith('arrow')) {
        const d = { arrowright: 1, arrowleft: -1, arrowup: -cols, arrowdown: cols }[k]
        cursor = cursor < 0 ? 0 : (cursor + d + board.length) % board.length
        tell(
          'Beat ' +
            ((cursor % cols) + 1) +
            '  •  ' +
            (names[board[cursor]] || 'Empty') +
            '   •   Space to pick',
          2
        )
      } else if (k === ' ') act('cue' + Math.max(0, cursor))
      else if (k === 'enter') play(false)
      else if (k === 's') play(true)
    }
    return {
      tasks,
      instructions,
      init,
      act,
      hit,
      drop,
      movable,
      draw,
      guide,
      words,
      key,
      hint,
      tick,
      encore,
      busy: () => playing,
      prize: (x, y, tiny) => sandwich(x, y, tiny ? 0.62 : 1.12, -0.19),
    }
  }
  return {
    stops,
    spots,
    found,
    discover,
    sign,
    guide,
    draw,
    games: { balloons: wrangler(), tickets: wagon(), circus: bigTop() },
  }
}
