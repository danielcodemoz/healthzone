import { create } from 'zustand';

export const DEMO_MODE_NOTE =
  'Modo de demonstração neste browser — o servidor não está disponível. Os dados ficam neste dispositivo.';

interface DemoModeState {
  ready: boolean;
  demo: boolean;
  mark: (demo: boolean) => void;
}

export const useDemoMode = create<DemoModeState>((set) => ({
  ready: false,
  demo: false,
  mark: (demo) => set({ ready: true, demo }),
}));
