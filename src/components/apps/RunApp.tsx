import React, { useState } from 'react';
import { useProcessStore } from '../../os/processStore';
import { useMemoryStore } from '../../os/memoryStore';
import { showXpAlert } from '../../os/alertStore';

const RunApp: React.FC = () => {
  const [command, setCommand] = useState('');
  const spawnProcess = useProcessStore(state => state.spawnProcess);
  const allocateMemory = useMemoryStore(state => state.allocateMemory);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim()) return;

    const lowerCmd = command.trim().toLowerCase();

    let appName = '';
    let requiredMemory = 10;

    if (lowerCmd.includes('notepad')) {
      appName = 'Notepad';
      requiredMemory = 10;
    } else if (lowerCmd.includes('explorer')) {
      appName = 'File Explorer';
      requiredMemory = 20;
    } else if (lowerCmd.includes('task') || lowerCmd.includes('taskmgr')) {
      appName = 'Task Manager';
      requiredMemory = 30;
    } else if (lowerCmd.includes('control') || lowerCmd.includes('panel')) {
      appName = 'Control Panel';
      requiredMemory = 15;
    } else if (lowerCmd.includes('ie') || lowerCmd.includes('internet')) {
      appName = 'Internet Explorer';
      requiredMemory = 25;
    } else if (lowerCmd.includes('search')) {
      appName = 'Search';
      requiredMemory = 15;
    } else if (lowerCmd.includes('movies')) {
      appName = 'My Movies';
      requiredMemory = 20;
    } else if (lowerCmd.includes('music')) {
      appName = 'My Music';
      requiredMemory = 20;
    } else if (lowerCmd.includes('setup')) {
      appName = 'Setup';
      requiredMemory = 20;
    }

    if (appName) {
      const pid = spawnProcess(appName, requiredMemory);
      const success = allocateMemory(pid, requiredMemory);
      if (!success) {
        useProcessStore.getState().terminateProcess(pid);
        showXpAlert(`Out of memory! Cannot launch ${appName}. Please close some applications.`);
      }
    } else {
      showXpAlert(`Windows cannot find '${command}'. Make sure you typed the name correctly, and then try again.`);
    }

    setCommand('');
  };

  return (
    <div className="w-full h-full bg-[#ece9d8] p-3 flex flex-col font-sans select-none overflow-hidden">
      <div className="flex items-start mb-3">
        <img src="/icons/run.ico" alt="Run" className="w-8 h-8 mr-3 object-contain shrink-0" />
        <div className="text-xs leading-tight">
          Type the name of a program, folder, document, or Internet resource, and Windows will open it for you.
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-gray-700">Open:</label>
          <input 
            type="text" 
            autoFocus 
            value={command} 
            onChange={e => setCommand(e.target.value)}
            className="flex-1 text-xs p-1 border border-gray-400 bg-white select-text outline-none focus:border-blue-500" 
            placeholder="e.g. notepad, explorer"
          />
        </div>

        <div className="flex justify-end gap-2 mt-2">
          <button type="submit" className="px-4 py-1.5 border border-gray-400 bg-[#ece9d8] hover:bg-gray-200 text-xs font-bold rounded shadow-sm">OK</button>
          <button type="button" onClick={() => setCommand('')} className="px-4 py-1.5 border border-gray-400 bg-[#ece9d8] hover:bg-gray-200 text-xs rounded shadow-sm">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default RunApp;
