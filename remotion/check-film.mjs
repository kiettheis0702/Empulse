import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {build} from 'esbuild';

const propsPath = path.resolve(process.argv[2]);
const props = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
const result = await build({entryPoints: [path.resolve('remotion/src/motion-kit.ts')], bundle: true,
  platform: 'node', format: 'esm', write: false, logLevel: 'silent'});
const {buoyancyState, eventTime} = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);
const fps = props.fps;
const state = time => buoyancyState(props, time);
const at = (i, key) => eventTime(props, i, key);
let probes = 0;
const check = (label, fn) => {fn(); probes++; console.log(`PASS ${label}`);};

check('Same time, same state after backward seeking', () => {
  for (const t of [0, 3, 13, 23, 31, 39, 47]) {
    const before = state(t); state(48); state(0);
    assert.deepEqual(state(t), before);
  }
});
check('No camera or ship teleport at scene boundaries', () => {
  for (const scene of props.scenes.slice(1)) {
    const t = scene.from / fps, a = state(t - 1 / fps), b = state(t);
    assert.ok(Math.abs(a.x - b.x) < 20, scene.id);
    assert.ok(Math.abs(a.y - b.y) < 20, scene.id);
    assert.ok(Math.abs(a.scale - b.scale) < .025, scene.id);
    assert.ok(Math.abs(a.flood - b.flood) < .08, scene.id);
  }
});
check('No cargo before the narration cue; cargo settles the ship deeper', () => {
  const before = state(at(3, 'cargo') - .05), after = state(at(3, 'cargo') + 2.3);
  assert.equal(before.cargo, 0); assert.equal(after.cargo, 1);
  assert.ok(after.y - before.y > 55);
  assert.ok(after.buoyancy > before.buoyancy);
});
check('Loaded ship reaches force equilibrium', () => {
  const s = state(at(3, 'cargo') + 2.5);
  assert.equal(s.mass, s.buoyancy);
});
check('Dry compartments remain dry before flooding', () => {
  for (const t of [0, 15, 25, at(4, 'flood') - .01]) assert.equal(state(t).flood, 0);
});
check('Inflow surface never rises above surrounding water', () => {
  for (let frame = 0; frame < props.durationInFrames; frame++) {
    const s = state(frame / fps);
    if (s.flood > 0) assert.ok(s.y + s.insideWaterline * s.scale >= s.waterline - .001);
  }
});
check('Flooded ship exceeds illustrated buoyancy and sinks', () => {
  const s = state(at(4, 'sink') + 1.4);
  assert.ok(s.flood > .9); assert.ok(s.mass > s.buoyancy);
  assert.ok(s.y > 1100);
});
check('Recap explicitly restores the original empty hull', () => {
  const s = state(props.scenes[5].from / fps + 2);
  assert.equal(s.flood, 0); assert.equal(s.cargo, 0); assert.equal(s.recap, 1);
});
check('Missing aligned word cue fails visibly, without silent timing fallback', () => {
  const broken = structuredClone(props);
  broken.scenes[3].timing.words = [];
  assert.throws(() => buoyancyState(broken, 30), /absent from aligned words/);
});
const report = {probes, passed: probes, fps, durationInFrames: props.durationInFrames,
  events: props.scenes.flatMap((s, i) => Object.keys(s.data.motionCues || {}).map(key => ({scene: s.id, key, time: at(i, key)})))};
fs.writeFileSync(path.join(path.dirname(propsPath), 'motion-probes.json'), JSON.stringify(report, null, 2));
console.log(`${probes}/${probes} motion probes passed`);
