// The coach uses the live board. Opening a lesson never plays a move.
const activities = {
  factory: 'Sort the toys',
  bakery: 'Bake a pattern',
  lab: 'Guide a robot',
  post: 'Send parcels',
  light: 'Flash a signal',
  ferry: 'Plan a trip',
  ranger: 'Find an animal',
  lockers: 'Find a lost toy',
  mill: 'Grow a tree',
  balloons: 'Sort by size',
  tickets: 'Pick rides',
  circus: 'Run the show',
}
const outdoors = () => scene === 'town' || districts.outside()
const coach = (() => {
  let pages = [],
    index = 0
  // The first four numbers frame a part of the painting in game coordinates.
  function lesson() {
    if (outdoors()) {
      const example = {
        town: [434, 30, 370, 335, 'Pick a job', 'Tap a building. The bakery needs a cook!'],
        harbor: [560, 15, 327, 435, 'Help at the harbor', 'Tap the lighthouse to signal a boat.'],
        park: [8, 88, 462, 580, 'Explore the park', 'Tap the ranger’s cabin to solve a mystery.'],
        fair: [956, 46, 475, 660, 'Try a fair booth', 'Tap the big tent to run a silly circus!'],
      }[scene]
      return [
        example,
        scene === 'town'
          ? [1122, 545, 320, 391, 'Explore more places', 'Tap a sign to visit another part of town.']
          : [4, 735, 313, 223, 'Go back to town', 'Tap this sign to walk home.'],
        [1097, 991, 245, 93, 'Find your way', 'The book shows stamps. The map lists jobs.'],
      ]
    }
    const stage = localLevel()
    switch (scene) {
      case 'factory':
        return [
          [54, 22, 733, 200, 'Pack the right toys', ruleFor(order().answer)],
          [
            727 - order().options.length * 96,
            756,
            order().options.length * 192,
            163,
            'Tap a rule card',
            'Try a card. A check means the toy will go.',
          ],
          [1210, 247, 211, 400, 'Test your rule', 'Tap the red lever. You can always try again!'],
        ]
      case 'lab':
        return [
          [
            121,
            464,
            767,
            469,
            stage === 2 ? 'Fix Pip’s plan' : 'Get Pip to the apple',
            stage >= 3
              ? 'Get the star first. Stay off the jam!'
              : stage === 2
              ? 'Watch with STEP. Where does Pip go wrong?'
              : 'Tap yellow arrows to plan one step at a time.',
          ],
          [1010, 192, 361, 309, 'Read your plan', 'Your steps go here. Tap a line to fix it.'],
          [941, 528, 411, 176, 'Watch Pip move', 'GO runs your plan. STEP tries one arrow.'],
        ]
      case 'bakery':
        return [
          [494, 221, 702, 222, 'Match the order', 'Look for the shapes that repeat.'],
          [24, 793, 847, 181, 'Make one group', 'Tap a spot, then choose a cookie shape.'],
          [
            885,
            795,
            546,
            180,
            'Repeat and bake',
            bakery.fixedCount()
              ? 'The number is set. Tap Bake to try it!'
              : 'Use plus or minus for groups. Then tap Bake!',
          ],
        ]
      case 'post':
        return [
          stage === 1
            ? [622, 270, 377, 472, 'Empty the pile', 'Tap the top parcel. The one below waits.']
            : stage === 3
            ? [521, 111, 515, 167, 'Watch the sign', 'It tells you which group to use next.']
            : [353, 404, 1025, 357, 'Send the parcels', 'Start on the left, by the big arrow.'],
          stage === 3
            ? [368, 402, 990, 348, 'Line or pile?', 'Line means front. Pile means top.']
            : [
                7,
                650,
                312,
                329,
                'Fill the mailbag',
                stage === 1
                  ? 'Keep taking the top parcel until none are left.'
                  : 'Each time, tap the box nearest the bag.',
              ],
        ]
      case 'light':
        return [
          [1030, 89, 405, 316, 'Send a message', 'Look at the dots beside the glowing word.'],
          [488, 407, 605, 502, 'Match the lights', 'Tap a switch. Yellow is on. Blue is off.'],
          [1094, 516, 314, 374, 'Call the boat', 'Tap SEND to see what the boat does.'],
        ]
      case 'ferry':
        return [
          [457, 25, 655, 159, 'Reach the red flag', 'Read the trip card before you set sail.'],
          [198, 287, 1145, 623, 'Join the islands', 'Tap the next island along a dotted line.'],
          [1112, 765, 310, 194, 'Test your trip', 'Tap SAIL. Use Undo to take back a stop.'],
        ]
      case 'ranger':
        return [
          [
            stage ? 465 : 682,
            673,
            stage ? 897 : 449,
            175,
            stage === 3 ? 'Make an animal guide' : 'Find the mystery animal',
            stage === 3 ? 'Tap a question to make two groups.' : 'Tap a question. Fern will say yes or no.',
          ],
          [
            433,
            248,
            956,
            425,
            stage === 3 ? 'Split each pair' : 'Check the pictures',
            stage === 3
              ? 'Pick a clue that tells the pair apart.'
              : 'Ask until just one stays bright. Tap it!',
          ],
        ]
      case 'lockers':
        return [
          [458, 99, 905, 173, 'Find the missing item', 'Look at what Beans lost. It’s behind a door!'],
          [449, 272, 931, 535, 'Tap a door', 'Try the middle of the bright doors.'],
          [457, 827, 906, 112, 'Narrow it down', 'Too small? Go higher. Too big? Go lower.'],
        ]
      case 'mill':
        return [
          [452, 126, 372, 543, 'Copy Chip’s tree', 'Look at the branches. Count the leaves.'],
          ...(stage < 2
            ? [[835, 265, 575, 460, 'Grow branches', 'Tap each yellow bud to split it.']]
            : [
                [
                  stage === 3 ? 35 : 457,
                  837,
                  stage === 3 ? 1044 : 618,
                  140,
                  'Tell the tree when to stop',
                  stage === 3
                    ? 'Choose a fork. Pick how many times to split.'
                    : 'Tap a number. Each split adds branches.',
                ],
                [1081, 837, 343, 140, 'See what grows', 'Tap GROW. Change a number and try again!'],
              ]),
        ]
      case 'balloons':
        if (districts.racing()) return [[327, 181, 1060, 650, 'Watch both rows', 'Tap the race to finish.']]
        return [
          [
            369,
            180,
            1040,
            534,
            stage === 2 ? 'Compare the framed pair' : 'Small to big',
            stage === 3 ? 'Find a place for the star balloon.' : 'The smaller balloon goes on the left.',
          ],
          stage === 2
            ? [496, 731, 788, 172, 'Swap or keep?', 'Bigger one first? Tap Swap. If not, tap Keep.']
            : [
                stage ? 440 : 768,
                728,
                stage ? 886 : 236,
                135,
                'Trade places',
                'Tap a double arrow to swap the two above it.',
              ],
          ...([1, 3].includes(stage)
            ? [[1205, 848, 222, 132, 'Check your row', 'Ring the bell when the sizes go in order.']]
            : []),
        ]
      case 'tickets':
        return [
          stage < 2
            ? [
                202,
                760,
                910,
                203,
                'Spend your tickets',
                stage
                  ? 'Buy two different rides with five tickets.'
                  : 'You have two tickets. Find a ride that costs two.',
              ]
            : [12, 742, 428, 232, 'A ride for each friend', 'Tap a friend. Look at the rides they like.'],
          [543, 128, 888, 562, 'Pick a ride', 'Tap to pay. Tap again to get tickets back.'],
          [1141, 689, 289, 289, 'Stamp the tickets', 'Tap the red stamp to send them off!'],
        ]
      case 'circus':
        return [
          [1115, 586, 315, 324, 'Catch the sandwich!', 'Try GO. Watch what happens to the lunch.'],
          [
            383,
            501,
            739,
            427,
            'Plan the show',
            stage
              ? 'Pictures under the same number happen together.'
              : 'Raise the tray before the toaster pops!',
          ],
          [383, 567, 739, 358, 'Move a picture', 'Tap a picture, then its new spot. Try GO again!'],
        ]
    }
  }
  function localLevel() {
    if (scene === 'lab') return lab.progress
    if (scene === 'factory' || scene === 'bakery') return 0
    return districts.stops.find((s) => s.id === scene).score()[0]
  }
  function words() {
    const [, , , , title, tip] = pages[index]
    return title + (/[!?]$/.test(title) ? ' ' : '. ') + tip
  }
  function open() {
    pages = lesson()
    index = 0
    screen('guide')
    live.textContent = words()
    chirp(398, 719)
  }
  function act(id) {
    if (voice && (speech.speaking || speech.pending)) speech.cancel()
    if (id === 'guideClose' || (id === 'advance' && index === pages.length - 1)) {
      screen()
      live.textContent = status('')
      return
    }
    if (id === 'advance') index++
    if (id === 'previous' && index) index--
    live.textContent = words()
    chirp(515, 815, 0.106)
  }
  const navTop = () => (pages[index][1] >= 980 ? 50 : 981)
  function hitTest(x, y) {
    const [a, b, w, h] = pages[index]
    if (voice && Math.hypot(x - 145, y - navTop() - 44) < 68) return 'listen'
    if (y >= navTop() - 10 && y <= navTop() + 105) {
      if (x > 233 && x < 482) return 'guideClose'
      if (index && x > 511 && x < 787) return 'previous'
      if (x > 897 && x < 1335) return 'advance'
    }
    return x >= a && x <= a + w && y >= b && y <= b + h ? 'advance' : ''
  }
  function draw() {
    const [x, y, w, h, title, tip] = pages[index]
    const top = navTop()
    const cardY = y >= 240 ? (top === 50 ? 238 : Math.min(50, y - 232)) : 736
    const windowPath = new Path2D()
    windowPath.rect(0, 0, W, H)
    windowPath.roundRect(x, y, w, h, 25)
    c.fillStyle = '#111530aa'
    c.fill(windowPath, 'evenodd')
    rect(x, y, w, h, 25, null, ink, 15)
    rect(x, y, w, h, 25, null, gold, 9)
    const right = x + w / 2 < 724
    const handX = right ? x + w : x
    at(handX, y + h * 0.53, 1, 0, () => {
      c.scale(right ? 1 : -1, 1)
      c.translate(8 * Math.sin(clock * 6), 0)
      path(
        'M95 -31 L63 -54 Q38 -71 41 -44 L53 -26 L3 -25 C-24 -25 -24 7 3 7 L32 7 Q23 24 41 29 Q37 44 57 47 Q71 63 96 44Z',
        '#fffcef',
        ink,
        6
      )
      rect(89, -41, 37, 98, 9, red, ink, 6)
      oval(107, 31, 6, 6, paper)
    })
    rect(163, cardY + 9, 1132, 213, 27, '#2d1e21', ink, 6)
    rect(157, cardY, 1132, 213, 27, paper, ink, 7)
    rect(180, cardY + 27, 145, 72, 15, teal)
    label(index + 1 + ' / ' + pages.length, 252, cardY + 65, 47, 'white', 121, 'pixel')
    label(title, 783, cardY + 66, 57, red, 862)
    label(tip, 724, cardY + 149, 48, ink, 1048)
    // Hide the regular toolbar behind the lesson controls.
    rect(0, top === 50 ? 31 : 980, W, top === 50 ? 128 : 106, 0, '#213850', null)
    speaker(145, top + 44)
    button('Close', 357, 229, 'guideClose', top)
    if (index) button('Back', 649, 256, 'previous', top)
    button(index === pages.length - 1 ? 'Let’s play!' : 'Next', 1116, 419, 'advance', top)
  }
  return { open, act, draw, hitTest, words }
})()

