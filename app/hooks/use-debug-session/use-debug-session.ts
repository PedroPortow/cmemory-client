import { useCallback, useEffect, useMemo, useReducer, useRef } from "react"
import reducer from "./reducer"
import { ACTIONS, initialState } from "./types"
import * as api from "~/services/api"
import type { MemorySnapshot, Variable } from "~/lib/protocol"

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
    } catch (error) {
      if (controller.signal.aborted) return

      dispatch({
        type: ACTIONS.FAILED,
        payload: error instanceof Error ? error.message : "Falha na execução.",
      })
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

  return { state, memory, diff, line, execute, seek, clear }
}

type DebugSession = ReturnType<typeof useDebugSession>

export { useDebugSession, type DebugSession }
