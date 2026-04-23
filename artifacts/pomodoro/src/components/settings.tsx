import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useSettings } from "@/hooks/use-settings";
import { useAudio } from "@/hooks/use-audio";
import { Upload, Volume2, Play, RefreshCcw, Square, Repeat } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function Settings({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { settings, updateSettings } = useSettings();
  const { playAlarm, stopAlarm } = useAudio();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fileName = settings.customAlarmName || (settings.customAlarmAudio ? "Custom Audio" : null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      alert("Please upload an audio file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      updateSettings({ customAlarmAudio: base64, customAlarmName: file.name });
    };
    reader.readAsDataURL(file);
  };

  const handleRevert = () => {
    stopAlarm();
    updateSettings({ customAlarmAudio: null, customAlarmName: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDialogChange = (o: boolean) => {
    if (!o) stopAlarm();
    onOpenChange(o);
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-6 py-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Volume2 className="w-4 h-4" />
                Alarm Volume
              </Label>
              <span className="text-sm text-muted-foreground">{Math.round(settings.volume * 100)}%</span>
            </div>
            <Slider
              value={[settings.volume]}
              min={0}
              max={1}
              step={0.01}
              onValueChange={([v]) => updateSettings({ volume: v })}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Repeat className="w-4 h-4" />
                Alarm Repeat
              </Label>
              <span className="text-sm text-muted-foreground">
                {settings.alarmRepeat} {settings.alarmRepeat === 1 ? "time" : "times"}
              </span>
            </div>
            <Slider
              value={[settings.alarmRepeat]}
              min={1}
              max={10}
              step={1}
              onValueChange={([v]) => updateSettings({ alarmRepeat: v })}
            />
          </div>

          <div className="space-y-4">
            <Label>Alarm Sound</Label>
            <div className="flex flex-col gap-3 p-4 rounded-xl border border-border bg-muted/20">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium truncate flex-1" title={fileName || "Default Chime"}>
                  {fileName || "Default Chime"}
                </span>
                <div className="flex gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      playAlarm(settings.customAlarmAudio, settings.volume, settings.alarmRepeat)
                    }
                  >
                    <Play className="w-4 h-4 mr-2" /> Test
                  </Button>
                  <Button variant="outline" size="sm" onClick={stopAlarm} title="Stop Alarm">
                    <Square className="w-4 h-4 mr-2" /> Stop
                  </Button>
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
                <Button variant="secondary" className="flex-1" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="w-4 h-4 mr-2" /> Upload Custom
                </Button>
                {settings.customAlarmAudio && (
                  <Button variant="outline" size="icon" onClick={handleRevert} title="Revert to Default">
                    <RefreshCcw className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
