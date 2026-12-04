import { timingSafeEqual } from "node:crypto";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

const DEFAULT_ADMIN_EMAIL = "admin@clientflow.dev";
const DEFAULT_ADMIN_PASSWORD = "admin1234";

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize(credentials) {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) return null;

        const adminEmail = (
          process.env.ADMIN_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL
        ).toLowerCase();
        const adminPassword =
          process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;

        const emailMatches = safeCompare(email, adminEmail);
        const passwordMatches = safeCompare(password, adminPassword);

        if (!emailMatches || !passwordMatches) return null;

        return {
          id: "admin",
          name: "Alex Kim",
          email: adminEmail,
        };
      },
    }),
  ],
});
