import React from 'react';
import { useSchedulerStore } from '../../../os/schedulerStore';

const CpuUsageMonitor: React.FC = () => {
  const cpuHistory = useSchedulerStore(state => state.cpuHistory);

  // Fill array up to 60 data points so the grid is fully drawn
  const historySize = 60;
  const dataPoints = [...Array(historySize)].map((_, i) => {
    const idx = i - (historySize - cpuHistory.length);
    if (idx >= 0 && cpuHistory[idx]) {
      return cpuHistory[idx].usage;
    }
    return 0;
  });

  const width = 450;
  const height = 180;
  const maxVal = 100;

  // Generate SVG Path for the line graph
  const pointsStr = dataPoints.map((val, i) => {
    const x = (i / (historySize - 1)) * width;
    const y = height - (val / maxVal) * height;
    return `${x},${y}`;
  }).join(' ');

  // Generate SVG Path for the filled area below the line
  const fillStr = `${pointsStr} ${width},${height} 0,${height}`;

  return (
    <div className="w-full h-full bg-black p-2 flex flex-col border border-green-900 justify-between select-none font-mono">
      <div>
        <div className="text-[#00ff00] text-[10px] font-bold mb-1 flex justify-between">
          <span>CPU Usage History (%)</span>
          <span>Current: {cpuHistory.length > 0 ? cpuHistory[cpuHistory.length - 1].usage : 0}%</span>
        </div>
        
        {/* SVG Manual Graph */}
        <div className="relative border border-[#004400] bg-[#0c1808] w-full h-[180px] overflow-hidden">
          {/* Background Grid Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {/* Horizontal Grid */}
            <line x1="0" y1="45" x2="100%" y2="45" stroke="#004400" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="0" y1="90" x2="100%" y2="90" stroke="#004400" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="0" y1="135" x2="100%" y2="135" stroke="#004400" strokeWidth="0.5" strokeDasharray="3 3" />

            {/* Vertical Grid */}
            {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => (
              <line
                key={v}
                x1={`${v}%`}
                y1="0"
                x2={`${v}%`}
                y2="100%"
                stroke="#004400"
                strokeWidth="0.5"
                strokeDasharray="3 3"
              />
            ))}

            {/* Filled Area below line graph */}
            {pointsStr && (
              <polygon
                points={fillStr}
                fill="url(#greenGradient)"
                opacity="0.25"
              />
            )}

            {/* The Line Graph itself */}
            {pointsStr && (
              <polyline
                fill="none"
                stroke="#00ff00"
                strokeWidth="2"
                points={pointsStr}
              />
            )}

            {/* Color definition for background gradient */}
            <defs>
              <linearGradient id="greenGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#00ff00" />
                <stop offset="100%" stopColor="#000000" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* OS Concept Description at bottom */}
      <div className="mt-2 p-1.5 bg-blue-50 border border-blue-200 text-blue-900 font-sans rounded text-[10px]">
        <strong>OS Concepts:</strong> Operating systems monitor processor utilization over time slices by tracking the delta in execution times between periodic kernel samples. This visualizes moving CPU load averages.
      </div>
    </div>
  );
};

export default CpuUsageMonitor;
