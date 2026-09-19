import type { Variable as Var } from "~/lib/protocol";
import ArrayElements from "./array-elements";
import StructFields from "./struct-fields";

interface VariableProps {
  variable: Var;
  tag?: string;
  label?: string;
  showAdress?: boolean;
  showName?: boolean;
  showType?: boolean;
}

function Variable({
  variable,
  tag,
  label,
  showAdress = true,
  showName = true,
  showType = true,
}: VariableProps) {
  return (
    <div className="min-w-0 p-2">
      <div className="flex items-baseline gap-2">
        {showName && (
          <span className="shrink-0 font-mono text-[13px] font-medium">
            {label ?? variable.name}
          </span>
        )}
        {tag && (
          <span className="shrink-0 rounded bg-muted px-1 font-mono text-[9px] text-muted-foreground">
            {tag}
          </span>
        )}
        {showType && (
          <span className="truncate font-mono text-[11px] text-muted-foreground">
            {variable.type}
          </span>
        )}
        {showAdress && (
          <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground/60">
            {variable.address}
          </span>
        )}
      </div>
      <div className="mt-1 min-w-0">
        {variable.kind === "struct" ? (
          <StructFields fields={variable.fields ?? []} />
        ) : variable.kind === "array" ? (
          <ArrayElements elements={variable.fields ?? []} />
        ) : (
          <span
            title={variable.value}
            className="block truncate font-mono text-[13px]"
          >
            {variable.value}
          </span>
        )}
      </div>
    </div>
  );
}

export default Variable;
