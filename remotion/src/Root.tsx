import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {EmpireVideo} from './EmpireVideo';
import {BuoyancyFilm} from './BuoyancyFilm';
import {PreviewNarration} from './PreviewNarration';
import type {VideoProps} from './types';

const defaults: VideoProps = {
  schemaVersion: 1, title: 'Empire', slug: 'preview', width: 1080, height: 1920,
  fps: 30, durationInFrames: 90, brand: {}, assets: {fonts: {}, logo: ''}, scenes: [],
};
const Preview = (props: VideoProps) => props.scenes.length ? <>
  {props.scenes[0]?.data.visual === 'buoyancy-film' ? <BuoyancyFilm {...props}/> : <EmpireVideo {...props}/>}
  <PreviewNarration props={props}/>
</> :
  <AbsoluteFill style={{background: '#FFFCF6', color: '#152D46', justifyContent: 'center', padding: 90,
    fontSize: 60, fontFamily: 'sans-serif'}}>Empire Remotion<br/>Load a prepared props.json to preview a video.</AbsoluteFill>;

export const Root = () => <Composition id="EmpireVideo" component={Preview}
  width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={defaults}
  calculateMetadata={({props}) => ({
    width: props.width, height: props.height, fps: props.fps, durationInFrames: props.durationInFrames,
  })}/>;
