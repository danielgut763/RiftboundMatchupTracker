import type { SyncStatus } from "./useCloud";
import type { OAuthProvider } from "./supabase";
import { t, useLang } from "./i18n";

interface Props {
  enabled: boolean;
  email: string | null;
  status: SyncStatus;
  error: string | null;
  onSignIn: (p: OAuthProvider) => void;
  onSignOut: () => void;
  onDelete: () => void;
  onRetry: () => void;
}

const LABEL = {
  guest: "account.local",
  loading: "account.loading",
  saving: "account.saving",
  saved: "account.saved",
  error: "account.error",
} as const satisfies Record<SyncStatus, string>;

export function AccountBar({ enabled, email, status, error, onSignIn, onSignOut, onDelete, onRetry }: Props) {
  useLang();
  if (!enabled) return <span className="muted">{t("account.local")}</span>;
  if (!email)
    return (
      <>
        <span className="muted">{t("account.local")}</span>
        <button onClick={() => onSignIn("google")}>{t("account.google")}</button>
        <button onClick={() => onSignIn("discord")}>{t("account.discord")}</button>
      </>
    );
  return (
    <>
      <span className={status === "error" ? "bad" : "muted"} title={error ?? undefined}>
        {t(LABEL[status])}
      </span>
      {status === "error" && <button onClick={onRetry}>{t("account.retry")}</button>}
      <span className="muted account-email" title={email}>
        {email}
      </span>
      <button onClick={onSignOut}>{t("account.signOut")}</button>
      <button
        className="danger"
        onClick={() => {
          if (confirm(t("account.deleteConfirm"))) onDelete();
        }}
      >
        {t("account.delete")}
      </button>
    </>
  );
}
