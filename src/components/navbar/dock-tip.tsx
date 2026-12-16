import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function DockTip({ label, children }: { label: string; children: React.ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={10} showArrow={false} className="dock-tip">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
