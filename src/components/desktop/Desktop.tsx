import React, { useState } from 'react';
import Taskbar from './Taskbar';
import WindowManager from './WindowManager';
import DesktopIcon from './DesktopIconComponent';
import { useProcessStore } from '../../os/processStore';
import { useMemoryStore } from '../../os/memoryStore';
import { showXpAlert } from '../../os/alertStore';
import { useContextMenuStore } from '../../os/contextMenuStore';
import wallpaper from '../../assets/windows-xp-original-wallpaper-3840x2160.jpg';

import { fsApi, type FileEntity } from '../../os/fs';

const SYSTEM_ICONS = [
  { name: 'My Computer', icon: '/icons/computer.ico', fallback: 'Monitor', app: 'File Explorer', memory: 20 },
  { name: 'haris', icon: '/icons/computer.ico', fallback: 'Folder', app: 'File Explorer', memory: 20 },
  { name: 'Recycle Bin', icon: '/icons/recycle bin.ico', fallback: 'Trash2', app: 'File Explorer', memory: 20 },
  { name: 'Notepad', icon: '/icons/notepad.png', fallback: 'FileText', app: 'Notepad', memory: 10 },
  { name: 'Task Manager', icon: '/icons/task manager.png', fallback: 'Activity', app: 'Task Manager', memory: 30 },
];

const Desktop: React.FC = () => {
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [dynamicIcons, setDynamicIcons] = useState<FileEntity[]>([]);
  
  const spawnProcess = useProcessStore(state => state.spawnProcess);
  const allocateMemory = useMemoryStore(state => state.allocateMemory);
  const openContextMenu = useContextMenuStore(state => state.openMenu);

  React.useEffect(() => {
    const loadDesktopFiles = async () => {
      const desktopFolder = await fsApi.getFolderByPath('Local Disk (C:)/Documents and Settings/haris/Desktop');
      if (desktopFolder?.id) {
        const files = await fsApi.getFilesByParentId(desktopFolder.id);
        setDynamicIcons(files);
      }
    };
    loadDesktopFiles();
    
    // Refresh on FS activity
    window.addEventListener('fs-activity', loadDesktopFiles);
    return () => window.removeEventListener('fs-activity', loadDesktopFiles);
  }, []);

  const allIcons = [
    ...SYSTEM_ICONS,
    ...dynamicIcons.map(f => ({
      name: f.name,
      icon: f.type === 'folder' ? '/icons/computer.ico' : '/icons/program.exe.ico',
      fallback: f.type === 'folder' ? 'Folder' : 'FileText',
      app: f.type === 'folder' ? 'File Explorer' : 'Notepad',
      memory: 10,
      fsItem: f
    }))
  ];

  const handleLaunchApp = (appName: string, requiredMemory: number, initialData?: any) => {
    const pid = spawnProcess(appName, requiredMemory, 1, initialData);
    const success = allocateMemory(pid, requiredMemory);
    
    if (!success) {
      useProcessStore.getState().terminateProcess(pid);
      showXpAlert(`Out of memory! Cannot launch ${appName}. Please close some applications.`);
    }
    
    setStartMenuOpen(false);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    openContextMenu(e.clientX, e.clientY, [
      { label: 'View', onClick: () => {}, disabled: true },
      { label: 'Sort by', onClick: () => {}, disabled: true },
      { label: 'Refresh', onClick: () => window.location.reload() },
      { label: 'Paste', onClick: () => {}, disabled: true },
      { label: 'Paste Shortcut', onClick: () => {}, disabled: true },
      { label: 'New', onClick: async () => {
        const desktopFolder = await fsApi.getFolderByPath('Local Disk (C:)/Documents and Settings/haris/Desktop');
        if (desktopFolder?.id) {
          const name = window.prompt('Folder name:');
          if (name) await fsApi.createFolder(name, desktopFolder.id);
        }
      }},
      { label: 'Properties', onClick: () => showXpAlert('Desktop Properties not implemented') },
    ]);
  };

  const handleDesktopClick = () => {
    setStartMenuOpen(false);
    setSelectedIcon(null);
  };

  return (
    <div className="relative w-full h-full bg-[#0058e6] overflow-hidden select-none"
         style={{ backgroundImage: `url(${wallpaper})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}
         onClick={handleDesktopClick}
         onContextMenu={handleContextMenu}>
      
      {/* Desktop Icons */}
      <div className="w-full h-[calc(100%-40px)]">
        {allIcons.map((item, index) => {
          const col = Math.floor(index / 8);
          const row = index % 8;
          const defaultX = 10 + col * 90;
          const defaultY = 10 + row * 90;
          
          return (
            <DesktopIcon 
              key={`${item.name}-${index}`}
              name={item.name} 
              icon={item.icon} 
              fallbackIcon={item.fallback} 
              defaultX={defaultX}
              defaultY={defaultY}
              selected={selectedIcon === item.name}
              onSelect={() => setSelectedIcon(item.name)}
              onDoubleClick={async () => {
                if (item.name === 'haris') {
                  const folder = await fsApi.getFolderByPath('Local Disk (C:)/Documents and Settings/haris');
                  handleLaunchApp('File Explorer', 20, { folderId: folder?.id });
                } else if (item.app) {
                  // @ts-ignore
                  handleLaunchApp(item.app, item.memory || 10, item.fsItem ? { folderId: item.fsItem.id } : undefined);
                } else {
                  showXpAlert('Not implemented');
                }
              }} 
            />
          );
        })}
      </div>

      <WindowManager />
      
      <Taskbar startMenuOpen={startMenuOpen} setStartMenuOpen={setStartMenuOpen} onLaunchApp={handleLaunchApp} />
    </div>
  );
};

export default Desktop;
