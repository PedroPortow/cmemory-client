import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronsRight,
  History,
  Play,
  RotateCcw,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import type { DebugSession } from "~/routes/home/hooks/use-debug-session";

interface ExecutionControlsProps {
  session: DebugSession;
  onExecute: () => void;
}

export function ExecutionControls({
  session,
  onExecute,
}: ExecutionControlsProps) {
  const { canExecute, canStep, canGoBack, state, commands } = session;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button size="sm" disabled={!canExecute} onClick={onExecute}>
        <Play />
        {state.loading ? "Executando…" : "Executar"}
      </Button>
      {state.loading && (
        <Button size="sm" variant="outline" onClick={commands.clear}>
          Cancelar
        </Button>
      )}

      <span className="mx-1 h-5 w-px bg-border" />

      <Button
        size="sm"
        variant="outline"
        disabled={!canStep}
        onClick={commands.next}
      >
        <ChevronsRight />
        Próximo
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={!canStep}
        onClick={commands.stepInto}
      >
        <ArrowDownToLine />
        Entrar
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={!canStep}
        onClick={commands.stepOut}
      >
        <ArrowUpFromLine />
        Sair
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={!canGoBack}
        onClick={commands.back}
      >
        <History />
        Retroceder
      </Button>
      <Button
        size="sm"
        variant="ghost"
        disabled={!canGoBack}
        onClick={commands.restart}
      >
        <RotateCcw />
        Reiniciar
      </Button>

      <div className="ml-auto flex items-center gap-2">
        {state.trace && state.trace.steps.length > 0 && (
          <span className="text-xs text-muted-foreground" aria-live="polite">
            Passo {state.index + 1} de {state.trace.steps.length}
          </span>
        )}
      </div>
    </div>
  );
}
