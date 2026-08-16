import { ArrowDownToLine, ChevronsRight, Play, RotateCcw } from "lucide-react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import type { ExecutionStatus } from "~/routes/home/hooks/use-debug-session/types";

const EXECUTION: Record<
  ExecutionStatus,
  { label: string; dot: string; busy?: boolean }
> = {
  idle: { label: "pronto", dot: "bg-muted-foreground/50" },
  compiling: { label: "compilando", dot: "bg-amber-400", busy: true },
  compiled: { label: "compilado", dot: "bg-amber-400", busy: true },
  starting: { label: "iniciando", dot: "bg-amber-400", busy: true },
  running: { label: "executando", dot: "bg-emerald-400", busy: true },
  paused: { label: "pausado", dot: "bg-primary" },
  exited: { label: "finalizado", dot: "bg-muted-foreground/50" },
};

interface ExecutionControlsProps {
  execution: ExecutionStatus;
  line: number | null;
  canCompile: boolean;
  canStep: boolean;
  canRestart: boolean;
  onCompile: () => void;
  onNext: () => void;
  onStepInto: () => void;
  onRestart: () => void;
}

export function ExecutionControls({
  execution,
  line,
  canCompile,
  canStep,
  canRestart,
  onCompile,
  onNext,
  onStepInto,
  onRestart,
}: ExecutionControlsProps) {
  const status = EXECUTION[execution];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button size="sm" disabled={!canCompile} onClick={onCompile}>
        <Play />
        Executar
      </Button>

      <span className="mx-1 h-5 w-px bg-border" />

      <Button size="sm" variant="outline" disabled={!canStep} onClick={onNext}>
        <ChevronsRight />
        Próximo
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={!canStep}
        onClick={onStepInto}
      >
        <ArrowDownToLine />
        Entrar
      </Button>
      <Button
        size="sm"
        variant="ghost"
        disabled={!canRestart}
        onClick={onRestart}
      >
        <RotateCcw />
        Reiniciar
      </Button>

      <span className="ml-auto flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
        <span
          className={cn(
            "size-1.5 rounded-full",
            status.dot,
            status.busy && "animate-pulse",
          )}
        />
        {status.label}
        {execution === "paused" && line !== null && (
          <span className="text-primary">:{line}</span>
        )}
      </span>
    </div>
  );
}
