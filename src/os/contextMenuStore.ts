import { create } from 'zustand';

export interface ContextMenuItem {
  label: string;
  onClick: () => void;
  icon?: string;
  disabled?: boolean;
}

interface ContextMenuStore {
  isOpen: boolean;
  x: number;
  y: number;
  items: ContextMenuItem[];
  openMenu: (x: number, y: number, items: ContextMenuItem[]) => void;
  closeMenu: () => void;
}

export const useContextMenuStore = create<ContextMenuStore>((set) => ({
  isOpen: false,
  x: 0,
  y: 0,
  items: [],
  openMenu: (x, y, items) => set({ isOpen: true, x, y, items }),
  closeMenu: () => set({ isOpen: false }),
}));
