import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { AppShell } from "@/components/AppShell";
import { CommandPaletteLoader } from "@/components/CommandPaletteLoader";
import {
  UserProfileBadge,
  UserProfileBadgeFallback,
} from "@/components/UserProfileBadge";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ClientFlow — Client & Project Management",
  description:
    "Modern SaaS dashboard for tracking clients, deliverables, budgets, and invoices.",
};

function AppShellFallback() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50" />
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-zinc-50 text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-50">
        <Suspense fallback={<AppShellFallback />}>
          <AppShell
            userBadge={
              <Suspense fallback={<UserProfileBadgeFallback />}>
                <UserProfileBadge />
              </Suspense>
            }
            commandPalette={
              <Suspense fallback={null}>
                <CommandPaletteLoader />
              </Suspense>
            }
          >
            {children}
          </AppShell>
        </Suspense>
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
