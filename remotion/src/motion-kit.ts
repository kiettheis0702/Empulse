import type {Scene, VideoProps} from './types';
import {normalize} from './text';

// Every state is a pure function of absolute time, including camera and water.
// Seeking backwards never depends on a previous animation or DOM mutation.
export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const ease = (p: number) => {const v = clamp01(p); return v * v * (3 - 2 * v);};
export const beat = (time: number, start: number, duration = .8) => ease((time - start) / duration);
export const windowAt = (time: number, start: number, end: number, ramp = .45) =>
  beat(time, start, ramp) * (1 - beat(time, end - ramp, ramp));

export function eventTime(props: VideoProps, step: number, event: string): number {
  const scene = props.scenes.find(s => s.data.step === step);
  if (!scene) throw new Error(`Missing film step ${step}`);
  const phrase = scene.data.motionCues?.[event];
  if (!phrase) throw new Error(`Missing motion cue ${event} in ${scene.id}`);
  const target = phrase.split(/\s+/).map(normalize).filter(Boolean);
  const index = scene.timing.words.findIndex((_, i, words) =>
    target.every((word, j) => normalize(words[i + j]?.text || '') === word));
  if (index < 0) throw new Error(`Motion cue '${phrase}' is absent from aligned words in ${scene.id}`);
  return scene.from / props.fps + scene.timing.words[index].t0;
}

export function currentScene(props: VideoProps, frame: number): Scene {
  return props.scenes.find(s => frame >= s.from && frame < s.from + s.durationInFrames)
    || props.scenes[props.scenes.length - 1];
}

export function buoyancyState(props: VideoProps, time: number) {
  const at = (step: number, event: string) => eventTime(props, step, event);
  const starts = props.scenes.map(s => s.from / props.fps);
  const arrive = beat(time, at(0, 'arrive') - .45, 1.9);
  const focus = beat(time, starts[1] - .8, 1.8);
  const cutaway = beat(time, at(1, 'cutaway') - .45, 1.35);
  const displacement = windowAt(time, at(2, 'water') - .3, starts[3] + .3, .7);
  const cargo = beat(time, at(3, 'cargo'), 1.55);
  const draft = beat(time, at(3, 'cargo') + .2, 1.75);
  const flood = beat(time, at(4, 'flood'), 3.5);
  const sink = beat(time, at(4, 'sink') - .4, 1.7);
  const recap = beat(time, starts[5], 1.35);
  const restore = 1 - recap;
  const wave = Math.sin(time * 1.6) * 2 * (1 - sink);
  const waterline = 1000;
  const x = mix(1410, 733, arrive) - 193 * focus;
  const y = 920 + draft * 62 * restore + flood * 32 * restore + sink * 150 * restore + wave;
  const scale = mix(.66, 1.06, focus) - .06 * beat(time, starts[4], 1) + .04 * recap;
  const mass = 1 + .32 * cargo * restore + .6 * flood * restore;
  // Qualitative force model: equilibrium at rest; loading briefly increases P
  // before displacement catches up. Flooding exceeds the illustrated capacity.
  const buoyancy = Math.min(1.72, 1 + .32 * draft * restore + .6 * flood * restore);
  return {x, y, scale, waterline, cutaway, displacement, cargo: cargo * restore,
    flood: flood * restore, sink: sink * restore, mass, buoyancy, recap,
    angle: (1 - sink) * Math.sin(time * .9) * .18 + sink * restore * 2,
    cubeDrop: beat(time, at(0, 'sink') - .95, 1.35),
    cubeOpacity: 1 - beat(time, starts[1] - .7, 1.2),
    forceOpacity: beat(time, at(2, 'lift') - .25, .7) * (1 - recap),
    airOpacity: cutaway * (1 - flood * restore),
    insideWaterline: Math.max((waterline - y) / scale, 160 - flood * restore * 215),
  };
}
