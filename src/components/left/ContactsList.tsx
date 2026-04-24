import { useState, useMemo } from 'react';
import { useContacts } from '../../hooks/useContacts';
import { ContactRow } from './ContactRow';
import { SearchBar } from '../shared/SearchBar';

export function ContactsList() {
  const { contacts, isLoading, error } = useContacts();
  const [searchQuery, setSearchQuery] = useState('');

  // Filter kontak berdasarkan input pencarian (nama atau role)
  const filteredContacts = useMemo(() => {
    if (!searchQuery.trim()) return contacts;
    const lowerQuery = searchQuery.toLowerCase();
    return contacts.filter(
      (c) =>
        c.displayName.toLowerCase().includes(lowerQuery) ||
        (c.role && c.role.toLowerCase().includes(lowerQuery)) ||
        c.identity.toLowerCase().includes(lowerQuery)
    );
  }, [contacts, searchQuery]);

  // Urutkan: Yang online (available/on_duty/busy) di atas, offline di bawah
  const sortedContacts = useMemo(() => {
    return [...filteredContacts].sort((a, b) => {
      const aIsOnline = a.presence !== 'offline';
      const bIsOnline = b.presence !== 'offline';
      if (aIsOnline && !bIsOnline) return -1;
      if (!aIsOnline && bIsOnline) return 1;
      // Jika status online-nya sama, urutkan sesuai abjad nama
      return a.displayName.localeCompare(b.displayName);
    });
  }, [filteredContacts]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <div className="mono text-[10px] uppercase tracking-widest text-slate-500 animate-pulse">
          Loading Contacts...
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
          placeholder="Search contacts..." 
        />
      </div>

      {/* ── Scrollable List Area ── */}
      <div className="flex-1 overflow-y-auto min-h-0 pb-12">
        {sortedContacts.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-center p-4">
            <span className="mono text-[10px] uppercase tracking-widest text-slate-600">
              {searchQuery ? 'No contacts found' : 'Directory empty'}
            </span>
          </div>
        ) : (
          <div className="flex flex-col">
            {sortedContacts.map((contact) => (
              <ContactRow key={contact.id} contact={contact} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}