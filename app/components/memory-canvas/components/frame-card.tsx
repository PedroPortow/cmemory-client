import { Fragment } from "react";
import type { Node, NodeProps } from "@xyflow/react";
import type { Frame } from "~/lib/protocol";
import { Separator } from "~/components/ui/separator";
import CanvasCard from "./canvas-card";
import Variable from "../variable";

export type FrameNode = Node<{ frame: Frame; active: boolean }, "frame">;

export function FrameCard({ data }: NodeProps<FrameNode>) {
  const { frame, active } = data;

  const args = frame.args ?? [];
  const locals = frame.locals ?? [];
  const signature = args.map((a) => `${a.type} ${a.name}`).join(", ");

  const variables = [
    ...args.map((variable) => ({ variable, _is_arg: true })),
    ...locals.map((variable) => ({ variable, _is_arg: false })),
  ];

  console.log({ variables });

  return (
    <CanvasCard
      className={
        active ? "border-primary/40 ring-1 ring-primary/15" : "opacity-70"
      }
    >
      <div className="flex items-baseline gap-2 border-b border-border/60 px-2.5 py-2">
        {active && (
          <span className="size-1.5 shrink-0 translate-y-px rounded-full bg-primary" />
        )}
        <span className="font-mono text-[13px] font-semibold">
          {frame.function}
        </span>
        <span className="truncate font-mono text-[11px] text-muted-foreground">
          ({signature})
        </span>
        {/*{active && (
          <span className="ml-auto shrink-0 font-mono text-[11px] text-primary">
            {frame.line}
          </span>
        )}*/}
      </div>
      <div className="flex flex-col gap-1.5 p-2 bg-background/60">
        {variables.length ? (
          variables.map(({ variable, _is_arg }, index) => (
            <Fragment key={variable.name}>
              <Variable variable={variable} tag={_is_arg ? "arg" : undefined} />
              {index < variables.length - 1 && <Separator />}
            </Fragment>
          ))
        ) : (
          <p className="px-1 py-0.5 text-[11px] text-muted-foreground">
            sem variáveis
          </p>
        )}
      </div>
    </CanvasCard>
  );
}
