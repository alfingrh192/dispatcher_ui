import clsx from 'clsx';
import { Avatar } from '../shared/Avatar';
import { ActionButton } from '../shared/ActionButton';
import { useFavorites } from '../../hooks/useFavorites';
import { useAppStore } from '../../stores/useAppStore';
import type { Contact } from '../../types/contact.types';

// ── Custom Tactical SVGs ──────────────────────────────────────────
const PttIcon = (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19h6m-7-5h8a1 1 0 001-1V7a1 1 0 00-1-1H8a1 1 0 00-1 1v5a1 1 0 001 1z" />
  </svg>
);

const MsgIcon = (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16v11H8.83l-4.83 4.83V7z" />
  </svg>
);

const GpsIcon = (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v2m0 12v2m8-8h-2M6 12H4m15 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);

const StarOutline = (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
  </svg>
);

const StarSolid = (
  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
  </svg>
);

interface ContactRowProps {
  contact: Contact;
}

export function ContactRow({ contact }: ContactRowProps) {
  const { toggleFavorite } = useFavorites();
  
  // Zustand state untuk interaksi
  const selectedEntity = useAppStore(state => state.selectedEntity);
  const selectContact = useAppStore(state => state.selectContact);
  const setPttTarget = useAppStore(state => state.setPttTarget);
  
  const isSelected = selectedEntity?.id === contact.id && selectedEntity?.type === 'contact';
  const isOffline = contact.presence === 'offline';

  return (
    <div 
      onClick={() => selectContact(contact)}
      className={clsx(
        'group flex cursor-pointer items-center justify-between border-b border-slate-800/40 px-3 py-2 transition-all hover:bg-slate-800/40',
        isSelected && 'bg-cyan-950/20 shadow-[inset_3px_0_0_0_#06b6d4]'
      )}
    >
      {/* ── Kiri: Info Kontak ── */}
      <div className="flex items-center gap-3 min-w-0">
        <Avatar 
          initials={contact.avatarInitials} 
          presence={contact.presence} 
          size="sm" 
          className={clsx(isOffline && 'opacity-50 grayscale')}
        />
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={clsx(
              'truncate font-bold text-[13px] leading-tight',
              isSelected ? 'text-cyan-400' : 'text-slate-200'
            )}>
              {contact.displayName}
            </span>
            {/* Indikator Device (Opsional/Kecil) */}
            {contact.deviceType === 'radio' && (
              <span className="mono text-[8px] border border-slate-600 text-slate-500 px-1 rounded-sm">LMR</span>
            )}
          </div>
          <span className="truncate text-[10px] text-slate-500 font-mono uppercase tracking-wider">
            {contact.role || contact.identity}
          </span>
        </div>
      </div>

      {/* ── Kanan: Quick Actions ── */}
      <div className="flex items-center gap-0.5 opacity-60 transition-opacity group-hover:opacity-100">
        <ActionButton 
          type="ptt" 
          icon={PttIcon} 
          disabled={isOffline}
          title="Direct PTT Call"
          onClick={() => {
            // Set target PTT sementara dan trigger simulasi PTT
            setPttTarget({ id: contact.id, label: contact.displayName, type: 'contact' });
            console.log('Initiating direct call to:', contact.displayName);
          }} 
        />
        <ActionButton 
          type="msg" 
          icon={MsgIcon} 
          title="Send Message"
          onClick={() => {
            selectContact(contact);
            // TODO: Route ke MessageTab di tabContent bawah
          }} 
        />
        <ActionButton 
          type="gps" 
          icon={GpsIcon} 
          disabled={!contact.hasLocationEnabled}
          title="Track on Map"
          onClick={() => {
            selectContact(contact);
            // TODO: Route ke MapTab
          }} 
        />
        <ActionButton 
          type="star" 
          icon={contact.isFavorite ? StarSolid : StarOutline} 
          active={contact.isFavorite}
          title={contact.isFavorite ? "Remove from Stars" : "Add to Stars"}
          onClick={() => toggleFavorite(contact.id, 'contact', contact.isFavorite)} 
        />
      </div>
    </div>
  );
}