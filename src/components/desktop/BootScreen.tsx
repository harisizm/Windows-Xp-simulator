import React, { useRef, useEffect } from 'react';
import { useSystemStore } from '../../os/systemStore';

const BootScreen: React.FC = () => {
  const setSystemState = useSystemStore(state => state.setSystemState);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // If the video fails to load or play (e.g. not provided yet), fallback to running after a delay
    const fallbackTimer = setTimeout(() => {
      if (!videoRef.current || videoRef.current.readyState === 0) {
        setSystemState('running');
      }
    }, 3000); // Wait 3 seconds for the video to load before skipping

    return () => clearTimeout(fallbackTimer);
  }, [setSystemState]);

  return (
    <div className="w-full h-full bg-black flex items-center justify-center">
      <video 
        ref={videoRef}
        src="/boot_video.mp4" 
        autoPlay 
        playsInline
        onEnded={() => setSystemState('running')}
        onError={() => setSystemState('running')}
        className="w-full h-full object-cover"
      />
      {/* Visual fallback in case video is missing but error event hasn't fired yet */}
      <div className="absolute text-white font-bold font-mono animate-pulse">
        Starting Windows...
      </div>
    </div>
  );
};

export default BootScreen;
