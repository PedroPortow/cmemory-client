import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { basicSetup } from "codemirror";
import { cpp } from "@codemirror/lang-cpp";
import {
  Compartment,
  EditorState,
  StateEffect,
  StateField,
} from "@codemirror/state";
import { Decoration, EditorView, type DecorationSet } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

const SAMPLE = `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define CAP 4

typedef struct Node {
    int val;
    struct Node *next;
} Node;

typedef struct {
    char  *label;
    int    len;
    Node  *head;
} List;

int total = 0;

Node *push(Node *head, int v) {
    Node *n = malloc(sizeof(Node));
    n->val  = v;
    n->next = head;
    total  += v;
    return n;
}

int sum_rec(Node *n) {
    if (n == NULL) return 0;
    return n->val + sum_rec(n->next);
}

void fill(int *arr, int len) {
    for (int i = 0; i < len; i++)
        arr[i] = (i + 1) * (i + 1);
}

int main(void) {
    int stack_arr[CAP];
    fill(stack_arr, CAP);

    int  x   = 42;
    int *ptr = &x;
    int **pp = &ptr;
    *ptr = **pp + 1;

    List list;
    list.label = malloc(16);
    strcpy(list.label, "minha lista");
    list.head = NULL;
    list.len  = 0;

    for (int i = 0; i < CAP; i++) {
        list.head = push(list.head, stack_arr[i]);
        list.len++;
    }

    int *heap_arr = malloc(CAP * sizeof(int));
    for (int i = 0; i < CAP; i++)
        heap_arr[i] = stack_arr[i] * 2;

    printf("%s: %d itens\\n", list.label, list.len);
    printf("soma=%d total=%d x=%d\\n", sum_rec(list.head), total, x);

    Node *cur = list.head;
    while (cur != NULL) {
        Node *next = cur->next;
        free(cur);
        cur = next;
    }
    free(heap_arr);
    free(list.label);
    return 0;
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

// defaultHighlightStyle do basicSetup e feito pra fundo claro; ilegivel na Ardosia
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
}

export const EditorPanel = forwardRef<EditorHandle, Props>(function EditorPanel(
  { line, readOnly },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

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
          theme,
          execLineField,
          readOnlyCompartment.of(EditorState.readOnly.of(false)),
        ],
      }),
    });

    viewRef.current = view;

    return () => view.destroy();
  }, []);

  useEffect(() => {
    viewRef.current?.dispatch({ effects: setExecLine.of(line) });
  }, [line]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: readOnlyCompartment.reconfigure(
        EditorState.readOnly.of(readOnly),
      ),
    });
  }, [readOnly]);

  return <div ref={containerRef} className="h-full overflow-auto" />;
});
