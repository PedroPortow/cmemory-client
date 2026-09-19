import { useEffect, useMemo, useReducer, useRef } from "react";
import type { ExecutionTrace } from "~/lib/protocol";
import reducer, { consoleEntries } from "./reducer";
import { initialState } from "./types";

export * from "./types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

// todo: melhorar isso

export function useDebugSession() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const pending = useRef<AbortController | null>(null);

  useEffect(() => () => pending.current?.abort(), []);

  const commands = useMemo(
    () => ({
      async execute(source: string, stdin: string) {
        pending.current?.abort();
        const controller = new AbortController();
        pending.current = controller;
        dispatch({ type: "start" });
        try {
          const response = await fetch(`${API_URL}/api/execute`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ source, stdin }),
            signal: controller.signal,
          });
          const result = await response.json();
          if (!response.ok)
            throw new Error(
              result.error || "Não foi possível executar o programa.",
            );
          if (pending.current === controller) {
            dispatch({ type: "loaded", trace: result as ExecutionTrace });
          }
        } catch (error) {
          if (!controller.signal.aborted && pending.current === controller) {
            dispatch({
              type: "failed",
              message:
                error instanceof Error ? error.message : "Falha na execução.",
            });
          }
        } finally {
          if (pending.current === controller) pending.current = null;
        }
      },
      next: () => dispatch({ type: "step", kind: "over" }),
      stepInto: () => dispatch({ type: "step", kind: "into" }),
      stepOut: () => dispatch({ type: "step", kind: "out" }),
      back: () => dispatch({ type: "back" }),
      restart: () => dispatch({ type: "restart" }),
      clear() {
        pending.current?.abort();
        pending.current = null;
        dispatch({ type: "clear" });
      },
    }),
    [],
  );

  const step = state.trace?.steps[state.index];
  return {
    state,
    memory: step?.memory ?? null,
    line: step?.terminal ? null : (step?.memory?.frames?.[0]?.line ?? null),
    console: consoleEntries(state),
    canExecute: !state.loading,
    canStep: !!state.trace && state.index < state.trace.steps.length - 1,
    canGoBack: state.index > 0,
    editorLocked: state.loading,
    commands,
  };
}

export type DebugSession = ReturnType<typeof useDebugSession>;
