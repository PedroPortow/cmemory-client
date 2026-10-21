import { useCallback, useRef } from "react"
import { EditorPanel, type EditorHandle } from "./components/editor-panel/editor-panel"
import { ExecutionControls } from "./components/execution-controls"
import { MemoryCanvas } from "~/components/memory-canvas"
import { ResizableWorkspace } from "./components/resizable-workspace"
import { useDebugSession } from "~/hooks/use-debug-session/use-debug-session"

function Home() {
  const session = useDebugSession()
  const { execute } = session
  const editor = useRef<EditorHandle>(null)

  const onExecute = useCallback(() => {
    if (!editor.current) return

    execute({ source: editor.current.getSource(), stdin: "" })
  }, [execute])

  return (
    <main className="flex h-screen flex-col">
      <ResizableWorkspace
        left={
          <>
            <ExecutionControls session={session} onExecute={onExecute} />
            <EditorPanel
              ref={editor}
              line={session.line}
              readOnly={session.state.loading}
              onChange={session.clear}
            />
          </>
        }
        right={<MemoryCanvas memory={session.memory} diff={session.diff} />}
      />
    </main>
  )
}

export default Home
