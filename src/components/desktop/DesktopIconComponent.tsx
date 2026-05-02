import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import { Rnd } from 'react-rnd';
import { useContextMenuStore } from '../../os/contextMenuStore';

interface DesktopIconProps {
  name: string;
  icon: string;
  fallbackIcon: string;
  onDoubleClick: () => void;
  defaultX: number;
  defaultY: number;
  selected: boolean;
  onSelect: () => void;
  onDelete?: () => void;
}

export const DesktopIcon: React.FC<DesktopIconProps> = ({ 
  name, 
  icon, 
  fallbackIcon, 
  onDoubleClick, 
  defaultX, 
  defaultY, 
  selected, 
  onSelect,
  onDelete
}) => {
  const [imageError, setImageError] = useState(false);
  const openContextMenu = useContextMenuStore(state => state.openMenu);
  
  // @ts-ignore
  const FallbackIconComponent = Icons[fallbackIcon] || Icons.File;

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect();
    openContextMenu(e.clientX, e.clientY, [
      { label: 'Open', onClick: onDoubleClick },
      { label: 'Explore', onClick: onDoubleClick },
      { label: 'Cut', onClick: () => {}, disabled: true },
      { label: 'Copy', onClick: () => {}, disabled: true },
      { label: 'Create Shortcut', onClick: () => {}, disabled: true },
      { label: 'Delete', onClick: onDelete ? onDelete : () => {}, disabled: !onDelete },
      { label: 'Rename', onClick: () => {}, disabled: true },
      { label: 'Properties', onClick: () => {}, disabled: true },
    ]);
  };

  return (
    <Rnd
      default={{
        x: defaultX,
        y: defaultY,
        width: 80,
        height: 80,
      }}
      bounds="parent"
      enableResizing={false}
      onDragStart={() => {
        onSelect();
      }}
    >
      <div 
        className={`w-20 flex flex-col items-center p-1 cursor-pointer group ${selected ? 'bg-blue-600/50 outline outline-1 outline-blue-400' : 'hover:bg-blue-500/30'}`}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onDoubleClick();
        }}
        onContextMenu={handleContextMenu}
      >
        <div className="w-10 h-10 mb-1 flex items-center justify-center text-white drop-shadow-md">
          {!imageError ? (
            <img 
              src={icon} 
              alt={name} 
              className="w-full h-full object-contain"
              onError={() => setImageError(true)}
            />
          ) : (
            <FallbackIconComponent size={36} />
          )}
        </div>
        <span className="text-white text-xs text-center break-words w-full shadow-black drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)] leading-tight">
          {name}
        </span>
      </div>
    </Rnd>
  );
};

export default DesktopIcon;
