import { Progress } from "@/components/ui/progress";

interface SereneProgressProps {
  value: number;
  className?: string;
  showLabel?: boolean;
}

export function SereneProgress({ value, className = "", showLabel = true }: SereneProgressProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      {showLabel && (
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Progress</span>
          <span>{Math.round(value)}%</span>
        </div>
      )}
      <div className="relative">
        <Progress value={value} className="h-3" />
        <div 
          className="absolute top-0 left-0 h-full serene-gradient rounded-full transition-all duration-300"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export { SereneProgress as RainbowProgress };