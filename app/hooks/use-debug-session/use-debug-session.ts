import { useCallback, useEffect, useMemo, useReducer, useRef } from "react"
import reducer from "./reducer"
import { toast } from "sonner"
import { ACTIONS, initialState, type ConsoleEntry } from "./types"
import * as api from "~/services/api"
import type { ExecutionTrace, MemorySnapshot, Variable } from "~/lib/protocol"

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

function buildAddressToValueMap(memory: MemorySnapshot | null): Map<string, string> {
  const values = new Map<string, string>()

  function visit(variable: Variable) {
    if (variable.fields?.length) variable.fields.forEach(visit)
    else values.set(variable.address, variable.value)
  }

  memory?.statics?.forEach(visit)
  memory?.frames?.forEach((frame) =>
    [...(frame.args ?? []), ...(frame.locals ?? [])].forEach(visit),
  )
  memory?.heap?.forEach((block) => block.content && visit(block.content))

  return values
}

function useDebugSession() {
  const [state, dispatch] = useReducer(reducer, initialState)
  // só a última execução pode escrever no estado
  const pending = useRef<AbortController | null>(null)

  useEffect(() => () => pending.current?.abort(), [])

  const execute = useCallback(async ({ source, stdin }: { source: string; stdin: string }) => {
    pending.current?.abort()

    const controller = new AbortController()
    pending.current = controller

    dispatch({ type: ACTIONS.START })

    try {
      const trace = await api.execute(source, stdin, controller.signal)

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
  const previousMemory = state.trace?.steps[state.index - 1]?.memory ?? null

  // endereços cujo valor mudou desde o passo anterio
  const diff = useMemo(() => {
    const changed = new Set<string>()

    if (!previousMemory) return changed

    const previous = buildAddressToValueMap(previousMemory)

    buildAddressToValueMap(memory).forEach((value, address) => {
      if (previous.has(address) && previous.get(address) !== value) changed.add(address)
    })

    return changed
  }, [previousMemory, memory])

  const line = step?.isLast ? null : (memory?.frames?.[0]?.line ?? null)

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

  return { state, memory, diff, line, entries, execute, seek, clear }
}

type DebugSession = ReturnType<typeof useDebugSession>

export { useDebugSession, type DebugSession }
