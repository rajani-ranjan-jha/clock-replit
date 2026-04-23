import { useCallback, useRef } from "react";

export function useAudio() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const initAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioContextRef.current.state === "suspended") {
      audioContextRef.current.resume();
    }
  };

  const playDefaultChime = useCallback((volume: number) => {
    initAudioContext();
    const ctx = audioContextRef.current;
    if (!ctx) return;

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
  }, []);

  const playCustomAudio = useCallback((base64Audio: string, volume: number) => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    audioRef.current.src = base64Audio;
    audioRef.current.volume = volume;
    audioRef.current.play().catch(e => {
      console.error("Failed to play custom audio, falling back to default.", e);
      playDefaultChime(volume);
    });
  }, [playDefaultChime]);

  const playAlarm = useCallback((customAudio: string | null, volume: number) => {
    if (customAudio) {
      playCustomAudio(customAudio, volume);
    } else {
      playDefaultChime(volume);
    }
  }, [playCustomAudio, playDefaultChime]);

  return { playAlarm };
}
