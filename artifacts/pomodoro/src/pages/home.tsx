import { useState } from "react";
import { useTemplates } from "@/hooks/use-templates";
import { useTimer } from "@/hooks/use-timer";
import { TimerRing } from "@/components/timer-ring";
import { TemplateManager } from "@/components/template-manager";
import { Settings as SettingsDialog } from "@/components/settings";
import { Button } from "@/components/ui/button";
import { Settings, ListTodo } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { activeTemplate } = useTemplates();
  const timer = useTimer(activeTemplate);

  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <motion.div 
      className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 transition-colors duration-1000"
      animate={{ backgroundColor: timer.mode === "focus" ? "hsl(240 10% 3.9%)" : "hsl(158.1 64.4% 6%)" }}
    >
      <div className="absolute top-6 right-6 flex gap-3">
        <Button variant="ghost" size="icon" onClick={() => setTemplatesOpen(true)} className="rounded-full">
          <ListTodo className="w-5 h-5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)} className="rounded-full">
          <Settings className="w-5 h-5 text-muted-foreground" />
        </Button>
      </div>

      <div className="w-full max-w-md flex flex-col items-center justify-center">
        <motion.div 
          className="mb-12 text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-xl font-medium text-foreground tracking-tight">{activeTemplate.name}</h2>
          <p className="text-sm text-muted-foreground mt-1">Session {timer.sessionCount + 1}</p>
        </motion.div>

        <TimerRing
          progress={timer.progress}
          remainingMs={timer.remainingMs}
          isRunning={timer.isRunning}
          mode={timer.mode}
          onToggle={timer.toggle}
          onReset={timer.reset}
          onSkip={timer.skip}
        />
      </div>

      <TemplateManager open={templatesOpen} onOpenChange={setTemplatesOpen} />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </motion.div>
  );
}
