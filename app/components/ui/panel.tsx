import * as React from "react"

import { cn } from "~/lib/utils"

function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section data-slot="panel" className={cn("overflow-hidden rounded-lg border bg-card shadow-xl shadow-black/50", className)} {...props} />
  )
}

export { Panel }
