import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';

const root = path.dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2];
const option = (name) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? undefined : process.argv[i + 1];
};

let browser;
try {
  if (!['render', 'still'].includes(mode) || !option('--props') || !option('--output')) {
    throw new Error('Usage: node render.mjs render|still --props file.json --output file [--frame N] [--preview]');
  }
  const propsPath = path.resolve(option('--props'));
  const inputProps = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
  if (inputProps.schemaVersion !== 1 || !inputProps.scenes?.length) throw new Error('Invalid vidgen Remotion payload');
  const preview = process.argv.includes('--preview');
  const outputLocation = path.resolve(option('--output'));
  fs.mkdirSync(path.dirname(outputLocation), {recursive: true});
  console.log(`Remotion ${mode}: ${inputProps.slug}; concurrency=1; ${inputProps.durationInFrames} frames`);
  const serveUrl = await bundle({
    entryPoint: path.join(root, 'src/index.ts'),
    outDir: path.join(path.dirname(propsPath), 'bundle'),
    publicDir: path.join(path.dirname(propsPath), 'public'),
    webpackOverride: (config) => ({...config, parallelism: 1}),
  });
  const browserExecutable = option('--browser') || null;
  browser = await openBrowser('chrome', {browserExecutable, logLevel: 'error'});
  const composition = await selectComposition({
    serveUrl, id: 'EmpireVideo', inputProps, puppeteerInstance: browser,
  });
  const shared = {serveUrl, composition, inputProps, puppeteerInstance: browser, outputLocation,
    scale: preview ? 0.5 : 1, logLevel: 'error', timeoutInMilliseconds: 60000};
  if (mode === 'still') {
    await renderStill({...shared, output: outputLocation, frame: Number(option('--frame') || 0), imageFormat: 'png'});
  } else {
    let last = -1;
    await renderMedia({
      ...shared, codec: 'h264', crf: preview ? 26 : 19, pixelFormat: 'yuv420p',
      concurrency: 1, x264Preset: 'veryfast', muted: true, disallowParallelEncoding: true,
      ffmpegOverride: ({args}) => [...args.slice(0, -1), '-threads', '1', args.at(-1)],
      // Bound decoder/cache memory too. A single render owns one Chromium page.
      offthreadVideoThreads: 1, offthreadVideoCacheSizeInBytes: 128 * 1024 * 1024,
      mediaCacheSizeInBytes: 64 * 1024 * 1024,
      onProgress: ({progress}) => {
        const percent = Math.floor(progress * 10) * 10;
        if (percent > last) {last = percent; console.log(`  render ${percent}%`);}
      },
    });
  }
  if (!fs.existsSync(outputLocation) || !fs.statSync(outputLocation).size) throw new Error(`Renderer did not write ${outputLocation}`);
  console.log(`Saved: ${outputLocation}`);
} catch (error) {
  console.error(error.stack || String(error));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close({silent: true});
}
