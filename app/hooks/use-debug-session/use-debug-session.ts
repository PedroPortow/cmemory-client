import { useCallback, useEffect, useMemo, useReducer, useRef } from "react"
import reducer from "./reducer"
import { toast } from "sonner"
import { ACTIONS, initialState, type ConsoleEntry } from "./types"
import * as api from "~/services/api"
import type { ExecutionTrace } from "~/lib/protocol"

const TOAST_TITLES: Record<Exclude<ExecutionTrace["status"], "finished">, string> = {
  compile_error: "Erro de compilação",
  runtime_error: "Erro de execução",
  limit: "Execução interrompida",
}

function summarize({ status, diagnostics }: ExecutionTrace) {
  const lines = diagnostics.split("\n").filter((line) => line.trim())

  if (status === "compile_error") {
    return lines.find((line) => line.includes("error")) ?? lines[0]
  }

  return lines.at(-1)
}

function notify(trace: ExecutionTrace) {
  if (trace.status === "finished") return

  toast.error(TOAST_TITLES[trace.status], { description: summarize(trace) })
}

function useDebugSession() {
  const [state, dispatch] = useReducer(reducer, initialState)
  // só a última execução pode escrever no estado
  const pending = useRef<AbortController | null>(null)

  useEffect(() => () => pending.current?.abort(), [])

  const execute = useCallback(async (source: string) => {
    pending.current?.abort()

    const controller = new AbortController()
    pending.current = controller

    dispatch({ type: ACTIONS.START })

    try {
      const trace = await api.execute(source, controller.signal)

      dispatch({ type: ACTIONS.LOADED, payload: trace })
      notify(trace)
    } catch (error) {
      if (controller.signal.aborted) return

      const message = error instanceof Error ? error.message : "Falha na execução."

      dispatch({ type: ACTIONS.FAILED, payload: message })
      toast.error("Falha na execução", { description: message })
    }
  }, [])

  const seek = useCallback((index: number) => dispatch({ type: ACTIONS.SEEK, payload: index }), [])

  const clear = useCallback(() => {
    pending.current?.abort()
    dispatch({ type: ACTIONS.CLEAR })
  }, [])

  const step = state.trace?.steps[state.index]
  const memory = step?.memory ?? null

  const isLast = !!state.trace && state.index === state.trace.steps.length - 1
  const line = isLast ? null : (memory?.frames?.[0]?.line ?? null)

  const entries = useMemo(() => {
    const { trace, error } = state
    const result: ConsoleEntry[] = []

    if (error) result.push({ kind: "error", text: error })
    if (trace?.diagnostics) {
      result.push({ kind: trace.status === "finished" ? "info" : "error", text: trace.diagnostics })
    }
    if (step?.output) result.push({ kind: "stdout", text: step.output })

    return result
  }, [state, step])

  return { state, memory, line, entries, execute, seek, clear }
}

type DebugSession = ReturnType<typeof useDebugSession>

export { useDebugSession, type DebugSession }
