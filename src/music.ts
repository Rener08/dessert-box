// 32 bars at 112 bpm, scheduled in audio time. No external audio files.
let ctx: AudioContext | null = null;
let bgmGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let timerId: number | null = null;
let next = 0;
let step = 0;
let enabled = true;
let running = false;

const chords = [
  [60, 64, 67, 71],
  [57, 60, 64, 67],
  [53, 57, 60, 64],
  [55, 59, 62, 69],
];

function note(n: number, t: number, d: number, v: number) {
  if (!ctx || !bgmGain) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.frequency.value = 440 * 2 ** ((n - 69) / 12);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  osc.connect(g).connect(bgmGain);
  osc.start(t);
  osc.stop(t + d + 0.01);
}

function scheduleNotes() {
  if (!ctx || !running || !enabled || ctx.state !== 'running') return;
  if (next < ctx.currentTime) next = ctx.currentTime + 0.03;
  while (next < ctx.currentTime + 0.18) {
    const bar = Math.floor(step / 8);
    const j = step % 8;
    const c = chords[(bar + Math.floor(bar / 8)) % 4];
    if (!j) note(c[0] - 12, next, 1.6, 0.07);
    if (j % 2 === 0) note(c[[0, 2, 1, 2][j / 2]], next, 0.85, 0.047);
    if ([0, 3, 4, 6].includes(j) && !(bar % 4 === 3 && j > 3)) {
      note(c[(bar + Math.floor(bar / 4) + [2, 0, 0, 1, 3, 0, 2, 0][j]) % 4] + 12, next, 0.6, 0.038);
    }
    next += 30 / 112;
    step = (step + 1) % 256;
  }
}

function syncScheduler() {
  if (!ctx) return;
  if (running && enabled && timerId === null) {
    timerId = window.setInterval(scheduleNotes, 80);
  } else if ((!running || !enabled) && timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

export function music(play: boolean) {
  running = play;
  if (!ctx || !bgmGain) return;
  if (running && enabled && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  bgmGain.gain.setTargetAtTime(enabled && running ? 0.48 : 0, ctx.currentTime, 0.04);
  next = ctx.currentTime + 0.05;
  syncScheduler();
}

export function toggle() {
  enabled = !enabled;
  music(running);
  return enabled;
}

export function begin(): boolean {
  if (!ctx && window.AudioContext) {
    ctx = new AudioContext();
    bgmGain = ctx.createGain();
    bgmGain.connect(ctx.destination);
    sfxGain = ctx.createGain();
    sfxGain.connect(ctx.destination);
    music(running);
  }
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    ctx.resume().then(() => {
      if (running && enabled) syncScheduler();
    }).catch(() => {});
  }
  return ctx.state === 'running';
}

export function playTone(f: number, d = 0.09, delay = 0) {
  if (!ctx || !sfxGain) return;
  const a = ctx.createOscillator();
  const g = ctx.createGain();
  const t = ctx.currentTime + delay;
  a.frequency.setValueAtTime(f, t);
  a.frequency.exponentialRampToValueAtTime(f * 1.2, t + d);
  g.gain.setValueAtTime(0.045, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  a.connect(g).connect(sfxGain);
  a.start(t);
  a.stop(t + d);
}
