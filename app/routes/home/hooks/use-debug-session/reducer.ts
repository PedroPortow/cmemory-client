import type { TraceStep } from "~/lib/protocol";
import {
  initialState,
  type Action,
  type ConsoleEntry,
  type SessionState,
  type StepKind,
} from "./types";

export function nextIndex(
  steps: TraceStep[],
  index: number,
  kind: StepKind,
): number {
  const depth = steps[index]?.memory?.frames?.length ?? 0;
  for (let next = index + 1; next < steps.length; next++) {
    const step = steps[next];
    const nextDepth = step.memory?.frames?.length ?? 0;
    if (
      kind === "into" ||
      step.terminal ||
      (kind === "over" ? nextDepth <= depth : nextDepth < depth)
    ) {
      return next;
    }
  }
  return Math.max(0, steps.length - 1);
}

export function consoleEntries(state: SessionState): ConsoleEntry[] {
  if (state.error) return [{ kind: "error", text: state.error }];
  if (state.loading)
    return [{ kind: "info", text: "Executando e capturando os estados…" }];
  const trace = state.trace;
  if (!trace) return [];
  const entries: ConsoleEntry[] = [];
  const step = trace.steps[state.index];
  if (step?.output) entries.push({ kind: "stdout", text: step.output });
  if (state.index >= trace.steps.length - 1) {
    if (trace.diagnostics) {
      entries.push({
        kind: trace.status === "finished" ? "info" : "error",
        text: trace.diagnostics,
      });
    }
    if (trace.status === "finished") {
      entries.push({
        kind: "info",
        text: `Programa encerrado (código ${trace.exitCode ?? 0}).`,
      });
    }
  }
  return entries;
}

export default function reducer(
  state: SessionState,
  action: Action,
): SessionState {
  switch (action.type) {
    case "start":
      return { ...initialState, loading: true };
    case "loaded":
      return { ...initialState, trace: action.trace };
    case "failed":
      return { ...initialState, error: action.message };
    case "step":
      return state.trace
        ? {
            ...state,
            index: nextIndex(state.trace.steps, state.index, action.kind),
          }
        : state;
    case "back":
      return { ...state, index: Math.max(0, state.index - 1) };
    case "restart":
      return { ...state, index: 0 };
    case "clear":
      return initialState;
  }
}
