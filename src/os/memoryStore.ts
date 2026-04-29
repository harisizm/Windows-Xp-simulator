import { create } from 'zustand';

interface MemoryBlock {
  pid: number;
  size: number;
}

interface MemoryStore {
  totalMemory: number; // in MB
  usedMemory: number;
  allocations: MemoryBlock[];
  allocateMemory: (pid: number, size: number) => boolean;
  freeMemory: (pid: number) => void;
}

export const useMemoryStore = create<MemoryStore>((set, get) => ({
  totalMemory: 512, // 512MB RAM
  usedMemory: 0,
  allocations: [],
  
  allocateMemory: (pid, size) => {
    const { totalMemory, usedMemory, allocations } = get();
    
    if (usedMemory + size > totalMemory) {
      console.error(`Out of memory! Cannot allocate ${size}MB for PID ${pid}`);
      return false; // Allocation failed
    }
    
    set({
      usedMemory: usedMemory + size,
      allocations: [...allocations, { pid, size }]
    });
    
    return true; // Allocation successful
  },
  
  freeMemory: (pid) => {
    const { allocations, usedMemory } = get();
    const blocksToFree = allocations.filter(a => a.pid === pid);
    const freedAmount = blocksToFree.reduce((sum, block) => sum + block.size, 0);
    
    set({
      usedMemory: usedMemory - freedAmount,
      allocations: allocations.filter(a => a.pid !== pid)
    });
  }
}));
