import { useCallback, useRef } from "react"
import { EditorPanel, type EditorHandle } from "./components/editor-panel/editor-panel"
import { ExecutionControls } from "./components/execution-controls"
import { MemoryCanvas } from "~/components/memory-canvas"
import { Panel } from "~/components/ui/panel"
import { ConsoleWorkspace } from "./components/console-workspace"
import { ResizableWorkspace } from "./components/resizable-workspace"
import { useDebugSession } from "~/hooks/use-debug-session/use-debug-session"

function Home() {
  const session = useDebugSession()
  const { execute } = session
  const editor = useRef<EditorHandle>(null)
  // largura da coluna flutuante, pro canvas centralizar no espaco livre
  const inset = useRef(0)

  const onExecute = useCallback(() => {
    if (!editor.current) return

    execute({ source: editor.current.getSource(), stdin: "" })
  }, [execute])

  return (
    <main className="relative h-screen overflow-hidden">
      <MemoryCanvas memory={session.memory} diff={session.diff} inset={inset} />
      <ResizableWorkspace onResize={(width) => (inset.current = width)}>
        <ConsoleWorkspace entries={session.entries}>
          <Panel className="flex h-full flex-col">
            <ExecutionControls session={session} onExecute={onExecute} />
            <EditorPanel
              ref={editor}
              line={session.line}
              readOnly={session.state.loading}
              onChange={session.clear}
            />
          </Panel>
        </ConsoleWorkspace>
      </ResizableWorkspace>
    </main>
  )
}

export default Home
