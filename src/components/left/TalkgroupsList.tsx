import { useState, useMemo } from 'react';
import { useTalkgroups } from '../../hooks/useTalkgroups';
import { TalkgroupRow } from './TalkgroupRow';
import { SearchBar } from '../shared/SearchBar';

export function TalkgroupsList() {
  const { talkgroups, isLoading, error } = useTalkgroups();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTalkgroups = useMemo(() => {
    if (!searchQuery.trim()) return talkgroups;
    const lowerQuery = searchQuery.toLowerCase();
    return talkgroups.filter((tg) =>
      tg.name.toLowerCase().includes(lowerQuery) ||
      (tg.description && tg.description.toLowerCase().includes(lowerQuery))
    );
  }, [talkgroups, searchQuery]);

  // Urutkan: P1 > P2 > P3. Jika prioritas sama, urutkan yang sedang isBusy ke atas.
  const sortedTalkgroups = useMemo(() => {
    return [...filteredTalkgroups].sort((a, b) => {
      // 1. Urutkan berdasarkan prioritas (1 paling tinggi)
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      // 2. Jika prioritas sama, dahulukan yang sedang busy
      if (a.isBusy && !b.isBusy) return -1;
      if (!a.isBusy && b.isBusy) return 1;
      // 3. Fallback: Abjad
      return a.name.localeCompare(b.name);
    });
  }, [filteredTalkgroups]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <div className="mono text-[10px] uppercase tracking-widest text-slate-500 animate-pulse">
          Loading Talkgroups...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2 text-red-500/80 p-4 text-center">
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <span className="mono text-[10px]">{error}</span>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* ── Search Bar Area ── */}
      <div className="flex-shrink-0 border-b border-slate-700/50 p-2 bg-slate-900/50">
        <SearchBar 
          value={searchQuery} 
          onChange={setSearchQuery} 
          placeholder="Search talkgroups..." 
        />
      </div>

      {/* ── Scrollable List Area ── */}
      <div className="flex-1 overflow-y-auto min-h-0 pb-12">
        {sortedTalkgroups.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-center p-4">
            <span className="mono text-[10px] uppercase tracking-widest text-slate-600">
              {searchQuery ? 'No talkgroups found' : 'No talkgroups available'}
            </span>
          </div>
        ) : (
          <div className="flex flex-col">
            {sortedTalkgroups.map((talkgroup) => (
              <TalkgroupRow key={talkgroup.id} talkgroup={talkgroup} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}