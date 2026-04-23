import { motion } from "framer-motion";
import { Play, Pause, RotateCcw, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TimerRingProps {
  progress: number;
  remainingMs: number;
  isRunning: boolean;
  mode: "focus" | "break" | "long-break";
  onToggle: () => void;
  onReset: () => void;
  onSkip: () => void;
}

export function TimerRing({ progress, remainingMs, isRunning, mode, onToggle, onReset, onSkip }: TimerRingProps) {
  const size = 320;
  const strokeWidth = 12;
  const center = size / 2;
  const radius = center - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progress * circumference;

  const mins = Math.floor(remainingMs / 60000);
  const secs = Math.floor((remainingMs % 60000) / 1000);
  const timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

  const modeColor = mode === "focus" ? "text-focus" : "text-break";
  const ringColor = mode === "focus" ? "var(--color-focus)" : "var(--color-break)";

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="relative flex items-center justify-center">
        <svg width={size} height={size} className="-rotate-90 -scale-x-100">
          {/* Background Ring */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            className="stroke-muted fill-none transition-colors duration-500"
            strokeWidth={strokeWidth}
          />
          {/* Progress Ring */}
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset, stroke: ringColor }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            style={{ strokeDasharray: circumference }}
          />
        </svg>

        <div className="absolute flex flex-col items-center justify-center gap-2">
          <motion.span
            className={`text-6xl font-mono tracking-tighter font-bold ${modeColor} transition-colors duration-500`}
            animate={{ scale: isRunning ? 1.05 : 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            {timeStr}
          </motion.span>
          <span className="text-lg font-medium text-muted-foreground uppercase tracking-widest">
            {mode === "focus" ? "Focus" : mode === "long-break" ? "Long Break" : "Break"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          className="h-12 w-12 rounded-full"
          onClick={onReset}
          title="Reset Timer"
        >
          <RotateCcw className="h-5 w-5" />
        </Button>
        <Button
          variant="default"
          size="icon"
          className={`h-16 w-16 rounded-full shadow-lg ${mode === "focus" ? "bg-focus hover:bg-focus/90 text-white" : "bg-break hover:bg-break/90 text-white"} transition-all duration-500`}
          onClick={onToggle}
        >
          {isRunning ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-1" />}
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-12 w-12 rounded-full"
          onClick={onSkip}
          title="Skip Phase"
        >
          <SkipForward className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
