import type { Variable as Var } from "~/lib/protocol";
import Variable from "./variable";

export default function ArrayElements({ elements }: { elements: Var[] }) {
  return (
    <div className="nowheel min-w-0 overflow-x-auto rounded border border-border/60">
      <div className="flex divide-x divide-border/60 no-scrollbar">
        {elements.map((element, index) => (
          <div key={element.name} className="min-w-20 shrink-0">
            <Variable
              variable={element}
              label={`[${index}]`}
              showType={false}
              showAdress={false}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
