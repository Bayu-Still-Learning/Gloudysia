// semua suara disintesis, jadi tidak ada aset berhak cipta
let ctx: AudioContext | null = null, master: GainNode, noise: AudioBuffer;

export function startSound(volume: number) {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    burst(350, 0.08, 0, true); // angin
  }
  master.gain.value = volume;
  void ctx.resume();
}
function burst(freq: number, level: number, seconds: number, loop = false) {
  if (!ctx) return;
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  source.buffer = noise; source.loop = loop; filter.frequency.value = freq; gain.gain.value = level;
  if (!loop) gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  source.connect(filter).connect(gain).connect(master);
  source.start();
  if (!loop) source.stop(ctx.currentTime + seconds);
}
export const sounds = { step: () => burst(500, 0.25, 0.09), pohon: () => burst(900, 0.8, 0.18), batu: () => burst(3000, 0.6, 0.12), other: () => burst(1800, 0.4, 0.15) };
