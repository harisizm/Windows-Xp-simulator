import React, { useState } from 'react';
import { fsApi } from '../../os/fs';
import { showXpAlert } from '../../os/alertStore';
import { useContextMenuStore } from '../../os/contextMenuStore';

const Notepad: React.FC = () => {
  const [content, setContent] = useState('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const openContextMenu = useContextMenuStore(state => state.openMenu);

  const [currentFileName, setCurrentFileName] = useState<string | null>(null);

  const handleSave = async () => {
    let name = currentFileName;
    if (!name) {
      name = window.prompt('Enter filename (e.g., notes.txt):', 'notes.txt');
    }
    if (name) {
      const parentId = 0;
      await fsApi.createFile(name, parentId, content);
      setCurrentFileName(name);
      showXpAlert(`File saved as ${name}`);
    }
  };

  const handleSaveAs = async () => {
    const name = window.prompt('Enter filename (e.g., notes.txt):', 'notes.txt');
    if (name) {
      const parentId = 0;
      await fsApi.createFile(name, parentId, content);
      setCurrentFileName(name);
      showXpAlert(`File saved as ${name}`);
    }
  };

  const handleOpen = async () => {
    const name = window.prompt('Enter filename to open:', 'notes.txt');
    if (name) {
      const files = await fsApi.getFilesByParentId(0);
      const found = files.find(f => f.name === name);
      if (found) {
        setContent(found.content || '');
        showXpAlert(`File ${name} opened!`);
      } else {
        showXpAlert(`File ${name} not found!`);
      }
    }
  };

  const handleNew = () => {
    if (content.length > 0) {
      const confirm = window.confirm('Do you want to save changes?');
      if (confirm) handleSave();
    }
    setContent('');
    showXpAlert('File created!');
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    openContextMenu(e.clientX, e.clientY, [
      { label: 'Undo', onClick: () => {}, disabled: true },
      { label: 'Cut', onClick: () => { document.execCommand('cut'); } },
      { label: 'Copy', onClick: () => { document.execCommand('copy'); } },
      { label: 'Paste', onClick: () => { document.execCommand('paste'); }, disabled: true },
      { label: 'Delete', onClick: () => { setContent(''); } },
      { label: 'Select All', onClick: () => { (e.target as HTMLTextAreaElement).select(); } },
    ]);
  };

  return (
    <div className="w-full h-full flex flex-col bg-white text-xs font-sans">
      {/* Menu Bar */}
      <div className="flex bg-[#ece9d8] border-b border-gray-400 p-0.5 gap-2 select-none relative z-50">
        <div className="px-2 py-0.5 hover:bg-blue-600 hover:text-white cursor-default" onClick={() => setActiveMenu(activeMenu === 'File' ? null : 'File')}>File</div>
        {activeMenu === 'File' && (
          <div className="absolute top-full left-0 bg-[#ece9d8] border border-gray-400 shadow-md z-50 flex flex-col w-40 py-1" onMouseLeave={() => setActiveMenu(null)}>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { handleNew(); setActiveMenu(null); }}>New</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { handleOpen(); setActiveMenu(null); }}>Open...</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { handleSave(); setActiveMenu(null); }}>Save</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { handleSaveAs(); setActiveMenu(null); }}>Save As...</button>
            <div className="h-[1px] bg-gray-400 my-1 mx-1"></div>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Page Setup... not implemented'); setActiveMenu(null); }}>Page Setup...</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Print... not implemented'); setActiveMenu(null); }}>Print...</button>
            <div className="h-[1px] bg-gray-400 my-1 mx-1"></div>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Exit must be done via window close button for now'); setActiveMenu(null); }}>Exit</button>
          </div>
        )}
        <div className="px-2 py-0.5 hover:bg-blue-600 hover:text-white cursor-default" onClick={() => setActiveMenu(activeMenu === 'Edit' ? null : 'Edit')}>Edit</div>
        {activeMenu === 'Edit' && (
          <div className="absolute top-full left-10 bg-[#ece9d8] border border-gray-400 shadow-md z-50 flex flex-col w-40 py-1" onMouseLeave={() => setActiveMenu(null)}>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white opacity-50 cursor-not-allowed">Undo</button>
            <div className="h-[1px] bg-gray-400 my-1 mx-1"></div>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white opacity-50 cursor-not-allowed">Cut</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white opacity-50 cursor-not-allowed">Copy</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white opacity-50 cursor-not-allowed">Paste</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white opacity-50 cursor-not-allowed">Delete</button>
            <div className="h-[1px] bg-gray-400 my-1 mx-1"></div>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Find... not implemented'); setActiveMenu(null); }}>Find...</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Find Next not implemented'); setActiveMenu(null); }}>Find Next</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Replace... not implemented'); setActiveMenu(null); }}>Replace...</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Go To... not implemented'); setActiveMenu(null); }}>Go To...</button>
            <div className="h-[1px] bg-gray-400 my-1 mx-1"></div>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Select All not implemented'); setActiveMenu(null); }}>Select All</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white opacity-50 cursor-not-allowed">Time/Date</button>
          </div>
        )}
        <div className="px-2 py-0.5 hover:bg-blue-600 hover:text-white cursor-default" onClick={() => setActiveMenu(activeMenu === 'Format' ? null : 'Format')}>Format</div>
        {activeMenu === 'Format' && (
          <div className="absolute top-full left-20 bg-[#ece9d8] border border-gray-400 shadow-md z-50 flex flex-col w-40 py-1" onMouseLeave={() => setActiveMenu(null)}>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white">Word Wrap</button>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Font... not implemented'); setActiveMenu(null); }}>Font...</button>
          </div>
        )}
        <div className="px-2 py-0.5 hover:bg-blue-600 hover:text-white cursor-default" onClick={() => setActiveMenu(activeMenu === 'View' ? null : 'View')}>View</div>
        {activeMenu === 'View' && (
          <div className="absolute top-full left-32 bg-[#ece9d8] border border-gray-400 shadow-md z-50 flex flex-col w-40 py-1" onMouseLeave={() => setActiveMenu(null)}>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Status Bar not implemented'); setActiveMenu(null); }}>Status Bar</button>
          </div>
        )}
        <div className="px-2 py-0.5 hover:bg-blue-600 hover:text-white cursor-default" onClick={() => setActiveMenu(activeMenu === 'Help' ? null : 'Help')}>Help</div>
        {activeMenu === 'Help' && (
          <div className="absolute top-full left-40 bg-[#ece9d8] border border-gray-400 shadow-md z-50 flex flex-col w-40 py-1" onMouseLeave={() => setActiveMenu(null)}>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Help Topics not implemented'); setActiveMenu(null); }}>Help Topics</button>
            <div className="h-[1px] bg-gray-400 my-1 mx-1"></div>
            <button className="px-4 py-1 text-left hover:bg-blue-600 hover:text-white" onClick={() => { showXpAlert('Notepad in React OS Simulator!'); setActiveMenu(null); }}>About Notepad</button>
          </div>
        )}
      </div>
      <textarea 
        className="flex-1 w-full p-2 resize-none outline-none font-mono text-sm border-t border-gray-400"
        value={content}
        onChange={e => setContent(e.target.value)}
        spellCheck={false}
        onContextMenu={handleContextMenu}
      />
    </div>
  );
};

export default Notepad;
