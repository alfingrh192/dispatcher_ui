/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"Share Tech Mono"', '"Courier New"', 'monospace'],
        display: ['"Barlow Condensed"', '"Arial Narrow"', 'sans-serif'],
        ui: ['"Barlow"', 'sans-serif'],
      },
      colors: {
        // Mission-critical color system
        slate: {
          950: '#020617',
          900: '#0f172a',
          850: '#131c2e',
          800: '#1e293b',
          700: '#334155',
          600: '#475569',
          500: '#64748b',
          400: '#94a3b8',
          300: '#cbd5e1',
          200: '#e2e8f0',
        },
        // Operational status colors
        ops: {
          idle: '#374151',         // Gray-700
          active: '#16a34a',       // Green-600
          transmit: '#dc2626',     // Red-600
          transmit_glow: '#ef4444',
          receive: '#16a34a',
          receive_glow: '#22c55e',
          warning: '#d97706',      // Amber-600
          critical: '#dc2626',
          info: '#0284c7',         // Sky-600
          online: '#22c55e',
          offline: '#6b7280',
        },
        // Accent colors
        accent: {
          cyan: '#06b6d4',
          amber: '#f59e0b',
          red: '#ef4444',
          green: '#22c55e',
        }
      },
      animation: {
        'pulse-fast': 'pulse 0.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'scan-line': 'scanLine 3s linear infinite',
        'blink': 'blink 1s step-end infinite',
        'glow-red': 'glowRed 1s ease-in-out infinite alternate',
        'glow-green': 'glowGreen 1s ease-in-out infinite alternate',
        'fade-in': 'fadeIn 0.15s ease-out',
        'slide-up': 'slideUp 0.2s ease-out',
      },
      keyframes: {
        scanLine: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        glowRed: {
          from: { boxShadow: '0 0 10px #dc2626, 0 0 20px #dc2626, 0 0 40px #dc262660' },
          to: { boxShadow: '0 0 20px #ef4444, 0 0 40px #ef4444, 0 0 80px #ef444440' },
        },
        glowGreen: {
          from: { boxShadow: '0 0 10px #16a34a, 0 0 20px #16a34a, 0 0 40px #16a34a60' },
          to: { boxShadow: '0 0 20px #22c55e, 0 0 40px #22c55e, 0 0 80px #22c55e40' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        }
      },
      boxShadow: {
        'ops': '0 0 0 1px rgba(6, 182, 212, 0.1), 0 4px 16px rgba(0,0,0,0.6)',
        'panel': 'inset 0 1px 0 rgba(255,255,255,0.05), 0 4px 24px rgba(0,0,0,0.8)',
        'transmit': '0 0 30px rgba(220, 38, 38, 0.6), 0 0 60px rgba(220, 38, 38, 0.3)',
        'receive': '0 0 30px rgba(34, 197, 94, 0.6), 0 0 60px rgba(34, 197, 94, 0.3)',
      }
    },
  },
  plugins: [],
}