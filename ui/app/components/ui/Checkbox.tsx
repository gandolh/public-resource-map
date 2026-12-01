import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "~/lib/utils";

export interface CheckboxProps extends Omit<ComponentProps<typeof BaseCheckbox.Root>, "className" | "children"> {
  label?: ReactNode;
  className?: string;
}

export function Checkbox({ label, className, ...props }: CheckboxProps) {
  const box = (
    <BaseCheckbox.Root
      {...props}
      className={cn(
        "grid size-4 shrink-0 cursor-pointer place-items-center rounded-xs border border-fg-faint bg-surface text-fg-on-accent",
        "transition-colors duration-(--dur-1) ease-out-fast",
        "data-checked:border-accent data-checked:bg-accent",
        "data-disabled:cursor-default data-disabled:opacity-60",
        label ? undefined : className,
      )}
    >
      <BaseCheckbox.Indicator className="grid place-items-center">
        <Check size={12} strokeWidth={3} aria-hidden="true" />
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
  if (!label) return box;
  return (
    <label className={cn("inline-flex items-center gap-1.5", className)}>
      {box}
      {label}
    </label>
  );
}
