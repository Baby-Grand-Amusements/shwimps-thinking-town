// Pinecone National Park. The district manager handles travel, stamps and replays.
function createPark(win) {
  const stops = [
    { id: 'ranger', name: 'Ranger Station', friend: 'Fern', key: '1', color: '#266745' },
    { id: 'lockers', name: 'Lost & Found', friend: 'Beans', key: '2', color: '#99401e' },
    { id: 'mill', name: 'Beaver Mill', friend: 'Chip', key: '3', color: '#245b90' },
  ]
  const spots = {
    town: [0, 760, 298, 958, 'Return to Town Square', 342, 884],
    fall: [912, 131, 1005, 413, 'Listen to the waterfall', 871, 607],
    pack: [548, 366, 654, 481, 'Look in the backpack', 666, 549],
    nut: [1093, 619, 1326, 796, 'Meet the snack patrol', 988, 801],
    cap: [1189, 832, 1438, 982, 'Play a mushroom', 1054, 902],
    ranger: [0, 29, 493, 731, 'Look for wildlife with Fern', 380, 769],
    lockers: [495, 131, 909, 495, 'Find lost things with Beans', 725, 482],
    mill: [945, 92, 1447, 575, 'Build a tree with Chip', 983, 608],
  }
  const found = new Set()
  let effect = '',
    began = -10,
    notes = 0
  function sign() {
    at(1298, 633, 1, -0.075, () => {
      rect(-43, 12, 32, 130, 2, '#a26333')
      path('M-140 -49 L80 -50 L80 -71 L144 0 L80 71 L80 48 L-138 46Z', '#235643')
      path('M-102 -34 L-126 3 L-116 3 L-132 24 L-76 24 L-90 3 L-80 3Z', '#afcb60', ink, 3)
      label('PARK', -2, 2, 48, paper, 144)
      oval(96, 0, 5, 5, '#b8824e')
    })
  }
  function discover(id) {
    found.add(id)
    effect = id
    began = clock
    if (id === 'cap') cartoon('cap', [392, 523, 659, 784][notes++ % 4])
    else cartoon({ fall: 'meow', pack: 'duck', nut: 'nut' }[id])
    tell(
      {
        fall: 'An echo! “Meow… eow… ow…”',
        pack: 'A snack! Wait. That’s a rubber duck.',
        cap: 'A musical mushroom! Tap it again.',
        nut: '“For one acorn, I’ll guard your lunch.”',
      }[id]
    )
  }
  function draw(progress) {
    for (let j = 0; j < 7; j++)
      sparkle(
        [939, 963, 955, 1300, 1218, 1364, 1050][j],
        [234, 315, 378, 546, 520, 592, 803][j],
        0.55 * Math.max(0, Math.sin(clock * 3 + j * 1.6))
      )
    const f = (clock - began) / 2
    if (f < 1) {
      if (effect === 'pack') toy(['yellow', 'duck'], 607, 390 - 166 * Math.sin(f * pi), 0.66, -0.26)
      if (effect === 'nut')
        at(1179, 594 - 50 * f, 0.97, 0.09, () => {
          rect(-103, -37, 206, 74, 23, paper)
          label('CRUNCH!', 0, 2, 37, red)
        })
      if (effect === 'fall')
        for (let i = 0; i < 3; i++) label('MEOW', 935 + 15 * i, 269 + 60 * i - 144 * f, 48 - 7 * i, ink)
      if (effect === 'cap')
        for (let i = 0; i < 4; i++)
          at(1280 + 92 * Math.sin(f * 4 + i), 879 - 218 * f - 31 * i, 1, 0.16, () => {
            oval(0, 0, 16, 11, [red, teal, gold, ink][i], ink)
            path('M14 0V-46L30 -36', null, ink, 6)
          })
    }
    drawCat()
    if (!cat.walking) {
      if (!progress.ranger.level) arrow(288, 437)
      if (!progress.lockers.level) arrow(728, 270)
      if (!progress.mill.level) arrow(1142, 341)
    }
  }
  function plaque(x, y, w, h, text, hot = false, bg = '#ffe9ad', size = 40) {
    rect(x - w / 2 + 3, y - h / 2 + 7, w, h, 12, '#543224')
    rect(x - w / 2, y - h / 2, w, h, 12, hot ? gold : bg)
    if (text) label(text, x, y + 2, size, ink, w - 28)
  }
  function line(x, y, X, Y, color, width) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(X, Y)
    paint(null, color, width)
  }
  function starHint(x, y, w, h) {
    rect(x - w / 2, y - h / 2, w, h, 16, null, '#ffde3e', 9)
    sparkle(x + w / 2 - 10, y - h / 2 + 12, 1 + 0.4 * Math.sin(clock * 6))
  }

  // The two visible traits form a complete two-question identification key.
  function portrait(id, x, y, s) {
    at(x, y, s, 0, () => {
      const fox = id === 0,
        owl = id === 1,
        duck = id === 2,
        hare = id === 3
      const fur = ['#e7762c', '#99603c', '#fbd852', '#beb4aa'][id]
      if (fox) path('M-64 -10L-72 -78L-16 -46H16L72 -78L64 -10Z', fur)
      if (hare)
        for (const d of [-1, 1])
          at(d * 27, -48, 1, d * 0.22, () => {
            oval(0, 0, 17, 53, fur, ink, 5)
            oval(0, -7, 8, 35, '#fa9e90')
          })
      if (owl) path('M-62 -21L-74 -65L0 -35L74 -65L62 -21Z', fur)
      oval(0, 1, duck ? 56 : 65, 54, fur, ink, 5)
      if (!owl && !duck) {
        path('M-62 4Q-14 6 0 27Q16 5 62 4Q52 54 0 54Q-52 54 -62 4Z', '#fff1cf', null)
        path('M-14 15Q0 9 14 15Q0 38 -14 15', hare ? '#ec8d80' : ink, ink, 3)
        path('M-16 31 Q-8 39 0 27 Q8 39 16 31', null, ink, 3)
      }
      for (const d of [-1, 1]) {
        const ex = d * (owl ? 28 : 21)
        oval(ex, -9, owl ? 28 : 18, owl ? 32 : 21, '#fff7dd', ink, 4)
        oval(ex - d * 5, -7, owl ? 12 : 6, owl ? 14 : 9, ink)
        oval(ex - d * 5 - 2, -11, 3, 3, 'white')
      }
      if (owl) path('M-12 16L0 7L12 16L0 35Z', '#f39324', ink, 4)
      if (duck)
        path('M-32 18 Q-19 8 0 13 Q21 6 38 17 Q46 26 22 30 Q0 53 -26 30Q-42 27 -32 18Z', '#ff8829', ink, 4)
      if (fox || duck) scarf(0, 55, 0.98)
    })
  }
  function scarf(x, y, s) {
    at(x, y, s, 0, () => {
      path('M21 0L46 2L73 29L44 36Z', '#e94930', ink, 4)
      path('M-53 -14Q0 1 53 -14L50 9Q0 27 -51 9Z', '#e94930', ink, 5)
      path('M-30 -4L-29 9 M30 -4L28 9 M42 24L57 18', null, '#ffcd58', 5)
    })
  }
  function feather(x, y, s) {
    at(x, y, s, 0.15, () => {
      path('M-26 30Q-39 -44 30 -47Q37 -19 24 -9L9 -4L22 -2Q13 24 -26 30Z', '#80d0dc')
      path('M-40 44L13 -25', null, ink, 5)
    })
  }
  function bearSuit(x, y, s) {
    at(x, y, s, 0, () => {
      for (const d of [-1, 1]) {
        oval(d * 49, -54, 24, 22, '#915338', ink, 5)
        oval(d * 49, -54, 12, 12, '#e2a472')
      }
      oval(0, -6, 73, 75, '#815035', ink, 5)
      oval(0, -50, 21, 14, '#f1c588', ink, 3)
      oval(0, -56, 10, 6, ink)
      for (const d of [-1, 1]) oval(d * 26, -57, 4, 6, ink)
      path('M-52 23L-60 -31L-24 -16Q0 -23 24 -16L60 -31L52 23Q0 83 -52 23Z', '#ca743d')
      for (const d of [-1, 1])
        at(d * 22, 9, 1, d * 0.28, () => {
          oval(0, 0, 21, 13, paper, ink, 3)
          oval(-9, 2, 7, 10, '#538131', ink, 2)
          oval(-9, 2, 2, 7, ink)
          line(-20, -6, 18, -6, ink, 4)
        })
      path('M-37 26Q0 15 37 26Q0 64 -37 26', '#fff2d2', null)
      path('M-8 21L8 21L0 28Z', '#fd927b', ink, 3)
      path('M0 29Q5 39 17 27M-28 24L-80 13M28 24L80 13M-28 27L-76 36M28 27L76 36', null, ink, 3)
    })
  }
  function rangerStation() {
    const tasks = [
      ['Sharp eyes!', 'Only one animal had the right clue.', 'A yes or a no can rule out a whole group.'],
      ['Mystery solved!', 'Each question left fewer animals.', 'The answer tells you which way to go.'],
      [
        'Wildlife detective!',
        'You followed the clues in your own order.',
        'Different questions can lead to the same animal.',
      ],
      [
        'Junior ranger!',
        'Every animal has its own path of answers.',
        'Your branching guide is called a decision tree.',
      ],
    ]
    const instructions = [
      'Ask Fern about feathers or a scarf.',
      'Tap the picture that fits every clue.',
      '1 or 2 asks. Enter picks the last picture. C gives a clue.',
    ]
    const names = ['Fox', 'Owl', 'Duck', 'Rabbit'],
      qs = ['Feathers?', 'Scarf?'],
      has = (id, q) => (q === 0 ? id === 1 || id === 2 : id === 0 || id === 2)
    let level, animals, target, asked, root, branches, delay, pulse, bad
    function init(i, r) {
      level = i
      animals = i === 0 ? [0, 1] : [0, 1, 2, 3]
      target = i === 0 ? (r + 1) % 2 : (r + [0, 2, 3, 0][i]) % 4
      names[3] = i === 2 ? 'Bear?' : 'Rabbit'
      tasks[2][1] =
        i === 2 && target === 3
          ? 'Shwimp! We can see your whiskers.'
          : 'You followed the clues in your own order.'
      asked = []
      root = -1
      branches = []
      delay = 0
      pulse = 0
      bad = -1
    }
    const fits = (id) => asked.every((q) => has(id, q) === has(target, q))
    const left = () => animals.filter(fits)
    const center = (i) => (animals.length === 2 ? 713 + 390 * i : 570 + 225 * i)
    function guide() {
      if (level === 3)
        return root < 0
          ? 'Pick a question to split the animals!'
          : branches.length === 2
          ? 'Four animals, four different paths!'
          : 'Which question splits the glowing pair?'
      if (left().length === 1) return 'Tap the animal that fits the clues!'
      return asked.length
        ? 'Ask about the other clue!'
        : !level
        ? 'Tap Feathers to ask Fern!'
        : 'Tap a question to ask Fern!'
    }
    function hint() {
      pulse = clock + 4
      if (level === 3)
        tell(root < 0 ? 'Either question makes two groups.' : 'Try the other question for this pair.')
      else if (left().length === 1)
        tell(
          level === 2 && target === 3
            ? 'Look for a bear with whiskers!'
            : 'Look at the ' + names[target].toLowerCase() + '!'
        )
      else tell('Ask about ' + (asked.includes(0) ? 'a scarf.' : 'feathers.'))
      chirp(390, 720)
    }
    function act(id) {
      if (!id) return
      notice = ''
      pulse = 0
      bad = -1
      if (id.startsWith('ask')) {
        const q = +id[3]
        if (!level && q === 1) return
        if (level === 3) {
          if (root < 0) root = q
          else if (root === q) {
            hint()
            tell('They match on that clue. Try another!')
            return
          } else {
            branches.push(q)
            if (branches.length === 2) delay = 1.65
          }
        } else {
          if (asked.includes(q)) {
            hint()
            return
          }
          asked.push(q)
        }
        chirp(440, 811, 0.15)
        live.textContent = words()
      } else if (id.startsWith('pic') && level !== 3) {
        const n = +id[3]
        if (n >= animals.length) return
        if (left().length === 1 && fits(n)) {
          delay = 0.75
          chirp(700, 1050)
          return
        }
        bad = n
        pulse = clock + 0.6
        chirp(320, 170, 0.16)
        tell(!fits(n) ? 'That one doesn’t fit. Check the clues!' : 'More than one fits. Ask Fern first!')
      }
    }
    function hit(x, y) {
      if (x < 400 && y > 210) return 'coach'
      if (y > 679 && y < 844) {
        if (!level) return Math.abs(x - 907) <= 220 ? 'ask0' : ''
        if (Math.abs(x - 690) < 216) return 'ask0'
        if (Math.abs(x - 1125) < 216) return 'ask1'
      }
      if (level !== 3 && Math.abs(y - 453) < (level ? 158 : 200)) {
        const n = animals.findIndex((_, i) => Math.abs(center(i) - x) < (level ? 109 : 146))
        if (n >= 0) return 'pic' + n
      }
      return ''
    }
    function card(n, x, y, s, hot, dim) {
      at(x, y - (hot ? 9 : 0), s, n % 2 ? 0.022 : -0.022, () => {
        rect(-95, -129, 200, 275, 6, '#573118')
        rect(-100, -135, 200, 275, 6, hot ? gold : paper)
        rect(-89, -124, 178, 200, 3, ['#a4dadd', '#b7d184', '#9bd2ad', '#ecb27d'][n], ink, 3)
        if (level === 2 && n === 3) bearSuit(0, -18, 1.02)
        else portrait(n, 0, -18, 1.02)
        label(names[n], 0, 108, 37, ink, 174)
        oval(0, -128, 11, 11, red, ink, 3)
        if (dim) {
          rect(-100, -135, 200, 275, 6, '#382d28aa', null)
          path('M-58 -81L55 44M-58 44L55 -81', null, paper, 12)
        }
      })
    }
    function tree() {
      if (root < 0) {
        animals.forEach((n, i) => card(n, center(i), 435, 0.97, false, false))
        return
      }
      for (let side = 0; side < 2; side++) {
        const x = 675 + 465 * side,
          split = side < branches.length
        const pair = animals.filter((n) => has(n, root) === (side === 0))
        if (split) pair.sort((a, b) => Number(has(b, branches[side])) - Number(has(a, branches[side])))
        line(906, 160, x, 293, ink, 7)
        plaque((x + 906) / 2, 226, 109, 52, side ? 'No' : 'Yes', false, paper, 30)
        if (split)
          for (let j = 0; j < 2; j++) {
            line(x, 317, x + (j ? 106 : -106), 428, ink, 6)
            plaque(x + (j ? 81 : -81), 385, 101, 46, j ? 'No' : 'Yes', false, paper, 30)
          }
        plaque(
          x,
          313,
          363,
          76,
          split ? qs[branches[side]] : side === branches.length ? 'Pick a clue!' : '?',
          side === branches.length,
          paper,
          36
        )
        pair.forEach((n, i) => card(n, x + (i ? 106 : -106), 535, 0.81, false, false))
        if (side === branches.length) starHint(x, 536, 409, 250)
      }
      plaque(906, 150, 368, 75, qs[root], false, paper)
    }
    function words() {
      if (level === 3)
        return (
          guide() +
          (root < 0
            ? ''
            : ' First question. ' +
              qs[root] +
              ' Now split the ' +
              (branches.length ? 'no' : 'yes') +
              ' group.')
        )
      return (
        guide() +
        ' ' +
        asked.map((q) => qs[q] + (has(target, q) ? ' Yes.' : ' No.')).join(' ') +
        ' Still possible. ' +
        left()
          .map((n) => names[n])
          .join(', ') +
        '.'
      )
    }
    function draw(hover) {
      if (level === 3 && root >= 0) tree()
      else {
        if (!asked.length)
          plaque(
            906,
            192,
            816,
            99,
            [
              'Who sneaked into the picnic?',
              'Who swiped the sandwiches?',
              'Who hid in the honey pot?',
              'Make a guide for all four animals!',
            ][level],
            false,
            paper,
            43
          )
        else
          asked.forEach((q, i) =>
            plaque(
              688 + i * 440,
              191,
              412,
              103,
              qs[q] + (has(target, q) ? '  Yes!' : '  No!'),
              false,
              '#fff5cf',
              40
            )
          )
        animals.forEach((n, i) => {
          const shake = bad === n && pulse > clock ? Math.sin(clock * 42) * 8 : 0
          card(
            n,
            center(i) + shake,
            453,
            level === 0 ? 1.29 : 1,
            hover === 'pic' + n || (!!delay && n === target),
            !fits(n)
          )
          if (pulse > clock && left().length === 1 && n === target)
            starHint(center(i), 454, level === 0 ? 282 : 212, level === 0 ? 380 : 290)
        })
      }
      const options = level ? [0, 1] : [0]
      for (const q of options) {
        const x = !level ? 907 : 690 + 435 * q,
          y = 759,
          used = asked.includes(q)
        const active = hover === 'ask' + q || (pulse > clock && !used && root !== q && left().length > 1)
        plaque(x, y, 401, 120, '', active, used ? '#c8b89f' : '#ffe9ad')
        if (q) scarf(x - 124, y, 0.77)
        else feather(x - 122, y, 0.95)
        label(qs[q], x + 40, y, 41, ink, 260)
        if (used) label('✓', x + 171, y - 36, 32, teal)
      }
    }
    return {
      tasks,
      instructions,
      init,
      hit,
      act,
      draw,
      words,
      guide,
      hint,
      tick(dt) {
        if (delay && (delay = Math.max(0, delay - dt)) === 0) win()
      },
      busy: () => delay > 0,
      key(k) {
        if (k === '1' || k === '2') act('ask' + (+k - 1))
        else if (k === 'enter' && level !== 3 && left().length === 1) act('pic' + target)
      },
      prize: (x, y, tiny) =>
        !tiny && level === 2 && target === 3
          ? bearSuit(x, y, 1.2)
          : portrait(tiny ? 1 : target, x, y, tiny ? 0.72 : 1.05),
    }
  }

  function lostAndFound() {
    const tasks = [
      [
        'There it is!',
        'A clue can rule out lots of doors at once.',
        'Keep only the doors that could still be right.',
      ],
      [
        'Key detective!',
        'The middle door can rule out half at once.',
        'Look in the middle of what’s left next.',
      ],
      [
        'Another happy camper!',
        'Each clue shrinks the line of doors.',
        'Checking the middle each time is binary search.',
      ],
      ['Keeper of the keys!', '', 'With 31 doors, the middle trick takes at most 5 tries.'],
    ]
    const instructions = [
      'Tap a locker. Follow the number clue.',
      'Try the middle of the bright doors each time.',
      'Arrows pick a door. Enter opens it. C points to the middle.',
    ]
    let level, target, total, lo, hi, tries, picked, cursor, flash, opened, delay, clue, item
    const mid = () => Math.floor((lo + hi) / 2)
    function init(i, r) {
      level = i
      total = [3, 7, 15, 31][i]
      target = [
        [3, 5, 3, 25],
        [1, 3, 13, 7],
        [3, 7, 11, 21],
      ][r % 3][i]
      item = (r + i) % 4
      lo = 1
      hi = total
      tries = 0
      picked = 0
      cursor = 0
      flash = 0
      opened = -3
      delay = 0
      clue = ''
      if (!level) flash = clock + 8
    }
    const objects = ['duck', 'ball', 'acorn', 'scarf']
    function object(i, x, y, s) {
      if (i < 2) toy(i ? ['red', 'ball'] : ['yellow', 'duck'], x, y, s)
      else if (i === 2)
        at(x, y, s, 0.32, () => {
          path('M-36 -11Q-45 34 0 56Q43 31 36 -11Z', '#f4a533')
          path('M-44 -5Q-44 -49 0 -44Q45 -44 44 -5Q0 2 -44 -5Z', '#955032')
          path('M0 -45Q-3 -57 8 -63', null, ink, 8)
          oval(-16, 15, 6, 10, '#ffdf84')
        })
      else scarf(x, y, s)
    }
    function slot(n) {
      const cols = [3, 7, 5, 8][level],
        rows = Math.ceil(total / cols),
        w = 909 / cols,
        h = Math.min(307, 514 / rows)
      const x = 915 + (((n - 1) % cols) - (cols - 1) / 2) * w,
        y = 537 + (Math.floor((n - 1) / cols) - (rows - 1) / 2) * h
      return { x, y, w: w - 12, h: h - 13 }
    }
    function hit(x, y) {
      if (x < 410 && y > 221) return 'coach'
      for (let n = 1; n <= total; n++) {
        const a = slot(n)
        if (Math.abs(x - a.x) <= a.w / 2 + 5 && Math.abs(y - a.y) <= a.h / 2 + 5) return 'key' + n
      }
      return ''
    }
    function hint() {
      flash = clock + 4
      tell(lo === hi ? 'Only door ' + lo + ' is left!' : 'Try ' + mid() + '. It’s in the middle.', 4)
      chirp(388, 645, 0.18)
    }
    function guide() {
      if (delay) return 'Found the ' + objects[item] + '!'
      if (lo === hi) return 'Only one bright door left. Open it!'
      if (!tries)
        return [
          'Tap door 2. Is it in there?',
          'Try the middle door first!',
          'Which door splits the group in half?',
          'Try the middle trick on 31 lockers!',
        ][level]
      return 'Tap the middle of the bright doors!'
    }
    function words() {
      return (
        'Find the ' +
        objects[item] +
        '. ' +
        clue +
        ' Doors ' +
        lo +
        ' to ' +
        hi +
        ' are still possible. ' +
        guide()
      )
    }
    function act(id) {
      if (!id.startsWith('key')) return
      const n = +id.slice(3)
      if (n < lo || n > hi) {
        tell('Those are ruled out! Look for bright doors.')
        chirp(210, 156)
        return
      }
      cursor = 0
      flash = 0
      notice = ''
      picked = n
      tries++
      opened = clock
      if (n === target) {
        delay = 1.25
        clue = 'Found it!'
        tasks[3][1] = 'You found it in ' + tries + (tries === 1 ? ' try' : ' tries') + ' among 31 doors!'
        chirp(462, 880, 0.26)
        chirp(700, 1150, 0.17, 0.23)
      } else {
        if (n < target) {
          lo = n + 1
          clue = 'Bigger than ' + n + '!'
        } else {
          hi = n - 1
          clue = 'Smaller than ' + n + '!'
        }
        if (level === 0 || lo === hi) flash = clock + 4
        chirp(240, 136, 0.13)
        chirp(398, n < target ? 757 : 261, 0.2, 0.18)
      }
      live.textContent = words()
    }
    function draw(hover) {
      plaque(915, 198, 836, 111, '', false, paper)
      object(item, 590, 195, 0.73)
      label(clue || 'Find the lost ' + objects[item] + '!', 947, 202, 53, teal, 584)
      for (let n = 1; n <= total; n++) {
        const { x, y, w, h } = slot(n),
          bright = n >= lo && n <= hi
        const hot = hover === 'key' + n || cursor === n
        const q = clamp((clock - opened) * 4, 0, 1)
        const open = picked === n && delay > 0
        const wiggle = picked === n && !open ? Math.sin(q * 4 * pi) * 8 : 0
        at(x + wiggle, y - (hot && bright ? 4 : 0), 1, 0, () => {
          const a = -w / 2,
            b = -h / 2
          rect(a + 4, b + 6, w, h, 8, '#142323')
          rect(a, b, w, h, 8, open ? '#142b37' : !bright ? '#386461' : hot ? '#ffde60' : '#58cabc')
          if (open) {
            object(item, 0, -q * 7, Math.min(1.8, w / 125, h / 125) * (0.1 + 0.89 * q))
            sparkle(w * 0.32, -h * 0.32, 0.95)
          } else {
            if (bright) {
              path('M' + (a + 6) + ' ' + (-b - 7) + 'v-' + (h - 14) + 'h' + (w - 13), null, '#fff9bf99', 5)
              for (let j = 0; j < 2; j++)
                line(-w * 0.24, b + 13 + j * 9, w * 0.24, b + 13 + j * 9, '#245558', 4)
              rect(-w * 0.33, -Math.min(h * 0.22, 47), w * 0.66, Math.min(h * 0.44, 94), 8, paper, ink, 3)
              oval(0, -b - 15, 9, 9, gold, ink, 3)
              if (h > 153) line(0, -b - 15, 0, -b - 37, ink, 5)
            }
            label(String(n), 0, 2, Math.min(86, h * 0.41, w * 0.51), bright ? ink : '#b6d1c2', w * 0.59)
          }
          if (flash > clock && n === mid() && !delay) starHint(0, 0, w + 4, h + 3)
        })
      }
      if (level === 0 && !tries) arrow(slot(2).x, 334)
      label(
        delay
          ? 'Found in ' + tries + (tries === 1 ? ' try!' : ' tries!')
          : 'Doors ' + lo + ' to ' + hi + '    •    ' + (hi - lo + 1) + ' left     •    Tries ' + tries,
        919,
        860,
        40,
        '#fff4cd',
        846
      )
    }
    function key(k) {
      const step = {
        arrowleft: -1,
        arrowright: 1,
        arrowup: -[3, 7, 5, 8][level],
        arrowdown: [3, 7, 5, 8][level],
      }[k]
      if (step) {
        cursor = cursor ? clamp(cursor + step, 1, total) : mid()
        tell('Try door ' + cursor + '? Press Enter.', 2)
      }
      if (k === 'enter' || k === ' ') act('key' + (cursor || mid()))
      if (/^[1-9]$/.test(k) && +k <= total) act('key' + k)
    }
    return {
      tasks,
      instructions,
      init,
      hit,
      act,
      draw,
      guide,
      words,
      key,
      hint,
      tick(dt) {
        if (delay && (delay = Math.max(0, delay - dt)) === 0) win()
      },
      busy: () => delay > 0,
      prize: (x, y, tiny) => object(tiny ? 2 : item, x, y, tiny ? 0.81 : 1.45),
    }
  }

  function beaverMill() {
    const tasks = [
      ['A tiny tree!', 'One bud split into two smaller branches.', 'Each branch gets its own bud.'],
      ['Twice as leafy!', 'Each new branch followed the same rule.', 'A little tree can grow at each tip.'],
      ['Tree machine!', 'Each branch grows smaller trees the same way.', 'That trick is called recursion.'],
      [
        'Master builder!',
        'Your tree knew when to stop splitting.',
        'The stopping rule is called a base case.',
      ],
    ]
    const instructions = [
      'Match the tree on Chip’s plan.',
      'Tap buds first. Later choose when to stop and grow.',
      '1–3 picks a bud or depth. F changes forks. Enter grows.',
    ]
    let level, depth, forks, needDepth, needForks, split, buds, time, glow, done, report
    const count = () => needForks ** needDepth
    function init(i, r) {
      level = i
      needDepth = [1, 2, r % 2 ? 2 : 3, r % 2 ? 3 : 2][i]
      needForks = i === 3 && r % 2 === 0 ? 3 : 2
      forks = i === 3 && r % 2 ? 3 : 2
      depth = i === 3 ? 0 : 1
      split = new Set(i === 1 ? ['r'] : [])
      time = 0
      glow = 0
      done = false
      report = ''
      // Manual rounds start with either one tip or a pair. Keep their keys
      // stable even when the second tap arrives before another frame.
      const rootY = trunk.base - trunk.rise * 0.77
      buds =
        i === 0
          ? [{ key: 'r', x: trunk.x, y: rootY }]
          : i === 1
          ? [-1, 1].map((side, j) => ({
              key: 'r' + j,
              x: trunk.x + (side * trunk.width) / 4,
              y: rootY - trunk.rise,
            }))
          : []
    }
    const trunk = { x: 1094, base: 702, width: 553, rise: 146 }
    function leaf(x, y, s, tone = 0) {
      at(x, y, s, 0.2 * Math.sin(x * 4), () => {
        path('M0 19Q-42 0 0 -45Q44 0 0 19Z', ['#95c845', '#dbed52', '#58c96b'][Math.abs(tone) % 3], ink, 4)
        path('M0 16V-18', null, '#31642a', 4)
        path('M-10 -7L-6 -17', null, paper, 4)
      })
    }
    // Each call draws a stem and either finishes it or grows a smaller tree at every fork.
    function tree(cx, base, width, rise, k, limit, mode = 0, elapsed = 99) {
      function branch(key, x, y, w, d) {
        const manual = mode === 1
        const extend = manual ? split.has(key) : d < limit
        if (!extend) {
          if (!manual || d >= needDepth)
            leaf(x, y, Math.min(width / 490, 0.86) * Math.max(0.5, 1.3 - d * 0.15), Math.round(x))
          return
        }
        const p = clamp(elapsed * 2.35 - d, 0, 1)
        for (let i = 0; i < k; i++) {
          const a = i - (k - 1) / 2,
            X = x + (a * w) / k,
            Y = y - rise * (1 - 0.095 * d) + ((a === 0 ? -21 : 0) * width) / 592
          const endX = x + (X - x) * p,
            endY = y + (Y - y) * p
          const thick = Math.max(4, ((27 - 6 * d) * width) / 565)
          line(x, y, endX, endY, ink, thick + 5)
          line(x, y, endX, endY, '#a85a2b', thick)
          line(x + 1, y - 2, endX + 1, endY - 2, '#f2b053', thick * 0.27)
          if (p === 1) branch(key + i, X, Y, w / k, d + 1)
        }
      }
      line(cx, base, cx, base - rise * 0.77, ink, width * 0.074)
      line(cx, base, cx, base - rise * 0.77, '#ae572b', width * 0.055)
      line(cx - 3, base, cx - 3, base - rise * 0.77, '#e99747', width * 0.016)
      branch('r', cx, base - rise * 0.77, width, 0)
    }
    function guide() {
      if (done) return 'You matched Chip’s tree!'
      if (time) return depth || level < 2 ? 'Watch each branch split!' : 'Oh no! It keeps splitting!'
      if (level < 2)
        return !level ? 'Tap the yellow bud to split it!' : 'Split each yellow bud the same way!'
      return level === 2 ? 'Pick a stopping step. Press GROW!' : 'Pick how many twigs. Set a stop. GROW!'
    }
    function words() {
      return (
        guide() +
        ' Make ' +
        count() +
        ' leaves. ' +
        (level < 2
          ? ''
          : forks +
            ' branches at each fork. ' +
            (depth ? 'Stop after ' + depth + ' steps.' : 'No stop yet.')) +
        ' ' +
        report
      )
    }
    function hint() {
      glow = clock + 4
      if (level < 2) tell('Tap a yellow bud. It grows two branches.')
      else if (forks !== needForks) tell('Try ' + needForks + ' branches at each fork.')
      else if (depth !== needDepth) tell('Stop after ' + needDepth + ' splits on each path.')
      else tell('Ready! Press GROW.')
      chirp(260, 570)
    }
    function hit(x, y) {
      if (x < 396 && y > 224 && y < 855) return 'coach'
      if (level < 2) {
        const n = buds.findIndex((b) => Math.hypot(b.x - x, b.y - y) < 85)
        if (n !== -1 && !split.has(buds[n].key)) return 'bud' + n
        if (x > 440 && x < 833 && y > 121 && y < 655) return 'coach'
        return ''
      }
      if (y >= 847 && y < 992) {
        if (x > 1081 && x < 1418) return 'grow'
        if (level === 3 && x >= 46 && x < 450) return 'fork'
        if (x > 717 && x < 1065) return 'depth' + clamp(1 + Math.floor((x - 717) / 115), 1, 3)
      }
      return x > 440 && x < 833 && y > 121 && y < 655 ? 'coach' : ''
    }
    function act(id) {
      notice = ''
      glow = 0
      if (level < 2) {
        if (!id.startsWith('bud')) return
        const b = buds[+id[3]]
        if (!b || split.has(b.key)) return
        split.add(b.key)
        chirp(300, 715, 0.25)
        chirp(610, 842, 0.1, 0.16)
        if (split.size >= 2 ** needDepth - 1) {
          done = true
          time = 0.01
        }
        return
      }
      if (id === 'grow') {
        time = 0.01
        report = ''
        chirp(182, 509, 0.34)
        return
      }
      if (id === 'fork' && level === 3) forks = 5 - forks
      if (id.startsWith('depth')) depth = +id[5]
      report = ''
      chirp(460, 560)
      live.textContent = words()
    }
    function tick(dt) {
      if (!time) return
      time += dt
      if (level < 2) {
        if (time > 0.98) {
          time = 0
          win()
        }
        return
      }
      const steps = depth || 4
      if (Math.floor(time * 2.35) !== Math.floor((time - dt) * 2.35) && time * 2.35 <= steps + 1)
        chirp(256 + time * 220, 562 + time * 233, 0.18)
      if (time < steps / 2.35 + 0.94) return
      time = 0
      if (depth === needDepth && forks === needForks) {
        done = true
        win()
        return
      }
      if (!depth) report = 'Too many leaves!'
      else report = forks ** depth + ' leaves. ' + (forks ** depth > count() ? 'Too many!' : 'Too few!')
      tell(
        !depth
          ? 'Oops! Set a stop at 1, 2 or 3.'
          : forks !== needForks
          ? 'Count the branches at the first fork!'
          : depth < needDepth
          ? 'Let it split one more time!'
          : 'Try stopping sooner!'
      )
      chirp(381, 92, 0.44)
    }
    function draw(hover) {
      for (let x = 474; x < 1390; x += 55) line(x, 110, x, 813, '#def4ff2e', 2)
      for (let y = 119; y < 825; y += 55) line(432, y, 1404, y, '#def4ff2e', 2)
      at(630, 396, 1, -0.044, () => {
        rect(-168, -229, 351, 476, 8, '#12375270', null)
        rect(-176, -241, 351, 476, 8, paper)
        oval(0, -224, 12, 12, red, ink)
        label('Chip’s plan', 0, -166, 41, teal, 302)
        tree(0, 107, 275, 51, needForks, needDepth)
        line(-118, 115, 118, 115, teal, 6)
        label(count() + ' leaves', 0, 179, 40, ink)
      })
      const run = time > 0 || report || done
      const max = depth || 4
      const height = level < 2 ? trunk.rise : max >= 4 ? 96 : 119
      tree(
        trunk.x,
        trunk.base,
        trunk.width,
        height,
        forks,
        run ? max : 0,
        level < 2 ? 1 : 2,
        level < 2 || !time ? 99 : time
      )
      for (const [i, b] of buds.entries()) {
        if (split.has(b.key)) continue
        at(b.x, b.y, hover === 'bud' + i ? 1.1 : 1, 0.05 * Math.sin(clock * 3), () => {
          oval(0, 0, 51, 51, '#a95c14', ink, 6)
          oval(0, -7, 50, 49, gold, ink, 5)
          path('M0 20V-8L-21 -26M0 -8L21 -26', null, ink, 11)
          oval(-31, -24, 6, 8, paper)
        })
        if (glow > clock || !level) arrow(b.x, b.y - 102)
      }
      line(938, 716, 1250, 716, '#dbf2ff', 7)
      label(
        report ||
          (done
            ? 'Perfect!'
            : level < 2
            ? 'Your tree'
            : !depth
            ? 'No stop set'
            : depth === 1
            ? 'Stop after 1 split'
            : 'Stop after ' + depth + ' splits'),
        1095,
        771,
        44,
        '#fffbd7',
        549
      )
      if (level < 2) {
        plaque(
          882,
          916,
          888,
          95,
          level ? 'Every new bud gets the same job.' : 'One bud can grow two branches!',
          false,
          paper,
          43
        )
        return
      }
      if (level === 3) {
        plaque(247, 915, 374, 94, '', hover === 'fork', paper)
        label('Split into ' + forks, 204, 918, 40, ink, 243)
        at(377, 919, 1, 0, () => {
          path('M0 25V0L-26 -25M0 0L26 -25', null, teal, 9)
          if (forks === 3) line(0, 0, 0, -28, teal, 9)
        })
        if (glow > clock && forks !== needForks) starHint(247, 915, 383, 104)
      }
      label('Stop after', 593, 920, 40, ink, 216)
      for (let i = 1; i <= 3; i++) {
        const x = 661 + i * 115
        plaque(x, 915, 95, 94, '' + i, hover === 'depth' + i || depth === i, paper, 51)
        if (depth === i) line(x - 25, 949, x + 25, 949, teal, 6)
        if (glow > clock && forks === needForks && i === needDepth) starHint(x, 915, 104, 103)
      }
      plaque(1251, 915, 293, 101, 'GROW!', hover === 'grow', '#aacf58', 50)
      if (glow > clock && depth === needDepth && forks === needForks) starHint(1251, 915, 301, 109)
      if (!depth && time > 1.32) {
        for (let i = 0; i < 93; i++) {
          const p = clamp((time - 1.32) * 1.6 - i * 0.005, 0, 1)
          if (p > 0)
            leaf(
              1094 + (((i * 397) % 1420) - 1094) * p,
              370 + (((i * 157) % 855) - 235) * p - 235 * Math.sin(pi * p),
              p * 1.9,
              i
            )
        }
      }
    }
    function key(k) {
      if (/^[1-3]$/.test(k)) act(level < 2 ? 'bud' + (+k - 1) : 'depth' + k)
      if (k === 'f' && level === 3) act('fork')
      if (k === 'enter' || k === ' ')
        act(level < 2 ? 'bud' + buds.findIndex((b) => !split.has(b.key)) : 'grow')
    }
    return {
      tasks,
      instructions,
      init,
      hit,
      act,
      draw,
      guide,
      words,
      hint,
      key,
      tick,
      busy: () => time > 0,
      prize(x, y, tiny) {
        at(x, y, tiny ? 0.63 : 1.2, 0, () => tree(0, 66, 166, 55, 2, 2))
      },
    }
  }
  return {
    stops,
    spots,
    found,
    sign,
    discover,
    draw,
    games: { ranger: rangerStation(), lockers: lostAndFound(), mill: beaverMill() },
  }
}
