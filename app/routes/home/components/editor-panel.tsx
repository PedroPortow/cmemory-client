import { forwardRef, useEffect, useImperativeHandle, useRef } from "react"
import { basicSetup } from "codemirror"
import { cpp } from "@codemirror/lang-cpp"
import { Compartment, EditorState, StateEffect, StateField } from "@codemirror/state"
import { Decoration, EditorView, keymap, type DecorationSet } from "@codemirror/view"
import { indentWithTab } from "@codemirror/commands"
import { HighlightStyle, indentUnit, syntaxHighlighting } from "@codemirror/language"
import { tags as t } from "@lezer/highlight"
import { Panel } from "~/components/ui/panel"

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

const setExecLine = StateEffect.define<number | null>()

const execLineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes)

    for (const e of tr.effects) {
      if (e.is(setExecLine)) {
        if (e.value === null || e.value < 1 || e.value > tr.state.doc.lines) {
          deco = Decoration.none
        } else {
          const line = tr.state.doc.line(e.value)
          deco = Decoration.set([Decoration.line({ class: "cm-exec-line" }).range(line.from)])
        }
      }
    }
    return deco
  },
  provide: (f) => EditorView.decorations.from(f),
})

const highlight = HighlightStyle.define([
  { tag: [t.comment], color: "var(--syntax-comment)", fontStyle: "italic" },
  { tag: [t.keyword, t.controlKeyword, t.modifier], color: "var(--syntax-keyword)" },
  { tag: [t.typeName, t.standard(t.typeName)], color: "var(--syntax-type)" },
  { tag: [t.string, t.character], color: "var(--syntax-string)" },
  { tag: [t.number, t.bool, t.null], color: "var(--syntax-number)" },
  { tag: [t.function(t.variableName), t.macroName], color: "var(--syntax-function)" },
  { tag: [t.processingInstruction], color: "var(--syntax-keyword)" },
  { tag: [t.operator, t.punctuation, t.separator], color: "var(--syntax-operator)" },
  { tag: [t.propertyName, t.definition(t.variableName)], color: "var(--syntax-variable)" },
])

const theme = EditorView.theme(
  {
    "&": {
      backgroundColor: "var(--editor)",
      height: "100%",
      fontSize: "13px",
      color: "var(--editor-foreground)",
    },
    "&.cm-focused": { outline: "none" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--editor-foreground)" },
    ".cm-content": { fontFamily: "var(--font-mono)", padding: "8px 0" },
    ".cm-gutters": {
      backgroundColor: "transparent",
      border: "none",
      color: "var(--editor-gutter)",
    },
    ".cm-activeLine": { backgroundColor: "transparent" },
    ".cm-activeLineGutter": {
      backgroundColor: "transparent",
      color: "var(--editor-foreground)",
    },
    ".cm-exec-line": {
      backgroundColor: "color-mix(in oklch, var(--editor-exec) 14%, transparent)",
      boxShadow: "inset 2px 0 0 var(--editor-exec)",
    },
  },
  { dark: true },
)

const readOnlyCompartment = new Compartment()

export interface EditorHandle {
  getSource(): string
}

interface Props {
  line: number | null
  readOnly: boolean
  onChange: () => void
}

export const EditorPanel = forwardRef<EditorHandle, Props>(function EditorPanel(
  { line, readOnly, onChange },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useImperativeHandle(ref, () => ({
    getSource: () => viewRef.current?.state.doc.toString() ?? "",
  }))

  useEffect(() => {
    const view = new EditorView({
      parent: containerRef.current!,
      state: EditorState.create({
        doc: SAMPLE,
        extensions: [
          syntaxHighlighting(highlight),
          basicSetup,
          cpp(),
          indentUnit.of("    "),
          keymap.of([indentWithTab]),
          theme,
          execLineField,
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChangeRef.current()
          }),
          readOnlyCompartment.of(EditorState.readOnly.of(false)),
        ],
      }),
    })

    viewRef.current = view

    return () => view.destroy()
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return

    const effects: StateEffect<unknown>[] = [setExecLine.of(line)]

    if (line !== null && line >= 1 && line <= view.state.doc.lines) {
      effects.push(
        EditorView.scrollIntoView(view.state.doc.line(line).from, {
          y: "center",
        }),
      )
    }

    view.dispatch({ effects })
  }, [line])

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: readOnlyCompartment.reconfigure(EditorState.readOnly.of(readOnly)),
    })
  }, [readOnly])

  return (
    <Panel className="h-full">
      <div ref={containerRef} className="h-full overflow-auto" />
    </Panel>
  )
})
