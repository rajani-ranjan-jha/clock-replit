import { useState, useEffect, useRef, useCallback } from "react";
import { Template } from "./use-templates";
import { useAudio } from "./use-audio";
import { useSettings } from "./use-settings";
import { toast } from "sonner";

export type TimerMode = "focus" | "break" | "long-break";

export function useTimer(activeTemplate: Template) {
  const { playAlarm } = useAudio();
  const { settings } = useSettings();

  const [mode, setMode] = useState<TimerMode>("focus");
  const [isRunning, setIsRunning] = useState(false);
  const [remainingMs, setRemainingMs] = useState(activeTemplate.focusMinutes * 60 * 1000);
  const [sessionCount, setSessionCount] = useState(0);

  const endTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const getDurationForMode = useCallback(
    (m: TimerMode) => {
      if (m === "focus") return activeTemplate.focusMinutes * 60 * 1000;
      if (m === "long-break" && activeTemplate.longBreakMinutes) return activeTemplate.longBreakMinutes * 60 * 1000;
      return activeTemplate.breakMinutes * 60 * 1000;
    },
    [activeTemplate]
  );

  // Sync remaining time when template changes (if not running)
  useEffect(() => {
    if (!isRunning) {
      setRemainingMs(getDurationForMode(mode));
    }
  }, [activeTemplate, mode, isRunning, getDurationForMode]);

  const switchMode = useCallback(() => {
    let nextMode: TimerMode = "focus";
    let message = "Time to focus!";

    if (mode === "focus") {
      const nextSessionCount = sessionCount + 1;
      setSessionCount(nextSessionCount);
      
      if (activeTemplate.longBreakInterval && nextSessionCount % activeTemplate.longBreakInterval === 0) {
        nextMode = "long-break";
        message = "Time for a long break!";
      } else {
        nextMode = "break";
        message = "Time for a break!";
      }
    }

    setMode(nextMode);
    setRemainingMs(getDurationForMode(nextMode));
    setIsRunning(false);
    endTimeRef.current = null;
    
    playAlarm(settings.customAlarmAudio, settings.volume);
    toast(message, {
      duration: 5000,
    });

  }, [mode, sessionCount, activeTemplate, getDurationForMode, playAlarm, settings]);

  const tick = useCallback(() => {
    if (!endTimeRef.current) return;

    const now = Date.now();
    const remaining = Math.max(0, endTimeRef.current - now);

    setRemainingMs(remaining);

    if (remaining === 0) {
      switchMode();
    } else {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [switchMode]);

  useEffect(() => {
    if (isRunning) {
      if (!endTimeRef.current) {
        endTimeRef.current = Date.now() + remainingMs;
      }
      rafRef.current = requestAnimationFrame(tick);
    } else {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      endTimeRef.current = null;
    }

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isRunning, tick, remainingMs]);

  useEffect(() => {
    const mins = Math.floor(remainingMs / 60000);
    const secs = Math.floor((remainingMs % 60000) / 1000);
    const timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    const modeStr = mode === "focus" ? "Focus" : "Break";
    document.title = `${timeStr} — ${modeStr}`;
  }, [remainingMs, mode]);

  const toggle = () => setIsRunning((r) => !r);

  const reset = () => {
    setIsRunning(false);
    endTimeRef.current = null;
    setRemainingMs(getDurationForMode(mode));
  };

  const skip = () => {
    switchMode();
  };

  const progress = 1 - remainingMs / getDurationForMode(mode);

  return {
    mode,
    isRunning,
    remainingMs,
    progress,
    toggle,
    reset,
    skip,
    totalDuration: getDurationForMode(mode),
    sessionCount,
  };
}
