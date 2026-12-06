import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import authConfig from "./auth.config";
import {
  DEMO_USER_EMAIL,
  ensureAdminUser,
  ensureDemoUser,
  getAdminCredentials,
  getDemoPassword,
} from "./lib/demo";
import { safeStringEqual, verifyPassword } from "./lib/password";
import { prisma } from "./lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) return null;

        const existingUser = await prisma.user.findUnique({
          where: { email },
          select: { id: true, name: true, email: true, passwordHash: true },
        });

        if (existingUser?.passwordHash) {
          if (verifyPassword(password, existingUser.passwordHash)) {
            return {
              id: existingUser.id,
              name: existingUser.name,
              email: existingUser.email,
            };
          }
          return null;
        }

        const { email: adminEmail, password: adminPassword } =
          getAdminCredentials();

        if (
          safeStringEqual(email, adminEmail) &&
          safeStringEqual(password, adminPassword)
        ) {
          const adminUser = await ensureAdminUser();
          return {
            id: adminUser.id,
            name: adminUser.name,
            email: adminUser.email,
          };
        }

        const demoPassword = getDemoPassword();
        if (
          safeStringEqual(email, DEMO_USER_EMAIL) &&
          safeStringEqual(password, demoPassword)
        ) {
          const demoUser = await ensureDemoUser();
          return {
            id: demoUser.id,
            name: demoUser.name,
            email: demoUser.email,
          };
        }

        return null;
      },
    }),
    Credentials({
      id: "demo",
      name: "Demo Mode",
      credentials: {},
      async authorize() {
        const demoUser = await ensureDemoUser();
        return {
          id: demoUser.id,
          name: demoUser.name,
          email: demoUser.email,
        };
      },
    }),
  ],
});
