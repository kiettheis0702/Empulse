// One browser / one still at a time. Captures the actual composition, not a mock.
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';

const propsPath = path.resolve(process.argv[2]);
const frames = process.argv.slice(3).map(Number);
if (!frames.length || frames.some(n => !Number.isInteger(n) || n < 0)) throw new Error('Pass props.json and integer frames');
const inputProps = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
const out = path.join(path.dirname(propsPath), 'design-review');
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('remotion/src/index.ts'),
  outDir: path.join(path.dirname(propsPath), 'review-bundle'), publicDir: path.join(path.dirname(propsPath), 'public'),
  webpackOverride: config => ({...config, parallelism: 1})});
const browser = await openBrowser('chrome', {browserExecutable: 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {
  const composition = await selectComposition({serveUrl, id: 'EmpireVideo', inputProps, puppeteerInstance: browser});
  for (const frame of frames) {
    const output = path.join(out, `frame-${String(frame).padStart(4, '0')}.png`);
    await renderStill({serveUrl, composition, inputProps, puppeteerInstance: browser, frame, output,
      imageFormat: 'png', scale: .6, logLevel: 'error'});
    console.log(output);
  }
} finally {await browser.close({silent: true});}
