// Little mechanical toys and animal voices. Each tap can retrigger its own
// sound without a pile of half-played echoes drowning out the next one.
const voices = new Map()
let rustle
function cartoon(id, variant = 1) {
  if (!ctx || !sfx || !Number(effects.value)) return
  const now = ctx.currentTime
  const previous = voices.get(id)
  if (previous) previous.gain.setTargetAtTime(0, now, 0.006)
  const voice = ctx.createGain()
  voice.connect(sfx)
  voices.set(id, voice)
  let pending = 0
  function play(node, source, delay, duration, level, attack, hold) {
    const start = now + delay,
      end = start + duration
    const env = ctx.createGain()
    env.gain.setValueAtTime(0, start)
    env.gain.linearRampToValueAtTime(level, start + attack)
    env.gain.setValueAtTime(level, start + attack + hold)
    env.gain.exponentialRampToValueAtTime(0.0001, end)
    node.connect(env)
    env.connect(voice)
    pending++
    source.onended = () => {
      if (--pending) return
      voice.disconnect()
      if (voices.get(id) === voice) voices.delete(id)
    }
    source.start(start)
    source.stop(end + 0.005)
  }
  // An array bends the pitch through the points of a squeak or spring.
  function tone(delay, duration, pitches, level, type = 'sine', hold = 0, attack = 0.005) {
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(pitches[0], now + delay)
    for (let i = 1; i < pitches.length; i++)
      osc.frequency.exponentialRampToValueAtTime(
        pitches[i],
        now + delay + (duration * i) / (pitches.length - 1)
      )
    play(osc, osc, delay, duration, level, attack, hold)
  }
  function noise(delay, duration, hz, level, attack = 0.003) {
    if (!rustle) {
      rustle = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = rustle.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter()
    src.buffer = rustle
    filter.type = 'bandpass'
    filter.frequency.value = hz
    filter.Q.value = 0.8
    src.connect(filter)
    play(filter, src, delay, duration, level, attack, 0)
  }
  function clack(t, hz = 510) {
    noise(t, 0.07, 2600, 0.22)
    tone(t, 0.097, [hz, hz * 0.37], 0.17, 'triangle')
  }
  // Strike, then two slightly different resonances and a short metallic overtone.
  function ding(t, hz, volume = 1) {
    clack(t, 345)
    tone(t + 0.018, 1.38, [hz * 1.01, hz, hz], 0.164 * volume)
    tone(t + 0.018, 1.12, [hz + 5], 0.073 * volume)
    tone(t + 0.018, 0.54, [hz * 2.62], 0.061 * volume)
    tone(t + 0.018, 0.2, [hz * 4.17], 0.023 * volume)
  }
  function quack(t, hz) {
    const bend = [0.68, 1.15, 1.02, 0.96, 0.74, 0.59]
    tone(
      t,
      0.235,
      bend.map((x) => x * hz),
      0.145,
      'sawtooth',
      0.106,
      0.019
    )
    tone(
      t,
      0.218,
      bend.map((x) => x * hz * 2.03),
      0.098,
      'triangle',
      0.094,
      0.016
    )
    noise(t + 0.028, 0.21, 1350, 0.12, 0.055)
  }
  function pop(t, hz) {
    tone(t, 0.124, [hz * 0.47, hz, hz * 1.5, hz * 1.62], 0.19, 'sine', 0.038)
  }
  function spring(t, hz) {
    tone(
      t,
      0.53,
      [0.38, 1.36, 0.71, 1.22, 0.88, 1.1, 0.94, 1].map((x) => x * hz),
      0.19,
      'triangle',
      0.105
    )
  }
  function honk(t, hz, len) {
    for (const factor of [1, 1.253]) {
      tone(
        t,
        len,
        [0.74, 1.04, 1, 1, 0.93, 0.78].map((x) => x * hz * factor),
        0.091,
        'sawtooth',
        len * 0.58,
        0.017
      )
    }
    tone(t, len, [hz * 1.5, hz * 2, hz * 1.92, hz * 1.6], 0.084, 'sine', len * 0.58, 0.016)
  }
  const wobble = 0.94 + Math.random() * 0.12
  switch (id) {
    case 'bell':
      ding(0, 960)
      if (variant >= 2) ding(0.168, 1095, 0.86)
      if (variant === 3) {
        quack(0.37, 455)
        quack(0.59, 339)
      }
      break
    case 'bike':
      ding(0, 1410, 0.77)
      if (variant >= 2) ding(0.131, 1460, 0.64)
      if (variant === 3) quack(0.38, 455)
      break
    case 'duck':
      quack(0, 391 * wobble)
      quack(0.24, 548 * wobble)
      break
    case 'hats':
      for (let i = 0; i < 3; i++) pop(i * 0.115, 355 + i * 183)
      tone(0.37, 0.38, [600, 1340, 940, 1530, 1100], 0.119, 'triangle', 0.185)
      break
    case 'candy':
    case 'fountain':
      noise(0, 0.64, 1820, 0.16, 0.111)
      for (let i = 0; i < 7; i++) pop(i * 0.085, 295 + Math.random() * 615)
      if (id === 'candy') spring(0.609, 274)
      break
    case 'meow':
      for (let i = 0; i < 3; i++) {
        const level = 0.166 * Math.pow(0.55, i)
        tone(0.376 * i, 0.41, [355, 611, 658, 540, 363, 259], level, 'triangle', 0.18, 0.046)
        tone(0.376 * i, 0.39, [701, 1219, 1311, 1099, 712, 513], level * 0.45, 'sine', 0.12, 0.075)
      }
      break
    case 'nut':
      for (let i = 0; i < 3; i++) {
        noise(i * 0.142, 0.164, 2200, 0.41)
        clack(i * 0.142 + 0.031, 374 * wobble)
      }
      break
    case 'cap': {
      const hz = variant
      tone(0, 0.59, [hz * 0.62, hz, hz * 1.03, hz, hz], 0.24, 'triangle', 0.093)
      tone(0, 0.271, [hz * 2.05], 0.075)
      break
    }
    case 'gull':
      for (const d of [0, 0.245])
        tone(
          d,
          0.29,
          [660, 1021, 923, 610, 352].map((x) => x * wobble),
          0.117,
          'triangle',
          0.131,
          0.025
        )
      break
    case 'mail':
      clack(0)
      noise(0.05, 0.3, 3300, 0.15, 0.064)
      spring(0.109, 466 * wobble)
      break
    case 'crab':
      clack(0, 830)
      clack(0.116, 880)
      clack(0.333, 551)
      break
    case 'buoy':
      ding(0, 760, 0.84)
      honk(0.44, 174, 0.514)
      break
    case 'stamp':
      clack(0, 210)
      noise(0, 0.157, 888, 0.43)
      pop(0.157, 551)
      break
    case 'horn':
      honk(0, 317, 0.195)
      honk(0.203, 245, 0.374)
      break
    case 'tray':
      clack(0)
      tone(0.013, 0.386, [682], 0.108)
      tone(0.013, 0.261, [1729], 0.061)
      break
    case 'curtain':
      noise(0, 0.629, 984, 0.244, 0.182)
      noise(0.21, 0.432, 2240, 0.154, 0.132)
      break
    case 'launch':
      spring(0, 571)
      tone(0.18, 0.636, [812, 1323, 1189, 503, 210], 0.102, 'sine', 0.338, 0.045)
      break
    case 'splat':
      noise(0, 0.359, 921, 0.52)
      tone(0, 0.253, [328, 91, 59], 0.25, 'triangle', 0.041)
      for (let i = 0; i < 5; i++) pop(0.035 + i * 0.048, 201 + Math.random() * 340)
      break
  }
}
