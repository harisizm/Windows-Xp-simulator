import React, { useState } from 'react';
import Window from './Window';
import Notepad from '../apps/Notepad';
import FileExplorer from '../apps/FileExplorer';
import TaskManager from '../apps/TaskManager';
import ControlPanel from '../apps/ControlPanel';
import DvdDrive from '../apps/DvdDrive';
import InternetExplorer from '../apps/InternetExplorer';
import MyMovies from '../apps/MyMovies';
import MyMusic from '../apps/MyMusic';
import RunApp from '../apps/RunApp';
import SearchApp from '../apps/SearchApp';
import SetupApp from '../apps/SetupApp';
import { useProcessStore } from '../../os/processStore';
import type { Process } from '../../os/types';

const WindowManager: React.FC = () => {
  const processes = useProcessStore(state => state.processes);
  const [activeZIndex, setActiveZIndex] = useState(10);
  const [windowZIndices, setWindowZIndices] = useState<Record<number, number>>({});

  // Filter processes that should have a UI window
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
      case 'Control Panel': return <ControlPanel />;
      case 'DVD Drive': return <DvdDrive />;
      case 'Internet Explorer': return <InternetExplorer />;
      case 'My Movies': return <MyMovies />;
      case 'My Music': return <MyMusic />;
      case 'Run': return <RunApp />;
      case 'Search': return <SearchApp />;
      case 'Setup': return <SetupApp />;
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
          defaultWidth={
            p.name === 'Task Manager' ? 500 :
            p.name === 'Control Panel' ? 550 :
            p.name === 'Internet Explorer' ? 620 :
            p.name === 'Search' ? 500 : 420
          }
          defaultHeight={
            p.name === 'Task Manager' ? 450 :
            p.name === 'Control Panel' ? 400 :
            p.name === 'Internet Explorer' ? 480 :
            p.name === 'Search' ? 400 : 320
          }
        >
          {renderApp(p)}
        </Window>
      ))}
    </>
  );
};

export default WindowManager;
