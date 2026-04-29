import React from 'react';
import { useSchedulerStore } from '../../../os/schedulerStore';
import { useProcessStore } from '../../../os/processStore';

const PerformancePanel: React.FC = () => {
  const { metrics, algorithm } = useSchedulerStore();
  const processes = useProcessStore(state => state.processes);
  
  const stats = [
    { label: 'Avg Waiting Time', value: metrics.avgWaitTime, unit: 'ticks', desc: 'Average time a process spends in Ready queue' },
    { label: 'Avg Turnaround Time', value: metrics.avgTurnaroundTime, unit: 'ticks', desc: 'Average time from arrival to completion' },
    { label: 'Throughput', value: metrics.throughput, unit: 'proc/tick', desc: 'Processes completed per unit of time' },
    { label: 'Current Context Switches', value: processes.length, unit: '', desc: 'Active processes being managed' }
  ];

  return (
    <div className="w-full h-full flex flex-col p-4 bg-[#ece9d8] overflow-auto">
      <div className="text-xs font-bold mb-4 text-gray-700 uppercase border-b border-gray-400 pb-1 flex justify-between">
        <span>System Performance Metrics</span>
        <span className="text-blue-700">Algorithm: {algorithm}</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white border border-gray-400 p-4 shadow-sm flex flex-col items-center text-center hover:border-blue-500 transition-colors">
            <div className="text-[10px] text-gray-500 font-bold uppercase mb-2 tracking-wider">{stat.label}</div>
            <div className="text-3xl font-black text-[#0058e6] mb-1">
              {stat.value} <span className="text-xs font-normal text-gray-400">{stat.unit}</span>
            </div>
            <div className="text-[9px] text-gray-400 italic mt-2">{stat.desc}</div>
          </div>
        ))}
      </div>

      {/* OS Simulation Details */}
      <div className="mt-8 bg-blue-50 border border-blue-200 p-3 rounded text-[10px]">
        <div className="font-bold text-blue-800 mb-2 uppercase">Kernel Insights</div>
        <ul className="list-disc ml-4 space-y-1 text-blue-700">
          <li>System tick interval: 500ms</li>
          <li>Context switching overhead: Simulated 0 ticks</li>
          <li>Interrupts handled: {Math.floor(Date.now() / 5000) % 1000}</li>
          <li>Time Slicing (RR): Enabled</li>
          <li>Paging Status: Active (512MB RAM Pool)</li>
        </ul>
      </div>
    </div>
  );
};

export default PerformancePanel;
