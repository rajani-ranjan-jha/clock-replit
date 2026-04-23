import { useState, useEffect, useRef, useCallback } from "react";
import { Template } from "./use-templates";
import { useAudio } from "./use-audio";
import { useSettings } from "./use-settings";
import { toast } from "sonner";

export type TimerMode = "focus" | "break" | "long-break";

export function useTimer(activeTemplate: Template) {
  const { playAlarm, stopAlarm } = useAudio();
  const { settings } = useSettings();

  const [mode, setMode] = useState<TimerMode>("focus");
  const [isRunning, setIsRunning] = useState(false);
  const [remainingMs, setRemainingMs] = useState(activeTemplate.focusMinutes * 60 * 1000);
  const [sessionCount, setSessionCount] = useState(0);

  const endTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTemplateIdRef = useRef<string>(activeTemplate.id);
  const lastModeRef = useRef<TimerMode>(mode);
  const settingsRef = useRef(settings);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const getDurationForMode = useCallback(
    (m: TimerMode) => {
      if (m === "focus") return activeTemplate.focusMinutes * 60 * 1000;
      if (m === "long-break" && activeTemplate.longBreakMinutes)
        return activeTemplate.longBreakMinutes * 60 * 1000;
      return activeTemplate.breakMinutes * 60 * 1000;
    },
    [activeTemplate]
  );

  // Reset remaining time ONLY when the active template or mode actually
  // changes — not when isRunning toggles. This prevents pause from acting
  // like reset, while still applying template changes immediately.
  useEffect(() => {
    const templateChanged = lastTemplateIdRef.current !== activeTemplate.id;
    const modeChanged = lastModeRef.current !== mode;
    if (templateChanged || modeChanged) {
      lastTemplateIdRef.current = activeTemplate.id;
      lastModeRef.current = mode;
      setIsRunning(false);
      endTimeRef.current = null;
      setRemainingMs(getDurationForMode(mode));
    }
  }, [activeTemplate, mode, getDurationForMode]);

  const switchMode = useCallback(() => {
    let nextMode: TimerMode = "focus";
    let message = "Time to focus!";

    if (mode === "focus") {
      const nextSessionCount = sessionCount + 1;
      setSessionCount(nextSessionCount);

      if (
        activeTemplate.longBreakInterval &&
        nextSessionCount % activeTemplate.longBreakInterval === 0
      ) {
        nextMode = "long-break";
        message = "Time for a long break!";
      } else {
        nextMode = "break";
        message = "Time for a break!";
      }
    }

    // Update mode + ref together so the sync effect doesn't double-trigger
    lastModeRef.current = nextMode;
    setMode(nextMode);
    setRemainingMs(getDurationForMode(nextMode));
    setIsRunning(false);
    endTimeRef.current = null;

    const s = settingsRef.current;
    playAlarm(s.customAlarmAudio, s.volume, s.alarmRepeat);
    toast(message, { duration: 5000 });
  }, [mode, sessionCount, activeTemplate, getDurationForMode, playAlarm]);

  // Use a ref so the raf loop doesn't need to be re-created when remainingMs changes
  const switchModeRef = useRef(switchMode);
  useEffect(() => {
    switchModeRef.current = switchMode;
  }, [switchMode]);

  useEffect(() => {
    if (!isRunning) {
      // On pause: cancel the loop AND clear the end time so resume
      // recomputes it from the current remainingMs (instead of pretending
      // the timer kept running during the pause).
      endTimeRef.current = null;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    // On resume / start: anchor end time to the CURRENT remaining.
    endTimeRef.current = Date.now() + remainingMs;

    const tick = () => {
      if (!endTimeRef.current) return;
      const remaining = Math.max(0, endTimeRef.current - Date.now());
      setRemainingMs(remaining);
      if (remaining === 0) {
        switchModeRef.current();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    // Intentionally exclude remainingMs — it changes every frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  useEffect(() => {
    const mins = Math.floor(remainingMs / 60000);
    const secs = Math.floor((remainingMs % 60000) / 1000);
    const timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    const modeStr = mode === "focus" ? "Focus" : mode === "long-break" ? "Long Break" : "Break";
    document.title = `${timeStr} — ${modeStr}`;
  }, [remainingMs, mode]);

  const toggle = () => {
    stopAlarm();
    setIsRunning((r) => !r);
  };

  const reset = () => {
    stopAlarm();
    setIsRunning(false);
    endTimeRef.current = null;
    setRemainingMs(getDurationForMode(mode));
  };

  const skip = () => {
    stopAlarm();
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
