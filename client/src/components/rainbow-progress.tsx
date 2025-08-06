import { cn } from "@/lib/utils";

interface RainbowProgressProps {
  value: number;
  className?: string;
}

export default function RainbowProgress({ value, className }: RainbowProgressProps) {
  const clampedValue = Math.min(Math.max(value, 0), 100);
  
  return (
    <div className={cn("w-full", className)}>
      <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="h-full rainbow-gradient transition-all duration-500 ease-out"
          style={{ width: `${clampedValue}%` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full animate-pulse" />
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>0%</span>
        <span className="rainbow-text font-semibold">{Math.round(clampedValue)}%</span>
        <span>100%</span>
      </div>
    </div>
  );
}
