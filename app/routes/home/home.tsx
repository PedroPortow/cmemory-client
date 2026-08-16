import { useRef } from "react";
import type { Route } from "./+types/home";
import {
  EditorPanel,
  type EditorHandle,
} from "~/routes/home/components/editor-panel";
import { useDebugSession } from "~/routes/home/hooks/use-debug-session/use-debug-session";
import { AppHeader } from "./components/app-header";
import { ExecutionControls } from "./components/execution-controls";
import { MemoryCanvas } from "./components/memory-canvas";
import { NavRail } from "./components/nav-rail";
import { OutputConsole } from "./components/output-console";

export function meta(_: Route.MetaArgs) {
  return [{ title: "Visualizador de Memória C" }];
}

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
    <div className="flex h-screen bg-background text-foreground">
      <div className="flex min-w-0 flex-1 flex-col">
        {/*<AppHeader connection={connection} />*/}

        <main className="grid min-h-0 flex-1 grid-cols-1 grid-rows-2 gap-3 p-3 lg:grid-cols-[minmax(0,1.05fr)_minmax(380px,0.95fr)] lg:grid-rows-1">
          <div className="flex min-h-0 flex-col gap-3">
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
              <div className="shrink-0 border-b bg-background/40 px-2.5 py-2">
                <ExecutionControls
                  execution={state.execution}
                  line={state.line}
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
              </div>
              {editorLocked && (
                <p className="shrink-0 border-b px-3 py-1 text-[11px] text-muted-foreground">
                  somente leitura durante a execução
                </p>
              )}
              <div className="min-h-0 flex-1">
                <EditorPanel
                  ref={editorRef}
                  line={state.line}
                  readOnly={editorLocked}
                />
              </div>
            </section>

            <section className="h-44 shrink-0 overflow-hidden rounded-xl border bg-card shadow-sm">
              <OutputConsole entries={state.console} />
            </section>
          </div>

          <MemoryCanvas fn={state.fn} line={state.line} memory={state.memory} />
        </main>
      </div>
    </div>
  );
}
