"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { signInAsDemo, signInWithCredentials } from "@/app/auth-actions";
import { FormError } from "./FormParts";

export function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? undefined;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [demoPending, startDemoTransition] = useTransition();

  const isBusy = pending || demoPending;

  function handleDemoLogin() {
    setError(null);
    toast.success("Launching Demo Mode", {
      id: "demo-login",
      description: "Signing in as demo@clientflow.app...",
      duration: 3000,
    });
    startDemoTransition(async () => {
      try {
        const result = await signInAsDemo();
        if (result && !result.ok) {
          setError(result.error);
          toast.error(result.error, { id: "demo-login" });
        }
      } catch {
        const message = "Unable to launch demo workspace. Please try again.";
        setError(message);
        toast.error(message, { id: "demo-login" });
      }
    });
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      try {
        const result = await signInWithCredentials({
          email,
          password,
          callbackUrl,
        });
        if (result && !result.ok) {
          setError(result.error);
          toast.error(result.error);
        }
      } catch {
        const message = "Unable to sign in. Please try again.";
        setError(message);
        toast.error(message);
      }
    });
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-6 flex flex-col items-center text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-950 text-zinc-50 shadow-xs dark:border-zinc-800 dark:bg-zinc-100 dark:text-zinc-950">
          <Layers className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Sign in to ClientFlow
        </h1>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Access your isolated client workspace or explore Demo Mode instantly
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/75">
        <FormError message={error} className="mb-4" />

        <div className="space-y-2">
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={isBusy}
            className="group flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:opacity-60 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {demoPending
                ? "Launching demo workspace..."
                : "Try Live Demo (No Sign-up)"}
            </span>
            {!demoPending && (
              <ArrowRight
                className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            )}
          </button>
          <p className="text-center text-[11px] text-zinc-500 dark:text-zinc-400">
            Instant 1-click access as{" "}
            <span className="font-mono text-zinc-700 dark:text-zinc-300">
              demo@clientflow.app
            </span>{" "}
            with sample clients &amp; projects
          </p>
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            or sign in with email
          </span>
          <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Email address
            </span>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                aria-hidden="true"
              />
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                disabled={isBusy}
                required
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pr-3 pl-9 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600"
              />
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Password
            </span>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                aria-hidden="true"
              />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isBusy}
                required
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pr-9 pl-9 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isBusy}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={isBusy}
            className="w-full rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-medium text-zinc-50 transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {pending ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
