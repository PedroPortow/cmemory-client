import type { ExecutionTrace } from "~/lib/protocol"

export interface ConsoleEntry {
  kind: "stdout" | "info" | "error"
  text: string
}

export interface SessionState {
  loading: boolean
  trace: ExecutionTrace | null
  index: number
  error: string | null
}

export const ACTIONS = {
  START: "start",
  LOADED: "loaded",
  FAILED: "failed",
  SEEK: "seek",
  CLEAR: "clear",
} as const

export type Action =
  | { type: typeof ACTIONS.START }
  | { type: typeof ACTIONS.LOADED; payload: ExecutionTrace }
  | { type: typeof ACTIONS.FAILED; payload: string }
  | { type: typeof ACTIONS.SEEK; payload: number }
  | { type: typeof ACTIONS.CLEAR }

export const initialState: SessionState = {
  loading: false,
  trace: null,
  index: 0,
  error: null,
}
