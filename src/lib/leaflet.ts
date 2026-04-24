/**
 * lib/leaflet.ts
 *
 * Satu tempat untuk semua setup Leaflet.
 * Import file ini di main.tsx atau MapTab.tsx — cukup sekali.
 *
 * Kenapa perlu file ini:
 *   Leaflet pakai asset icon dari CDN by default, tapi Vite/Webpack
 *   tidak otomatis resolve path-nya. Kalau tidak di-fix, marker
 *   akan tampil sebagai broken image.
 */

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ── Fix broken default marker icons (Vite + Leaflet issue) ──────
// Leaflet tries to load icons from a path that doesn't exist in Vite bundles.
// We override with CDN URLs so it always works without any local asset setup.
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// ─────────────────────────────────────────────────────────────────
// Custom marker factory
// Bikin marker SVG inline — tidak butuh file asset apapun.
// ─────────────────────────────────────────────────────────────────

export interface MarkerOptions {
  initials: string;       // maks 2 karakter, e.g. "JD"
  color: string;          // hex atau css color untuk lingkaran
  isActive?: boolean;     // sedang transmit / speaking
  isSelf?: boolean;       // marker untuk dispatcher ini sendiri
  size?: number;          // diameter dalam pixel, default 36
}

/**
 * Buat custom DivIcon dengan avatar initials.
 * Return-nya bisa langsung dipakai sebagai `icon` prop di Leaflet marker.
 */
export function createUserMarkerIcon(opts: MarkerOptions): L.DivIcon {
  const size = opts.size ?? 36;
  const half = size / 2;
  const pulseColor = opts.isActive ? '#22c55e' : opts.color;

  const html = `
    <div style="
      position: relative;
      width: ${size}px;
      height: ${size}px;
    ">
      ${opts.isActive ? `
        <div style="
          position: absolute;
          inset: -4px;
          border-radius: 50%;
          background: ${pulseColor}33;
          animation: wave5000-pulse 1.2s ease-in-out infinite;
        "></div>
      ` : ''}

      <!-- Outer ring -->
      <div style="
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background: ${opts.isSelf ? '#06b6d4' : opts.color};
        opacity: 0.25;
      "></div>

      <!-- Main circle -->
      <div style="
        position: absolute;
        inset: 3px;
        border-radius: 50%;
        background: #0f172a;
        border: 2px solid ${opts.isSelf ? '#06b6d4' : opts.color};
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'Barlow Condensed', monospace, sans-serif;
        font-size: ${Math.round(size * 0.3)}px;
        font-weight: 700;
        color: ${opts.isSelf ? '#06b6d4' : opts.color};
        letter-spacing: 0.05em;
        user-select: none;
      ">
        ${opts.initials.slice(0, 2).toUpperCase()}
      </div>

      <!-- Tail / pointer -->
      <div style="
        position: absolute;
        bottom: -6px;
        left: 50%;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-top: 7px solid ${opts.isSelf ? '#06b6d4' : opts.color};
      "></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: '',             // hapus class default leaflet yang kasih background putih
    iconSize:    [size, size + 7],
    iconAnchor:  [half, size + 7],   // anchor di ujung tail
    popupAnchor: [0, -(size + 8)],
  });
}

/**
 * Buat icon khusus untuk "last known location" (abu-abu, tidak aktif).
 */
export function createGhostMarkerIcon(initials: string): L.DivIcon {
  return createUserMarkerIcon({
    initials,
    color: '#4b5563',
    isActive: false,
    size: 28,
  });
}

// ── Style pulse animation — inject sekali ke <head> ──────────────
if (typeof document !== 'undefined') {
  const styleId = 'wave5000-marker-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @keyframes wave5000-pulse {
        0%, 100% { transform: scale(1); opacity: 0.4; }
        50%       { transform: scale(1.5); opacity: 0; }
      }
      /* Override Leaflet default tile pane z-index supaya tidak
         tertutup komponen React kita */
      .leaflet-container {
        background: #0f172a;
        font-family: 'Barlow', sans-serif;
      }
      .leaflet-tile {
        filter: brightness(0.8) saturate(0.9) hue-rotate(180deg) invert(1);
      }
      /* Dark mode tiles: invert + hue-rotate untuk efek dark map */
    `;
    document.head.appendChild(style);
  }
}

export { L };