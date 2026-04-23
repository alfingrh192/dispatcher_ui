import { useState } from 'react';
import clsx from 'clsx';
import type { SystemAlert } from '../types';

interface AlertBannerProps {
  alerts: SystemAlert[];
  onDismiss: (id: string) => void;
}

const SEVERITY_STYLES = {
  critical: {
    container: 'border-red-600/60 bg-red-950/70 text-red-300',
    icon: 'text-red-400',
    border: 'border-l-red-500',
    badge: 'bg-red-600 text-white',
  },
  warning: {
    container: 'border-amber-600/60 bg-amber-950/70 text-amber-300',
    icon: 'text-amber-400',
    border: 'border-l-amber-500',
    badge: 'bg-amber-600 text-white',
  },
  info: {
    container: 'border-cyan-700/40 bg-cyan-950/40 text-cyan-300',
    icon: 'text-cyan-400',
    border: 'border-l-cyan-500',
    badge: 'bg-cyan-700 text-white',
  },
};

const SEVERITY_ICONS = {
  critical: (
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  ),
  warning: (
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  ),
  info: (
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  ),
};

export function AlertBanner({ alerts, onDismiss }: AlertBannerProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="flex flex-col gap-1 animate-slide-up">
      {alerts.map(alert => {
        const styles = SEVERITY_STYLES[alert.severity];
        return (
          <div
            key={alert.id}
            className={clsx(
              'flex items-center gap-3 px-4 py-2.5 rounded',
              'border border-l-[3px]',
              styles.container,
              styles.border,
              alert.severity === 'critical' && 'alert-banner'
            )}
            role="alert"
            aria-live="assertive"
          >
            <svg className={clsx('w-4 h-4 flex-shrink-0', styles.icon)} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {SEVERITY_ICONS[alert.severity]}
            </svg>

            <div className="flex-1 min-w-0">
              <span className="mono text-[11px] tracking-wide">{alert.message}</span>
            </div>

            <span className={clsx('mono text-[9px] px-1.5 py-0.5 rounded uppercase tracking-widest', styles.badge)}>
              {alert.severity}
            </span>

            {alert.dismissible && (
              <button
                onClick={() => onDismiss(alert.id)}
                className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity"
                aria-label="Dismiss alert"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}