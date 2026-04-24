/**
 * components/tabs/MapUserMarker.tsx
 *
 * Data class murni — tidak ada JSX Leaflet di sini.
 * File ini export fungsi builder untuk marker + popup HTML string,
 * karena Leaflet popup pakai innerHTML (bukan React tree).
 *
 * Cara pakai:
 *   const marker = buildUserMarker(point, contact, isActive);
 *   marker.addTo(mapRef.current);
 */

import { createUserMarkerIcon, L } from '../../lib/leaflet';
import type { LocationPoint } from '../../types/location.types';
import type { Contact } from '../../types/contact.types';
import { PRESENCE_COLOR } from '../../types/contact.types';
import { formatDistanceToNow } from 'date-fns';

interface MarkerMeta {
  contact: Contact;
  point: LocationPoint;
  isActive?: boolean;     // sedang speaking / transmitting
  isSelf?: boolean;
}

/**
 * Buat Leaflet marker lengkap dengan custom icon dan popup HTML.
 * Return Leaflet Marker object, siap di addTo(map).
 */
export function buildUserMarker(meta: MarkerMeta): L.Marker {
  const { contact, point, isActive = false, isSelf = false } = meta;

  const icon = createUserMarkerIcon({
    initials:  contact.avatarInitials,
    color:     PRESENCE_COLOR[contact.presence],
    isActive,
    isSelf,
    size:      38,
  });

  const marker = L.marker([point.lat, point.lng], { icon });

  // ── Popup ────────────────────────────────────────────────────
  const lastSeenStr = formatDistanceToNow(new Date(point.timestamp), { addSuffix: true });
  const speedKmh    = point.speed !== undefined
    ? (point.speed * 3.6).toFixed(1) + ' km/h'
    : '—';
  const battStr     = point.batteryLevel !== undefined
    ? `${point.batteryLevel}%`
    : '—';

  const popupHtml = `
    <div style="
      font-family: 'Barlow', sans-serif;
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 10px 12px;
      min-width: 180px;
      color: #cbd5e1;
    ">
      <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px; border-bottom:1px solid #1e293b; padding-bottom:8px;">
        <div style="
          width:32px; height:32px; border-radius:50%;
          background:#1e293b;
          border: 2px solid ${PRESENCE_COLOR[contact.presence]};
          display:flex; align-items:center; justify-content:center;
          font-size:11px; font-weight:700; color:${PRESENCE_COLOR[contact.presence]};
          font-family: monospace;
        ">${contact.avatarInitials}</div>
        <div>
          <div style="font-weight:600; font-size:13px; color:#f1f5f9;">${contact.displayName}</div>
          <div style="font-size:10px; color:${PRESENCE_COLOR[contact.presence]}; text-transform:uppercase; letter-spacing:0.1em;">
            ${contact.presence}
          </div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px 12px;">
        ${row('Last seen', lastSeenStr)}
        ${row('Accuracy',  `±${point.accuracy.toFixed(0)}m`)}
        ${row('Speed',     speedKmh)}
        ${row('Battery',   battStr)}
        ${row('Lat', point.lat.toFixed(6))}
        ${row('Lng', point.lng.toFixed(6))}
      </div>

      ${contact.role ? `
        <div style="margin-top:8px; padding-top:8px; border-top:1px solid #1e293b; font-size:10px; color:#64748b; letter-spacing:0.05em; text-transform:uppercase;">
          ${contact.role}${contact.department ? ' · ' + contact.department : ''}
        </div>
      ` : ''}
    </div>
  `;

  marker.bindPopup(popupHtml, {
    maxWidth:   260,
    className:  'wave5000-popup',   // styled via leaflet.ts inject
    closeButton: true,
  });

  return marker;
}

function row(label: string, value: string): string {
  return `
    <div>
      <div style="font-size:9px; color:#475569; text-transform:uppercase; letter-spacing:0.1em; font-family:monospace;">${label}</div>
      <div style="font-size:11px; color:#94a3b8; font-family:monospace;">${value}</div>
    </div>
  `;
}

/**
 * Inject popup CSS sekali ke <head>.
 * Menghapus background putih default Leaflet popup.
 */
export function injectPopupStyles(): void {
  const id = 'wave5000-popup-styles';
  if (document.getElementById(id)) return;

  const style = document.createElement('style');
  style.id = id;
  style.textContent = `
    .wave5000-popup .leaflet-popup-content-wrapper {
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
      border-radius: 0 !important;
    }
    .wave5000-popup .leaflet-popup-content {
      margin: 0 !important;
    }
    .wave5000-popup .leaflet-popup-tip-container {
      display: none;
    }
    .wave5000-popup .leaflet-popup-close-button {
      color: #64748b !important;
      top: 6px !important;
      right: 8px !important;
      font-size: 16px !important;
    }
    .wave5000-popup .leaflet-popup-close-button:hover {
      color: #ef4444 !important;
    }
  `;
  document.head.appendChild(style);
}