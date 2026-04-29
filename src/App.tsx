import React, { useEffect } from 'react';
import Desktop from './components/desktop/Desktop';
import BootScreen from './components/desktop/BootScreen';
import XpAlertDialog from './components/desktop/XpAlertDialog';
import ContextMenu from './components/desktop/ContextMenu';
import { useSchedulerStore } from './os/schedulerStore';
import { useSystemStore } from './os/systemStore';

function App() {
  const startScheduler = useSchedulerStore(state => state.start);
  const stopScheduler = useSchedulerStore(state => state.stop);
  const systemState = useSystemStore(state => state.systemState);

  useEffect(() => {
    // Set favicon
    const updateFavicon = (url: string) => {
      let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.getElementsByTagName('head')[0].appendChild(link);
      }
      link.type = 'image/png';
      link.href = url;
    };

    updateFavicon('https://img.icons8.com/deco/48/windows-xp.png');
    document.title = 'Windows XP Professional';

    if (systemState === 'running') {
      startScheduler();
    } else {
      stopScheduler();
    }
    return () => stopScheduler();
  }, [systemState, startScheduler, stopScheduler]);

  return (
    <div className="w-screen h-screen overflow-hidden bg-black">
      {systemState === 'booting' && <BootScreen />}
      {systemState === 'running' && <Desktop />}
      <XpAlertDialog />
      <ContextMenu />
    </div>
  );
}

export default App;
