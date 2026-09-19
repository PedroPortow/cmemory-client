import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { basicSetup } from "codemirror";
import { cpp } from "@codemirror/lang-cpp";
import {
  Compartment,
  EditorState,
  StateEffect,
  StateField,
} from "@codemirror/state";
import {
  Decoration,
  EditorView,
  keymap,
  type DecorationSet,
} from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import {
  HighlightStyle,
  indentUnit,
  syntaxHighlighting,
} from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { Panel } from "~/components/ui/panel";

const SAMPLE = `#include <stdio.h>
#include <stdlib.h>

struct Aluno {
    char nome[50];
    int *notas;
    int quantidade;
};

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
    printf("Nome: %s\\nNotas: ", aluno->nome);
    for (int i = 0; i < aluno->quantidade; i++) {
        printf("%d ", aluno->notas[i]);
    }
    double media = calcular_media(aluno);
    printf("\\nMedia: %.2f\\n", media);
}

void liberar_aluno(struct Aluno *aluno) {
    if (aluno == NULL) return;
    free(aluno->notas);
    free(aluno);
}

int main(void) {
    struct Aluno *aluno = criar_aluno("Carlos", 3);
    if (aluno == NULL) {
        printf("Nao foi possivel criar o aluno.\\n");
        return EXIT_FAILURE;
    }

    aluno->notas[0] = 8;
    aluno->notas[1] = 7;
    aluno->notas[2] = 9;
    imprimir_aluno(aluno);

    liberar_aluno(aluno);
    aluno = NULL;
    return EXIT_SUCCESS;
}
`;

const setExecLine = StateEffect.define<number | null>();

const execLineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes);

    for (const e of tr.effects) {
      if (e.is(setExecLine)) {
        if (e.value === null || e.value < 1 || e.value > tr.state.doc.lines) {
          deco = Decoration.none;
        } else {
          const line = tr.state.doc.line(e.value);
          deco = Decoration.set([
            Decoration.line({ class: "cm-exec-line" }).range(line.from),
          ]);
        }
      }
    }
    return deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

const highlight = HighlightStyle.define([
  { tag: [t.comment], color: "#5c6675", fontStyle: "italic" },
  { tag: [t.keyword, t.controlKeyword, t.modifier], color: "#c792ea" },
  { tag: [t.typeName, t.standard(t.typeName)], color: "#4cc9d9" },
  { tag: [t.string, t.character], color: "#a3d977" },
  { tag: [t.number, t.bool, t.null], color: "#f0a53c" },
  { tag: [t.function(t.variableName), t.macroName], color: "#82aaff" },
  { tag: [t.processingInstruction], color: "#c792ea" },
  { tag: [t.operator, t.punctuation, t.separator], color: "#8b93a3" },
  { tag: [t.propertyName, t.definition(t.variableName)], color: "#e6e9ef" },
]);

const theme = EditorView.theme(
  {
    "&": {
      backgroundColor: "transparent",
      height: "100%",
      fontSize: "13px",
      color: "var(--foreground)",
    },
    "&.cm-focused": { outline: "none" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--foreground)" },
    ".cm-content": { fontFamily: "var(--font-mono)", padding: "8px 0" },
    ".cm-gutters": {
      backgroundColor: "transparent",
      border: "none",
      color: "var(--muted-foreground)",
    },
    ".cm-activeLine": { backgroundColor: "transparent" },
    ".cm-activeLineGutter": {
      backgroundColor: "transparent",
      color: "var(--foreground)",
    },
    ".cm-exec-line": {
      backgroundColor: "color-mix(in oklch, var(--primary) 14%, transparent)",
      boxShadow: "inset 2px 0 0 var(--primary)",
    },
  },
  { dark: true },
);

const readOnlyCompartment = new Compartment();

export interface EditorHandle {
  getSource(): string;
}

interface Props {
  line: number | null;
  readOnly: boolean;
  onChange: () => void;
}

export const EditorPanel = forwardRef<EditorHandle, Props>(function EditorPanel(
  { line, readOnly, onChange },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  useImperativeHandle(ref, () => ({
    getSource: () => viewRef.current?.state.doc.toString() ?? "",
  }));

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
            if (update.docChanged) onChangeRef.current();
          }),
          readOnlyCompartment.of(EditorState.readOnly.of(false)),
        ],
      }),
    });

    viewRef.current = view;

    return () => view.destroy();
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    const effects: StateEffect<unknown>[] = [setExecLine.of(line)];

    if (line !== null && line >= 1 && line <= view.state.doc.lines) {
      effects.push(
        EditorView.scrollIntoView(view.state.doc.line(line).from, {
          y: "center",
        }),
      );
    }

    view.dispatch({ effects });
  }, [line]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: readOnlyCompartment.reconfigure(
        EditorState.readOnly.of(readOnly),
      ),
    });
  }, [readOnly]);

  return (
    <Panel className="h-full">
      <div ref={containerRef} className="h-full overflow-auto" />
    </Panel>
  );
});
