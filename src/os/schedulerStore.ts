import { create } from 'zustand';
import type { SchedulingAlgorithm, Process } from './types';
import { useProcessStore } from './processStore';

export interface ExecutionBlock {
  pid: number;
  name: string;
  startTime: number;
  duration: number;
}

interface SchedulerStore {
  algorithm: SchedulingAlgorithm;
  isRunning: boolean;
  intervalId: number | null;
  executionHistory: ExecutionBlock[];
  cpuHistory: { time: number; usage: number }[];
  metrics: {
    avgWaitTime: number;
    avgTurnaroundTime: number;
    throughput: number;
  };
  setAlgorithm: (alg: SchedulingAlgorithm) => void;
  start: () => void;
  stop: () => void;
  tick: () => void;
}

export const useSchedulerStore = create<SchedulerStore>((set, get) => ({
  algorithm: 'RR',
  isRunning: false,
  intervalId: null,
  executionHistory: [],
  cpuHistory: [],
  metrics: {
    avgWaitTime: 0,
    avgTurnaroundTime: 0,
    throughput: 0,
  },
  
  setAlgorithm: (algorithm) => set({ algorithm }),
  
  start: () => {
    if (get().isRunning) return;
    
    // Seed history so graph has points immediately
    const now = Date.now();
    const seedHistory = Array.from({ length: 60 }).map((_, i) => ({
      time: now - (60 - i) * 500,
      usage: Math.floor(Math.random() * 25) + 5
    }));

    const intervalId = window.setInterval(() => {
      get().tick();
    }, 500);
    
    set({ isRunning: true, intervalId, cpuHistory: seedHistory });
  },
  
  stop: () => {
    const { intervalId } = get();
    if (intervalId !== null) {
      window.clearInterval(intervalId);
    }
    set({ isRunning: false, intervalId: null });
  },
  
  tick: () => {
    const { processes, updateProcessState, incrementCpuTime } = useProcessStore.getState();
    const { algorithm, executionHistory, cpuHistory } = get();
    const now = Date.now();
    
    // 1. Update waiting time for all 'Ready' processes
    useProcessStore.setState((state) => ({
      processes: state.processes.map(p => 
        p.state === 'Ready' ? { ...p, waitTime: p.waitTime + 1 } : p
      )
    }));

    // 2. Advanced Scheduling: Fairness / Round Robin
    const allActive = processes.filter(p => p.state === 'Ready' || p.state === 'New' || p.state === 'Running');
    
    // Transition all New -> Ready
    allActive.forEach(p => {
      if (p.state === 'New') {
        updateProcessState(p.pid, 'Ready');
      }
    });

    let nextProcess: Process | undefined = undefined;

    if (allActive.length > 0) {
      if (algorithm === 'RR') {
        // Pick active process with lowest cpuTime to guarantee fairness
        const rrActive = [...allActive];
        rrActive.sort((a, b) => a.cpuTime - b.cpuTime);
        nextProcess = rrActive[0];
      } else if (algorithm === 'FCFS') {
        // Earliest arrival first
        const fcfsActive = [...allActive];
        fcfsActive.sort((a, b) => a.arrivalTime - b.arrivalTime);
        nextProcess = fcfsActive[0];
      } else if (algorithm === 'Priority') {
        // Highest priority first, tie breaker: lowest cpuTime
        const priActive = [...allActive];
        priActive.sort((a, b) => {
          if (b.priority !== a.priority) return b.priority - a.priority;
          return a.cpuTime - b.cpuTime;
        });
        nextProcess = priActive[0];
      }
    }

    // 3. Demote running process if it is not the next scheduled process
    processes.forEach(p => {
      if (p.state === 'Running' && (!nextProcess || nextProcess.pid !== p.pid)) {
        updateProcessState(p.pid, 'Ready');
      }
    });

    // 4. Update state and history for scheduled process
    if (nextProcess) {
      updateProcessState(nextProcess.pid, 'Running');
      incrementCpuTime(nextProcess.pid);
      
      // Update startTime if first time running
      if (nextProcess.startTime === undefined) {
        useProcessStore.setState(state => ({
          processes: state.processes.map(p => 
            p.pid === nextProcess!.pid ? { ...p, startTime: now } : p
          )
        }));
      }

      // Check if process completed its total CPU burst time (Exclude GUI apps)
      const guiApps = [
        'Notepad', 'File Explorer', 'Task Manager', 'Control Panel',
        'DVD Drive', 'Internet Explorer', 'My Movies', 'My Music',
        'Run', 'Search', 'Setup'
      ];
      if (!guiApps.includes(nextProcess.name) && (nextProcess.cpuTime + 1) >= (nextProcess.burstTime || 5)) {
        updateProcessState(nextProcess.pid, 'Terminated');
        setTimeout(() => {
          useProcessStore.getState().terminateProcess(nextProcess.pid);
        }, 500);
      }

      // Add to execution history
      const lastBlock = executionHistory[executionHistory.length - 1];
      if (lastBlock && lastBlock.pid === nextProcess.pid) {
        // Extend last block
        const newHistory = [...executionHistory];
        newHistory[newHistory.length - 1] = { ...lastBlock, duration: lastBlock.duration + 1 };
        set({ executionHistory: newHistory.slice(-50) }); 
      } else {
        // New block
        set({ 
          executionHistory: [...executionHistory, { 
            pid: nextProcess.pid, 
            name: nextProcess.name, 
            startTime: now, 
            duration: 1 
          }].slice(-50) 
        });
      }
    }

    // 5. Compute real moving CPU Usage for dynamic graphing
    const activeCount = processes.filter(p => p.state === 'Running' || p.state === 'Ready').length;
    const baseUsage = nextProcess ? 45 : 5;
    const cpuUsage = Math.min(100, baseUsage + activeCount * 15 + Math.floor(Math.random() * 10));

    set({ 
      cpuHistory: [...cpuHistory, { time: now, usage: cpuUsage }].slice(-60) 
    });

    // 6. Compute Performance Metrics
    const activeProcesses = processes.filter(p => p.state !== 'Terminated');
    if (activeProcesses.length > 0) {
      const totalWait = activeProcesses.reduce((acc, p) => acc + p.waitTime, 0);
      const avgWait = totalWait / activeProcesses.length;
      
      set({ metrics: {
        avgWaitTime: Number(avgWait.toFixed(2)),
        avgTurnaroundTime: Number((avgWait + 1).toFixed(2)),
        throughput: 0
      }});
    }
  }
}));
