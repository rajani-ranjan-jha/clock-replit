import { useLocalStorage } from "./use-local-storage";

interface Settings {
  volume: number;
  customAlarmAudio: string | null; // base64 string
  customAlarmName: string | null;
  alarmRepeat: number; // how many times the alarm sound repeats
}

const DEFAULT_SETTINGS: Settings = {
  volume: 0.5,
  customAlarmAudio: null,
  customAlarmName: null,
  alarmRepeat: 3,
};

export function useSettings() {
  const [settings, setSettings] = useLocalStorage<Settings>("pomodoro-settings", DEFAULT_SETTINGS);

  const updateSettings = (updates: Partial<Settings>) => {
    setSettings((prev) => ({ ...DEFAULT_SETTINGS, ...prev, ...updates }));
  };

  return {
    settings: { ...DEFAULT_SETTINGS, ...settings },
    updateSettings,
  };
}
