import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Palenque Go",
  description: "Turismo circular y sostenible en El Salvador",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon-192.png",
    shortcut: "/icon-192.png",
    apple: "/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Palenque Go",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#2d5a3d",
}

import { GoogleProvider } from "@/components/GoogleProvider"
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister"
import { Toaster } from "@/components/ui/toaster"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){if(typeof window==="undefined")return;window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__deferredPwaPrompt=e;window.deferredPrompt=e;window.dispatchEvent(new CustomEvent("pwa-prompt-available",{detail:e}));});window.addEventListener("appinstalled",function(){window.__pwaInstalled=true;window.__deferredPwaPrompt=null;window.deferredPrompt=null;});})();`,
          }}
        />
      </head>
      <body className={`font-sans antialiased`}>
        <GoogleProvider>
          <ServiceWorkerRegister />
          {children}
          <Toaster />
        </GoogleProvider>
      </body>
    </html>
  )
}
