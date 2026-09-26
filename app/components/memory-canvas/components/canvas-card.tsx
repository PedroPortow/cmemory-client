import { cn } from "~/lib/utils"

function CanvasCard({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "relative w-[320px] rounded-lg border bg-card shadow-sm transition-colors",
        className,
      )}
    >
      {children}
    </div>
  )
}

export default CanvasCard
