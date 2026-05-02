import React from 'react';
import { showXpAlert } from '../../os/alertStore';

const DVD_TRACKS = [
  { name: '01 Track 1.mp3', type: 'audio', icon: '/icons/music.ico', size: '3.4 MB' },
  { name: '02 Track 2.mp3', type: 'audio', icon: '/icons/music.ico', size: '4.1 MB' },
  { name: 'Launch Movie.mpg', type: 'video', icon: '/icons/movies.ico', size: '12.8 MB' },
  { name: 'Setup.exe', type: 'exe', icon: '/icons/setup.exe.ico', size: '1.2 MB' },
];

const DvdDrive: React.FC = () => {
  return (
    <div className="w-full h-full bg-white flex flex-col font-sans select-none overflow-hidden">
      {/* Blue Top Banner */}
      <div className="bg-gradient-to-r from-[#114ba2] to-[#2b7ae4] text-white p-2 flex items-center justify-between border-b border-[#003399]">
        <div>
          <h2 className="text-xs font-bold leading-tight">CD Drive (D:)</h2>
          <p className="text-[10px] text-blue-100">Browse disk content</p>
        </div>
        <img src="/icons/dvd rom.ico" alt="DVD Drive" className="w-8 h-8 object-contain" />
      </div>

      {/* Explorer view */}
      <div className="flex-1 p-2 bg-[#f4f2e8] overflow-auto flex flex-col gap-2">
        <div className="text-xs font-bold text-gray-700 px-1 border-b border-gray-300 pb-1 mb-1">Files on this CD</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {DVD_TRACKS.map(track => (
            <div 
              key={track.name} 
              className="flex flex-col items-center p-2 bg-white border border-gray-200 rounded hover:bg-blue-50 hover:border-blue-400 cursor-pointer select-none transition-all group text-center"
              onClick={() => showXpAlert(`Opening file: ${track.name} from CD-ROM.`)}
            >
              <img src={track.icon} alt={track.name} className="w-10 h-10 object-contain mb-1" />
              <span className="text-xs font-bold text-blue-800 break-all group-hover:underline">{track.name}</span>
              <span className="text-[10px] text-gray-400 leading-tight mt-0.5">{track.size}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Status bar */}
      <div className="bg-[#ece9d8] p-1 border-t border-[#808080] text-[10px] text-gray-600">
        4 items | CD-ROM (D:)
      </div>
    </div>
  );
};

export default DvdDrive;
