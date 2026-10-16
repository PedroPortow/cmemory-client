import { forwardRef, useEffect, useImperativeHandle, useState } from "react"
import Editor from "@monaco-editor/react"
import type { editor } from "monaco-editor"
import { Panel } from "~/components/ui/panel"
import { useEditorTheme } from "./hooks/useEditorTheme"

const SAMPLE = `#include <stdio.h>
#include <stdlib.h>

// Lista ligada: cada no vive na heap e aponta pro proximo.

typedef struct No {
    int valor;
    struct No *prox;
} No;

No *criar_no(int valor) {
    No *no = malloc(sizeof(No));
    no->valor = valor;
    no->prox = NULL;
    return no; // o frame de criar_no some, o bloco na heap fica
}

// No** porque a funcao precisa alterar o "lista" que mora no frame de main
void inserir_inicio(No **inicio, int valor) {
    No *novo = criar_no(valor);
    novo->prox = *inicio;
    *inicio = novo;
}

void imprimir(No *atual) {
    while (atual != NULL) {
        printf("%d -> ", atual->valor);
        atual = atual->prox;
    }
    printf("NULL\\n");
}

void liberar(No *atual) {
    while (atual != NULL) {
        No *prox = atual->prox; // guarda antes do free, depois e tarde
        free(atual);
        atual = prox;
    }
}

int main(void) {
    No *lista = NULL;

    for (int i = 1; i <= 3; i++) {
        inserir_inicio(&lista, i * 10);
    }

    imprimir(lista);
    liberar(lista);
    // aqui lista ainda aponta pro bloco liberado (ponteiro pendente)
    lista = NULL;
    return EXIT_SUCCESS;
}
`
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
        height="100%"
        defaultLanguage="c"
        theme={theme}
        beforeMount={defineTheme}
        defaultValue={SAMPLE}
        onMount={setInstance}
        onChange={onChange}
        options={{ readOnly, ...DEFAULT_OPTIONS }}
      />
    </Panel>
  )
})

export { EditorPanel, type EditorHandle }
