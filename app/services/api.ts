import type { ExecutionTrace, HeapBlock } from "~/lib/protocol"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080"

// qnd heap n muda ela fica vazia TODO:
function fillHeap(trace: ExecutionTrace): ExecutionTrace {
  let heap: HeapBlock[] | null = null

  for (const { memory } of trace.steps) {
    if (!memory) continue
    if (memory.heap === undefined) memory.heap = heap
    else heap = memory.heap
  }

  return trace
}

async function execute(source: string, stdin: string, signal?: AbortSignal): Promise<ExecutionTrace> {
  const response = await fetch(`${API_URL}/api/execute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source, stdin }),
    signal,
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null)

    throw new Error(body?.error ?? "Não foi possível executar o programa.")
  }

  return fillHeap(await response.json())
}

export { execute }
