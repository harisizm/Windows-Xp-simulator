import React, { useState, useEffect } from 'react';
import { fsApi, type FileEntity, activityLog } from '../../os/fs';
import { Clock } from 'lucide-react';
import { showXpAlert } from '../../os/alertStore';

interface FileExplorerProps {
  initialFolderId?: number;
}

const FileExplorer: React.FC<FileExplorerProps> = ({ initialFolderId }) => {
  const [currentFolderId, setCurrentFolderId] = useState<number>(initialFolderId ?? 0);
  const [files, setFiles] = useState<FileEntity[]>([]);
  const [pathHistory, setPathHistory] = useState<number[]>([initialFolderId ?? 0]);
  const [logs, setLogs] = useState(activityLog.slice(0, 20));
  const [isRecycleBin, setIsRecycleBin] = useState(false);

  const loadFiles = async (id: number) => {
    const data = await fsApi.getFilesByParentId(id);
    setFiles(data);
    
    // Check if current folder is the Recycle Bin
    const current = await fsApi.getFile(id);
    setIsRecycleBin(current?.name === 'Recycle Bin');
  };

  useEffect(() => {
    loadFiles(currentFolderId);

    const handleActivity = () => {
      setLogs([...activityLog].slice(0, 20));
    };
    window.addEventListener('fs-activity', handleActivity);
    return () => window.removeEventListener('fs-activity', handleActivity);
  }, [currentFolderId]);

  const handleOpen = (item: FileEntity) => {
    if (item.type === 'folder' && item.id !== undefined) {
      setPathHistory([...pathHistory, item.id]);
      setCurrentFolderId(item.id);
    } else {
      showXpAlert(`Opening ${item.name} is not implemented yet. Try Notepad.`);
    }
  };

  const handleBack = () => {
    if (pathHistory.length > 1) {
      const newHistory = [...pathHistory];
      newHistory.pop();
      const prevId = newHistory[newHistory.length - 1];
      setPathHistory(newHistory);
      setCurrentFolderId(prevId);
    }
  };

  const handleCreateFolder = async () => {
    const name = window.prompt('Folder name:');
    if (name) {
      await fsApi.createFolder(name, currentFolderId);
      loadFiles(currentFolderId);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this?')) {
      if (isRecycleBin) {
        await fsApi.deleteFile(id);
      } else {
        await fsApi.moveToRecycleBin(id);
      }
      loadFiles(currentFolderId);
    }
  };

  const handleEmptyRecycleBin = async () => {
    if (window.confirm('Are you sure you want to permanently delete all items in the Recycle Bin?')) {
      await fsApi.emptyRecycleBin();
      loadFiles(currentFolderId);
    }
  };

  const getItemIcon = (item: FileEntity) => {
    if (item.type === 'folder') {
      if (item.name.includes('Local Disk')) return '/icons/hard disk.ico';
      if (item.name === 'My Music') return '/icons/music.ico';
      if (item.name === 'My Pictures') return '/icons/movies.ico';
      if (item.name === 'My Videos') return '/icons/movies.ico';
      if (item.name === 'Recycle Bin') return '/icons/recycle full.ico';
      return '/icons/folder.ico'; 
    }
    return '/icons/program.exe.ico';
  };

  const getPathString = () => {
    if (currentFolderId === 0) return 'My Computer';
    return `My Computer\\${files[0]?.name || 'Drive'}`;
  };

  return (
    <div className="w-full h-full flex flex-col bg-white overflow-hidden text-[11px] font-sans">
      {/* Menu Bar */}
      <div className="flex bg-[#ece9d8] px-1 text-xs items-center gap-2 select-none">
        <span className="px-2 py-0.5 hover:bg-blue-600 hover:text-white cursor-default" onClick={() => showXpAlert('Not implemented')}>File</span>
        <span className="px-2 py-0.5 hover:bg-blue-600 hover:text-white cursor-default" onClick={() => showXpAlert('Not implemented')}>Edit</span>
        <span className="px-2 py-0.5 hover:bg-blue-600 hover:text-white cursor-default" onClick={() => showXpAlert('Not implemented')}>View</span>
        <span className="px-2 py-0.5 hover:bg-blue-600 hover:text-white cursor-default" onClick={() => showXpAlert('Not implemented')}>Favorites</span>
        <span className="px-2 py-0.5 hover:bg-blue-600 hover:text-white cursor-default" onClick={() => showXpAlert('Not implemented')}>Tools</span>
        <span className="px-2 py-0.5 hover:bg-blue-600 hover:text-white cursor-default" onClick={() => showXpAlert('Not implemented')}>Help</span>
      </div>
      
      {/* Toolbar */}
      <div className="bg-[#ece9d8] border-b border-[#d4d0c8] flex p-1 gap-4 items-center shadow-sm select-none">
        <div className="flex gap-1">
          <button 
            className="flex flex-col items-center p-1 px-2 hover:bg-white/50 border border-transparent hover:border-gray-300 rounded disabled:opacity-30"
            onClick={handleBack}
            disabled={pathHistory.length <= 1}
          >
            <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center text-white font-bold shadow-sm">←</div>
            <span className="text-[10px]">Back</span>
          </button>
          <button className="flex flex-col items-center p-1 px-2 opacity-30 cursor-not-allowed">
            <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center text-white font-bold shadow-sm">→</div>
            <span className="text-[10px]">Next</span>
          </button>
        </div>
        
        <div className="h-8 w-[1px] bg-gray-400"></div>
        
        <div className="flex gap-2">
          <button className="flex flex-col items-center p-1 px-2 hover:bg-white/50 border border-transparent hover:border-gray-300 rounded" onClick={() => showXpAlert('Search not implemented')}>
            <img src="/icons/search.ico" className="w-6 h-6 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
            <span className="text-[10px]">Search</span>
          </button>
          <button className="flex flex-col items-center p-1 px-2 hover:bg-white/50 border border-transparent hover:border-gray-300 rounded" onClick={() => setCurrentFolderId(0)}>
            <img src="/icons/computer.ico" className="w-6 h-6 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
            <span className="text-[10px]">Folders</span>
          </button>
        </div>
      </div>

      {/* Address Bar */}
      <div className="flex items-center bg-[#ece9d8] border-b border-[#d4d0c8] p-1 gap-2 text-[10px]">
        <span className="text-gray-500 ml-1">Address</span>
        <div className="flex-1 bg-white border border-gray-400 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)] px-2 py-0.5 flex items-center">
          <img src="/icons/computer.ico" alt="Icon" className="w-3 h-3 mr-1 object-contain" />
          <span className="truncate">{getPathString()}</span>
        </div>
        <button className="px-2 py-0.5 flex items-center gap-1 hover:bg-gray-200 border border-transparent hover:border-gray-400">
          <span className="text-green-600 font-bold">▶</span> Go
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Activity Log Panel */}
        <div className="w-[180px] bg-gradient-to-b from-[#7ba2e7] to-[#6375d6] border-r border-[#d4d0c8] flex flex-col p-2 gap-3 overflow-auto select-none">
          <div className="bg-white/90 rounded-t-lg shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-[#2151c5] to-[#3a71e3] p-1 px-2 text-white font-bold flex justify-between items-center">
              <span className="text-[10px] uppercase">{isRecycleBin ? 'Recycle Tasks' : 'File Tasks'}</span>
              <div className="w-3 h-3 bg-white/20 rounded flex items-center justify-center text-[8px]">▼</div>
            </div>
            <div className="p-2 space-y-1">
              {!isRecycleBin ? (
                <>
                  <div className="text-[#2151c5] hover:underline cursor-pointer flex items-center gap-1" onClick={handleCreateFolder}>
                    <div className="w-2 h-2 bg-blue-500 rounded-sm"></div>
                    Make a new folder
                  </div>
                  <div className="text-[#2151c5] hover:underline cursor-pointer flex items-center gap-1" onClick={() => showXpAlert('Publish... not implemented')}>
                    <div className="w-2 h-2 bg-blue-500 rounded-sm"></div>
                    Publish to Web
                  </div>
                </>
              ) : (
                <div className="text-[#2151c5] hover:underline cursor-pointer flex items-center gap-1" onClick={handleEmptyRecycleBin}>
                  <img src="/icons/recycle full.ico" alt="" className="w-4 h-4 object-contain" />
                  <span className="font-bold">Empty Recycle Bin</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white/90 rounded-t-lg shadow-md overflow-hidden flex-1 flex flex-col min-h-[150px]">
            <div className="bg-gradient-to-r from-[#2151c5] to-[#3a71e3] p-1 px-2 text-white font-bold flex justify-between items-center">
              <span className="text-[10px]">Activity Log</span>
              <Clock size={10} />
            </div>
            <div className="p-2 space-y-1 overflow-auto font-mono text-[9px] flex-1">
              {logs.length === 0 && <div className="text-gray-400 italic">No activity yet</div>}
              {logs.map((log, i) => (
                <div key={i} className="border-b border-blue-100 pb-0.5 leading-tight">
                  <span className="text-blue-700 font-bold">[{log.time}]</span> {log.message}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-auto p-4 flex flex-wrap content-start gap-6 bg-white">
          {files.length === 0 && <div className="text-gray-400 italic text-xs w-full text-center mt-10">This folder is empty.</div>}
          {files.map(item => (
            <div 
              key={item.id} 
              className="w-20 flex flex-col items-center gap-1 cursor-default group p-1 hover:bg-blue-50 border border-transparent hover:border-blue-200"
              onDoubleClick={() => handleOpen(item)}
            >
              <div className="w-10 h-10 flex items-center justify-center group-hover:scale-105 transition-transform">
                <img src={getItemIcon(item)} className="w-full h-full object-contain" />
              </div>
              <span className="text-center break-words w-full group-hover:bg-[#0058e6] group-hover:text-white px-1 leading-tight">{item.name}</span>
              <button 
                className="text-[9px] text-red-500 hover:underline font-bold mt-1 opacity-0 group-hover:opacity-100" 
                onClick={(e) => { e.stopPropagation(); item.id && handleDelete(item.id); }}
              >
                {isRecycleBin ? 'Delete Permanently' : 'Delete'}
              </button>
            </div>
          ))}
        </div>
      </div>
      
      <div className="bg-[#ece9d8] border-t border-[#d4d0c8] p-1 px-4 text-[10px] text-gray-600 flex justify-between select-none">
        <span>{files.length} objects</span>
        <span>My Computer</span>
      </div>
    </div>
  );
};

export default FileExplorer;
