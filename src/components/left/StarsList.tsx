import { useState, useMemo } from 'react';
import { useContacts } from '../../hooks/useContacts';
import { useTalkgroups } from '../../hooks/useTalkgroups';
import { ContactRow } from './ContactRow';
import { TalkgroupRow } from './TalkgroupRow';
import { SearchBar } from '../shared/SearchBar';

export function StarsList() {
  const { contacts } = useContacts();
  const { talkgroups } = useTalkgroups();
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Kumpulkan semua entitas yang difavoritkan
  const favoriteContacts = useMemo(() => contacts.filter(c => c.isFavorite), [contacts]);
  const favoriteTalkgroups = useMemo(() => talkgroups.filter(t => t.isFavorite), [talkgroups]);

  // 2. Filter berdasarkan pencarian
  const filteredContacts = useMemo(() => {
    if (!searchQuery.trim()) return favoriteContacts;
    const q = searchQuery.toLowerCase();
    return favoriteContacts.filter(c => c.displayName.toLowerCase().includes(q));
  }, [favoriteContacts, searchQuery]);

  const filteredTalkgroups = useMemo(() => {
    if (!searchQuery.trim()) return favoriteTalkgroups;
    const q = searchQuery.toLowerCase();
    return favoriteTalkgroups.filter(t => t.name.toLowerCase().includes(q));
  }, [favoriteTalkgroups, searchQuery]);

  const isEmpty = filteredContacts.length === 0 && filteredTalkgroups.length === 0;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* ── Search Bar ── */}
      <div className="flex-shrink-0 border-b border-slate-700/50 p-2 bg-slate-900/50">
        <SearchBar 
          value={searchQuery} 
          onChange={setSearchQuery} 
          placeholder="Search favorites..." 
        />
      </div>

      {/* ── Scrollable List ── */}
      <div className="flex-1 overflow-y-auto min-h-0 pb-12">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center text-center p-8 gap-3 opacity-50">
            <svg className="h-8 w-8 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
            </svg>
            <span className="mono text-[10px] uppercase tracking-widest text-slate-400">
              {searchQuery ? 'No favorites match search' : 'No pinned favorites'}
            </span>
          </div>
        ) : (
          <div className="flex flex-col">
            {/* Group: Talkgroups (Biasanya diletakkan di atas karena lebih krusial) */}
            {filteredTalkgroups.length > 0 && (
              <div className="mb-2">
                <div className="px-3 py-1.5 bg-slate-900/80 border-y border-slate-800/50">
                  <span className="section-label">TALKGROUPS</span>
                </div>
                {filteredTalkgroups.map(tg => <TalkgroupRow key={tg.id} talkgroup={tg} />)}
              </div>
            )}

            {/* Group: Contacts */}
            {filteredContacts.length > 0 && (
              <div>
                <div className="px-3 py-1.5 bg-slate-900/80 border-y border-slate-800/50">
                  <span className="section-label">CONTACTS</span>
                </div>
                {filteredContacts.map(c => <ContactRow key={c.id} contact={c} />)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}