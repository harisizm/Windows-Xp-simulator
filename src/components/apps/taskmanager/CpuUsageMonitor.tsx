import React from 'react';
import { ResponsiveLine } from '@nivo/line';
import { useSchedulerStore } from '../../../os/schedulerStore';

const CpuUsageMonitor: React.FC = () => {
  const cpuHistory = useSchedulerStore(state => state.cpuHistory);

  const data = [
    {
      id: 'CPU Usage',
      color: '#00ff00',
      data: cpuHistory.map((h, i) => ({
        x: i,
        y: h.usage
      }))
    }
  ];

  return (
    <div className="w-full h-full bg-black p-2 flex flex-col border border-green-900">
      <div className="text-[#00ff00] text-[10px] font-mono mb-1">CPU Usage History (%)</div>
      <div className="flex-1">
        <ResponsiveLine
          data={data}
          margin={{ top: 5, right: 5, bottom: 20, left: 30 }}
          xScale={{ type: 'linear' }}
          yScale={{ type: 'linear', min: 0, max: 100 }}
          axisTop={null}
          axisRight={null}
          axisBottom={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: 0,
            legend: 'Time',
            legendOffset: 36,
            legendPosition: 'middle',
            format: () => ''
          }}
          axisLeft={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: 0,
            legend: '%',
            legendOffset: -25,
            legendPosition: 'middle',
            tickValues: [0, 50, 100]
          }}
          enableGridX={true}
          enableGridY={true}
          gridYValues={[0, 25, 50, 75, 100]}
          colors={['#00ff00']}
          lineWidth={2}
          enablePoints={false}
          useMesh={true}
          theme={{
            axis: {
              ticks: { text: { fill: '#00ff00', fontSize: 8 } },
              legend: { text: { fill: '#00ff00', fontSize: 8 } }
            },
            grid: {
              line: { stroke: '#004400', strokeWidth: 1 }
            }
          }}
          animate={false}
        />
      </div>
    </div>
  );
};

export default CpuUsageMonitor;
