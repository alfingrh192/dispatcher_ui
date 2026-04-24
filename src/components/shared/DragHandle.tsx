export function DragHandle() {
  return (
    <div 
      className="cursor-grab p-1 text-slate-600 hover:text-slate-400 active:cursor-grabbing opacity-50 hover:opacity-100 transition-opacity flex items-center justify-center"
      title="Drag to Monitor Grid"
    >
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M8 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM8 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" />
      </svg>
    </div>
  );
}