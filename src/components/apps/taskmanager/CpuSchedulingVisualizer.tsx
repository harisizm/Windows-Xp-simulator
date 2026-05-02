import React from 'react';
import { useSchedulerStore } from '../../../os/schedulerStore';

const CpuSchedulingVisualizer: React.FC = () => {
  const executionHistory = useSchedulerStore(state => state.executionHistory);
  
  // Map PID to colors for consistency
  const getPidColor = (pid: number) => {
    const colors = ['#0058e6', '#e81123', '#00cc00', '#f1c40f', '#9b59b6', '#34495e', '#1abc9c', '#e67e22'];
    return colors[pid % colors.length];
  };

  // Divide into recent active execution vs historical logs
  const activeExecution = executionHistory.slice(-15);
  const historicExecution = executionHistory.slice(0, Math.max(0, executionHistory.length - 15));

  return (
    <div className="w-full h-full flex flex-col p-2 bg-[#ece9d8] overflow-hidden justify-between">
      <div className="flex-1 overflow-auto flex flex-col gap-3">
        {/* Active execution Gantt Chart */}
        <div className="bg-white border border-gray-400 p-2 flex flex-col h-1/2">
          <div className="text-xs font-bold mb-1 flex justify-between">
            <span>Active Timeline (Current Executing Process Blocks)</span>
            <span className="text-blue-700">Real-Time</span>
          </div>
          
          <div className="flex-1 overflow-x-auto relative flex items-center min-h-[60px]">
            {/* Timeline Axis */}
            <div className="absolute bottom-2 left-4 right-4 h-[1px] bg-gray-400"></div>
            
            {/* Execution Blocks */}
            <div className="flex gap-[1px] items-end pb-4">
              {activeExecution.map((block, i) => (
                <div 
                  key={`${block.pid}-${i}`}
                  className="flex flex-col items-center group relative"
                  style={{ width: `${Math.max(25, block.duration * 12)}px` }}
                >
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 hidden group-hover:block bg-black text-white text-[10px] p-1 rounded z-10 whitespace-nowrap">
                    {block.name} (PID: {block.pid})<br/>
                    Duration: {block.duration} ticks
                  </div>
                  
                  {/* The Block */}
                  <div 
                    className="w-full border border-black/10 transition-all duration-300 hover:brightness-110 flex items-center justify-center text-[8px] text-white font-bold"
                    style={{ 
                      height: '24px', 
                      backgroundColor: getPidColor(block.pid),
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3)'
                    }}
                  >
                    P{block.pid}
                  </div>
                  
                  {/* Label */}
                  <span className="text-[8px] text-gray-500 mt-1 truncate max-w-[35px]">
                    {block.name}
                  </span>
                </div>
              ))}
              
              {activeExecution.length === 0 && (
                <div className="text-gray-400 italic text-xs w-full text-center">CPU Idle - Waiting for workload</div>
              )}
            </div>
          </div>
        </div>

        {/* History / 5 Minutes Timeline */}
        <div className="bg-white border border-gray-400 p-2 flex flex-col h-1/2">
          <div className="text-xs font-bold mb-1 flex justify-between">
            <span>Scheduling History Timeline (Last 5 Minutes Context)</span>
            <span className="text-gray-500">Execution Log</span>
          </div>

          <div className="flex-1 overflow-auto border border-gray-200">
            {historicExecution.length > 0 ? (
              <table className="w-full text-left text-[9px]">
                <thead className="bg-gray-50 sticky top-0 border-b border-gray-300">
                  <tr>
                    <th className="p-1 font-normal">Block Index</th>
                    <th className="p-1 font-normal">Image Name</th>
                    <th className="p-1 font-normal">PID</th>
                    <th className="p-1 font-normal">Execution Time (ms)</th>
                    <th className="p-1 font-normal">Burst Consumed</th>
                  </tr>
                </thead>
                <tbody>
                  {historicExecution.map((b, idx) => (
                    <tr key={idx} className="border-b border-gray-50 hover:bg-gray-100">
                      <td className="p-1">{idx + 1}</td>
                      <td className="p-1 font-bold" style={{ color: getPidColor(b.pid) }}>{b.name}</td>
                      <td className="p-1">PID {b.pid}</td>
                      <td className="p-1">{new Date(b.startTime).toLocaleTimeString()}</td>
                      <td className="p-1">{b.duration} ticks</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-gray-400 italic text-xs p-4 text-center">No historic blocks logged yet</div>
            )}
          </div>
        </div>
      </div>

      {/* OS Concept Description at bottom */}
      <div className="mt-2 p-1.5 bg-blue-50 border border-blue-200 text-blue-900 font-sans rounded text-[10px]">
        <strong>OS Concepts:</strong> Gantt charts display context-switching intervals over a physical timeline. 
        Analyzing historical scheduling tracks burst requirements, wait delays, and total execution times.
      </div>
    </div>
  );
};

export default CpuSchedulingVisualizer;
