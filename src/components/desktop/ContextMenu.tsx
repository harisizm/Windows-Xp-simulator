import React, { useEffect, useRef } from 'react';
import { useContextMenuStore } from '../../os/contextMenuStore';

const ContextMenu: React.FC = () => {
  const { isOpen, x, y, items, closeMenu } = useContextMenuStore();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        closeMenu();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, closeMenu]);

  if (!isOpen) return null;

  return (
    <div 
      ref={menuRef}
      className="fixed z-[10000] bg-[#ece9d8] border border-[#808080] shadow-[2px_2px_2px_rgba(0,0,0,0.5)] py-1 min-w-[150px] select-none text-xs font-sans"
      style={{ left: x, top: y }}
    >
      {items.map((item, index) => (
        <div 
          key={index}
          className={`px-6 py-1 flex items-center justify-between cursor-default hover:bg-[#0058e6] hover:text-white ${item.disabled ? 'text-gray-400 pointer-events-none' : 'text-black'}`}
          onClick={() => {
            item.onClick();
            closeMenu();
          }}
        >
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default ContextMenu;
