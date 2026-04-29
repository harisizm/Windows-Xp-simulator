import React from 'react';
import { useProcessStore } from '../../../os/processStore';

const ProcessStateFlow: React.FC = () => {
  const processes = useProcessStore(state => state.processes);
  
  const states = [
    { id: 'New', label: 'NEW', color: 'bg-yellow-100 border-yellow-500' },
    { id: 'Ready', label: 'READY', color: 'bg-blue-100 border-blue-500' },
    { id: 'Running', label: 'RUNNING', color: 'bg-green-100 border-green-500' },
    { id: 'Waiting', label: 'WAITING', color: 'bg-orange-100 border-orange-500' },
    { id: 'Terminated', label: 'TERMINATED', color: 'bg-red-100 border-red-500' }
  ];

  const getProcessInState = (state: string) => {
    return processes.filter(p => p.state === state);
  };

  return (
    <div className="w-full h-full flex flex-col p-4 bg-[#ece9d8] overflow-auto">
      <div className="text-xs font-bold mb-6 text-gray-700 uppercase border-b border-gray-400 pb-1">
        Process Life-Cycle Transitions & Ready Queue
      </div>

      {/* State Machine Diagram */}
      <div className="flex justify-between items-start relative mb-12 min-w-[600px]">
        {/* Connection Arrows (Simplified with SVG) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" style={{ minHeight: '200px' }}>
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
            </marker>
          </defs>
          {/* New -> Ready */}
          <line x1="120" y1="40" x2="190" y2="40" stroke="#666" strokeWidth="2" markerEnd="url(#arrowhead)" />
          {/* Ready <-> Running */}
          <path d="M 320 30 Q 380 0 440 30" fill="none" stroke="#666" strokeWidth="2" markerEnd="url(#arrowhead)" />
          <path d="M 440 50 Q 380 80 320 50" fill="none" stroke="#666" strokeWidth="2" markerEnd="url(#arrowhead)" />
          {/* Running -> Terminated */}
          <line x1="570" y1="40" x2="640" y2="40" stroke="#666" strokeWidth="2" markerEnd="url(#arrowhead)" />
          {/* Running -> Waiting */}
          <line x1="510" y1="70" x2="510" y2="120" stroke="#666" strokeWidth="2" markerEnd="url(#arrowhead)" />
          {/* Waiting -> Ready */}
          <path d="M 460 145 Q 260 180 260 70" fill="none" stroke="#666" strokeWidth="2" markerEnd="url(#arrowhead)" />
        </svg>

        {states.map((state) => {
          const procInState = getProcessInState(state.id);
          const isActive = procInState.length > 0;

          return (
            <div key={state.id} className="z-10 flex flex-col items-center">
              <div 
                className={`w-32 h-16 border-2 rounded-lg flex flex-col items-center justify-center shadow-md transition-all duration-500 ${state.color} ${isActive ? 'scale-110 shadow-lg ring-2 ring-white ring-opacity-50' : 'opacity-60'}`}
              >
                <span className="text-xs font-black tracking-widest">{state.label}</span>
                <span className="text-[10px] font-bold mt-1">({procInState.length})</span>
              </div>
              
              {/* Process List under each state */}
              <div className="mt-4 flex flex-col gap-1 w-32">
                {procInState.map(p => (
                  <div key={p.pid} className="text-[9px] bg-white border border-gray-300 p-1 rounded shadow-sm flex justify-between animate-pulse">
                    <span className="truncate">{p.name}</span>
                    <span className="font-bold ml-1">#{p.pid}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Ready Queue Visualization */}
      <div className="mt-auto border-t-2 border-dashed border-gray-400 pt-4">
        <div className="text-[10px] font-bold text-gray-500 mb-2 uppercase">Ready Queue Detail</div>
        <div className="flex gap-2 items-center bg-gray-200 p-3 rounded-lg overflow-x-auto min-h-[60px] border border-gray-300">
          <div className="text-xs font-bold text-blue-800 mr-2">HEAD →</div>
          {getProcessInState('Ready').length === 0 && <div className="text-gray-400 italic text-xs">Queue Empty</div>}
          {getProcessInState('Ready').map((p, i) => (
            <React.Fragment key={p.pid}>
              <div className="bg-blue-600 text-white px-3 py-1 rounded shadow-md text-xs font-bold flex flex-col items-center min-w-[60px]">
                <span>{p.name}</span>
                <span className="text-[8px] opacity-80">PID: {p.pid}</span>
              </div>
              {i < getProcessInState('Ready').length - 1 && <div className="text-gray-400">→</div>}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProcessStateFlow;
