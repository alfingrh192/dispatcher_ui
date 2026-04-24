import clsx from 'clsx';
import { ActionButton } from '../shared/ActionButton';
import { useFavorites } from '../../hooks/useFavorites';
import { useAppStore } from '../../stores/useAppStore';
import { useMonitorStore } from '../../stores/useMonitorStore';
import { PRIORITY_COLOR, PRIORITY_LABEL, type Talkgroup } from '../../types/talkgroup.types';
import { usePTT } from '../../hooks/usePTT';
import { useLocationTracking } from '../../hooks/useLocationTracking';


// ── Custom Tactical SVGs ──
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

// ── GPS/LOCATION ──
const GpsIcon = (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
  </svg>
);

interface TalkgroupRowProps {
  talkgroup: Talkgroup;
}

export function TalkgroupRow({ talkgroup }: TalkgroupRowProps) {
  const { toggleFavorite } = useFavorites();
  
  const selectedEntity = useAppStore(state => state.selectedEntity);
  const selectTalkgroup = useAppStore(state => state.selectTalkgroup);
  const setPttTarget = useAppStore(state => state.setPttTarget);
  const pttTarget = useAppStore(state => state.pttTarget);

  // ── DEKLARASI YANG HILANG ADA DI SINI ──
  const setDraggingTalkgroupId = useMonitorStore(state => state.setDraggingTalkgroupId);
  const isTalkgroupInGrid = useMonitorStore(state => state.isTalkgroupInGrid(talkgroup.id));

  const isSelected = selectedEntity?.id === talkgroup.id && selectedEntity?.type === 'talkgroup';
  const prioColor = PRIORITY_COLOR[talkgroup.priority];

  const setLeftTab = useAppStore(state => state.setLeftTab);

  const setActiveTab = useAppStore(state => state.setActiveTab);
  const { trackTalkgroup } = useLocationTracking();

  // ── HUBUNGKAN KE PTT GLOBAL ──
  const { pttState, buttonHandlers } = usePTT({});
  
  // Cek apakah baris ini yang sedang melakukan transmisi
  const isTransmitting = pttState === 'transmitting' && pttTarget?.id === talkgroup.id;

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
  setDraggingTalkgroupId(talkgroup.id);
  // GUNAKAN KUNCI 'talkgroupData' agar sinkron dengan TalkgroupSlot
  e.dataTransfer.setData('talkgroupData', JSON.stringify(talkgroup));
  // Gunakan 'move' agar lebih eksplisit untuk operasi pemindahan ke grid
  e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggingTalkgroupId(null);
  };

  return (
    <div 
      onClick={() => selectTalkgroup(talkgroup)}
      draggable={true} 
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={clsx(
        'group flex cursor-pointer items-center justify-between border-b border-slate-800/40 px-3 py-2 transition-all hover:bg-slate-800/40',
        isSelected && 'bg-cyan-950/20 shadow-[inset_3px_0_0_0_#06b6d4]',
        talkgroup.isBusy && !isSelected && 'bg-amber-950/10'
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div 
          className="flex h-7 w-7 items-center justify-center rounded font-mono text-[10px] font-bold text-slate-950"
          style={{ backgroundColor: prioColor }}
          title={`Priority ${talkgroup.priority}`}
        >
          {PRIORITY_LABEL[talkgroup.priority]}
        </div>
        
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <span className={clsx(
              'truncate font-bold text-[13px] leading-tight uppercase',
              isSelected ? 'text-cyan-400' : 'text-slate-200'
            )}>
              {talkgroup.name}
            </span>
            {talkgroup.isBusy && <div className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" title="Channel Busy" />}
            {talkgroup.encrypted && (
              <svg className="h-2.5 w-2.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/>
              </svg>
            )}
            {isTalkgroupInGrid && (
              <span className="mono text-[8px] bg-slate-800 text-slate-400 px-1 py-0.5 rounded" title="Currently Monitored in Grid">GRID</span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] text-slate-500 font-mono tracking-wider flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {talkgroup.memberCount} OPR
            </span>
          </div>
        </div>
      </div>

<div className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100">
        <ActionButton 
          type="ptt" 
          icon={PttIcon}
          // Tambahkan status active jika sedang TX agar ikon menyala merah
          active={isTransmitting} 
          title="Quick PTT"
          // Gunakan Pointer Events dari buttonHandlers agar sinkron
          onPointerDown={(e) => {
            setPttTarget({ id: talkgroup.id, label: talkgroup.name, type: 'talkgroup' });
            if (buttonHandlers.onPointerDown) buttonHandlers.onPointerDown(e);
          }}
          onPointerUp={buttonHandlers.onPointerUp}
          onPointerLeave={buttonHandlers.onPointerLeave}
        />
        
        <ActionButton 
          type="gps" 
          icon={GpsIcon} 
          title="Track on Map"
          onClick={(e) => {
             // Set target di map untuk talkgroup ini
             trackTalkgroup(talkgroup);
             // Langsung pindahkan tab aktif ke 'map'
             setActiveTab('map');
          }} 
        />

        <ActionButton 
          type="msg" 
          icon={MsgIcon} 
          title="Group Message"
          onClick={() => selectTalkgroup(talkgroup)} 
        />
        <ActionButton 
          type="star" 
          icon={talkgroup.isFavorite ? StarSolid : StarOutline} 
          active={talkgroup.isFavorite}
          title={talkgroup.isFavorite ? "Remove from Stars" : "Add to Stars"}
          onClick={() => toggleFavorite(talkgroup.id, 'talkgroup', talkgroup.isFavorite)} 
        />
        
      </div>
    </div>
  );
}