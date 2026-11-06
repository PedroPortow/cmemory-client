import { Fragment } from "react/jsx-runtime"
import Variable from "./variable/variable"
import type { Variable as VariableT } from "~/lib/protocol"
import { cn } from "~/lib/utils"
import { Separator } from "~/components/ui/separator"

function VariableList({
  variables,
  className,
}: {
  variables: { variable: VariableT; tag?: string }[]
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-4 py-2 px-3 bg-background/60", className)}>
      {variables.length ? (
        // variables.map(({ variable, tag }, index) => (
        //   <Fragment key={variable.name}>
        //     <Variable variable={variable} tag={tag} />
        //     {/*{index < variables.length - 1 && <Separator />}*/}
        //   </Fragment>
        // ))
        variables.map(({ variable, tag }) => (
          <Fragment key={variable.name}>
            <Variable variable={variable} tag={tag} />
            {/*{index < variables.length - 1 && <Separator />}*/}
          </Fragment>
        ))
      ) : (
        <p className="px-1 py-0.5 text-[11px] text-muted-foreground">sem variáveis</p>
      )}
    </div>
  )
}

export { VariableList }
