import { create } from 'zustand';

interface Config {
  video: boolean;
  audio: boolean;
  videoDevice: string;
  audioDevice: string;
}

interface UserState {
  identity: string;
  setIdentity: (name: string) => void;
  config: Config;
  setConfig: (config: Config) => void;
}

export const useUserStore = create<UserState>((set) => ({
  identity: `User-${Math.floor(Math.random() * 1000)}`,
  setIdentity: (identity) => set({ identity }),
  config: {
    video: true,
    audio: true,
    videoDevice: '',
    audioDevice: '',
  },
  setConfig: (config) => set({ config }),
}));
