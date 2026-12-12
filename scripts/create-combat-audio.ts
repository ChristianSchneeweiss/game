import { mkdir, writeFile } from "node:fs/promises";
import {
  soundRegions,
  type CombatSound,
} from "../apps/client/src/routes/battle/-presentation/combat-sounds";

const sampleRate = 24000;
const tau = Math.PI * 2;
let seed = 93741;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

function render(name: CombatSound, duration: number) {
  const buffer = new Float32Array(Math.round(duration * sampleRate));
  function layer(
    start: number,
    attack: number,
    decay: number,
    gain: number,
    wave: (time: number) => number,
  ) {
    const first = Math.round(start * sampleRate);
    for (let index = first; index < buffer.length; index++) {
      const time = (index - first) / sampleRate;
      const envelope =
        time < attack
          ? Math.sin(((time / attack) * Math.PI) / 2) ** 2
          : Math.exp(-(time - attack) / decay);
      buffer[index] += wave(time) * envelope * gain;
    }
  }
  function tone(
    start: number,
    from: number,
    to: number,
    gain: number,
    decay: number,
    attack = 0.002,
  ) {
    let phase = 0;
    layer(start, attack, decay, gain, (time) => {
      const frequency = to + (from - to) * Math.exp((-time * 3) / decay);
      phase += (tau * frequency) / sampleRate;
      return Math.sin(phase);
    });
  }
  function rush(
    start: number,
    from: number,
    to: number,
    gain: number,
    decay: number,
    attack = 0.001,
  ) {
    let low = 0;
    let high = 0;
    layer(start, attack, decay, gain, (time) => {
      const frequency =
        from + (to - from) * Math.min(1, time / (attack + decay));
      const noise = random() * 2 - 1;
      high += (noise - high) * (1 - Math.exp((-tau * frequency) / sampleRate));
      low +=
        (noise - low) * (1 - Math.exp((-tau * frequency * 0.19) / sampleRate));
      return (high - low) * Math.sqrt(3200 / frequency);
    });
  }
  function bell(start: number, root: number, gain: number, decay: number) {
    for (const [ratio, mix] of [
      [1, 1],
      [2.007, 0.47],
      [2.76, 0.24],
      [4.13, 0.13],
    ]) {
      tone(
        start,
        root * ratio * 1.01,
        root * ratio,
        gain * mix,
        decay / Math.sqrt(ratio),
        0.006,
      );
    }
  }
  function thud(power: number) {
    tone(0, 245, 60, 0.64 * power, 0.074);
    tone(0.006, 396, 122, 0.28 * power, 0.048);
    rush(0, 3900, 430, 0.84 * power, 0.03);
  }
  switch (name) {
    case "step":
      rush(0, 810, 240, 0.7, 0.038);
      rush(0.04, 4700, 2300, 0.32, 0.02);
      tone(0.01, 175, 83, 0.5, 0.035);
      break;
    case "swing":
      rush(0, 280, 4300, 1, 0.046, 0.148);
      rush(0.068, 2300, 330, 0.82, 0.04, 0.102);
      tone(0.104, 930, 193, 0.16, 0.051, 0.048);
      break;
    case "charge":
      rush(0, 280, 3200, 0.48, 0.054, 0.247);
      for (const pitch of [220, 329.63, 440.8, 661]) {
        tone(0, pitch / 2, pitch, 0.105, 0.129, 0.239);
      }
      break;
    case "blade":
      thud(1);
      rush(0.014, 8400, 1200, 0.74, 0.043);
      bell(0.004, 1143, 0.19, 0.096);
      bell(0.016, 1581, 0.12, 0.059);
      break;
    case "stone":
      thud(1);
      rush(0.012, 660, 82, 0.77, 0.122);
      for (let chip = 0; chip < 22; chip++) {
        const delay = 0.036 + random() ** 2 * 0.31;
        rush(delay, 500 + random() * 3700, 220, 0.46 - delay, 0.009);
      }
      break;
    case "fire":
      thud(0.82);
      rush(0.004, 1600, 109, 1, 0.156, 0.042);
      rush(0, 5100, 470, 0.49, 0.158);
      for (let ember = 0; ember < 50; ember++)
        rush(random() * 0.47, 6800, 960, random() * 0.45, 0.004);
      break;
    case "thunder":
      for (const flash of [0, 0.026, 0.083, 0.12]) {
        rush(flash, 7500, 300, 1.27 - flash * 5, 0.023);
        tone(flash, 2900, 96, 0.36, 0.017);
      }
      rush(0.018, 480, 71, 0.92, 0.156, 0.031);
      tone(0.03, 133, 41, 0.56, 0.164);
      break;
    case "water":
      rush(0, 740, 4600, 0.75, 0.115, 0.028);
      rush(0.07, 2700, 230, 0.52, 0.116, 0.059);
      for (let drop = 0; drop < 24; drop++) {
        const root = 350 + random() ** 2 * 1300;
        tone(random() * 0.33, root, root * 1.6, 0.176, 0.016);
      }
      break;
    case "soul":
      thud(0.6);
      for (const pitch of [110, 165, 221, 261.63, 494]) {
        tone(0, pitch * 1.7, pitch, 0.154, 0.167, 0.018);
        tone(0.056, pitch * 0.52, pitch, 0.082, 0.175, 0.088);
      }
      rush(0.027, 3100, 480, 0.45, 0.14);
      break;
    case "heal":
      bell(0, 523.25, 0.3, 0.21);
      bell(0.082, 659.25, 0.22, 0.17);
      bell(0.164, 783.99, 0.18, 0.14);
      bell(0.205, 1046.5, 0.128, 0.11);
      rush(0, 3600, 660, 0.27, 0.16, 0.089);
      break;
    case "ward":
      thud(0.53);
      bell(0.007, 293.66, 0.35, 0.157);
      bell(0.051, 440, 0.21, 0.162);
      rush(0.025, 5500, 900, 0.37, 0.104, 0.024);
      break;
    case "critical":
      bell(0, 1318.51, 0.25, 0.105);
      bell(0.035, 1975.53, 0.14, 0.082);
      rush(0.024, 6600, 830, 0.68, 0.052);
      break;
    case "fall":
      rush(0.008, 1024, 102, 0.4, 0.156, 0.08);
      bell(0.12, 146.83, 0.42, 0.238);
      tone(0.142, 165, 48, 0.47, 0.196);
      break;
    case "tick":
      thud(0.54);
      break;
  }
  const delays = [0.029, 0.047, 0.071].map((time) =>
    Math.round(time * sampleRate),
  );
  return buffer.map((value, index) => {
    const room = delays.reduce(
      (sum, delay) => sum + (buffer[index - delay] ?? 0),
      0,
    );
    const fade = Math.min(
      1,
      (buffer.length - 1 - index) / (sampleRate * 0.042),
    );
    return Math.tanh(value + room * 0.11) * fade;
  });
}

const clips = [...soundRegions].map(([name, region]) =>
  render(name, region.duration),
);
const bytes = clips.reduce((sum, clip) => sum + clip.length * 2, 0);
const wave = Buffer.alloc(44 + bytes);
wave.write("RIFF", 0);
wave.writeUInt32LE(36 + bytes, 4);
wave.write("WAVEfmt ", 8);
wave.writeUInt32LE(16, 16);
wave.writeUInt16LE(1, 20);
wave.writeUInt16LE(1, 22);
wave.writeUInt32LE(sampleRate, 24);
wave.writeUInt32LE(sampleRate * 2, 28);
wave.writeUInt16LE(2, 32);
wave.writeUInt16LE(16, 34);
wave.write("data", 36);
wave.writeUInt32LE(bytes, 40);
let cursor = 44;
for (const clip of clips)
  for (const sample of clip)
    cursor = wave.writeInt16LE(Math.round(sample * 28000), cursor);
const directory = new URL("../apps/client/public/audio/", import.meta.url);
await mkdir(directory, { recursive: true });
await writeFile(new URL("combat.wav", directory), wave);
console.log(`Created ${clips.length} combat sounds in ${wave.length} bytes.`);
