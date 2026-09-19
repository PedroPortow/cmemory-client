import * as React from "react";

import { cn } from "~/lib/utils";

function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="panel"
      className={cn("overflow-hidden border", className)}
      {...props}
    />
  );
}

export { Panel };
