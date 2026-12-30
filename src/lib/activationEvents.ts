import posthog from 'posthog-js';

// Activation funnel events. Properties are enums and counts only: never script text or titles.
function capture(event: string, properties: Record<string, string | number>) {
  // Analytics must never break saving or rehearsing.
  try {
    posthog.capture(event, properties);
  } catch {
    /* ignore */
  }
}

export const trackScriptAdded = (source: 'editor' | 'duplicate') => capture('script_added', { source });

export const trackPracticeStarted = (lineCount: number) =>
  capture('practice_started', { line_count: lineCount });
