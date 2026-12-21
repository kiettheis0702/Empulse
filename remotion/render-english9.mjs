// Render the standalone English 9 review video (silent; voice is added later).
// node render-english9.mjs still --frames 30,120,... [--debug]   -> work/english9-motion/stills/f<N>.png
// node render-english9.mjs render                                -> output/english9-motion.mp4
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';

const root = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(root, '..');
const mode = process.argv[2];
const opt = (n) => {const i = process.argv.indexOf(n); return i < 0 ? undefined : process.argv[i + 1];};
const inputProps = {debug: process.argv.includes('--debug')};

let browser;
try {
  const serveUrl = await bundle({
    entryPoint: path.join(root, opt('--entry') || 'src/english9/Main.tsx'),
    outDir: path.join(repo, 'work/english9-motion/bundle'),
    publicDir: path.join(repo, 'projects/english9-motion/public'),
    webpackOverride: (c) => ({...c, parallelism: 1}),
  });
  browser = await openBrowser('chrome', {logLevel: 'error'});
  const composition = await selectComposition({serveUrl, id: 'English9', inputProps, puppeteerInstance: browser});
  console.log(`English9: ${composition.durationInFrames} frames @ ${composition.fps}fps`);
  if (mode === 'still') {
    const dir = path.join(repo, opt('--stills') || 'work/english9-motion/stills');
    fs.mkdirSync(dir, {recursive: true});
    for (const f of (opt('--frames') || '0').split(',').map(Number)) {
      const output = path.join(dir, `f${String(f).padStart(5, '0')}.png`);
      await renderStill({serveUrl, composition, inputProps, puppeteerInstance: browser, output, frame: f,
        scale: Number(opt('--scale') || .5), logLevel: 'error'});
      console.log('still', output);
    }
  } else if (mode === 'render') {
    const outputLocation = path.join(repo, opt('--output') || 'output/english9-motion.mp4');
    let last = -1;
    await renderMedia({serveUrl, composition, inputProps, puppeteerInstance: browser, outputLocation,
      codec: 'h264', crf: 18, pixelFormat: 'yuv420p', concurrency: 1, x264Preset: 'medium', muted: true,
      disallowParallelEncoding: true, logLevel: 'error', timeoutInMilliseconds: 60000,
      onProgress: ({progress}) => {const p = Math.floor(progress * 20) * 5; if (p > last) {last = p; console.log(`render ${p}%`);}},
    });
    console.log('Saved', outputLocation);
  } else throw new Error('mode: still|render');
} catch (e) {
  console.error(e.stack || String(e));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close({silent: true});
}
