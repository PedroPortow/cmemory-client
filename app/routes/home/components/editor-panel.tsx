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

const SAMPLE = `#include <stdlib.h>

typedef struct Node {
    int val;
    struct Node *next;
} Node;

Node *push(Node *head, int v) {
    Node *n = malloc(sizeof(Node));
    n->val  = v;
    n->next = head;
    return n;
}

int main(void) {
    Node *head = NULL;
    head = push(head, 10);
    head = push(head, 20);
    head = push(head, 30);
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

const theme = EditorView.theme({
  "&": {
    backgroundColor: "transparent",
    height: "100%",
    fontSize: "13px",
  },
  ".cm-content": { fontFamily: "var(--font-mono)" },
  ".cm-gutters": {
    backgroundColor: "transparent",
    border: "none",
  },
  ".cm-exec-line": {
    backgroundColor: "color-mix(in oklch, var(--primary) 10%, transparent)",
    boxShadow: "inset 2px 0 0 var(--primary)",
  },
});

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
