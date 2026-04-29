import React from 'react';
import { useAlertStore } from '../../os/alertStore';

const XpAlertDialog: React.FC = () => {
  const { alerts, closeAlert } = useAlertStore();

  if (alerts.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none flex items-center justify-center bg-black/10">
      {alerts.map((alert, index) => (
        <div 
          key={alert.id}
          className="pointer-events-auto bg-[#ece9d8] border border-[#0058e6] shadow-[2px_2px_10px_rgba(0,0,0,0.5)] rounded-t-md w-[350px] flex flex-col overflow-hidden"
          style={{ 
            transform: `translate(${index * 20}px, ${index * 20}px)`,
            zIndex: 10000 + index 
          }}
        >
          {/* Title Bar */}
          <div className="flex justify-between items-center bg-gradient-to-r from-[#0058e6] to-[#3a93ff] text-white px-2 py-1 select-none">
            <div className="flex items-center text-sm font-bold truncate drop-shadow-md">
              {alert.title}
            </div>
            <button 
              className="w-5 h-5 bg-[#e81123] hover:bg-[#ff4d4d] border border-white rounded-sm flex items-center justify-center shadow-inner text-xs font-bold"
              onClick={() => closeAlert(alert.id)}
            >
              ×
            </button>
          </div>

          {/* Content Area */}
          <div className="p-4 flex gap-4 bg-[#ece9d8]">
            <div className="w-10 h-10 flex-shrink-0 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-inner border border-white/30">
              {alert.type === 'error' ? '×' : alert.type === 'warning' ? '!' : 'i'}
            </div>
            <div className="flex-1 text-sm text-[#000] break-words pt-1">
              {alert.message}
            </div>
          </div>

          {/* Footer / Buttons */}
          <div className="bg-[#ece9d8] p-3 flex justify-center border-t border-gray-300">
            <button 
              className="px-6 py-1 bg-[#ece9d8] hover:bg-[#f5f5f5] border border-[#808080] border-r-white border-b-white active:border-[#808080] active:border-l-white active:border-t-white text-sm shadow-[1px_1px_0px_#000]"
              onClick={() => closeAlert(alert.id)}
            >
              OK
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default XpAlertDialog;
