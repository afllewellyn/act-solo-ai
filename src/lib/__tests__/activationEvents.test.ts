import { beforeEach, describe, expect, it, vi } from 'vitest';
import posthog from 'posthog-js';
import { trackPracticeStarted, trackScriptAdded } from '@/lib/activationEvents';

vi.mock('posthog-js', () => ({ default: { capture: vi.fn() } }));

describe('activation events', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends only enums and counts', () => {
    trackScriptAdded('editor');
    trackPracticeStarted(12);
    expect(posthog.capture).toHaveBeenNthCalledWith(1, 'script_added', { source: 'editor' });
    expect(posthog.capture).toHaveBeenNthCalledWith(2, 'practice_started', { line_count: 12 });
  });

  it('never lets an analytics failure reach the app', () => {
    vi.mocked(posthog.capture).mockImplementation(() => { throw new Error('blocked'); });
    expect(() => trackScriptAdded('duplicate')).not.toThrow();
  });
});
