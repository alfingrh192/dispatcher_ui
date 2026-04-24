import { useCallback } from 'react';
import { useLocationStore } from '../stores/useLocationStore';
import type { LocationPoint } from '../types/location.types';
import type { Contact } from '../types/contact.types';
import type { Talkgroup } from '../types/talkgroup.types';

// ── Fungsi Helper untuk MapTab (Export terpisah) ──
export function generateMockPositions(
  centerLat: number, 
  centerLng: number, 
  users: {userId: string, displayName: string}[], 
  radius: number = 400
): LocationPoint[] {
  const points: LocationPoint[] = [];
  users.forEach(u => {
    // Math.random() - 0.5 menghasilkan nilai antara -0.5 s/d 0.5
    // radius dalam derajat kasar (0.01 derajat ~ 1km)
    const latMove = (Math.random() - 0.5) * (radius / 50000);
    const lngMove = (Math.random() - 0.5) * (radius / 50000);
    
    points.push({
      userId: u.userId,
      lat: centerLat + latMove,
      lng: centerLng + lngMove,
      timestamp: Date.now(),
      accuracy: Math.floor(Math.random() * 10) + 5,
      speed: Math.floor(Math.random() * 40),
      heading: Math.floor(Math.random() * 360),
      batteryLevel: Math.floor(Math.random() * 20) + 80,
    });
  });
  return points;
}

export function useLocationTracking() {
  const updatePosition = useLocationStore((state) => state.updatePosition);
  const setTrackingTarget = useLocationStore((state) => state.setTrackingTarget);

  const injectPosition = useCallback((point: LocationPoint) => {
    updatePosition(point);
  }, [updatePosition]);

  const trackContact = useCallback((contact: Contact) => {
    setTrackingTarget({
      mode: 'contact',
      contactId: contact.id,
      label: contact.displayName
    });
  }, [setTrackingTarget]);

  const trackTalkgroup = useCallback((talkgroup: Talkgroup) => {
    setTrackingTarget({
      mode: 'talkgroup',
      talkgroupId: talkgroup.id,
      label: talkgroup.name
    });
  }, [setTrackingTarget]);

  const stopTracking = useCallback(() => {
    setTrackingTarget(null);
  }, [setTrackingTarget]);

  

  return {
    injectPosition,
    trackContact,
    trackTalkgroup,
    stopTracking
  };
}