import { useEffect } from "react";
import { notify } from "~/components/ui/toast";
import { useI18n } from "~/lib/i18n";
import { useAppStore } from "~/stores/appStore";

export function NoticeToast() {
  const { t } = useI18n();
  const notice = useAppStore((s) => s.notice);
  const dismiss = useAppStore((s) => s.dismissNotice);

  useEffect(() => {
    if (!notice) return;
    notify({ title: t("area.cleared") });
    dismiss();
  }, [notice, dismiss, t]);

  return null;
}
