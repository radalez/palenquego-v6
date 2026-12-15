"use client"

import React, { useState, useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import {
  Play,
  Eye,
  Video,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  Info,
  X,
  Volume2,
  VolumeX,
  Users,
  Sparkles,
  Flame,
  BookOpen,
  CalendarCheck,
  CloudUpload,
  Loader2,
  CheckCircle2,
  Store as StoreIcon,
  Share2,
  Download,
  Copy,
  Check,
  MessageCircle,
  Mail,
  Link2,
  Pencil,
  Trash2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { API_BASE, getProxyImage, useAppStore } from "@/lib/store"

export type MomentoModalidad = "POOL" | "PROMO" | "HISTORIA" | "DESAFIO"

export interface MomentoPoolDetalle {
  id: number
  servicio_id: number
  servicio_nombre: string
  lider_nombre: string
  estado: string
  tipo_pool: string
  titulo_desafio?: string
  fecha_evento?: string | null
  meta_personas: number
  miembros_count: number
  precio_persona: number
  precio_total_servicio: number
}

export interface MomentoGoItem {
  id: number
  tienda: number | null
  tienda_nombre: string | null
  tienda_logo?: string
  autor: number | null
  autor_nombre: string
  modalidad: MomentoModalidad
  servicio: number | null
  servicio_nombre: string | null
  servicio_precio: number | null
  pool: number | null
  pool_detalle: MomentoPoolDetalle | null
  titulo: string
  descripcion: string
  media_cloudinary_url: string
  media_items?: string[]
  thumbnail_cloudinary_url?: string | null
  es_video: boolean
  precio_promo?: string | number | null
  activo: boolean
  expira_el?: string | null
  es_permanente: boolean
  visto?: boolean
  download_watermarked_url?: string | null
  share_url?: string | null
  can_manage?: boolean
  creado_el: string
}

export function getMomentoMeta(modalidad: MomentoModalidad) {
  switch (modalidad) {
    case "DESAFIO":
      return {
        badge: "Desafío",
        cta: "Acepto el desafío",
        cardCta: "Ver reto",
        icon: Flame,
        badgeClass: "bg-[#105238] text-[#8ee01a]",
      }
    case "POOL":
      return {
        badge: "Pool",
        cta: "Unirme",
        cardCta: "Unirme",
        icon: Users,
        badgeClass: "bg-[#eaf0e2] text-[#105238]",
      }
    case "PROMO":
      return {
        badge: "Oferta Flash",
        cta: "Reservar",
        cardCta: "Reservar",
        icon: Sparkles,
        badgeClass: "bg-[#8ee01a] text-[#105238]",
      }
    case "HISTORIA":
    default:
      return {
        badge: "Momento",
        cta: "Ver momento",
        cardCta: "Ver momento",
        icon: BookOpen,
        badgeClass: "bg-black/65 text-white border border-white/20",
      }
  }
}

export function getYouTubeId(url: string): string | null {
  if (!url) return null
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )
  return match ? match[1] : null
}

function getYouTubeEmbedUrl(url: string): string | null {
  const id = getYouTubeId(url)
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1` : null
}

function isYouTubeShort(url: string): boolean {
  return /youtube\.com\/shorts\//i.test(url || "")
}

export function getMomentoPoster(item: MomentoGoItem): string {
  if (item.thumbnail_cloudinary_url) return getProxyImage(item.thumbnail_cloudinary_url)
  const url = item.media_cloudinary_url || ""
  const ytId = getYouTubeId(url)
  if (ytId) {
    return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
  }
  if (url.includes("/video/upload/")) {
    return getProxyImage(url.replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, ".jpg"))
  }
  return getProxyImage(url)
}

/**
 * Píldora blanca flotante oficial de PalenqueGo (idéntica a la de las tarjetas del Feed):
 * Se despliega suavemente al pasar el cursor (hover) o hacer clic, con los 6 botones circulares:
 * WhatsApp, Facebook (f), X, LinkedIn (in), Correo y Copiar enlace.
 */
export function PalenqueFloatingShareButton({
  title,
  shareUrl,
  align = "left",
  variant = "dark",
  size = "default",
  className,
  buttonClassName,
}: {
  title: string
  shareUrl: string
  align?: "left" | "center" | "right" | "responsive"
  variant?: "dark" | "light"
  size?: "default" | "pill"
  className?: string
  buttonClassName?: string
}) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleEnter = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setOpen(true)
  }

  const handleLeave = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    closeTimerRef.current = setTimeout(() => setOpen(false), 180)
  }

  const handleMainClick = async () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024 && typeof (navigator as any).share === "function") {
      try {
        await (navigator as any).share({
          title,
          text: `${title} en PalenqueGo`,
          url: shareUrl,
        })
        return
      } catch {
        // fallback toggle pill
      }
    }
    setOpen((prev) => !prev)
  }

  return (
    <div
      className={cn("relative", className)}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {open && (
        <div
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
          className={cn(
            "absolute bottom-full pb-2.5 z-50",
            align === "left"
              ? "left-0"
              : align === "right"
                ? "right-0"
                : align === "responsive"
                  ? "left-0 md:left-auto md:right-0"
                  : "left-1/2 -translate-x-1/2",
          )}
        >
          <div className="flex items-center gap-1.5 sm:gap-2 bg-white/95 backdrop-blur-md px-3 py-2 rounded-full shadow-[0_12px_32px_rgba(16,82,56,0.22)] border border-[#aeb6a1]/60 whitespace-nowrap animate-in fade-in zoom-in-95 duration-150">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${title} en PalenqueGo ${shareUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="group/sharebtn relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] border border-slate-200/80 flex items-center justify-center text-slate-800 shadow-sm transition-transform duration-200 hover:scale-125 hover:-translate-y-1.5"
              aria-label="WhatsApp"
            >
              <span className="pointer-events-none opacity-0 group-hover/sharebtn:opacity-100 transition-opacity duration-150 absolute -top-7 left-1/2 -translate-x-1/2 bg-[#1f2937] text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow">
                WhatsApp
              </span>
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 text-[#25D366]" />
            </a>

            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="group/sharebtn relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] border border-slate-200/80 flex items-center justify-center text-[#1877F2] text-base font-black shadow-sm transition-transform duration-200 hover:scale-125 hover:-translate-y-1.5"
              aria-label="Facebook"
            >
              <span className="pointer-events-none opacity-0 group-hover/sharebtn:opacity-100 transition-opacity duration-150 absolute -top-7 left-1/2 -translate-x-1/2 bg-[#1f2937] text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow">
                Facebook
              </span>
              f
            </a>

            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`${title} en PalenqueGo`)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="group/sharebtn relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] border border-slate-200/80 flex items-center justify-center text-slate-900 text-sm font-black shadow-sm transition-transform duration-200 hover:scale-125 hover:-translate-y-1.5"
              aria-label="X"
            >
              <span className="pointer-events-none opacity-0 group-hover/sharebtn:opacity-100 transition-opacity duration-150 absolute -top-7 left-1/2 -translate-x-1/2 bg-[#1f2937] text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow">
                X
              </span>
              X
            </a>

            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="group/sharebtn relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] border border-slate-200/80 flex items-center justify-center text-[#0A66C2] text-sm font-black shadow-sm transition-transform duration-200 hover:scale-125 hover:-translate-y-1.5"
              aria-label="LinkedIn"
            >
              <span className="pointer-events-none opacity-0 group-hover/sharebtn:opacity-100 transition-opacity duration-150 absolute -top-7 left-1/2 -translate-x-1/2 bg-[#1f2937] text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow">
                LinkedIn
              </span>
              in
            </a>

            <a
              href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareUrl)}`}
              onClick={() => setOpen(false)}
              className="group/sharebtn relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] border border-slate-200/80 flex items-center justify-center text-slate-700 shadow-sm transition-transform duration-200 hover:scale-125 hover:-translate-y-1.5"
              aria-label="Correo"
            >
              <span className="pointer-events-none opacity-0 group-hover/sharebtn:opacity-100 transition-opacity duration-150 absolute -top-7 left-1/2 -translate-x-1/2 bg-[#1f2937] text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow">
                Correo
              </span>
              <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-slate-700" />
            </a>

            <button
              type="button"
              onClick={async () => {
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  await navigator.clipboard.writeText(shareUrl)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1600)
                }
                setOpen(false)
              }}
              className="group/sharebtn relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#f0f2f5] hover:bg-[#e4e6eb] border border-slate-200/80 flex items-center justify-center text-slate-700 shadow-sm transition-transform duration-200 hover:scale-125 hover:-translate-y-1.5 cursor-pointer"
              aria-label="Copiar enlace"
            >
              <span className="pointer-events-none opacity-0 group-hover/sharebtn:opacity-100 transition-opacity duration-150 absolute -top-7 left-1/2 -translate-x-1/2 bg-[#1f2937] text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow">
                Copiar
              </span>
              {copied ? (
                <Check className="w-4 h-4 sm:w-5 sm:h-5 text-[#105238]" />
              ) : (
                <Link2 className="w-4 h-4 sm:w-5 sm:h-5 text-slate-700" />
              )}
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleMainClick}
        className={cn(
          "text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
          size === "pill" ? "w-full sm:w-auto h-9 px-3.5 rounded-full" : "w-full h-11 px-4 rounded-2xl",
          variant === "light"
            ? "bg-white hover:bg-[#eaf0e2] border border-[#105238]/25 text-[#105238] shadow-2xs"
            : "bg-white/10 hover:bg-white/15 border border-white/15 text-white",
          buttonClassName,
        )}
      >
        <Share2
          className={cn(
            "w-3.5 h-3.5 shrink-0",
            variant === "light" ? "text-[#105238]" : "text-[#8ee01a]",
          )}
        />
        <span>{copied ? "¡Copiado!" : "Compartir"}</span>
      </button>
    </div>
  )
}

