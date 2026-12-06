"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

function isNextRedirectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest: unknown }).digest === "string" &&
    (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
  );
}

function safeRedirectTarget(callbackUrl?: string): string {
  if (
    typeof callbackUrl === "string" &&
    callbackUrl.startsWith("/") &&
    !callbackUrl.startsWith("//") &&
    !callbackUrl.startsWith("/\\") &&
    callbackUrl !== "/login" &&
    !callbackUrl.startsWith("/login?") &&
    !callbackUrl.startsWith("/login/")
  ) {
    return callbackUrl === "/" ? "/dashboard" : callbackUrl;
  }
  return "/dashboard";
}

export async function signInWithCredentials(input: {
  email: string;
  password: string;
  callbackUrl?: string;
}): Promise<{ ok: false; error: string } | undefined> {
  const email = typeof input?.email === "string" ? input.email.trim() : "";
  const password = typeof input?.password === "string" ? input.password : "";

  if (!email || !password) {
    return { ok: false, error: "Enter both email and password." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: safeRedirectTarget(input?.callbackUrl),
    });
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return { ok: false, error: "Invalid email or password." };
      }
      return { ok: false, error: "Unable to sign in. Please try again." };
    }
    console.error(error);
    return { ok: false, error: "Unable to sign in. Please try again." };
  }
}

export async function signInAsDemo(): Promise<
  { ok: false; error: string } | undefined
> {
  try {
    await signIn("demo", {
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }
    if (!(error instanceof AuthError)) {
      console.error(error);
    }
    return {
      ok: false,
      error: "Unable to launch demo workspace. Please try again.",
    };
  }
}

export async function signOutUser(): Promise<
  { ok: false; error: string } | undefined
> {
  try {
    await signOut({ redirectTo: "/login" });
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }
    console.error(error);
    return { ok: false, error: "Unable to sign out. Please try again." };
  }
}
