import { useLocalStorage } from "./use-local-storage";

interface Settings {
  volume: number;
  customAlarmAudio: string | null; // base64 string
}

const DEFAULT_SETTINGS: Settings = {
  volume: 0.5,
  customAlarmAudio: null,
};

export function useSettings() {
  const [settings, setSettings] = useLocalStorage<Settings>("pomodoro-settings", DEFAULT_SETTINGS);

  const updateSettings = (updates: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  return {
    settings,
    updateSettings,
  };
}
