import { forwardRef, useEffect, useImperativeHandle, useState } from "react"
import Editor from "@monaco-editor/react"
import type { editor } from "monaco-editor"
import { Panel } from "~/components/ui/panel"
import { useEditorTheme } from "./hooks/useEditorTheme"
import { ConsoleWorkspace } from "../console-workspace"

const SAMPLE = `#include <stdio.h>
#include <stdlib.h>

struct Ponto {
    int x;
    int y;
};

struct No {
    int valor;
    struct No *proximo;
};

static int global = 100;

int main(void) {
    // Stack: dois ponteiros para o mesmo alvo e ponteiro para ponteiro.
    int valor = 10;
    int outro = 20;
    int *p = &valor;
    int *alias = &valor;
    int **pp = &p;

    // Array: primeiro elemento e elemento do meio.
    int numeros[3] = {30, 40, 50};
    int *inicio = &numeros[0];
    int *meio = &numeros[1];

    // Struct: endereco do conjunto, do primeiro campo e do segundo.
    struct Ponto ponto = {5, 8};
    struct Ponto *ponto_ptr = &ponto;
    int *campo_x = &ponto.x;
    int *campo_y = &ponto.y;
    int *estatico = &global;
    int *nulo = NULL;

    // Heap: dois blocos ligados por um campo ponteiro.
    struct No *a = malloc(sizeof *a);
    struct No *b = malloc(sizeof *b);
    if (a == NULL || b == NULL) {
        free(a);
        free(b);
        return EXIT_FAILURE;
    }
    a->valor = 70;
    a->proximo = b;
    b->valor = 80;
    b->proximo = NULL;

    // Pare aqui para conferir todos os apontamentos acima.
    printf("Stack: %d %d %d\\n", *p, *alias, **pp);
    printf("Array: %d %d\\n", *inicio, *meio);
    printf("Struct: %d %d %d\\n", ponto_ptr->x, *campo_x, *campo_y);
    printf("Global: %d; nulo: %d\\n", *estatico, nulo == NULL);
    printf("Heap: %d -> %d\\n", a->valor, a->proximo->valor);

    // Avance: p muda de alvo; alias continua em valor; pp continua em p.
    p = &outro;
    meio = &numeros[2];
    *p = 25;

    // Ciclo entre blocos e depois um autoapontamento.
    b->proximo = a;
    b->proximo = b;

    // Apos free, b e a->proximo ficam pendentes. Nao os desreferencie.
    free(b);
    b = NULL;
    a->proximo = NULL;

    free(a);
    a = NULL;
    return EXIT_SUCCESS;
}
`
const STORAGE_KEY = "editor-source"

function savedSource() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? SAMPLE
  } catch {
    return SAMPLE
  }
}

interface EditorHandle {
  getSource(): string
}

interface Props {
  line: number | null
  readOnly: boolean
  onChange: () => void
}

const DEFAULT_OPTIONS = {
  automaticLayout: true,
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  fontSize: 13,
  tabSize: 4,
  insertSpaces: true,
  detectIndentation: false,
  glyphMargin: true,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  padding: { top: 8, bottom: 8 },
}

const EditorPanel = forwardRef<EditorHandle, Props>(function EditorPanel(
  { line, readOnly, onChange },
  ref,
) {
  const [instance, setInstance] = useState<editor.IStandaloneCodeEditor | null>(null)
  const { theme, defineTheme } = useEditorTheme()

  useEffect(() => {
    const model = instance?.getModel()

    if (!instance || !model || line === null || line < 1 || line > model.getLineCount()) {
      return
    }

    const decorations = instance.createDecorationsCollection([
      {
        range: {
          startLineNumber: line,
          startColumn: 1,
          endLineNumber: line,
          endColumn: 1,
        },
        options: { isWholeLine: true, className: "editor-exec-line" },
      },
    ])

    instance.revealLineInCenterIfOutsideViewport(line)

    return () => decorations.clear()
  }, [instance, line])

  useImperativeHandle(
    ref,
    () => ({
      getSource: () => instance?.getValue() ?? SAMPLE,
    }),
    [instance],
  )

  return (
    <Panel className="h-full">
      <Editor
        height="80%"
        defaultLanguage="c"
        theme={theme}
        beforeMount={defineTheme}
        defaultValue={savedSource()}
        onMount={setInstance}
        onChange={(value) => {
          localStorage.setItem(STORAGE_KEY, value ?? "")
          onChange()
        }}
        options={{ readOnly, ...DEFAULT_OPTIONS }}
      />
      <ConsoleWorkspace entries={[] } >
        oi
      </ConsoleWorkspace>
    </Panel>
  )
})

export { EditorPanel, type EditorHandle }
