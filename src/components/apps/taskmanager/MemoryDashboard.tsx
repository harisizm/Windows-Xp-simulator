import React from 'react';
import { ResponsivePie } from '@nivo/pie';
import { ResponsiveBar } from '@nivo/bar';
import { useMemoryStore } from '../../../os/memoryStore';
import { useProcessStore } from '../../../os/processStore';

const MemoryDashboard: React.FC = () => {
  const { totalMemory, usedMemory } = useMemoryStore();
  const processes = useProcessStore(state => state.processes);

  const pieData = [
    { id: 'Used', label: 'Used', value: usedMemory, color: '#00cc00' },
    { id: 'Free', label: 'Free', value: totalMemory - usedMemory, color: '#444444' }
  ];

  const barData = processes.slice(0, 10).map(p => ({
    name: p.name,
    memory: p.memory
  }));

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-auto p-2 bg-[#ece9d8]">
      <div className="flex gap-4 h-44">
        <div className="flex-1 bg-white border border-gray-400 p-2 flex flex-col">
          <div className="text-xs font-bold border-b mb-2">Memory Distribution (MB)</div>
          <div className="flex-1">
            <ResponsivePie
              data={pieData}
              margin={{ top: 10, right: 10, bottom: 10, left: 10 }}
              innerRadius={0.5}
              padAngle={0.7}
              cornerRadius={3}
              colors={{ datum: 'data.color' }}
              borderWidth={1}
              borderColor={{ from: 'color', modifiers: [['darker', 0.2]] }}
              enableArcLinkLabels={true}
              arcLinkLabelsTextColor="#333333"
              arcLabelsSkipAngle={10}
              arcLabelsTextColor="#ffffff"
            />
          </div>
        </div>
        <div className="w-48 bg-white border border-gray-400 p-2 flex flex-col justify-center items-center">
          <div className="text-xl font-bold text-green-700">{Math.round((usedMemory / totalMemory) * 100)}%</div>
          <div className="text-[10px] text-gray-600 uppercase">Memory Load</div>
          <div className="mt-2 text-xs text-gray-500">{usedMemory}MB / {totalMemory}MB</div>
        </div>
      </div>

      <div className="flex-1 bg-white border border-gray-400 p-2 flex flex-col min-h-[140px]">
        <div className="text-xs font-bold border-b mb-2">Per-Process Memory Allocation</div>
        <div className="flex-1">
          <ResponsiveBar
            data={barData}
            keys={['memory']}
            indexBy="name"
            margin={{ top: 10, right: 10, bottom: 30, left: 60 }}
            padding={0.3}
            layout="horizontal"
            valueScale={{ type: 'linear' }}
            colors={['#0058e6']}
            borderColor={{ from: 'color', modifiers: [['darker', 1.6]] }}
            axisBottom={{
              tickSize: 5,
              tickPadding: 5,
              tickRotation: 0,
              legend: 'Memory (MB)',
              legendPosition: 'middle',
              legendOffset: 25
            }}
            axisLeft={{
              tickSize: 5,
              tickPadding: 5,
              tickRotation: 0,
            }}
            labelSkipWidth={12}
            labelSkipHeight={12}
            labelTextColor="#ffffff"
            role="application"
          />
        </div>
      </div>

      {/* OS Concept Description at bottom */}
      <div className="mt-1 p-1.5 bg-blue-50 border border-blue-200 text-blue-900 font-sans rounded text-[10px] flex-shrink-0">
        <strong>OS Concepts:</strong> Memory managers use virtual and physical memory address spaces to load programs. 
        Page allocation allows contiguous virtual ranges to map to non-contiguous physical RAM blocks.
      </div>
    </div>
  );
};

export default MemoryDashboard;
