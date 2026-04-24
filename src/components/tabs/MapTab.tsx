/**
 * components/tabs/MapTab.tsx
 *
 * Tab Map utama. Isi:
 *  - MapTrackingControls di atas
 *  - Leaflet map di bawah (full sisa ruang)
 *  - Live markers dari useLocationStore.livePositions
 *  - History polyline jika ada replayUserId
 *  - Tombol demo inject posisi (untuk testing tanpa backend)
 */

import {
  useEffect,
  useRef,
  useMemo,
  useCallback,
  useState,
} from 'react';
import clsx from 'clsx';

import { L }                    from '../../lib/leaflet';
import { buildUserMarker, injectPopupStyles } from './MapUserMarker';
import { MapTrackingControls }  from './MapTrackingControls';
import { useLocationStore }     from '../../stores/useLocationStore';
import { useLocationTracking, generateMockPositions } from '../../hooks/useLocationTracking';
import { useLocationHistory }   from '../../hooks/useLocationHistory';
import { useAppStore }          from '../../stores/useAppStore';
import { PRESENCE_COLOR }       from '../../types/contact.types';
import type { Contact }         from '../../types/contact.types';
import type { LocationPoint }   from '../../types/location.types';
import { format }               from 'date-fns';

// ─────────────────────────────────────────────────────────────────
// Mock contacts untuk demo (hapus saat useContacts hook sudah tersedia)
// ─────────────────────────────────────────────────────────────────
const MOCK_CONTACTS: Contact[] = [
  { id: 'u1', identity: 'alpha-01', displayName: 'Ahmad Fauzi',   avatarInitials: 'AF', presence: 'on_duty',   hasLocationEnabled: true,  isFavorite: false, role: 'Port Security' },
  { id: 'u2', identity: 'bravo-01', displayName: 'Budi Santoso',  avatarInitials: 'BS', presence: 'available', hasLocationEnabled: true,  isFavorite: false, role: 'Logistics' },
  { id: 'u3', identity: 'charlie-01', displayName: 'Candra Dewi', avatarInitials: 'CD', presence: 'busy',      hasLocationEnabled: true,  isFavorite: false, role: 'Maintenance' },
  { id: 'u4', identity: 'delta-01', displayName: 'Dani Kusuma',   avatarInitials: 'DK', presence: 'on_duty',   hasLocationEnabled: false, isFavorite: false, role: 'Harbor Master' },
];

// Default center: Pelabuhan Tanjung Priok, Jakarta
const DEFAULT_CENTER: [number, number] = [-6.1050, 106.8900];
const DEFAULT_ZOOM = 15;

