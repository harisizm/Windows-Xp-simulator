import React, { useState } from 'react';
import { Rnd } from 'react-rnd';
import { useProcessStore } from '../../os/processStore';
import { useMemoryStore } from '../../os/memoryStore';
import { useContextMenuStore } from '../../os/contextMenuStore';

interface WindowProps {
  pid: number;
  title: string;
  children: React.ReactNode;
  defaultWidth?: number;
  defaultHeight?: number;
  zIndex: number;
  setZIndex: (pid: number) => void;
}

const Window: React.FC<WindowProps> = ({ pid, title, children, defaultWidth = 400, defaultHeight = 300, zIndex, setZIndex }) => {
  const processes = useProcessStore(state => state.processes);
  const process = processes.find(p => p.pid === pid);
  const terminateProcess = useProcessStore(state => state.terminateProcess);
  const updateWindowState = useProcessStore(state => state.updateWindowState);
  const updateWindowPosition = useProcessStore(state => state.updateWindowPosition);
  const freeMemory = useMemoryStore(state => state.freeMemory);
  const openContextMenu = useContextMenuStore(state => state.openMenu);

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  if (!process) return null;

  const handleClose = () => {
    terminateProcess(pid);
    freeMemory(pid);
  };

  const handleMinimize = () => {
    updateWindowState(pid, 'minimized');
  };

  const handleMaximize = () => {
    updateWindowState(pid, process.windowState === 'maximized' ? 'normal' : 'maximized');
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    openContextMenu(e.clientX, e.clientY, [
      { label: 'Restore', onClick: () => updateWindowState(pid, 'normal'), disabled: process.windowState === 'normal' },
      { label: 'Move', onClick: () => {}, disabled: true },
      { label: 'Size', onClick: () => {}, disabled: true },
      { label: 'Minimize', onClick: handleMinimize },
      { label: 'Maximize', onClick: handleMaximize, disabled: process.windowState === 'maximized' },
      { label: 'Close', onClick: handleClose },
    ]);
  };

  const isMaximized = process.windowState === 'maximized';
  const isMinimized = process.windowState === 'minimized';

  const currentSize = isMaximized 
    ? { width: '100vw', height: 'calc(100vh - 40px)' } 
    : { width: process.width || defaultWidth, height: process.height || defaultHeight };
    
  const currentPosition = isMaximized 
    ? { x: 0, y: 0 } 
    : { x: process.x ?? (100 + (pid % 10) * 20), y: process.y ?? (100 + (pid % 10) * 20) };

  return (
    <Rnd
      size={currentSize}
      position={currentPosition}
      onDragStart={() => setIsDragging(true)}
      onDragStop={(_e, d) => {
        setIsDragging(false);
        if (!isMaximized) {
          updateWindowPosition(pid, d.x, d.y, Number(currentSize.width), Number(currentSize.height));
        }
      }}
      onResizeStart={() => setIsResizing(true)}
      onResizeStop={(_e, _direction, ref, _delta, position) => {
        setIsResizing(false);
        if (!isMaximized) {
          updateWindowPosition(pid, position.x, position.y, ref.offsetWidth, ref.offsetHeight);
        }
      }}
      minWidth={300}
      minHeight={200}
      bounds="parent"
      disableDragging={isMaximized}
      enableResizing={!isMaximized ? {
        top: true, right: true, bottom: true, left: true,
        topRight: true, bottomRight: true, bottomLeft: true, topLeft: true
      } : false}
      onMouseDown={() => setZIndex(pid)}
      className={`absolute flex flex-col bg-[#ece9d8] border border-[#0058e6] shadow-[2px_2px_10px_rgba(0,0,0,0.5)] rounded-t-md overflow-hidden select-none select-none ${
        isMaximized ? 'rounded-none border-none' : ''
      } ${
        isMinimized ? 'scale-90 opacity-0 translate-y-[200px] pointer-events-none duration-300' : 'scale-100 opacity-100 duration-300'
      } ${
        !isDragging && !isResizing ? 'transition-all duration-300 ease-in-out' : ''
      }`}
      style={{ zIndex }}
      dragHandleClassName="window-titlebar"
      resizeHandleStyles={{
        top: { cursor: 'ns-resize', height: '8px', top: '-4px' },
        bottom: { cursor: 'ns-resize', height: '8px', bottom: '-4px' },
        left: { cursor: 'ew-resize', width: '8px', left: '-4px' },
        right: { cursor: 'ew-resize', width: '8px', right: '-4px' },
        topLeft: { cursor: 'nwse-resize', width: '16px', height: '16px', top: '-8px', left: '-8px' },
        topRight: { cursor: 'nesw-resize', width: '16px', height: '16px', top: '-8px', right: '-8px' },
        bottomLeft: { cursor: 'nesw-resize', width: '16px', height: '16px', bottom: '-8px', left: '-8px' },
        bottomRight: { cursor: 'nwse-resize', width: '16px', height: '16px', bottom: '-8px', right: '-8px' },
      }}
    >
      {/* Title Bar */}
      <div className="window-titlebar flex justify-between items-center bg-gradient-to-r from-[#0058e6] to-[#3a93ff] text-white px-2 py-1 select-none cursor-default"
           onDoubleClick={handleMaximize}
           onContextMenu={handleContextMenu}>
        <div className="flex items-center text-sm font-bold truncate drop-shadow-md">
          {title}
        </div>
        <div className="flex gap-1 ml-2 select-none">
          <button className="w-6 h-6 bg-[#0058e6] hover:bg-[#3a93ff] border border-white rounded-sm flex items-center justify-center shadow-inner text-xs font-bold pb-1 select-none"
                  onClick={(e) => { e.stopPropagation(); handleMinimize(); }}>_</button>
          <button className="w-6 h-6 bg-[#0058e6] hover:bg-[#3a93ff] border border-white rounded-sm flex items-center justify-center shadow-inner text-xs font-bold select-none"
                  onClick={(e) => { e.stopPropagation(); handleMaximize(); }}>{isMaximized ? '❐' : '□'}</button>
          <button className="w-6 h-6 bg-[#e81123] hover:bg-[#ff4d4d] border border-white rounded-sm flex items-center justify-center shadow-inner text-xs font-bold pb-0.5 select-none"
                  onClick={(e) => { e.stopPropagation(); handleClose(); }}>×</button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 bg-white border border-[#808080] border-r-white border-b-white m-1 overflow-hidden relative" onMouseDown={(e) => e.stopPropagation()}>
        {children}
      </div>
    </Rnd>
  );
};

export default Window;
