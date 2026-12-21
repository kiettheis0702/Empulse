import {Easing, interpolate} from 'remotion';
import type {Scene} from './types';
import {normalize} from './text';
export {normalize} from './text';

export const C = {
  paper: '#FFFCF6', white: '#FFFFFF', ink: '#152D46', orange: '#FAA414', accent: '#B65B0C',
  tint: '#FFF0D5', line: '#E7E4DC', muted: '#647487', teal: '#167F86', tealTint: '#E3F2EF',
  red: '#C14D3A', blue: '#258EC2', water: '#9DDAE9',
};
export const progress = (time: number, start = 0, duration = 0.8) =>
  interpolate(time, [start, start + duration], [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
export const spokenAt = (scene: Scene, phrase: string, fallback: number) => {
  const target = phrase.split(/\s+/).map(normalize);
  const i = scene.timing.words.findIndex((_, index, words) =>
    target.every((word, j) => normalize(words[index + j]?.text || '') === word));
  return i < 0 ? fallback : scene.timing.words[i].t0;
};
