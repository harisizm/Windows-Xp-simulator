import { create } from 'zustand';

type SystemState = 'booting' | 'running' | 'shutting_down';

interface SystemStore {
  systemState: SystemState;
  setSystemState: (state: SystemState) => void;
  restart: () => void;
}

export const useSystemStore = create<SystemStore>((set) => ({
  systemState: 'running', // default to running, but can change to booting
  setSystemState: (state) => set({ systemState: state }),
  restart: () => set({ systemState: 'booting' }),
}));
