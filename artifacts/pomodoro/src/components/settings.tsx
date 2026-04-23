import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useSettings } from "@/hooks/use-settings";
import { useAudio } from "@/hooks/use-audio";
import { Upload, Volume2, Play, RefreshCcw } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function Settings({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { settings, updateSettings } = useSettings();
  const { playAlarm } = useAudio();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(settings.customAlarmAudio ? "Custom Audio" : null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      alert("Please upload an audio file");
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      updateSettings({ customAlarmAudio: base64 });
    };
    reader.readAsDataURL(file);
  };

  const handleRevert = () => {
    updateSettings({ customAlarmAudio: null });
    setFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
            <Label>Alarm Sound</Label>
            <div className="flex flex-col gap-3 p-4 rounded-xl border border-border bg-muted/20">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{fileName || "Default Chime"}</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => playAlarm(settings.customAlarmAudio, settings.volume)}>
                    <Play className="w-4 h-4 mr-2" /> Test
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
