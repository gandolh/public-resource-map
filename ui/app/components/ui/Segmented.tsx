import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { cn } from "~/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string> {
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  label: string;
  className?: string;
  look?: "pill" | "compact";
  size?: "sm" | "md";
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
  look = "pill",
  size = "md",
}: SegmentedProps<T>) {
  const compact = look === "compact";
  return (
    <RadioGroup<T>
      aria-label={label}
      value={value}
      onValueChange={onChange}
      className={cn(
        "inline-flex w-fit items-center gap-0.5 border border-line-strong bg-surface-2",
        compact ? "rounded-lg p-px md:p-0.5" : "rounded-[10px] p-[3px]",
        className,
      )}
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          className={cn(
            "cursor-pointer font-medium select-none",
            "transition-[background-color,color] duration-(--dur-1) ease-out-fast",
            compact
              ? "h-11 min-w-11 rounded-md px-2 text-meta font-semibold uppercase md:h-[30px] md:min-w-9"
              : cn("rounded-[7px]", size === "sm" ? "h-9 px-3 text-ui" : "h-11 px-3.5 text-body md:h-8"),
            "inline-flex items-center justify-center",
            "data-checked:bg-accent data-checked:text-fg-on-accent",
            !compact && "data-checked:shadow-e1",
            "data-unchecked:hover:bg-surface-3 data-unchecked:hover:text-fg",
            "data-unchecked:text-fg-muted",
          )}
        >
          {option.label}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
