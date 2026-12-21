import React from 'react';
import {getRemotionEnvironment, Html5Audio, Sequence, staticFile} from 'remotion';
import type {VideoProps} from './types';

// Python still masters and mixes the final soundtrack. Preview uses the same
// cached speech files at their exact offsets, without calling any TTS service.
export function PreviewNarration({props}: {props: VideoProps}) {
  if (getRemotionEnvironment().isRendering) return null;
  return <>{props.scenes.map(scene => scene.narrationSrc ?
    <Sequence key={scene.id} name={`Lời đọc · ${scene.id}`}
      from={scene.from + Math.round(scene.timing.voice_offset * props.fps)}
      durationInFrames={scene.durationInFrames - Math.round(scene.timing.voice_offset * props.fps)} layout="none">
      <Html5Audio src={staticFile(scene.narrationSrc)}/>
    </Sequence> : null)}</>;
}
