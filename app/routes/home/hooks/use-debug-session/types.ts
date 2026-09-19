import type { ExecutionTrace } from "~/lib/protocol";

export interface ConsoleEntry {
  kind: "stdout" | "info" | "error";
  text: string;
}

export interface SessionState {
  loading: boolean;
  trace: ExecutionTrace | null;
  index: number;
  error: string | null;
}

export type StepKind = "into" | "over" | "out";

export type Action =
  | { type: "start" }
  | { type: "loaded"; trace: ExecutionTrace }
  | { type: "failed"; message: string }
  | { type: "step"; kind: StepKind }
  | { type: "back" }
  | { type: "restart" }
  | { type: "clear" };

export const initialState: SessionState = {
  loading: false,
  trace: null,
  index: 0,
  error: null,
};
