import clsx from 'clsx';
import { useAppStore, type LeftTab } from '../../stores/useAppStore';

const TABS: { id: LeftTab; label: string; icon: JSX.Element }[] = [
  // ── 1. STARS dipindah ke sini ──
  {
    id: 'stars',
    label: 'Stars',
    icon: (
      <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
      </svg>
    )
  },
  // ── 2. GROUPS (Talkgroups) ──
  {
    id: 'talkgroups',
    label: 'Groups',
    icon: (
      <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  },
  // ── 3. CONTACTS ──
  {
    id: 'contacts',
    label: 'Contacts',
    icon: (
      <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    )
  },
  // ── 4. MESSAGES ──
  {
    id: 'messages',
    label: 'Msgs',
    icon: (
      <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    )
  }
];

export function LeftPanelTabs() {
  const leftTab = useAppStore(state => state.leftTab);
  const setLeftTab = useAppStore(state => state.setLeftTab);

  return (
    <div className="flex w-full flex-shrink-0 bg-slate-900/80 border-b border-slate-700/50">
      {TABS.map((tab) => {
        const isActive = leftTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setLeftTab(tab.id)}
            className={clsx(
              'flex-1 flex flex-col items-center justify-center py-2 border-b-2 transition-colors outline-none',
              isActive
                ? 'border-cyan-500 text-cyan-400 bg-cyan-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
            )}
          >
            {tab.icon}
            <span className="mono text-[9px] uppercase tracking-wider">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}