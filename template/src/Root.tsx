import React from 'react';
import { Composition } from 'remotion';
import { AIFrontier01 } from './Video';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="AIFrontier01"
      component={AIFrontier01}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
