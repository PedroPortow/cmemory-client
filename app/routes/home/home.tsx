import { useRef } from "react";
import type { Route } from "./+types/home";
import { Badge } from "~/components/ui/badge";
import {
  EditorPanel,
  type EditorHandle,
} from "~/routes/home/components/editor-panel";
import { useDebugSession } from "~/routes/home/hooks/use-debug-session/use-debug-session";
import { ExecutionControls } from "./components/execution-controls";
import { HeapPanel } from "./components/heap-panel";
import { StackPanel } from "./components/stack-panel";

export default function Home() {
  const editorRef = useRef<EditorHandle>(null);

  const {
    state,
    connection,
    canCompile,
    canStep,
    canRestart,
    editorLocked,
    compileAndStart,
    next,
    stepInto,
    restart,
  } = useDebugSession();

  return (
    <div className="flex h-screen flex-row bg-background text-foreground">
      <div className="flex flex-col w-full">
        <div className="flex flex-row items-center">
          <ExecutionControls
            canCompile={canCompile}
            canStep={canStep}
            canRestart={canRestart}
            onCompile={() =>
              compileAndStart(editorRef.current?.getSource() ?? "")
            }
            onNext={next}
            onStepInto={stepInto}
            onRestart={restart}
          />
          {connection !== "open" && (
            <Badge variant="destructive">
              {connection === "connecting" ? "conectando…" : "desconectado"}
            </Badge>
          )}
        </div>
        <EditorPanel
          ref={editorRef}
          line={state.line}
          readOnly={editorLocked}
        />
      </div>
      <div className="flex flex-col w-full bg-gray-500">
        <div className="flex flex-row">
          <StackPanel fn={state.fn} memory={state.memory} />
          <HeapPanel memory={state.memory} />
        </div>
        {/*<div className="min-h-0 border-t">*/}
        {/*<OutputConsole entries={state.console} />*/}
        {/*</div>*/}
      </div>
    </div>
  );
}
