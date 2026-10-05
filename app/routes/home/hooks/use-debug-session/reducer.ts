import { initialState, type Action, type ConsoleEntry, type SessionState } from "./types"

export function consoleEntries(state: SessionState): ConsoleEntry[] {
  if (state.error) return [{ kind: "error", text: state.error }]
  if (state.loading) return [{ kind: "info", text: "Executando e capturando os estados…" }]
  const trace = state.trace
  if (!trace) return []
  const entries: ConsoleEntry[] = []
  const step = trace.steps[state.index]
  if (step?.output) entries.push({ kind: "stdout", text: step.output })
  if (state.index >= trace.steps.length - 1) {
    if (trace.diagnostics) {
      entries.push({
        kind: trace.status === "finished" ? "info" : "error",
        text: trace.diagnostics,
      })
    }
    if (trace.status === "finished") {
      entries.push({
        kind: "info",
        text: `Programa encerrado (código ${trace.exitCode ?? 0}).`,
      })
    }
  }
  return entries
}

export default function reducer(state: SessionState, action: Action): SessionState {
  switch (action.type) {
    case "start":
      return { ...initialState, loading: true }
    case "loaded":
      return { ...initialState, trace: action.trace }
    case "failed":
      return { ...initialState, error: action.message }
    case "seek":
      return state.trace
        ? {
            ...state,
            index: Math.min(Math.max(action.index, 0), state.trace.steps.length - 1),
          }
        : state
    case "clear":
      return initialState
  }
}
