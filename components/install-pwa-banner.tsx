"use client"

import { useState, useEffect } from "react"
import { Download, X, Share } from "lucide-react"
import { Button } from "@/components/ui/button"
import { usePwaInstall } from "@/hooks/use-pwa-install"

const DISMISS_KEY = "pwa-banner-dismissed-at"
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000 // 7 días

export function InstallPWABanner() {
  const { isReady, isInstalled, canNativeInstall, platform, promptInstall } = usePwaInstall()
  const [isDismissed, setIsDismissed] = useState(true)

  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const raw = localStorage.getItem(DISMISS_KEY)
      if (!raw) {
        setIsDismissed(false)
        return
      }
      const ts = Number(raw)
      if (!Number.isFinite(ts) || Date.now() - ts > DISMISS_COOLDOWN_MS) {
        localStorage.removeItem(DISMISS_KEY)
        setIsDismissed(false)
      } else {
        setIsDismissed(true)
      }
    } catch {
      setIsDismissed(false)
    }
  }, [])

  const handleDismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {}
    setIsDismissed(true)
  }

  const handleInstall = async () => {
    const result = await promptInstall()
    if (result === "accepted") {
      handleDismiss()
    }
  }

  const isIOS = platform === "ios"
  const shouldShow = isReady && !isInstalled && !isDismissed && (canNativeInstall || isIOS)

  if (!shouldShow) return null

  return (
    <div className="lg:hidden fixed bottom-20 inset-x-4 z-[100] pointer-events-none">
      <div className="max-w-sm w-full mx-auto pointer-events-auto animate-in slide-in-from-bottom-4 fade-in duration-300">
        <div className="bg-white/95 dark:bg-card/95 backdrop-blur-md border border-[#105238]/25 shadow-2xl rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#eaf0e2] flex items-center justify-center flex-shrink-0">
                <Download className="w-5 h-5 text-[#105238]" />
              </div>
              <div>
                <h3 className="font-bold text-foreground text-sm">Instalar PalenqueGo</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Acceso rápido a tus viajes y reservas
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              className="text-muted-foreground hover:bg-muted p-1 rounded-full transition-colors flex-shrink-0 cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isIOS && !canNativeInstall ? (
            <div className="bg-[#eaf0e2]/70 border border-[#aeb6a1]/40 rounded-xl p-3 text-xs text-muted-foreground flex flex-col gap-2">
              <p className="font-semibold text-[#105238]">Para instalar en iOS:</p>
              <ol className="list-decimal list-inside space-y-1.5 ml-1">
                <li>
                  Toca el ícono <Share className="w-3.5 h-3.5 inline mx-1 text-[#105238]" />{" "}
                  <strong>Compartir</strong> en Safari
                </li>
                <li>
                  Desliza hacia abajo y selecciona <strong>&ldquo;Añadir a inicio&rdquo;</strong>
                </li>
              </ol>
            </div>
          ) : (
            <Button
              type="button"
              onClick={handleInstall}
              className="w-full bg-[#105238] hover:bg-[#0c3e2b] text-white shadow-sm font-bold rounded-xl h-10 cursor-pointer"
            >
              Instalar Aplicación
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
