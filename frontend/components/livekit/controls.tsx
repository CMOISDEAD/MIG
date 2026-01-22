'use client';

import {
  ControlBar,
  TrackToggle,
  DisconnectButton,
} from '@livekit/components-react';
import { Track } from 'livekit-client';

export function Controls() {
  return (
    <ControlBar className="flex items-center justify-center gap-3 p-4 border-none!">
      <TrackToggle source={Track.Source.Microphone}>Microphone</TrackToggle>
      <TrackToggle source={Track.Source.Camera}>Camera</TrackToggle>
      <DisconnectButton>Leave</DisconnectButton>
    </ControlBar>
  );
}
