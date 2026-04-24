import clsx from 'clsx';
import { PRESENCE_COLOR, type PresenceStatus } from '../../types/contact.types';

interface AvatarProps {
  initials: string;
  presence?: PresenceStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Avatar({ initials, presence, size = 'md', className }: AvatarProps) {
  const sizeClasses = {
    sm: 'w-7 h-7 text-[10px]',
    md: 'w-10 h-10 text-xs',
    lg: 'w-12 h-12 text-sm',
  };

  return (
    <div className={clsx('relative inline-block', className)}>
      <div className={clsx(
        'flex items-center justify-center rounded bg-slate-800 font-display font-bold uppercase text-slate-300 shadow-inner',
        sizeClasses[size],
        presence && 'ring-1 ring-offset-1 ring-offset-slate-950'
      )}
      
    style={
        presence 
          ? ({ '--tw-ring-color': PRESENCE_COLOR[presence] } as React.CSSProperties) 
          : undefined
      }
      >
        {initials.slice(0, 2)}
      </div>
      
      {/* Jika ada presence, tampilkan dot kecil di sudut kanan bawah sebagai backup visual */}
      {presence && (
        <div 
          className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full border border-slate-950"
          style={{ backgroundColor: PRESENCE_COLOR[presence] }}
        />
      )}
    </div>
  );
}