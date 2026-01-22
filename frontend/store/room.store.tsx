import { create } from 'zustand';
import {
  LocalVideoTrack,
  RemoteParticipant,
  RemoteTrack,
  RemoteTrackPublication,
  Room,
  RoomEvent,
} from 'livekit-client';
import { fetchToken } from '@/lib/livekit';

type TrackInfo = {
  trackPublication: RemoteTrackPublication;
  participantIdentity: string;
};

type RoomState = {
  room?: Room;
  token?: string;
  localTrack?: LocalVideoTrack;
  remoteTracks: TrackInfo[];
  error?: string;

  joinRoom: (roomName: string, username: string) => Promise<void>;
  generateToken: (roomName: string, username: string) => Promise<void>;
  leaveRoom: () => Promise<void>;
};

export const useRoomStore = create<RoomState>((set, get) => ({
  room: undefined,
  token: undefined,
  localTrack: undefined,
  remoteTracks: [],
  error: undefined,

  generateToken: async (roomName, username) => {
    try {
      const token = await fetchToken(roomName, username);
      set({ token });
    } catch (e) {
      console.error(e);
    }
  },

  joinRoom: async (roomName, username) => {
    if (get().room?.state === 'connected') return;
    try {
      set({ remoteTracks: [], error: undefined });

      // Esperar a que el token esté disponible
      let token = get().token;
      if (!token) {
        await get().generateToken(roomName, username);
        token = get().token;
      }

      if (!token) {
        throw new Error('Failed to generate token');
      }

      const room = new Room({
        adaptiveStream: true,
        dynacast: true,
      });

      room.on(RoomEvent.TrackSubscribed, (_track, publication, participant) => {
        set((state) => {
          const exists = state.remoteTracks.some(
            (t) => t.trackPublication.trackSid === publication.trackSid,
          );
          if (exists) return state;

          return {
            remoteTracks: [
              ...state.remoteTracks,
              {
                trackPublication: publication,
                participantIdentity: participant.identity,
              },
            ],
          };
        });
      });

      room.on(
        RoomEvent.TrackUnsubscribed,
        (_track: RemoteTrack, publication: RemoteTrackPublication) => {
          set((state) => ({
            remoteTracks: state.remoteTracks.filter(
              (t) => t.trackPublication.trackSid !== publication.trackSid,
            ),
          }));
        },
      );

      room.on(RoomEvent.Disconnected, () => {
        set({ room: undefined, localTrack: undefined, remoteTracks: [] });
      });

      const wsUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;
      if (!wsUrl) throw new Error('Falta NEXT_PUBLIC_LIVEKIT_URL');

      await room.connect(wsUrl, token!);

      await room.localParticipant.enableCameraAndMicrophone();

      const localVideoTrack = room.localParticipant.videoTrackPublications
        .values()
        .next().value?.videoTrack;

      set({
        room,
        // token,
        localTrack: localVideoTrack as LocalVideoTrack,
      });
    } catch (error) {
      console.error('Error joining room:', error);
      set({ error: (error as Error).message });
    }
  },

  leaveRoom: async () => {
    const { room } = get();
    if (room) {
      await room.disconnect();
    }
    set({
      room: undefined,
      token: undefined,
      localTrack: undefined,
      remoteTracks: [],
    });
  },
}));
