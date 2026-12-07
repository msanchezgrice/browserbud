import posthog from 'posthog-js';

export type FunnelEventProperties = Record<string, string | number | boolean | null | undefined>;

function isDoNotTrackEnabled(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  return navigator.doNotTrack === '1' || window.doNotTrack === '1';
}

export function trackFunnelEvent(eventName: string, properties: FunnelEventProperties = {}): void {
  if (typeof window === 'undefined' || isDoNotTrackEnabled()) {
    return;
  }

  const sanitized: Record<string, string | number | boolean> = {
    site_id: 'browserbud.com',
  };
  for (const [key, value] of Object.entries(properties)) {
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      sanitized[key] = value;
    }
  }

  try {
    if (typeof posthog?.capture === 'function' && (posthog as { __loaded?: boolean }).__loaded) {
      posthog.capture(eventName, sanitized);
    }
  } catch {
    // Telemetry must never break app interactions.
  }

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, sanitized);
    }
  } catch {
    // Telemetry must never break app interactions.
  }
}
