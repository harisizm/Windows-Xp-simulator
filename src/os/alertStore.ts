import { create } from 'zustand';

interface Alert {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error';
}

interface AlertStore {
  alerts: Alert[];
  showAlert: (title: string, message: string, type?: 'info' | 'warning' | 'error') => void;
  closeAlert: (id: string) => void;
}

export const useAlertStore = create<AlertStore>((set) => ({
  alerts: [],
  showAlert: (title, message, type = 'info') => {
    const id = Math.random().toString(36).substring(7);
    set((state) => ({
      alerts: [...state.alerts, { id, title, message, type }]
    }));
  },
  closeAlert: (id) => {
    set((state) => ({
      alerts: state.alerts.filter((a) => a.id !== id)
    }));
  }
}));

// Helper to replace window.alert
export const showXpAlert = (message: string, title: string = 'Windows XP') => {
  useAlertStore.getState().showAlert(title, message);
};
