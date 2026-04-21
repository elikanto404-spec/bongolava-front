import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import LayoutWrapper from "../components/LayoutWrapper";

// --- FONTS OPTIMISÉES ---
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});

// --- CONFIGURATION MOBILE FIRST & VIEWPORT (avec zoom autorisé pour accessibilité) ---
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,      // Laisse l'utilisateur zoomer (accessibilité)
  userScalable: true,   // Autorise le zoom
  viewportFit: "cover",
  themeColor: "#ffffff",
};

// --- SEO & METADATA ---
export const metadata: Metadata = {
  metadataBase: new URL("https://bongolavajobs.mg"),
  title: {
    default: "Bongolava Jobs | Excellence Emploi Région 118",
    template: "%s | Bongolava Jobs",
  },
  description: "Plateforme officielle de recrutement de la région Bongolava. Connectez les talents aux opportunités locales.",
  //manifest: "/manifest.json",
  icons: {
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`
        ${inter.variable} 
        ${plusJakarta.variable} 
        ${spaceGrotesk.variable}
        scroll-smooth
      `}
      suppressHydrationWarning
    >
      <body
        className={`
          antialiased
          bg-slate-50/50
          text-slate-900
          font-sans
          min-h-[100dvh]
          flex flex-col
          selection:bg-blue-600/10
          selection:text-blue-700
          overflow-x-hidden
        `}
        suppressHydrationWarning
      >
        {/* Fond décoratif minimaliste (Design CDC) */}
        <div className="fixed inset-0 -z-10 pointer-events-none">
          <div className="absolute inset-0 bg-white" />
          <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-blue-50/50 to-transparent" />
          <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-green-50/30 blur-[100px] rounded-full" />
        </div>

        <LayoutWrapper>
          {children}
        </LayoutWrapper>
      </body>
    </html>
  );
}