export interface Variable {
  name: string;
  type: string;
  value: string;
  address: string;
}

export interface HeapBlock {
  address: string;
  size: number;
  status: "allocated" | "freed";
}

export interface PointerReference {
  source: string;
  sourceAddress: string;
  targetAddress: string;
  targetKind:
    | "stack"
    | "heap"
    | "global"
    | "null"
    | "dangling"
    | "unknown";
  targetLabel?: string;
}

export interface MemoryIssue {
  kind: "leak" | "dangling_pointer" | "double_free" | "invalid_free";
  address: string;
  message: string;
}

export interface Frame {
  function: string;
  file?: string;
  line: number;
  args?: Variable[] | null;
  locals?: Variable[] | null;
}

export interface MemorySnapshot {
  id: string;
  // Go nil slices serialize as null
  // index 0 = innermost/active frame
  frames: Frame[] | null;
  globals: Variable[] | null;
  heap: HeapBlock[] | null;
  pointers: PointerReference[];
  issues: MemoryIssue[];
  createdAt: number;
}

export type ClientMessage =
  | { type: "start"; payload: { source: string } }
  | { type: "start_debug" }
  | { type: "debug_next" }
  | { type: "debug_step_into" }
  | { type: "debug_step_out" }
  | { type: "debug_continue" }
  | { type: "debug_input"; payload: { text: string } }
  | { type: "stop_debug" }
  | { type: "stop" };

export type ServerMessage =
  | { type: "ready"; payload: { sessionId: string } }
  | {
      type: "compiled";
      payload: {
        sourcePath: string;
        binaryPath: string;
        stdout: string;
        stderr: string;
      };
    }
  | { type: "compile_error"; payload: { stderr: string } }
  | { type: "debug_started"; payload?: null }
  | { type: "debug_running"; payload?: null }
  | {
      type: "debug_paused";
      payload: {
        reason?: string;
        file?: string;
        line?: number;
        function?: string;
        memory?: MemorySnapshot;
      };
    }
  | {
      type: "debug_exited";
      payload: { reason?: string; exitCode?: string; memory?: MemorySnapshot };
    }
  | { type: "debug_output"; payload: { output: string } }
  | { type: "error"; payload: { code: string; message: string } };
