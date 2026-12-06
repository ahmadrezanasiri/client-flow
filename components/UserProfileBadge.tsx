import { DEMO_USER_EMAIL } from "@/lib/demo";
import { getInitials } from "@/lib/format";
import { getSessionUser } from "@/lib/session";

export function UserProfileBadgeFallback() {
  return (
    <div
      aria-hidden="true"
      className="h-9 w-28 animate-pulse rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/70"
    />
  );
}

export async function UserProfileBadge() {
  const user = await getSessionUser();
  if (!user) return null;

  const isDemo = user.email === DEMO_USER_EMAIL;
  const displayName = user.name || user.email.split("@")[0] || "Account";
  const initials = getInitials(displayName, "CF");

  return (
    <div className="flex items-center gap-2.5">
      {isDemo && (
        <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 sm:inline-flex dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
          Demo Mode
        </span>
      )}

      <div className="flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-900 text-[11px] font-semibold text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950">
          {initials}
        </span>
        <div className="hidden text-left leading-tight md:block">
          <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
            {displayName}
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {user.email}
          </p>
        </div>
      </div>
    </div>
  );
}
