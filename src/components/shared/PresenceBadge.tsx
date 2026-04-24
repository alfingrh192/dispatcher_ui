import clsx from 'clsx';
import { PRESENCE_COLOR, PRESENCE_LABEL, type PresenceStatus } from '../../types/contact.types';

interface PresenceBadgeProps {
  status: PresenceStatus;
  showLabel?: boolean;
  className?: string;
}

export function PresenceBadge({ status, showLabel = false, className }: PresenceBadgeProps) {
  const color = PRESENCE_COLOR[status];
  const isAvailable = status === 'available' || status === 'on_duty';

  return (
    <div className={clsx('flex items-center gap-1.5', className)} title={PRESENCE_LABEL[status]}>
      <div className="relative flex h-2.5 w-2.5 items-center justify-center">
        {isAvailable && (
          <span 
            className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-40" 
            style={{ backgroundColor: color }} 
          />
        )}
        <span 
          className="relative inline-flex h-2 w-2 rounded-full" 
          style={{ backgroundColor: color }} 
        />
      </div>
      {showLabel && (
        <span className="mono text-[10px] uppercase tracking-wider text-slate-400">
          {PRESENCE_LABEL[status]}
        </span>
      )}
    </div>
  );
}