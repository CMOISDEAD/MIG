'use client';
import { LocalVideoTrack, RemoteVideoTrack } from 'livekit-client';
import { useEffect, useRef } from 'react';

interface VideoComponentProps {
  track: LocalVideoTrack | RemoteVideoTrack;
  participantIdentity: string;
  local?: boolean;
}

function VideoComponent({
  track,
  participantIdentity,
  local = false,
}: VideoComponentProps) {
  const videoElement = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoElement.current) {
      track.attach(videoElement.current);
    }

    return () => {
      track.detach();
    };
  }, [track]);

  return (
    <div
      id={'camera-' + participantIdentity}
      className="relative bg-stone-900 aspect-video overflow-hidden"
    >
      <div className="absolute top-0 left-0">
        <p className="text-red-500 font-bold">
          {participantIdentity + (local ? '(You)' : '')}
        </p>
      </div>
      <video ref={videoElement} id={track.sid} className="size-full" />
    </div>
  );
}

export default VideoComponent;
