import React from 'react';
import { useProcessStore } from '../../../os/processStore';

const ProcessStateFlow: React.FC = () => {
  const processes = useProcessStore(state => state.processes);
  
  const getProcessInState = (state: string) => {
    return processes.filter(p => p.state === state);
  };

  return (
    <div className="w-full h-full flex flex-col p-2 bg-[#ece9d8] overflow-auto justify-between">
      <div className="flex-1 overflow-auto flex flex-col gap-4">
        <div className="text-xs font-bold text-gray-700 uppercase border-b border-gray-400 pb-1">
          Operating System Process State Transitions
        </div>

        {/* Responsive State Machine Container */}
        <div className="relative bg-white border border-gray-400 p-2 rounded h-[210px] w-full min-w-[500px] overflow-hidden select-none">
          {/* SVG Connection Arrows using viewBox for percentage-like scaling */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
                <polygon points="0 0, 6 3, 0 6" fill="#1d4ed8" />
              </marker>
            </defs>
            
            {/* New -> Ready */}
            <path d="M 17 22 L 28 22" stroke="#1d4ed8" strokeWidth="0.8" strokeDasharray="1 1" fill="none" markerEnd="url(#arrowhead)" />
            
            {/* Ready -> Running (Dispatcher) */}
            <path d="M 40 18 Q 50 12 59 18" stroke="#1d4ed8" strokeWidth="0.8" fill="none" markerEnd="url(#arrowhead)" />

            {/* Running -> Ready (Interrupt / Timeout) */}
            <path d="M 59 26 Q 50 32 40 26" stroke="#1d4ed8" strokeWidth="0.8" fill="none" markerEnd="url(#arrowhead)" />

            {/* Running -> Terminated */}
            <path d="M 72 22 L 81 22" stroke="#1d4ed8" strokeWidth="0.8" fill="none" markerEnd="url(#arrowhead)" />

            {/* Running -> Waiting */}
            <path d="M 68 33 Q 65 72 56 72" stroke="#1d4ed8" strokeWidth="0.6" strokeDasharray="1 1" fill="none" markerEnd="url(#arrowhead)" />

            {/* Waiting -> Ready */}
            <path d="M 46 72 Q 35 72 34 33" stroke="#1d4ed8" strokeWidth="0.6" strokeDasharray="1 1" fill="none" markerEnd="url(#arrowhead)" />
          </svg>

          {/* NEW Node */}
          <div className="absolute top-[8%] left-[4%] w-[15%] z-10">
            <div className={`w-full h-11 border-2 border-yellow-500 bg-yellow-50 flex flex-col items-center justify-center rounded shadow font-bold text-[10px] ${getProcessInState('New').length > 0 ? 'ring-2 ring-yellow-400 bg-yellow-100' : 'opacity-70'}`}>
              <span>NEW</span>
              <span className="text-[9px]">({getProcessInState('New').length})</span>
            </div>
            <div className="mt-1 text-[7px] flex flex-col gap-0.5 max-h-[40px] overflow-y-auto">
              {getProcessInState('New').map(p => (
                <div key={p.pid} className="bg-white border border-gray-200 p-0.5 rounded text-center truncate" title={`${p.name} (#${p.pid})`}>
                  {p.name} (#{p.pid})
                </div>
              ))}
            </div>
          </div>

          {/* READY Node */}
          <div className="absolute top-[8%] left-[27%] w-[15%] z-10">
            <div className={`w-full h-11 border-2 border-blue-500 bg-blue-50 flex flex-col items-center justify-center rounded shadow font-bold text-[10px] ${getProcessInState('Ready').length > 0 ? 'ring-2 ring-blue-400 bg-blue-100' : 'opacity-70'}`}>
              <span>READY</span>
              <span className="text-[9px]">({getProcessInState('Ready').length})</span>
            </div>
            <div className="mt-1 text-[7px] flex flex-col gap-0.5 max-h-[40px] overflow-y-auto">
              {getProcessInState('Ready').map(p => (
                <div key={p.pid} className="bg-white border border-gray-200 p-0.5 rounded text-center font-bold truncate" title={`${p.name} (#${p.pid})`}>
                  {p.name} (#{p.pid})
                </div>
              ))}
            </div>
          </div>

          {/* RUNNING Node */}
          <div className="absolute top-[8%] left-[58%] w-[15%] z-10">
            <div className={`w-full h-11 border-2 border-green-500 bg-green-50 flex flex-col items-center justify-center rounded shadow font-bold text-[10px] ${getProcessInState('Running').length > 0 ? 'ring-2 ring-green-400 bg-green-100 animate-pulse' : 'opacity-70'}`}>
              <span>RUNNING</span>
              <span className="text-[9px]">({getProcessInState('Running').length})</span>
            </div>
            <div className="mt-1 text-[7px] flex flex-col gap-0.5 max-h-[40px] overflow-y-auto">
              {getProcessInState('Running').map(p => (
                <div key={p.pid} className="bg-white border border-green-200 p-0.5 rounded text-center font-bold text-green-700 truncate" title={`${p.name} (#${p.pid})`}>
                  {p.name} (#{p.pid})
                </div>
              ))}
            </div>
          </div>

          {/* TERMINATED Node */}
          <div className="absolute top-[8%] left-[81%] w-[15%] z-10">
            <div className={`w-full h-11 border-2 border-red-500 bg-red-50 flex flex-col items-center justify-center rounded shadow font-bold text-[10px] ${getProcessInState('Terminated').length > 0 ? 'ring-2 ring-red-400 bg-red-100' : 'opacity-70'}`}>
              <span>TERMINATED</span>
              <span className="text-[9px]">({getProcessInState('Terminated').length})</span>
            </div>
            <div className="mt-1 text-[7px] flex flex-col gap-0.5 max-h-[40px] overflow-y-auto">
              {getProcessInState('Terminated').map(p => (
                <div key={p.pid} className="bg-white border border-gray-200 p-0.5 rounded text-center font-bold text-red-600 truncate" title={`${p.name} (#${p.pid})`}>
                  {p.name} (#{p.pid})
                </div>
              ))}
            </div>
          </div>

          {/* WAITING Node */}
          <div className="absolute top-[58%] left-[43%] w-[15%] z-10">
            <div className={`w-full h-10 border-2 border-orange-500 bg-orange-50 flex flex-col items-center justify-center rounded shadow font-bold text-[9px] ${getProcessInState('Waiting').length > 0 ? 'ring-2 ring-orange-400 bg-orange-100' : 'opacity-70'}`}>
              <span>WAITING (I/O)</span>
              <span className="text-[8px]">({getProcessInState('Waiting').length})</span>
            </div>
            <div className="mt-0.5 text-[7px] flex flex-col gap-0.5 max-h-[35px] overflow-y-auto">
              {getProcessInState('Waiting').map(p => (
                <div key={p.pid} className="bg-white border border-orange-200 p-0.5 rounded text-center truncate" title={`${p.name} (#${p.pid})`}>
                  {p.name} (#{p.pid})
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* OS Concept Description at bottom */}
      <div className="mt-2 p-1.5 bg-blue-50 border border-blue-200 text-blue-900 font-sans rounded text-[10px] flex-shrink-0">
        <strong>OS Concepts:</strong> Processes transition between execution states as managed by the kernel scheduler. 
        Dispatcher context switching swaps the running CPU task while moving preempted threads back to the ready queue.
      </div>
    </div>
  );
};

export default ProcessStateFlow;
