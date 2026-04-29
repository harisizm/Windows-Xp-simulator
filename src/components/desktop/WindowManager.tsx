import React, { useState } from 'react';
import Window from './Window';
import Notepad from '../apps/Notepad';
import FileExplorer from '../apps/FileExplorer';
import TaskManager from '../apps/TaskManager';
import { useProcessStore } from '../../os/processStore';
import type { Process } from '../../os/types';

const WindowManager: React.FC = () => {
  const processes = useProcessStore(state => state.processes);
  const [activeZIndex, setActiveZIndex] = useState(10);
  const [windowZIndices, setWindowZIndices] = useState<Record<number, number>>({});

  // Filter processes that should have a UI window
  const windowProcesses = processes.filter(p => ['Notepad', 'File Explorer', 'Task Manager'].includes(p.name));

  const bringToFront = (pid: number) => {
    const newZIndex = activeZIndex + 1;
    setActiveZIndex(newZIndex);
    setWindowZIndices(prev => ({ ...prev, [pid]: newZIndex }));
  };

  const renderApp = (p: Process) => {
    switch (p.name) {
      case 'Notepad': return <Notepad />;
      case 'File Explorer': return <FileExplorer initialFolderId={p.initialData?.folderId} />;
      case 'Task Manager': return <TaskManager />;
      default: return <div>Unknown Application</div>;
    }
  };

  return (
    <>
      {windowProcesses.map(p => (
        <Window 
          key={p.pid} 
          pid={p.pid} 
          title={p.name}
          zIndex={windowZIndices[p.pid] || 10}
          setZIndex={bringToFront}
          defaultWidth={p.name === 'Task Manager' ? 500 : 400}
          defaultHeight={p.name === 'Task Manager' ? 450 : 300}
        >
          {renderApp(p)}
        </Window>
      ))}
    </>
  );
};

export default WindowManager;
