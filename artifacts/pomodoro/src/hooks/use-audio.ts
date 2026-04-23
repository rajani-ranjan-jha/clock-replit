import { useCallback, useEffect, useRef } from "react";

export function useAudio() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopTimeoutRef = useRef<number | null>(null);
  const playCountRef = useRef(0);
  const onEndedRef = useRef<(() => void) | null>(null);

  const initAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioContextRef.current.state === "suspended") {
      audioContextRef.current.resume();
    }
  };

  const stopAlarm = useCallback(() => {
    if (stopTimeoutRef.current !== null) {
      window.clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = null;
    }
    if (audioRef.current) {
      if (onEndedRef.current) {
        audioRef.current.removeEventListener("ended", onEndedRef.current);
        onEndedRef.current = null;
      }
      audioRef.current.pause();
      try {
        audioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
    }
    playCountRef.current = 0;
  }, []);

  const playSingleChime = useCallback((volume: number) => {
    initAudioContext();
    const ctx = audioContextRef.current;
    if (!ctx) return 1.5;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + 0.1); // C6

    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 1.5);

    return 1.5; // duration in seconds
  }, []);

  const playDefaultChime = useCallback(
    (volume: number, repeat: number) => {
      stopAlarm();
      const times = Math.max(1, Math.min(10, Math.floor(repeat)));
      const interval = 1700; // ms between chime starts
      let played = 0;
      const playNext = () => {
        playSingleChime(volume);
        played += 1;
        if (played < times) {
          stopTimeoutRef.current = window.setTimeout(playNext, interval);
        } else {
          stopTimeoutRef.current = null;
        }
      };
      playNext();
    },
    [playSingleChime, stopAlarm]
  );

  const playCustomAudio = useCallback(
    (base64Audio: string, volume: number, repeat: number) => {
      stopAlarm();
      const times = Math.max(1, Math.min(10, Math.floor(repeat)));
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const el = audioRef.current;
      el.src = base64Audio;
      el.volume = Math.max(0, Math.min(1, volume));
      el.loop = false;
      playCountRef.current = 0;

      const onEnded = () => {
        playCountRef.current += 1;
        if (playCountRef.current < times) {
          el.currentTime = 0;
          el.play().catch(() => {});
        } else {
          el.removeEventListener("ended", onEnded);
          onEndedRef.current = null;
        }
      };
      onEndedRef.current = onEnded;
      el.addEventListener("ended", onEnded);

      el.play().catch((e) => {
        console.error("Failed to play custom audio, falling back to default.", e);
        playDefaultChime(volume, times);
      });
    },
    [playDefaultChime, stopAlarm]
  );

  const playAlarm = useCallback(
    (customAudio: string | null, volume: number, repeat: number) => {
      if (customAudio) {
        playCustomAudio(customAudio, volume, repeat);
      } else {
        playDefaultChime(volume, repeat);
      }
    },
    [playCustomAudio, playDefaultChime]
  );

  useEffect(() => {
    return () => {
      stopAlarm();
    };
  }, [stopAlarm]);

  return { playAlarm, stopAlarm };
}
