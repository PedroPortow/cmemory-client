import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from "react"
import Editor, { type Monaco } from "@monaco-editor/react"
import type { editor } from "monaco-editor"
import { Panel } from "~/components/ui/panel"
import OneDarkPro from "~/theme/onedarkpro.json"

const SAMPLE = `#include <stdio.h>
#include <stdlib.h>

struct Aluno {
    char nome[50];
    int *notas;
    int quantidade;
    int *bonus;
    int *meta;
};

// Globais e estaticas existem durante toda a execucao.
int meta_aprovacao = 7;
static int alunos_ativos = 0;
int *meta_global = &meta_aprovacao; // global -> global
struct Aluno *aluno_global = NULL; // global -> heap
static int *bonus_global = NULL;   // estatica -> stack

struct Aluno *criar_aluno(const char *nome, int quantidade) {
    if (quantidade <= 0) return NULL;

    struct Aluno *aluno = malloc(sizeof *aluno);
    if (aluno == NULL) return NULL;

    aluno->notas = calloc(quantidade, sizeof *aluno->notas);
    if (aluno->notas == NULL) {
        free(aluno);
        return NULL;
    }

    snprintf(aluno->nome, sizeof aluno->nome, "%s", nome);
    aluno->quantidade = quantidade;
    aluno->bonus = NULL;
    aluno->meta = &meta_aprovacao; // heap -> global
    alunos_ativos++;
    return aluno;
}

double calcular_media(const struct Aluno *aluno) {
    int soma = 0;
    for (int i = 0; i < aluno->quantidade; i++) {
        soma += aluno->notas[i];
    }
    return (double)soma / aluno->quantidade;
}

void imprimir_aluno(const struct Aluno *aluno) {
    // Mantem o valor entre chamadas, mesmo tendo escopo local.
    static int chamadas = 0;
    chamadas++;
    printf("Consulta %d (alunos ativos: %d)\\n", chamadas, alunos_ativos);
    printf("Nome: %s\\nNotas: ", aluno->nome);
    for (int i = 0; i < aluno->quantidade; i++) {
        printf("%d ", aluno->notas[i]);
    }
    double media = calcular_media(aluno);
    printf("\\nMedia: %.2f\\n", media);
    printf("Meta: %d | Bonus: %d\\n", *aluno->meta, *aluno->bonus);
}

void liberar_aluno(struct Aluno *aluno) {
    if (aluno == NULL) return;
    free(aluno->notas);
    free(aluno);
    alunos_ativos--;
}

int main(void) {
    int bonus = 1;
    int *bonus_local = &bonus;          // stack -> stack
    int *meta_local = &meta_aprovacao;  // stack -> global
    static int consultas = 2;
    int *consultas_local = &consultas;  // stack -> estatica local

    // aluno aponta para a heap; aluno->notas liga dois blocos da heap.
    struct Aluno *aluno = criar_aluno("Carlos", 3);
    if (aluno == NULL) {
        printf("Nao foi possivel criar o aluno.\\n");
        return EXIT_FAILURE;
    }

    aluno_global = aluno;
    bonus_global = &bonus;
    aluno->bonus = &bonus; // heap -> stack (bonus vive ate o fim de main)

    aluno->notas[0] = 8;
    aluno->notas[1] = 7;
    aluno->notas[2] = 9;
    printf("Meta global: %d | Meta local: %d\\n", *meta_global, *meta_local);
    imprimir_aluno(aluno);

    *bonus_local = 2;
    if (*consultas_local > 1) {
        imprimir_aluno(aluno_global); // chamadas agora vale 2
    }

    // Remove as referencias antes de liberar a heap e sair de main.
    aluno->bonus = NULL;
    bonus_global = NULL;
    aluno_global = NULL;
    liberar_aluno(aluno);
    aluno = NULL;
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

  const setTheme = useCallback((monaco: Monaco) => {
    monaco.editor.defineTheme("OneDarkPro", {
      base: "vs-dark",
      inherit: true,
      ...OneDarkPro,
    })
  }, [])

  return (
    <Panel className="h-full">
      <Editor
        height="100%"
        defaultLanguage="c"
        theme="OneDarkPro"
        beforeMount={setTheme}
        defaultValue={SAMPLE}
        onMount={setInstance}
        onChange={onChange}
        options={{ readOnly, ...DEFAULT_OPTIONS }}
      />
    </Panel>
  )
})

export { EditorPanel, type EditorHandle }
