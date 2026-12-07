"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { X, Share, PlusSquare, MoreVertical, Download, Monitor, Smartphone, CheckCircle2 } from "lucide-react"
import type { PwaPlatform } from "@/hooks/use-pwa-install"
import { cn } from "@/lib/utils"

interface PwaInstallGuideModalProps {
  open: boolean
  onClose: () => void
  initialPlatform: PwaPlatform
  canNativeInstall?: boolean
  onRetryNativeInstall?: () => void
}

export function PwaInstallGuideModal({
  open,
  onClose,
  initialPlatform,
  canNativeInstall = false,
  onRetryNativeInstall,
}: PwaInstallGuideModalProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<PwaPlatform>(initialPlatform)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    setSelectedPlatform(initialPlatform)
  }, [initialPlatform, open])

  if (!open || !mounted) return null

  const modalContent = (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white dark:bg-card border border-[#aeb6a1]/50 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#105238] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/icon-192.png"
              alt="PalenqueGo"
              className="w-10 h-10 rounded-xl bg-white/15 p-1 object-contain shrink-0"
            />
            <div>
              <h3 className="font-extrabold text-base leading-tight">Instalar PalenqueGo</h3>
              <p className="text-xs text-[#eaf0e2]/90">Úsala como app nativa en tu equipo</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Selector de plataforma */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#eaf0e2]/70 dark:bg-muted">
            {(
              [
                { id: "android", label: "Android", icon: Smartphone },
                { id: "ios", label: "iPhone / iPad", icon: Smartphone },
                { id: "desktop", label: "PC / Mac", icon: Monitor },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon
              const active = selectedPlatform === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedPlatform(tab.id)}
                  className={cn(
                    "flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
                    active
                      ? "bg-[#105238] text-white shadow-xs"
                      : "text-[#105238]/80 dark:text-muted-foreground hover:text-[#105238]"
                  )}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Contenido paso a paso */}
        <div className="p-5 space-y-4">
          {canNativeInstall && onRetryNativeInstall && (
            <button
              type="button"
              onClick={onRetryNativeInstall}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-sm shadow-md transition-all cursor-pointer active:scale-98"
            >
              <Download className="w-4 h-4 text-[#8ee01a]" />
              Instalar ahora con 1 clic
            </button>
          )}

          {selectedPlatform === "ios" && (
            <div className="space-y-3 text-sm text-foreground">
              <p className="text-xs text-muted-foreground">
                En iPhone y iPad (Safari), Apple requiere agregar la app desde el menú Compartir:
              </p>
              <ol className="space-y-2.5">
                <li className="flex items-start gap-3 p-3 rounded-2xl bg-[#eaf0e2]/60 dark:bg-muted/60 border border-[#aeb6a1]/30">
                  <span className="w-6 h-6 rounded-full bg-[#105238] text-[#8ee01a] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div className="text-xs leading-relaxed">
                    Toca el botón <Share className="w-3.5 h-3.5 inline mx-0.5 text-[#105238]" />{" "}
                    <strong>Compartir</strong> en la barra inferior de Safari (o superior en iPad).
                  </div>
                </li>
                <li className="flex items-start gap-3 p-3 rounded-2xl bg-[#eaf0e2]/60 dark:bg-muted/60 border border-[#aeb6a1]/30">
                  <span className="w-6 h-6 rounded-full bg-[#105238] text-[#8ee01a] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div className="text-xs leading-relaxed">
                    Desliza hacia abajo y selecciona{" "}
                    <PlusSquare className="w-3.5 h-3.5 inline mx-0.5 text-[#105238]" />{" "}
                    <strong>&ldquo;Añadir a pantalla de inicio&rdquo;</strong>.
                  </div>
                </li>
                <li className="flex items-start gap-3 p-3 rounded-2xl bg-[#eaf0e2]/60 dark:bg-muted/60 border border-[#aeb6a1]/30">
                  <span className="w-6 h-6 rounded-full bg-[#105238] text-[#8ee01a] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <div className="text-xs leading-relaxed">
                    Pulsa <strong>&ldquo;Añadir&rdquo;</strong> arriba a la derecha. ¡Listo! Se abrirá en modo App.
                  </div>
                </li>
              </ol>
            </div>
          )}

          {selectedPlatform === "android" && (
            <div className="space-y-3 text-sm text-foreground">
              <p className="text-xs text-muted-foreground">
                Si no apareció el aviso automático de Android, instálala en 2 pasos desde Chrome o Edge:
              </p>
              <ol className="space-y-2.5">
                <li className="flex items-start gap-3 p-3 rounded-2xl bg-[#eaf0e2]/60 dark:bg-muted/60 border border-[#aeb6a1]/30">
                  <span className="w-6 h-6 rounded-full bg-[#105238] text-[#8ee01a] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div className="text-xs leading-relaxed">
                    Toca el menú <MoreVertical className="w-3.5 h-3.5 inline mx-0.5 text-[#105238]" />{" "}
                    <strong>(3 puntos)</strong> en la esquina superior derecha de tu navegador.
                  </div>
                </li>
                <li className="flex items-start gap-3 p-3 rounded-2xl bg-[#eaf0e2]/60 dark:bg-muted/60 border border-[#aeb6a1]/30">
                  <span className="w-6 h-6 rounded-full bg-[#105238] text-[#8ee01a] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div className="text-xs leading-relaxed">
                    Toca <strong>&ldquo;Instalar aplicación&rdquo;</strong> o{" "}
                    <strong>&ldquo;Añadir a pantalla de inicio&rdquo;</strong> y confirma en <strong>Instalar</strong>.
                  </div>
                </li>
              </ol>
            </div>
          )}

          {selectedPlatform === "desktop" && (
            <div className="space-y-3 text-sm text-foreground">
              <p className="text-xs text-muted-foreground">
                Para instalar PalenqueGo en tu computadora (Windows, Mac o Linux) desde Chrome o Edge:
              </p>
              <ol className="space-y-2.5">
                <li className="flex items-start gap-3 p-3 rounded-2xl bg-[#eaf0e2]/60 dark:bg-muted/60 border border-[#aeb6a1]/30">
                  <span className="w-6 h-6 rounded-full bg-[#105238] text-[#8ee01a] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div className="text-xs leading-relaxed">
                    Mira el extremo derecho de la <strong>barra de direcciones</strong> arriba y haz clic en el ícono de{" "}
                    <Download className="w-3.5 h-3.5 inline mx-0.5 text-[#105238]" /> <strong>Instalar</strong> (o menú <strong>⋮ → Guardar y compartir → Instalar PalenqueGo</strong>).
                  </div>
                </li>
                <li className="flex items-start gap-3 p-3 rounded-2xl bg-[#eaf0e2]/60 dark:bg-muted/60 border border-[#aeb6a1]/30">
                  <span className="w-6 h-6 rounded-full bg-[#105238] text-[#8ee01a] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div className="text-xs leading-relaxed">
                    Haz clic en <strong>&ldquo;Instalar&rdquo;</strong>. Se creará el acceso directo en tu escritorio y se abrirá en modo ventana independiente.
                  </div>
                </li>
              </ol>
            </div>
          )}

          <div className="flex items-center gap-2 text-[11px] text-[#105238] dark:text-[#8ee01a] bg-[#eaf0e2]/70 dark:bg-[#105238]/20 px-3 py-2 rounded-xl">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Si ya la tienes instalada, ábrela desde tu pantalla de inicio o escritorio para activar el <strong>Modo App</strong>.
            </span>
          </div>
        </div>
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}
