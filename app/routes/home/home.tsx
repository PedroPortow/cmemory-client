import { useCallback, useRef } from "react"
import type { Route } from "./+types/home"
import { Panel } from "~/components/ui/panel"
import { useDebugSession } from "~/routes/home/hooks/use-debug-session"
import { EditorPanel, type EditorHandle } from "./components/editor-panel/editor-panel"
import { ExecutionControls } from "./components/execution-controls"
import { MemoryCanvas } from "~/components/memory-canvas"
import { ResizableWorkspace } from "./components/resizable-workspace"

function Home() {
  const session = useDebugSession()
  const editor = useRef<EditorHandle>(null)

  const { execute, clear } = session.commands

  const onExecute = useCallback(() => {
    if (!editor.current) return

    execute(editor.current.getSource(), "")
  }, [execute])

  return (
    <main className="flex h-screen flex-col">
      {/*<header className="px-2 py-4"></header>*/}
      <ResizableWorkspace
        left={
          <>
            <ExecutionControls session={session} onExecute={onExecute} />
            <EditorPanel
              ref={editor}
              line={session.line}
              readOnly={session.editorLocked}
              onChange={clear}
            />
          </>
        }
        right={<MemoryCanvas memory={session.memory} />}
      />
    </main>
  )
}

export default Home
