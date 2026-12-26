// Pip reads a list of directions. Cells are numbered from 0 to 8, left to right.
const lab = (() => {
  const moves = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] }
  const jobs = [
    {
      start: 3,
      apple: 5,
      title: 'Get the apple!',
      lesson: 'A list of steps is a program.',
      why: 'Pip followed your arrows in order.',
    },
    {
      start: 6,
      apple: 2,
      jam: 4,
      title: 'Go around the jam!',
      lesson: 'The order of steps matters.',
      why: 'You turned at the right time to miss the jam.',
    },
    {
      start: 3,
      apple: 2,
      code: ['right', 'down', 'right'],
      title: 'Oops! Fix my plan.',
      lesson: 'Fixing a mistake is called debugging.',
      why: 'You found a way to get Pip back on track.',
    },
    {
      start: 3,
      apple: 5,
      star: 7,
      jam: 4,
      title: 'Star first, then apple!',
      lesson: 'You split a big job into two little jobs.',
      why: 'First you got the star. Then you got the apple!',
    },
    {
      start: 2,
      apple: 6,
      star: 1,
      jam: 4,
      code: ['down', 'down', 'left', 'left'],
      title: 'Don’t skip the star!',
      lesson: 'You tested a plan and made it work.',
      why: 'That’s what programmers do!',
    },
  ]
  let number = 0,
    round = 0,
    earned = 0,
    job,
    list,
    index,
    cell,
    star,
    mode,
    timer,
    face,
    edit,
    hint,
    failed,
    visited = false,
    snail = 0
  const limit = 4
  const flip = (n) => (n == null ? undefined : n + 2 - 2 * (n % 3))
  function resetRun() {
    cell = job.start
    index = 0
    star = false
    mode = 'plan'
    timer = 0
    edit = -1
    hint = ''
    failed = ''
    face = job.apple % 3 < job.start % 3 ? -1 : 1
    notice = ''
  }
  function loadJob() {
    const j = jobs[number]
    job =
      round % 2
        ? { ...j, start: flip(j.start), apple: flip(j.apple), jam: flip(j.jam), star: flip(j.star) }
        : j
    list = (j.code || []).map((d) => (round % 2 ? { left: 'right', right: 'left' }[d] || d : d))
    resetRun()
    live.textContent = words()
  }
  function enter() {
    if (!visited) {
      visited = true
      loadJob()
    }
    if (earned === jobs.length) screen('labFinish')
    else if (mode === 'win') screen('labPass')
  }
  function nextJob() {
    if (modal === 'labFinish') {
      round++
      number = 0
      earned = 0
    } else number++
    screen()
    clearBurst()
    loadJob()
  }
  function move(n, d) {
    const [dx, dy] = moves[d],
      x = (n % 3) + dx,
      y = Math.floor(n / 3) + dy
    return x < 0 || x > 2 || y < 0 || y > 2 ? -1 : y * 3 + x
  }
  // Simulate the plan up to the pencil, separately from the moving robot.
  function trace(end = list.length) {
    const path = [job.start]
    for (const dir of list.slice(0, end)) {
      const n = move(path.at(-1), dir)
      if (n < 0 || n === job.jam) return { path, blocked: true }
      path.push(n)
    }
    return { path, blocked: false }
  }
  const cursor = () => trace(edit < 0 ? list.length : edit)
  const arrived = (path) => path.at(-1) === job.apple && (job.star == null || path.includes(job.star))
  const busy = () => ['play', 'single', 'bump', 'win'].includes(mode)
  function plan(d) {
    const { path, blocked } = cursor()
    if (edit < 0 && !blocked && arrived(path)) {
      tell('Plan ready! Press GO or tap Undo.')
      return
    }
    if (blocked || (edit < 0 && list.length === limit)) {
      tell('Tap a computer line to change it.')
      chirp(245, 145)
      return
    }
    if (move(path.at(-1), d) < 0) {
      tell('Oops! That’s off the paper.')
      chirp(210, 130)
      return
    }
    if (edit >= 0) list[edit] = d
    else list.push(d)
    resetRun()
    chirp(420 + list.length * 50, 860, 0.11)
    live.textContent = guide()
  }
  function undo() {
    if (!list.length) {
      tell('Tap an arrow to start a plan.')
      return
    }
    if (failed === 'star') list.length = 0
    else list.pop()
    resetRun()
    chirp(440, 225)
    live.textContent = guide()
  }
  function change(i) {
    if (i >= list.length) return
    const j = edit === i ? -1 : i
    resetRun()
    edit = j
    const route = cursor()
    if (route.blocked) edit = route.path.length - 1
    chirp(375, 585)
    live.textContent = guide()
  }
  function run(once) {
    if (!list.length) {
      help()
      return
    }
    if (mode !== 'pause') resetRun()
    mode = once ? 'single' : 'play'
    timer = 0
    notice = ''
    hint = ''
    chirp(270, 500, 0.12)
  }
  function won() {
    earned = number + 1
    mode = 'win'
    timer = 0
    chirp(510, 990, 0.25)
    chirp(710, 1220, 0.24, 0.18)
    burst(true)
  }
  function tick(dt) {
    if (!busy()) return
    timer += dt
    if (mode === 'win') {
      if (timer > 0.94) {
        screen(earned === jobs.length ? 'labFinish' : 'labPass')
        live.textContent = words()
      }
      return
    }
    if (mode === 'bump') {
      if (timer > 0.44) {
        mode = 'fix'
        timer = 0
        live.textContent = guide()
      }
      return
    }
    const dir = list[index],
      to = move(cell, dir)
    if (moves[dir][0]) face = moves[dir][0]
    if (timer < 0.62) return
    timer = 0
    if (to < 0 || to === job.jam) {
      mode = 'bump'
      failed = to < 0 ? 'edge' : 'jam'
      chirp(265, 62, 0.36)
      return
    }
    cell = to
    index++
    if (cell === job.star && !star) {
      star = true
      chirp(680, 1290, 0.28)
    } else chirp(310 + index * 70, 600 + index * 60, 0.12)
    if (index === list.length) {
      if (cell === job.apple && (job.star == null || star)) won()
      else {
        mode = 'fix'
        failed = cell === job.apple ? 'star' : 'short'
        chirp(350, 170, 0.3, 0.08)
      }
    } else if (mode === 'single') mode = 'pause'
    live.textContent = guide()
  }

  // Breadth first search on a nine-cell board. Show just the next useful move.
  function routeHint() {
    const { path, blocked } = cursor()
    if (blocked) return 'line' + (path.length - 1)
    const queue = [[path.at(-1), job.star == null || path.includes(job.star), []]]
    while (queue.length) {
      const [n, lit, steps] = queue.shift()
      if (n === job.apple && lit) return steps[0] || 'go'
      if (steps.length + path.length > limit) continue
      for (const d of Object.keys(moves)) {
        const dest = move(n, d)
        if (dest >= 0 && dest !== job.jam) queue.push([dest, lit || dest === job.star, [...steps, d]])
      }
    }
    return 'undo'
  }
  function help() {
    if (mode === 'pause') {
      tell('STEP moves once. GO does the rest.')
      return
    }
    if (edit < 0 && failed === 'short' && number === 2 && list.length === 3 && list[1] === 'down')
      hint = 'line1'
    else if (failed === 'star') hint = 'undo'
    else hint = routeHint()
    if (hint.startsWith('line')) tell('Tap line ' + (+hint.slice(4) + 1) + ' to change that arrow.', 6)
    else if (hint === 'go') tell('That looks good! Try GO.', 5)
    else if (hint === 'undo')
      tell(
        failed === 'star' ? 'Tap Clear. Head for the star first!' : 'Tap Undo to make room for a new step.',
        6
      )
    else tell('Try one square ' + hint + '.', 5)
    chirp(480, 780)
  }
  function guide() {
    if (edit >= 0) return 'Step ' + (edit + 1) + '   •   Tap a new arrow on the paper.'
    if (mode === 'win') return 'Crunch! Pip got the apple!'
    if (mode === 'play' || mode === 'single')
      return 'Step ' + (index + 1) + '   •   Move one square ' + list[index] + '.'
    if (mode === 'pause') return 'See where Pip stopped? Tap STEP again!'
    if (failed === 'edge' || failed === 'jam')
      return (
        (failed === 'jam' ? 'Sticky jam!' : 'Off the page!') + ' Tap line ' + (index + 1) + ' to fix it.'
      )
    if (failed === 'star') return 'No star! Tap Clear and try a new path.'
    if (failed === 'short' && number === 2 && list[1] === 'down')
      return 'Pip went down. Tap line 2 to fix it!'
    if (failed)
      return list.length === limit
        ? 'Missed it! Try Undo or change a line.'
        : 'Not there yet! Add a step or change a line.'
    if (!list.length)
      return number === 0 ? 'Tap the arrow toward the apple.' : 'Tap a square next to Pip to start.'
    if (number === 2 && list[1] === 'down') return 'Try STEP. Can you spot my mistake?'
    if (number === 4 && list.length === 4 && !trace().path.includes(job.star))
      return 'Will Pip get the star? Try GO to see.'
    if (trace().blocked) return 'Try GO. Watch for a bump!'
    if (arrived(trace().path)) return 'Now press GO to run your plan!'
    if (list.length === limit) return 'Plan full! Try GO or tap Undo.'
    return 'Tap the next arrow. Each arrow is one step.'
  }
  function words() {
    if (modal === 'labPass' || modal === 'labFinish') return 'You did it! ' + job.why + ' ' + job.lesson
    const planText = list.length ? ' Your arrows are ' + list.join(', ') + '. ' : ' '
    return 'Help Pip. ' + job.title + planText + (notice && until > clock ? notice : guide())
  }
  function status(hover) {
    if (hover === 'listen') return 'Read it to me'
    if (notice && until > clock) return notice
    if (hover === 'map') return 'Back to Town Square'
    if (hover === 'book' || hover === 'help') return barLabels[hover]
    if (hover === 'coach' || hover === 'hint') return 'Ask Mochi for a clue!'
    if (hover === 'undo')
      return failed === 'star' ? 'Clear this plan and start again.' : 'Take back the last arrow.'
    if (hover === 'snail') return 'Meet the speed coach'
    return guide()
  }
  const mid = (n) =>
    [
      [
        [300, 550],
        [510, 550],
        [716, 550],
      ],
      [
        [282, 681],
        [513, 681],
        [735, 681],
      ],
      [
        [255, 832],
        [515, 832],
        [760, 832],
      ],
    ][Math.floor(n / 3)][n % 3]
  function gridAt(x, y) {
    const row = y < 600 ? 0 : y < 763 ? 1 : 2
    if (y < 490 || y > 914 || x < 185 - (y - 490) * 0.19 || x > 812 + (y - 490) * 0.17) return -1
    return row * 3 + (x < 405 ? 0 : x < 610 + (y - 490) * 0.07 ? 1 : 2)
  }
  function hitTest(x, y) {
    if (busy()) return ''
    if (voice && Math.hypot(x - 882, y - 115) < 53) return 'listen'
    if (x < 425 && y > 165 && y < 490) return 'coach'
    if (x > 950 && x < 1130 && y > 538 && y < 684) return 'go'
    if (
      x > 990 &&
      x < 1100 &&
      y > 471 &&
      y <= 538 &&
      (hint === 'go' || (edit < 0 && arrived(cursor().path)))
    )
      return 'go'
    if (
      x > 1165 &&
      x < 1277 &&
      y > 477 &&
      y <= 546 &&
      (mode === 'pause' || (number === 2 && list[1] === 'down' && edit < 0))
    )
      return 'step'
    if (x >= 1130 && x < 1324 && y > 546 && y < 689) return 'step'
    if (x > 1119 && x < 1397 && y > 744 && y < 918) return 'undo'
    if (x > 923 && x < 1116 && y > 703 && y < 900) return 'snail'
    if (x > 1034 && x < 1337 && y > 235 && y < 460) {
      const i = Math.floor((y - 235) / 56)
      return i < list.length ? 'line' + i : ''
    }
    const n = gridAt(x, y)
    if (n !== -1) return 'tile' + n
    return ''
  }
  function actOn(id) {
    if (busy()) return
    if (id === 'coach' || id === 'hint') help()
    else if (id === 'go' || id === 'step') run(id === 'step')
    else if (id === 'undo') undo()
    else if (id === 'snail') {
      snail = clock + 1.1
      chirp(240, 980, 0.58)
      tell('Turbo has been training all three inches.')
    } else if (id.startsWith('line')) change(+id[4])
    else if (id.startsWith('tile')) {
      const n = +id[4],
        { path } = cursor()
      const dir = Object.keys(moves).find((d) => move(path.at(-1), d) === n)
      if (dir) plan(dir)
      else if (n === path.at(-1) && list.length) tell('Press GO to try the arrows you picked.')
      else {
        tell('One square at a time. Tap a yellow arrow.')
        chirp(290, 160)
      }
    }
  }
  function key(k) {
    if (busy()) return
    if (directions[k]) plan(directions[k])
    else if (k === 'enter' || k === 'g') run(false)
    else if (k === ' ' || k === '.') run(true)
    else if (k === 'backspace' || k === 'z') undo()
    else if (k === 'c') help()
    else if (/^[1-4]$/.test(k)) change(+k - 1)
  }

  function apple(x, y, s) {
    at(x, y, s, 0, () => {
      oval(0, 44, 58, 10, '#31334c99')
      path('M-1 -29 C-52 -58 -69 10 -25 42 Q-14 50 0 42 Q26 59 44 13 C60 -36 25 -47 -1 -29Z', '#ed4324')
      path('M-44 0 Q-18 47 43 -2 Q28 50 0 37 Q-23 52 -44 0', '#ba281b', null)
      path('M-11 -23 Q0 -18 9 -23 M0 -22 Q3 -51 -12 -58', null, ink, 6)
      path('M0 -39 Q18 -75 53 -60 Q31 -34 0 -39', '#87a722', ink, 4)
      path('M0 -39 L32 -55', null, ink, 3)
      oval(-27, -19, 8, 5, '#ffe5ac')
    })
  }
  function power(x, y, s) {
    at(x, y, s, Math.sin(clock * 3) * 0.12, () => {
      path('M0 -55 L17 -18 L55 -15 L26 11 L34 49 L0 29 L-34 49 L-26 11 L-55 -15 L-17 -18Z', gold)
      oval(-9, 0, 4, 8, ink)
      oval(9, 0, 4, 8, ink)
      path('M-5 12 Q0 18 5 12', null, ink, 3)
    })
    sparkle(x + 43, y - 33, s * (0.8 + 0.3 * Math.sin(clock * 5)))
  }
  function spill(x, y) {
    at(x, y, 1, 0, () => {
      path(
        'M-47 -18 C-35 -53 7 -19 22 -32 Q68 -40 54 -10 C105 -1 75 34 46 27 Q21 53 -3 29 C-43 43 -94 24 -64 6 Q-82 -22 -47 -18Z',
        '#b63165',
        ink,
        4
      )
      path('M-52 3 Q-23 34 74 7 Q69 27 41 22 Q13 46 -3 24 Q-57 33 -52 3', '#821e52', null)
      oval(-25, -13, 15, 6, '#ffa1c3')
      oval(64, -29, 7, 5, '#b63165', ink, 3)
      label('JAM', 0, 4, 38, 'white', 93, 'pixel')
    })
  }
  function pip(x, y, s, dir, spin = 0, tilt = 0, joy = false) {
    oval(x - 8, y + 48, 80 * s, 11 * s, '#25304599')
    at(x, y, s, tilt, () => {
      c.scale(dir, 1)
      path(
        'M-24 -34 C-46 -45 -14 -55 -23 -44 C-54 -44 -20 -69 -20 -57 C-50 -59 -32 -74 -20 -70 L-15 -86',
        null,
        ink,
        3
      )
      oval(-14, -87, 9, 9, joy ? '#8bdf5a' : '#ffb21a', ink, 4)
      path('M-65 -25 L-16 -42 L31 -30 L29 29 L-14 45 L-65 34Z', '#ffc21c')
      path('M-65 -25 L-15 -15 L31 -30 L-16 -42Z', '#ffde64', ink, 3)
      path('M-15 -15 L-15 44 L29 29 L31 -30Z', '#e89516', ink, 3)
      for (const i of [-57, -22]) for (const j of [-14, 15]) oval(i, j, 2.5, 3, ink)
      for (let i = 0; i < 6; i++) oval(32 + i * 6, -4, 5, 7, '#dd9020', ink, 2.5)
      path('M82 -17 C58 -41 47 22 83 7', null, ink, 14)
      path('M82 -17 C58 -41 47 22 83 7', null, '#aca396', 7)
      for (const a of [-60, 12]) {
        oval(a + 5, 32, 18, 20, '#443738', ink, 3)
        at(a, 32, 1, spin, () => {
          oval(0, 0, 17, 20, '#96897c', ink, 4)
          oval(0, 0, 6, 8, ink)
          oval(0, -13, 3, 3, '#eadcb9')
        })
      }
      for (const a of [0, 30]) {
        oval(a - 5, -46, 20, 17, '#948777', ink, 3)
        oval(a, -46, 16, 17, '#fff1d0', ink, 3)
        if (joy) at(a, -46, 1, 0, () => path('M-7 2 Q0 -10 8 2', null, ink, 4))
        else oval(a + 7, -46 + Math.sin(clock * 3) * 2, 7, 10, ink)
      }
    })
  }
  function glyph(dir, x, y, size, fill, edge) {
    at(x, y, size, { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[dir], () => {
      path('M-25 -9 L1 -9 L1 -23 L27 0 L1 23 L1 9 L-25 9Z', fill, edge, 3.8)
    })
  }
  function monitor(hover) {
    const mint = '#c3efa7'
    if (!list.length) {
      label('YOUR PLAN', 1186, 284, 49, mint, 244, 'pixel')
      label('Tap arrows', 1186, 361, 41, mint, 242, 'pixel')
      label('on the grid!', 1186, 408, 41, mint, 241, 'pixel')
    }
    list.forEach((d, i) => {
      const y = 264 + 56 * i
      const active = edit === i || (['play', 'single', 'bump', 'pause'].includes(mode) && i === index)
      const error =
        ((failed === 'jam' || failed === 'edge') && i === index) ||
        (failed === 'short' && number === 2 && list[1] === 'down' && i === 1)
      const lit = active || hover === 'line' + i || hint === 'line' + i || error
      if (lit) rect(1062, y - 24, 245, 49, 7, error ? '#ff9465' : gold, null)
      const col = lit ? '#102420' : i < index ? '#76b99c' : mint
      label(String(i + 1), 1090, y + 2, 45, col, 40, 'pixel')
      glyph(d, 1142, y, 0.69, col, null)
      label(d.toUpperCase(), 1182, y + 2, 43, col, 122, 'pixel', 'left')
    })
    if (mode === 'bump') label('!', 1310, 282, 50, '#ff8b62', 36, 'pixel')
  }
  function draw(hover) {
    // Lab note and clickable speaker.
    at(675, 111, 1, -0.034, () => {
      rect(-251, -74, 517, 141, 6, '#27202a66', null)
      rect(-258, -81, 517, 141, 6, paper)
      rect(-62, -95, 126, 27, 1, '#ecd196e8', null)
      label('MOCHI’S LAB    ' + (number + 1) + ' / ' + jobs.length, -13, -39, 41, red, 338, 'pixel')
      label(job.title, voice ? -42 : 0, 16, 42, ink, voice ? 376 : 466)
    })
    speaker(882, 115)
    monitor(hover)
    // Paper path and the next available moves.
    const pathInfo = cursor(),
      path = pathInfo.path
    const planning = !busy() && mode !== 'pause'
    if (planning) {
      for (let i = 1; i < path.length; i++) {
        const [x, y] = mid(path[i - 1]),
          [u, v] = mid(path[i])
        c.save()
        c.setLineDash([6, 15])
        pathLine(x, y, u, v, '#226b63', 9)
        c.restore()
        glyph(list[i - 1], (x + u) / 2, (y + v) / 2, 0.79, '#216b63', ink)
      }
    }
    if (job.jam != null) spill(...mid(job.jam))
    if (job.star != null && !star) power(...mid(job.star), 0.84)
    if (mode !== 'win') {
      const [x, y] = mid(job.apple)
      if (cell === job.apple) apple(x + 65, y - 22, 0.58)
      else apple(x, y + 3 * Math.sin(clock * 3), job.apple < 3 ? 0.83 : 0.99)
    }
    let [x, y] = mid(cell)
    let spin = 0,
      angle = 0,
      scale = 1
    if (mode === 'play' || mode === 'single' || mode === 'bump') {
      const n = move(cell, list[index]),
        crash = n < 0 || n === job.jam
      const [dx, dy] = moves[list[index]]
      const [u, v] = n < 0 ? [x + dx * 155, y + dy * 111] : mid(n)
      const f = mode === 'bump' ? 0 : clamp(timer / 0.59, 0, 1)
      const g = crash ? 0.46 * Math.sin(Math.PI * f) : f * f * (3 - 2 * f)
      x += (u - x) * g
      y += (v - y) * g
      spin = g * 7
      angle = mode === 'bump' ? Math.sin(timer * 32) * 0.17 : 0.055 * Math.sin(f * Math.PI)
    } else if (mode === 'win') {
      const lift = Math.sin(Math.min(timer / 0.72, 1) * Math.PI)
      y -= 42 * lift
      angle = 0.19 * Math.sin(timer * 14)
      apple(x + face * 70, y - 14, 0.58)
    }
    if (mode === 'plan' && edit >= 0) {
      ;[x, y] = mid(path.at(-1))
    }
    scale = clamp(0.72 + (y - 550) * 0.0008, 0.72, 0.98)
    pip(x, y + 8 + 1.4 * Math.sin(clock * 3), scale, face, spin, angle, mode === 'win')
    if (star) power(x - 55, y - 64, 0.34)
    if (planning && !pathInfo.blocked && (edit >= 0 || (!arrived(path) && list.length < limit))) {
      const origin = path.at(-1)
      for (const d of Object.keys(moves)) {
        const n = move(origin, d)
        if (n < 0) continue
        const [u, v] = mid(n)
        const bright = hint === d || (!hint && number === 0 && routeHint() === d)
        const shifted = [edit < 0 ? cell : origin, job.apple, job.star, job.jam].includes(n)
        const bx = u + (shifted ? 68 : 0),
          by = v + (shifted ? 21 : 0)
        const hot = hover === 'tile' + n
        const r = hot ? 37 : bright ? 35 + Math.sin(clock * 6) * 4 : 30
        if (bright) oval(bx, by, r + 7, r + 7, '#ffffd7', ink, 3)
        oval(bx, by + 4, r, r, '#914326', ink, 4)
        oval(bx, by, r, r, hot ? '#fff39d' : gold, ink, 4)
        glyph(d, bx, by, 0.82, ink, null)
      }
    }
    if (snail > clock) {
      const f = 1 - (snail - clock) / 1.1
      label('ZOOM!', 1021, 732 - 85 * f, 50, paper, 190, 'pixel')
      for (let i = 0; i < 3; i++) sparkle(1020 + i * 45, 797 - 106 * f, 1)
    }
    at(1244, 845, 1, 0.06, () => {
      rect(-105, -51, 215, 103, 17, '#5c2924')
      rect(
        -108,
        -58,
        215,
        103,
        17,
        hover === 'undo' || hint === 'undo' || failed === 'star' ? '#ffdd76' : paper
      )
      label(failed === 'star' ? 'Clear' : 'Undo', 21, -2, 42, ink, 127)
      glyph('left', -68, -5, 0.68, red, null)
    })
    const coach = hint === 'go' || (planning && arrived(path) && !pathInfo.blocked && edit < 0)
    if (coach) arrow(1045, 516)
    if (mode === 'pause' || (number === 2 && mode === 'plan' && list[1] === 'down' && edit < 0))
      arrow(1221, 527)
    if (hover === 'go' || hover === 'step') {
      const go = hover === 'go'
      at(go ? 1046 : 1220, go ? 603 : 621, 1, 0.117, () =>
        rect(-68, -47, 136, 92, 17, '#ffed7033', '#ffdf68', 5)
      )
    }
  }
  function pathLine(x, y, u, v, color, width) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    paint(null, color, width)
  }
  function result(head, line) {
    const done = modal === 'labFinish'
    speaker(305, 266)
    head(done ? 'Robot Lab stamp earned!' : 'Apple delivered!')
    pip(576, 443, 1.2, 1, 0, 0, true)
    apple(740, 440, 1.23)
    if (job.star != null) power(898, 433, 1.08)
    line(job.why, 568, 40)
    line(job.lesson, 650, 43)
    if (done) {
      button('Town Square', 494, 400, 'home')
      button('Play again', 952, 400, 'next')
    } else button('Next job', 724, 482, 'next')
  }
  return {
    enter,
    nextJob,
    tick,
    portrait() {
      pip(-8, -17, 0.78, 1)
    },
    hitTest,
    actOn,
    key,
    draw,
    status,
    words,
    result,
    busy,
    get progress() {
      return earned
    },
    get total() {
      return jobs.length
    },
  }
})()
