import React from 'react';
import {Composition} from 'remotion';
import {Smoke} from './Smoke';
export const Root: React.FC = () => (
  <>
    <Composition id="Smoke" component={Smoke} durationInFrames={60} fps={30} width={1280} height={720} />
    <Composition id="SmokeVertical" component={Smoke} durationInFrames={60} fps={30} width={720} height={1280} />
  </>
);
