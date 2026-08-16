import type { Action, ConsoleEntry, SessionState } from "./types";
import { initialState } from "./types";

function append(state: SessionState, entry: ConsoleEntry): ConsoleEntry[] {
  return [...state.console, entry];
}

function reducer(state: SessionState, action: Action): SessionState {
  switch (action.type) {
    case "compile_start":
      return {
        ...state,
        execution: "compiling",
        line: null,
        fn: null,
        memory: null,
        console: [],
      };
    case "ready":
      return { ...initialState, console: state.console };
    case "compiled": {
      const console = action.payload.stderr
        ? append(state, { kind: "info", text: action.payload.stderr })
        : state.console;
      return { ...state, execution: "compiled", console };
    }
    case "compile_error":
      return {
        ...state,
        execution: "idle",
        console: append(state, { kind: "error", text: action.payload.stderr }),
      };
    case "debug_started":
      return { ...state, execution: "starting" };
    case "debug_running":
      return { ...state, execution: "running" };
    case "debug_paused":
      return {
        ...state,
        execution: "paused",
        line: action.payload.line ?? null,
        fn: action.payload.function ?? null,
        memory: action.payload.memory ?? null,
      };
    case "debug_exited": {
      const { reason, exitCode } = action.payload;
      const text = `program exited${reason ? ` (${reason})` : ""}${exitCode !== undefined ? ` code ${exitCode}` : ""}`;
      return {
        ...state,
        execution: "exited",
        line: null,
        fn: null,
        memory: action.payload.memory ?? state.memory,
        console: append(state, { kind: "info", text }),
      };
    }
    case "debug_output":
      return {
        ...state,
        console: append(state, { kind: "stdout", text: action.payload.output }),
      };
    case "error":
      return {
        ...state,
        console: append(state, {
          kind: "error",
          text: `${action.payload.code}: ${action.payload.message}`,
        }),
      };
    default:
      return state;
  }
}

export default reducer;
