import type { PlaceCategory } from "@public-resource-map/shared";
import { CategoryIcon, catVar, categoryColor } from "~/lib/categories";
import { cn } from "~/lib/utils";

export function CategoryBadge({
  category,
  label,
  className,
}: {
  category: PlaceCategory;
  label: string;
  className?: string;
}) {
  const color = categoryColor(category);
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 md:h-7",
        "text-meta font-semibold text-fg",
        "hue-edge bg-surface",
        className,
      )}
      style={catVar(color)}
    >
      <span className="inline-flex text-(--cat)">
        <CategoryIcon category={category} size={14} strokeWidth={2.2} />
      </span>
      {label}
    </span>
  );
}
