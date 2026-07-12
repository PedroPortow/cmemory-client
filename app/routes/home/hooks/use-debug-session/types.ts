import type { MemorySnapshot, ServerMessage } from "~/lib/protocol";

export type ConnectionStatus = "connecting" | "open" | "disconnected";

export type ExecutionStatus =
  | "idle" // connected, nothing running
  | "compiling" // start sent, awaiting compiled/compile_error
  | "compiled" // binary ready — hook effect fires start_debug
  | "starting" // start_debug sent, debugger launching
  | "running"
  | "paused"
  | "exited";

export interface ConsoleEntry {
  kind: "stdout" | "info" | "error";
  text: string;
}

export interface SessionState {
  execution: ExecutionStatus;
  line: number | null;
  fn: string | null;
  memory: MemorySnapshot | null;
  console: ConsoleEntry[];
}

export type Action = ServerMessage | { type: "compile_start" };

export const initialState: SessionState = {
  execution: "idle",
  line: null,
  fn: null,
  memory: null,
  console: [],
};
