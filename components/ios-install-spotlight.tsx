"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { X, Share, PlusSquare, ArrowDown, Compass, Copy, Check } from "lucide-react"

interface IosInstallSpotlightProps {
  open: boolean
  onClose: () => void
}

function detectIsNonSafariIOS(): boolean {
  if (typeof navigator === "undefined") return false
  const ua = navigator.userAgent || ""
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  if (!isIOS) return false
  // Chrome (CriOS), Firefox (FxiOS), Edge (EdgiOS), Opera (OPiOS), or in-app browsers (FBAN/FBAV/Instagram/WhatsApp)
  const isOtherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Instagram|WhatsApp|Line\//i.test(ua)
  const isSafari = /Safari/i.test(ua) && !isOtherBrowser
  return !isSafari
}

export function IosInstallSpotlight({ open, onClose }: IosInstallSpotlightProps) {
  const [mounted, setMounted] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isNotSafari, setIsNotSafari] = useState(false)

  useEffect(() => {
    setMounted(true)
    setIsNotSafari(detectIsNonSafariIOS())
  }, [])

  if (!open || !mounted) return null

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {}
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[220] bg-black/75 backdrop-blur-xs flex flex-col justify-end p-4 pb-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm mx-auto space-y-3 animate-in slide-in-from-bottom-6 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tarjeta súper visual paso a paso */}
        <div className="rounded-3xl bg-white dark:bg-card border border-[#aeb6a1]/50 shadow-2xl overflow-hidden">
          {/* Cabecera */}
          <div className="bg-[#105238] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src="/icon-192.png"
                alt="PalenqueGo"
                className="w-9 h-9 rounded-xl bg-white/15 p-1 object-contain shrink-0"
              />
              <div>
                <h3 className="font-extrabold text-sm leading-tight">Instala PalenqueGo en tu iPhone</h3>
                <p className="text-[11px] text-[#8ee01a] font-semibold">En solo 3 toques súper fáciles</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            {isNotSafari ? (
              /* Si el usuario abrió desde WhatsApp, Instagram o Chrome en iPhone */
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-[#eaf0e2] border border-[#105238]/20 text-xs text-[#105238] space-y-2">
                  <div className="flex items-center gap-2 font-extrabold text-sm">
                    <Compass className="w-5 h-5 text-[#105238] shrink-0" />
                    <span>Primero ábrelo en Safari</span>
                  </div>
                  <p className="leading-relaxed text-[#105238]/90">
                    En iPhone, Apple solo permite instalar la app desde el navegador <strong>Safari</strong> (el ícono de la brújula).
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="w-full h-11 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-98"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#8ee01a]" />
                      <span>¡Enlace copiado! Pégalo en Safari</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#8ee01a]" />
                      <span>Copiar enlace para abrir en Safari</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              /* Pasos ultra visuales estilo iOS para Safari */
              <div className="space-y-2.5">
                {/* Paso 1 */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#eaf0e2]/75 border border-[#aeb6a1]/40">
                  <span className="w-7 h-7 rounded-full bg-[#105238] text-[#8ee01a] text-xs font-black flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div className="flex-1 min-w-0 text-xs text-foreground leading-snug">
                    <p className="font-extrabold text-[#105238]">Toca el botón Compartir abajo</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Es el cuadrito con flecha arriba (o <strong>••• → Compartir</strong>)
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-[#007AFF]/12 border border-[#007AFF]/30 flex items-center justify-center shrink-0">
                    <Share className="w-5 h-5 text-[#007AFF]" />
                  </div>
                </div>

                {/* Paso 2 */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#eaf0e2]/75 border border-[#aeb6a1]/40">
                  <span className="w-7 h-7 rounded-full bg-[#105238] text-[#8ee01a] text-xs font-black flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div className="flex-1 min-w-0 text-xs text-foreground leading-snug">
                    <p className="font-extrabold text-[#105238]">Toca &ldquo;Agregar a inicio&rdquo;</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Desliza un poquito hacia abajo para verlo
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-300 flex items-center justify-center shrink-0">
                    <PlusSquare className="w-5 h-5 text-slate-800" />
                  </div>
                </div>

                {/* Paso 3 */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#eaf0e2]/75 border border-[#aeb6a1]/40">
                  <span className="w-7 h-7 rounded-full bg-[#105238] text-[#8ee01a] text-xs font-black flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div className="flex-1 min-w-0 text-xs text-foreground leading-snug">
                    <p className="font-extrabold text-[#105238]">Toca &ldquo;Agregar&rdquo; y ¡listo!</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Aparecerá el ícono verde de PalenqueGo en tu pantalla
                    </p>
                  </div>
                  <span className="px-2.5 py-1.5 rounded-xl bg-[#007AFF] text-white text-[11px] font-bold shrink-0">
                    Agregar
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-colors"
            >
              Entendido
            </button>
          </div>
        </div>

        {/* Flecha animada apuntando directo a la barra inferior de Safari */}
        {!isNotSafari && (
          <div className="flex flex-col items-center gap-1 pointer-events-none select-none pt-1">
            <span className="px-3 py-1 rounded-full bg-[#105238] text-[#8ee01a] text-[11px] font-extrabold shadow-lg border border-[#8ee01a]/40 flex items-center gap-1.5">
              <Share className="w-3.5 h-3.5" />
              <span>Toca Compartir aquí abajo</span>
            </span>
            <div className="w-9 h-9 rounded-full bg-[#8ee01a] text-[#105238] flex items-center justify-center shadow-xl animate-bounce">
              <ArrowDown className="w-5 h-5 stroke-[3]" />
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
