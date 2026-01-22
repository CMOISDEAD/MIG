'use client';

import { cn } from '@/lib/utils';
import {
  GridLayout,
  ParticipantTile,
  useParticipants,
  useTracks,
  RoomAudioRenderer,
  FocusLayoutContainer,
  FocusLayout,
  LayoutContextProvider,
  useCreateLayoutContext,
  WidgetState,
  usePinnedTracks,
  CarouselLayout,
  isTrackReference,
  TrackReferenceOrPlaceholder,
  ConnectionStateToast,
} from '@livekit/components-react';
import { RoomEvent, Track } from 'livekit-client';
import { ComponentType, useEffect, useRef, useState } from 'react';

interface Props {
  SettingsComponent: ComponentType;
}

export function ParticipantGrid({ SettingsComponent }: Props) {
  const participants = useParticipants();
  const [widgetState, setWidgetState] = useState<WidgetState>({
    showChat: false,
    unreadMessages: 0,
    showSettings: false,
  });
  const lastAutoFocusedScreenShareTrack =
    useRef<TrackReferenceOrPlaceholder | null>(null);

  const layoutContext = useCreateLayoutContext();

  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { updateOnlyOn: [RoomEvent.ActiveSpeakersChanged], onlySubscribed: false },
  );

  const handleWidgetUpdate = (state: WidgetState) => {
    setWidgetState(state);
  };

  const focusTrack = usePinnedTracks(layoutContext)?.[0];
  const carouselTracks = tracks;
  const screenShareTracks = tracks
    .filter(isTrackReference)
    .filter((track) => track.publication.source === Track.Source.ScreenShare);

  useEffect(() => {
    if (
      screenShareTracks.some((track) => track.publication.isSubscribed) &&
      lastAutoFocusedScreenShareTrack.current === null
    ) {
      console.debug('auto set screen share focus:', {
        newScreenShareTrack: screenShareTracks[0],
      });

      layoutContext.pin.dispatch?.({
        msg: 'set_pin',
        trackReference: screenShareTracks[0],
      });
      lastAutoFocusedScreenShareTrack.current = screenShareTracks[0];
    } else if (
      lastAutoFocusedScreenShareTrack.current &&
      !screenShareTracks.some(
        (track) =>
          track.publication.trackSid ===
          lastAutoFocusedScreenShareTrack.current?.publication?.trackSid,
      )
    ) {
      console.debug('auto clearing screen share focus');
      layoutContext.pin.dispatch?.({ msg: 'clear_pin' });
      lastAutoFocusedScreenShareTrack.current = null;
    }

    if (focusTrack && !isTrackReference(focusTrack)) {
      const updateFocusTrack = tracks.find(
        (track) =>
          track.participant.identity === focusTrack.participant.identity &&
          track.source === focusTrack.source,
      );

      if (
        updateFocusTrack != focusTrack &&
        isTrackReference(updateFocusTrack)
      ) {
        layoutContext.pin.dispatch?.({
          msg: 'set_pin',
          trackReference: updateFocusTrack,
        });
      }
    }
  }, [
    screenShareTracks
      .map(
        (ref) => `${ref.publication.trackSid}_${ref.publication.isSubscribed}`,
      )
      .join(),
    focusTrack?.publication?.trackSid,
    tracks,
  ]);

  if (participants.length === 0) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <div className="text-center space-y-2">
          <p className="text-muted-foreground text-lg">
            Waiting Participants...
          </p>
          <p className="text-muted-foreground text-sm">
            Invite another users to join in the room
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <LayoutContextProvider
        value={layoutContext}
        onWidgetChange={handleWidgetUpdate}
      >
        {!focusTrack ? (
          <GridLayout tracks={tracks} className="h-full w-full gap-2 p-2">
            <ParticipantTile className="rounded-md" />
          </GridLayout>
        ) : (
          <FocusLayoutContainer>
            <CarouselLayout tracks={carouselTracks}>
              <ParticipantTile />
            </CarouselLayout>
            {focusTrack && <FocusLayout trackRef={focusTrack} />}
          </FocusLayoutContainer>
        )}
      </LayoutContextProvider>
      <RoomAudioRenderer />
      <ConnectionStateToast />
      {SettingsComponent && (
        <div className={cn(widgetState.showSettings ? 'block' : 'none')}>
          <SettingsComponent />
        </div>
      )}
    </div>
  );
}