interface MomentosGoCarouselProps {
  momentos: MomentoGoItem[]
  onOpenViewer: (index: number) => void
  onOpenCreate: () => void
  onExecuteAction: (item: MomentoGoItem) => void
}

export function MomentosGoCarousel({
  momentos,
  onOpenViewer,
  onOpenCreate,
  onExecuteAction,
}: MomentosGoCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [copiedCardId, setCopiedCardId] = useState<number | null>(null)

  return (
    <div className="bg-card border border-border rounded-3xl p-4 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#105238] text-[#8ee01a] flex items-center justify-center shrink-0">
            <Play className="w-4 h-4 fill-current" />
          </div>
          <div>
            <h2 className="text-sm font-black text-foreground leading-tight">Momentos Go</h2>
            <p className="text-[11px] text-muted-foreground">
              Videos cortos para descubrir aventuras reales
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {momentos.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenViewer(0)}
              className="h-8 px-3 rounded-full border border-border bg-background hover:bg-muted text-xs font-bold text-foreground flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-[#105238]" />
              <span>Ver todos</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCreate}
            className="h-8 px-3.5 rounded-full bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
          >
            <Video className="w-3.5 h-3.5" />
            <span>Crear momento</span>
          </button>
        </div>
      </div>

      {momentos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-5 text-center">
          <p className="text-xs font-bold text-foreground">
            Aún no hay Momentos Go publicados hoy
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            Comparte una historia de 24h, lanza un desafío o descubre promociones en video de comercios aliados.
          </p>
        </div>
      ) : (
        <div className="relative">
          <div
            ref={scrollRef}
            className="flex items-stretch gap-3 overflow-x-auto pb-1 scrollbar-hide"
          >
            {momentos.map((item, idx) => {
              const meta = getMomentoMeta(item.modalidad)
              const MetaIcon = meta.icon
              const poster = getMomentoPoster(item)
              return (
                <div
                  key={item.id}
                  onClick={() => onOpenViewer(idx)}
                  className={cn(
                    "relative w-[150px] sm:w-[162px] h-[220px] rounded-2xl overflow-hidden shrink-0 cursor-pointer group border transition-all",
                    item.visto ? "border-border/70 opacity-90" : "border-[#8ee01a] ring-1 ring-[#8ee01a]/50"
                  )}
                >
                  {item.es_video && !poster ? (
                    <video
                      src={item.media_cloudinary_url}
                      muted
                      playsInline
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <img
                      src={poster || "/placeholder.svg"}
                      alt={item.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/25" />

                  <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                    <span className="px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-white text-[10px] font-bold flex items-center gap-1">
                      <Play className="w-2.5 h-2.5 fill-current" />
                      {item.es_permanente ? "Promo" : "24h"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {!item.visto && (
                        <span className="w-2 h-2 rounded-full bg-[#8ee01a] shadow-sm" title="Nuevo" />
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          const url =
                            typeof window !== "undefined"
                              ? `${window.location.origin}/m/${item.id}`
                              : item.share_url || `https://palenquegov6.netlify.app/m/${item.id}`
                          if (typeof navigator !== "undefined" && typeof (navigator as any).share === "function") {
                            navigator
                              .share({
                                title: item.titulo,
                                text: `${item.titulo} — Mira este Momento Go en PalenqueGo`,
                                url,
                              })
                              .catch(() => {})
                          } else if (typeof navigator !== "undefined" && navigator.clipboard) {
                            navigator.clipboard.writeText(url)
                            setCopiedCardId(item.id)
                            setTimeout(() => setCopiedCardId(null), 2000)
                          }
                        }}
                        title={copiedCardId === item.id ? "Enlace público copiado" : "Compartir Momento Go"}
                        className="w-6 h-6 rounded-full bg-black/55 hover:bg-[#105238] text-white hover:text-[#8ee01a] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        {copiedCardId === item.id ? (
                          <Check className="w-3 h-3 text-[#8ee01a]" />
                        ) : (
                          <Share2 className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="absolute bottom-2.5 left-2.5 right-2.5 space-y-1.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black",
                        meta.badgeClass
                      )}
                    >
                      <MetaIcon className="w-2.5 h-2.5" />
                      {meta.badge}
                    </span>
                    <p className="text-xs font-black text-white leading-snug line-clamp-2">
                      {item.titulo}
                    </p>
                    {item.precio_promo && (
                      <p className="text-[11px] font-black text-[#8ee01a]">
                        ${Number(item.precio_promo).toFixed(0)}{" "}
                        <span className="text-white/75 font-semibold">/p</span>
                      </p>
                    )}
                    {item.pool_detalle && (
                      <p className="text-[10px] font-semibold text-white/85 flex items-center gap-1">
                        <Users className="w-3 h-3 text-[#8ee01a]" />
                        {item.pool_detalle.miembros_count}/{item.pool_detalle.meta_personas} viajeros
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (item.modalidad === "HISTORIA" || item.modalidad === "DESAFIO") {
                          onOpenViewer(idx)
                        } else {
                          onExecuteAction(item)
                        }
                      }}
                      className={cn(
                        "w-full h-7 rounded-full text-[11px] font-black flex items-center justify-center gap-1 transition-colors cursor-pointer",
                        item.modalidad === "PROMO"
                          ? "bg-[#105238] text-[#8ee01a] hover:bg-[#0c3e2b]"
                          : item.modalidad === "POOL"
                          ? "bg-white text-[#105238] hover:bg-[#eaf0e2]"
                          : "bg-black/60 text-white border border-white/30 hover:bg-black/80"
                      )}
                    >
                      <span>{meta.cardCta}</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          {momentos.length > 3 && (
            <>
              <button
                type="button"
                onClick={() => scrollRef.current?.scrollBy({ left: -260, behavior: "smooth" })}
                className="hidden sm:flex absolute left-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 border border-border shadow-md items-center justify-center text-foreground hover:bg-[#eaf0e2] cursor-pointer z-10"
                aria-label="Anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRef.current?.scrollBy({ left: 260, behavior: "smooth" })}
                className="hidden sm:flex absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 border border-border shadow-md items-center justify-center text-foreground hover:bg-[#eaf0e2] cursor-pointer z-10"
                aria-label="Siguiente"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

interface MomentosGoViewerModalProps {
  momentos: MomentoGoItem[]
  activeIndex: number | null
  onChangeIndex: (idx: number) => void
  onClose: () => void
  onExecuteAction: (item: MomentoGoItem) => void
  onOpenBusiness: (storeId: number) => void
  onMarkViewed: (id: number) => void
  onEdit?: (item: MomentoGoItem) => void
  onDeleted?: (deletedId: number) => void
}

export function MomentosGoViewerModal({
  momentos,
  activeIndex,
  onChangeIndex,
  onClose,
  onExecuteAction,
  onOpenBusiness,
  onMarkViewed,
  onEdit,
  onDeleted,
}: MomentosGoViewerModalProps) {
  const { currentUser, accessToken } = useAppStore()
  const [muted, setMuted] = useState(false)
  const [photoIdx, setPhotoIdx] = useState(0)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 768px)").matches : true,
  )
  const [showShareMenu, setShowShareMenu] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [downloadingWm, setDownloadingWm] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const touchStartY = useRef<number | null>(null)
  const wheelLock = useRef<number>(0)

  useEffect(() => {
    if (typeof window === "undefined") return
    const mq = window.matchMedia("(min-width: 768px)")
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  const item = activeIndex !== null ? momentos[activeIndex] : null

  useEffect(() => {
    if (!item) return
    setPhotoIdx(0)
    setShowShareMenu(false)
    setCopiedLink(false)
    setConfirmDeleteId(null)
    setDeleteError(null)
    onMarkViewed(item.id)
  }, [item?.id])

  useEffect(() => {
    if (activeIndex === null) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        if (activeIndex < momentos.length - 1) onChangeIndex(activeIndex + 1)
      }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        if (activeIndex > 0) onChangeIndex(activeIndex - 1)
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [activeIndex, momentos.length, onChangeIndex, onClose])

  if (activeIndex === null || !item || typeof document === "undefined") return null

  const canManage = Boolean(
    item.can_manage ||
      (currentUser?.id && item.autor && Number(currentUser.id) === Number(item.autor))
  )

  const handleConfirmDelete = async () => {
    const token =
      accessToken || (typeof window !== "undefined" ? localStorage.getItem("access_token") : null)
    if (!token) {
      setDeleteError("Inicia sesión para eliminar este Momento Go.")
      return
    }
    setDeleting(true)
    setDeleteError(null)
    try {
      const res = await fetch(`${API_BASE}/stores/list/momentos/${item.id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setDeleteError(d.error || "No se pudo eliminar este Momento Go.")
        return
      }
      const deletedId = item.id
      setConfirmDeleteId(null)
      onDeleted?.(deletedId)
    } catch {
      setDeleteError("Error de conexión al eliminar.")
    } finally {
      setDeleting(false)
    }
  }

  const meta = getMomentoMeta(item.modalidad)
  const MetaIcon = meta.icon
  const gallery =
    Array.isArray(item.media_items) && item.media_items.length > 0
      ? item.media_items
      : [item.media_cloudinary_url]

  const publicShareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/m/${item.id}`
      : item.share_url || `https://palenquegov6.netlify.app/m/${item.id}`

  const handleShareMomento = (network: "whatsapp" | "facebook" | "x" | "copy" | "native") => {
    const shareText = `${item.titulo} — Mira este Momento Go en PalenqueGo`
    if (network === "copy") {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText(publicShareUrl)
        setCopiedLink(true)
        setTimeout(() => setCopiedLink(false), 2200)
      }
      return
    }
    if (network === "native" && typeof navigator !== "undefined" && typeof (navigator as any).share === "function") {
      navigator.share({ title: item.titulo, text: shareText, url: publicShareUrl }).catch(() => {})
      setShowShareMenu(false)
      return
    }
    if (network === "whatsapp") {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${publicShareUrl}`)}`,
        "_blank",
        "noopener,noreferrer",
      )
    } else if (network === "facebook") {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicShareUrl)}`,
        "_blank",
        "noopener,noreferrer",
      )
    } else if (network === "x") {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(publicShareUrl)}`,
        "_blank",
        "noopener,noreferrer",
      )
    }
    setShowShareMenu(false)
  }

  const handleDownloadWatermarked = () => {
    if (!item.download_watermarked_url) return
    setDownloadingWm(true)
    const a = document.createElement("a")
    a.href = item.download_watermarked_url
    a.target = "_blank"
    a.rel = "noopener noreferrer"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => setDownloadingWm(false), 2200)
  }

  const stepMomento = (dir: "prev" | "next") => {
    if (dir === "next" && activeIndex < momentos.length - 1) {
      onChangeIndex(activeIndex + 1)
    } else if (dir === "prev" && activeIndex > 0) {
      onChangeIndex(activeIndex - 1)
    }
  }

  const handleWheel = (e: React.WheelEvent) => {
    const now = Date.now()
    if (now - wheelLock.current < 350) return
    if (e.deltaY > 35) {
      wheelLock.current = now
      stepMomento("next")
    } else if (e.deltaY < -35) {
      wheelLock.current = now
      stepMomento("prev")
    }
  }

  return createPortal(
    <div
      onClick={onClose}
      onWheel={handleWheel}
      className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center md:px-6 md:py-7"
    >
      {/* MOBILE REELS VIEWER (100dvh Service Reels style - only mounted on mobile) */}
      {!isDesktop && (
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartY.current = e.touches[0]?.clientY ?? null
        }}
        onTouchEnd={(e) => {
          if (touchStartY.current === null) return
          const endY = e.changedTouches[0]?.clientY ?? touchStartY.current
          const diff = touchStartY.current - endY
          if (diff > 55) stepMomento("next")
          else if (diff < -55) stepMomento("prev")
          touchStartY.current = null
        }}
        className="md:hidden relative w-full h-[100dvh] bg-black overflow-hidden"
      >
        {getYouTubeEmbedUrl(item.media_cloudinary_url) ? (
          isYouTubeShort(item.media_cloudinary_url) ? (
            <div className="absolute inset-0 z-10 bg-black">
              <iframe
                key={item.media_cloudinary_url}
                src={getYouTubeEmbedUrl(item.media_cloudinary_url)!}
                title={item.titulo}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          ) : (
            <div className="absolute inset-x-0 top-16 bottom-36 z-10 flex items-center justify-center bg-black">
              <iframe
                key={item.media_cloudinary_url}
                src={getYouTubeEmbedUrl(item.media_cloudinary_url)!}
                title={item.titulo}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="w-full aspect-video border-0"
              />
            </div>
          )
        ) : item.es_video ? (
          <video
            key={item.media_cloudinary_url}
            src={item.media_cloudinary_url}
            poster={getMomentoPoster(item)}
            autoPlay
            playsInline
            loop
            muted={muted}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <img
            src={getProxyImage(gallery[photoIdx] || item.media_cloudinary_url)}
            alt={item.titulo}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/75 to-transparent pointer-events-none z-10" />

        {/* Top bar (estilo limpio idéntico a Service Reels) */}
        <div className="absolute top-0 left-0 right-0 z-30 p-3.5 pt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={cn("px-2.5 py-1 rounded-full text-[11px] font-black flex items-center gap-1 shadow-md", meta.badgeClass)}>
              <MetaIcon className="w-3 h-3" />
              {meta.badge}
            </span>
            <span className="text-[11px] font-extrabold text-white bg-black/60 backdrop-blur-md border border-white/15 px-2.5 py-1 rounded-full">
              {activeIndex + 1}/{momentos.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {canManage && onEdit && (
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md hover:bg-black/80 text-white border border-white/20 flex items-center justify-center shadow-lg cursor-pointer"
                aria-label="Editar Momento Go"
                title="Editar"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
            {canManage && onDeleted && (
              <button
                type="button"
                onClick={() => {
                  setDeleteError(null)
                  setConfirmDeleteId(item.id)
                }}
                className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md hover:bg-red-600/80 text-white border border-white/20 flex items-center justify-center shadow-lg cursor-pointer"
                aria-label="Eliminar Momento Go"
                title="Eliminar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            {item.es_video && !getYouTubeEmbedUrl(item.media_cloudinary_url) && (
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md hover:bg-black/80 text-white border border-white/20 flex items-center justify-center shadow-lg cursor-pointer"
                aria-label={muted ? "Activar sonido" : "Silenciar"}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md hover:bg-black/80 text-white border border-white/25 flex items-center justify-center shadow-lg cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Riel lateral derecho inferior idéntico al visor de Servicios (botones oscuros translúcidos con etiqueta + flecha blanca arriba y verde abajo) */}
        <div
          className={cn(
            "absolute right-3 z-30 flex flex-col items-center gap-3.5",
            item.modalidad !== "HISTORIA" ? "bottom-20" : "bottom-6",
          )}
        >
          {/* Compartir */}
          <button
            type="button"
            onClick={() => {
              if (typeof navigator !== "undefined" && typeof (navigator as any).share === "function") {
                handleShareMomento("native")
              } else {
                handleShareMomento("copy")
              }
            }}
            className="flex flex-col items-center gap-1 cursor-pointer group"
            aria-label="Compartir"
          >
            <span
              className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center border shadow-xl transition-transform active:scale-90",
                copiedLink
                  ? "bg-white text-[#105238] border-white"
                  : "bg-black/70 backdrop-blur-md text-white border-white/25",
              )}
            >
              {copiedLink ? <Check className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
            </span>
            <span className="text-[11px] font-bold text-white drop-shadow">
              {copiedLink ? "Copiado" : "Compartir"}
            </span>
          </button>

          {/* Ver info del comercio (si tiene tienda vinculada) */}
          {item.tienda && (
            <button
              type="button"
              onClick={() => {
                onClose()
                onOpenBusiness(item.tienda!)
              }}
              className="flex flex-col items-center gap-1 cursor-pointer"
              aria-label="Ver info"
            >
              <span className="w-12 h-12 rounded-full bg-black/70 backdrop-blur-md text-white border border-white/25 flex items-center justify-center shadow-xl transition-transform active:scale-90">
                <Info className="w-5 h-5" />
              </span>
              <span className="text-[11px] font-bold text-white drop-shadow">Ver info</span>
            </button>
          )}

          {/* Guardar video/foto con marca PalenqueGo (si aplica) */}
          {item.download_watermarked_url && (
            <button
              type="button"
              onClick={handleDownloadWatermarked}
              className="flex flex-col items-center gap-1 cursor-pointer"
              aria-label="Guardar con marca PalenqueGo"
            >
              <span className="w-12 h-12 rounded-full bg-black/70 backdrop-blur-md text-white border border-white/25 flex items-center justify-center shadow-xl transition-transform active:scale-90">
                <Download className="w-5 h-5" />
              </span>
              <span className="text-[11px] font-bold text-white drop-shadow">Guardar</span>
            </button>
          )}

          {/* Flechas Arriba (blanca) y Abajo (verde #105238 + #8ee01a) */}
          <div className="flex flex-col items-center gap-2.5 pt-0.5">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => stepMomento("prev")}
              className="w-12 h-12 rounded-full bg-white/95 text-slate-900 border border-black/10 flex items-center justify-center shadow-xl active:scale-90 transition-transform disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              aria-label="Momento anterior"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <button
              type="button"
              disabled={activeIndex >= momentos.length - 1}
              onClick={() => stepMomento("next")}
              className="w-12 h-12 rounded-full bg-[#105238] text-[#8ee01a] border border-white/25 flex items-center justify-center shadow-xl active:scale-90 transition-transform disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              aria-label="Siguiente momento"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Bottom info + CTA (con pr-16 en el texto para no chocar jamás con el riel derecho) */}
        <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/95 via-black/80 to-transparent pt-12 pb-5 px-4 space-y-2.5">
          <div className="space-y-1.5 pr-16">
            {item.tienda && item.tienda_nombre ? (
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onOpenBusiness(item.tienda!)
                }}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white/95 hover:underline cursor-pointer"
              >
                <StoreIcon className="w-3.5 h-3.5 text-[#8ee01a] shrink-0" />
                <span className="truncate max-w-[220px]">{item.tienda_nombre}</span>
              </button>
            ) : (
              <p className="text-xs font-bold text-white/90">{item.autor_nombre}</p>
            )}
            <h3 className="text-lg font-black text-white leading-tight line-clamp-2">{item.titulo}</h3>
            {item.descripcion && (
              <p className="text-xs text-white/85 line-clamp-2 leading-relaxed">{item.descripcion}</p>
            )}
            {item.pool_detalle && (
              <div className="flex items-center gap-2.5 text-xs text-[#8ee01a] font-bold pt-0.5">
                <span>
                  {item.pool_detalle.miembros_count}/{item.pool_detalle.meta_personas} viajeros
                </span>
                <span>•</span>
                <span>${item.pool_detalle.precio_persona.toFixed(2)} /p</span>
              </div>
            )}
          </div>

          {item.modalidad !== "HISTORIA" && (
            <Button
              type="button"
              onClick={() => onExecuteAction(item)}
              className="w-full h-11 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-black text-sm shadow-lg"
            >
              {meta.cta}
            </Button>
          )}
        </div>
      </div>
      )}

      {/* DESKTOP LIGHTBOX VIEWER (Service Detail Style + Scroll Arrows - only mounted on desktop) */}
      {isDesktop && (
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center gap-4 max-w-5xl w-full"
      >
        <div className="flex-1 bg-[#141716] border border-white/10 rounded-3xl overflow-hidden shadow-2xl grid grid-cols-12 h-[82vh] max-h-[680px]">
          {/* Left Media */}
          <div className="col-span-7 relative bg-black flex items-center justify-center overflow-hidden">
            {getYouTubeEmbedUrl(item.media_cloudinary_url) ? (
              <iframe
                key={item.media_cloudinary_url}
                src={getYouTubeEmbedUrl(item.media_cloudinary_url)!}
                title={item.titulo}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className={isYouTubeShort(item.media_cloudinary_url) ? "w-full h-full border-0" : "w-full aspect-video border-0"}
              />
            ) : item.es_video ? (
              <video
                key={item.media_cloudinary_url}
                src={item.media_cloudinary_url}
                poster={getMomentoPoster(item)}
                controls
                autoPlay
                playsInline
                muted={muted}
                className="w-full h-full object-contain"
              />
            ) : (
              <img
                src={getProxyImage(gallery[photoIdx] || item.media_cloudinary_url)}
                alt={item.titulo}
                className="w-full h-full object-contain"
              />
            )}
            {!getYouTubeEmbedUrl(item.media_cloudinary_url) && (
              <div className="absolute top-4 left-4 flex items-center gap-2 pointer-events-none">
                <span className={cn("px-3 py-1 rounded-full text-xs font-black flex items-center gap-1.5", meta.badgeClass)}>
                  <MetaIcon className="w-3.5 h-3.5" />
                  {meta.badge}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-black/65 text-white/90 text-xs font-bold">
                  {item.es_permanente ? "Promo permanente" : "Activo 24h"}
                </span>
              </div>
            )}
          </div>

          {/* Right Info Panel */}
          <div
            className="col-span-5 bg-[#181c1a] text-white flex flex-col justify-between p-6 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-transparent hover:[&::-webkit-scrollbar-thumb]:bg-white/20"
            style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.14) transparent" }}
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  {item.tienda && item.tienda_nombre ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        onOpenBusiness(item.tienda!)
                      }}
                      className="text-xs font-bold text-[#8ee01a] hover:underline flex items-center gap-1.5 cursor-pointer"
                    >
                      <StoreIcon className="w-3.5 h-3.5" />
                      <span>{item.tienda_nombre}</span>
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-[#8ee01a]">{item.autor_nombre}</span>
                  )}
                  <h3 className="text-xl font-black text-white mt-1 leading-snug">{item.titulo}</h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {canManage && onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#105238] flex items-center justify-center text-white transition-colors cursor-pointer"
                      aria-label="Editar Momento Go"
                      title="Editar Momento Go"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {canManage && onDeleted && (
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError(null)
                        setConfirmDeleteId(item.id)
                      }}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-red-600 flex items-center justify-center text-white transition-colors cursor-pointer"
                      aria-label="Eliminar Momento Go"
                      title="Eliminar Momento Go"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <p className="text-[11px] font-black uppercase tracking-wider text-white/60">
                  Sobre este Momento Go
                </p>
                <p className="text-sm text-white/90 leading-relaxed">
                  {item.descripcion || "Descubre esta experiencia real compartida en PalenqueGo."}
                </p>
              </div>

              {item.servicio_nombre && (
                <div className="p-3.5 rounded-2xl bg-[#105238]/30 border border-[#8ee01a]/25 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#8ee01a]">Servicio vinculado</p>
                    <p className="text-sm font-bold text-white">{item.servicio_nombre}</p>
                  </div>
                  {(item.precio_promo || item.servicio_precio) && (
                    <p className="text-lg font-black text-[#8ee01a]">
                      ${Number(item.precio_promo || item.servicio_precio).toFixed(2)}
                      <span className="text-xs text-white/70 font-normal"> /p</span>
                    </p>
                  )}
                </div>
              )}

              {item.pool_detalle && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#8ee01a] flex items-center gap-1.5">
                      <Users className="w-4 h-4" />
                      {item.pool_detalle.tipo_pool === "DESAFIO" ? "Pool de Desafío" : "Pool Grupal"}
                    </span>
                    <span className="text-xs font-bold text-white/80">
                      {item.pool_detalle.miembros_count}/{item.pool_detalle.meta_personas} cupos
                    </span>
                  </div>
                  <p className="text-xs text-white/80">
                    Líder: <strong className="text-white">{item.pool_detalle.lider_nombre}</strong> ·{" "}
                    <strong className="text-[#8ee01a]">${item.pool_detalle.precio_persona.toFixed(2)} /p</strong>
                  </p>
                </div>
              )}

              {item.download_watermarked_url && (
                <button
                  type="button"
                  onClick={handleDownloadWatermarked}
                  disabled={downloadingWm}
                  title="Descarga el video/foto con el logo de PalenqueGo y tu @usuario"
                  className="w-full h-10 px-3.5 rounded-2xl bg-[#eaf0e2] hover:bg-white text-[#105238] text-xs font-black flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{downloadingWm ? "Preparando MP4..." : "Descargar video con marca PalenqueGo"}</span>
                </button>
              )}
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3">
              {(item.precio_promo || item.pool_detalle?.precio_persona || item.servicio_precio) && (
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-white/65 font-semibold">Tarifa por persona</span>
                  <span className="text-xl font-black text-[#8ee01a]">
                    ${Number(item.precio_promo || item.pool_detalle?.precio_persona || item.servicio_precio).toFixed(2)}{" "}
                    <span className="text-xs text-white/70 font-normal">/p</span>
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2.5">
                <PalenqueFloatingShareButton
                  title={item.titulo}
                  shareUrl={publicShareUrl}
                  className="flex-1"
                />

                {item.modalidad !== "HISTORIA" ? (
                  <Button
                    type="button"
                    onClick={() => onExecuteAction(item)}
                    className="flex-[1.35] h-11 px-5 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-black text-sm cursor-pointer"
                  >
                    {meta.cta}
                  </Button>
                ) : item.tienda ? (
                  <Button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenBusiness(item.tienda!)
                    }}
                    className="flex-[1.35] h-11 px-5 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-black text-xs cursor-pointer"
                  >
                    Ver negocio
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Outside Desktop Scroll Arrows (mismo estilo firma: flecha blanca ↑ y flecha verde #105238 ↓) */}
        <div className="flex flex-col items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => stepMomento("prev")}
            className="w-12 h-12 rounded-full bg-white/95 hover:bg-white text-slate-900 border border-black/10 flex items-center justify-center shadow-xl active:scale-90 transition-transform disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            aria-label="Momento anterior"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <span className="px-2.5 py-1 rounded-full bg-black/70 border border-white/15 text-white text-xs font-black">
            {activeIndex + 1}/{momentos.length}
          </span>
          <button
            type="button"
            disabled={activeIndex >= momentos.length - 1}
            onClick={() => stepMomento("next")}
            className="w-12 h-12 rounded-full bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] border border-white/25 flex items-center justify-center shadow-xl active:scale-90 transition-transform disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            aria-label="Siguiente momento"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
        </div>
      </div>
      )}

      {confirmDeleteId === item.id && (
        <div
          onClick={(e) => {
            e.stopPropagation()
            if (!deleting) setConfirmDeleteId(null)
          }}
          className="fixed inset-0 z-[140] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[#181c1a] border border-white/15 p-5 text-white shadow-2xl space-y-3.5"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-black text-white">¿Eliminar este Momento Go?</h4>
                <p className="text-xs text-white/70 mt-0.5">Se quitará del feed de forma permanente.</p>
              </div>
            </div>
            {deleteError && (
              <p className="text-xs font-semibold text-red-300 bg-red-950/50 border border-red-500/30 rounded-xl p-2.5">
                {deleteError}
              </p>
            )}
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 h-9 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {deleting ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  )
}

interface MomentosGoCreateModalProps {
  open: boolean
  onClose: () => void
  accessToken: string | null
  services: Array<{ id: number; name: string; price: number; businessId?: number }>
  onCreated: (item: MomentoGoItem) => void
  onOpenPlans?: () => void
  editingItem?: MomentoGoItem | null
  onUpdated?: (item: MomentoGoItem) => void
}

export function MomentosGoCreateModal({
  open,
  onClose,
  accessToken,
  services,
  onCreated,
  onOpenPlans,
  editingItem,
  onUpdated,
}: MomentosGoCreateModalProps) {
  const { currentUser, userPlan } = useAppStore()
  const [modalidad, setModalidad] = useState<"HISTORIA" | "DESAFIO" | "POOL" | "PROMO" | null>(null)
  const [titulo, setTitulo] = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [mediaFile, setMediaFile] = useState<File | null>(null)
  const [mediaPreview, setMediaPreview] = useState<string>("")
  const [mediaUrl, setMediaUrl] = useState("")
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [esVideo, setEsVideo] = useState(true)
  const [servicioId, setServicioId] = useState("")
  const [metaPersonas, setMetaPersonas] = useState("6")
  const [myStores, setMyStores] = useState<
    Array<{ id: number; nombre_comercial: string; logo?: string; cloudinary_cloud_name?: string; cloudinary_upload_preset?: string }>
  >([])
  const [tiendaId, setTiendaId] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [limitReached, setLimitReached] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isFreeOrBroncePlan = Boolean(
    !userPlan ||
      userPlan === "FREE" ||
      (currentUser?.plan &&
        ["bronce", "free", "gratis"].some((k) => String(currentUser.plan).toLowerCase().includes(k)))
  )

  useEffect(() => {
    if (!open || !accessToken) return
    fetch(`${API_BASE}/stores/list/my-stores/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.stores)) {
          setMyStores(d.stores)
        }
      })
      .catch(() => {})
  }, [open, accessToken])

  useEffect(() => {
    return () => {
      if (mediaPreview && mediaPreview.startsWith("blob:")) {
        URL.revokeObjectURL(mediaPreview)
      }
    }
  }, [mediaPreview])

  useEffect(() => {
    if (!open) return
    if (editingItem) {
      setModalidad(editingItem.modalidad)
      setTitulo(editingItem.titulo || "")
      setDescripcion(editingItem.descripcion || "")
      setMediaFile(null)
      setMediaPreview("")
      setMediaUrl(editingItem.media_cloudinary_url || "")
      setShowUrlInput(false)
      setEsVideo(Boolean(editingItem.es_video))
      setTiendaId(editingItem.tienda ? String(editingItem.tienda) : "")
      setServicioId(editingItem.servicio ? String(editingItem.servicio) : "")
      setMetaPersonas(
        editingItem.pool_detalle?.meta_personas ? String(editingItem.pool_detalle.meta_personas) : "6"
      )
      setErrorMsg(null)
      setLimitReached(false)
    }
  }, [open, editingItem])

  if (!open) return null

  const myStoreIds = new Set(myStores.map((s) => s.id))
  const ownStoreServices = tiendaId
    ? services.filter((s) => s.businessId === Number(tiendaId))
    : services.filter((s) => s.businessId && myStoreIds.has(s.businessId))

  const cards = [
    {
      id: "HISTORIA" as const,
      title: "Crear Momento",
      subtitle: "Foto o video de 24h",
      icon: BookOpen,
      gradient: "from-indigo-500 via-blue-500 to-sky-400",
    },
    {
      id: "DESAFIO" as const,
      title: "Lanzar Desafío",
      subtitle: "Reto grupal de 24h",
      icon: Flame,
      gradient: "from-fuchsia-500 via-purple-500 to-indigo-500",
    },
    ...(myStores.length > 0
      ? [
          {
            id: "POOL" as const,
            title: "Únete (Pool)",
            subtitle: isFreeOrBroncePlan ? "Máx. 1 Pool activo · Gratis" : "Grupo de tu tienda · 24h",
            icon: Users,
            gradient: "from-sky-500 via-cyan-500 to-teal-500",
          },
          {
            id: "PROMO" as const,
            title: "Reservar (Promo)",
            subtitle: isFreeOrBroncePlan ? "Máx. 1 Promo activa · Gratis" : "Promo de tu tienda · 24h",
            icon: Sparkles,
            gradient: "from-emerald-600 via-teal-600 to-slate-800",
          },
        ]
      : []),
  ]

  const handleFileChange = (file: File | null) => {
    if (!file) return
    if (mediaPreview && mediaPreview.startsWith("blob:")) {
      URL.revokeObjectURL(mediaPreview)
    }
    const isVid = file.type.startsWith("video/")
    setEsVideo(isVid)
    setMediaFile(file)
    setMediaPreview(URL.createObjectURL(file))
    setMediaUrl("")
    setErrorMsg(null)
  }

  const resetAll = () => {
    setModalidad(null)
    setTitulo("")
    setDescripcion("")
    setMediaFile(null)
    if (mediaPreview && mediaPreview.startsWith("blob:")) URL.revokeObjectURL(mediaPreview)
    setMediaPreview("")
    setMediaUrl("")
    setShowUrlInput(false)
    setServicioId("")
    setErrorMsg(null)
    setLimitReached(false)
  }

  const handleDiscard = () => {
    resetAll()
    onClose()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    if (!modalidad) {
      setErrorMsg("Elige primero una tarjeta.")
      return
    }
    if (!accessToken) {
      setErrorMsg("Inicia sesión para publicar tu Momento.")
      return
    }
    if ((modalidad === "PROMO" || modalidad === "POOL") && myStores.length > 0 && !tiendaId) {
      setErrorMsg("Selecciona tu tienda para esta publicación.")
      return
    }
    if (!mediaFile && !mediaUrl.trim()) {
      setErrorMsg("Sube un video o foto para continuar.")
      return
    }

    setSubmitting(true)
    try {
      let finalUrl = mediaUrl.trim()
      let finalIsVideo = esVideo
      const selectedStore = myStores.find((s) => String(s.id) === tiendaId)

      if (mediaFile && selectedStore?.cloudinary_cloud_name && selectedStore?.cloudinary_upload_preset) {
        const cloudFd = new FormData()
        cloudFd.append("file", mediaFile)
        cloudFd.append("upload_preset", selectedStore.cloudinary_upload_preset)
        const cloudRes = await fetch(
          `https://api.cloudinary.com/v1_1/${selectedStore.cloudinary_cloud_name}/auto/upload`,
          { method: "POST", body: cloudFd }
        )
        const cloudData = await cloudRes.json().catch(() => ({}))
        if (cloudRes.ok && cloudData.secure_url) {
          finalUrl = cloudData.secure_url
          finalIsVideo = mediaFile.type.startsWith("video/") || cloudData.resource_type === "video"
        }
      }

      let res: Response
      const endpoint = editingItem
        ? `${API_BASE}/stores/list/momentos/${editingItem.id}/`
        : `${API_BASE}/stores/list/momentos/`
      const method = editingItem ? "PATCH" : "POST"

      if (mediaFile && !finalUrl) {
        const fd = new FormData()
        fd.append("media_file", mediaFile)
        fd.append("modalidad", modalidad)
        fd.append("titulo", titulo.trim() || "Momento Go")
        fd.append("descripcion", descripcion.trim())
        fd.append("es_video", String(finalIsVideo))
        if (tiendaId) fd.append("tienda_id", tiendaId)
        if (servicioId) fd.append("servicio_id", servicioId)
        if (modalidad === "POOL" || modalidad === "DESAFIO") {
          fd.append("meta_personas", metaPersonas || "6")
        }
        res = await fetch(endpoint, {
          method,
          headers: { Authorization: `Bearer ${accessToken}` },
          body: fd,
        })
      } else {
        res = await fetch(endpoint, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            modalidad,
            titulo: titulo.trim() || "Momento Go",
            descripcion: descripcion.trim(),
            media_cloudinary_url: finalUrl,
            es_video: finalIsVideo || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(finalUrl) || finalUrl.includes("/video/upload/"),
            tienda_id: tiendaId ? parseInt(tiendaId, 10) : null,
            servicio_id: servicioId ? parseInt(servicioId, 10) : null,
            meta_personas: modalidad === "POOL" || modalidad === "DESAFIO" ? parseInt(metaPersonas || "6", 10) : null,
          }),
        })
      }

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErrorMsg(data.error || (editingItem ? "No se pudo actualizar tu Momento." : "No se pudo publicar tu Momento."))
        setLimitReached(Boolean(data.limit_reached))
        return
      }
      if (editingItem && onUpdated) {
        onUpdated(data)
      } else {
        onCreated(data)
      }
      resetAll()
      onClose()
    } catch {
      setErrorMsg("No se pudo conectar. Intenta nuevamente.")
    } finally {
      setSubmitting(false)
    }
  }

  const activeMeta = modalidad ? getMomentoMeta(modalidad) : null

  return (
    <div className="fixed inset-0 z-50 bg-[#f0f2f5] dark:bg-background flex flex-col md:flex-row overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,image/*"
        className="hidden"
        onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
      />

      {/* LEFT SIDEBAR (Meta Stories Studio style en desktop, compacto en móvil) */}
      <aside
        className={cn(
          "w-full md:w-[340px] lg:w-[360px] bg-white dark:bg-card border-b md:border-b-0 md:border-r border-slate-200 dark:border-border flex flex-col justify-between shrink-0 md:max-h-full",
          modalidad ? "max-h-[56vh]" : "max-h-none"
        )}
      >
        {/* Top bar */}
        <div className="px-4 py-3 md:py-3.5 border-b border-slate-100 dark:border-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDiscard}
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-muted flex items-center justify-center text-slate-700 cursor-pointer transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-xl md:text-base font-black text-slate-900 dark:text-foreground leading-tight">
                {editingItem ? "Editar Momento" : modalidad ? "Tu Momento" : "Momentos Go"}
              </h2>
              <p className="text-sm md:text-[11px] text-slate-600 dark:text-muted-foreground font-medium">
                {editingItem ? "Actualiza los datos de tu publicación" : modalidad ? "Personaliza y comparte" : "Elige qué quieres compartir"}
              </p>
            </div>
          </div>
          {modalidad && (
            <button
              type="button"
              onClick={() => setModalidad(null)}
              className="text-xs font-bold text-[#105238] hover:underline cursor-pointer"
            >
              Cambiar tipo
            </button>
          )}
        </div>

        {/* Guided Sidebar Form (oculto en móvil cuando aún no se elige tarjeta para dar espacio al grid 2x2) */}
        <form
          id="momento-studio-form"
          onSubmit={handleSubmit}
          className={cn(
            "flex-1 overflow-y-auto p-4 space-y-3.5",
            !modalidad && "hidden md:block"
          )}
        >
          {!modalidad ? (
            <div className="space-y-3 py-2">
              <p className="text-xs text-slate-600 dark:text-muted-foreground leading-relaxed">
                Selecciona una de las tarjetas del estudio para comenzar a armar tu Momento Go con vista previa en tiempo real.
              </p>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-muted/40 border border-slate-200/70 space-y-1.5 text-xs text-slate-600">
                <p className="font-bold text-slate-800 dark:text-foreground">¿Cómo funciona?</p>
                <p>• Todos los <strong>Momentos Go</strong> duran exactamente <strong>24 horas</strong> y luego se eliminan de forma automática.</p>
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-foreground block mb-1">
                  Título o texto principal
                </label>
                <input
                  type="text"
                  maxLength={60}
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder={
                    modalidad === "DESAFIO"
                      ? "¿Quién se atreve a subir este volcán?"
                      : modalidad === "POOL"
                      ? "Escapada en grupo este finde"
                      : "Escribe un título atractivo..."
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-border bg-slate-50/70 dark:bg-background text-sm focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-foreground block mb-1">
                  Descripción
                </label>
                <textarea
                  rows={2}
                  maxLength={220}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Cuéntale a la comunidad qué vivirán..."
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-border bg-slate-50/70 dark:bg-background text-xs resize-none focus:outline-none focus:border-slate-400"
                />
              </div>

              {myStores.length > 0 && (modalidad === "PROMO" || modalidad === "POOL" || modalidad === "DESAFIO" || modalidad === "HISTORIA") && (
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-foreground block mb-1">
                    Publicar desde
                  </label>
                  <select
                    value={tiendaId}
                    onChange={(e) => {
                      setTiendaId(e.target.value)
                      setServicioId("")
                    }}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-border bg-slate-50/70 dark:bg-background text-xs font-semibold"
                  >
                    {modalidad !== "PROMO" && modalidad !== "POOL" && (
                      <option value="">Mi perfil personal</option>
                    )}
                    {myStores.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.nombre_comercial}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {(modalidad === "PROMO" || modalidad === "POOL" || (modalidad === "DESAFIO" && myStores.length > 0)) && ownStoreServices.length > 0 && (
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-foreground block mb-1">
                    Tu servicio vinculado
                  </label>
                  <select
                    value={servicioId}
                    onChange={(e) => setServicioId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-border bg-slate-50/70 dark:bg-background text-xs font-semibold"
                  >
                    <option value="">Selecciona uno de tus servicios...</option>
                    {ownStoreServices.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (${s.price})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {(modalidad === "POOL" || modalidad === "DESAFIO") && (
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-foreground block mb-1">
                    Cupos disponibles del grupo
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={50}
                    value={metaPersonas}
                    onChange={(e) => setMetaPersonas(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-border bg-slate-50/70 dark:bg-background text-xs font-bold"
                  />
                </div>
              )}

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowUrlInput((v) => !v)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  {showUrlInput ? "Ocultar enlace" : "¿Prefieres pegar un enlace de video/foto?"}
                </button>
                {showUrlInput && (
                  <input
                    type="url"
                    value={mediaUrl}
                    onChange={(e) => {
                      setMediaUrl(e.target.value)
                      setMediaFile(null)
                      setMediaPreview("")
                    }}
                    placeholder="https://.../video.mp4"
                    className="mt-2 w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  />
                )}
              </div>

              {errorMsg && (
                <div className="text-xs font-semibold text-[#105238] bg-[#eaf0e2] p-3 rounded-xl border border-[#105238]/30 space-y-2">
                  <p>{errorMsg}</p>
                  {limitReached && onOpenPlans && (
                    <Button
                      type="button"
                      onClick={() => {
                        resetAll()
                        onClose()
                        onOpenPlans()
                      }}
                      className="w-full h-8 rounded-lg bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-black text-[11px] cursor-pointer"
                    >
                      Ver Planes Pro / Oro / Platino
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
        </form>

        {/* Bottom Sticky Actions (Descartar + Compartir) */}
        {modalidad && (
          <div className="p-4 border-t border-slate-100 dark:border-border flex items-center gap-2.5 bg-white dark:bg-card shrink-0">
            <button
              type="button"
              onClick={handleDiscard}
              className="flex-1 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-colors"
            >
              Descartar
            </button>
            <Button
              type="submit"
              form="momento-studio-form"
              disabled={submitting}
              className="flex-[1.6] h-10 rounded-xl bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-xs cursor-pointer"
            >
              {submitting
                ? (editingItem ? "Guardando..." : "Compartiendo...")
                : (editingItem ? "Guardar Cambios" : "Compartir Momento")}
            </Button>
          </div>
        )}
      </aside>

      {/* MAIN STUDIO CANVAS (Grid 2x2 nítido en móvil, fila de 4 tarjetas en escritorio) */}
      <main className="flex-1 flex flex-col md:flex-row items-center justify-start md:justify-center p-4 sm:p-6 md:p-8 overflow-y-auto">
        {!modalidad ? (
          <div className="w-full max-w-3xl space-y-4 my-auto pb-4">
            {/* Bloque ¿Cómo funciona? completo y bien grande en móvil */}
            <div className="md:hidden p-4 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border shadow-2xs space-y-2 text-left">
              <p className="text-lg font-black text-[#105238] dark:text-[#8ee01a]">¿Cómo funciona?</p>
              <p className="text-base font-medium text-slate-700 dark:text-muted-foreground leading-relaxed">
                • Todos los <strong>Momentos Go</strong> duran exactamente <strong>24 horas</strong> y luego se eliminan de forma automática.
              </p>
            </div>

            {/* Móvil: 1 columna ancha de lado a lado con texto grande y legible; Escritorio: 4 tarjetas verticales */}
            <div className="flex flex-col gap-3.5 md:flex-row md:items-stretch md:justify-center md:gap-4">
              {cards.map((c) => {
                const Icon = c.icon
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setModalidad(c.id)
                      if ((c.id === "PROMO" || c.id === "POOL") && myStores.length > 0) {
                        setTiendaId(String(myStores[0].id))
                      }
                    }}
                    className={cn(
                      "w-full min-h-[96px] px-5 py-4 md:w-[180px] md:h-[300px] md:p-5 md:shrink-0 rounded-2xl bg-gradient-to-br text-white shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex flex-row md:flex-col items-center justify-between md:justify-center text-left md:text-center gap-4 md:gap-3 cursor-pointer",
                      c.gradient
                    )}
                  >
                    <div className="flex items-center md:flex-col gap-4 md:gap-3 min-w-0 flex-1 md:flex-none">
                      <div className="w-14 h-14 md:w-12 md:h-12 rounded-2xl md:rounded-full bg-white text-slate-900 flex items-center justify-center shadow-md shrink-0">
                        <Icon className="w-7 h-7 md:w-5 md:h-5" />
                      </div>
                      <div className="min-w-0 space-y-0.5 md:space-y-1">
                        <p className="text-xl md:text-sm font-black leading-tight tracking-tight">{c.title}</p>
                        <p className="text-sm md:text-[11px] font-medium text-white/95 leading-snug">{c.subtitle}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-6 h-6 text-white/90 shrink-0 md:hidden" />
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          /* Live Vista Previa Stage (Meta Stories style) */
          <div className="w-full max-w-3xl bg-white dark:bg-card rounded-2xl border border-slate-200 dark:border-border shadow-sm p-3.5 sm:p-5 flex flex-col">
            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
              <span className="text-xs font-bold text-slate-700 dark:text-foreground">Vista previa</span>
              {(mediaPreview || mediaUrl.trim()) && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-bold text-[#105238] hover:underline cursor-pointer"
                >
                  Cambiar archivo
                </button>
              )}
            </div>

            <div className="bg-[#18191a] rounded-xl py-3 sm:py-6 px-3 sm:px-4 flex items-center justify-center">
              <div className="relative w-[210px] sm:w-[270px] h-[350px] sm:h-[465px] rounded-2xl overflow-hidden bg-gradient-to-b from-slate-800 to-black border border-white/15 shadow-2xl flex flex-col justify-between">
                {mediaPreview || mediaUrl.trim() ? (
                  getYouTubeEmbedUrl(mediaUrl) ? (
                    <iframe
                      src={getYouTubeEmbedUrl(mediaUrl)!}
                      title="Vista previa YouTube"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0 w-full h-full border-0"
                    />
                  ) : esVideo ? (
                    <video
                      src={mediaPreview || mediaUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={mediaPreview || mediaUrl}
                      alt="Vista previa"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/90 hover:bg-white/5 transition-colors cursor-pointer p-6 text-center"
                  >
                    <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center">
                      <CloudUpload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Sube tu video o foto</p>
                      <p className="text-[11px] text-white/65 mt-1">Toca aquí para elegir desde tu dispositivo</p>
                    </div>
                  </button>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/45 pointer-events-none" />

                {/* Top live badge */}
                <div className="relative z-10 p-3 flex items-center justify-between pointer-events-none">
                  {activeMeta && (
                    <span className={cn("px-2.5 py-0.5 rounded-full text-[10px] font-black", activeMeta.badgeClass)}>
                      {activeMeta.badge}
                    </span>
                  )}
                  <span className="text-[10px] font-bold text-white/80 bg-black/45 px-2 py-0.5 rounded-full">
                    24h
                  </span>
                </div>

                {/* Bottom live overlay */}
                <div className="relative z-10 p-3.5 space-y-2 pointer-events-none">
                  <p className="text-sm font-black text-white leading-snug line-clamp-2">
                    {titulo || "Tu título aparecerá aquí..."}
                  </p>
                  {descripcion && (
                    <p className="text-[11px] text-white/80 line-clamp-2">{descripcion}</p>
                  )}
                  {modalidad !== "HISTORIA" && activeMeta && (
                    <div className="w-full h-8 rounded-full bg-white/95 text-slate-900 text-xs font-black flex items-center justify-center">
                      {activeMeta.cta}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
