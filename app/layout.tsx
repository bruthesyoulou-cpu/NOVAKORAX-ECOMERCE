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
import HolographicOverlay from "@/components/ui/holographic/HolographicOverlay";
import PwaInstallPromptBanner from "@/components/pwa/PwaInstallPromptBanner";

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
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Novakorax"
  }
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
      {/* ✅ Script d'initialisation synchrone : injecte --accent-primary AVANT le premier paint */}
      {/* Priorité : nkx_accent_color > nkx_user_accent_color > novakorax_accent > défaut cyan */}
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
  var ACCENT_MAP={
    '#00F0FF':'rgba(0,240,255,0.25)','#FF7900':'rgba(255,121,0,0.25)',
    '#9D00FF':'rgba(157,0,255,0.25)','#10B981':'rgba(16,185,129,0.25)',
    '#D4AF37':'rgba(212,175,55,0.25)','#EF4444':'rgba(239,68,68,0.25)',
    '#F59E0B':'rgba(245,158,11,0.25)','#E2E8F0':'rgba(226,232,240,0.25)'
  };
  var BORDER_MAP={
    '#00F0FF':'rgba(0,240,255,0.4)','#FF7900':'rgba(255,121,0,0.4)',
    '#9D00FF':'rgba(157,0,255,0.4)','#10B981':'rgba(16,185,129,0.4)',
    '#D4AF37':'rgba(212,175,55,0.4)','#EF4444':'rgba(239,68,68,0.4)',
    '#F59E0B':'rgba(245,158,11,0.4)','#E2E8F0':'rgba(226,232,240,0.4)'
  };
  var hex=localStorage.getItem('nkx_accent_color')||localStorage.getItem('nkx_user_accent_color')||localStorage.getItem('novakorax_accent')||'#00F0FF';
  var r=document.documentElement;
  r.style.setProperty('--accent-primary',hex);
  r.style.setProperty('--accent-glow',ACCENT_MAP[hex]||('rgba(0,240,255,0.25)'));
  r.style.setProperty('--accent-border',BORDER_MAP[hex]||('rgba(0,240,255,0.4)'));
  r.style.setProperty('--app-accent',hex);
  
  var theme=localStorage.getItem('nkx_theme')||localStorage.getItem('novakorax_theme')||'dark';
  if(theme === 'dark') {
    r.classList.add('dark');
    r.classList.remove('light');
  } else {
    r.classList.add('light');
    r.classList.remove('dark');
  }
  
  var lang = localStorage.getItem('nkx_language') || localStorage.getItem('novakorax_user_lang') || 'fr';
  r.lang = lang;
}catch(e){}})();`,
          }}
        />
      </head>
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
                <HolographicOverlay />
                <InactivityProvider>
                  <AppErrorBoundary>
                    <SentinelGlobalListener />
                    <SplashScreenWrapper />
                    <PwaInstallPromptBanner />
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