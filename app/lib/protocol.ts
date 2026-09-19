export type VariableKind = "struct" | "array" | "pointer" | "scalar" | "other";

export interface Variable {
  name: string;
  type: string;
  kind: VariableKind;
  value: string;
  address: string;
  fields?: Variable[];
}

export interface HeapBlock {
  id: string;
  address: string;
  size: number;
  status: "allocated" | "freed";
  origin?: HeapOrigin;
  content?: Variable;
}

export type HeapOrigin = "malloc" | "calloc";

export interface Frame {
  function: string;
  file?: string;
  line: number;
  args?: Variable[] | null;
  locals?: Variable[] | null;
}

export interface MemorySnapshot {
  id: string;
  // index 0 === active frame
  frames: Frame[] | null;
  globals: Variable[] | null;
  heap: HeapBlock[] | null;
  createdAt: number;
}

export interface TraceStep {
  memory: MemorySnapshot | null;
  output: string;
  terminal: boolean;
}

export interface ExecutionTrace {
  status: "finished" | "compile_error" | "runtime_error" | "limit";
  diagnostics: string;
  steps: TraceStep[];
  exitCode?: number;
}
