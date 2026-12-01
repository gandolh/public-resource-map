import { useI18n, type Lang } from "~/lib/i18n";
import { Segmented } from "~/components/ui/Segmented";

const OPTIONS: { value: Lang; label: string }[] = [
  { value: "ro", label: "ro" },
  { value: "en", label: "en" },
];

export function LangToggle() {
  const { lang, setLang, t } = useI18n();
  return <Segmented look="compact" value={lang} options={OPTIONS} onChange={setLang} label={t("lang.toggle")} />;
}
