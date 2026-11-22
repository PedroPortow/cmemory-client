import { forwardRef, useEffect, useImperativeHandle, useState } from "react"
import Editor from "@monaco-editor/react"
import type { editor } from "monaco-editor"
import { useEditorTheme } from "./hooks/useEditorTheme"

const SAMPLE = `#include <stdio.h>
#include <stdlib.h>

struct No {
    int valor;
    struct No *proximo;
};

struct No *inserir(struct No *cabeca, int valor) {
    struct No *novo = malloc(sizeof *novo);
    novo->valor = valor;
    novo->proximo = cabeca;
    return novo;
}

void imprimir(struct No *cabeca) {
    for (struct No *atual = cabeca; atual != NULL; atual = atual->proximo) {
        printf("%d -> ", atual->valor);
    }
    printf("NULL\\n");
}

void liberar(struct No *cabeca) {
    while (cabeca != NULL) {
        struct No *proximo = cabeca->proximo;
        free(cabeca);
        cabeca = proximo;
    }
}

int main(void) {
    struct No *lista = NULL;

    for (int i = 1; i <= 4; i++) {
        lista = inserir(lista, i * 10);
    }

    imprimir(lista);
    liberar(lista);
    lista = NULL;

    return 0;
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
  stickyScroll: { enabled: false },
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
    <div className="min-h-0 flex-1">
      <Editor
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
    </div>
  )
})

export { EditorPanel, type EditorHandle }
