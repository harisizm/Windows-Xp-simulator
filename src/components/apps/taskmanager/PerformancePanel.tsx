import React from 'react';
import { useSchedulerStore } from '../../../os/schedulerStore';
import { useProcessStore } from '../../../os/processStore';

const PerformancePanel: React.FC = () => {
  const { metrics, algorithm } = useSchedulerStore();
  const processes = useProcessStore(state => state.processes);
  
  const stats = [
    { label: 'Avg Waiting Time', value: metrics.avgWaitTime, unit: 'ticks', desc: 'Average time a process spends in Ready queue' },
    { label: 'Avg Turnaround Time', value: metrics.avgTurnaroundTime, unit: 'ticks', desc: 'Average time from arrival to completion' },
    { label: 'Total Burst Remaining', value: processes.reduce((acc, p) => acc + (p.burstTime || 0), 0), unit: 'ticks', desc: 'Active workload burst remaining' },
    { label: 'Current Context Switches', value: processes.length, unit: '', desc: 'Active processes being managed' }
  ];

  return (
    <div className="w-full h-full flex flex-col p-2 bg-[#ece9d8] overflow-auto justify-between">
      <div className="flex-1 overflow-auto flex flex-col gap-4">
        <div className="text-xs font-bold text-gray-700 uppercase border-b border-gray-400 pb-1 flex justify-between">
          <span>System Performance Metrics</span>
          <span className="text-blue-700">Algorithm: {algorithm}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white border border-gray-400 p-3 shadow-sm flex flex-col items-center text-center hover:border-blue-500 transition-colors">
              <div className="text-[9px] text-gray-500 font-bold uppercase mb-1 tracking-wider">{stat.label}</div>
              <div className="text-2xl font-black text-[#0058e6] mb-1">
                {stat.value} <span className="text-xs font-normal text-gray-400">{stat.unit}</span>
              </div>
              <div className="text-[8px] text-gray-400 italic mt-1">{stat.desc}</div>
            </div>
          ))}
        </div>

        {/* OS Simulation Details */}
        <div className="bg-blue-50 border border-blue-200 p-2 rounded text-[10px]">
          <div className="font-bold text-blue-800 mb-1 uppercase">Kernel Insights</div>
          <ul className="list-disc ml-4 space-y-0.5 text-blue-700">
            <li>System tick interval: 500ms</li>
            <li>Context switching overhead: Simulated 0 ticks</li>
            <li>Time Slicing (Round Robin): Active</li>
            <li>Paging Status: Active (512MB RAM Pool)</li>
          </ul>
        </div>
      </div>

      {/* OS Concept Description at bottom */}
      <div className="mt-2 p-1.5 bg-blue-50 border border-blue-200 text-blue-900 font-sans rounded text-[10px]">
        <strong>OS Concepts:</strong> Performance evaluation tracks turnaround and waiting time to analyze scheduler efficiency. 
        Throughput indicates execution rate, while minimizing wait overhead maximizes CPU utilization.
      </div>
    </div>
  );
};

export default PerformancePanel;
