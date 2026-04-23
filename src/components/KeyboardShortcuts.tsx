import { useEffect, useState } from 'react';
import clsx from 'clsx';

interface ShortcutRow {
  keys: string[];
  label: string;
  category: 'ptt' | 'nav' | 'view';
}

const SHORTCUTS: ShortcutRow[] = [
  { keys: ['Space'], label: 'Push-to-Talk (hold)', category: 'ptt' },
  { keys: ['Esc'], label: 'Emergency release PTT', category: 'ptt' },
  { keys: ['?'], label: 'Toggle this help panel', category: 'nav' },
  { keys: ['Ctrl', 'L'], label: 'Clear radio log', category: 'nav' },
  { keys: ['Ctrl', 'D'], label: 'Disconnect from channel', category: 'nav' },
  { keys: ['F11'], label: 'Toggle fullscreen', category: 'view' },
];

const CATEGORY_LABELS = { ptt: 'PTT Controls', nav: 'Navigation', view: 'View' };
const CATEGORY_ORDER: Array<'ptt' | 'nav' | 'view'> = ['ptt', 'nav', 'view'];

interface KeyboardShortcutsProps {
  isOpen: boolean;
  onClose: () => void;
}

export function KeyboardShortcuts({ isOpen, onClose }: KeyboardShortcutsProps) {
  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const grouped = CATEGORY_ORDER.map(cat => ({
    cat,
    rows: SHORTCUTS.filter(s => s.category === cat),
  }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="ops-panel rounded-xl w-80 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Corner notches */}
        <div className="corner-notch tl" />
        <div className="corner-notch tr" />
        <div className="corner-notch bl" />
        <div className="corner-notch br" />

        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
          <span className="font-display font-bold text-sm tracking-widest text-white uppercase">
            Keyboard Shortcuts
          </span>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-4 space-y-4">
          {grouped.map(({ cat, rows }) => (
            <div key={cat}>
              <div className="section-label mb-2">{CATEGORY_LABELS[cat]}</div>
              <div className="space-y-1.5">
                {rows.map(row => (
                  <div key={row.keys.join('+')} className="flex items-center justify-between">
                    <span className="mono text-[11px] text-slate-400">{row.label}</span>
                    <div className="flex items-center gap-1">
                      {row.keys.map((key, i) => (
                        <span key={key}>
                          <kbd className="mono text-[9px] px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300">
                            {key}
                          </kbd>
                          {i < row.keys.length - 1 && (
                            <span className="mono text-[9px] text-slate-600 mx-0.5">+</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 pb-3 border-t border-slate-800/60 pt-3">
          <p className="mono text-[9px] text-slate-600 text-center tracking-wider">
            Press <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400">?</kbd> to toggle this panel
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Hook to toggle shortcuts panel with "?" key ───────────────
export function useKeyboardShortcutsPanel() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === '?' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        setIsOpen(v => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return { isOpen, close: () => setIsOpen(false), toggle: () => setIsOpen(v => !v) };
}