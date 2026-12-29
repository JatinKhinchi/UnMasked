import React from 'react';
import {Composition} from 'remotion';
import {Smoke} from './Smoke';
import {Sample} from './Sample';
import {Haldighati} from './projects/haldighati/Haldighati';
import {HaldiShort} from './projects/haldi_short/Short';
import {HaldiLong, TOTAL} from './projects/haldi_long/Long';
import {Rajasthan} from './projects/rajasthan/Rajasthan';
export const Root: React.FC = () => (
  <>
    <Composition id="Smoke" component={Smoke} durationInFrames={60} fps={30} width={1280} height={720} />
    <Composition id="SmokeVertical" component={Smoke} durationInFrames={60} fps={30} width={720} height={1280} />
    <Composition id="Sample" component={Sample} durationInFrames={600} fps={30} width={1920} height={1080} />
    <Composition id="Rajasthan" component={Rajasthan} durationInFrames={600} fps={30} width={1920} height={1080} />
    <Composition id="Haldighati" component={Haldighati} durationInFrames={600} fps={30} width={1920} height={1080} />
    <Composition id="HaldiShort" component={HaldiShort} durationInFrames={2376} fps={30} width={1080} height={1920} />
    <Composition id="HaldiLong" component={HaldiLong} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
  </>
);
