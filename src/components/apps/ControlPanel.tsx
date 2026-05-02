import React from 'react';
import { showXpAlert } from '../../os/alertStore';

const CONTROL_PANEL_ITEMS = [
  { name: 'Accessibility Options', desc: 'Adjust your computer settings for vision, hearing, and mobility.', icon: '/icons/control panel.ico' },
  { name: 'Add or Remove Programs', desc: 'Install or remove programs and Windows components.', icon: '/icons/setup.exe.ico' },
  { name: 'Date and Time', desc: 'Change the date, time, and time zone for your computer.', icon: '/icons/run.ico' },
  { name: 'Display', desc: 'Change the appearance of your desktop, such as the background, screen saver, and colors.', icon: '/icons/program.exe.ico' },
  { name: 'Network Connections', desc: 'Connects to other computers, networks, and the Internet.', icon: '/icons/internet explorer.ico' },
  { name: 'Sound and Audio Devices', desc: 'Change the sound theme for your computer, or configure the settings for your speakers.', icon: '/icons/music.ico' },
  { name: 'User Accounts', desc: 'Change user account settings and passwords.', icon: '/icons/setup.exe.ico' }
];

const ControlPanel: React.FC = () => {
  return (
    <div className="w-full h-full bg-[#ece9d8] flex flex-col font-sans select-none overflow-hidden">
      {/* Header Panel */}
      <div className="bg-white p-3 border-b border-[#808080] flex items-center justify-between">
        <div>
          <h1 className="text-sm font-bold text-[#003399]">Control Panel</h1>
          <p className="text-xs text-gray-600">Pick a category to explore</p>
        </div>
        <img src="/icons/control panel.ico" alt="Control Panel" className="w-10 h-10 object-contain" />
      </div>

      {/* Grid items */}
      <div className="flex-1 p-3 overflow-auto grid grid-cols-1 md:grid-cols-2 gap-2 bg-[#f4f2e8]">
        {CONTROL_PANEL_ITEMS.map(item => (
          <div 
            key={item.name} 
            className="flex items-start p-2 bg-white border border-gray-300 rounded hover:border-blue-500 hover:shadow-sm cursor-pointer select-none transition-all group"
            onClick={() => showXpAlert(`${item.name} configuration clicked!`)}
          >
            <img src={item.icon} alt={item.name} className="w-8 h-8 mr-3 object-contain shrink-0" />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-blue-800 group-hover:underline">{item.name}</span>
              <span className="text-[10px] text-gray-500 leading-tight mt-0.5">{item.desc}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ControlPanel;
