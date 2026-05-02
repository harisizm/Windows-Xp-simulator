import React, { useState } from 'react';
import { showXpAlert } from '../../os/alertStore';

const MUSIC_TRACKS = [
  { title: 'Like Humans Do.mp3', artist: 'David Byrne', duration: '3:33' },
  { title: 'Beethoven 9th Symphony.mp3', artist: 'Ludwig van Beethoven', duration: '5:12' },
  { title: 'Highway 61 Revisited.mp3', artist: 'Bob Dylan', duration: '4:21' },
];

const MyMusic: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(MUSIC_TRACKS[0]);

  return (
    <div className="w-full h-full bg-[#ece9d8] flex flex-col font-sans select-none overflow-hidden">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#215da1] to-[#3a8ef5] text-white p-3 flex items-center justify-between border-b border-[#003399]">
        <div>
          <h1 className="text-sm font-bold text-white">Windows Media Player - Music</h1>
          <p className="text-[10px] text-blue-100">Now Playing</p>
        </div>
        <img src="/icons/music.ico" alt="Music" className="w-8 h-8 object-contain" />
      </div>

      {/* Main player layout */}
      <div className="flex-1 p-3 overflow-auto flex flex-col md:flex-row gap-3 bg-white">
        {/* Album / Visualizer Box */}
        <div className="flex-1 border border-gray-300 rounded bg-gradient-to-b from-[#1c1c1c] to-[#0d0d0d] flex flex-col items-center justify-center p-4 relative text-center text-white min-h-[140px]">
          <span className="text-3xl animate-pulse mb-3 select-none">
            {isPlaying ? '🎵' : '💤'}
          </span>
          <span className="text-xs font-bold truncate max-w-[200px] text-yellow-300 select-text">{currentTrack.title}</span>
          <span className="text-[10px] text-gray-400 select-text">{currentTrack.artist}</span>

          {/* Visualization bar mockup */}
          {isPlaying && (
            <div className="absolute bottom-2 flex gap-1 items-end h-6 select-none">
              <div className="w-1 bg-green-500 h-2 animate-bounce"></div>
              <div className="w-1 bg-green-500 h-5 animate-bounce [animation-delay:0.1s]"></div>
              <div className="w-1 bg-green-500 h-4 animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1 bg-green-500 h-6 animate-bounce [animation-delay:0.3s]"></div>
              <div className="w-1 bg-green-500 h-3 animate-bounce [animation-delay:0.4s]"></div>
            </div>
          )}
        </div>

        {/* Tracklist & Controls */}
        <div className="flex flex-col flex-1">
          <div className="flex-1 overflow-auto border border-gray-300 bg-gray-50 mb-2 p-1 rounded">
            <span className="text-xs font-bold text-gray-600 px-1 select-none">Tracklist</span>
            <div className="h-[1px] bg-gray-200 my-1"></div>
            {MUSIC_TRACKS.map(track => (
              <div 
                key={track.title} 
                onClick={() => {
                  setCurrentTrack(track);
                  setIsPlaying(true);
                }}
                className={`p-1.5 flex items-center justify-between text-[11px] rounded hover:bg-blue-100 cursor-pointer ${currentTrack.title === track.title ? 'bg-blue-50 font-bold border-l-2 border-blue-600' : ''}`}
              >
                <span className="truncate max-w-[120px]">{track.title}</span>
                <span className="text-gray-400">{track.duration}</span>
              </div>
            ))}
          </div>

          {/* Control Buttons */}
          <div className="flex gap-1">
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex-1 py-1 px-2 border border-gray-400 bg-[#ece9d8] hover:bg-gray-200 font-bold text-xs rounded select-none shadow-sm"
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button 
              onClick={() => {
                setIsPlaying(false);
                showXpAlert('Music stopped.');
              }}
              className="px-2 border border-gray-400 bg-[#ece9d8] hover:bg-gray-200 text-xs rounded select-none"
            >
              Stop
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Status bar */}
      <div className="bg-[#ece9d8] p-1 border-t border-[#808080] text-[10px] text-gray-600 flex justify-between select-none">
        <span>{isPlaying ? 'Playing' : 'Paused'}</span>
        <span>{currentTrack.duration}</span>
      </div>
    </div>
  );
};

export default MyMusic;
