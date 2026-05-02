import React, { useState } from 'react';
import db, { type FileEntity } from '../../os/fs';
import { showXpAlert } from '../../os/alertStore';

const SearchApp: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FileEntity[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setSearching(true);
    // Fetch all files filtering by query
    const lowerQuery = query.toLowerCase();
    const matchFiles = await db.files.filter(f => f.name.toLowerCase().includes(lowerQuery)).toArray();

    setTimeout(() => {
      setResults(matchFiles);
      setSearching(false);
    }, 600); // add a slight delay for realism
  };

  return (
    <div className="w-full h-full bg-[#ece9d8] flex flex-row font-sans select-none overflow-hidden">
      {/* Search sidebar panel */}
      <div className="w-[180px] bg-[#d3e5fa] p-3 border-r border-[#808080] flex flex-col justify-between select-none shrink-0 shadow-[inset_1px_0_0_#98b4e2]">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-1">
            <img src="/icons/search.ico" alt="Search" className="w-6 h-6 object-contain" />
            <span className="text-xs font-bold text-blue-900">Search Companion</span>
          </div>
          <span className="text-[10px] text-gray-700 leading-tight">What do you want to search for?</span>

          <form onSubmit={handleSearch} className="flex flex-col gap-2">
            <input 
              type="text" 
              autoFocus 
              value={query} 
              onChange={e => setQuery(e.target.value)}
              className="text-xs p-1 border border-gray-400 bg-white outline-none select-text focus:border-blue-500" 
              placeholder="e.g. notes"
            />
            <button type="submit" className="px-3 py-1 bg-white border border-gray-400 hover:bg-gray-100 text-xs font-bold rounded shadow-sm">Search</button>
          </form>
        </div>

        {/* Searching companion Dog visual placeholder */}
        <div className="text-center mt-auto flex flex-col items-center gap-1">
          <span className="text-xl">🐕</span>
          <span className="text-[10px] text-gray-500 italic">Here to help!</span>
        </div>
      </div>

      {/* Results View panel */}
      <div className="flex-1 bg-white p-3 flex flex-col overflow-auto">
        <div className="text-xs font-bold text-gray-700 mb-2 pb-1 border-b border-gray-300">
          Search Results
        </div>
        {searching ? (
          <div className="text-xs text-gray-500 italic mt-2 animate-pulse">Searching files...</div>
        ) : results.length > 0 ? (
          <div className="flex flex-col gap-1 overflow-auto">
            {results.map(f => (
              <div 
                key={f.id} 
                className="flex items-center p-1.5 border-b border-gray-100 hover:bg-blue-50 cursor-pointer select-none transition-all group"
                onClick={() => showXpAlert(`Opening file: ${f.name}`)}
              >
                <img src={f.type === 'folder' ? '/icons/computer.ico' : '/icons/notepad.png'} alt={f.name} className="w-5 h-5 mr-2 object-contain" />
                <span className="text-xs font-bold text-blue-800 group-hover:underline truncate">{f.name}</span>
                <span className="text-[10px] text-gray-400 ml-auto uppercase">{f.type}</span>
              </div>
            ))}
          </div>
        ) : query ? (
          <div className="text-xs text-gray-400 italic mt-2">No files found matching "{query}"</div>
        ) : (
          <div className="text-xs text-gray-400 italic mt-2">Enter a query on the left to start searching.</div>
        )}
      </div>
    </div>
  );
};

export default SearchApp;
