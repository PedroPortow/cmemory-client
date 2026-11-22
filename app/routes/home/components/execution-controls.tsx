import { useEffect } from "react"
import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Play,
} from "lucide-react"
import { Button } from "~/components/ui/button"
import { Slider } from "~/components/ui/slider"
import type { DebugSession } from "~/hooks/use-debug-session/use-debug-session"

interface ExecutionControlsProps {
  session: DebugSession
  onExecute: () => void
}

function ExecutionControls({ session, onExecute }: ExecutionControlsProps) {
  const { state, seek, clear } = session
  const { index } = state
  const last = (state.trace?.steps.length ?? 0) - 1

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement

      if (target.closest("input, textarea, [contenteditable], .monaco-editor, [role=slider]"))
        return

      // nos limites o seek nao muda nada mas ainda re-renderiza a tela
      if (event.key === "ArrowLeft" && index > 0) seek(index - 1)
      if (event.key === "ArrowRight" && index < last) seek(index + 1)
    }

    window.addEventListener("keydown", onKeyDown)

    return () => window.removeEventListener("keydown", onKeyDown)
  }, [seek, index, last])

  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2">
      {state.loading ? (
        <>
          <Button size="sm" disabled>
            <LoaderCircle className="animate-spin" />
            Executando…
          </Button>
          <Button size="sm" variant="ghost" onClick={clear}>
            Cancelar
          </Button>
        </>
      ) : (
        <Button size="sm" onClick={onExecute}>
          <Play className="fill-current" />
          Executar
        </Button>
      )}

      {last > 0 && (
        <div className="flex min-w-56 flex-1 items-center gap-1">
          <Button size="sm" variant="ghost" disabled={index === 0} onClick={() => seek(index - 1)}>
            <ChevronLeft />
            Anterior
          </Button>
          <Button size="sm" variant="ghost" disabled={index === last} onClick={() => seek(index + 1)}>
            Próximo
            <ChevronRight />
          </Button>
          <Slider
            min={0}
            max={last}
            value={[index]}
            onValueChange={([value]) => seek(value)}
            className="mx-2 min-w-0 flex-1"
          />
          <span className="ml-1 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
            Passo {index + 1} de {last + 1}
          </span>
        </div>
      )}
    </header>
  )
}

export { ExecutionControls }