// All scenes use the same toolbar geometry. The printed map is a Back button indoors.
const toolsBar = [
  ['hint', 0, 140],
  ['show', 866, 1097],
  ['book', 1097, 1221],
  ['map', 1221, 1343],
  ['help', 1343, 1448],
]
function toolAt(x, y) {
  if (y < 991 || y > H) return ''
  return toolsBar.find(([, left, right]) => x >= left && x < right)?.[0] || ''
}
function isBusy() {
  return (
    districts.busy() || running || (scene === 'bakery' && bakery.busy()) || (scene === 'lab' && lab.busy())
  )
}
// Mark the place Shwimp is walking to, including taps on touchscreens.
function destinationMark() {
  if (!cat.route.length) return
  const [x, y] = cat.route.at(-1)
  const radius = 27 + Math.sin(clock * 8) * 4
  c.save()
  c.globalAlpha = clamp((Math.hypot(cat.x - x, cat.y - y) - 54) / 80, 0, 1)
  oval(x, y, radius, radius * 0.44, '#fff4b080', ink, 6)
  oval(x, y, radius, radius * 0.44, null, gold, 3)
  oval(x, y, 6, 4, ink)
  c.restore()
}
function toolbar(hover) {
  const busy = isBusy()
  const active = modal || busy ? '' : hover
  const target = toolsBar.find((t) => t[0] === active)
  const text =
    target && active !== 'hint'
      ? active === 'map'
        ? outdoors()
          ? 'Choose a job on the map'
          : 'Go back outside'
        : barLabels[active]
      : status(active)
  c.drawImage(imgs.square, 0, 994, W, 92, 0, 994, W, 92)
  // Long clues wrap rather than squeezing every letter into a single line.
  const lines = toolbarLines(text)
  lines.forEach((line, i) => {
    const y = lines.length > 1 ? 1021 + i * 39 : 1041
    const size = lines.length > 1 ? 43 : 49
    label(line, 161, y + 3, size, '#253046', 693, 'pixel', 'left')
    label(line, 159, y, size, '#fffbe7', 693, 'pixel', 'left')
  })
  if (!outdoors()) {
    rect(1226, 997, 111, 85, 3, '#496987', '#a7c1d6', 3)
    at(1282, 1039, 1, 0, () =>
      path('M-43 1L-4 -32V-15H8Q39 -15 39 20V28Q29 10 5 12H-4V30Z', '#fee291', ink, 5)
    )
  }
  if (target && active !== 'show') {
    const [, x, r] = target
    rect(x + 4, 997, r - x - 8, 84, 5, pressed === active ? '#ffdc6677' : '#fff39829', '#fff3a2', 4)
  }

  const down = pressed === 'show'
  rect(875, 1011, 213, 66, 13, ink, ink, 4)
  rect(875, down ? 1010 : 1003, 213, 67, 13, active === 'show' ? '#fff09a' : '#ffce51', ink, 5)
  label('Show me', 981, down ? 1046 : 1039, 42, ink, 197)
  if (busy || modal === 'practice') {
    rect(4, 996, 132, 87, 4, '#12233c88', null)
    rect(869, 996, 578, 87, 4, '#12233c88', null)
  }
}

// Only recalculate the wrap when a new clue appears.
let lastClue, wrappedClue
function toolbarLines(text) {
  if (lastClue === text) return wrappedClue
  c.font = '49px pixel'
  const lines = [text]
  if (c.measureText(text).width > 696) {
    const words = text.split(/\s+/)
    let best = Infinity
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '),
        b = words.slice(i).join(' ')
      const width = Math.max(c.measureText(a).width, c.measureText(b).width)
      if (width < best) {
        lines[0] = a
        lines[1] = b
        best = width
      }
    }
  }

  lastClue = text
  wrappedClue = lines
  return lines
}
