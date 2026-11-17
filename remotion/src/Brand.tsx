import React, {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, Img, staticFile} from 'remotion';
import type {VideoProps} from './types';

export const EMPIRE = {
  paper: '#FFFAF2', ink: '#01193D', orange: '#F9A619', teal: '#167B83',
  water: '#7CCBD8', muted: '#5C7180', red: '#BD4E3D', cream: '#FFF3D7',
};

export function useBrandFonts(fonts: Record<string, string>) {
  const [handle] = useState(() => delayRender('Loading local Vietnamese brand fonts'));
  useEffect(() => {
    Promise.all(Object.entries(fonts).map(async ([weight, src]) => {
      const font = new FontFace('Empire', `url("${staticFile(src)}")`, {weight});
      await font.load();
      document.fonts.add(font);
    })).then(() => continueRender(handle)).catch(cancelRender);
  }, [fonts, handle]);
}

export function BrandLogo({assets, width = 260}: {assets: VideoProps['assets']; width?: number}) {
  const b = assets.logoBox;
  if (!b) return <Img src={staticFile(assets.logo)} style={{width, height: width / 4, objectFit: 'contain'}}/>;
  const scale = width / b[2];
  return <div style={{position: 'relative', width, height: b[3] * scale, overflow: 'hidden'}}>
    <Img src={staticFile(assets.logo)} style={{position: 'absolute', width: b[4] * scale,
      height: b[5] * scale, left: -b[0] * scale, top: -b[1] * scale, maxWidth: 'none'}}/>
  </div>;
}
