export type ProcessState = 'New' | 'Ready' | 'Running' | 'Waiting' | 'Terminated';

export interface Process {
  pid: number;
  name: string;
  state: ProcessState;
  memory: number; // Memory required in MB
  priority: number;
  cpuTime: number; // Time slices consumed
  windowId?: string; // Associated window if UI-based
  windowState?: 'normal' | 'minimized' | 'maximized';
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  arrivalTime: number; // Time when process was created
  startTime?: number; // Time when process first started running
  waitTime: number; // Total ticks spent in 'Ready' state
  initialData?: any;
  burstTime: number; // Total estimated CPU time/burst required
}

export type SchedulingAlgorithm = 'FCFS' | 'RR' | 'Priority';
