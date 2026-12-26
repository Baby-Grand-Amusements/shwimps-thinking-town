// Shared travel and job progress for the harbor, park and fair.
const districts = (() => {
  const forest = createPark(win),
    midway = createFair(win)
  const stops = [
    { id: 'post', name: 'Post Office', key: '1', friend: 'Pickles', color: '#ab4130' },
    { id: 'light', name: 'Lighthouse', key: '2', friend: 'Void', color: '#59448f' },
    { id: 'ferry', name: 'Ferry', key: '3', friend: 'Reginald', color: '#146b63' },
  ]
  const games = {
    ...forest.games,
    ...midway.games,
    post: postalDesk(),
    light: signalRoom(),
    ferry: wheelhouse(),
  }
  const active = () => Object.hasOwn(games, scene)
  const inPark = () => scene === 'park' || Object.hasOwn(forest.games, scene)
  const inFair = () => scene === 'fair' || Object.hasOwn(midway.games, scene)
  const outside = () => scene === 'fair' || scene === 'park' || scene === 'harbor'
  const here = () => outside() || active()
  const game = () => games[scene]
  const progress = {},
    found = new Set()
  for (const stop of [...stops, ...forest.stops, ...midway.stops]) {
    progress[stop.id] = { level: 0, round: 0, started: false }
    stop.score = () => [progress[stop.id].level, games[stop.id].tasks.length]
  }
  const harborSpots = {
    town: [0, 744, 291, 946, 'Back to Town Square', 325, 876],
    crab: [997, 811, 1159, 939, 'Meet the dock inspector', 906, 898],
    gull: [849, 605, 1099, 780, 'Investigate the sandwich', 763, 813],
    mail: [127, 539, 275, 729, 'Check the harbor mailbox', 391, 812],
    life: [1321, 334, 1447, 524, 'Ring the buoy', 1160, 725],
    post: [0, 0, 482, 705, 'Visit Pickles’ Post Office', 440, 713],
    light: [554, 0, 869, 546, 'Climb the lighthouse with Void', 717, 370],
    ferry: [901, 80, 1448, 590, 'Sail with Captain Reginald', 1120, 697],
  }
  let egg = '',
    since = 0,
    late = 0
  const locations = () => (inFair() ? midway.spots : inPark() ? forest.spots : harborSpots)
  const positions = { fair: [640, 895], park: [532, 844], town: [1048, 870], harbor: [473, 875] }
  function swap(from, to) {
    if (!Object.hasOwn(positions, to) || from === to) return
    const source = Object.hasOwn(positions, from) ? from : null
    if (!source) return
    positions[source] = [cat.x, cat.y]
    ;[cat.x, cat.y] = positions[to]
    cat.dir = to === 'town' ? -1 : 1
  }
  function dest(id, x, y) {
    if (id !== 'walk') [x, y] = locations()[id].slice(-2)
    else {
      y = clamp(y, 570, 938)
      x = clamp(x, y < 680 ? 467 : 296, 1112)
    }
    const route = []
    if (cat.y < 555 && y >= 555) route.push([713, 560])
    if (y < 555 && cat.y >= 555) route.push([713, 560])
    cat.route = [...route, [x, y]]
    cat.target = id === 'walk' ? '' : id
    notice = ''
  }
  function arrive(id) {
    if (id === 'town' || games[id]) {
      visit(id)
      return
    }
    if (!id) return
    if (scene === 'park') return forest.discover(id)
    if (scene === 'fair') return midway.discover(id)
    found.add(id)
    egg = id
    since = clock
    if (id === 'gull') {
      tell(
        [
          'That sandwich has a very fast getaway driver.',
          'The gull says it’s a business lunch.',
          'He’s headed for the ferry. Again.',
        ][late++ % 3]
      )
      cartoon('gull')
    } else if (id === 'mail') {
      tell(
        progress.post.level === 4
          ? '“You’re hired!”   — Pickles'
          : '“Please send a bigger mailbag!”   — Pickles'
      )
      cartoon('mail')
    } else if (id === 'crab') {
      tell('The dock inspector approves. Two claws up!')
      cartoon('crab')
    } else {
      tell('Ding! The ferry answers with a toot.')
      cartoon('buoy')
    }
  }
  function stroll(dt) {
    let dx = +keys.has('right') - keys.has('left'),
      dy = +keys.has('down') - keys.has('up')
    const speed = walkStep(dt, dx, dy)
    if (dx || dy) {
      cat.route = []
      cat.target = ''
      const len = Math.hypot(dx, dy)
      const y = clamp(cat.y + (speed * dy) / len, 365, 944)
      if (y >= 555 || Math.abs(cat.x - 712) < 67) cat.y = y
      const x = cat.x + (dx * speed) / len
      cat.x = cat.y < 555 ? clamp(x, 670, 758) : clamp(x, cat.y < 670 ? 466 : 295, 1114)
      cat.walking = true
    } else if (cat.route.length) {
      const [x, y] = cat.route[0]
      dx = x - cat.x
      dy = y - cat.y
      const len = Math.hypot(dx, dy)
      cat.walking = true
      if (len <= speed) {
        cat.x = x
        cat.y = y
        cat.route.shift()
        if (!cat.route.length) {
          const target = cat.target
          cat.target = ''
          cat.walking = false
          arrive(target)
          return
        }
      } else {
        cat.x += (dx * speed) / len
        cat.y += (dy * speed) / len
      }
    } else cat.walking = false
    if (dx) cat.dir = Math.sign(dx)
  }
  function townSign() {
    forest.sign()
    midway.sign()
    at(1281, 818, 1, 0.04, () => {
      rect(-87, 12, 32, 132, 3, '#92522d')
      path('M-147 -48 L69 -52 L69 -79 L151 0 L69 75 L69 48 L-147 46Z', '#ffdf98')
      label('HARBOR', -21, 2, 48, ink, 223)
      oval(-126, 29, 5, 5, ink)
      oval(-126, -31, 5, 5, ink)
    })
  }
  function harborView() {
    for (let j = 0; j < 5; j++)
      sparkle(
        [511, 840, 1077, 609, 924][j],
        [312, 298, 490, 380, 526][j],
        Math.max(0, Math.sin(clock * 2.2 + j * 1.8)) * 0.7
      )
    const t = clock - since
    if (t < 2.4) {
      const f = t / 2.4
      if (egg === 'mail') {
        at(186, 608 - 172 * Math.sin(f * pi), 0.76, -0.22, () => {
          rect(-72, -44, 144, 88, 4, paper)
          path('M-70 -42L0 14L70 -42', null, ink, 4)
          oval(0, 12, 12, 12, red)
        })
      } else if (egg === 'crab') {
        for (let i = 0; i < 10; i++)
          oval(
            1080 + 50 * Math.sin(i * 3 + f * 6),
            819 - (120 + i * 30) * f,
            5 + i,
            5 + i,
            '#8adcff55',
            '#fff9df',
            3
          )
      } else if (egg === 'gull') {
        for (let i = 0; i < 6; i++)
          oval(872 + Math.cos(i * 4) * f * 130, 695 + f * 137 + Math.sin(i) * 42, 6, 5, gold, ink, 2)
        at(964, 596 - 34 * f, 1, -0.08, () => {
          rect(-82, -35, 164, 65, 23, paper)
          label('MINE!', 0, 0, 43)
        })
      } else if (egg === 'life') {
        for (let i = 0; i < 4; i++)
          oval(1069 - 32 * f, 312 - 170 * f + 16 * i, 10 + f * 23, 13 + f * 26, '#fffbe4ad')
      }
    }
    drawCat()
    if (!cat.walking) {
      if (!progress.post.level) arrow(309, 409)
      if (!progress.light.level) arrow(716, 209)
      if (!progress.ferry.level) arrow(1261, 344)
    }
  }
  function hitTest(x, y) {
    if (outside()) {
      const spots = locations()
      return (
        Object.keys(spots).find((id) => {
          const [l, t, r, b] = spots[id]
          return x >= l && x <= r && y >= t && y <= b
        }) || (x > 285 && x < 1142 && y > 539 && y < 969 ? 'walk' : '')
      )
    }
    if (voice && Math.hypot(x - 66, y - 69) < 55) return 'listen'
    return game().hit(x, y)
  }
  function key(k) {
    if (outside()) {
      const spots = locations()
      if (directions[k]) keys.add(directions[k])
      if (k === 'enter' || k === ' ') {
        const distance = (id) => Math.hypot(cat.x - spots[id][5], cat.y - spots[id][6])
        const nearest = Object.keys(spots).sort((a, b) => distance(a) - distance(b))[0]
        dest(distance(nearest) < 133 ? nearest : inFair() ? 'balloons' : inPark() ? 'ranger' : 'post')
      }
      return
    }
    if (k === 'c') game().hint()
    else game().key(k)
  }
  function actOn(id, x, y) {
    if (outside()) {
      if (id === 'hint')
        tell(
          inFair()
            ? 'Try the duck, candy, bell and hats!'
            : inPark()
            ? 'Try the falls, pack, chipmunk and mushroom!'
            : 'Try the gull, mailbox, life ring and crab!'
        )
      else dest(id, x, y)
    } else if (id === 'hint' || id === 'coach') game().hint()
    else game().act(id)
  }
  function enter() {
    if (!active()) return
    if (scene === 'circus' && midway.games.circus.encore()) return
    const state = progress[scene]
    if (state.level === game().tasks.length) {
      screen('portFinish')
      return
    }
    if (!state.started) {
      game().init(state.level, state.round)
      state.started = true
    }
    live.textContent = words()
  }
  function win() {
    const state = progress[scene]
    state.level++
    state.started = false
    screen(state.level === game().tasks.length ? 'portFinish' : 'portPass')
    burst(true)
    chirp(450, 1030, 0.28)
    chirp(680, 1310, 0.27, 0.2)
    live.textContent = words()
  }
  function nextJob() {
    const state = progress[scene]
    if (modal === 'portFinish') {
      state.level = 0
      state.round++
    }
    screen()
    clearBurst()
    notice = ''
    enter()
  }
  function words() {
    if (scene === 'fair') return 'Shwimp County Fair. Visit Balloons, Tickets or the Big Top.'
    if (scene === 'park')
      return 'Pinecone National Park. Meet the ranger, check Lost and Found or visit Beaver Mill.'
    if (scene === 'harbor') return 'Shwimp Harbor. Visit the Post Office, Lighthouse or Ferry.'
    if (modal === 'portFinish' || modal === 'portPass')
      return game().tasks[progress[scene].level - 1].join('. ')
    return game().words() + (notice && until > clock ? ' ' + notice : '')
  }
  function status(hover) {
    if (notice && until > clock) return notice
    if (hover === 'map')
      return inFair()
        ? outside()
          ? 'Choose a fair job'
          : 'Back to the fair'
        : inPark()
        ? outside()
          ? 'Pick a park stop'
          : 'Back to Pinecone Park'
        : scene === 'harbor'
        ? 'Pick a harbor stop'
        : 'Back to Shwimp Harbor'
    if (hover === 'help' || hover === 'book' || hover === 'listen' || hover === 'hint')
      return barLabels[hover]
    if (scene === 'fair' && !locations()[hover]) return midway.guide()
    if (outside()) return locations()[hover]?.[4] || districts.name + '   •   Choose a job!'
    return game().guide()
  }
  function draw(hover) {
    if (scene === 'harbor') {
      harborView()
      return
    }
    if (scene === 'park') return forest.draw(progress)
    if (scene === 'fair') return midway.draw()
    game().draw(hover)
    if (!modal) {
      speaker(66, 69)
      at(voice ? 198 : 112, 69, 1, -0.045, () => {
        rect(-74, -32, 148, 64, 8, paper)
        label(
          Math.min(progress[scene].level + 1, game().tasks.length) + ' / ' + game().tasks.length,
          0,
          3,
          45,
          red,
          116,
          'pixel'
        )
      })
    }
  }
  function result(head, line) {
    const done = modal === 'portFinish'
    const [title, what, concept] = game().tasks[progress[scene].level - 1]
    speaker(305, 266)
    head(title)
    game().prize(724, 421)
    line(what, 551, 41)
    line(concept, 620, 38)
    line(
      done
        ? 'Passport stamp earned!'
        : 'Job ' + progress[scene].level + ' of ' + game().tasks.length + ' complete!',
      691,
      35
    )
    if (done) {
      button(inFair() ? 'Fair' : inPark() ? 'Park' : 'Harbor', 494, 400, 'home')
      button('Play again', 952, 400, 'next')
    } else button('Next job', 724, 482, 'next')
  }
  function help(line) {
    const lines =
      scene === 'fair'
        ? [
            'Tap a booth or explore the midway.',
            '1  Balloons     2  Tickets     3  Big Top',
            'Earn three stamps, then ring the bell!',
          ]
        : scene === 'park'
        ? [
            'Tap a building or take a walk.',
            '1 Ranger   •   2 Lost & Found   •   3 Beaver Mill',
            'Tap the Town Square sign to go back.',
          ]
        : scene === 'harbor'
        ? [
            'Tap a building or walk along the pier.',
            '1  Post Office     2  Lighthouse     3  Ferry',
            'Tap the Town Square sign to go back.',
          ]
        : scene === 'balloons' && progress.balloons.level === 2
        ? [
            'Look at the pair in the frame.',
            'Big one first? Swap. Small one first? Keep.',
            '1 swaps   •   2 keeps   •   C hint',
          ]
        : scene === 'balloons' && progress.balloons.level === 0
        ? [
            'Small balloon first. Big balloon last.',
            'Tap the double arrow to trade places.',
            '1 swaps   •   C hint',
          ]
        : scene === 'tickets' && progress.tickets.level < 2
        ? [
            'Match the price to your tickets.',
            'Tap a ride to buy it. Tap it again to undo.',
            '1 car   •   2 cup   •   3 wheel   •   Enter stamps',
          ]
        : scene === 'ranger' && progress.ranger.level === 3
        ? [
            'Split the animals into two groups.',
            'Choose a question for each glowing pair.',
            '1 feathers   •   2 scarf   •   C hint',
          ]
        : game().instructions
    lines.forEach((s, i) => line(s, 365 + 61 * i, i ? 34 : 39))
  }
  function tick(dt) {
    if (outside()) stroll(dt)
    else game().tick(dt)
  }
  const busy = () => active() && game().busy()
  const icon = (id) => games[id].prize(0, -14, true)
  return {
    here,
    active,
    enter,
    draw,
    hitTest,
    status,
    tick,
    busy,
    actOn,
    key,
    words,
    nextJob,
    result,
    help,
    swap,
    outside,
    inPark,
    inFair,
    drop: midway.games.circus.drop,
    movable: midway.games.circus.movable,
    racing: midway.games.balloons.racing,
    get hub() {
      return inFair() ? 'fair' : inPark() ? 'park' : 'harbor'
    },
    get name() {
      return inFair() ? 'Shwimp County Fair' : inPark() ? 'Pinecone National Park' : 'Shwimp Harbor'
    },
    get stops() {
      return inFair() ? midway.stops : inPark() ? forest.stops : stops
    },
    icon,
    townSign,
    get found() {
      return inFair() ? midway.found : inPark() ? forest.found : found
    },
  }

  function parcel(x, y, kind, num, scale = 1, angle = 0) {
    at(x, y, scale, angle, () => {
      oval(0, 2, 144, 14, '#38252b73')
      if (kind === 0) {
        rect(-137, -173, 274, 174, 42, '#fcb839', ink, 7)
        path('M-129 -44 Q-95 -10 133 -30 L128 -10 Q9 10 -117 -10Z', '#da812f', null)
        rect(-141, -99, 282, 19, 8, '#e64326')
        rect(-15, -176, 23, 179, 6, '#eb4320')
        path('M0 -172 C-119 -236 -58 -254 0 -172 C86 -260 97 -191 0 -172', null, ink, 15)
        path('M0 -172 C-119 -236 -58 -254 0 -172 C86 -260 97 -191 0 -172', null, '#f5442c', 7)
      } else if (kind === 1) {
        rect(-133, -160, 266, 158, 35, '#5376a5', ink, 6)
        oval(0, -145, 141, 38, '#9db6e5', ink, 6)
        path('M-137 -138 Q0 -88 137 -138 L138 -111 Q0 -62 -138 -111Z', '#88a1ca')
        for (const u of [-97, 93])
          at(u, -61, 0.9, 0, () =>
            path('M0 -26L9 -8L29 -6L13 6L18 26L0 15L-18 26L-12 6L-29 -6L-9 -8Z', paper, null)
          )
      } else {
        path('M-111 -245 L72 -234 L68 0 L-111 -12Z', '#dc964c', ink, 6)
        path('M72 -234 L123 -268 L119 -36 L68 0Z', '#b66834')
        path('M-111 -245 L-75 -275 L123 -268 L72 -234Z', '#7c3928')
        for (const sign of [-1, 1])
          at(sign * 50, -250, 0.87, sign * (0.19 + 0.13 * Math.sin(clock * 6)), () => {
            path('M-10 1 L-7 -32 Q-69 -72 -9 -107 L-11 -72 L20 -98 Q52 -56 10 -29 L8 0Z', '#ed4823')
          })
        path('M-45 -241 L-39 -190 L-31 -197 L-17 -188 L-3 -239Z', '#ffdb93')
      }
      if (num) {
        const h = kind === 2 ? -148 : -89
        at(kind === 2 ? -22 : 7, h, 1, 0.09, () => {
          path('M-46 62 L-46 -35 L0 -64 L46 -35 L46 62Z', paper, ink, 5)
          oval(0, -44, 6, 6, ink)
          label(String(num), 0, 13, 81, ink, 76)
        })
      }
    })
  }
  function postalDesk() {
    const tasks = [
      ['Mail away!', 'The first box in line went first.', 'A waiting line like this is a queue.'],
      ['Top job!', 'The last box you put on came off first.', 'A pile that works this way is a stack.'],
      [
        'Special delivery!',
        'A new box joined the back and waited its turn.',
        'In a queue, the oldest item goes first.',
      ],
      [
        'Postmaster!',
        'You switched between a line and a pile.',
        'Queues use the front. Stacks use the top.',
      ],
    ]
    const instructions = [
      'Tap the next parcel to send it.',
      'Look for the front of the line or the top of the pile.',
      'Number keys pick a tag. C asks Pickles for help.',
    ]
    let level, round, line, pile, added, turn, flight, wrong, shake, show
    const pileTurn = () => level === 1 || (level === 3 && turn % 2 === round % 2)
    const want = () => (pileTurn() ? pile.at(-1) : line[0])
    function init(i, r) {
      level = i
      round = r
      turn = 0
      added = false
      flight = null
      wrong = 0
      shake = 0
      show = 0
      line = i === 1 ? [] : i === 3 ? [1, 2] : [1, 2, 3]
      pile = i === 1 ? [1, 2, 3] : i === 3 ? [3, 4] : []
    }
    function slots() {
      return [
        ...line.map((id, i) => ({
          id,
          x: (level === 3 ? 527 : 534) + i * (level === 3 ? 270 : 331),
          y: 716,
          s: level === 3 ? 0.76 : 0.97,
        })),
        ...pile.map((id, i) => ({
          id,
          x: level === 3 ? 1160 : 811,
          y: 719 - 132 * i,
          s: 0.84,
          flat: true,
        })),
      ]
    }
    function drawPiece(p, hover) {
      const { x, y, id, s, flat } = p
      const bump = wrong === id && clock < shake ? Math.sin(clock * 40) * 10 : 0
      at(x + bump, y - (hover ? 7 : 0), s, 0, () => {
        if (!flat) parcel(0, 0, (id - 1 + round) % 3, id)
        else {
          const tone = ['#e9b467', '#74b8a0', '#de7053', '#80a6d2'][(id + round) % 4]
          rect(-180, -155, 360, 155, 7, tone, ink, 7)
          rect(-183, -153, 366, 28, 4, '#fff1ac66')
          rect(-135, -152, 32, 148, 1, '#ffe7a4', ink, 3)
          rect(-44, -119, 91, 97, 8, paper)
          label(String(id), 0, -67, 76)
          at(116, -74, 0.66, 0.09, () => path('M-30 13 L-30 -18 L0 -32 L30 -18 L30 13 L0 30 Z', paper))
        }
      })
    }
    function hit(x, y) {
      for (const p of slots().reverse()) {
        const h = p.flat ? 155 : [202, 180, 285][(p.id - 1 + round) % 3]
        if (Math.abs(x - p.x) < (p.flat ? 184 : 148) * p.s && y >= p.y - h * p.s && y <= p.y + 12)
          return 'box' + p.id
      }
      if (x < 425 && y > 184 && y < 663) return 'coach'
      if (x < 318 && y > 685) return 'sack'
      return ''
    }
    function hint() {
      show = clock + 4
      tell((pileTurn() ? 'Start on top. ' : 'Start at the front. ') + 'Tap parcel ' + want() + '.', 4)
      chirp(340, 680)
    }
    function act(id) {
      if (id === 'sack') {
        hint()
        return
      }
      const n = Number(id.slice(3)),
        p = slots().find((b) => b.id === n)
      if (!p) return
      if (n !== want()) {
        wrong = n
        shake = clock + 0.5
        show = clock + 2.6
        tell(pileTurn() ? 'Take the top parcel from the pile.' : 'The box by the sack has waited longest.')
        chirp(300, 104, 0.29)
        return
      }
      flight = { ...p, t: 0 }
      show = 0
      notice = ''
      chirp(148, 65, 0.15)
    }
    function tick(dt) {
      if (!flight) return
      flight.t += dt
      if (flight.t < 0.69) return
      if (pileTurn()) pile.pop()
      else line.shift()
      flight = null
      turn++
      chirp(460, 810)
      if (level === 2 && !added) {
        added = true
        line.push(4)
        tell('A new parcel! Who was waiting first?', 3)
      }
      if (!pile.length && !line.length) win()
    }
    function guide() {
      if (flight) return 'Stamped and into the sack!'
      if (level === 0 && turn === 0) return 'Tap the first parcel on the left!'
      if (pileTurn()) return 'Send the top parcel from the pile!'
      return 'Send the front parcel from the line!'
    }
    function draw(hover) {
      for (const p of slots()) {
        if (p.id === flight?.id) continue
        drawPiece(p, hover === 'box' + p.id)
        if (show > clock && p.id === want())
          arrow(p.x, p.y - (p.flat ? 155 : (p.id - 1 + round) % 3 === 2 ? 375 : 251))
      }
      if (flight) {
        const f = clamp((flight.t - 0.15) / 0.54, 0, 1)
        const x = flight.x + (154 - flight.x) * f,
          y = flight.y + (778 - flight.y) * f - 260 * Math.sin(pi * f)
        at(x, y, 1 - f * 0.89, -f * 0.4, () => {
          drawPiece({ ...flight, x: 0, y: 0 })
          at(61, -120, 0.82, -0.28, () => {
            oval(0, 0, 55, 55, '#fff5c4', red, 7)
            path('M-27 0 L-6 21 L31 -26', null, red, 10)
          })
        })
      }
      if (level === 3) {
        at(779, 198, 1, -0.02, () => {
          rect(-231, -52, 462, 104, 9, paper)
          label(pileTurn() ? 'Pile • Top first!' : 'Line • Front first!', 0, 4, 44, red, 420)
        })
      }
    }
    return {
      tasks,
      instructions,
      init,
      act,
      hit,
      tick,
      guide,
      hint,
      draw,
      busy: () => !!flight,
      key: (k) => {
        if (/^[1-4]$/.test(k)) act('box' + k)
      },
      words: () => guide(),
      prize: (x, y, tiny) => parcel(x, y + (tiny ? 48 : 74), 0, 1, tiny ? 0.49 : 0.77),
    }
  }

  function boat(x, y, s = 1, r = 0) {
    at(x, y, s, r, () => {
      path('M-60 -25L-53 -79L-31 -79L-24 -25Z', '#1e3554')
      rect(-55, -72, 24, 10, 0, '#ed6228', null)
      path('M-42 -18L-36 -57L36 -56L51 -20Z', paper)
      rect(-44, -61, 89, 10, 4, '#f9e2bf')
      for (const u of [-25, -3, 19]) rect(u, -46, 16, 15, 2, '#f6c448', ink, 3)
      path('M-85 -23 Q1 -10 90 -32 L57 19 L-65 19Z', '#eb631e')
      path('M-67 7 L62 4 L56 20 L-65 20Z', '#1c3553', ink, 3)
      for (let i = 0; i < 3; i++) oval(-43 + i * 33, -6, 6, 6, '#ffdd89', ink, 3)
      for (let i = 0; i < 3; i++)
        oval(
          -57 - 12 * i,
          -89 - 10 * i + 3 * Math.sin(clock * 3 + i),
          10 + i * 3,
          8 + i * 2,
          '#fff2cc',
          ink,
          3
        )
    })
  }
  function bulb(x, y, on, r = 23) {
    oval(x, y, r, r, on ? '#ffcb21' : '#263455', ink, 4)
    if (on) {
      oval(x - r * 0.29, y - r * 0.31, r * 0.21, r * 0.17, '#fff8b9')
      for (let i = 0; i < 8; i++)
        at(x, y, 1, (pi * i) / 4, () => rect(-2, -r - 10, 4, 6, 1, '#bf680f', null))
    } else rect(x - r * 0.39, y - 2.5, r * 0.78, 5, 2, '#abb3c4', null)
  }
  function signalRoom() {
    const tasks = [
      [
        'Welcome home!',
        'Two lights on told the ferry to come home.',
        'A pattern that means something is a code.',
      ],
      [
        'Message received!',
        'Even two dark lights can say “wait.”',
        'Each switch has two choices, on or off.',
      ],
      [
        'The boat heard you!',
        'Changing one switch can change the message.',
        'A tiny on or off choice is called a bit.',
      ],
      [
        'Lighthouse keeper!',
        'Two lights gave you four different messages.',
        'Computers use these two choices too. That’s binary!',
      ],
    ]
    const instructions = [
      'Match the message on Void’s chart.',
      'Tap a switch or lamp, then press SEND.',
      '1 and 2 flip lights. Enter sends. C asks for a clue.',
    ]
    const legend = ['WAIT', 'FOOD', 'HELP', 'HOME'],
      patterns = [
        [3, 0],
        [3, 0, 1, 2],
      ]
    let level, target, bits, flash, wrong, hintUntil
    function init(i, r) {
      level = i
      target = [3, 0, r % 2 ? 1 : 2, r % 2 ? 2 : 1][i]
      bits = [r % 2 ? 1 : 2, 3, 0, 3 - target][i]
      flash = 0
      wrong = false
      hintUntil = 0
    }
    function hit(x, y) {
      if (x < 488 && y > 194 && y < 875) return 'coach'
      if (x > 1090 && x < 1410 && y > 529 && y < 888) return 'send'
      if (y >= 410 && y < 920 && x >= 496 && x <= 1088) return x < 802 ? 'left' : 'right'
      if (x > 1020 && y > 90 && y < 405) return 'coach'
      if (y > 196 && y < 367 && x > 791 && x < 1020) return 'boat'
      return ''
    }
    const clue = () =>
      bits === target
        ? 'You matched it! Press SEND.'
        : (bits ^ target) & 2
        ? 'Flip the left switch.'
        : 'Flip the right switch.'
    function hint() {
      hintUntil = clock + 4
      tell(clue())
      chirp(410, 790)
    }
    function act(id) {
      notice = ''
      wrong = false
      hintUntil = 0
      if (id === 'left' || id === 'right') {
        const mask = id === 'left' ? 2 : 1
        bits ^= mask
        chirp(230, bits & mask ? 710 : 126, 0.13)
      } else if (id === 'send') {
        if (bits === target) {
          flash = 0.01
          chirp(380, 750, 0.32)
          chirp(170, 200, 0.44, 0.32)
        } else {
          wrong = true
          hintUntil = clock + 3.1
          chirp(324, 95, 0.3)
          tell('You sent ' + legend[bits] + '. ' + clue(), 5)
        }
      } else if (id === 'boat') tell('“Did somebody say sardines?”')
      live.textContent = words()
    }
    function tick(dt) {
      if (flash) {
        flash += dt
        if (flash > 1.45) {
          flash = 0
          win()
        }
      }
    }
    function guide() {
      if (flash) return 'Message sent! Watch the boat.'
      if (bits === target) return 'That matches ' + legend[target] + '! Press SEND.'
      return [
        'Flip a switch to call the boat HOME!',
        'Tell the boat to WAIT!',
        target === 1 ? 'Send FOOD to the crew!' : 'Send HELP to the crew!',
        target === 1 ? 'Send FOOD to the crew!' : 'Send HELP to the crew!',
      ][level]
    }
    function describe(n) {
      return 'Left ' + (n & 2 ? 'on' : 'off') + ', right ' + (n & 1 ? 'on' : 'off') + '.'
    }
    function words() {
      return (
        guide() + ' For ' + legend[target] + ', ' + describe(target) + ' Your lights. ' + describe(bits)
      )
    }
    function draw(hover) {
      const rows = patterns[level < 2 ? 0 : 1]
      rows.forEach((n, i) => {
        const y = rows.length === 2 ? 195 + i * 110 : 154 + i * 61
        if (n === target) rect(1051, y - 28, 346, 56, 8, '#ffd689', null)
        bulb(1093, y, n & 2, rows.length === 2 ? 26 : 18)
        bulb(1164, y, n & 1, rows.length === 2 ? 26 : 18)
        label(legend[n], 1295, y + 3, rows.length === 2 ? 53 : 40, ink, 168)
      })
      const f = clamp(flash / 1.42, 0, 1)
      boat(
        909 + (target === 3 ? 43 * f : 0),
        303 + 4 * Math.sin(clock * 3),
        0.89 + f * 0.26,
        Math.sin(clock * 2) * 0.04
      )
      if (flash) {
        if (target === 1) bakery.cookie(2, 900, 202 - 68 * Math.sin(f * pi), 0.59, f * 5)
        else if (target === 2)
          at(851, 198, 0.92, 0, () => {
            oval(0, 0, 44, 44, red, ink, 4)
            oval(0, 0, 24, 24, '#4666a0', ink, 4)
            for (let i = 0; i < 4; i++)
              at(0, 0, 1, (i * pi) / 2, () => rect(-9, -44, 18, 20, 1, paper, null))
          })
        else label(target === 3 ? 'HOME!' : 'WAIT!', 889, 188, 52, paper, 238, 'pixel')
      }
      for (const [i, x] of [661, 950].entries()) {
        const on = bits & (2 >> i)
        if (on) {
          oval(x, 560, 92, 94, '#ffb81d', ink, 5)
          oval(x - 8, 549, 81, 81, '#ffdc32')
          at(x, 560, 1, 0, () => path('M-60 -11 Q-53 -45 -21 -56', null, '#fff9bf', 14))
          for (let j = 0; j < 5; j++)
            at(x, 560, 1, (j - 2) * 0.6, () => rect(-5, -179, 10, 36, 4, '#ffe273', null))
        }
        const a = i ? 932 : 637,
          b = a + (on ? 15 : -11),
          y = on ? 684 : 854
        for (const [stroke, w] of [
          [ink, 29],
          ['#938886', 19],
          ['#e1ceaf', 8],
        ]) {
          c.beginPath()
          c.moveTo(a, 791)
          c.lineTo(b, y)
          paint(null, stroke, w)
        }
        oval(b, y, 34, 34, '#231f22', hover === (i ? 'right' : 'left') ? gold : ink, 5)
        oval(b - 12, y - 14, 10, 6, '#fffce5')
        if (hintUntil > clock && (target ^ bits) & (2 >> i)) arrow(x, 381)
      }
      if (bits === target && !flash) arrow(1247, 510)
      if (hover === 'send' || flash) oval(1241, 631, 68, 48, '#ffea7e35', gold, 4)
      if (wrong) label(legend[bits], 882, 208, 47, paper, 204, 'pixel')
      sparkle(684, 108, 0.6 + Math.sin(clock * 2) * 0.38)
    }
    return {
      tasks,
      instructions,
      init,
      guide,
      words,
      tick,
      draw,
      hit,
      act,
      hint,
      busy: () => !!flash,
      key: (k) => {
        if (k === '1' || k === '2') act(k === '1' ? 'left' : 'right')
        if (k === 'enter' || k === ' ') act('send')
      },
      prize: (x, y, tiny) => {
        for (const i of [0, 1])
          bulb(x + (i ? 1 : -1) * (tiny ? 35 : 79), y, (tiny ? 3 : target) & (2 >> i), tiny ? 25 : 55)
      },
    }
  }

  function wheelhouse() {
    const tasks = [
      ['Land ho!', 'Two different paths lead to the flag.', 'A path is a series of connected stops.'],
      ['Passenger aboard!', 'You stopped for a friend on the way.', 'A route can have more than one goal.'],
      [
        'Safe crossing!',
        'You found a way around a closed crossing.',
        'Stops and their connections form a graph.',
      ],
      [
        'Captain’s stamp!',
        'You visited both islands in three hops.',
        'A shortest path uses the fewest hops.',
      ],
    ]
    const instructions = [
      'Tap islands joined by dots. Finish at the flag.',
      'Tap the last stop to undo it. Press SAIL to try.',
      '1 tree   2 crab   3 flag   4 dock   Z undo   Enter sail',
    ]
    const points = [
      [336, 665],
      [794, 489],
      [792, 829],
      [1181, 648],
    ]
    const names = ['dock', 'tree', 'crab', 'flag']
    let level, route, passenger, closed, time, show, legs, reason, flash
    function init(i, r) {
      level = i
      passenger = r % 2 ? 1 : 2
      closed = r % 2 ? 2 : 1
      legs = [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
      ]
      if (i === 3) legs.push([1, 2])
      route = [0]
      time = 0
      show = 0
      reason = ''
      flash = 0
    }
    const shut = (a, b) => level === 2 && ((a === closed && b === 3) || (a === 3 && b === closed))
    const linked = (a, b) =>
      legs.some((pair) => pair.includes(a) && pair.includes(b) && a !== b) && !shut(a, b)
    const matches = () => {
      if (route.at(-1) !== 3) return 'end'
      if (level === 1 && !route.includes(passenger)) return 'friend'
      if (level === 3 && (!route.includes(1) || !route.includes(2))) return 'both'
      if (level === 3 && route.length > 4) return 'long'
      return ''
    }
    function hit(x, y) {
      if (x > 1121 && x < 1425 && y > 784 && y < 956) return 'sail'
      if (route.at(-1) === 3 && x > 1219 && x < 1323 && y > 689 && y <= 784) return 'sail'
      if (route.length > 1 && x > 342 && x < 590 && y > 837 && y < 954) return 'undo'
      if (y < 441 && y > 100 && x < 480) return 'coach'
      if (y < 345 && y > 75 && x > 1025) return 'gull'
      if (x < 149 && y > 740) return 'coach'
      const n = points.findIndex(([u, v]) => Math.abs(x - u) < 154 && y > v - 153 && y < v + 65)
      return n < 0 ? '' : 'isle' + n
    }
    function undo() {
      if (route.length > 1) route.pop()
      show = 0
      notice = ''
      chirp(390, 173)
    }
    function nextHop() {
      const queue = [route]
      while (queue.length) {
        const p = queue.shift()
        if (p.at(-1) === 3) {
          if (
            (level !== 1 || p.includes(passenger)) &&
            (level !== 3 || (p.includes(1) && p.includes(2) && p.length <= 4))
          )
            return p[route.length] ?? 'sail'
          continue
        }
        if (p.length < 6) for (let k = 0; k < 4; k++) if (linked(p.at(-1), k)) queue.push(p.concat(k))
      }
      return 'undo'
    }
    function hint() {
      const n = nextHop()
      show = clock + 4
      tell(
        n === 'undo'
          ? 'Tap Undo to try another route.'
          : n === 'sail'
          ? 'Ready, Captain! Press SAIL.'
          : 'Try the ' + names[n] + ' next.',
        4
      )
      chirp(340, 560)
    }
    function act(id) {
      if (id === 'gull') {
        tell('“Passenger? I’m the lunch crew.”')
        chirp(760, 220)
        return
      }
      if (id === 'undo') {
        undo()
        return
      }
      if (id === 'sail') {
        if (route.length === 1) {
          hint()
          return
        }
        time = 0.001
        show = 0
        notice = ''
        reason = matches()
        chirp(135, 157, 0.44)
        return
      }
      if (!id.startsWith('isle')) return
      const n = +id[4],
        last = route.at(-1)
      if (n === last && route.length > 1) {
        undo()
        return
      }
      if (last === 3 || route.length === 6) {
        tell('Press SAIL or undo the last hop.')
        return
      }
      if (!linked(last, n)) {
        tell(shut(last, n) ? 'That crossing is closed. Go around!' : 'Follow the dots from your last stop.')
        chirp(260, 110)
        return
      }
      route.push(n)
      show = 0
      notice = ''
      chirp(335 + route.length * 65, 790)
      live.textContent = words()
    }
    function tick(dt) {
      if (!time) return
      const t = time
      time += dt
      if (Math.floor(t / 0.74) !== Math.floor(time / 0.74)) chirp(380, 560)
      if (time < (route.length - 1) * 0.74 + 0.52) return
      time = 0
      if (!reason) {
        win()
        return
      }
      if (reason === 'end') {
        tell('Keep going! Add a hop to the flag.')
        if (route.length === 6) route.pop()
      } else {
        tell(
          {
            friend: 'We left our friend! Visit the ' + names[passenger] + ' first.',
            both: 'Stop at the tree AND the crab before the flag.',
            long: 'Try the shortcut between the islands!',
          }[reason],
          6
        )
        route = [0]
      }
      flash = clock + 2
      chirp(285, 111, 0.36)
    }
    function goal() {
      return [
        'Sail to the red flag!',
        'Visit the ' + names[passenger] + ', then the flag!',
        'Avoid the red X. Sail to the flag!',
        'Tree and crab, then flag. Only 3 hops!',
      ][level]
    }
    function guide() {
      if (time) return 'All aboard! Watch your ferry.'
      if (route.at(-1) === 3) return 'Press SAIL to test your route.'
      if (level === 0 && route.length === 1) return 'Tap the tree or crab to start your trip!'
      return goal()
    }
    function words() {
      return (
        goal() +
        ' Tap islands to connect them. Your route starts at the ' +
        route.map((n) => names[n]).join(', then the ') +
        '. ' +
        guide()
      )
    }
    function draw(hover) {
      const active = route.at(-1)
      const suggested = show > clock ? nextHop() : null
      const chosen = (a, b) =>
        route.some((n, i) => i > 0 && ((route[i - 1] === a && n === b) || (route[i - 1] === b && n === a)))
      for (const [a, b] of legs) {
        const [x, y] = points[a],
          [u, v] = points[b],
          chosenLeg = chosen(a, b)
        const k = a === 1 && b === 2 ? 0.25 : 0.29
        c.save()
        c.setLineDash([16, 19])
        c.beginPath()
        c.moveTo(x + (u - x) * k, y + (v - y) * k)
        c.lineTo(u - (u - x) * k, v - (v - y) * k)
        paint(null, chosenLeg ? '#df3f21' : '#1d3457', chosenLeg ? 12 : 9)
        c.restore()
        if (shut(a, b))
          at((x + u) / 2, (y + v) / 2, 1, 0, () => {
            oval(0, 0, 38, 38, paper, ink, 4)
            path('M-18 -18L18 18M18 -18L-18 18', null, red, 12)
          })
      }
      for (const [n, [x, y]] of points.entries()) {
        if (hover === 'isle' + n && !time) oval(x, y + 8, 135, 59, '#fff9a130', gold, 5)
        if (
          ((level === 1 && n === passenger) || (level === 3 && (n === 1 || n === 2))) &&
          !route.includes(n)
        )
          sparkle(x + 76, y - 85, 1.7 + 0.41 * Math.sin(clock * 5))
        if (n === suggested) arrow(x, y - 149)
      }
      if (!time) {
        for (let i = 1; i < route.length; i++) {
          const n = route[i],
            [x, y] = points[n]
          const u = x - 82 + route.slice(1, i).filter((v) => v === n).length * 51
          oval(u, y + 12, 26, 26, i === route.length - 1 ? gold : paper, ink, 4)
          label(String(i), u, y + 14, 34)
        }
      }
      let [x, y] = points[0]
      if (time) {
        const t = Math.min(time / 0.74, route.length - 1),
          i = Math.floor(t),
          f = t - i
        const [a, b] = points[route[i]],
          [u, v] = points[route[i + 1] ?? route[i]]
        x = a + (u - a) * f
        y = b + (v - b) * f
      }
      boat(x + 12, y - 25 + 4 * Math.sin(clock * 3), time ? 0.83 : 1, Math.sin(clock * 2) * 0.03)
      if (route.length > 1 && !time) {
        rect(359, 852, 211, 83, 13, hover === 'undo' || suggested === 'undo' ? gold : paper)
        label('Undo', 464, 895, 43)
      }
      if (!time && active === 3) arrow(1270, 736)
      if (hover === 'sail') rect(1142, 797, 253, 132, 24, '#ffee7728', gold, 5)
      at(781, 100, 1, -0.025, () => {
        rect(-288, -48, 576, 96, 10, paper)
        label(goal(), 0, 3, 39, red, 541)
      })
      if (flash > clock) sparkle(314, 573, 2)
    }
    return {
      tasks,
      instructions,
      init,
      hit,
      tick,
      hint,
      words,
      guide,
      act,
      draw,
      busy: () => !!time,
      key: (k) => {
        if (/^[1-4]$/.test(k)) act('isle' + (+k % 4))
        if (k === 'enter' || k === ' ') act('sail')
        if (k === 'z' || k === 'backspace') undo()
      },
      prize: (x, y, tiny) => boat(x, y + (tiny ? 24 : 42), tiny ? 0.78 : 1.3),
    }
  }
})()
