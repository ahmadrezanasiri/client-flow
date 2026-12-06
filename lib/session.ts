import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "./prisma";

export interface AuthenticatedUser {
  id: string;
  name: string | null;
  email: string;
}

async function fetchSessionUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return null;

  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true },
  });
}

export const getSessionUser = cache(fetchSessionUser);

export async function requireSessionUser(): Promise<AuthenticatedUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireActionUser(): Promise<AuthenticatedUser | null> {
  return fetchSessionUser();
}
