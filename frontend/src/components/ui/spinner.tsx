import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

function Spinner({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn("inline-flex size-4 items-center justify-center", className)}
      {...props}
    >
      <Loader2 className="size-full animate-spin" />
    </span>
  );
}

export { Spinner };
