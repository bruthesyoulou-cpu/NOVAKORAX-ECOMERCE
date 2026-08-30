import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "../styles/globals.css";
import { GlobalAppProvider } from "@/providers/GlobalAppProvider";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { AccentColorProvider } from "@/providers/AccentColorProvider";
import { GlobalAppSettingsProvider } from "@/components/profile/settings/GlobalAppSettingsContext";
import SentinelGlobalListener from "@/components/SentinelGlobalListener";
import InactivityProvider from "@/components/auth/InactivityProvider";
import SplashScreenWrapper from "@/components/ui/animations/SplashScreenWrapper";
import AppErrorBoundary from "@/components/ui/AppErrorBoundary";
import AnimatedTextileBackground from "@/components/ui/AnimatedTextileBackground";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Novakorax — Market Streetwear & Fondation FHT",
  description: "La plateforme streetwear de luxe collaborative : Market, Drops, Panier Collaboratif, Fondation FHT et Super Hub Admin.",
};

/**
 * Viewport séparé (Next.js 14+) pour activer viewport-fit=cover
 * indispensable pour env(safe-area-inset-*) sur iOS.
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)",  color: "#090d16" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen-dvh flex flex-col overflow-x-hidden w-full max-w-[100vw]"
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AccentColorProvider>
            <GlobalAppSettingsProvider>
              <GlobalAppProvider>
                {/* ✅ Fond textile animé — fixed -z-10, consomme useGlobalApp */}
                <AnimatedTextileBackground />
                <InactivityProvider>
                  <AppErrorBoundary>
                    <SentinelGlobalListener />
                    <SplashScreenWrapper />
                    {children}
                  </AppErrorBoundary>
                </InactivityProvider>
              </GlobalAppProvider>
            </GlobalAppSettingsProvider>
          </AccentColorProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}