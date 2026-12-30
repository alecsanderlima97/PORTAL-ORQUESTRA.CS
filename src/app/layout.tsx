import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { AnalyticsConsent } from "@/components/analytics-consent";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://portal.orquestracs.com"),
  title: "Orquestra.cs | Tecnologia completa para sua operação",
  description:
    "Consultoria, infraestrutura, equipamentos, software, sites e automação para operações comerciais, corporativas e industriais.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://portal.orquestracs.com",
    siteName: "Orquestra.cs",
    title: "Orquestra.cs | Tecnologia completa para sua operação",
    description:
      "Consultoria, infraestrutura, equipamentos, software, sites e automação para operações comerciais, corporativas e industriais.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Orquestra.cs: um portal para toda a sua operação.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Orquestra.cs | Tecnologia completa para sua operação",
    description:
      "Consultoria, infraestrutura, equipamentos, software, sites e automação para operações comerciais, corporativas e industriais.",
    images: ["/og-image.jpg"],
  },
  verification: {
    google: "FbVL3rdpZyPilU2AxvTO4kHnYDWInQtMLQNHdeLP28k",
  },
  icons: {
    icon: [
      { url: "/orquestra-favicon-anel-48.png", sizes: "48x48", type: "image/png" },
      { url: "/orquestra-app-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/orquestra-apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}<Script src="/v.js" data-site="portal" strategy="afterInteractive" /><AnalyticsConsent /></body>
    </html>
  );
}
