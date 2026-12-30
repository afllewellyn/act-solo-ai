import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createAgentTurnFlow, USER_TURN_CUE_MS, NO_AUDIO_FALLBACK_MS, NO_TEXT_FALLBACK_MS, actorPaceMs } from '../agentTurnFlow';
import { getScriptLines } from '@/components/practice/rehearsal/scriptParser';

const html = '<p><strong>I need you to hear me.</strong></p><p></p><p><strong>This is still my thought.</strong></p><p><strong>And this is the end.</strong></p><p><em>I hear you now.</em></p><p><em>And I am leaving.</em></p>';

function setup() {
  const lines = getScriptLines(html, 'italic');
  const state = { current: 0 };
  const cued: number[] = [];
  const flow = createAgentTurnFlow({
    getLines: () => lines, getCurrentIndex: () => state.current,
    advanceFrom: (i) => { if (i + 1 < lines.length) state.current = i + 1; },
    cueAgent: (i) => cued.push(i), isActive: () => true,
    setSpeaking: () => {}, setListening: () => {},
  });
  return { flow, state, cued };
}

describe('split bold actor speech', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('waits 4 seconds of silence after the actor finishes before cueing the AI', () => {
    const { flow, cued } = setup();
    flow.onUserSpeechEnded('I need you to hear me. This is still my thought. And this is the end.');
    expect(USER_TURN_CUE_MS).toBe(4000);
    vi.advanceTimersByTime(3999);
    expect(cued).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(cued).toEqual([3]);
  });

  it('restarts the 4 second wait when the actor starts speaking again during the pause', () => {
    const { flow, cued } = setup();
    flow.onUserSpeechEnded('I need you to hear me. This is still my thought. And this is the end.');
    vi.advanceTimersByTime(2000);
    flow.onUserSpeechStarted();
    vi.advanceTimersByTime(3999);
    expect(cued).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(cued).toEqual([3]);
  });

  it('discards an AI reply that starts after the first bold paragraph', () => {
    const { flow, state, cued } = setup();
    expect(flow.onResponseStarted()).toBe(false);
    flow.onAudioStarted();
    flow.onResponseEnded('I hear you now.');
    flow.onAudioEnded();
    vi.advanceTimersByTime(10000);
    expect(state.current).toBe(0);
    expect(cued).toEqual([]);
  });

  it('keeps the highlight on unfinished bold lines after a partial transcript + early reply', () => {
    const { flow, state } = setup();
    flow.onUserSpeechEnded('I need you to hear me');
    expect(state.current).toBe(1);
    expect(flow.onResponseStarted()).toBe(false);
    flow.onResponseEnded('I hear you now.');
    vi.advanceTimersByTime(NO_AUDIO_FALLBACK_MS + 100);
    expect(state.current).toBe(1);
  });

  it('answers normally once the last bold paragraph is spoken', () => {
    const { flow, state, cued } = setup();
    flow.onUserSpeechEnded('I need you to hear me. This is still my thought. And this is the end.');
    expect(state.current).toBe(3);
    vi.advanceTimersByTime(USER_TURN_CUE_MS + 10);
    expect(cued).toEqual([3]);
    expect(flow.onResponseStarted()).toBe(true);
    flow.onAudioStarted();
    flow.onResponseEnded('I hear you now.');
    flow.onAudioEnded();
    expect(state.current).toBe(4);
  });

  it('walks the bold paragraphs at reading pace once the actor starts, stopping on the last one', () => {
    const { flow, state } = setup();
    flow.onUserSpeechStarted();
    vi.advanceTimersByTime(actorPaceMs({ dialogue: 'I need you to hear me.' } as never) - 1);
    expect(state.current).toBe(0);
    vi.advanceTimersByTime(1);
    expect(state.current).toBe(1);
    vi.advanceTimersByTime(60000);
    expect(state.current).toBe(2); // the last bold paragraph, never the AI line
  });

  it('a partial transcript never pulls the paced highlight backwards or into the AI line', () => {
    const { flow, state, cued } = setup();
    flow.onUserSpeechStarted();
    vi.advanceTimersByTime(60000);
    expect(state.current).toBe(2);
    flow.onUserSpeechEnded('I need you to hear me');
    expect(state.current).toBe(2);
    vi.advanceTimersByTime(USER_TURN_CUE_MS + 10);
    expect(cued).toEqual([]);
  });

  it('discards a reply on the last paragraph while the transcript shows the actor is not done', () => {
    const { flow, state } = setup();
    flow.onUserSpeechStarted();
    vi.advanceTimersByTime(60000);
    flow.onUserSpeechEnded('I need you to hear me');
    expect(flow.onResponseStarted()).toBe(false);
    flow.onResponseEnded('I hear you now.');
    vi.advanceTimersByTime(NO_AUDIO_FALLBACK_MS + 100);
    expect(state.current).toBe(2);
  });

  it('advances to the AI line once the transcript confirms the last paragraph', () => {
    const { flow, state, cued } = setup();
    flow.onUserSpeechStarted();
    vi.advanceTimersByTime(60000);
    flow.onUserSpeechEnded('I need you to hear me');
    flow.onUserSpeechEnded('This is still my thought. And this is the end.');
    expect(state.current).toBe(3);
    vi.advanceTimersByTime(USER_TURN_CUE_MS + 10);
    expect(cued).toEqual([3]);
  });

  it('recovers after a discarded reply if the actor stays silent on the last paragraph', () => {
    const { flow, state, cued } = setup();
    flow.onUserSpeechStarted();
    vi.advanceTimersByTime(60000);
    flow.onUserSpeechEnded('I need you to hear me');
    expect(flow.onResponseStarted()).toBe(false);
    vi.advanceTimersByTime(USER_TURN_CUE_MS + 10);
    expect(state.current).toBe(3);
    expect(cued).toEqual([3]);
  });

  it('does not skip lines when the reply after a discarded one starts its audio before its text', () => {
    // Timings (ms) from a live rehearsal; the dialogue is made up. ElevenLabs sends audio before text.
    const lines = getScriptLines(
      '<p><strong>I need you to hear me out now.</strong></p><p></p><p><strong>This is still my thought.</strong></p><p></p><p><strong>And this is the end.</strong></p>'
      + '<p><em>I hear you now.</em></p><p><strong>Then say something back.</strong></p><p><em>And I am leaving.</em></p><p><strong>Please do not go.</strong></p>',
      'italic',
    );
    const state = { current: 0 };
    const cued: number[] = [];
    const flow = createAgentTurnFlow({
      getLines: () => lines, getCurrentIndex: () => state.current,
      advanceFrom: (i) => { if (i + 1 < lines.length) state.current = i + 1; },
      cueAgent: (i) => cued.push(i), isActive: () => true,
      setSpeaking: () => {}, setListening: () => {},
    });
    expect(lines.filter((l) => l.type !== 'note').map((l) => l.type))
      .toEqual(['actor', 'actor', 'actor', 'ai', 'actor', 'ai', 'actor']);
    let now = 0;
    const at = (ms: number) => { vi.advanceTimersByTime(ms - now); now = ms; };

    at(5102); flow.onUserSpeechStarted();
    at(9046); flow.onUserSpeechEnded('I need you to hear me out now');
    at(9055); flow.onAudioStarted();
    at(9875); expect(flow.onResponseStarted()).toBe(false); // too early: discarded
    flow.onAudioEnded();
    flow.onResponseEnded('I hear you now.');
    at(10681); flow.onUserSpeechStarted();
    at(14700); // 4 seconds of quiet: the speech counts as finished and the AI is cued
    expect(state.current).toBe(3);
    expect(cued).toEqual([3]);

    at(15014); flow.onAudioStarted();
    at(15866); expect(flow.onResponseStarted()).toBe(true);
    flow.onResponseEnded('I hear you now.');
    at(17930); expect(state.current).toBe(3); // still being spoken
    at(17931); flow.onAudioEnded();
    expect(state.current).toBe(4);
    at(22000); expect(state.current).toBe(4); // the actor's line is not skipped
  });

  it('late audio from a discarded reply, heard after the actor finished, does not skip the AI line', () => {
    const { flow, state } = setup();
    flow.onUserSpeechEnded('I need you to hear me');
    expect(flow.onResponseStarted()).toBe(false);
    flow.onUserSpeechEnded('This is still my thought. And this is the end.');
    expect(state.current).toBe(3);
    flow.onAudioStarted(); // tail of the discarded reply
    vi.advanceTimersByTime(300);
    flow.onAudioEnded();
    vi.advanceTimersByTime(NO_TEXT_FALLBACK_MS + 100);
    expect(state.current).toBe(3);

    flow.onAudioStarted(); // the real reply
    expect(flow.onResponseStarted()).toBe(true);
    flow.onResponseEnded('I hear you now.');
    vi.advanceTimersByTime(NO_AUDIO_FALLBACK_MS + 100);
    expect(state.current).toBe(3);
    flow.onAudioEnded();
    expect(state.current).toBe(4);
  });

  it('steps forward once when a reply after a discarded one finishes playing before its text arrives', () => {
    const { flow, state } = setup();
    flow.onUserSpeechEnded('I need you to hear me');
    expect(flow.onResponseStarted()).toBe(false);
    flow.onUserSpeechEnded('This is still my thought. And this is the end.');
    flow.onAudioStarted();
    flow.onAudioEnded();
    expect(flow.onResponseStarted()).toBe(true);
    flow.onResponseEnded('I hear you now.');
    vi.advanceTimersByTime(NO_AUDIO_FALLBACK_MS);
    expect(state.current).toBe(4);
  });
});
