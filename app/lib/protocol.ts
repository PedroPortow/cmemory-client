export type VariableKind = "struct" | "array" | "pointer" | "scalar" | "other"

export interface Variable {
  name: string
  type: string
  kind: VariableKind
  value: string
  address: string
  fields?: Variable[]
}

export interface HeapBlock {
  id: string
  address: string
  size: number
  status: "allocated" | "freed"
  origin?: HeapOrigin
  content?: Variable
}

export type HeapOrigin = "malloc" | "calloc"

export interface Frame {
  function: string
  file?: string
  line: number
  args?: Variable[] | null
  locals?: Variable[] | null
}

export interface MemorySnapshot {
  // index 0 === active frame
  frames: Frame[] | null
  statics: Variable[] | null
  // o servidor omite a heap quando ela não mudou, ver fillHeap
  heap?: HeapBlock[] | null
}

export interface TraceStep {
  memory: MemorySnapshot | null
  output: string
  isLast: boolean
}

export interface ExecutionTrace {
  status: "finished" | "compile_error" | "runtime_error" | "limit"
  diagnostics: string
  steps: TraceStep[]
  exitCode?: number
}

// passos sem heap repetem a do passo anterior
export function fillHeap(trace: ExecutionTrace): ExecutionTrace {
  let heap: HeapBlock[] | null = null
  for (const { memory } of trace.steps) {
    if (!memory) continue
    if (memory.heap === undefined) memory.heap = heap
    else heap = memory.heap
  }
  return trace
}

// só as folhas: campo de struct e célula de array têm endereço próprio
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

// endereço identifica a variável entre passos, o valor é o que se compara.
// endereço que não existia antes (frame novo, bloco novo) não conta como mudança
export function changedAddresses(
  before: MemorySnapshot | null,
  after: MemorySnapshot | null,
): Set<string> {
  const changed = new Set<string>()

  if (!before) return changed

  const old = buildAddressToValueMap(before)

  buildAddressToValueMap(after).forEach((value, address) => {
    if (old.has(address) && old.get(address) !== value) changed.add(address)
  })

  return changed
}