export function MapTab() {
  const mapRef         = useRef<L.Map | null>(null);
  const containerRef   = useRef<HTMLDivElement>(null);
  const markersRef     = useRef<Map<string, L.Marker>>(new Map());
  const polylineRef    = useRef<L.Polyline | null>(null);
  const replayDotRef   = useRef<L.CircleMarker | null>(null);

  const livePositions  = useLocationStore(s => s.livePositions);
  const trackingTarget = useLocationStore(s => s.trackingTarget);

  const {
    history,
    isLoading: histLoading,
    fetchHistory,
    replayIndex,
    isReplaying,
    currentPoint,
    startReplay,
    pauseReplay,
    resetReplay,
    setReplayIndex,
    exportCSV,
  } = useLocationHistory();

  const { injectPosition, trackContact } = useLocationTracking();
  const selectedEntity  = useAppStore(s => s.selectedEntity);
  const setActiveTab    = useAppStore(s => s.setActiveTab);

  const [isDemoMode, setIsDemoMode] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const demoIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Init Leaflet map ──────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    injectPopupStyles();

    const map = L.map(containerRef.current, {
      center:           DEFAULT_CENTER,
      zoom:             DEFAULT_ZOOM,
      zoomControl:      false,
      attributionControl: false,
    });

    // OSM tile layer (gratis, tidak butuh API key)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom:     19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    // Custom zoom control di kanan bawah
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Attribution minimal di kiri bawah
    L.control.attribution({ position: 'bottomleft', prefix: false })
      .addAttribution('© <a href="https://www.openstreetmap.org/copyright" style="color:#475569">OpenStreetMap</a>')
      .addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // ── Sync live markers ─────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const currentIds = new Set(Object.keys(livePositions));

    // Hapus marker yang sudah tidak ada
    markersRef.current.forEach((marker, userId) => {
      if (!currentIds.has(userId)) {
        map.removeLayer(marker);
        markersRef.current.delete(userId);
      }
    });

    // Tambah / update marker
    Object.values(livePositions).forEach((point: LocationPoint) => {
      const contact = MOCK_CONTACTS.find(c => c.id === point.userId)
        ?? {
          id:               point.userId,
          identity:         point.userId,
          displayName:      point.userId,
          avatarInitials:   point.userId.slice(0, 2).toUpperCase(),
          presence:         'available' as const,
          hasLocationEnabled: true,
          isFavorite:       false,
        };

      const existing = markersRef.current.get(point.userId);
      if (existing) {
        existing.setLatLng([point.lat, point.lng]);
      } else {
        const marker = buildUserMarker({ contact, point, isActive: false });
        marker.addTo(map);
        markersRef.current.set(point.userId, marker);
      }
    });

    // Auto-fit bounds jika ada markers
    if (markersRef.current.size > 0 && trackingTarget) {
      const group = L.featureGroup(Array.from(markersRef.current.values()));
      map.fitBounds(group.getBounds().pad(0.3), { maxZoom: 17, animate: true });
    }
  }, [livePositions, trackingTarget]);

  // ── Render history polyline ───────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !history) return;

    // Hapus polyline lama
    if (polylineRef.current) map.removeLayer(polylineRef.current);
    if (replayDotRef.current) map.removeLayer(replayDotRef.current);

    if (!showHistory) return;

    const latlngs = history.points.map(p => [p.lat, p.lng] as [number, number]);

    // Polyline path
    polylineRef.current = L.polyline(latlngs, {
      color:   '#06b6d4',
      weight:  3,
      opacity: 0.7,
      dashArray: '6 4',
    }).addTo(map);

    // Dot di posisi replay saat ini
    if (latlngs[replayIndex]) {
      replayDotRef.current = L.circleMarker(latlngs[replayIndex], {
        radius:      8,
        fillColor:   '#06b6d4',
        color:       '#fff',
        weight:      2,
        fillOpacity: 1,
      }).addTo(map);
    }

    map.fitBounds(polylineRef.current.getBounds().pad(0.2), { animate: true });

    return () => {
      if (polylineRef.current && map) map.removeLayer(polylineRef.current);
      if (replayDotRef.current && map) map.removeLayer(replayDotRef.current);
    };
  }, [history, showHistory]);

  // Update replay dot saat index berubah
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !history || !replayDotRef.current) return;
    const pt = history.points[replayIndex];
    if (pt) replayDotRef.current.setLatLng([pt.lat, pt.lng]);
  }, [replayIndex, history]);

  // ── Demo mode: inject mock positions setiap 3 detik ──────────
  const toggleDemo = useCallback(() => {
    if (isDemoMode) {
      if (demoIntervalRef.current) clearInterval(demoIntervalRef.current);
      setIsDemoMode(false);
      return;
    }

    setIsDemoMode(true);

    const injectAll = () => {
      const positions = generateMockPositions(
        DEFAULT_CENTER[0], DEFAULT_CENTER[1],
        MOCK_CONTACTS.filter(c => c.hasLocationEnabled).map(c => ({
          userId:      c.id,
          displayName: c.displayName,
        })),
        400
      );
      positions.forEach(injectPosition);
    };

    injectAll();
    demoIntervalRef.current = setInterval(injectAll, 3000);

    // Juga aktifkan tracking (mock mode tidak butuh contact.hasLocationEnabled check)
    trackContact(MOCK_CONTACTS[0]);
  }, [isDemoMode, injectPosition, trackContact]);

  useEffect(() => {
    return () => { if (demoIntervalRef.current) clearInterval(demoIntervalRef.current); };
  }, []);

  // ── Load history saat kontak dipilih ─────────────────────────
  useEffect(() => {
    if (selectedEntity?.type === 'contact') {
      fetchHistory({ userId: selectedEntity.id });
    }
  }, [selectedEntity, fetchHistory]);

  // ── Talkgroup members yang relevan (mock) ────────────────────
  const talkgroupMembers = useMemo(() => {
    if (trackingTarget?.mode !== 'talkgroup') return [];
    return MOCK_CONTACTS;
  }, [trackingTarget]);

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 overflow-hidden">

      {/* ── Tracking Controls ──────────────────────────────────── */}
      <MapTrackingControls
        talkgroupMembers={talkgroupMembers}
        onSelectMember={(c) => {
          const pos = livePositions[c.id];
          if (pos && mapRef.current) {
            mapRef.current.setView([pos.lat, pos.lng], 17, { animate: true });
          }
        }}
      />

      {/* ── Toolbar bawah controls ─────────────────────────────── */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/60 border-b border-slate-800/60 flex-shrink-0">
        {/* Demo toggle */}
        <button
          onClick={toggleDemo}
          className={clsx(
            'flex items-center gap-1.5 px-2 py-1 rounded border mono text-[9px] uppercase tracking-widest transition-all',
            isDemoMode
              ? 'border-amber-600 bg-amber-950/40 text-amber-400'
              : 'border-slate-700 text-slate-500 hover:text-slate-300'
          )}
        >
          <div className={clsx('w-1.5 h-1.5 rounded-full', isDemoMode ? 'bg-amber-400 animate-pulse' : 'bg-slate-600')} />
          {isDemoMode ? 'Stop Demo' : 'Demo GPS'}
        </button>

        {/* History toggle (hanya jika ada selected contact) */}
        {selectedEntity?.type === 'contact' && (
          <button
            onClick={() => setShowHistory(v => !v)}
            className={clsx(
              'flex items-center gap-1.5 px-2 py-1 rounded border mono text-[9px] uppercase tracking-widest transition-all',
              showHistory
                ? 'border-cyan-600 bg-cyan-950/40 text-cyan-400'
                : 'border-slate-700 text-slate-500 hover:text-slate-300'
            )}
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            {showHistory ? 'Hide Path' : 'Show Path'}
          </button>
        )}

        {/* Fit to markers */}
        <button
          onClick={() => {
            if (!mapRef.current || markersRef.current.size === 0) return;
            const group = L.featureGroup(Array.from(markersRef.current.values()));
            mapRef.current.fitBounds(group.getBounds().pad(0.3), { animate: true });
          }}
          className="flex items-center gap-1.5 px-2 py-1 rounded border border-slate-700 text-slate-500 hover:text-slate-300 mono text-[9px] uppercase tracking-widest transition-all"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/>
          </svg>
          Fit
        </button>

        <div className="flex-1" />

        {/* Online count */}
        <span className="mono text-[9px] text-slate-600">
          {Object.keys(livePositions).length} units online
        </span>
      </div>

      {/* ── History Replay Bar (muncul jika showHistory) ─────────── */}
      {showHistory && history && (
        <div className="flex flex-col gap-1 px-3 py-2 bg-cyan-950/20 border-b border-cyan-800/30 flex-shrink-0">
          <div className="flex items-center gap-2">
            {/* Play/Pause */}
            <button
              onClick={isReplaying ? pauseReplay : startReplay}
              className="w-7 h-7 flex items-center justify-center rounded bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
            >
              {isReplaying ? (
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              )}
            </button>

            {/* Reset */}
            <button onClick={resetReplay} className="w-7 h-7 flex items-center justify-center rounded border border-slate-700 text-slate-400 hover:text-white transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
            </button>

            {/* Slider */}
            <input
              type="range"
              min={0}
              max={history.points.length - 1}
              value={replayIndex}
              onChange={e => setReplayIndex(Number(e.target.value))}
              className="flex-1 h-1 accent-cyan-500"
            />

            {/* Timestamp */}
            <span className="mono text-[10px] text-cyan-400 w-14 text-right flex-shrink-0">
              {currentPoint
                ? format(new Date(currentPoint.timestamp), 'HH:mm:ss')
                : '--:--:--'}
            </span>

            {/* Export */}
            <button onClick={exportCSV} className="flex items-center gap-1 px-2 py-0.5 rounded border border-slate-700 text-slate-500 hover:text-slate-300 mono text-[9px] tracking-wider transition-colors">
              CSV
            </button>
          </div>

          {/* History meta */}
          <div className="flex items-center gap-4">
            <span className="mono text-[9px] text-cyan-600">
              {history.points.length} points
            </span>
            {history.totalDistanceMeters !== undefined && (
              <span className="mono text-[9px] text-cyan-600">
                {(history.totalDistanceMeters / 1000).toFixed(2)} km
              </span>
            )}
            <span className="mono text-[9px] text-cyan-600">
              {format(new Date(history.startTime), 'HH:mm')} → {format(new Date(history.endTime), 'HH:mm')}
            </span>
          </div>
        </div>
      )}

      {/* ── Map Container ─────────────────────────────────────── */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={containerRef}
          className="absolute inset-0"
          style={{ zIndex: 0 }}
        />

        {/* Overlay saat tidak ada tracking aktif */}
        {!trackingTarget && Object.keys(livePositions).length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
            <div className="ops-panel rounded-xl p-6 flex flex-col items-center gap-3 pointer-events-auto">
              <svg className="w-10 h-10 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
              <div className="text-center">
                <p className="section-label">No active tracking</p>
                <p className="mono text-[10px] text-slate-600 mt-1">
                  Click GPS button on a contact or talkgroup
                </p>
              </div>
              <button
                onClick={toggleDemo}
                className="px-4 py-2 rounded border border-amber-700/50 bg-amber-950/30 text-amber-400 mono text-[10px] uppercase tracking-widest hover:bg-amber-950/50 transition-colors"
              >
                Load Demo Positions
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}