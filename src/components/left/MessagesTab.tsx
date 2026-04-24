export function MessagesTab() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center p-6 opacity-50 bg-slate-900/30">
      <svg className="w-10 h-10 text-cyan-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
      </svg>
      <span className="mono text-[11px] font-bold uppercase tracking-widest text-slate-300 mb-1">
        Messaging Engine
      </span>
      <span className="mono text-[9px] text-slate-500">
        Thread list will be available in Phase 5.
      </span>
    </div>
  );
}