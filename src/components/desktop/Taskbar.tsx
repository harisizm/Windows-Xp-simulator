import React, { useEffect, useState } from 'react';
import { useProcessStore } from '../../os/processStore';
import { showXpAlert } from '../../os/alertStore';
import { useContextMenuStore } from '../../os/contextMenuStore';

interface TaskbarProps {
  startMenuOpen: boolean;
  setStartMenuOpen: (open: boolean) => void;
  onLaunchApp: (appName: string, requiredMemory: number, initialData?: any) => void;
}

const Taskbar: React.FC<TaskbarProps> = ({ startMenuOpen, setStartMenuOpen, onLaunchApp }) => {
  const [time, setTime] = useState(new Date());
  const processes = useProcessStore(state => state.processes);
  const openContextMenu = useContextMenuStore(state => state.openMenu);
  const updateWindowState = useProcessStore(state => state.updateWindowState);
  
  // Only show processes that have an active UI window
  const windowProcesses = processes.filter(p => [
    'Notepad',
    'File Explorer',
    'Task Manager',
    'Control Panel',
    'DVD Drive',
    'Internet Explorer',
    'My Movies',
    'My Music',
    'Run',
    'Search',
    'Setup'
  ].includes(p.name));

  const handleTaskbarContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    openContextMenu(e.clientX, e.clientY, [
      { label: 'Cascade Windows', onClick: () => useProcessStore.getState().tileWindows('vertically') },
      { label: 'Tile Windows Horizontally', onClick: () => useProcessStore.getState().tileWindows('horizontally') },
      { label: 'Tile Windows Vertically', onClick: () => useProcessStore.getState().tileWindows('vertically') },
      { label: 'Show the Desktop', onClick: () => {
        windowProcesses.forEach(p => updateWindowState(p.pid, 'minimized'));
      }},
      { label: 'Undo Minimize All', onClick: () => {
        windowProcesses.forEach(p => updateWindowState(p.pid, 'normal'));
      }},
      { label: 'Task Manager', onClick: () => onLaunchApp('Task Manager', 30) },
      { label: 'Lock the Taskbar', onClick: () => {}, disabled: true },
      { label: 'Properties', onClick: () => showXpAlert('Taskbar Properties not implemented') },
    ]);
  };

  const handleLaunchFolder = async (folderName: string) => {
    const { fsApi } = await import('../../os/fs');
    const folder = await fsApi.getFolderByPath(`Local Disk (C:)/Documents and Settings/haris/${folderName}`);
    if (folder && folder.id) {
      onLaunchApp('File Explorer', 20, { folderId: folder.id });
    } else {
      onLaunchApp('File Explorer', 20);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      {/* Start Menu Popup */}
      {startMenuOpen && (
        <div className="absolute bottom-10 left-0 w-[380px] bg-white border border-[#003399] rounded-tr-md shadow-lg flex flex-col z-50 overflow-hidden text-xs">
          {/* Header */}
          <div className="bg-gradient-to-b from-[#0058e6] to-[#0045b5] text-white p-2 font-bold flex items-center">
            <img src="/icons/setup.exe.ico" alt="User" className="w-10 h-10 bg-white/20 rounded-sm mr-3 border-2 border-white/50 object-contain" />
            <span className="text-sm">Administrator</span>
          </div>
          
          {/* Columns */}
          <div className="flex bg-white h-[320px]">
            {/* Left Column (White) */}
            <div className="w-[190px] flex flex-col p-1 border-r border-[#d4d0c8]">
              <button className="flex items-center p-2 hover:bg-[#2566e8] hover:text-white text-left font-bold" onClick={() => { onLaunchApp('Internet Explorer', 25); setStartMenuOpen(false); }}>
                <img src="/icons/internet explorer.ico" alt="IE" className="w-8 h-8 mr-2 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} /> 
                <div className="flex flex-col leading-tight"><span>Internet</span><span className="font-normal text-gray-500 group-hover:text-white">Explorer</span></div>
              </button>
              <div className="h-[1px] bg-gradient-to-r from-transparent via-gray-300 to-transparent my-1"></div>
              
              <button className="flex items-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left" onClick={() => { onLaunchApp('Notepad', 10); setStartMenuOpen(false); }}>
                <img src="/icons/notepad.png" alt="Notepad" className="w-6 h-6 mr-2 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} /> Notepad
              </button>
              <button className="flex items-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left" onClick={() => { onLaunchApp('Setup', 15); setStartMenuOpen(false); }}>
                <img src="/icons/setup.exe.ico" alt="Paint" className="w-6 h-6 mr-2 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} /> Setup
              </button>
              <button className="flex items-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left" onClick={() => { onLaunchApp('My Movies', 20); setStartMenuOpen(false); }}>
                <img src="/icons/movies.ico" alt="Games" className="w-6 h-6 mr-2 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} /> My Movies
              </button>
              <button className="flex items-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left" onClick={() => { onLaunchApp('Task Manager', 30); setStartMenuOpen(false); }}>
                <img src="/icons/task manager.png" alt="Task Manager" className="w-6 h-6 mr-2 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} /> Task Manager
              </button>
              
              <div className="mt-auto"></div>
              <div className="h-[1px] bg-gradient-to-r from-transparent via-gray-300 to-transparent my-1"></div>
              <button className="flex items-center justify-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left font-bold" onClick={() => { showXpAlert('All Programs menu not implemented'); setStartMenuOpen(false); }}>
                All Programs ▶
              </button>
            </div>
            
            {/* Right Column (Light Blue) */}
            <div className="w-[190px] bg-[#d3e5fa] flex flex-col p-1 border-l border-white shadow-[inset_1px_0_0_#98b4e2]">
              <button className="flex items-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left font-bold" onClick={() => { handleLaunchFolder('My Documents'); setStartMenuOpen(false); }}>
                <img src="/icons/computer.ico" alt="Docs" className="w-6 h-6 mr-2 object-contain" /> My Documents
              </button>
              <button className="flex items-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left font-bold" onClick={() => { handleLaunchFolder('My Pictures'); setStartMenuOpen(false); }}>
                <img src="/icons/movies.ico" alt="Pics" className="w-6 h-6 mr-2 object-contain" /> My Pictures
              </button>
              <button className="flex items-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left font-bold" onClick={() => { handleLaunchFolder('My Music'); setStartMenuOpen(false); }}>
                <img src="/icons/music.ico" alt="Music" className="w-6 h-6 mr-2 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} /> My Music
              </button>
              <button className="flex items-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left font-bold" onClick={() => { onLaunchApp('File Explorer', 20); setStartMenuOpen(false); }}>
                <img src="/icons/computer.ico" alt="My Computer" className="w-6 h-6 mr-2 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} /> My Computer
              </button>
              
              <div className="h-[1px] bg-gradient-to-r from-transparent via-[#98b4e2] to-transparent my-1"></div>
              
              <button className="flex items-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left" onClick={() => { onLaunchApp('Control Panel', 15); setStartMenuOpen(false); }}>
                <img src="/icons/control panel.ico" alt="Control Panel" className="w-6 h-6 mr-2 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} /> Control Panel
              </button>
              
              <div className="h-[1px] bg-gradient-to-r from-transparent via-[#98b4e2] to-transparent my-1"></div>

              <button className="flex items-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left" onClick={() => { onLaunchApp('Search', 15); setStartMenuOpen(false); }}>
                <img src="/icons/search.ico" alt="Search" className="w-6 h-6 mr-2 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} /> Search
              </button>
              <button className="flex items-center p-1.5 hover:bg-[#2566e8] hover:text-white text-left" onClick={() => { onLaunchApp('Run', 10); setStartMenuOpen(false); }}>
                <img src="/icons/run.ico" alt="Run" className="w-6 h-6 mr-2 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} /> Run...
              </button>
            </div>
          </div>
          
          {/* Footer */}
          <div className="bg-gradient-to-r from-[#0058e6] to-[#0045b5] p-2 flex justify-end gap-2">
            <button className="flex items-center text-white hover:text-gray-200 p-1" onClick={() => { showXpAlert('Log Off not fully implemented.'); setStartMenuOpen(false); }}>
              <img src="/icons/shutdown.ico" alt="Log Off" className="w-5 h-5 mr-1 object-contain" /> Log Off
            </button>
            <button className="flex items-center text-white hover:text-gray-200 p-1" onClick={() => {
              import('../../os/systemStore').then(({ useSystemStore }) => {
                useSystemStore.getState().restart();
              });
              setStartMenuOpen(false);
            }}>
              <img src="/icons/shutdown.ico" alt="Restart" className="w-5 h-5 mr-1 object-contain" /> Restart
            </button>
            <button className="flex items-center text-white hover:text-gray-200 p-1" onClick={() => {
              // Simulating shut down by setting window location to blank or just freezing the store
              showXpAlert('Shutting down... (Not fully implemented)'); 
              setStartMenuOpen(false);
            }}>
              <img src="/icons/shutdown.ico" alt="Turn Off" className="w-5 h-5 mr-1 object-contain" /> Turn Off
            </button>
          </div>
        </div>
      )}

      {/* Main Taskbar */}
      <div onContextMenu={handleTaskbarContextMenu} className="absolute bottom-0 left-0 w-full h-10 bg-gradient-to-b from-[#2566e8] via-[#0058e6] to-[#0045b5] flex items-center justify-between z-50 select-none">
        <div className="flex items-center h-full">
          {/* Start Button */}
          <div 
            className={`h-full flex items-center justify-center px-4 cursor-pointer italic font-bold text-white text-lg shadow-[inset_0px_1px_2px_rgba(255,255,255,0.5)] bg-gradient-to-b ${startMenuOpen ? 'from-[#2e7d32] to-[#1b5e20]' : 'from-[#4ea83f] to-[#3c8d2f]'} rounded-r-xl`}
            onClick={(e) => {
              e.stopPropagation();
              setStartMenuOpen(!startMenuOpen);
            }}
          >
            <span className="mr-1 mt-0.5"><svg width="18" height="18" viewBox="0 0 100 100" fill="none"><path d="M0,15 L45,10 L45,48 L0,48 Z" fill="#f05634" /><path d="M50,9 L95,2 L95,48 L50,48 Z" fill="#88b532" /><path d="M0,52 L45,52 L45,90 L0,85 Z" fill="#0aa2da" /><path d="M50,52 L95,52 L95,98 L50,91 Z" fill="#ffb400" /></svg></span>
            start
          </div>

          {/* Running Apps */}
          <div className="flex items-center h-full ml-2 space-x-1">
            {windowProcesses.map(p => {
              let iconUrl = '/icons/program.exe.ico';
              if (p.name === 'File Explorer') iconUrl = '/icons/computer.ico';
              if (p.name === 'Task Manager') iconUrl = '/icons/task manager.png';
              if (p.name === 'Notepad') iconUrl = '/icons/notepad.png';
              if (p.name === 'Control Panel') iconUrl = '/icons/control panel.ico';
              if (p.name === 'Internet Explorer') iconUrl = '/icons/internet explorer.ico';
              if (p.name === 'DVD Drive') iconUrl = '/icons/dvd rom.ico';
              if (p.name === 'My Movies') iconUrl = '/icons/movies.ico';
              if (p.name === 'My Music') iconUrl = '/icons/music.ico';
              if (p.name === 'Run') iconUrl = '/icons/run.ico';
              if (p.name === 'Search') iconUrl = '/icons/search.ico';
              if (p.name === 'Setup') iconUrl = '/icons/setup.exe.ico';
              
              const isMinimized = p.windowState === 'minimized';
              const isActive = p.state === 'Running' && !isMinimized;
              
              return (
                <div 
                  key={p.pid} 
                  onClick={() => {
                    if (isMinimized) {
                      useProcessStore.getState().updateWindowState(p.pid, 'normal');
                      // Ideally we also bring to front here, but that's managed by WindowManager local state.
                      // For a true OS we'd put ZIndex in the store, but this is a good approximation.
                    } else if (isActive) {
                      useProcessStore.getState().updateWindowState(p.pid, 'minimized');
                    } else {
                      // It's not minimized, but maybe not the very top active. We should bring it to front.
                      // Since we don't have global zIndex right here, we'll just ensure it's normal.
                      useProcessStore.getState().updateWindowState(p.pid, 'normal');
                    }
                  }}
                  className={`flex items-center h-8 px-2 min-w-[120px] max-w-[160px] truncate rounded cursor-pointer ${isActive ? 'bg-[#1b4db1] text-white shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]' : 'bg-[#3b82f6] text-white hover:bg-[#4b92f6]'}`}
                >
                  <img src={iconUrl} alt="" className={`w-4 h-4 mr-1 object-contain ${isMinimized ? 'opacity-70' : ''}`} />
                  <span className={`truncate text-sm ${isMinimized ? 'text-gray-300' : ''}`}>{p.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* System Tray */}
        <div className="h-full px-3 flex items-center justify-center bg-[#0099ff] bg-opacity-20 border-l border-white/20 text-white gap-3 select-none">
          <div className="flex flex-col items-center justify-center text-center">
            <span className="text-xs font-bold whitespace-nowrap leading-none">
              {time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })}
            </span>
            <span className="text-[10px] opacity-90 whitespace-nowrap leading-tight mt-0.5">
              {time.toLocaleDateString([], { month: '2-digit', day: '2-digit', year: 'numeric' })}
            </span>
          </div>
          <button 
            className="hover:bg-white/20 p-1 rounded transition-colors text-white flex items-center justify-center"
            onClick={() => {
              if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => {
                  alert(`Error attempting to enable full-screen mode: ${err.message}`);
                });
              } else {
                if (document.exitFullscreen) {
                  document.exitFullscreen();
                }
              }
            }}
            title="Toggle Full Screen"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
};

export default Taskbar;
