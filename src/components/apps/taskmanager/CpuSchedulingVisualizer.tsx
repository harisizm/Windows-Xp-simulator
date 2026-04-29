import React from 'react';
import { useSchedulerStore } from '../../../os/schedulerStore';

const CpuSchedulingVisualizer: React.FC = () => {
  const executionHistory = useSchedulerStore(state => state.executionHistory);
  
  // Map PID to colors for consistency
  const getPidColor = (pid: number) => {
    const colors = ['#0058e6', '#e81123', '#00cc00', '#f1c40f', '#9b59b6', '#34495e', '#1abc9c', '#e67e22'];
    return colors[pid % colors.length];
  };

  return (
    <div className="w-full h-full flex flex-col p-2 bg-[#ece9d8] overflow-hidden">
      <div className="text-xs font-bold mb-2 flex justify-between">
        <span>CPU Scheduling Gantt Chart (Timeline)</span>
        <span className="text-blue-700">Real-Time</span>
      </div>
      
      <div className="flex-1 bg-white border border-gray-400 p-4 overflow-x-auto relative flex items-center min-h-[150px]">
        {/* Timeline Axis */}
        <div className="absolute bottom-2 left-4 right-4 h-[1px] bg-gray-400"></div>
        
        {/* Execution Blocks */}
        <div className="flex gap-[1px] h-20 items-end">
          {executionHistory.map((block, i) => (
            <div 
              key={`${block.pid}-${i}`}
              className="flex flex-col items-center group relative"
              style={{ width: `${block.duration * 10}px` }}
            >
              {/* Tooltip */}
              <div className="absolute bottom-full mb-2 hidden group-hover:block bg-black text-white text-[10px] p-1 rounded z-10 whitespace-nowrap">
                {block.name} (PID: {block.pid})<br/>
                Duration: {block.duration} ticks
              </div>
              
              {/* The Block */}
              <div 
                className="w-full border border-black/10 transition-all duration-300 hover:brightness-110"
                style={{ 
                  height: '40px', 
                  backgroundColor: getPidColor(block.pid),
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3)'
                }}
              ></div>
              
              {/* Label */}
              <span className="text-[8px] text-gray-500 mt-1 rotate-45 origin-left truncate max-w-[40px]">
                {block.name}
              </span>
            </div>
          ))}
          
          {executionHistory.length === 0 && (
            <div className="text-gray-400 italic text-xs w-full text-center">CPU Idle - No scheduling data</div>
          )}
        </div>
      </div>
      
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="text-[10px] font-bold mr-2 uppercase text-gray-600">Legend:</span>
        {Array.from(new Set(executionHistory.map(b => b.pid))).map(pid => {
          const name = executionHistory.find(b => b.pid === pid)?.name;
          return (
            <div key={pid} className="flex items-center gap-1">
              <div className="w-3 h-3 border border-black/20" style={{ backgroundColor: getPidColor(pid) }}></div>
              <span className="text-[10px]">{name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CpuSchedulingVisualizer;
