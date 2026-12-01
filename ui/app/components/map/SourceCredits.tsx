import { useEffect } from "react";
import type { Control } from "leaflet";

export function SourceCredits({ control, credit }: { control: Control.Attribution | null; credit: string }) {
  useEffect(() => {
    if (!control || !credit) return;
    control.addAttribution(credit);
    return () => {
      control.removeAttribution(credit);
    };
  }, [control, credit]);
  return null;
}
