import React, { useState } from 'react';
import { useProcessStore } from '../../os/processStore';
import { useMemoryStore } from '../../os/memoryStore';
import { useSchedulerStore } from '../../os/schedulerStore';
import CpuUsageMonitor from './taskmanager/CpuUsageMonitor';
import MemoryDashboard from './taskmanager/MemoryDashboard';
import CpuSchedulingVisualizer from './taskmanager/CpuSchedulingVisualizer';
import ProcessStateFlow from './taskmanager/ProcessStateFlow';
import PerformancePanel from './taskmanager/PerformancePanel';

const TaskManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'Processes' | 'CPU Monitor' | 'Memory' | 'Scheduling' | 'State Flow' | 'Performance'>('Processes');
  
  const processes = useProcessStore(state => state.processes);
  const terminateProcess = useProcessStore(state => state.terminateProcess);
  
  const totalMemory = useMemoryStore(state => state.totalMemory);
  const usedMemory = useMemoryStore(state => state.usedMemory);
  const freeMemoryStore = useMemoryStore(state => state.freeMemory);
  
  const algorithm = useSchedulerStore(state => state.algorithm);
  const setAlgorithm = useSchedulerStore(state => state.setAlgorithm);

  const handleEndProcess = (pid: number) => {
    terminateProcess(pid);
    freeMemoryStore(pid);
  };

  const tabs = ['Processes', 'CPU Monitor', 'Memory', 'Scheduling', 'State Flow', 'Performance'] as const;

  return (
    <div className="w-full h-full flex flex-col bg-[#ece9d8] text-[11px] font-sans">
      {/* Tab Header */}
      <div className="flex bg-[#ece9d8] pt-1 px-1 border-b border-[#808080]">
        {tabs.map(tab => (
          <button 
            key={tab}
            className={`px-3 py-1 mr-0.5 rounded-t-md border border-[#808080] border-b-0 transition-all ${activeTab === tab ? 'bg-white font-bold translate-y-[1px] z-10' : 'bg-[#ece9d8] hover:bg-gray-100'}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 p-2 bg-white border-l border-r border-b border-[#808080] m-1 overflow-hidden flex flex-col shadow-[inset_1px_1px_0_white]">
        {activeTab === 'Processes' && (
          <div className="flex flex-col h-full">
            <div className="flex items-center mb-2 pb-2 border-b border-gray-300 gap-4">
              <div className="flex items-center">
                <span className="mr-2 font-bold text-sm text-blue-700">CPU Scheduler Algorithm:</span>
                <select 
                  value={algorithm} 
                  onChange={(e) => setAlgorithm(e.target.value as any)}
                  className="border-2 border-blue-500 rounded p-1 bg-blue-50 text-blue-900 font-bold text-xs"
                >
                  <option value="RR">Round Robin</option>
                  <option value="FCFS">FCFS (First-Come First-Served)</option>
                  <option value="Priority">Priority Based</option>
                </select>
              </div>
              <div className="text-gray-500 italic text-xs">Total Processes: {processes.length}</div>
            </div>
            <div className="flex-1 overflow-auto border border-gray-400">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#ece9d8] sticky top-0 z-20 shadow-sm">
                  <tr className="border-b border-gray-400">
                    <th className="p-1 border-r border-gray-300 font-normal">Image Name</th>
                    <th className="p-1 border-r border-gray-300 font-normal">PID</th>
                    <th className="p-1 border-r border-gray-300 font-normal">Burst Time</th>
                    <th className="p-1 border-r border-gray-300 font-normal">CPU %</th>
                    <th className="p-1 border-r border-gray-300 font-normal">CPU Time</th>
                    <th className="p-1 border-r border-gray-300 font-normal">Mem Usage</th>
                    <th className="p-1 border-r border-gray-300 font-normal">State</th>
                    <th className="p-1 font-normal">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {processes.map(p => (
                    <tr key={p.pid} className={`border-b border-gray-100 hover:bg-blue-600 hover:text-white group ${p.state === 'Running' ? 'bg-green-50' : ''}`}>
                      <td className="p-1 border-r border-gray-100 truncate max-w-[120px]">{p.name}</td>
                      <td className="p-1 border-r border-gray-100">{p.pid}</td>
                      <td className="p-1 border-r border-gray-100 font-bold text-blue-600 group-hover:text-white">{p.burstTime || 5} ticks</td>
                      <td className="p-1 border-r border-gray-100">{p.state === 'Running' ? '100' : '00'}</td>
                      <td className="p-1 border-r border-gray-100">{p.cpuTime}</td>
                      <td className="p-1 border-r border-gray-100">{p.memory} MB</td>
                      <td className={`p-1 border-r border-gray-100 font-bold ${p.state === 'Running' ? 'text-green-600 group-hover:text-white' : ''}`}>{p.state}</td>
                      <td className="p-1">
                        <button 
                          className="px-2 py-0.5 bg-red-600 text-white rounded font-bold hover:bg-red-700 hover:shadow shadow-sm transition group-hover:bg-red-500" 
                          onClick={(e) => { e.stopPropagation(); handleEndProcess(p.pid); }}
                        >
                          End Task
                        </button>
                      </td>
                    </tr>
                  ))}
                  {processes.length === 0 && (
                    <tr><td colSpan={8} className="p-4 text-center text-gray-500 italic">No active processes</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* OS Concept Description at bottom */}
            <div className="mt-2 p-1.5 bg-blue-50 border border-blue-200 text-blue-900 rounded text-[10px]">
              <strong>OS Concepts:</strong> Preemptive multitasking uses time slicing (quantums) to alternate running threads. 
              The OS context-switches when a time slice expires, loading the next process state.
            </div>
          </div>
        )}

        {activeTab === 'CPU Monitor' && <CpuUsageMonitor />}
        {activeTab === 'Memory' && <MemoryDashboard />}
        {activeTab === 'Scheduling' && <CpuSchedulingVisualizer />}
        {activeTab === 'State Flow' && <ProcessStateFlow />}
        {activeTab === 'Performance' && <PerformancePanel />}
      </div>
      
      <div className="bg-[#ece9d8] p-1.5 px-3 flex justify-between items-center text-[10px] text-gray-600 border-t border-[#808080]">
        <div className="flex gap-4">
          <span>Processes: {processes.length}</span>
          <span>CPU Usage: {processes.some(p => p.state === 'Running') ? '100%' : '0%'}</span>
        </div>
        <div className="flex gap-4">
          <span>Commit Charge: {usedMemory}M / {totalMemory}M</span>
        </div>
      </div>
    </div>
  );
};

export default TaskManager;
