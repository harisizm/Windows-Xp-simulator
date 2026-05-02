import React, { useState } from 'react';

const BOOKMARKS = [
  { name: 'MSN.com', url: 'http://www.msn.com' },
  { name: 'Google', url: 'http://www.google.com' },
  { name: 'Microsoft', url: 'http://www.microsoft.com' },
  { name: 'Windows XP', url: 'http://www.windowsxp.com' },
];

const InternetExplorer: React.FC = () => {
  const [address, setAddress] = useState('http://www.google.com');
  const [history, setHistory] = useState<string[]>(['http://www.google.com']);
  const [currentIdx, setCurrentIdx] = useState(0);

  const navigateTo = (newUrl: string) => {
    const updatedHistory = history.slice(0, currentIdx + 1);
    updatedHistory.push(newUrl);
    setHistory(updatedHistory);
    setCurrentIdx(updatedHistory.length - 1);
    setAddress(newUrl);
  };

  const handleGo = (e: React.FormEvent) => {
    e.preventDefault();
    if (address) {
      navigateTo(address);
    }
  };

  const currentUrl = history[currentIdx] || '';

  return (
    <div className="w-full h-full bg-[#ece9d8] flex flex-col font-sans select-none overflow-hidden">
      {/* Top toolbar */}
      <div className="p-1 border-b border-[#808080] flex items-center justify-between bg-[#ece9d8]">
        <div className="flex items-center gap-1">
          <button 
            disabled={currentIdx === 0} 
            onClick={() => {
              const prev = currentIdx - 1;
              setCurrentIdx(prev);
              setAddress(history[prev]);
            }}
            className="p-1 border border-transparent hover:border-white hover:shadow-sm disabled:opacity-40 rounded"
          >
            ◀ Back
          </button>
          <button 
            disabled={currentIdx === history.length - 1} 
            onClick={() => {
              const next = currentIdx + 1;
              setCurrentIdx(next);
              setAddress(history[next]);
            }}
            className="p-1 border border-transparent hover:border-white hover:shadow-sm disabled:opacity-40 rounded"
          >
            Forward ▶
          </button>
          <div className="h-4 w-[1px] bg-gray-400 mx-1"></div>
          <button 
            onClick={() => setAddress(currentUrl)} 
            className="p-1 border border-transparent hover:border-white hover:shadow-sm rounded"
          >
            Refresh
          </button>
        </div>
        <img src="/icons/internet explorer.ico" alt="Internet Explorer" className="w-6 h-6 object-contain" />
      </div>

      {/* Address Bar */}
      <form onSubmit={handleGo} className="p-1 border-b border-[#808080] bg-[#ece9d8] flex items-center gap-2">
        <span className="text-xs font-bold text-gray-700 select-none">Address:</span>
        <input 
          type="text" 
          value={address} 
          onChange={e => setAddress(e.target.value)} 
          className="flex-1 text-xs p-1 border border-gray-400 bg-white outline-none select-text"
        />
        <button type="submit" className="px-3 py-1 border border-gray-400 bg-white hover:bg-gray-100 font-bold text-xs">Go</button>
      </form>

      {/* Favorites bar */}
      <div className="p-1 border-b border-[#808080] bg-[#ece9d8] flex items-center gap-3 text-[11px]">
        <span className="font-bold text-gray-600">Favorites:</span>
        {BOOKMARKS.map(bm => (
          <button 
            key={bm.name} 
            onClick={() => navigateTo(bm.url)}
            className="text-blue-800 hover:underline select-none"
          >
            {bm.name}
          </button>
        ))}
      </div>

      {/* Web Content Window */}
      <div className="flex-1 bg-white p-4 overflow-auto flex flex-col items-center">
        {currentUrl.includes('google') ? (
          <div className="text-center mt-12 flex flex-col items-center">
            <h1 className="text-4xl font-bold mb-4 font-sans tracking-tight">
              <span className="text-blue-600">G</span>
              <span className="text-red-600">o</span>
              <span className="text-yellow-500">o</span>
              <span className="text-blue-600">g</span>
              <span className="text-green-600">l</span>
              <span className="text-red-600">e</span>
            </h1>
            <input type="text" className="w-[320px] p-2 border border-gray-300 rounded shadow-sm focus:border-blue-500 outline-none text-sm select-text" placeholder="Search the internet" />
            <div className="flex gap-2 mt-4">
              <button className="px-3 py-1.5 border border-gray-300 bg-gray-100 hover:bg-gray-200 text-xs rounded select-none">Google Search</button>
              <button className="px-3 py-1.5 border border-gray-300 bg-gray-100 hover:bg-gray-200 text-xs rounded select-none">I'm Feeling Lucky</button>
            </div>
          </div>
        ) : (
          <div className="text-center mt-12 flex flex-col items-center">
            <h1 className="text-xl font-bold mb-2 font-sans tracking-tight text-[#003399]">Welcome to {currentUrl}</h1>
            <p className="text-xs text-gray-600 max-w-[400px]">You are browsing the web using the built-in Internet Explorer 6. All sites are securely loaded in local simulation mode.</p>
            <div className="mt-8 p-3 border border-blue-200 bg-blue-50 rounded text-[11px] max-w-[360px]">
              Tip: Click the top bookmarks or type any web address in the Address bar above!
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status bar */}
      <div className="bg-[#ece9d8] p-1 border-t border-[#808080] text-[10px] text-gray-600 flex justify-between select-none">
        <span>Done</span>
        <span>Internet Explorer 6.0</span>
      </div>
    </div>
  );
};

export default InternetExplorer;
