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
    
    // 500ms tick for better visualization granularity
    const intervalId = window.setInterval(() => {
      get().tick();
    }, 500);
    
    set({ isRunning: true, intervalId });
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

    // 2. Identify running and ready processes
    const runningProcess = processes.find(p => p.state === 'Running');
    const readyProcesses = processes.filter(p => p.state === 'Ready' || p.state === 'New');
    
    // Transition 'New' to 'Ready'
    processes.filter(p => p.state === 'New').forEach(p => {
      updateProcessState(p.pid, 'Ready');
    });

    let nextProcess: Process | undefined = undefined;

    // 3. Scheduling Logic
    if (algorithm === 'RR') {
      if (runningProcess) {
        updateProcessState(runningProcess.pid, 'Ready');
      }
      nextProcess = readyProcesses[0] || (runningProcess ? processes.find(p => p.pid === runningProcess.pid) : undefined);
    } else if (algorithm === 'FCFS') {
      nextProcess = runningProcess || readyProcesses[0];
    } else if (algorithm === 'Priority') {
      const allActive = [...readyProcesses, ...(runningProcess ? [runningProcess] : [])];
      allActive.sort((a, b) => b.priority - a.priority);
      nextProcess = allActive[0];
      if (runningProcess && nextProcess && nextProcess.pid !== runningProcess.pid) {
        updateProcessState(runningProcess.pid, 'Ready');
      }
    }

    // 4. Update state and history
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

      // Add to execution history
      const lastBlock = executionHistory[executionHistory.length - 1];
      if (lastBlock && lastBlock.pid === nextProcess.pid) {
        // Extend last block
        const newHistory = [...executionHistory];
        newHistory[newHistory.length - 1] = { ...lastBlock, duration: lastBlock.duration + 1 };
        set({ executionHistory: newHistory.slice(-50) }); // Keep last 50 blocks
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

    // 5. Update CPU history
    const cpuUsage = nextProcess ? 100 : 0;
    set({ 
      cpuHistory: [...cpuHistory, { time: now, usage: cpuUsage }].slice(-60) 
    });

    // 6. Compute Performance Metrics
    const completedProcesses = processes.filter(p => p.state === 'Terminated'); // Note: we currently remove terminated processes
    // Since we remove them, we might need to keep a 'dead processes' list for metrics.
    // For now, compute based on active processes' progress.
    const activeProcesses = processes.filter(p => p.state !== 'Terminated');
    if (activeProcesses.length > 0) {
      const totalWait = activeProcesses.reduce((acc, p) => acc + p.waitTime, 0);
      const avgWait = totalWait / activeProcesses.length;
      
      // Simple throughput: running processes / total time (approximation)
      const throughput = processes.length > 0 ? (processes.filter(p => p.cpuTime > 0).length / (processes.length)) : 0;
      
      set({ metrics: {
        avgWaitTime: Number(avgWait.toFixed(2)),
        avgTurnaroundTime: Number((avgWait + 1).toFixed(2)), // Turnaround = wait + burst
        throughput: Number(throughput.toFixed(2))
      }});
    }
  }
}));
