import { useCallback } from "react";

interface AudioState {
  ctx: AudioContext | null;
  audioEl: HTMLAudioElement | null;
  stopTimeout: number | null;
  onEnded: (() => void) | null;
  scheduledOscillators: { osc: OscillatorNode; stopAt: number }[];
}

const state: AudioState = {
  ctx: null,
  audioEl: null,
  stopTimeout: null,
  onEnded: null,
  scheduledOscillators: [],
};

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!state.ctx) {
    const Ctor =
      (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctor) return null;
    state.ctx = new Ctor();
  }
  if (state.ctx && state.ctx.state === "suspended") {
    state.ctx.resume();
  }
  return state.ctx;
}

function stopAlarmInternal() {
  if (state.stopTimeout !== null) {
    window.clearTimeout(state.stopTimeout);
    state.stopTimeout = null;
  }
  if (state.audioEl) {
    if (state.onEnded) {
      state.audioEl.removeEventListener("ended", state.onEnded);
      state.onEnded = null;
    }
    state.audioEl.pause();
    try {
      state.audioEl.currentTime = 0;
    } catch {
      // ignore
    }
  }
  if (state.scheduledOscillators.length && state.ctx) {
    const now = state.ctx.currentTime;
    for (const item of state.scheduledOscillators) {
      try {
        if (item.stopAt > now) {
          item.osc.stop(now);
        }
      } catch {
        // already stopped
      }
    }
    state.scheduledOscillators = [];
  }
}

function playSingleChime(volume: number) {
  const ctx = getCtx();
  if (!ctx) return 1.5;

  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(523.25, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + 0.1);

  gainNode.gain.setValueAtTime(0, ctx.currentTime);
  gainNode.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, volume)), ctx.currentTime + 0.05);
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  const startAt = ctx.currentTime;
  const stopAt = startAt + 1.5;
  osc.start(startAt);
  osc.stop(stopAt);

  state.scheduledOscillators.push({ osc, stopAt });
  osc.onended = () => {
    state.scheduledOscillators = state.scheduledOscillators.filter(
      (item) => item.osc !== osc
    );
  };

  return 1.5;
}

function playDefaultChimeRepeated(volume: number, repeat: number) {
  stopAlarmInternal();
  const times = Math.max(1, Math.min(10, Math.floor(repeat)));
  const interval = 1700;
  let played = 0;
  const playNext = () => {
    playSingleChime(volume);
    played += 1;
    if (played < times) {
      state.stopTimeout = window.setTimeout(playNext, interval);
    } else {
      state.stopTimeout = null;
    }
  };
  playNext();
}

function playCustomAudioRepeated(base64Audio: string, volume: number, repeat: number) {
  stopAlarmInternal();
  const times = Math.max(1, Math.min(10, Math.floor(repeat)));
  if (!state.audioEl) {
    state.audioEl = new Audio();
  }
  const el = state.audioEl;
  el.src = base64Audio;
  el.volume = Math.max(0, Math.min(1, volume));
  el.loop = false;
  let count = 0;

  const onEnded = () => {
    count += 1;
    if (count < times) {
      try {
        el.currentTime = 0;
      } catch {
        // ignore
      }
      el.play().catch(() => {});
    } else {
      el.removeEventListener("ended", onEnded);
      state.onEnded = null;
    }
  };
  state.onEnded = onEnded;
  el.addEventListener("ended", onEnded);

  el.play().catch((e) => {
    console.error("Failed to play custom audio, falling back to default.", e);
    playDefaultChimeRepeated(volume, times);
  });
}

export function useAudio() {
  const playAlarm = useCallback(
    (customAudio: string | null, volume: number, repeat: number) => {
      if (customAudio) {
        playCustomAudioRepeated(customAudio, volume, repeat);
      } else {
        playDefaultChimeRepeated(volume, repeat);
      }
    },
    []
  );

  const stopAlarm = useCallback(() => {
    stopAlarmInternal();
  }, []);

  return { playAlarm, stopAlarm };
}
