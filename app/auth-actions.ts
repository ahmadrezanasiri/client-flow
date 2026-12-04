"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

function safeRedirectTarget(callbackUrl?: string): string {
  if (
    typeof callbackUrl === "string" &&
    callbackUrl.startsWith("/") &&
    !callbackUrl.startsWith("//") &&
    callbackUrl !== "/login"
  ) {
    return callbackUrl;
  }
  return "/";
}

export async function signInWithCredentials(input: {
  email: string;
  password: string;
  callbackUrl?: string;
}): Promise<{ ok: false; error: string } | undefined> {
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (!email || !password) {
    return { ok: false, error: "Enter both email and password." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: safeRedirectTarget(input.callbackUrl),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return { ok: false, error: "Invalid email or password." };
      }
      return { ok: false, error: "Unable to sign in. Please try again." };
    }
    throw error;
  }
}

export async function signOutUser() {
  await signOut({ redirectTo: "/login" });
}
