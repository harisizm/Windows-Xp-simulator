import React from 'react';
import { showXpAlert } from '../../os/alertStore';

const MOVIE_CLIPS = [
  { title: 'Windows XP Tour.wmv', duration: '5:20', desc: 'An exciting introduction to Windows XP' },
  { title: 'Clock.avi', duration: '0:12', desc: 'Sample AVI clip' },
  { title: 'Family Vacation.mpg', duration: '3:45', desc: 'Captured memories' },
  { title: 'The Matrix Trailer.wmv', duration: '2:15', desc: 'Classic Sci-Fi movie trailer' },
];

const MyMovies: React.FC = () => {
  return (
    <div className="w-full h-full bg-[#ece9d8] flex flex-col font-sans select-none overflow-hidden">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#215da1] to-[#3a8ef5] text-white p-3 flex items-center justify-between border-b border-[#003399]">
        <div>
          <h1 className="text-sm font-bold text-white">Windows Media Player - Movies</h1>
          <p className="text-[10px] text-blue-100">Select a file to play</p>
        </div>
        <img src="/icons/movies.ico" alt="Movies" className="w-8 h-8 object-contain" />
      </div>

      {/* Main interactive area */}
      <div className="flex-1 p-3 overflow-auto flex flex-col gap-3 bg-white">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {MOVIE_CLIPS.map(clip => (
            <div 
              key={clip.title} 
              className="flex items-start p-2 border border-gray-300 rounded hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-all select-none group"
              onClick={() => showXpAlert(`Playing ${clip.title} in full screen simulation!`)}
            >
              <div className="w-14 h-12 bg-black flex items-center justify-center rounded mr-3 shrink-0 group-hover:scale-105 transition-transform text-white text-lg font-bold">
                ▶
              </div>
              <div className="flex flex-col flex-1 truncate">
                <span className="text-xs font-bold text-blue-800 group-hover:underline truncate">{clip.title}</span>
                <span className="text-[10px] text-gray-500 leading-tight mt-0.5">{clip.desc}</span>
                <span className="text-[10px] text-gray-400 mt-0.5">Duration: {clip.duration}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Status bar */}
      <div className="bg-[#ece9d8] p-1 border-t border-[#808080] text-[10px] text-gray-600 flex justify-between select-none">
        <span>Ready</span>
        <span>Windows Media Player</span>
      </div>
    </div>
  );
};

export default MyMovies;
