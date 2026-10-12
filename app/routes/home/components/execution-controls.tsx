import { useEffect } from "react"
import {
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Play,
} from "lucide-react"
import { Button } from "~/components/ui/button"
import type { DebugSession } from "~/routes/home/hooks/use-debug-session"

interface ExecutionControlsProps {
  session: DebugSession
  onExecute: () => void
}

function ExecutionControls({ session, onExecute }: ExecutionControlsProps) {
  const { state, commands } = session
  const { index } = state
  const last = (state.trace?.steps.length ?? 0) - 1

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement

      if (target.closest("input, textarea, [contenteditable], .monaco-editor")) return

      // nos limites o seek nao muda nada mas ainda re-renderiza a tela
      if (event.key === "ArrowLeft" && index > 0) commands.seek(index - 1)
      if (event.key === "ArrowRight" && index < last) commands.seek(index + 1)
    }

    window.addEventListener("keydown", onKeyDown)

    return () => window.removeEventListener("keydown", onKeyDown)
  }, [commands, index, last])

  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 px-2">
      {state.loading ? (
        <>
          <Button size="sm" disabled>
            <LoaderCircle className="animate-spin" />
            Executando…
          </Button>
          <Button size="sm" variant="ghost" onClick={commands.clear}>
            Cancelar
          </Button>
        </>
      ) : (
        <Button size="sm" onClick={onExecute}>
          <Play />
          Executar
        </Button>
      )}

      {last > 0 && (
        <div className="flex min-w-56 flex-1 items-center gap-1">
          <Button
            size="icon-sm"
            variant="ghost"
            title="Início"
            disabled={index === 0}
            onClick={() => commands.seek(0)}
          >
            <ChevronFirst />
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            title="Passo anterior"
            aria-label="Passo anterior"
            disabled={index === 0}
            onClick={() => commands.seek(index - 1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            title="Próximo passo"
            aria-label="Próximo passo"
            disabled={index === last}
            onClick={() => commands.seek(index + 1)}
          >
            <ChevronRight />
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            title="Fim"
            aria-label="Fim"
            disabled={index === last}
            onClick={() => commands.seek(last)}
          >
            <ChevronLast />
          </Button>
          <span
            aria-live="polite"
            className="ml-1 text-xs whitespace-nowrap text-muted-foreground tabular-nums"
          >
            {index + 1} / {last + 1}
          </span>
        </div>
      )}
    </header>
  )
}

export { ExecutionControls }
