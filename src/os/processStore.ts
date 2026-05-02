import { create } from 'zustand';
import type { Process, ProcessState } from './types';

interface ProcessStore {
  processes: Process[];
  nextPid: number;
  spawnProcess: (name: string, memory: number, priority?: number, initialData?: any) => number;
  terminateProcess: (pid: number) => void;
  updateProcessState: (pid: number, state: ProcessState) => void;
  updateWindowState: (pid: number, windowState: 'normal' | 'minimized' | 'maximized') => void;
  updateWindowPosition: (pid: number, x: number, y: number, width: number, height: number) => void;
  tileWindows: (direction: 'horizontally' | 'vertically') => void;
  incrementCpuTime: (pid: number) => void;
}

export const useProcessStore = create<ProcessStore>((set, get) => ({
  processes: [],
  nextPid: 1000,
  
  spawnProcess: (name, memory, priority = 1, initialData) => {
    const pid = get().nextPid;
    // Generate a default CPU burst time based on priority or random
    const burstTime = Math.floor(Math.random() * 6) + 4;
    const newProcess: Process = {
      pid,
      name,
      state: 'New',
      memory,
      priority,
      cpuTime: 0,
      windowState: 'normal',
      arrivalTime: Date.now(),
      waitTime: 0,
      initialData,
      burstTime
    };
    
    set((state) => ({
      processes: [...state.processes, newProcess],
      nextPid: state.nextPid + 1
    }));
    
    return pid;
  },
  
  terminateProcess: (pid) => {
    set((state) => ({
      processes: state.processes.filter(p => p.pid !== pid)
    }));
  },
  
  updateProcessState: (pid, newState) => {
    set((state) => ({
      processes: state.processes.map(p => 
        p.pid === pid ? { ...p, state: newState } : p
      )
    }));
  },

  updateWindowState: (pid, windowState) => {
    set((state) => ({
      processes: state.processes.map(p => 
        p.pid === pid ? { ...p, windowState } : p
      )
    }));
  },

  updateWindowPosition: (pid, x, y, width, height) => {
    set((state) => ({
      processes: state.processes.map(p => 
        p.pid === pid ? { ...p, x, y, width, height } : p
      )
    }));
  },

  tileWindows: (direction) => {
    const uiApps = ['Notepad', 'File Explorer', 'Task Manager'];
    const visibleProcesses = get().processes.filter(p => 
      uiApps.includes(p.name) && p.windowState !== 'minimized'
    );
    
    if (visibleProcesses.length === 0) return;

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight - 40; // Subtract taskbar

    set((state) => ({
      processes: state.processes.map(p => {
        const index = visibleProcesses.findIndex(vp => vp.pid === p.pid);
        if (index === -1) return p;

        if (direction === 'vertically') {
          const width = screenWidth / visibleProcesses.length;
          return { ...p, x: index * width, y: 0, width, height: screenHeight, windowState: 'normal' };
        } else {
          const height = screenHeight / visibleProcesses.length;
          return { ...p, x: 0, y: index * height, width: screenWidth, height, windowState: 'normal' };
        }
      })
    }));
  },
  
  incrementCpuTime: (pid) => {
    set((state) => ({
      processes: state.processes.map(p => 
        p.pid === pid ? { ...p, cpuTime: p.cpuTime + 1 } : p
      )
    }));
  }
}));
